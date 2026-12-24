#![recursion_limit = "512"]

mod account_catalog;
mod account_notes;
mod analysis_export;
mod budget;
mod imports;
pub mod investment;
mod refunds;
mod ledger_db;
mod portable;
mod read_queries;
mod record_mutations;
mod rules_management;
mod rules_store;
mod sync;
#[cfg(test)]
mod test_support;
mod transaction_mutations;
pub mod wealth;

pub use investment::{
    investment_curve_benchmarks_query_at_db_path, investment_curve_query_at_db_path,
    investment_return_query_at_db_path, investment_returns_query_at_db_path,
    InvestmentCurveQueryRequest, InvestmentReturnQueryRequest, InvestmentReturnsQueryRequest,
};
pub use wealth::{
    wealth_curve_query_at_db_path, wealth_overview_query_at_db_path, WealthCurveQueryRequest,
    WealthOverviewQueryRequest,
};

use keep_tauri_core::window::{build_suite_main_window, SuiteWindowOptions};

pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            keep_tauri_core::updater::init(app, "gameknife/KeepWise");
            build_suite_main_window(
                app,
                SuiteWindowOptions {
                    title: Some("知衡 KeepWise".to_string()),
                    // WebView2 数据目录由 main.rs 的 WEBVIEW2_USER_DATA_FOLDER 固定，保留既有本地设置
                    webview_root: None,
                    extra_init_script: None,
                },
            )?;
            Ok(())
        })
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            keep_tauri_core::updater::keep_update_check,
            keep_tauri_core::updater::keep_update_install,
            keep_tauri_core::updater::keep_update_open_notes,
            ledger_db::ledger_db_status,
            ledger_db::ledger_db_import_from_path,
            ledger_db::ledger_db_export_to_path,
            ledger_db::ledger_db_admin_reset_all,
            ledger_db::ledger_db_admin_reset_transactions,
            investment::investment_return_query,
            investment::investment_returns_query,
            investment::investment_curve_query,
            investment::investment_curve_benchmarks_query,
            wealth::wealth_overview_query,
            wealth::wealth_curve_query,
            budget::query_monthly_budget_items,
            budget::upsert_monthly_budget_item,
            budget::delete_monthly_budget_item,
            budget::query_budget_overview,
            budget::query_budget_monthly_review,
            budget::query_salary_income_overview,
            budget::query_consumption_report,
            budget::query_fire_progress,
            read_queries::query_transactions,
            read_queries::query_investments,
            read_queries::query_asset_valuations,
            read_queries::query_import_jobs,
            account_catalog::query_account_catalog,
            account_catalog::upsert_account_catalog_entry,
            account_catalog::delete_account_catalog_entry,
            account_notes::query_account_notes,
            account_notes::upsert_account_note,
            account_notes::delete_account_note,
            analysis_export::analysis_export_snapshot,
            analysis_export::analysis_export_write_file,
            analysis_export::share_poster_write_png,
            record_mutations::upsert_manual_investment,
            record_mutations::update_investment_record,
            record_mutations::delete_investment_record,
            record_mutations::upsert_manual_asset_valuation,
            record_mutations::update_asset_valuation,
            record_mutations::delete_asset_valuation,
            transaction_mutations::update_transaction_analysis_exclusion,
            transaction_mutations::confirm_transaction_review,
            imports::yzxy::yzxy_preview_file,
            imports::yzxy::yzxy_import_file,
            refunds::refund_review,
            refunds::refund_decide,
            imports::cmb_eml::cmb_eml_preview,
            imports::cmb_eml::cmb_eml_import,
            imports::cmb_pdf::cmb_bank_pdf_preview,
            imports::cmb_pdf::cmb_bank_pdf_import,
            rules_management::query_merchant_map_rules,
            rules_management::upsert_merchant_map_rule,
            rules_management::delete_merchant_map_rule,
            rules_management::query_category_rules,
            rules_management::upsert_category_rule,
            rules_management::delete_category_rule,
            rules_management::query_bank_transfer_whitelist_rules,
            rules_management::upsert_bank_transfer_whitelist_rule,
            rules_management::delete_bank_transfer_whitelist_rule,
            rules_management::query_analysis_exclusion_rules,
            rules_management::upsert_analysis_exclusion_rule,
            rules_management::delete_analysis_exclusion_rule,
            rules_management::query_merchant_rule_suggestions,
            sync::sync_setup_create,
            sync::sync_share_code_generate,
            sync::sync_share_code_parse,
            sync::sync_setup_link,
            sync::sync_test_connection,
            sync::sync_status,
            sync::sync_poll_remote_update,
            sync::sync_reconcile,
            sync::sync_resolve_conflict,
            sync::sync_set_auto_policy
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
