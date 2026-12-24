use csv::{ReaderBuilder, WriterBuilder};
use rusqlite::{params, Connection};
use std::collections::{HashMap, HashSet};
use std::fs;
use std::path::Path;

pub(crate) const MERCHANT_MAP_FILE: &str = "merchant_map.csv";
pub(crate) const CATEGORY_RULES_FILE: &str = "category_rules.csv";
pub(crate) const BANK_TRANSFER_WHITELIST_FILE: &str = "bank_transfer_whitelist.csv";
pub(crate) const ANALYSIS_EXCLUSIONS_FILE: &str = "analysis_exclusions.csv";

const DEFAULT_MERCHANT_MAP_CSV: &str = include_str!("../seeds/rules/merchant_map.csv");
const DEFAULT_CATEGORY_RULES_CSV: &str = include_str!("../seeds/rules/category_rules.csv");
const DEFAULT_BANK_TRANSFER_WHITELIST_CSV: &str =
    include_str!("../seeds/rules/bank_transfer_whitelist.csv");
const DEFAULT_ANALYSIS_EXCLUSIONS_CSV: &str = include_str!("../seeds/rules/analysis_exclusions.csv");

#[derive(Debug, Clone)]
pub(crate) struct StoredCategoryRule {
    pub priority: i64,
    pub match_type: String,
    pub pattern: String,
    pub expense_category: String,
    pub confidence: f64,
}

#[derive(Debug, Clone)]
pub(crate) struct StoredExclusionRule {
    pub enabled: bool,
    pub rule_name: String,
    pub merchant_contains: String,
    pub description_contains: String,
    pub expense_category: String,
    pub min_amount: String,
    pub max_amount: String,
    pub start_date: String,
    pub end_date: String,
    pub reason: String,
}

fn parse_boolish_flag(raw: &str) -> bool {
    matches!(
        raw.trim().to_ascii_lowercase().as_str(),
        "1" | "true" | "yes" | "y" | "on"
    )
}

fn table_row_count(conn: &Connection, table: &str) -> Result<i64, String> {
    let exists: i64 = conn
        .query_row(
            "SELECT EXISTS(SELECT 1 FROM sqlite_master WHERE type='table' AND name=?1)",
            [table],
            |row| row.get(0),
        )
        .map_err(|e| format!("检查规则表 {table} 失败: {e}"))?;
    if exists == 0 {
        return Ok(-1);
    }
    let sql = format!("SELECT COUNT(*) FROM \"{table}\"");
    conn.query_row(&sql, [], |row| row.get::<_, i64>(0))
        .map_err(|e| format!("统计规则表 {table} 失败: {e}"))
}

fn import_merchant_map_csv(conn: &Connection, csv_bytes: &[u8]) -> Result<(), String> {
    let mut rdr = ReaderBuilder::new().flexible(true).from_reader(csv_bytes);
    for row in rdr.deserialize::<HashMap<String, String>>().flatten() {
        let merchant = row
            .get("merchant_normalized")
            .map(|s| s.trim().to_string())
            .unwrap_or_default();
        let category = row
            .get("expense_category")
            .map(|s| s.trim().to_string())
            .unwrap_or_default();
        if merchant.is_empty() || category.is_empty() {
            continue;
        }
        let confidence = row
            .get("confidence")
            .and_then(|v| v.trim().parse::<f64>().ok())
            .filter(|v| (0.0..=1.0).contains(v))
            .unwrap_or(0.95);
        let note = row
            .get("note")
            .map(|s| s.trim().to_string())
            .unwrap_or_default();
        conn.execute(
            r#"
            INSERT OR REPLACE INTO rule_merchant_map(
                merchant_normalized, expense_category, confidence, note, updated_at
            ) VALUES (?1, ?2, ?3, ?4, datetime('now'))
            "#,
            params![merchant, category, confidence, note],
        )
        .map_err(|e| format!("导入商户映射规则失败: {e}"))?;
    }
    Ok(())
}

