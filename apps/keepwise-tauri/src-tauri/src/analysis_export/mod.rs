use chrono::{Datelike, Local};
use serde::Deserialize;
use serde_json::{json, Value};
use std::path::Path;
use tauri::AppHandle;

use crate::account_catalog::{query_account_catalog_at_db_path, AccountCatalogQueryRequest};
use crate::account_notes::{query_account_notes_at_db_path, AccountNotesQueryRequest};
use crate::budget::{
    query_budget_monthly_review_at_db_path, query_budget_overview_at_db_path,
    query_consumption_report_at_db_path, query_fire_progress_at_db_path,
    query_monthly_budget_items_at_db_path, query_salary_income_overview_at_db_path,
    BudgetYearQueryRequest, ConsumptionReportQueryRequest, FireProgressQueryRequest,
    MonthlyBudgetItemsQueryRequest,
};
use crate::investment::{
    investment_curve_query_at_db_path, investment_return_query_at_db_path,
    investment_returns_query_at_db_path, InvestmentCurveQueryRequest, InvestmentReturnQueryRequest,
    InvestmentReturnsQueryRequest,
};
use crate::ledger_db::resolve_ledger_db_path;
use crate::wealth::{
    wealth_curve_query_at_db_path, wealth_overview_query_at_db_path, WealthCurveQueryRequest,
    WealthOverviewQueryRequest,
};

const PORTFOLIO_ACCOUNT_ID: &str = "__portfolio__";
const MAX_EXPORT_BYTES: usize = 10 * 1024 * 1024;

#[derive(Debug, Default, Deserialize)]
pub struct AnalysisExportRequest {
    pub year: Option<String>,
    pub wealth_curve_preset: Option<String>,
    pub include_consumption_detail: Option<String>,
    pub fire_withdrawal_rate: Option<String>,
    pub fire_deduct_liabilities: Option<String>,
}

fn bool_param(raw: Option<&str>, default_value: bool) -> bool {
    match raw.unwrap_or_default().trim().to_lowercase().as_str() {
        "true" | "1" | "yes" => true,
        "false" | "0" | "no" => false,
        _ => default_value,
    }
}

fn safe_payload(label: &str, result: Result<Value, String>) -> Value {
    match result {
        Ok(value) => value,
        Err(err) => json!({
            "error": err,
            "source": label,
        }),
    }
}

fn prune_consumption_detail(mut payload: Value) -> Value {
    if let Some(obj) = payload.as_object_mut() {
        obj.remove("transactions");
        obj.remove("merchants");
        obj.remove("all_expense_categories");
    }
    payload
}

mod file;
mod snapshot;
#[cfg(test)]
mod tests;

pub use file::*;
pub use snapshot::*;
