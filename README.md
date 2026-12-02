# 知衡 · KeepWise

本地优先的个人资产与财富管理原生应用，隶属于 **知系 · Keep Suite** 产品家族，共享 [keep-suite-kit](https://github.com/gameknife/keep-suite-kit) 视觉规范、品牌固化资产、无边框窗口壳层与端到端加密 COS 同步引擎。

## 界面预览（玉瓷浅色 · 翡翠私行）

### 桌面端

![知衡 KeepWise 桌面端浅色界面](docs/screenshots/keepwise-desktop-light.png)

### Android 移动端

<p align="center">
  <img src="docs/screenshots/keepwise-mobile-light.png" alt="知衡 KeepWise Android 移动端浅色界面" width="320" />
</p>

> 以上预览使用脱敏示例数据，实际应用中支持在 **玉瓷浅色 / 曜石深色** 与 4 套共享色板间自由切换。

## 产品规格

| 属性 | 说明 |
| :--- | :--- |
| **产品名** | 知衡 · `KeepWise` |
| **Bundle ID** | `com.gameknife.keepwise` |
| **技术栈** | Tauri 2 + React 19 + TypeScript 5.8 + Vite 7 + Rust + SQLite |
| **默认主题** | 翡翠私行（`emerald`），支持 玉瓷浅色 / 曜石深色 × 4 套共享色板切换 |
| **目标平台** | Windows / macOS / Linux 桌面原生 App + Android 移动端 |
| **核心存储** | `keepwise.db`（SQLite，规则 CSV 内置持久化并可导出） |
| **COS 同步通道** | `keepwise-sync/{workspace_id}` · 分享码前缀 `kwsync2_`（兼容 `kwsync1_`）· 快照 `.kwsnap` |

---

## 核心能力

- **财富总览与分析**：净资产曲线、资产结构、投资收益（支持标的/基准对比）、FIRE 进度、年度收支与消费分类分析，核心分析接口由 Rust 原生计算并经基线回归锁定。
- **多源账单导入**：内置 Rust 原生解析器，支持有知有行 `CSV/XLSX`、招行信用卡 `EML`、招行银行流水 `PDF` 幂等导入，以及手工资产/投资/现金流录入。
- **知衡手记分享海报**：投资收益、净资产、资产配置、年度账单与 FIRE 进度五类 `1080 × 1440` 封面式 PNG 海报，纸本浅色 / 墨玉夜读两种质感；默认**隐藏金额**（只用收益率、占比与指数），可选「只露量级」或「显示金额」，账户名称与交易明细始终不出现在海报上。
- **规则与账户管理**：商户映射、分类规则、银行互转白名单、分析排除规则、商户分类建议、账户目录与备注管理。
- **双端交互体验**：
  - **桌面端**：34px 留空悬浮标题栏 + 可折叠左侧导航栏 + 矢量 SVG 品牌字标 + 金额隐私遮罩。
  - **移动端（Android）**：共享 `MobileHeader` 顶栏 + 移动端工作台布局，支持快速录入、总览查看与一键云同步。

---

## 本地数据与安全隐私

- **便携模式**：在可执行文件同目录存在 `keepwise.db`、`keepwise.portable` 标记文件或设置环境变量 `KEEPWISE_PORTABLE=1` 时，账本读写同目录 `keepwise.db`，同步配置存放在同目录 `.keepwise-sync/`。
- **标准目录模式**：未启用便携模式时，账本位于系统 `app_local_data_dir/ledger/keepwise.db`，同步配置位于 `app_config_dir/sync/`。
- **安全边界**：开启严格 CSP；所有账本计算与加密均在本机 Rust 层完成，支持界面一键金额脱敏。

---

## 多端 COS 端到端加密同步

基于共享 crate `keep-sync-cos` 实现多设备双向同步：

- **端到端加密**：使用 `Argon2id`（按 `keepwise-sync-key::{workspace_id}` 派生密钥）+ `XChaCha20-Poly1305` 加密快照 + `BLAKE3` 完整性校验，腾讯云 COS 仅存放密文。
- **独立通道隔离**：使用 `keepwise-sync` 通道与 `kwsync2_` 分享码（向下兼容 `kwsync1_`），自动拒绝其他知系产品的分享码。
- **跨端合并与锁自愈**：双端同时修改时自动备份冲突库并执行 SQLite 合并；同步状态锁由进程内内存锁管理，异常退出重启后自动自愈，不留死锁。

---

## 开发、校验与构建

### 前置依赖

- Node.js 20+、Rust stable（MSVC x64 / macOS / Linux 工具链）
- 同级目录需检出共享套件仓库 [keep-suite-kit](https://github.com/gameknife/keep-suite-kit)：

```bash
# 目录结构示例
# parent/
# ├── keep-suite-kit/
# └── KeepWise/
git clone https://github.com/gameknife/keep-suite-kit.git ../keep-suite-kit
cd ../keep-suite-kit && npm install && npm run build
```

### 本地开发与测试

```bash
cd apps/keepwise-tauri
npm install

# 启动桌面开发模式
npm run tauri:dev

# 前端构建与单元测试
npm run build
npm run test:frontend

# Rust 单元测试
npm run test:rust
```

更多回归检查（Bash 环境）：

```bash
cd apps/keepwise-tauri
npm run test:boundaries
npm run test:rust:regression
npm run test:diff:core
npm run desktop:release:check
```

### 构建 Windows 单文件便携版

```powershell
cd apps/keepwise-tauri
.\scripts\build_keepwise_portable.ps1
```

产物输出为 `apps/keepwise-tauri/dist-portable/KeepWise.exe`（已开启 `tauri/custom-protocol` 内嵌前端资源）。

### Android 构建

前置要求：JDK 17、Android SDK / NDK、`adb` 与 Rust target `aarch64-linux-android`。

```bash
cd apps/keepwise-tauri
npx tauri android init
python ../../../keep-suite-kit/scripts/sync-app-icons.py
npx tauri android build
```

---

## 仓库结构与文档入口

- 桌面与移动应用源码：`apps/keepwise-tauri`
- 工程文档目录：`docs/engineering`
  - 迁移总览：[TAURI_STACK_MIGRATION_MASTER_PLAN.md](docs/engineering/TAURI_STACK_MIGRATION_MASTER_PLAN.md)
  - 技术选型：[TAURI_TECH_SELECTION_DECISION_MATRIX.md](docs/engineering/TAURI_TECH_SELECTION_DECISION_MATRIX.md)
  - 构建运行手册：[TAURI_DESKTOP_BUILD_RUNBOOK.md](docs/engineering/TAURI_DESKTOP_BUILD_RUNBOOK.md)
  - 回归清单：[TAURI_DESKTOP_USER_REGRESSION_CHECKLIST.md](docs/engineering/TAURI_DESKTOP_USER_REGRESSION_CHECKLIST.md)
- 产品基础文档：`docs/foundation`

---

## 知系 · Keep Suite 产品家族

| 产品 | 定位 | 默认色板 | 平台 | 仓库 |
| :--- | :--- | :--- | :--- | :--- |
| **知序 · KeepDesk** | 一屏个人工作台（项目 / 服务 / 行情 / 资讯） | 极光蓝调 (`cobalt`) | 纯桌面 App | [gameknife/KeepDesk](https://github.com/gameknife/KeepDesk) |
| **知衡 · KeepWise** | 个人资产与财富管理 | 翡翠私行 (`emerald`) | 桌面 + Android | [gameknife/KeepWise](https://github.com/gameknife/KeepWise) |
| **知律 · KeepPace** | 个人健康手记（Fitbit / Google Health） | 森系苔绿 (`sage`) | 桌面 + Android | [gameknife/KeepPace](https://github.com/gameknife/KeepPace) |
| **Keep Suite Kit** | 共享品牌资产、Design Tokens、UI 与 COS 同步引擎 | 4 套共享色板 | 跨工程共享 | [gameknife/keep-suite-kit](https://github.com/gameknife/keep-suite-kit) |