fn import_category_rules_csv(conn: &Connection, csv_bytes: &[u8]) -> Result<(), String> {
    let mut rdr = ReaderBuilder::new().flexible(true).from_reader(csv_bytes);
    for row in rdr.deserialize::<HashMap<String, String>>().flatten() {
        let match_type = row
            .get("match_type")
            .map(|s| s.trim().to_ascii_lowercase())
            .unwrap_or_else(|| "contains".to_string());
        let pattern = row
            .get("pattern")
            .map(|s| s.trim().to_string())
            .unwrap_or_default();
        let category = row
            .get("expense_category")
            .map(|s| s.trim().to_string())
            .unwrap_or_default();
        if pattern.is_empty() || category.is_empty() {
            continue;
        }
        let priority = row
            .get("priority")
            .and_then(|v| v.trim().parse::<i64>().ok())
            .unwrap_or(500);
        let confidence = row
            .get("confidence")
            .and_then(|v| v.trim().parse::<f64>().ok())
            .unwrap_or(0.70)
            .clamp(0.0, 1.0);
        let note = row
            .get("note")
            .map(|s| s.trim().to_string())
            .unwrap_or_default();
        conn.execute(
            r#"
            INSERT OR REPLACE INTO rule_category_patterns(
                match_type, pattern, priority, expense_category, confidence, note, updated_at
            ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, datetime('now'))
            "#,
            params![match_type, pattern, priority, category, confidence, note],
        )
        .map_err(|e| format!("导入分类规则失败: {e}"))?;
    }
    Ok(())
}

fn import_whitelist_csv(conn: &Connection, csv_bytes: &[u8]) -> Result<(), String> {
    let mut rdr = ReaderBuilder::new().flexible(true).from_reader(csv_bytes);
    for row in rdr.deserialize::<HashMap<String, String>>().flatten() {
        let name = row
            .get("name")
            .map(|s| s.trim().to_string())
            .unwrap_or_default();
        if name.is_empty() {
            continue;
        }
        let is_active = if parse_boolish_flag(row.get("is_active").map(String::as_str).unwrap_or("1"))
        {
            1_i64
        } else {
            0_i64
        };
        let note = row
            .get("note")
            .map(|s| s.trim().to_string())
            .unwrap_or_default();
        conn.execute(
            r#"
            INSERT OR REPLACE INTO rule_bank_transfer_whitelist(
                name, is_active, note, updated_at
            ) VALUES (?1, ?2, ?3, datetime('now'))
            "#,
            params![name, is_active, note],
        )
        .map_err(|e| format!("导入转账白名单失败: {e}"))?;
    }
    Ok(())
}

fn import_exclusions_csv(conn: &Connection, csv_bytes: &[u8]) -> Result<(), String> {
    let mut rdr = ReaderBuilder::new().flexible(true).from_reader(csv_bytes);
    for row in rdr.deserialize::<HashMap<String, String>>().flatten() {
        let rule_name = row
            .get("rule_name")
            .map(|s| s.trim().to_string())
            .unwrap_or_default();
        if rule_name.is_empty() {
            continue;
        }
        let enabled = if parse_boolish_flag(row.get("enabled").map(String::as_str).unwrap_or("1")) {
            1_i64
        } else {
            0_i64
        };
        let get = |k: &str| row.get(k).map(|s| s.trim().to_string()).unwrap_or_default();
        conn.execute(
            r#"
            INSERT OR REPLACE INTO rule_analysis_exclusions(
                rule_name, enabled, merchant_contains, description_contains, expense_category,
                min_amount, max_amount, start_date, end_date, reason, updated_at
            ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, datetime('now'))
            "#,
            params![
                rule_name,
                enabled,
                get("merchant_contains"),
                get("description_contains"),
                get("expense_category"),
                get("min_amount"),
                get("max_amount"),
                get("start_date"),
                get("end_date"),
                get("reason")
            ],
        )
        .map_err(|e| format!("导入排除规则失败: {e}"))?;
    }
    Ok(())
}

pub(crate) fn import_csv_binaries_into_db(
    db_path: &Path,
    files: &[(String, Vec<u8>)],
) -> Result<(), String> {
    let conn = Connection::open(db_path).map_err(|e| format!("打开数据库失败: {e}"))?;
    for (name, bytes) in files {
        match name.as_str() {
            MERCHANT_MAP_FILE => import_merchant_map_csv(&conn, bytes)?,
            CATEGORY_RULES_FILE => import_category_rules_csv(&conn, bytes)?,
            BANK_TRANSFER_WHITELIST_FILE => import_whitelist_csv(&conn, bytes)?,
            ANALYSIS_EXCLUSIONS_FILE => import_exclusions_csv(&conn, bytes)?,
            _ => {}
        }
    }
    Ok(())
}

