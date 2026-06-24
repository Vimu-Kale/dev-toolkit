// DevKit desktop shell — hardened window + secure clipboard only.
// No commands process user data; everything runs in the shared frontend.

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_clipboard_manager::init())
        .run(tauri::generate_context!())
        .expect("error while running DevKit");
}
