---
title: Portable Ledger & Encrypted COS Sync
description: Portable vs. standard storage modes, CSP boundaries, and multi-device COS sync in KeepWise
---

# Portable Ledger & Encrypted COS Sync

## Storage Modes

- **Portable Mode**: Enabled automatically when `keepwise.db` or `keepwise.portable` sits beside the executable, or when `KEEPWISE_PORTABLE=1`. Reads/writes local `keepwise.db` and `.keepwise-sync/`.
- **Standard Mode**: Stores the ledger at `app_local_data_dir/ledger/keepwise.db` and sync configuration at `app_config_dir/sync/`.

## Security & Privacy

- Strict CSP enforced across the Tauri webview.
- All ledger analytics and cryptography execute locally in Rust, paired with a global one-click privacy mask.

## Encrypted COS Sync

Powered by shared crate `keep-sync-cos`:

- **Zero-Knowledge Encryption**: `Argon2id` (`keepwise-sync-key::{workspace_id}`) + `XChaCha20-Poly1305` + `BLAKE3`.
- **Channel Isolation**: Dedicated `keepwise-sync/{workspace_id}` prefix and `kwsync2_` share codes (compatible with `kwsync1_`).
- **Conflict Merge & Lock Self-Healing**: Concurrent edits automatically create conflict backups and merge SQLite records; in-process sync locks recover cleanly after crashes.
