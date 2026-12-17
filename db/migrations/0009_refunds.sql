CREATE TABLE IF NOT EXISTS refund_links (
    refund_id TEXT PRIMARY KEY REFERENCES transactions(id) ON DELETE CASCADE,
    purchase_id TEXT REFERENCES transactions(id) ON DELETE CASCADE,
    decision TEXT NOT NULL CHECK(decision IN ('auto','confirmed','rejected')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_refund_purchase ON refund_links(purchase_id);
CREATE TABLE IF NOT EXISTS duplicate_transactions (
    duplicate_id TEXT PRIMARY KEY REFERENCES transactions(id) ON DELETE CASCADE,
    original_id TEXT NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
    CHECK(duplicate_id <> original_id)
);
CREATE VIEW IF NOT EXISTS reconciled_transactions AS
SELECT t.*, COALESCE(r.refunded,0) AS refunded_cents,
       MAX(0,ABS(t.amount_cents)-COALESCE(r.refunded,0)) AS net_cents
FROM transactions t
LEFT JOIN (
    SELECT l.purchase_id, SUM(ABS(f.amount_cents)) AS refunded
    FROM refund_links l JOIN transactions f ON f.id=l.refund_id
    WHERE l.decision <> 'rejected' AND NOT EXISTS
        (SELECT 1 FROM duplicate_transactions d WHERE d.duplicate_id=f.id)
    GROUP BY l.purchase_id
) r ON r.purchase_id=t.id
WHERE NOT EXISTS (SELECT 1 FROM duplicate_transactions d WHERE d.duplicate_id=t.id);
