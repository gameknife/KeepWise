# 知衡 KeepWise

**知盈亏，衡资产。**

一本写给自己看的家庭财富手记。净资产、投资收益、收支、财务自由度，都在一个安静的桌面应用里。账单拖进来就好，数字由它算清楚，账本只留在你的电脑上。

[官网](https://gameknife.github.io/KeepWise/) · [下载](https://github.com/gameknife/KeepWise/releases/latest) · [更新日志](CHANGELOG.md) · [我的故事](https://gameknife.github.io/KeepWise/story)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="website/public/screenshots/wealth-dark.webp">
  <img src="website/public/screenshots/wealth-light.webp" alt="知衡的财富总览页">
</picture>

<sub>截图均为演示数据。</sub>

## 能做什么

- **净资产一眼看清**：投资、现金、不动产与负债放在一张流向图里，看得到结构，也看得到变化。
- **真实的投资收益**：剔除中途的资金进出再算收益率，可以和沪深 300、标普 500 等指数叠在一起。
- **账单直接导入**：招行信用卡邮件与 PDF、招行流水、有知有行表格；重复的自动去掉，退款冲回原来的消费。
- **FIRE 进度**：按自己的预算和提取率算自由度，可以先扣除全部负债。
- **分享收益，不露家底**：五类纸本海报，默认只写比例，不写金额和账户名。
- **交给信任的 AI**：把资产、收益与收支导出成一份 Markdown 快照。

## 下载

| 系统 | 文件 |
| :--- | :--- |
| Windows 10 / 11（x64） | [KeepWise-windows-x64.exe](https://github.com/gameknife/KeepWise/releases/latest/download/KeepWise-windows-x64.exe)，单文件，双击打开 |
| macOS 11+（Apple 芯片与 Intel） | [KeepWise-macos-universal.dmg](https://github.com/gameknife/KeepWise/releases/latest/download/KeepWise-macos-universal.dmg)，拖进「应用程序」 |

macOS 版还没有经过 Apple 公证，第一次打开请在「访达」里右键点按，再选「打开」。之后有新版本时，应用会校验签名并原地更新。详见 [安装与更新](https://gameknife.github.io/KeepWise/docs/getting-started)。

## 隐私

- 账本是一个 SQLite 文件，可以随时复制、备份、带走
- 解析、计算与加密都在本机完成，没有账号，也没有服务器
- 多设备同步是可选的，数据先在本机加密，再放进你自己的腾讯云 COS

技术细节见 [同步与隐私](https://gameknife.github.io/KeepWise/docs/sync-and-privacy)。

## 从源码构建

需要 Node.js 22、Rust stable，以及放在同一级目录的 [keep-suite-kit](https://github.com/gameknife/keep-suite-kit)。

```bash
git clone https://github.com/gameknife/keep-suite-kit.git
git clone https://github.com/gameknife/KeepWise.git
cd keep-suite-kit && npm install && npm run build
cd ../KeepWise && npm install
npx tauri dev
```

检查与打包：

```bash
npm run build
npm test
npm run test:rust
npm run desktop:release:check   # 发布前的完整检查，需要 Bash
./scripts/build-app.sh          # Windows 用 .\scripts\build-app.ps1
```

### 手机界面

Android 版需要自己构建，没有提供安装包。准备好 JDK 17、Android SDK / NDK 与 Rust 目标 `aarch64-linux-android`：

```bash
npx tauri android init
python ../keep-suite-kit/scripts/sync-app-icons.py
npx tauri android build
```

<p align="center">
  <img src="website/public/screenshots/mobile-light.webp" alt="知衡的手机界面" width="300">
</p>

### 目录结构

```text
src/                前端：React 19、TypeScript、Vite
src-tauri/          本机部分：Rust、Tauri 2、SQLite
db/migrations/      账本的数据库迁移
scripts/            打包与检查脚本
docs/               开发文档
website/            官网内容
CHANGELOG.md        更新日志，也是发布说明的来源
```

工程文档在 [docs/engineering](docs/engineering)，从 [构建手册](docs/engineering/TAURI_DESKTOP_BUILD_RUNBOOK.md) 和 [接口协议](docs/engineering/TAURI_IPC_API_PROTOCOL.md) 读起。产品基础文档在 [docs/foundation](docs/foundation)。

### 规格

| 项目 | 说明 |
| :--- | :--- |
| 本地存储 | `keepwise.db`（SQLite） |
| 应用标识 | `com.gameknife.keepwise` |
| 同步通道 | `keepwise-sync/{workspace_id}`，分享码 `kwsync2_`（兼容 `kwsync1_`），快照 `.kwsnap` |
| 默认色板 | `emerald` |

### 发布

1. 同步 `package.json`、`src-tauri/Cargo.toml` 与 `src-tauri/tauri.conf.json` 的版本号，在 `CHANGELOG.md` 顶部写好这一版。
2. 推送同名标签，例如 `v1.2.3`。GitHub Actions 会构建、签名并发布，说明取自更新日志。

官网在推送到 `main` 后自动更新。

## 知系 Keep Suite

四个应用各管一件事，共用同一套界面、更新机制和加密同步，都建立在 [keep-suite-kit](https://github.com/gameknife/keep-suite-kit) 上。

| 应用 | 管什么 | 去哪看 |
| :--- | :--- | :--- |
| **知脉 KeepFlow** | 本地代码、三家 AI 会话与 GitHub 协作 | [官网](https://gameknife.github.io/KeepFlow/) · [源码](https://github.com/gameknife/KeepFlow) |
| **知衡 KeepWise** | 净资产、投资收益、收支与财务自由度 | [官网](https://gameknife.github.io/KeepWise/) · [源码](https://github.com/gameknife/KeepWise) |
| **知律 KeepPace** | 手环里的步数、睡眠与路线 | [官网](https://gameknife.github.io/KeepPace/) · [源码](https://github.com/gameknife/KeepPace) |
| **知序 KeepDesk** | 待办、材料、常用网站与行情 | [官网](https://gameknife.github.io/KeepDesk/) · [源码](https://github.com/gameknife/KeepDesk) |
