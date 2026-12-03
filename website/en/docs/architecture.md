---
title: Architecture & Regression Guarantees
description: Tauri 2 + Rust finance engine, paper-toned Keep Suite UI, boundary validation, and regression gates in KeepWise
---

# Architecture & Regression Guarantees

## Core Stack

- **Native Shell & Analytics Core**: Tauri 2 + Rust stable + SQLite (`keepwise.db`), covering Modified Dietz returns, FIRE projections (with optional liability deduction), native statement parsers, and 1080 × 1440 share poster export.
- **Frontend**: React 19 + TypeScript 5.8 + Vite 7 (`apps/keepwise-tauri`).
- **Keep Suite Kit Integration**:
  - `@keep-suite/tokens`: Paper Light / Night Dark × 4 shared palettes (default `emerald`) and bundled `Keep Serif` typography;
  - `@keep-suite/brand`: Balance-beam app icons and vector SVG wordmarks;
  - `@keep-suite/ui`: `OverlayTitlebar`, `CoverPlate`, `BrandLockup`, `FocusSheet`, `CosSyncPanel`, and `UpdatePrompt`;
  - `keep-tauri-core` & `keep-sync-cos`: Portable paths, minisign in-place auto-updater, and end-to-end encrypted COS sync.

## Verification Gates

- `npm run test:boundaries`: Enforces frontend module boundaries.
- `npm run test:rust:regression`: Verifies Rust financial computation, parsing, and sync merge regressions.
- `npm run test:diff:core`: Validates core metrics against locked regression baselines.
- `npm run desktop:release:check`: Full pre-release desktop verification pipeline.
