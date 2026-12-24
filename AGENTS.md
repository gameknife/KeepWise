# BeyondYZYX / KeepWise - Agent Guide

Tauri Desktop app (React 19 + TypeScript 5.8 + Vite 7 frontend, Rust 2021 + SQLite backend).
Personal finance tool: import bank/investment data, analyze wealth, track budgets.

## Repository Layout

```
src/main.tsx                  # Entry + RootErrorBoundary
src/App.tsx                   # Thin default export forwarding to ./app/App
src/app/App.tsx               # Main product shell and feature assembly
src/app/{helpers,summaries,requestBuilders,amountFormatting}.ts
src/api/desktop/              # Domain IPC clients, contracts, and sole invoke entry
src/features/<domain>/        # Feature sections, previews, modals, layout
src/hooks/                    # Shared React hooks
src/types/app.ts              # Shared frontend app types
src/utils/value.ts            # Safe value helpers for loose payload edges
src/styles/                   # Ordered modular CSS layers
src-tauri/src/                # Rust backend (domain modules plus smaller flat domains)
  lib.rs                      # Module declarations + pub use re-exports
  commands.rs                 # Health ping, app metadata, paths
  ledger_db.rs                # SQLite migration & DB path resolution
  investment/                 # Returns, curves, benchmark, repository, commands
  wealth/                     # Overview, curve, commands
  budget/                     # Budget, income, consumption, FIRE
  imports/{yzxy,cmb_eml,cmb_pdf}/
  refunds.rs                  # Cross-format dedupe and refund matching
  sync/                       # Config, crypto, S3, snapshot, merge, reconcile
  analysis_export/            # Snapshot, file, CLI, OpenAI-compatible pipeline
  error.rs                    # Internal AppError/AppResult pilot
  rules_management.rs         # CSV-based rule CRUD
  bin/kw_baseline_diff.rs     # CLI adapter for diff regression
scripts/                      # Packaging and validation scripts
website/                      # Website content (theme lives in keep-suite-kit/packages/site)
CHANGELOG.md                  # Release notes; also shown on the website and GitHub Releases
db/migrations/                # SQLite migration SQL files (0001-0007)
docs/engineering/             # Architecture & runbook docs
```

## Build & Dev Commands

Run everything from the repository root. `../keep-suite-kit` must be checked out and built first:

```bash
npm run tauri dev              # Start dev (Vite + Rust hot-reload)
npm run build                  # Frontend only: tsc && vite build
.\scripts\build-app.ps1        # Windows: single-file KeepWise.exe
./scripts/build-app.sh         # macOS / Linux package
```

## Test Commands

```bash
# All Rust unit tests (56 discovered: 55 active + 1 ignored)
npm run test:rust
# Equivalent: cargo test --manifest-path src-tauri/Cargo.toml

# Run a single Rust test by name
cargo test --manifest-path src-tauri/Cargo.toml <test_name>
# Example:
cargo test --manifest-path src-tauri/Cargo.toml investment_returns_query_sorts_by_return_rate

# Run tests in a single Rust module
cargo test --manifest-path src-tauri/Cargo.toml --lib cmb_eml_import

# Curated Rust regression subset (7 named tests via shell script)
npm run test:rust:regression

# Core analytics baseline regression (25 cases + 2 cross-checks)
npm run test:diff:core

# Frontend unit/controller tests and architecture boundaries
npm test                       # both of the following
npm run test:frontend
npm run test:boundaries

# Full release gate (regression + diff + frontend build + cargo check)
npm run desktop:release:check
```

## CI/CD

GitHub Actions at `.github/workflows/`:
- `ci.yml` - Auto on PR/push: frontend build, tests, rust regression, diff regression
- `release.yml` - Push a `v*` tag: build, sign and publish Windows + macOS
- `deploy-website.yml` - Push to `main` touching the website: deploy GitHub Pages

All three call reusable workflows in `gameknife/keep-suite-kit/.github/workflows/`.

## TypeScript Code Style

**No ESLint/Prettier/Biome configured.** Linting relies on `tsc --strict` only.

