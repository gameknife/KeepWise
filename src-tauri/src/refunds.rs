use crate::ledger_db::resolve_ledger_db_path;
use rusqlite::{params, Connection};
use serde_json::{json, Value};
use tauri::AppHandle;

fn err(e: rusqlite::Error) -> String {
    format!("核对退款失败: {e}")
}

// 银行只提供摘要，保留完整商户信息，避免把支付渠道视为同一商户。
const CANDIDATES: &str = r#"
SELECT f.id,p.id FROM transactions f JOIN transactions p ON f.account_id=p.account_id
 AND f.currency=p.currency AND p.direction='expense'
 AND p.occurred_at BETWEEN date(f.occurred_at,'-90 days') AND f.occurred_at
 AND ABS(f.amount_cents)<=ABS(p.amount_cents)
 AND ((f.statement_category='退款' AND f.amount_cents<0 AND p.amount_cents>0
       AND replace(f.description,' ','')=replace(p.description,' ',''))
 OR (f.statement_category='快捷退款' AND f.amount_cents>0 AND p.amount_cents<0
       AND f.merchant=p.merchant AND f.merchant<>''))
WHERE f.direction='other' AND f.amount_cents<>0
 AND NOT EXISTS(SELECT 1 FROM duplicate_transactions WHERE duplicate_id IN(f.id,p.id))
"#;

pub(crate) fn reconcile(conn: &Connection) -> Result<(), String> {
    conn.execute("DELETE FROM refund_links WHERE decision='auto'", [])
        .map_err(err)?;
    // 双向唯一，保留人工决定。转账退回需人工确认用途。
    conn.execute(
        &format!(
            r#"WITH pairs(fid,pid) AS ({CANDIDATES}), exact AS (
      SELECT fid,pid,COUNT(*) OVER(PARTITION BY fid) nf,COUNT(*) OVER(PARTITION BY pid) np
      FROM pairs JOIN transactions f ON f.id=fid JOIN transactions p ON p.id=pid
      WHERE ABS(f.amount_cents)=ABS(p.amount_cents) AND f.description NOT LIKE '%转账%'
      AND f.description<>''
    ) INSERT INTO refund_links(refund_id,purchase_id,decision)
    SELECT fid,pid,'auto' FROM exact WHERE nf=1 AND np=1
    AND NOT EXISTS(SELECT 1 FROM refund_links WHERE refund_id=fid OR purchase_id=pid)"#
        ),
        [],
    )
    .map_err(err)?;
    // 同日拆分退款，仅在每笔都只有一个候选且合计与原单一致时冲销。
    conn.execute(&format!(r#"WITH pairs(fid,pid) AS ({CANDIDATES}), unique_pairs AS (
      SELECT fid,min(pid) pid FROM pairs GROUP BY fid HAVING count(*)=1
    ), matched AS (
      SELECT pid FROM unique_pairs JOIN transactions f ON fid=f.id JOIN transactions p ON pid=p.id
      WHERE f.statement_category='退款' AND f.description<>'' AND f.description NOT LIKE '%转账%'
      GROUP BY pid HAVING count(*)>1 AND count(distinct f.occurred_at)=1 AND sum(abs(f.amount_cents))=abs(p.amount_cents)
      AND NOT EXISTS(SELECT 1 FROM refund_links l WHERE l.purchase_id=p.id OR l.refund_id IN
        (SELECT u.fid FROM unique_pairs u WHERE u.pid=p.id))
    ) INSERT INTO refund_links(refund_id,purchase_id,decision)
    SELECT fid,pid,'auto' FROM unique_pairs WHERE pid IN (SELECT pid FROM matched)"#),[]).map_err(err)?;
    Ok(())
}

fn review(conn: &Connection) -> Result<Value, String> {
    let sql = format!(
        r#"WITH pairs(fid,pid) AS MATERIALIZED ({CANDIDATES})
    SELECT f.id,f.occurred_at,f.description,abs(f.amount_cents),l.decision,l.purchase_id,
      (SELECT json_group_array(json_object('id',p.id,'date',p.occurred_at,'name',p.merchant,
        'amount',abs(p.amount_cents),'excluded',p.excluded_in_analysis,'net',p.net_cents))
       FROM reconciled_transactions p WHERE p.id IN (SELECT pid FROM pairs WHERE fid=f.id UNION SELECT l.purchase_id))
    FROM reconciled_transactions f LEFT JOIN refund_links l ON l.refund_id=f.id
    WHERE f.statement_category IN ('退款','快捷退款') AND f.direction='other'
    ORDER BY f.occurred_at DESC"#
    );
    let mut stmt = conn.prepare(&sql).map_err(err)?;
    let rows = stmt
        .query_map([], |r| {
            let options = serde_json::from_str::<Value>(&r.get::<_, String>(6)?)
                .map_err(|_| rusqlite::Error::InvalidQuery)?;
            Ok(json!({
                "id":r.get::<_,String>(0)?,
                "date":r.get::<_,Option<String>>(1)?,
                "name":r.get::<_,String>(2)?,
                "amount":r.get::<_,i64>(3)?,
                "decision":r.get::<_,Option<String>>(4)?,
                "purchase":r.get::<_,Option<String>>(5)?,
                "options":options
            }))
        })
        .map_err(err)?
        .collect::<Result<Vec<_>, _>>()
        .map_err(err)?;
    let mut stmt = conn
        .prepare(
            "SELECT t.occurred_at,t.statement_category,t.amount_cents,COUNT(*)
         FROM duplicate_transactions d JOIN transactions t ON t.id=d.original_id
         GROUP BY d.original_id ORDER BY t.occurred_at DESC",
        )
        .map_err(err)?;
    let duplicates = stmt
        .query_map([], |r| {
            Ok(json!({
                "date":r.get::<_,String>(0)?,
                "name":r.get::<_,String>(1)?,
                "amount":r.get::<_,i64>(2)?,
                "count":r.get::<_,i64>(3)?
            }))
        })
        .map_err(err)?
        .collect::<Result<Vec<_>, _>>()
        .map_err(err)?;
    Ok(json!({"rows":rows,"duplicates":duplicates}))
}