pub(crate) fn ensure_rules_seeded_in_db(
    db_path: &Path,
    legacy_rules_dir: Option<&Path>,
) -> Result<(), String> {
    let conn = Connection::open(db_path).map_err(|e| format!("打开数据库失败: {e}"))?;
    let c1 = table_row_count(&conn, "rule_merchant_map")?;
    let c2 = table_row_count(&conn, "rule_category_patterns")?;
    let c3 = table_row_count(&conn, "rule_bank_transfer_whitelist")?;
    let c4 = table_row_count(&conn, "rule_analysis_exclusions")?;
    if c1 < 0 || c2 < 0 || c3 < 0 || c4 < 0 {
        return Ok(());
    }
    if c1 + c2 + c3 + c4 > 0 {
        return Ok(());
    }

    let read_or_default = |file_name: &str, fallback: &str| -> Vec<u8> {
        if let Some(dir) = legacy_rules_dir {
            let candidate = dir.join(file_name);
            if candidate.is_file() {
                if let Ok(bytes) = fs::read(&candidate) {
                    if !bytes.is_empty() {
                        return bytes;
                    }
                }
            }
        }
        fallback.as_bytes().to_vec()
    };

    import_merchant_map_csv(
        &conn,
        &read_or_default(MERCHANT_MAP_FILE, DEFAULT_MERCHANT_MAP_CSV),
    )?;
    import_category_rules_csv(
        &conn,
        &read_or_default(CATEGORY_RULES_FILE, DEFAULT_CATEGORY_RULES_CSV),
    )?;
    import_whitelist_csv(
        &conn,
        &read_or_default(
            BANK_TRANSFER_WHITELIST_FILE,
            DEFAULT_BANK_TRANSFER_WHITELIST_CSV,
        ),
    )?;
    import_exclusions_csv(
        &conn,
        &read_or_default(ANALYSIS_EXCLUSIONS_FILE, DEFAULT_ANALYSIS_EXCLUSIONS_CSV),
    )?;
    Ok(())
}

pub(crate) fn load_merchant_map_from_db(
    db_path: &Path,
) -> Result<HashMap<String, (String, f64)>, String> {
    let conn = Connection::open(db_path).map_err(|e| format!("打开数据库失败: {e}"))?;
    if table_row_count(&conn, "rule_merchant_map")? < 0 {
        return Ok(HashMap::new());
    }
    let mut stmt = conn
        .prepare("SELECT merchant_normalized, expense_category, confidence FROM rule_merchant_map")
        .map_err(|e| format!("读取商户映射失败: {e}"))?;
    let rows = stmt
        .query_map([], |row| {
            Ok((
                row.get::<_, String>(0)?,
                row.get::<_, String>(1)?,
                row.get::<_, f64>(2)?,
            ))
        })
        .map_err(|e| format!("查询商户映射失败: {e}"))?;
    let mut out = HashMap::new();
    for item in rows {
        let (merchant, category, confidence) = item.map_err(|e| format!("读取商户映射行失败: {e}"))?;
        if !merchant.trim().is_empty() && !category.trim().is_empty() {
            out.insert(merchant.trim().to_string(), (category.trim().to_string(), confidence));
        }
    }
    Ok(out)
}

pub(crate) fn load_category_rules_from_db(
    db_path: &Path,
) -> Result<Vec<StoredCategoryRule>, String> {
    let conn = Connection::open(db_path).map_err(|e| format!("打开数据库失败: {e}"))?;
    if table_row_count(&conn, "rule_category_patterns")? < 0 {
        return Ok(Vec::new());
    }
    let mut stmt = conn
        .prepare(
            "SELECT priority, match_type, pattern, expense_category, confidence FROM rule_category_patterns ORDER BY priority ASC, match_type ASC, pattern ASC",
        )
        .map_err(|e| format!("读取分类规则失败: {e}"))?;
    let rows = stmt
        .query_map([], |row| {
            Ok(StoredCategoryRule {
                priority: row.get(0)?,
                match_type: row.get(1)?,
                pattern: row.get(2)?,
                expense_category: row.get(3)?,
                confidence: row.get(4)?,
            })
        })
        .map_err(|e| format!("查询分类规则失败: {e}"))?;
    let mut out = Vec::new();
    for item in rows {
        out.push(item.map_err(|e| format!("读取分类规则行失败: {e}"))?);
    }
    Ok(out)
}

