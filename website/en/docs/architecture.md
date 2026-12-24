---
title: Architecture
description: How KeepWise is laid out, how data flows, how it is tested and what it shares with the Keep Suite.
---

# Architecture

## Layout

```text
src/                Frontend: React 19, TypeScript, Vite
src-tauri/          Native side: Rust, Tauri 2, SQLite
db/migrations/      Ledger database migrations
scripts/            Packaging and checks
docs/               Development notes
website/            The content of this website
CHANGELOG.md        Release notes, used on GitHub and here
```

## The arithmetic lives in Rust

The interface only displays results. Returns, net worth, budgets and FIRE are calculated in Rust, which also parses statements and encrypts sync data.

- Returns use the modified Dietz method, which takes out cash flows weighted by time.
- FIRE progress follows your annual budget and withdrawal rate, optionally after all liabilities.
- Posters are drawn on a local canvas and never touch the network.

## A wrong number stops the release

Results of the core analytics are stored as baselines. Every change recalculates and compares them one by one, and a single difference blocks the release.

```bash
npm test                      # module boundaries and frontend tests
npm run test:rust             # Rust tests
npm run test:diff:core        # core figures against the baseline
npm run desktop:release:check # everything above
```

## Shared with the suite

KeepWise, KeepPace, KeepFlow and KeepDesk all build on [keep-suite-kit](https://github.com/gameknife/keep-suite-kit), so each repository only holds its own features:

| Module | Provides |
| :--- | :--- |
| `@keep-suite/brand` | Icons and wordmarks |
| `@keep-suite/tokens` | Palettes, type scale, radii and the bundled serif |
| `@keep-suite/ui` | Window shell, sidebar, page covers, sync panel and update prompt |
| `@keep-suite/site` | The look and layout of this website |
| `keep-tauri-core` | Data locations, windows, signature checks and in-place updates |
| `keep-sync-cos` | End-to-end encrypted sync |
| GitHub workflows | Checks, releases and website deployment |
