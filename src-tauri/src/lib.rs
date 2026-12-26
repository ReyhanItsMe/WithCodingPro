mod music;
mod project;

use serde::Serialize;
use sysinfo::System;

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct DeviceInfo {
    os: &'static str,
    arch: &'static str,
    bits: u32,
    ram_mb: u64,
}

/// Info perangkat dasar (RAM 0 jika tidak terbaca). Dibaca lokal, tidak dikirim ke mana pun.
#[tauri::command]
fn device_info() -> DeviceInfo {
    let ram_mb = System::new().map_or(0, |mut system| {
        system.refresh_memory();
        system.total_memory() / 1024 / 1024
    });
    DeviceInfo {
        os: std::env::consts::OS,
        arch: std::env::consts::ARCH,
        bits: usize::BITS,
        ram_mb,
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(music::init())
        .register_asynchronous_uri_scheme_protocol(music::SCHEME, music::serve)
        .manage(project::ServerState(std::sync::Mutex::new(None)))
        .invoke_handler(tauri::generate_handler![
            device_info,
            music::music_pick,
            music::music_scan,
            project::project_pick,
            project::project_scan,
            project::project_read_text,
            project::project_read_bytes,
            project::project_write,
            project::project_stage,
            project::project_stage_bytes,
            project::project_init,
            project::project_mkdir,
            project::project_create_file,
            project::serve_project
        ])
        .run(tauri::generate_context!())
        .expect("gagal menjalankan WithCodingPro");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn device_info_terisi() {
        let info = device_info();
        assert!(info.ram_mb > 0);
        assert!(info.bits == 32 || info.bits == 64);
    }
}
