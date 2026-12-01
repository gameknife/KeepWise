---
title: Documentation Overview
description: Official documentation for KeepWise covering setup, statement import, encrypted sync, and Rust architecture
---

# KeepWise Documentation

Welcome to the official documentation for **KeepWise (知衡)**—a local-first personal wealth and asset management app in the **Keep Suite** family.

## Guide Map

- **[Installation & Build](./getting-started)**: Portable startup, sibling `keep-suite-kit` setup, dev/tests, single-EXE packaging, and Android builds.
- **[Statement Import & Rules](./import-and-rules)**: Idempotent native Rust parsers for CSV/XLSX, CMB EML, and CMB PDF plus rule management.
- **[Portable Ledger & COS Sync](./sync-and-privacy)**: Portable vs. standard paths, strict CSP, and `Argon2id + XChaCha20-Poly1305` encrypted sync.
- **[Architecture & Regression](./architecture)**: Tauri 2 + Rust analytics core and diff-regression test guarantees.

## Quick Commands

```bash
git clone https://github.com/gameknife/keep-suite-kit.git ../keep-suite-kit
cd ../keep-suite-kit && npm install && npm run build

cd ../KeepWise/apps/keepwise-tauri && npm install
npm run build && npm run test:frontend && npm run test:rust
```
