use std::path::{Path, PathBuf};
use tauri::{AppHandle, Manager};

const PORTABLE_DB_FILE_NAME: &str = "keepwise.db";
const PORTABLE_MARKER_FILE_NAME: &str = "keepwise.portable";
const PORTABLE_SYNC_DIR_NAME: &str = ".keepwise-sync";
const DEFAULT_LEDGER_DB_RELATIVE_PATH: &str = "ledger/keepwise.db";
const DEFAULT_LEGACY_RULES_DIR_NAME: &str = "rules";
const DEFAULT_SYNC_DIR_NAME: &str = "sync";

#[derive(Debug, Clone)]
pub(crate) struct RuntimePaths {
    pub db_path: PathBuf,
    pub sync_dir: PathBuf,
    pub legacy_rules_dir: Option<PathBuf>,
    pub portable_mode: bool,
}

fn resolve_executable_anchor_dir() -> Option<PathBuf> {
    let exe = std::env::current_exe().ok()?;
    let exe_dir = exe.parent()?;

    // macOS .app bundle: <anchor>/KeepWise.app/Contents/MacOS/<binary>
    if cfg!(target_os = "macos") {
        let is_macos_bin = exe_dir
            .file_name()
            .and_then(|v| v.to_str())
            .map(|v| v == "MacOS")
            .unwrap_or(false);
        if is_macos_bin {
            if let Some(contents_dir) = exe_dir.parent() {
                let is_contents = contents_dir
                    .file_name()
                    .and_then(|v| v.to_str())
                    .map(|v| v == "Contents")
                    .unwrap_or(false);
                if is_contents {
                    if let Some(app_bundle_dir) = contents_dir.parent() {
                        let is_app = app_bundle_dir
                            .extension()
                            .and_then(|v| v.to_str())
                            .map(|v| v.eq_ignore_ascii_case("app"))
                            .unwrap_or(false);
                        if is_app {
                            if let Some(anchor) = app_bundle_dir.parent() {
                                return Some(anchor.to_path_buf());
                            }
                        }
                    }
                }
            }
        }
    }

    Some(exe_dir.to_path_buf())
}

fn should_use_portable_dir(anchor_dir: &Path) -> bool {
    if std::env::var("KEEPWISE_PORTABLE")
        .map(|v| matches!(v.trim().to_ascii_lowercase().as_str(), "1" | "true" | "yes"))
        .unwrap_or(false)
    {
        return true;
    }
    anchor_dir.join(PORTABLE_DB_FILE_NAME).exists()
        || anchor_dir.join(PORTABLE_MARKER_FILE_NAME).exists()
}

pub(crate) fn resolve_runtime_paths(app: &AppHandle) -> Result<RuntimePaths, String> {
    if let Some(anchor_dir) = resolve_executable_anchor_dir() {
        if should_use_portable_dir(&anchor_dir) {
            return Ok(RuntimePaths {
                db_path: anchor_dir.join(PORTABLE_DB_FILE_NAME),
                sync_dir: anchor_dir.join(PORTABLE_SYNC_DIR_NAME),
                legacy_rules_dir: None,
                portable_mode: true,
            });
        }
    }

    let local_data = app
        .path()
        .app_local_data_dir()
        .map_err(|e| format!("无法解析 app_local_data_dir: {e}"))?;
    let config_dir = app
        .path()
        .app_config_dir()
        .map_err(|e| format!("无法解析 app_config_dir: {e}"))?;

    Ok(RuntimePaths {
        db_path: local_data.join(DEFAULT_LEDGER_DB_RELATIVE_PATH),
        sync_dir: config_dir.join(DEFAULT_SYNC_DIR_NAME),
        legacy_rules_dir: Some(local_data.join(DEFAULT_LEGACY_RULES_DIR_NAME)),
        portable_mode: false,
    })
}
