use super::{
    analysis_export_snapshot_at_db_path, analysis_export_write_file, share_poster_write_png, AnalysisExportRequest,
};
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
            fire_deduct_liabilities: None,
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
    assert!(payload
        .get("consumption")
        .and_then(|v| v.get("categories"))
        .is_some());
    assert!(payload.get("budget_items").is_some());
    assert!(payload.get("budget_monthly_review").is_some());
    assert!(payload.get("prior_year_summary").is_some());
    assert!(payload
        .pointer("/investment_returns/drawdowns/portfolio_since_inception")
        .is_some());
    assert_eq!(
        payload.get("fire_withdrawal_rate").and_then(Value::as_str),
        Some("0.04")
    );
    let _ = fs::remove_file(db_path);
}

#[test]
fn snapshot_exports_fire_withdrawal_rate_and_budget_details_for_seeded_db() {
    use crate::budget::{upsert_monthly_budget_item_at_db_path, MonthlyBudgetItemUpsertRequest};
    use crate::record_mutations::{
        upsert_manual_asset_valuation_at_db_path, ManualAssetValuationUpsertRequest,
    };

    let db_path = create_temp_test_db();
    apply_all_migrations_for_test(&db_path);
    upsert_manual_asset_valuation_at_db_path(
        &db_path,
        ManualAssetValuationUpsertRequest {
            asset_class: Some("cash".into()),
            snapshot_date: Some("2026-06-01".into()),
            account_id: None,
            account_name: Some("活期储蓄".into()),
            value: Some("300000".into()),
        },
    )
    .expect("seed cash");
    upsert_monthly_budget_item_at_db_path(
        &db_path,
        MonthlyBudgetItemUpsertRequest {
            id: None,
            name: Some("生活开支".into()),
            monthly_amount: Some("10000".into()),
            sort_order: Some("10".into()),
            is_active: Some("true".into()),
        },
    )
    .expect("seed budget");

    let payload = analysis_export_snapshot_at_db_path(
        &db_path,
        AnalysisExportRequest {
            year: Some("2026".to_string()),
            wealth_curve_preset: Some("since_inception".to_string()),
            include_consumption_detail: Some("false".to_string()),
            fire_withdrawal_rate: Some("0.03".to_string()),
            fire_deduct_liabilities: None,
        },
    )
    .expect("snapshot");

    assert_eq!(
        payload
            .pointer("/fire/withdrawal_rate_pct_text")
            .and_then(Value::as_str),
        Some("3.00%")
    );
    assert_eq!(
        payload
            .pointer("/fire/investable_assets/total_cents")
            .and_then(Value::as_i64),
        Some(30_000_000)
    );
    assert_eq!(
        payload
            .pointer("/fire/metrics/required_assets_cents")
            .and_then(Value::as_i64),
        Some(400_000_000)
    );
    assert!(payload
        .pointer("/budget_items/rows")
        .and_then(Value::as_array)
        .map(|rows| rows.iter().any(|r| r.get("name").and_then(Value::as_str) == Some("生活开支")))
        .unwrap_or(false));
    let _ = fs::remove_file(db_path);
}

#[test]
fn share_poster_writes_png_and_rejects_bad_input() {
    use base64::Engine as _;
    let png = [0x89, b'P', b'N', b'G', 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 0];
    let encoded = base64::engine::general_purpose::STANDARD.encode(png);
    let dir = std::env::temp_dir().join(format!("kw_share_poster_{}", Uuid::new_v4()));
    let target = dir.join("poster.png");

    let ok = share_poster_write_png(
        target.to_string_lossy().to_string(),
        format!("data:image/png;base64,{encoded}"),
    )
    .expect("write png");
    assert_eq!(ok.get("bytes").and_then(Value::as_u64), Some(png.len() as u64));
    assert_eq!(fs::read(&target).expect("read back"), png);

    let wrong_ext =
        share_poster_write_png(dir.join("poster.jpg").to_string_lossy().to_string(), encoded.clone());
    assert!(wrong_ext.is_err());
    let not_png = base64::engine::general_purpose::STANDARD.encode(b"hello world");
    assert!(share_poster_write_png(target.to_string_lossy().to_string(), not_png).is_err());
    assert!(share_poster_write_png(target.to_string_lossy().to_string(), "%%%".to_string()).is_err());
    let _ = fs::remove_dir_all(dir);
}

#[test]
fn write_file_rejects_non_markdown_path() {
    let target = std::env::temp_dir().join(format!("kw_analysis_export_{}.txt", Uuid::new_v4()));
    let result =
        analysis_export_write_file(target.to_string_lossy().to_string(), "# x".to_string());
    assert!(result.is_err());
}
