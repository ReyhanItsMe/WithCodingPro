//! Lagu latar: membaca file langsung dari folder pilihan pengguna, tanpa menyalinnya.

use std::{collections::HashSet, fs::File, io::Read, sync::Mutex};

use serde::{Deserialize, Serialize};
use tauri::{
    AppHandle, Manager, UriSchemeContext, UriSchemeResponder, Wry,
    http::{Request, Response, StatusCode, header},
    plugin::TauriPlugin,
};

pub const SCHEME: &str = "music";
const MAX_BYTES: u64 = 100 * 1024 * 1024;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Folder {
    id: String,
    label: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Track {
    id: String,
    name: String,
}

/// Hanya file dari pemindaian terakhir yang boleh dibaca lewat protokol `music`.
#[derive(Default)]
struct Allowed(Mutex<HashSet<String>>);

pub fn init() -> TauriPlugin<Wry> {
    tauri::plugin::Builder::new("music")
        .setup(|app, _api| {
            app.manage(Allowed::default());
            #[cfg(target_os = "android")]
            app.manage(platform::Handle(
                _api.register_android_plugin("com.withcodingpro.app", "MusicPlugin")?,
            ));
            Ok(())
        })
        .build()
}

async fn blocking<T: Send + 'static>(
    work: impl FnOnce() -> Result<T, String> + Send + 'static,
) -> Result<T, String> {
    tauri::async_runtime::spawn_blocking(work)
        .await
        .map_err(|e| e.to_string())?
}

/// Membuka pemilih folder sistem. `None` jika pengguna membatalkan.
#[tauri::command]
pub async fn music_pick(app: AppHandle) -> Result<Option<Folder>, String> {
    blocking(move || platform::pick(&app)).await
}

#[tauri::command]
pub async fn music_scan(app: AppHandle, folder: String) -> Result<Vec<Track>, String> {
    blocking(move || {
        let tracks = platform::scan(&app, &folder)?;
        let ids = tracks.iter().map(|t| t.id.clone()).collect();
        *app.state::<Allowed>().0.lock().map_err(|e| e.to_string())? = ids;
        Ok(tracks)
    })
    .await
}

fn read(app: &AppHandle, id: &str) -> Result<Vec<u8>, (StatusCode, String)> {
    let known = app
        .state::<Allowed>()
        .0
        .lock()
        .is_ok_and(|ids| ids.contains(id));
    if !known {
        return Err((
            StatusCode::FORBIDDEN,
            "di luar folder lagu yang dipilih".into(),
        ));
    }
    let file = platform::open(app, id).map_err(|e| (StatusCode::NOT_FOUND, e))?;
    let mut bytes = Vec::new();
    file.take(MAX_BYTES + 1)
        .read_to_end(&mut bytes)
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;
    if bytes.len() as u64 > MAX_BYTES {
        return Err((
            StatusCode::PAYLOAD_TOO_LARGE,
            "file lebih dari 100 MB".into(),
        ));
    }
    Ok(bytes)
}

/// Menyajikan isi satu lagu untuk `fetch` dari antarmuka.
pub fn serve(
    ctx: UriSchemeContext<'_, Wry>,
    request: Request<Vec<u8>>,
    responder: UriSchemeResponder,
) {
    let app = ctx.app_handle().clone();
    let id = track_id(request.uri().path());
    tauri::async_runtime::spawn_blocking(move || {
        let (status, body) = match read(&app, &id) {
            Ok(bytes) => (StatusCode::OK, bytes),
            Err((status, message)) => (status, message.into_bytes()),
        };
        let mut response = Response::new(body);
        *response.status_mut() = status;
        let headers = response.headers_mut();
        headers.insert(
            header::ACCESS_CONTROL_ALLOW_ORIGIN,
            header::HeaderValue::from_static("*"),
        );
        headers.insert(
            header::CONTENT_TYPE,
            header::HeaderValue::from_static("application/octet-stream"),
        );
        responder.respond(response);
    });
}

fn track_id(path: &str) -> String {
    percent_encoding::percent_decode_str(path.strip_prefix('/').unwrap_or(path))
        .decode_utf8_lossy()
        .into_owned()
}

#[cfg(desktop)]
mod platform {
    use std::{fs, path::Path};

    use tauri_plugin_dialog::DialogExt;

    use super::{AppHandle, File, Folder, Track};

    const MAX_TRACKS: usize = 2000;
    const MAX_DEPTH: usize = 3;
    const EXTENSIONS: [&str; 4] = ["mp3", "m4a", "ogg", "wav"];

    pub fn pick(app: &AppHandle) -> Result<Option<Folder>, String> {
        let mut dialog = app.dialog().file();
        if let Ok(music) = tauri::Manager::path(app).audio_dir() {
            dialog = dialog.set_directory(music);
        }
        let Some(picked) = dialog.blocking_pick_folder() else {
            return Ok(None);
        };
        let path = picked.into_path().map_err(|e| e.to_string())?;
        let id = path
            .to_str()
            .ok_or("nama folder tidak didukung")?
            .to_owned();
        Ok(Some(Folder {
            label: id.clone(),
            id,
        }))
    }

