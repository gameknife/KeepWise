// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    #[cfg(target_os = "windows")]
    if std::env::var_os("WEBVIEW2_USER_DATA_FOLDER").is_none() {
        let temp_webview = std::env::temp_dir().join("KeepWise-WebView2");
        std::env::set_var("WEBVIEW2_USER_DATA_FOLDER", temp_webview);
    }

    appskeepwise_tauri_lib::run()
}