pub(crate) fn load_whitelist_names_from_db(db_path: &Path) -> Result<HashSet<String>, String> {
    let conn = Connection::open(db_path).map_err(|e| format!("打开数据库失败: {e}"))?;
    if table_row_count(&conn, "rule_bank_transfer_whitelist")? < 0 {
        return Ok(HashSet::new());
    }
    let mut stmt = conn
        .prepare("SELECT name FROM rule_bank_transfer_whitelist WHERE is_active = 1")
        .map_err(|e| format!("读取白名单失败: {e}"))?;
    let rows = stmt
        .query_map([], |row| row.get::<_, String>(0))
        .map_err(|e| format!("查询白名单失败: {e}"))?;
    let mut out = HashSet::new();
    for item in rows {
        let name = item.map_err(|e| format!("读取白名单行失败: {e}"))?;
        if !name.trim().is_empty() {
            out.insert(name.trim().to_string());
        }
    }
    Ok(out)
}

pub(crate) fn load_exclusion_rules_from_db(
    db_path: &Path,
) -> Result<Vec<StoredExclusionRule>, String> {
    let conn = Connection::open(db_path).map_err(|e| format!("打开数据库失败: {e}"))?;
    if table_row_count(&conn, "rule_analysis_exclusions")? < 0 {
        return Ok(Vec::new());
    }
    let mut stmt = conn
        .prepare(
            "SELECT enabled, rule_name, merchant_contains, description_contains, expense_category, min_amount, max_amount, start_date, end_date, reason FROM rule_analysis_exclusions ORDER BY rule_name ASC",
        )
        .map_err(|e| format!("读取排除规则失败: {e}"))?;
    let rows = stmt
        .query_map([], |row| {
            Ok(StoredExclusionRule {
                enabled: row.get::<_, i64>(0)? != 0,
                rule_name: row.get(1)?,
                merchant_contains: row.get(2)?,
                description_contains: row.get(3)?,
                expense_category: row.get(4)?,
                min_amount: row.get(5)?,
                max_amount: row.get(6)?,
                start_date: row.get(7)?,
                end_date: row.get(8)?,
                reason: row.get(9)?,
            })
        })
        .map_err(|e| format!("查询排除规则失败: {e}"))?;
    let mut out = Vec::new();
    for item in rows {
        out.push(item.map_err(|e| format!("读取排除规则行失败: {e}"))?);
    }
    Ok(out)
}