### tsconfig strictness
- `strict: true`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`
- Target: ES2020, module: ESNext, JSX: react-jsx

### Imports
1. React core: `import { useState, useEffect } from "react"`
2. Third-party: `react-datepicker`, `d3-sankey`, `@tauri-apps/*`
3. CSS/assets: `"./App.css"`, SVG imports
4. Local modules: `"./api/desktop"` with inline `type` keyword for type imports

### Naming
- Components: **PascalCase** function declarations - `function LineAreaChart(...)`
- Functions/variables: **camelCase** - `formatCentsShort()`, `amountPrivacyMaskedGlobal`
- Types: **PascalCase** with `type` keyword (never `interface`) - `type LoadStatus`, `type AppSettings`
- API types: PascalCase with suffixes - `*Request`, `*Payload`, `*QueryRequest`
- Constants: **UPPER_SNAKE_CASE** - `PRODUCT_TABS`, `APP_SETTINGS_STORAGE_KEY`

### Types
- Always use `type`, never `interface`
- Inline object types for component props (no separate `Props` type)
- Dynamic aggregate subtrees use localized `unknown`; public feature props are precise
- Union literals for state: `type LoadStatus = "idle" | "loading" | "ready" | "error"`

### Exports
- Named exports everywhere (`export type`, `export async function`)
- Only `App.tsx` uses `export default`

### Error Handling
```typescript
catch (err) {
  const msg = err instanceof Error ? err.message : typeof err === "string" ? err : "Unknown error";
}
```
- `RootErrorBoundary` class component in `main.tsx` for unhandled errors
- Domain clients under `api/desktop` propagate Rust errors as rejected Promises

### UI Strings & Comments
- All user-facing strings are in **Chinese**
- Code comments are minimal and mostly in Chinese
- No JSDoc/TSDoc

### Architecture Notes
- Frontend shell lives in `src/app/App.tsx`; major domains own controller hooks under `src/features/`
- State management: React hooks/domain controllers only (no Redux/Zustand)
- CSS: ordered layers under `src/styles/`, composed by `styles/index.css`
- Conditional rendering: ternary `{cond ? <X /> : null}` (not `&&` short-circuit)

## Rust Code Style

### Module Organization
- Large domains use responsibility-based module directories; smaller domains stay flat
- Public API: `#[tauri::command] pub fn foo(app, req) -> Result<Value, String>`
- Testable internals: `*_at_db_path` variants that accept a DB path directly
- Re-exports in `lib.rs` via `pub use` for external consumption

### Naming
- Structs: **PascalCase** - `InvestmentReturnQueryRequest`, `ModifiedDietzCalc`
- Functions: **snake_case** - `resolve_window`, `build_single_account_investment_return_payload`
- Constants: **UPPER_SNAKE_CASE** - `PORTFOLIO_ACCOUNT_ID`, `SUPPORTED_PRESETS`
- Tauri commands: snake_case matching JS invoke name

### Error Handling
- Command boundaries retain compatible `Result<_, String>`; internal `AppError/AppResult` is piloted in the system domain
- Error conversion: `.map_err(|e| format!("描述: {e}"))`
- Error messages are in **Chinese**: `"打开数据库失败"`, `"account_id 必填"`
- Early returns with `?` operator; `let Some(x) = y else { return Err(...) };`

### Response Construction
- `serde_json::json!` macro for all responses (no typed response structs)
- Request types: `#[derive(Debug, Deserialize)]` with `Option<String>` fields
- `#[serde(rename = "from")]` for Rust reserved-word field names

### Imports (Rust)
1. External crates: `chrono`, `rusqlite`, `serde`, `serde_json`, `csv`, `std::*`
2. Internal: `use crate::ledger_db::resolve_ledger_db_path`
3. No blank-line separation between groups

### Test Patterns
- Inline `#[cfg(test)] mod tests` in each source file
- DB tests reuse helpers from `test_support.rs`
- Tests create temp SQLite DBs with `uuid::Uuid` filenames
- Idempotency testing: import data twice, verify no duplicates
- ID stability: deterministic transaction IDs across repeated parses
- Conditional skip for real-data tests: `if !sample_dir.exists() { return; }`
- No `[dev-dependencies]` in Cargo.toml - tests use production deps

## Key Engineering Facts

- Core 4 analytics APIs are covered by the baseline regression suite
- CMB EML import: fixed HTML line parsing duplication + ID instability on re-import
- CMB PDF import: fixed Chinese short-merchant false "personal transfer" classification
- Rules runtime directory: app-local rules dir seeded from embedded CSV defaults on first run
- Version must be synced across: `package.json`, `Cargo.toml`, `tauri.conf.json`

## Documentation

- Migration master plan: `docs/engineering/TAURI_STACK_MIGRATION_MASTER_PLAN.md`
- Build runbook: `docs/engineering/TAURI_DESKTOP_BUILD_RUNBOOK.md`
- Release checklist: `docs/engineering/TAURI_DESKTOP_RELEASE_EXECUTION_CHECKLIST.md`
- Data dictionary: `docs/foundation/DATA_DICTIONARY_V1.md`
- Product flow: `docs/foundation/PRODUCT_FLOW.md`

## Spec Workflow

- 当用户说，"启动交互式工作流"时，开始扫描TODO.md内的下一步任务，执行任务，执行完后标记完成。继续执行下一个任务。
- 如果所有的下一步任务都执行完毕，则等待600秒，再次读取TODO.md查看是否有未完成的下一步任务，过程中不要轮询和额外思考
- 待确认任务列表不要执行
- TODO.md随时会被用户修改，每次都重新读取。
- 交互式会话只有一种退出条件，就是当TODO.md的里程碑状态被改为已完成
- AGENT只能修改TODO.md的任务完成状态，其他都不能修改
- 不要帮用户建立自动化任务
