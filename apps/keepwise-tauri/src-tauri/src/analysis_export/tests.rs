use super::{analysis_export_snapshot_at_db_path, analysis_export_write_file, AnalysisExportRequest};
use rusqlite::Connection;
use serde_json::Value;
use std::fs;
use std::path::{Path, PathBuf};
use uuid::Uuid;

fn repo_root() -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR"))
        .parent()
        .expect("src-tauri parent")
        .parent()
        .expect("app root parent")
        .parent()
        .expect("repo root")
        .to_path_buf()
}

fn create_temp_test_db() -> PathBuf {
    let path = std::env::temp_dir().join(format!("kw_analysis_export_{}.sqlite", Uuid::new_v4()));
    if path.exists() {
        let _ = fs::remove_file(&path);
    }
    path
}

fn apply_all_migrations_for_test(db_path: &Path) {
    let conn = Connection::open(db_path).expect("open temp db");
    let mut entries = fs::read_dir(repo_root().join("db/migrations"))
        .expect("read migrations")
        .map(|entry| entry.expect("migration dir entry").path())
        .collect::<Vec<_>>();
    entries.sort();
    for path in entries {
        let sql = fs::read_to_string(&path).expect("read migration sql");
        conn.execute_batch(&sql)
            .unwrap_or_else(|e| panic!("apply migration {} failed: {e}", path.display()));
    }
}

#[test]
fn snapshot_returns_structured_payload_for_empty_db() {
    let db_path = create_temp_test_db();
    apply_all_migrations_for_test(&db_path);
    let payload = analysis_export_snapshot_at_db_path(
        &db_path,
        AnalysisExportRequest {
            year: Some("2026".to_string()),
            wealth_curve_preset: Some("since_inception".to_string()),
            include_consumption_detail: Some("false".to_string()),
            fire_withdrawal_rate: Some("0.04".to_string()),
        },
    )
    .expect("snapshot");

    assert!(payload
        .get("generated_at")
        .and_then(Value::as_str)
        .is_some());
    assert!(payload.get("wealth_overview").is_some());
    assert_eq!(
        payload
            .get("account_notes")
            .and_then(Value::as_array)
            .map(Vec::len),
        Some(0)
    );
    assert!(payload
        .get("consumption")
        .and_then(|v| v.get("transactions"))
        .is_none());
}

#[test]
fn write_file_rejects_non_markdown_path() {
    let target = std::env::temp_dir().join(format!("kw_analysis_export_{}.txt", Uuid::new_v4()));
    let result =
        analysis_export_write_file(target.to_string_lossy().to_string(), "# x".to_string());
    assert!(result.is_err());
}