#[tauri::command]
pub fn refund_review(app: AppHandle) -> Result<Value, String> {
    review(&Connection::open(resolve_ledger_db_path(&app)?).map_err(err)?)
}

#[tauri::command]
pub fn refund_decide(
    app: AppHandle,
    id: String,
    purchase: Option<String>,
) -> Result<Value, String> {
    let mut conn = Connection::open(resolve_ledger_db_path(&app)?).map_err(err)?;
    decide(&mut conn, id, purchase)
}

fn decide(conn: &mut Connection, id: String, purchase: Option<String>) -> Result<Value, String> {
    let tx = conn.transaction().map_err(err)?;
    let changed=tx.execute(&format!(r#"WITH pairs(fid,pid) AS ({CANDIDATES})
    INSERT OR REPLACE INTO refund_links(refund_id,purchase_id,decision)
    SELECT f.id,?2,CASE WHEN ?2 IS NULL THEN 'rejected' ELSE 'confirmed' END
    FROM reconciled_transactions f WHERE f.id=?1 AND f.statement_category IN ('退款','快捷退款') AND f.direction='other'
    AND (?2 IS NULL OR EXISTS(SELECT 1 FROM pairs JOIN reconciled_transactions p ON p.id=pid
        WHERE fid=?1 AND pid=?2 AND p.net_cents>=abs(f.amount_cents)))"#),params![id,purchase]).map_err(err)?;
    if changed != 1 {
        return Err("原单不匹配或可退余额不足，请刷新后重试".into());
    }
    let result = review(&tx)?;
    tx.commit().map_err(err)?;
    Ok(result)
}

// 旧版 ID 含文件路径。按同一账单内相同明细的出现次序复用旧记录。
pub(crate) fn existing(
    conn: &Connection,
    account: &str,
    date: &str,
    posted: &str,
    amount: i64,
    description: &str,
    offset: i64,
) -> Result<Option<String>, String> {
    use rusqlite::OptionalExtension;
    conn.query_row("SELECT id FROM transactions
    WHERE account_id=?1 AND coalesce(occurred_at,'')=?2 AND coalesce(posted_at,'')=?3 AND amount_cents=?4
    AND replace(CASE WHEN instr(description,'——')>0 THEN substr(description,1,instr(description,'——')-1) ELSE description END,' ','')=replace(?5,' ','')
    AND NOT EXISTS(SELECT 1 FROM duplicate_transactions WHERE duplicate_id=transactions.id)
    ORDER BY rowid LIMIT 1 OFFSET ?6",
    params![account,date,posted,amount,description,offset],|r|r.get(0)).optional().map_err(err)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn seed() -> Connection {
        let db = crate::test_support::create_temp_test_db();
        crate::test_support::apply_all_migrations_for_test(&db);
        let conn = Connection::open(db).unwrap();
        conn.execute_batch("INSERT INTO accounts(id,name,account_type) VALUES ('a','测试','credit_card');
        INSERT INTO transactions(id,account_id,month_key,occurred_at,description,amount_cents,statement_category,source_type,direction) VALUES
        ('p','a','2025-12','2025-12-30','商户',1000,'消费','cmb_eml','expense'),
        ('r','a','2026-01','2026-01-02','商户',-600,'退款','cmb_eml','other'),
        ('s','a','2026-01','2026-01-02','商户',-400,'退款','cmb_eml','other'),
        ('t','a','2026-01','2026-01-03','商户',-600,'还款','cmb_eml','transfer');").unwrap();
        conn
    }

    #[test]
    fn split_refund_rejection_and_manual_override() {
        let mut c = seed();
        let net = |c: &Connection| {
            c.query_row(
                "SELECT net_cents FROM reconciled_transactions WHERE id='p'",
                [],
                |r| r.get::<_, i64>(0),
            )
            .unwrap()
        };
        reconcile(&c).unwrap();
        assert_eq!(net(&c), 0);
        assert_eq!(review(&c).unwrap()["rows"].as_array().unwrap().len(), 2);
        decide(&mut c, "s".into(), None).unwrap();
        assert_eq!(net(&c), 400);
        decide(&mut c, "r".into(), None).unwrap();
        decide(&mut c, "r".into(), Some("p".into())).unwrap();
        reconcile(&c).unwrap();
        assert_eq!(net(&c), 400);
        assert!(decide(&mut c, "t".into(), Some("p".into())).is_err());
        assert!(decide(&mut c, "r".into(), Some("p".into())).is_err());
    }

    #[test]
    fn equivalent_purchases_stay_pending() {
        let c = seed();
        c.execute_batch("UPDATE transactions SET amount_cents=600 WHERE id='p';
        INSERT INTO transactions(id,account_id,month_key,occurred_at,description,amount_cents,statement_category,source_type,direction)
        SELECT 'q',account_id,month_key,occurred_at,description,amount_cents,statement_category,source_type,direction FROM transactions WHERE id='p';").unwrap();
        reconcile(&c).unwrap();
        assert!(review(&c).unwrap()["rows"]
            .as_array()
            .unwrap()
            .iter()
            .all(|r| r["decision"].is_null()));
    }
}
