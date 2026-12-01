---
title: Statement Import & Rules
description: Multi-source native Rust statement parsers, rule center, and Markdown snapshot export in KeepWise
---

# Statement Import & Rules

## Native Multi-Source Importers

KeepWise parses statements natively in Rust with idempotent deduplication:

- **YouZhiYouXing `CSV / XLSX`**: Asset and investment portfolio exports.
- **CMB Credit Card `EML`**: Electronic statement emails parsed directly on-device.
- **CMB Bank Statement `PDF`**: Native PDF transaction extraction.
- **Manual Entry**: Fast modals for asset valuations, investment snapshots, and cashflow records.

## Rules & Governance

- Merchant mappings, category rules, bank transfer whitelists, and analysis exclusion rules.
- Automated merchant category suggestions to accelerate statement cleanup.
- Account catalog and notes stored inside SQLite with exportable rule CSVs.
- Structured Markdown snapshot export for periodic review or AI-assisted analysis.