pub(crate) fn export_rules_as_csv_binaries(
    db_path: &Path,
) -> Result<Vec<(String, Vec<u8>)>, String> {
    let conn = Connection::open(db_path).map_err(|e| format!("打开数据库失败: {e}"))?;
    let mut out = Vec::<(String, Vec<u8>)>::new();

    if table_row_count(&conn, "rule_merchant_map")? >= 0 {
        let mut wtr = WriterBuilder::new().from_writer(Vec::new());
        let _ = wtr.write_record(["merchant_normalized", "expense_category", "confidence", "note"]);
        let mut stmt = conn
            .prepare("SELECT merchant_normalized, expense_category, confidence, note FROM rule_merchant_map ORDER BY merchant_normalized ASC")
            .map_err(|e| format!("导出商户映射失败: {e}"))?;
        let rows = stmt
            .query_map([], |row| {
                Ok((
                    row.get::<_, String>(0)?,
                    row.get::<_, String>(1)?,
                    format!("{:.2}", row.get::<_, f64>(2)?),
                    row.get::<_, String>(3)?,
                ))
            })
            .map_err(|e| format!("导出商户映射失败: {e}"))?;
        for r in rows.flatten() {
            let _ = wtr.write_record([&r.0, &r.1, &r.2, &r.3]);
        }
        let bytes = wtr.into_inner().map_err(|e| format!("编码商户映射 CSV 失败: {e}"))?;
        out.push((MERCHANT_MAP_FILE.to_string(), bytes));
    }

    if table_row_count(&conn, "rule_category_patterns")? >= 0 {
        let mut wtr = WriterBuilder::new().from_writer(Vec::new());
        let _ = wtr.write_record(["priority", "match_type", "pattern", "expense_category", "confidence", "note"]);
        let mut stmt = conn
            .prepare("SELECT priority, match_type, pattern, expense_category, confidence, note FROM rule_category_patterns ORDER BY priority ASC, match_type ASC, pattern ASC")
            .map_err(|e| format!("导出分类规则失败: {e}"))?;
        let rows = stmt
            .query_map([], |row| {
                Ok((
                    row.get::<_, i64>(0)?.to_string(),
                    row.get::<_, String>(1)?,
                    row.get::<_, String>(2)?,
                    row.get::<_, String>(3)?,
                    format!("{:.2}", row.get::<_, f64>(4)?),
                    row.get::<_, String>(5)?,
                ))
            })
            .map_err(|e| format!("导出分类规则失败: {e}"))?;
        for r in rows.flatten() {
            let _ = wtr.write_record([&r.0, &r.1, &r.2, &r.3, &r.4, &r.5]);
        }
        let bytes = wtr.into_inner().map_err(|e| format!("编码分类规则 CSV 失败: {e}"))?;
        out.push((CATEGORY_RULES_FILE.to_string(), bytes));
    }

    if table_row_count(&conn, "rule_bank_transfer_whitelist")? >= 0 {
        let mut wtr = WriterBuilder::new().from_writer(Vec::new());
        let _ = wtr.write_record(["name", "is_active", "note"]);
        let mut stmt = conn
            .prepare("SELECT name, is_active, note FROM rule_bank_transfer_whitelist ORDER BY name ASC")
            .map_err(|e| format!("导出白名单失败: {e}"))?;
        let rows = stmt
            .query_map([], |row| {
                Ok((
                    row.get::<_, String>(0)?,
                    if row.get::<_, i64>(1)? != 0 { "1" } else { "0" }.to_string(),
                    row.get::<_, String>(2)?,
                ))
            })
            .map_err(|e| format!("导出白名单失败: {e}"))?;
        for r in rows.flatten() {
            let _ = wtr.write_record([&r.0, &r.1, &r.2]);
        }
        let bytes = wtr.into_inner().map_err(|e| format!("编码白名单 CSV 失败: {e}"))?;
        out.push((BANK_TRANSFER_WHITELIST_FILE.to_string(), bytes));
    }

    if table_row_count(&conn, "rule_analysis_exclusions")? >= 0 {
        let mut wtr = WriterBuilder::new().from_writer(Vec::new());
        let _ = wtr.write_record([
            "enabled",
            "rule_name",
            "merchant_contains",
            "description_contains",
            "expense_category",
            "min_amount",
            "max_amount",
            "start_date",
            "end_date",
            "reason",
        ]);
        let mut stmt = conn
            .prepare("SELECT enabled, rule_name, merchant_contains, description_contains, expense_category, min_amount, max_amount, start_date, end_date, reason FROM rule_analysis_exclusions ORDER BY rule_name ASC")
            .map_err(|e| format!("导出排除规则失败: {e}"))?;
        let rows = stmt
            .query_map([], |row| {
                Ok(vec![
                    if row.get::<_, i64>(0)? != 0 { "1" } else { "0" }.to_string(),
                    row.get::<_, String>(1)?,
                    row.get::<_, String>(2)?,
                    row.get::<_, String>(3)?,
                    row.get::<_, String>(4)?,
                    row.get::<_, String>(5)?,
                    row.get::<_, String>(6)?,
                    row.get::<_, String>(7)?,
                    row.get::<_, String>(8)?,
                    row.get::<_, String>(9)?,
                ])
            })
            .map_err(|e| format!("导出排除规则失败: {e}"))?;
        for r in rows.flatten() {
            let _ = wtr.write_record(r);
        }
        let bytes = wtr.into_inner().map_err(|e| format!("编码排除规则 CSV 失败: {e}"))?;
        out.push((ANALYSIS_EXCLUSIONS_FILE.to_string(), bytes));
    }

    out.sort_by(|a, b| a.0.cmp(&b.0));
    Ok(out)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::ledger_db::apply_embedded_migrations;
    use crate::test_support::create_temp_test_db;

    #[test]
    fn sqlite_rules_seed_and_csv_sync_roundtrip() {
        let db_path = create_temp_test_db();
        apply_embedded_migrations(&db_path).expect("migrate");
        ensure_rules_seeded_in_db(&db_path, None).expect("seed");

        let merchants = load_merchant_map_from_db(&db_path).expect("merchants");
        let categories = load_category_rules_from_db(&db_path).expect("categories");
        let whitelist = load_whitelist_names_from_db(&db_path).expect("whitelist");
        assert!(!merchants.is_empty());
        assert!(!categories.is_empty());
        assert!(!whitelist.is_empty());

        let exported = export_rules_as_csv_binaries(&db_path).expect("export");
        assert_eq!(exported.len(), 4);

        let db_path_2 = create_temp_test_db();
        apply_embedded_migrations(&db_path_2).expect("migrate 2");
        import_csv_binaries_into_db(&db_path_2, &exported).expect("import 2");
        let merchants_2 = load_merchant_map_from_db(&db_path_2).expect("merchants 2");
        assert_eq!(merchants.len(), merchants_2.len());

        let _ = fs::remove_file(db_path);
        let _ = fs::remove_file(db_path_2);
    }
}
