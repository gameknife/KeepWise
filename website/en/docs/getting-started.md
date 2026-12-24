---
title: Install and update
description: Install KeepWise on Windows or macOS, take the first steps, update, move to another computer or build from source.
---

# Install and update

## Download

| System | File | What to do |
| :--- | :--- | :--- |
| Windows 10 / 11 (x64) | [KeepWise-windows-x64.exe](https://github.com/gameknife/KeepWise/releases/latest/download/KeepWise-windows-x64.exe) | Put it in a writable folder and open it |
| macOS 11+ (Apple silicon and Intel) | [KeepWise-macos-universal.dmg](https://github.com/gameknife/KeepWise/releases/latest/download/KeepWise-macos-universal.dmg) | Open it and drag the app to Applications |

The Windows version uses the built-in WebView2, so there is no installer. Older versions and checksums are on [GitHub Releases](https://github.com/gameknife/KeepWise/releases). The interface is in Chinese.

::: tip First launch on macOS
The app is not notarised by Apple yet. Right-click KeepWise in Finder and choose **Open**. If macOS still says it is damaged, run:

```bash
xattr -cr /Applications/KeepWise.app
```
:::

## First steps

1. Go to **数据与规则 → 账户目录** (Data and rules → Accounts) to review your accounts, or press **记一笔** (Quick entry) in the sidebar to add a first investment snapshot or asset valuation.
2. If you have a statement, choose the file under **数据与规则 → 账单导入** (Import). It is checked first, and anything already imported is skipped.
3. Return to **财富总览** (Overview). Your net worth and asset mix are ready.

## Updates

The app looks for a new version when it starts. Choose **更新并重启** (Update and restart) and it replaces itself in place, leaving your data alone. Every download is checked against a signature and is not installed if it doesn’t match.

## Where your data lives

The ledger is a single SQLite file, `keepwise.db`. It normally lives in the system’s application data folder. If `keepwise.db` or an empty file named `keepwise.portable` sits next to the program, that folder is used instead, and copying the folder moves everything.

## Build from source

You need Node.js 22, stable Rust and [keep-suite-kit](https://github.com/gameknife/keep-suite-kit) checked out next to the app.

```bash
git clone https://github.com/gameknife/keep-suite-kit.git
git clone https://github.com/gameknife/KeepWise.git
cd keep-suite-kit && npm install && npm run build
cd ../KeepWise && npm install
npx tauri dev
```

Before committing:

```bash
npm run build
npm test  # boundary checks and frontend unit tests
npm run test:rust  # Rust tests
npm run desktop:release:check  # everything required before a release, including baseline figures
```

To package a single program, use PowerShell on Windows, or `./scripts/build-app.sh` on macOS and Linux:

```powershell
.\scripts\build-app.ps1
```

### Android

The phone interface has no published package yet, so you build it yourself with JDK 17, the Android SDK / NDK and the Rust target `aarch64-linux-android`.

```bash
npx tauri android init
python ../keep-suite-kit/scripts/sync-app-icons.py
npx tauri android build
```
