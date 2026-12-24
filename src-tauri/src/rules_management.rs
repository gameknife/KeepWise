use rusqlite::{params, params_from_iter, types::Value as SqlValue, Connection};
use serde::Deserialize;
use serde_json::{json, Value};
#[cfg(test)]
use std::collections::BTreeMap;
use std::collections::HashMap;
use tauri::AppHandle;

use crate::ledger_db::resolve_ledger_db_path;

const RULE_MATCH_TYPES: &[&str] = &["exact", "contains", "prefix", "regex"];

#[derive(Debug, Deserialize)]
pub struct RulesListQueryRequest {
    pub keyword: Option<String>,
    pub limit: Option<u32>,
}

#[derive(Debug, Deserialize)]
pub struct MerchantMapUpsertRequest {
    pub merchant_normalized: Option<String>,
    pub expense_category: Option<String>,
    pub confidence: Option<String>,
    pub note: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct MerchantMapDeleteRequest {
    pub merchant_normalized: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct CategoryRuleUpsertRequest {
    pub priority: Option<String>,
    pub match_type: Option<String>,
    pub pattern: Option<String>,
    pub expense_category: Option<String>,
    pub confidence: Option<String>,
    pub note: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct CategoryRuleDeleteRequest {
    pub match_type: Option<String>,
    pub pattern: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct BankTransferWhitelistQueryRequest {
    pub keyword: Option<String>,
    pub limit: Option<u32>,
    pub active_only: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct BankTransferWhitelistUpsertRequest {
    pub name: Option<String>,
    pub is_active: Option<String>,
    pub note: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct BankTransferWhitelistDeleteRequest {
    pub name: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct AnalysisExclusionQueryRequest {
    pub keyword: Option<String>,
    pub limit: Option<u32>,
    pub enabled_only: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct AnalysisExclusionUpsertRequest {
    pub enabled: Option<String>,
    pub rule_name: Option<String>,
    pub merchant_contains: Option<String>,
    pub description_contains: Option<String>,
    pub expense_category: Option<String>,
    pub min_amount: Option<String>,
    pub max_amount: Option<String>,
    pub start_date: Option<String>,
    pub end_date: Option<String>,
    pub reason: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct AnalysisExclusionDeleteRequest {
    pub rule_name: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct MerchantRuleSuggestionsQueryRequest {
    pub keyword: Option<String>,
    pub limit: Option<u32>,
    pub only_unmapped: Option<String>,
}

fn parse_limit(raw: Option<u32>, default_limit: usize, max_limit: usize) -> usize {
    let val = raw.unwrap_or(default_limit as u32) as usize;
    val.clamp(1, max_limit)
}

fn parse_boolish(raw: Option<&str>, default_val: bool) -> Result<bool, String> {
    let text = raw.unwrap_or_default().trim().to_lowercase();
    if text.is_empty() {
        return Ok(default_val);
    }
    match text.as_str() {
        "1" | "true" | "yes" | "y" | "on" => Ok(true),
        "0" | "false" | "no" | "n" | "off" => Ok(false),
        _ => Err(format!("布尔参数格式不合法: {text}")),
    }
}

fn parse_confidence_text(raw: Option<String>, default_val: f64) -> Result<String, String> {
    let text = raw.unwrap_or_default().trim().to_string();
    let val = if text.is_empty() {
        default_val
    } else {
        text.parse::<f64>()
            .map_err(|_| format!("confidence 必须是 0~1 数字: {text}"))?
    };
    if !(0.0..=1.0).contains(&val) {
        return Err("confidence 必须在 0 到 1 之间".to_string());
    }
    Ok(format!("{val:.2}"))
}

fn parse_priority_i64(raw: Option<String>, default_val: i64) -> Result<i64, String> {
    let text = raw.unwrap_or_default().trim().to_string();
    if text.is_empty() {
        return Ok(default_val);
    }
    text.parse::<i64>()
        .map_err(|_| format!("priority 必须是整数: {text}"))
}

fn cents_to_yuan_text(cents: i64) -> String {
    format!("{:.2}", cents as f64 / 100.0)
}

#[cfg(test)]
fn sort_category_rows(rows: &mut [BTreeMap<String, String>]) {
    rows.sort_by(|a, b| {
        let pa = a
            .get("priority")
            .and_then(|v| v.parse::<i64>().ok())
            .unwrap_or(9999);
        let pb = b
            .get("priority")
            .and_then(|v| v.parse::<i64>().ok())
            .unwrap_or(9999);
        pa.cmp(&pb)
            .then_with(|| a.get("match_type").cmp(&b.get("match_type")))
            .then_with(|| a.get("pattern").cmp(&b.get("pattern")))
    });
}

fn open_db(app: &AppHandle) -> Result<(Connection, String), String> {
    let db_path = resolve_ledger_db_path(app)?;
    let conn = Connection::open(&db_path).map_err(|e| format!("打开数据库失败: {e}"))?;
    Ok((conn, db_path.to_string_lossy().to_string()))
}

#[tauri::command]
pub fn query_merchant_map_rules(app: AppHandle, req: RulesListQueryRequest) -> Result<Value, String> {
    let (conn, db_path) = open_db(&app)?;
    let keyword = req.keyword.unwrap_or_default().trim().to_lowercase();
    let limit = parse_limit(req.limit, 200, 1000);
    let mut stmt = conn
        .prepare("SELECT merchant_normalized, expense_category, confidence, note FROM rule_merchant_map ORDER BY merchant_normalized ASC")
        .map_err(|e| format!("查询商户映射失败: {e}"))?;
    let rows = stmt
        .query_map([], |row| {
            Ok((
                row.get::<_, String>(0)?,
                row.get::<_, String>(1)?,
                format!("{:.2}", row.get::<_, f64>(2)?),
                row.get::<_, String>(3)?,
            ))
        })
        .map_err(|e| format!("查询商户映射失败: {e}"))?
        .filter_map(Result::ok)
        .filter(|(m, c, _, n)| {
            keyword.is_empty()
                || m.to_lowercase().contains(&keyword)
                || c.to_lowercase().contains(&keyword)
                || n.to_lowercase().contains(&keyword)
        })
        .take(limit)
        .map(|(merchant_normalized, expense_category, confidence, note)| {
            json!({
                "merchant_normalized": merchant_normalized,
                "expense_category": expense_category,
                "confidence": confidence,
                "note": note,
            })
        })
        .collect::<Vec<_>>();
    Ok(json!({
        "summary": { "count": rows.len(), "limit": limit, "keyword": keyword, "file_path": db_path },
        "rows": rows,
    }))
}

#[tauri::command]
pub fn upsert_merchant_map_rule(
    app: AppHandle,
    req: MerchantMapUpsertRequest,
) -> Result<Value, String> {
    let merchant = req.merchant_normalized.unwrap_or_default().trim().to_string();
    let category = req.expense_category.unwrap_or_default().trim().to_string();
    if merchant.is_empty() {
        return Err("merchant_normalized 必填".to_string());
    }
    if category.is_empty() {
        return Err("expense_category 必填".to_string());
    }
    let confidence_str = parse_confidence_text(req.confidence, 0.95)?;
    let confidence = confidence_str.parse::<f64>().unwrap_or(0.95);
    let note = req.note.unwrap_or_default().trim().to_string();

    let (conn, db_path) = open_db(&app)?;
    conn.execute(
        r#"
        INSERT OR REPLACE INTO rule_merchant_map(
            merchant_normalized, expense_category, confidence, note, updated_at
        ) VALUES (?1, ?2, ?3, ?4, datetime('now'))
        "#,
        params![merchant, category, confidence, note],
    )
    .map_err(|e| format!("写入商户映射失败: {e}"))?;

    Ok(json!({
        "file_path": db_path,
        "row": {
            "merchant_normalized": merchant,
            "expense_category": category,
            "confidence": confidence_str,
            "note": note,
        }
    }))
}

#[tauri::command]
pub fn delete_merchant_map_rule(
    app: AppHandle,
    req: MerchantMapDeleteRequest,
) -> Result<Value, String> {
    let merchant = req.merchant_normalized.unwrap_or_default().trim().to_string();
    if merchant.is_empty() {
        return Err("merchant_normalized 必填".to_string());
    }
    let (conn, db_path) = open_db(&app)?;
    let deleted = conn
        .execute(
            "DELETE FROM rule_merchant_map WHERE merchant_normalized = ?1",
            [&merchant],
        )
        .map_err(|e| format!("删除商户映射失败: {e}"))?;
    Ok(json!({ "file_path": db_path, "deleted": deleted > 0, "merchant_normalized": merchant }))
}

#[tauri::command]
pub fn query_category_rules(app: AppHandle, req: RulesListQueryRequest) -> Result<Value, String> {
    let (conn, db_path) = open_db(&app)?;
    let keyword = req.keyword.unwrap_or_default().trim().to_lowercase();
    let limit = parse_limit(req.limit, 200, 1000);
    let mut stmt = conn
        .prepare("SELECT priority, match_type, pattern, expense_category, confidence, note FROM rule_category_patterns ORDER BY priority ASC, match_type ASC, pattern ASC")
        .map_err(|e| format!("查询分类规则失败: {e}"))?;
    let rows = stmt
        .query_map([], |row| {
            Ok((
                row.get::<_, i64>(0)?,
                row.get::<_, String>(1)?,
                row.get::<_, String>(2)?,
                row.get::<_, String>(3)?,
                format!("{:.2}", row.get::<_, f64>(4)?),
                row.get::<_, String>(5)?,
            ))
        })
        .map_err(|e| format!("查询分类规则失败: {e}"))?
        .filter_map(Result::ok)
        .filter(|(_, m, p, c, _, n)| {
            keyword.is_empty()
                || m.to_lowercase().contains(&keyword)
                || p.to_lowercase().contains(&keyword)
                || c.to_lowercase().contains(&keyword)
                || n.to_lowercase().contains(&keyword)
        })
        .take(limit)
        .map(|(priority, match_type, pattern, expense_category, confidence, note)| {
            json!({
                "priority": priority.to_string(),
                "match_type": match_type,
                "pattern": pattern,
                "expense_category": expense_category,
                "confidence": confidence,
                "note": note,
            })
        })
        .collect::<Vec<_>>();
    Ok(json!({
        "summary": { "count": rows.len(), "limit": limit, "keyword": keyword, "file_path": db_path },
        "rows": rows,
    }))
}

#[tauri::command]
pub fn upsert_category_rule(app: AppHandle, req: CategoryRuleUpsertRequest) -> Result<Value, String> {
    let priority = parse_priority_i64(req.priority, 500)?;
    let match_type = req
        .match_type
        .unwrap_or_else(|| "contains".to_string())
        .trim()
        .to_lowercase();
    if !RULE_MATCH_TYPES.contains(&match_type.as_str()) {
        return Err("match_type 仅支持 exact/contains/prefix/regex".to_string());
    }
    let pattern = req.pattern.unwrap_or_default().trim().to_string();
    let category = req.expense_category.unwrap_or_default().trim().to_string();
    if pattern.is_empty() || category.is_empty() {
        return Err("pattern 与 expense_category 均必填".to_string());
    }
    let confidence_str = parse_confidence_text(req.confidence, 0.70)?;
    let confidence = confidence_str.parse::<f64>().unwrap_or(0.70);
    let note = req.note.unwrap_or_default().trim().to_string();

    let (conn, db_path) = open_db(&app)?;
    conn.execute(
        r#"
        INSERT OR REPLACE INTO rule_category_patterns(
            match_type, pattern, priority, expense_category, confidence, note, updated_at
        ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, datetime('now'))
        "#,
        params![match_type, pattern, priority, category, confidence, note],
    )
    .map_err(|e| format!("写入分类规则失败: {e}"))?;

    Ok(json!({
        "file_path": db_path,
        "row": {
            "priority": priority.to_string(),
            "match_type": match_type,
            "pattern": pattern,
            "expense_category": category,
            "confidence": confidence_str,
            "note": note,
        }
    }))
}

#[tauri::command]
pub fn delete_category_rule(app: AppHandle, req: CategoryRuleDeleteRequest) -> Result<Value, String> {
    let match_type = req.match_type.unwrap_or_default().trim().to_lowercase();
    let pattern = req.pattern.unwrap_or_default().trim().to_string();
    if match_type.is_empty() || pattern.is_empty() {
        return Err("match_type 与 pattern 均必填".to_string());
    }
    let (conn, db_path) = open_db(&app)?;
    let deleted = conn
        .execute(
            "DELETE FROM rule_category_patterns WHERE match_type = ?1 AND pattern = ?2",
            params![match_type, pattern],
        )
        .map_err(|e| format!("删除分类规则失败: {e}"))?;
    Ok(json!({ "file_path": db_path, "deleted": deleted > 0, "match_type": match_type, "pattern": pattern }))
}

#[tauri::command]
pub fn query_bank_transfer_whitelist_rules(
    app: AppHandle,
    req: BankTransferWhitelistQueryRequest,
) -> Result<Value, String> {
    let (conn, db_path) = open_db(&app)?;
    let keyword = req.keyword.unwrap_or_default().trim().to_lowercase();
    let limit = parse_limit(req.limit, 200, 1000);
    let active_only = parse_boolish(req.active_only.as_deref(), false)?;
    let mut stmt = conn
        .prepare("SELECT name, is_active, note FROM rule_bank_transfer_whitelist ORDER BY name ASC")
        .map_err(|e| format!("查询转账白名单失败: {e}"))?;
    let rows = stmt
        .query_map([], |row| {
            Ok((
                row.get::<_, String>(0)?,
                row.get::<_, i64>(1)? != 0,
                row.get::<_, String>(2)?,
            ))
        })
        .map_err(|e| format!("查询转账白名单失败: {e}"))?
        .filter_map(Result::ok)
        .filter(|(name, active, note)| {
            (!active_only || *active)
                && (keyword.is_empty()
                    || name.to_lowercase().contains(&keyword)
                    || note.to_lowercase().contains(&keyword))
        })
        .take(limit)
        .map(|(name, active, note)| {
            json!({
                "name": name,
                "is_active": if active { "1" } else { "0" },
                "note": note,
            })
        })
        .collect::<Vec<_>>();
    Ok(json!({
        "summary": { "count": rows.len(), "limit": limit, "keyword": keyword, "active_only": active_only, "file_path": db_path },
        "rows": rows,
    }))
}

#[tauri::command]
pub fn upsert_bank_transfer_whitelist_rule(
    app: AppHandle,
    req: BankTransferWhitelistUpsertRequest,
) -> Result<Value, String> {
    let name = req.name.unwrap_or_default().trim().to_string();
    if name.is_empty() {
        return Err("name 必填".to_string());
    }
    let is_active = parse_boolish(req.is_active.as_deref(), true)?;
    let note = req.note.unwrap_or_default().trim().to_string();
    let (conn, db_path) = open_db(&app)?;
    conn.execute(
        r#"
        INSERT OR REPLACE INTO rule_bank_transfer_whitelist(
            name, is_active, note, updated_at
        ) VALUES (?1, ?2, ?3, datetime('now'))
        "#,
        params![name, if is_active { 1_i64 } else { 0_i64 }, note],
    )
    .map_err(|e| format!("写入转账白名单失败: {e}"))?;
    Ok(json!({
        "file_path": db_path,
        "row": { "name": name, "is_active": if is_active { "1" } else { "0" }, "note": note }
    }))
}

#[tauri::command]
pub fn delete_bank_transfer_whitelist_rule(
    app: AppHandle,
    req: BankTransferWhitelistDeleteRequest,
) -> Result<Value, String> {
    let name = req.name.unwrap_or_default().trim().to_string();
    if name.is_empty() {
        return Err("name 必填".to_string());
    }
    let (conn, db_path) = open_db(&app)?;
    let deleted = conn
        .execute(
            "DELETE FROM rule_bank_transfer_whitelist WHERE name = ?1",
            [&name],
        )
        .map_err(|e| format!("删除转账白名单失败: {e}"))?;
    Ok(json!({ "file_path": db_path, "deleted": deleted > 0, "name": name }))
}

#[tauri::command]
pub fn query_analysis_exclusion_rules(
    app: AppHandle,
    req: AnalysisExclusionQueryRequest,
) -> Result<Value, String> {
    let (conn, db_path) = open_db(&app)?;
    let keyword = req.keyword.unwrap_or_default().trim().to_lowercase();
    let limit = parse_limit(req.limit, 200, 1000);
    let enabled_only = parse_boolish(req.enabled_only.as_deref(), false)?;
    let mut stmt = conn
        .prepare("SELECT enabled, rule_name, merchant_contains, description_contains, expense_category, min_amount, max_amount, start_date, end_date, reason FROM rule_analysis_exclusions ORDER BY rule_name ASC")
        .map_err(|e| format!("查询分析排除规则失败: {e}"))?;
    let rows = stmt
        .query_map([], |row| {
            Ok((
                row.get::<_, i64>(0)? != 0,
                row.get::<_, String>(1)?,
                row.get::<_, String>(2)?,
                row.get::<_, String>(3)?,
                row.get::<_, String>(4)?,
                row.get::<_, String>(5)?,
                row.get::<_, String>(6)?,
                row.get::<_, String>(7)?,
                row.get::<_, String>(8)?,
                row.get::<_, String>(9)?,
            ))
        })
        .map_err(|e| format!("查询分析排除规则失败: {e}"))?
        .filter_map(Result::ok)
        .filter(|(enabled, name, m, d, c, _, _, _, _, r)| {
            (!enabled_only || *enabled)
                && (keyword.is_empty()
                    || name.to_lowercase().contains(&keyword)
                    || m.to_lowercase().contains(&keyword)
                    || d.to_lowercase().contains(&keyword)
                    || c.to_lowercase().contains(&keyword)
                    || r.to_lowercase().contains(&keyword))
        })
        .take(limit)
        .map(
            |(
                enabled,
                rule_name,
                merchant_contains,
                description_contains,
                expense_category,
                min_amount,
                max_amount,
                start_date,
                end_date,
                reason,
            )| {
                json!({
                    "enabled": if enabled { "1" } else { "0" },
                    "rule_name": rule_name,
                    "merchant_contains": merchant_contains,
                    "description_contains": description_contains,
                    "expense_category": expense_category,
                    "min_amount": min_amount,
                    "max_amount": max_amount,
                    "start_date": start_date,
                    "end_date": end_date,
                    "reason": reason,
                })
            },
        )
        .collect::<Vec<_>>();
    Ok(json!({
        "summary": { "count": rows.len(), "limit": limit, "keyword": keyword, "enabled_only": enabled_only, "file_path": db_path },
        "rows": rows,
    }))
}

#[tauri::command]
pub fn upsert_analysis_exclusion_rule(
    app: AppHandle,
    req: AnalysisExclusionUpsertRequest,
) -> Result<Value, String> {
    let rule_name = req.rule_name.unwrap_or_default().trim().to_string();
    if rule_name.is_empty() {
        return Err("rule_name 必填".to_string());
    }
    let enabled = parse_boolish(req.enabled.as_deref(), true)?;
    let merchant_contains = req.merchant_contains.unwrap_or_default().trim().to_string();
    let description_contains = req.description_contains.unwrap_or_default().trim().to_string();
    let expense_category = req.expense_category.unwrap_or_default().trim().to_string();
    let min_amount = req.min_amount.unwrap_or_default().trim().to_string();
    let max_amount = req.max_amount.unwrap_or_default().trim().to_string();
    let start_date = req.start_date.unwrap_or_default().trim().to_string();
    let end_date = req.end_date.unwrap_or_default().trim().to_string();
    let reason = req.reason.unwrap_or_default().trim().to_string();

    let (conn, db_path) = open_db(&app)?;
    conn.execute(
        r#"
        INSERT OR REPLACE INTO rule_analysis_exclusions(
            rule_name, enabled, merchant_contains, description_contains, expense_category,
            min_amount, max_amount, start_date, end_date, reason, updated_at
        ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, datetime('now'))
        "#,
        params![
            rule_name,
            if enabled { 1_i64 } else { 0_i64 },
            merchant_contains,
            description_contains,
            expense_category,
            min_amount,
            max_amount,
            start_date,
            end_date,
            reason
        ],
    )
    .map_err(|e| format!("写入排除规则失败: {e}"))?;

    Ok(json!({
        "file_path": db_path,
        "row": {
            "enabled": if enabled { "1" } else { "0" },
            "rule_name": rule_name,
            "merchant_contains": merchant_contains,
            "description_contains": description_contains,
            "expense_category": expense_category,
            "min_amount": min_amount,
            "max_amount": max_amount,
            "start_date": start_date,
            "end_date": end_date,
            "reason": reason,
        }
    }))
}

#[tauri::command]
pub fn delete_analysis_exclusion_rule(
    app: AppHandle,
    req: AnalysisExclusionDeleteRequest,
) -> Result<Value, String> {
    let rule_name = req.rule_name.unwrap_or_default().trim().to_string();
    if rule_name.is_empty() {
        return Err("rule_name 必填".to_string());
    }
    let (conn, db_path) = open_db(&app)?;
    let deleted = conn
        .execute(
            "DELETE FROM rule_analysis_exclusions WHERE rule_name = ?1",
            [&rule_name],
        )
        .map_err(|e| format!("删除排除规则失败: {e}"))?;
    Ok(json!({ "file_path": db_path, "deleted": deleted > 0, "rule_name": rule_name }))
}

#[tauri::command]
pub fn query_merchant_rule_suggestions(
    app: AppHandle,
    req: MerchantRuleSuggestionsQueryRequest,
) -> Result<Value, String> {
    let (conn, db_path) = open_db(&app)?;
    let keyword = req.keyword.unwrap_or_default().trim().to_string();
    let limit = parse_limit(req.limit, 100, 500);
    let only_unmapped = parse_boolish(req.only_unmapped.as_deref(), true)?;

    let mut merchant_map = HashMap::<String, (String, f64, String)>::new();
    {
        let mut stmt = conn
            .prepare("SELECT merchant_normalized, expense_category, confidence, note FROM rule_merchant_map")
            .map_err(|e| format!("读取商户映射失败: {e}"))?;
        let iter = stmt
            .query_map([], |row| {
                Ok((
                    row.get::<_, String>(0)?,
                    row.get::<_, String>(1)?,
                    row.get::<_, f64>(2)?,
                    row.get::<_, String>(3)?,
                ))
            })
            .map_err(|e| format!("读取商户映射失败: {e}"))?;
        for item in iter.flatten() {
            merchant_map.insert(item.0, (item.1, item.2, item.3));
        }
    }

    let mut params = Vec::<SqlValue>::new();
    let keyword_clause = if keyword.is_empty() {
        String::new()
    } else {
        params.push(SqlValue::Text(format!("%{keyword}%")));
        "AND t.merchant_normalized LIKE ?1".to_string()
    };
    let limit_placeholder = if keyword.is_empty() { "?1" } else { "?2" };
    params.push(SqlValue::Integer(limit as i64));

    let sql = format!(
        r#"
        SELECT
            t.merchant_normalized,
            COUNT(*) AS txn_count,
            COALESCE(SUM(t.amount_cents), 0) AS total_amount_cents,
            SUM(CASE WHEN t.needs_review = 1 THEN 1 ELSE 0 END) AS review_count,
            (
                SELECT c2.name
                FROM transactions t2
                LEFT JOIN categories c2 ON c2.id = t2.category_id
                WHERE t2.statement_category = '消费'
                  AND t2.merchant_normalized = t.merchant_normalized
                  AND COALESCE(c2.name, '') != ''
                GROUP BY c2.name
                ORDER BY COUNT(*) DESC, c2.name
                LIMIT 1
            ) AS suggested_expense_category
        FROM transactions t
        WHERE t.statement_category = '消费'
          AND COALESCE(t.merchant_normalized, '') != ''
          {keyword_clause}
        GROUP BY t.merchant_normalized
        ORDER BY review_count DESC, txn_count DESC, total_amount_cents DESC
        LIMIT {limit_placeholder}
        "#
    );

    let mut stmt = conn
        .prepare(&sql)
        .map_err(|e| format!("查询 merchant suggestions 失败: {e}"))?;
    let iter = stmt
        .query_map(params_from_iter(params.iter()), |row| {
            Ok((
                row.get::<_, String>(0)?,
                row.get::<_, i64>(1)?,
                row.get::<_, i64>(2)?,
                row.get::<_, i64>(3)?,
                row.get::<_, Option<String>>(4)?,
            ))
        })
        .map_err(|e| format!("查询 merchant suggestions 失败: {e}"))?;

    let mut rows = Vec::<Value>::new();
    for rec in iter {
        let (merchant_normalized, txn_count, total_amount_cents, review_count, suggested_opt) =
            rec.map_err(|e| format!("读取 merchant suggestions 结果失败: {e}"))?;
        let mapped = merchant_map.get(&merchant_normalized);
        if only_unmapped && mapped.is_some() {
            continue;
        }
        let (mapped_expense_category, mapped_confidence, mapped_note) = match mapped {
            Some((c, conf, note)) => (c.clone(), Some(*conf), note.clone()),
            None => ("".to_string(), None, "".to_string()),
        };
        rows.push(json!({
            "merchant_normalized": merchant_normalized,
            "txn_count": txn_count,
            "total_amount_cents": total_amount_cents,
            "total_amount_yuan": cents_to_yuan_text(total_amount_cents),
            "review_count": review_count,
            "suggested_expense_category": suggested_opt.unwrap_or_default().trim().to_string(),
            "mapped_expense_category": mapped_expense_category,
            "mapped_confidence": mapped_confidence.map(|v| (v * 100.0).round() / 100.0),
            "mapped_note": mapped_note,
        }));
    }

    Ok(json!({
        "summary": {
            "count": rows.len(),
            "limit": limit,
            "only_unmapped": only_unmapped,
            "keyword": keyword,
            "file_path": db_path,
            "db_path": db_path,
        },
        "rows": rows,
    }))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rule_validation_keeps_confidence_and_bool_contracts() {
        assert_eq!(
            parse_confidence_text(Some("0.95".into()), 0.8).unwrap(),
            "0.95"
        );
        assert!(parse_confidence_text(Some("1.1".into()), 0.8).is_err());
        assert!(parse_boolish(Some("true"), false).unwrap());
        assert!(!parse_boolish(Some("0"), true).unwrap());
        assert!(parse_boolish(Some("maybe"), false).is_err());
    }

    #[test]
    fn category_rules_sort_by_priority_then_identity() {
        let mut rows = vec![
            BTreeMap::from([
                ("priority".into(), "20".into()),
                ("match_type".into(), "contains".into()),
                ("pattern".into(), "b".into()),
            ]),
            BTreeMap::from([
                ("priority".into(), "10".into()),
                ("match_type".into(), "exact".into()),
                ("pattern".into(), "a".into()),
            ]),
        ];
        sort_category_rows(&mut rows);
        assert_eq!(rows[0].get("priority").map(String::as_str), Some("10"));
    }
}
