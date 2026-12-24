use keep_tauri_core::portable::{is_portable_dir, resolve_executable_anchor_dir};
use std::path::PathBuf;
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

pub(crate) fn resolve_runtime_paths(app: &AppHandle) -> Result<RuntimePaths, String> {
    if let Some(anchor_dir) = resolve_executable_anchor_dir() {
        if is_portable_dir(
            &anchor_dir,
            "KEEPWISE_PORTABLE",
            &[PORTABLE_DB_FILE_NAME, PORTABLE_MARKER_FILE_NAME],
        ) {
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
