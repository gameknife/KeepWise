---
title: Imports and rules
description: Which statements KeepWise reads, how duplicates and refunds are handled, and how to adjust rules and export snapshots.
---

# Imports and rules

## Supported sources

Files are read on your computer and never uploaded. Each import is previewed before anything is written to the ledger.

| Source | Format | What you get |
| :--- | :--- | :--- |
| Youzhiyouxing (有知有行) | CSV, XLSX | Investment snapshots and cash flows |
| China Merchants Bank credit card | Statement emails (EML) and PDFs | Purchases, refunds and repayments |
| China Merchants Bank account | PDF | Income, spending and transfers |
| By hand | Quick entry | Investment snapshots, valuations and cash flows |

Credit card statements can be chosen one by one or as a whole folder.

<Shot name="data" alt="The Data and rules page in KeepWise" />

## Duplicates and refunds

- Importing the same statement again records nothing new.
- A purchase that appears in both the card PDF and the email is counted once, so importing both is fine.
- Refunds cancel the purchase they belong to. If nothing matches, or several purchases could, the entry waits under **退款与重复流水** (Refunds and duplicates) for you to decide.
- Branches of one shop share a row in reports, while the original merchant name is kept.

## Rules

Under **数据与规则 → 分类与规则** (Data and rules → Categories and rules) you can edit:

- **Merchant categories.** Changing a category in the spending report also saves a rule.
- **Transfer allow-list.** Moves between your own accounts are neither income nor spending.
- **Exclusions.** Anything you don’t want analysed, such as money paid on someone’s behalf.

Rules are stored in the ledger and can be exported as CSV.

## Snapshot export

**导出快照** (Export) gathers assets, returns, spending and account notes into one Markdown file for your own review, or for an AI you trust. It contains real amounts, so read it before sending it anywhere.
