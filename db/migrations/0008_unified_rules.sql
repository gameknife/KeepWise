-- 0008_unified_rules.sql
-- 将原分散在 rules/*.csv 的四类业务规则统一收口到 SQLite 单库内，支持绿色便携单文件与多端同步行级合并。

CREATE TABLE IF NOT EXISTS rule_merchant_map (
    merchant_normalized TEXT PRIMARY KEY,
    expense_category TEXT NOT NULL,
    confidence REAL NOT NULL DEFAULT 0.95,
    note TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS rule_category_patterns (
    match_type TEXT NOT NULL,
    pattern TEXT NOT NULL,
    priority INTEGER NOT NULL DEFAULT 500,
    expense_category TEXT NOT NULL,
    confidence REAL NOT NULL DEFAULT 0.70,
    note TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (match_type, pattern)
);

CREATE TABLE IF NOT EXISTS rule_bank_transfer_whitelist (
    name TEXT PRIMARY KEY,
    is_active INTEGER NOT NULL DEFAULT 1,
    note TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS rule_analysis_exclusions (
    rule_name TEXT PRIMARY KEY,
    enabled INTEGER NOT NULL DEFAULT 1,
    merchant_contains TEXT NOT NULL DEFAULT '',
    description_contains TEXT NOT NULL DEFAULT '',
    expense_category TEXT NOT NULL DEFAULT '',
    min_amount TEXT NOT NULL DEFAULT '',
    max_amount TEXT NOT NULL DEFAULT '',
    start_date TEXT NOT NULL DEFAULT '',
    end_date TEXT NOT NULL DEFAULT '',
    reason TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
