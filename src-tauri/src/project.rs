use serde::{Deserialize, Serialize};
use std::fs;
use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use std::time::Duration;
use tauri::{AppHandle, Manager, State};

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProjectEntry {
    pub name: String,
    pub path: String,
    pub dir: bool,
    pub size: u64,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StageFile {
    pub name: String,
    pub text: String,
}

pub struct ServerState(pub Mutex<Option<ServerHandle>>);

pub struct ServerHandle {
    stop: Arc<AtomicBool>,
    dir: String,
    port: u16,
}

const SKIP_DIRS: [&str; 6] = ["node_modules", ".git", "target", "dist", "build", ".cache"];
const MAX_ENTRIES: usize = 300;
const MAX_READ: u64 = 8 * 1024 * 1024;

fn walk(dir: &Path, depth: usize, out: &mut Vec<ProjectEntry>) {
    if depth > 4 || out.len() >= MAX_ENTRIES {
        return;
    }
    let Ok(rd) = fs::read_dir(dir) else { return };
    let mut items: Vec<_> = rd.flatten().collect();
    items.sort_by_key(|e| e.file_name());
    for entry in items {
        let path = entry.path();
        let name = entry.file_name().to_string_lossy().into_owned();
        let Ok(meta) = entry.metadata() else { continue };
        if meta.is_dir() {
            if SKIP_DIRS.contains(&name.as_str()) || name.starts_with('.') {
                continue;
            }
            out.push(ProjectEntry {
                name: name.clone(),
                path: path.to_string_lossy().into_owned(),
                dir: true,
                size: 0,
            });
            walk(&path, depth + 1, out);
        } else if meta.len() <= MAX_READ {
            out.push(ProjectEntry {
                name,
                path: path.to_string_lossy().into_owned(),
                dir: false,
                size: meta.len(),
            });
        }
        if out.len() >= MAX_ENTRIES {
            return;
        }
    }
}

#[tauri::command]
pub async fn project_pick(app: AppHandle) -> Result<Option<String>, String> {
    #[cfg(desktop)]
    {
        tauri::async_runtime::spawn_blocking(move || {
            use tauri_plugin_dialog::DialogExt;
            let picked = app.dialog().file().blocking_pick_folder();
            Ok(picked
                .and_then(|p| p.into_path().ok())
                .map(|p| p.to_string_lossy().into_owned()))
        })
        .await
        .map_err(|e| e.to_string())?
    }
    #[cfg(not(desktop))]
    {
        let _ = app;
        Err("Buka folder hanya tersedia di desktop".into())
    }
}

#[tauri::command]
pub fn project_scan(dir: String) -> Result<Vec<ProjectEntry>, String> {
    let mut out = Vec::new();
    walk(Path::new(&dir), 0, &mut out);
    Ok(out)
}

#[tauri::command]
pub fn project_read_text(path: String) -> Result<String, String> {
    let p = Path::new(&path);
    if p.metadata().map(|m| m.len()).unwrap_or(0) > MAX_READ {
        return Err("berkas terlalu besar".into());
    }
    fs::read_to_string(p).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn project_read_bytes(path: String) -> Result<Vec<u8>, String> {
    let p = Path::new(&path);
    if p.metadata().map(|m| m.len()).unwrap_or(0) > MAX_READ {
        return Err("berkas terlalu besar".into());
    }
    fs::read(p).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn project_write(path: String, text: String) -> Result<(), String> {
    fs::write(Path::new(&path), text).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn project_stage(app: AppHandle, files: Vec<StageFile>) -> Result<String, String> {
    let base = app
        .path()
        .app_cache_dir()
        .map_err(|e| e.to_string())?
        .join("coba-proyek");
    fs::create_dir_all(&base).map_err(|e| e.to_string())?;
    for f in &files {
        let Some(name) = Path::new(&f.name).file_name() else {
            continue;
        };
        fs::write(base.join(name), &f.text).map_err(|e| e.to_string())?;
    }
    Ok(base.to_string_lossy().into_owned())
}

#[tauri::command]
pub fn serve_project(
    app: AppHandle,
    state: State<ServerState>,
    dir: String,
    port: u16,
) -> Result<String, String> {
    let root = if Path::new(&dir).is_absolute() {
        PathBuf::from(&dir)
    } else {
        app.path()
            .app_cache_dir()
            .map_err(|e| e.to_string())?
            .join(&dir)
    };
    let root_str = root.to_string_lossy().into_owned();
    {
        let guard = state.0.lock().map_err(|e| e.to_string())?;
        let same_server = guard
            .as_ref()
            .is_some_and(|h| h.dir == root_str && h.port == port);
        if same_server {
            return Ok(format!("http://127.0.0.1:{port}/"));
        }
    }
    if let Some(old) = state.0.lock().map_err(|e| e.to_string())?.take() {
        old.stop.store(true, Ordering::SeqCst);
    }
    let stop = Arc::new(AtomicBool::new(false));
    let stop_thread = stop.clone();
    let thread_root = root.clone();
    std::thread::spawn(move || serve_loop(thread_root, port, stop_thread));
    *state.0.lock().map_err(|e| e.to_string())? = Some(ServerHandle {
        stop,
        dir: root_str,
        port,
    });
    for _ in 0..40 {
        if TcpStream::connect(("127.0.0.1", port)).is_ok() {
            break;
        }
        std::thread::sleep(Duration::from_millis(50));
    }
    Ok(format!("http://127.0.0.1:{port}/"))
}

fn serve_loop(root: PathBuf, port: u16, stop: Arc<AtomicBool>) {
    let mut listener = None;
    for _ in 0..40 {
        match TcpListener::bind(("127.0.0.1", port)) {
            Ok(l) => {
                listener = Some(l);
                break;
            }
            Err(_) => {
                if stop.load(Ordering::SeqCst) {
                    return;
                }
                std::thread::sleep(Duration::from_millis(75));
            }
        }
    }
    let Some(listener) = listener else { return };
    let _ = listener.set_nonblocking(true);
    loop {
        if stop.load(Ordering::SeqCst) {
            break;
        }
        match listener.accept() {
            Ok((mut stream, _)) => {
                let _ = handle(&mut stream, &root);
            }
            Err(_) => std::thread::sleep(Duration::from_millis(25)),
        }
    }
}

fn handle(stream: &mut TcpStream, root: &Path) -> std::io::Result<()> {
    let _ = stream.set_read_timeout(Some(Duration::from_secs(2)));
    let mut buf = vec![0u8; 8192];
    let n = stream.read(&mut buf).unwrap_or(0);
    if n == 0 {
        return Ok(());
    }
    let req = String::from_utf8_lossy(&buf[..n]);
    let first = req.lines().next().unwrap_or("");
    let mut parts = first.split_whitespace();
    let _method = parts.next();
    let raw = parts.next().unwrap_or("/");
    let path_only = raw.split('?').next().unwrap_or("/");
    let decoded = percent_decode(path_only);
    let rel = decoded.trim_start_matches('/');
    let rel = if rel.is_empty() { "index.html" } else { rel };
    let root_canon = fs::canonicalize(root).unwrap_or_else(|_| root.to_path_buf());
    let mut target = root_canon.join(rel);
    if target.is_dir() {
        target = target.join("index.html");
    }
    match fs::canonicalize(&target) {
        Ok(c) if c.starts_with(&root_canon) => match fs::read(&c) {
            Ok(bytes) => respond(stream, 200, "OK", content_type(&c), &bytes),
            Err(_) => respond(
                stream,
                404,
                "Not Found",
                "text/plain; charset=utf-8",
                b"404",
            ),
        },
        Ok(_) => respond(
            stream,
            403,
            "Forbidden",
            "text/plain; charset=utf-8",
            b"403",
        ),
        Err(_) => respond(
            stream,
            404,
            "Not Found",
            "text/plain; charset=utf-8",
            b"404",
        ),
    }
}

fn respond(
    stream: &mut TcpStream,
    code: u16,
    text: &str,
    ctype: &str,
    body: &[u8],
) -> std::io::Result<()> {
    let head = format!(
        "HTTP/1.1 {code} {text}\r\nContent-Type: {ctype}\r\nContent-Length: {}\r\nCache-Control: no-store\r\nContent-Security-Policy: default-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval' data: blob:; style-src 'self' 'unsafe-inline' data: blob:; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self' data: blob:; connect-src 'self' data: blob:; frame-src 'self' data: blob:; worker-src 'self' blob: data:; object-src 'none'; base-uri 'self'; form-action 'self'; sandbox allow-scripts allow-same-origin allow-modals allow-forms allow-downloads\r\nConnection: close\r\n\r\n",
        body.len()
    );
    stream.write_all(head.as_bytes())?;
    stream.write_all(body)?;
    stream.flush()
}

fn content_type(p: &Path) -> &'static str {
    match p
        .extension()
        .and_then(|e| e.to_str())
        .unwrap_or("")
        .to_ascii_lowercase()
        .as_str()
    {
        "html" | "htm" => "text/html; charset=utf-8",
        "css" => "text/css; charset=utf-8",
        "js" | "mjs" => "text/javascript; charset=utf-8",
        "json" => "application/json; charset=utf-8",
        "svg" => "image/svg+xml",
        "png" => "image/png",
        "jpg" | "jpeg" => "image/jpeg",
        "gif" => "image/gif",
        "webp" => "image/webp",
        "ico" => "image/x-icon",
        "txt" | "md" => "text/plain; charset=utf-8",
        _ => "application/octet-stream",
    }
}

fn percent_decode(s: &str) -> String {
    let bytes = s.as_bytes();
    let mut out: Vec<u8> = Vec::with_capacity(bytes.len());
    let mut i = 0;
    while i < bytes.len() {
        let decoded = if bytes[i] == b'%' && i + 2 < bytes.len() {
            u8::from_str_radix(&s[i + 1..i + 3], 16).ok()
        } else {
            None
        };
        if let Some(v) = decoded {
            out.push(v);
            i += 3;
            continue;
        }
        out.push(bytes[i]);
        i += 1;
    }
    String::from_utf8_lossy(&out).into_owned()
}

fn workspace_root(app: &AppHandle) -> Result<PathBuf, String> {
    #[cfg(target_os = "android")]
    {
        // Folder bersama di memori internal agar mudah ditemukan pengguna.
        // Bila sistem menolak (scoped storage), fallback ke data aplikasi.
        let shared = PathBuf::from("/storage/emulated/0/WithCodingPro");
        if fs::create_dir_all(&shared).is_ok() {
            return Ok(shared);
        }
        app.path()
            .app_data_dir()
            .map_err(|e| e.to_string())
            .map(|p| p.join("WithCodingPro"))
    }
    #[cfg(not(target_os = "android"))]
    {
        app.path()
            .home_dir()
            .map_err(|e| e.to_string())
            .map(|p| p.join("WithCodingPro"))
    }
}

/// Menyiapkan folder kerja WithCodingPro (sandbox + backup) dan mengembalikan folder sandbox.
#[tauri::command]
pub fn project_init(app: AppHandle) -> Result<String, String> {
    let base = workspace_root(&app)?;
    for sub in ["sandbox", "backup"] {
        fs::create_dir_all(base.join(sub)).map_err(|e| e.to_string())?;
    }
    Ok(base.join("sandbox").to_string_lossy().into_owned())
}

fn safe_child(parent: &str, name: &str) -> Result<PathBuf, String> {
    let n = Path::new(name).file_name().ok_or("nama tidak valid")?;
    Ok(Path::new(parent).join(n))
}

#[tauri::command]
pub fn project_mkdir(parent: String, name: String) -> Result<(), String> {
    let dir = safe_child(&parent, &name)?;
    if dir.exists() {
        return Err("exists".into());
    }
    fs::create_dir(&dir).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn project_create_file(parent: String, name: String, content: String) -> Result<(), String> {
    let file = safe_child(&parent, &name)?;
    if file.exists() {
        return Err("exists".into());
    }
    fs::write(&file, content).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn project_stage_bytes(app: AppHandle, name: String, data: Vec<u8>) -> Result<String, String> {
    let base = app
        .path()
        .app_cache_dir()
        .map_err(|e| e.to_string())?
        .join("coba-proyek");
    fs::create_dir_all(&base).map_err(|e| e.to_string())?;
    let Some(file_name) = Path::new(&name).file_name() else {
        return Err("nama tidak valid".into());
    };
    fs::write(base.join(file_name), &data).map_err(|e| e.to_string())?;
    Ok(base.to_string_lossy().into_owned())
}
