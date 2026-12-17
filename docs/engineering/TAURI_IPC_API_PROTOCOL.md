# Tauri IPC API Protocol — KeepWise Desktop

> Updated: 2026-12-17. Source of truth: `apps/keepwise-tauri/src-tauri/src/lib.rs` `generate_handler![]`.

## Overview

The desktop frontend calls Rust through Tauri v2 `invoke`. The sole Tauri entrypoint is `apps/keepwise-tauri/src/api/desktop/invoke.ts`. All contracts/wrappers are organized by domain under `apps/keepwise-tauri/src/api/desktop/`. React components must not call `invoke` directly.

Current registered command count: **74**.

## Command Table

| # | Command | Domain |
|---:|---|---|
| 1 | `ledger_db_status` | database |
| 2 | `ledger_db_import_from_path` | database |
| 3 | `ledger_db_export_to_path` | database |
| 4 | `ledger_db_admin_reset_all` | database |
| 5 | `ledger_db_admin_reset_transactions` | database |
| 6 | `investment_return_query` | investment analytics |
| 7 | `investment_returns_query` | investment analytics |
| 8 | `investment_curve_query` | investment analytics |
| 9 | `investment_curve_benchmarks_query` | investment analytics |
| 10 | `wealth_overview_query` | wealth analytics |
| 11 | `wealth_curve_query` | wealth analytics |
| 12 | `query_monthly_budget_items` | budget / FIRE |
| 13 | `upsert_monthly_budget_item` | budget / FIRE |
| 14 | `delete_monthly_budget_item` | budget / FIRE |
| 15 | `query_budget_overview` | budget / FIRE |
| 16 | `query_budget_monthly_review` | budget / FIRE |
| 17 | `query_salary_income_overview` | income |
| 18 | `query_consumption_report` | consumption |
| 19 | `query_fire_progress` | FIRE |
| 20 | `query_transactions` | read query |
| 21 | `query_investments` | read query |
| 22 | `query_asset_valuations` | read query |
| 23 | `query_import_jobs` | read query |
| 24 | `query_account_catalog` | account catalog |
| 25 | `upsert_account_catalog_entry` | account catalog |
| 26 | `delete_account_catalog_entry` | account catalog |
| 27 | `query_account_notes` | account notes |
| 28 | `upsert_account_note` | account notes |
| 29 | `delete_account_note` | account notes |
| 30 | `analysis_export_snapshot` | snapshot export |
| 31 | `analysis_export_write_file` | snapshot export |
| 32 | `upsert_manual_investment` | record mutation |
| 33 | `update_investment_record` | record mutation |
| 34 | `delete_investment_record` | record mutation |
| 35 | `upsert_manual_asset_valuation` | record mutation |
| 36 | `update_asset_valuation` | record mutation |
| 37 | `delete_asset_valuation` | record mutation |
| 38 | `update_transaction_analysis_exclusion` | transaction mutation |
| 39 | `confirm_transaction_review` | transaction mutation |
| 40 | `yzxy_preview_file` | import |
| 41 | `yzxy_import_file` | import |
| 42 | `cmb_eml_preview` | import |
| 43 | `cmb_eml_import` | import |
| 44 | `cmb_bank_pdf_preview` | import |
| 45 | `cmb_bank_pdf_import` | import |
| 46 | `query_merchant_map_rules` | rules |
| 47 | `upsert_merchant_map_rule` | rules |
| 48 | `delete_merchant_map_rule` | rules |
| 49 | `query_category_rules` | rules |
| 50 | `upsert_category_rule` | rules |
| 51 | `delete_category_rule` | rules |
| 52 | `query_bank_transfer_whitelist_rules` | rules |
| 53 | `upsert_bank_transfer_whitelist_rule` | rules |
| 54 | `delete_bank_transfer_whitelist_rule` | rules |
| 55 | `query_analysis_exclusion_rules` | rules |
| 56 | `upsert_analysis_exclusion_rule` | rules |
| 57 | `delete_analysis_exclusion_rule` | rules |
| 58 | `query_merchant_rule_suggestions` | rules |
| 59 | `sync_setup_create` | sync |
| 60 | `sync_share_code_generate` | sync |
| 61 | `sync_share_code_parse` | sync |
| 62 | `sync_setup_link` | sync |
| 63 | `sync_test_connection` | sync |
| 64 | `sync_status` | sync |
| 65 | `sync_poll_remote_update` | sync |
| 66 | `sync_reconcile` | sync |
| 67 | `sync_resolve_conflict` | sync |
| 68 | `sync_set_auto_policy` | sync |
| 69 | `share_poster_write_png` | share poster |
| 70 | `keep_update_check` | updater (keep-tauri-core) |
| 71 | `keep_update_install` | updater (keep-tauri-core) |
| 72 | `keep_update_open_notes` | updater (keep-tauri-core) |
| 73 | `refund_review` | 退款与重复流水核对 |
| 74 | `refund_decide` | 关联、忽略或解除退款 |

## Payload Conventions

- Rust command entrypoints return `Result<Value, String>` or typed serializable structs serialized as JSON.
- All user-visible error messages are Chinese strings.
- Migrations (`0001`–`0008`) are embedded with `include_str!` and applied automatically on DB open.
- Rules live inside SQLite tables (`rule_merchant_map`, `rule_category_patterns`, `rule_bank_transfer_whitelist`, `rule_analysis_exclusions`) and serialize to CSV in memory during COS sync for backward compatibility.
- Portable mode activates automatically when `keepwise.db` or `keepwise.portable` sits beside the executable (`.exe` / `.app` parent directory) or `KEEPWISE_PORTABLE=1`.
