use super::*;

fn compute_curve_drawdown_summary(curve_payload: &Value) -> Value {
    let Some(rows) = curve_payload.get("rows").and_then(Value::as_array) else {
        return json!({
            "max_drawdown": Value::Null,
            "max_drawdown_pct_text": "-",
            "peak_date": Value::Null,
            "trough_date": Value::Null,
        });
    };

    let mut peak_nav: Option<(f64, String)> = None;
    let mut max_dd = 0.0_f64;
    let mut dd_peak_date: Option<String> = None;
    let mut dd_trough_date: Option<String> = None;

    for row in rows {
        let Some(rate) = row.get("cumulative_return_rate").and_then(Value::as_f64) else {
            continue;
        };
        if !rate.is_finite() {
            continue;
        }
        let nav = 1.0 + rate;
        if nav <= 0.0 {
            continue;
        }
        let date = row
            .get("snapshot_date")
            .and_then(Value::as_str)
            .unwrap_or("")
            .to_string();

        match &peak_nav {
            Some((peak_val, peak_dt)) if nav >= *peak_val => {
                peak_nav = Some((nav, if date.is_empty() { peak_dt.clone() } else { date }));
            }
            Some((peak_val, peak_dt)) => {
                let dd = (nav - *peak_val) / *peak_val;
                if dd < max_dd {
                    max_dd = dd;
                    dd_peak_date = Some(peak_dt.clone());
                    dd_trough_date = if date.is_empty() { None } else { Some(date) };
                }
            }
            None => {
                peak_nav = Some((nav, date));
            }
        }
    }

    if peak_nav.is_none() {
        return json!({
            "max_drawdown": Value::Null,
            "max_drawdown_pct_text": "-",
            "peak_date": Value::Null,
            "trough_date": Value::Null,
        });
    }

    let rounded = (max_dd * 100_000_000.0).round() / 100_000_000.0;
    json!({
        "max_drawdown": rounded,
        "max_drawdown_pct_text": format!("{:.2}%", max_dd * 100.0),
        "peak_date": dd_peak_date,
        "trough_date": dd_trough_date,
    })
}

fn build_prior_year_summary(db_path: &Path, year_str: &str) -> Value {
    let Ok(year_num) = year_str.parse::<i32>() else {
        return json!({});
    };
    let prev_year = (year_num - 1).to_string();
    let prev_income = query_salary_income_overview_at_db_path(
        db_path,
        BudgetYearQueryRequest {
            year: Some(prev_year.clone()),
        },
    )
    .ok();
    let prev_consumption = query_consumption_report_at_db_path(
        db_path,
        ConsumptionReportQueryRequest {
            year: Some(prev_year.clone()),
        },
    )
    .ok();

    let prev_income_total_cents = prev_income
        .as_ref()
        .and_then(|v| v.pointer("/summary/total_income_cents"))
        .and_then(Value::as_i64);
    let prev_salary_total_cents = prev_income
        .as_ref()
        .and_then(|v| v.pointer("/summary/salary_total_cents"))
        .and_then(Value::as_i64);
    let prev_months_with_salary = prev_income
        .as_ref()
        .and_then(|v| v.pointer("/summary/months_with_salary"))
        .and_then(Value::as_i64);
    let prev_consumption_total_cents = prev_consumption
        .as_ref()
        .and_then(|v| v.get("consumption_total_value"))
        .and_then(Value::as_f64)
        .map(|v| (v * 100.0).round() as i64);
    let prev_consumption_months = prev_consumption
        .as_ref()
        .and_then(|v| v.get("months"))
        .and_then(Value::as_array)
        .map(Vec::len)
        .unwrap_or(0);

    json!({
        "year": prev_year,
        "total_income_cents": prev_income_total_cents,
        "salary_total_cents": prev_salary_total_cents,
        "months_with_salary": prev_months_with_salary,
        "consumption_total_cents": prev_consumption_total_cents,
        "consumption_month_count": prev_consumption_months,
    })
}

