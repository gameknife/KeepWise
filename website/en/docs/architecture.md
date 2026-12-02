---
title: Architecture & Regression Guarantees
description: Tauri 2 + Rust finance engine, boundary validation, and Keep Suite Kit integration in KeepWise
---

# Architecture & Regression Guarantees

## Core Stack

- **Native Shell & Analytics Core**: Tauri 2 + Rust stable + SQLite (`keepwise.db`)
- **Frontend**: React 19 + TypeScript 5.8 + Vite 7 (`apps/keepwise-tauri`)
- **Design System**: Shared `@keep-suite/tokens` (default `emerald`) and `@keep-suite/brand` vector SVG wordmarks

## Verification Gates

- `npm run test:boundaries`: Enforces frontend module boundaries.
- `npm run test:rust:regression`: Verifies Rust financial computation, parsing, and sync merge regressions.
- `npm run test:diff:core`: Validates core metrics against locked regression baselines.
- `npm run desktop:release:check`: Full pre-release desktop verification pipeline.