    pub fn scan(_app: &AppHandle, folder: &str) -> Result<Vec<Track>, String> {
        let mut tracks = Vec::new();
        walk(Path::new(folder), 0, &mut tracks).map_err(|e| e.to_string())?;
        Ok(tracks)
    }

    pub(super) fn walk(dir: &Path, depth: usize, out: &mut Vec<Track>) -> std::io::Result<()> {
        for entry in fs::read_dir(dir)?.flatten() {
            if out.len() >= MAX_TRACKS {
                break;
            }
            let path = entry.path();
            // `file_type` tidak mengikuti symlink, jadi tautan melingkar tidak dibuka.
            let Ok(kind) = entry.file_type() else {
                continue;
            };
            if kind.is_dir() {
                if depth < MAX_DEPTH {
                    // Subfolder yang tidak bisa dibaca cukup dilewati.
                    let _ = walk(&path, depth + 1, out);
                }
                continue;
            }
            let audio = path
                .extension()
                .and_then(|e| e.to_str())
                .is_some_and(|e| EXTENSIONS.contains(&e.to_ascii_lowercase().as_str()));
            if let (true, Some(id), Some(name)) = (
                audio,
                path.to_str(),
                path.file_name().and_then(|n| n.to_str()),
            ) {
                out.push(Track {
                    id: id.to_owned(),
                    name: name.to_owned(),
                });
            }
        }
        Ok(())
    }

    pub fn open(_app: &AppHandle, id: &str) -> Result<File, String> {
        File::open(id).map_err(|e| e.to_string())
    }
}

#[cfg(target_os = "android")]
mod platform {
    use std::os::fd::FromRawFd;

    use serde::{Deserialize, Serialize};
    use tauri::{Manager, Wry, plugin::PluginHandle};

    use super::{AppHandle, File, Folder, Track};

    pub struct Handle(pub PluginHandle<Wry>);

    #[derive(Serialize)]
    struct UriArgs<'a> {
        uri: &'a str,
    }
    #[derive(Deserialize)]
    struct Picked {
        folder: Option<Folder>,
    }
    #[derive(Deserialize)]
    struct Scanned {
        tracks: Vec<Track>,
    }
    #[derive(Deserialize)]
    struct Opened {
        fd: i32,
    }

    pub fn pick(app: &AppHandle) -> Result<Option<Folder>, String> {
        app.state::<Handle>()
            .0
            .run_mobile_plugin::<Picked>("pickFolder", ())
            .map(|r| r.folder)
            .map_err(|e| e.to_string())
    }

    pub fn scan(app: &AppHandle, folder: &str) -> Result<Vec<Track>, String> {
        app.state::<Handle>()
            .0
            .run_mobile_plugin::<Scanned>("scan", UriArgs { uri: folder })
            .map(|r| r.tracks)
            .map_err(|e| e.to_string())
    }

    pub fn open(app: &AppHandle, id: &str) -> Result<File, String> {
        let opened = app
            .state::<Handle>()
            .0
            .run_mobile_plugin::<Opened>("open", UriArgs { uri: id })
            .map_err(|e| e.to_string())?;
        // SAFETY: Kotlin melepas kepemilikan lewat `detachFd`, jadi hanya `File` ini yang menutupnya.
        Ok(unsafe { File::from_raw_fd(opened.fd) })
    }
}

#[cfg(target_os = "ios")]
mod platform {
    use super::{AppHandle, File, Folder, Track};

    const UNSUPPORTED: &str = "belum didukung di iOS";

    pub fn pick(_app: &AppHandle) -> Result<Option<Folder>, String> {
        Err(UNSUPPORTED.into())
    }
    pub fn scan(_app: &AppHandle, _folder: &str) -> Result<Vec<Track>, String> {
        Err(UNSUPPORTED.into())
    }
    pub fn open(_app: &AppHandle, _id: &str) -> Result<File, String> {
        Err(UNSUPPORTED.into())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn id_lagu_didekode_utuh() {
        assert_eq!(
            track_id("/%2Fhome%2Frani%2FLagu%20Senja.mp3"),
            "/home/rani/Lagu Senja.mp3"
        );
        assert_eq!(
            track_id("/content%3A%2F%2Fa%2Fprimary%253AMusic"),
            "content://a/primary%3AMusic"
        );
    }

    #[test]
    fn pemindaian_hanya_mengambil_file_audio() {
        let root = std::env::temp_dir().join(format!("wcp-musik-{}", std::process::id()));
        std::fs::create_dir_all(root.join("album")).unwrap();
        for name in ["a.mp3", "b.MP3", "catatan.txt", "album/c.ogg"] {
            std::fs::write(root.join(name), b"x").unwrap();
        }
        let mut tracks = Vec::new();
        platform::walk(&root, 0, &mut tracks).unwrap();
        let mut names: Vec<_> = tracks.into_iter().map(|t| t.name).collect();
        names.sort();
        std::fs::remove_dir_all(&root).unwrap();
        assert_eq!(names, ["a.mp3", "b.MP3", "c.ogg"]);
    }
}