pub fn analysis_export_snapshot_at_db_path(
    db_path: &Path,
    req: AnalysisExportRequest,
) -> Result<Value, String> {
    let now = Local::now();
    let year = req
        .year
        .unwrap_or_else(|| now.date_naive().year().to_string())
        .trim()
        .to_string();
    let wealth_curve_preset = req
        .wealth_curve_preset
        .unwrap_or_else(|| "since_inception".to_string())
        .trim()
        .to_string();
    let include_consumption_detail = bool_param(req.include_consumption_detail.as_deref(), false);
    let fire_withdrawal_rate = req
        .fire_withdrawal_rate
        .unwrap_or_else(|| "0.04".to_string())
        .trim()
        .to_string();

    let wealth_overview = safe_payload(
        "wealth_overview",
        wealth_overview_query_at_db_path(
            db_path,
            WealthOverviewQueryRequest {
                as_of_date: None,
                include_investment: Some("true".to_string()),
                include_cash: Some("true".to_string()),
                include_real_estate: Some("true".to_string()),
                include_liability: Some("true".to_string()),
            },
        ),
    );
    let as_of = wealth_overview
        .get("summary")
        .and_then(|v| v.get("as_of"))
        .and_then(Value::as_str)
        .or_else(|| wealth_overview.get("as_of").and_then(Value::as_str))
        .unwrap_or("")
        .to_string();

    let wealth_curve = safe_payload(
        "wealth_curve",
        wealth_curve_query_at_db_path(
            db_path,
            WealthCurveQueryRequest {
                preset: Some(wealth_curve_preset.clone()),
                from_date: None,
                to_date: None,
                include_investment: Some("true".to_string()),
                include_cash: Some("true".to_string()),
                include_real_estate: Some("true".to_string()),
                include_liability: Some("true".to_string()),
            },
        ),
    );

    let portfolio_return = |preset: &str| {
        safe_payload(
            &format!("portfolio_{preset}"),
            investment_return_query_at_db_path(
                db_path,
                InvestmentReturnQueryRequest {
                    account_id: PORTFOLIO_ACCOUNT_ID.to_string(),
                    preset: Some(preset.to_string()),
                    from_date: None,
                    to_date: None,
                },
            ),
        )
    };

    let portfolio_drawdown = |preset: &str| {
        match investment_curve_query_at_db_path(
            db_path,
            InvestmentCurveQueryRequest {
                account_id: PORTFOLIO_ACCOUNT_ID.to_string(),
                preset: Some(preset.to_string()),
                from_date: None,
                to_date: None,
                benchmark_source: None,
            },
        ) {
            Ok(curve) => compute_curve_drawdown_summary(&curve),
            Err(_) => json!({
                "max_drawdown": Value::Null,
                "max_drawdown_pct_text": "-",
                "peak_date": Value::Null,
                "trough_date": Value::Null,
            }),
        }
    };

    let accounts_returns = |preset: &str| {
        safe_payload(
            &format!("accounts_{preset}"),
            investment_returns_query_at_db_path(
                db_path,
                InvestmentReturnsQueryRequest {
                    preset: Some(preset.to_string()),
                    from_date: None,
                    to_date: None,
                    keyword: None,
                    limit: Some(500),
                },
            ),
        )
    };

    let fire_req = FireProgressQueryRequest {
        year: Some(year.clone()),
        withdrawal_rate: Some(fire_withdrawal_rate.clone()),
        deduct_liabilities: req.fire_deduct_liabilities.clone(),
    };
    let consumption_req = ConsumptionReportQueryRequest {
        year: Some(year.clone()),
    };

    let consumption = safe_payload(
        "consumption",
        query_consumption_report_at_db_path(db_path, consumption_req),
    );
    let consumption = if include_consumption_detail {
        consumption
    } else {
        prune_consumption_detail(consumption)
    };

    let account_notes_payload =
        query_account_notes_at_db_path(db_path, AccountNotesQueryRequest { account_id: None })?;
    let account_notes = account_notes_payload
        .get("rows")
        .cloned()
        .unwrap_or_else(|| json!([]));

    Ok(json!({
        "generated_at": now.format("%Y-%m-%dT%H:%M:%S%:z").to_string(),
        "as_of": as_of,
        "year": year,
        "wealth_curve_preset": wealth_curve_preset,
        "include_consumption_detail": include_consumption_detail,
        "fire_withdrawal_rate": fire_withdrawal_rate,
        "wealth_overview": wealth_overview,
        "wealth_curve": wealth_curve,
        "investment_returns": {
            "portfolio_ytd": portfolio_return("ytd"),
            "portfolio_1y": portfolio_return("1y"),
            "portfolio_3y": portfolio_return("3y"),
            "portfolio_since_inception": portfolio_return("since_inception"),
            "drawdowns": {
                "portfolio_ytd": portfolio_drawdown("ytd"),
                "portfolio_1y": portfolio_drawdown("1y"),
                "portfolio_3y": portfolio_drawdown("3y"),
                "portfolio_since_inception": portfolio_drawdown("since_inception"),
            },
            "accounts_ytd": accounts_returns("ytd"),
            "accounts_1y": accounts_returns("1y"),
            "accounts_since_inception": accounts_returns("since_inception"),
        },
        "fire": safe_payload("fire", query_fire_progress_at_db_path(db_path, fire_req)),
        "budget_overview": safe_payload(
            "budget_overview",
            query_budget_overview_at_db_path(
                db_path,
                BudgetYearQueryRequest {
                    year: Some(year.clone()),
                },
            ),
        ),
        "budget_items": safe_payload(
            "budget_items",
            query_monthly_budget_items_at_db_path(db_path, MonthlyBudgetItemsQueryRequest {}),
        ),
        "budget_monthly_review": safe_payload(
            "budget_monthly_review",
            query_budget_monthly_review_at_db_path(
                db_path,
                BudgetYearQueryRequest {
                    year: Some(year.clone()),
                },
            ),
        ),
        "salary_income": safe_payload(
            "salary_income",
            query_salary_income_overview_at_db_path(
                db_path,
                BudgetYearQueryRequest {
                    year: Some(year.clone()),
                },
            ),
        ),
        "prior_year_summary": build_prior_year_summary(db_path, &year),
        "consumption": consumption,
        "account_catalog": safe_payload(
            "account_catalog",
            query_account_catalog_at_db_path(
                db_path,
                AccountCatalogQueryRequest {
                    kind: Some("all".to_string()),
                    keyword: None,
                    limit: Some(1000),
                },
            ),
        ),
        "account_notes": account_notes,
    }))
}
