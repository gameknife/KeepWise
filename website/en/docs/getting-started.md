---
title: Install, Updates & Build Guide
description: Download KeepWise portable builds, signed in-place auto-updates, and build from source for desktop and Android
---

# Install, Updates & Build Guide

## Download & Run

Download the latest release from [GitHub Releases](https://github.com/gameknife/KeepWise/releases):

- **Windows 10/11 (x64)**: Download `KeepWise-windows-x64.exe`, drop it into any writable folder and double-click to launch (portable, relies on the built-in Microsoft Edge WebView2 Runtime).
- **macOS 11+ (Apple silicon & Intel)**: Download `KeepWise-macos-universal.dmg` and drag `KeepWise.app` into Applications.

> **First launch on macOS**: The app is not notarized by Apple yet. Right-click `KeepWise.app` in Finder and choose **Open** (or run `xattr -cr /Applications/KeepWise.app` if macOS reports it as damaged).

## Signed Built-in Updates

Desktop builds ship with an in-place updater powered by `keep-tauri-core`:

- Checks GitHub Releases (`latest.json`) on startup and prompts through the built-in `UpdatePrompt`.
- Verifies every download against the embedded Keep Suite `minisign` public key before installing.
- Replaces the `.exe` or `.app` bundle atomically in place while preserving your local `keepwise.db` ledger and sync config.

## Build from Source

### Prerequisites

- Node.js 20+ and Rust stable toolchain
- Sibling checkout of [keep-suite-kit](https://github.com/gameknife/keep-suite-kit):

```bash
git clone https://github.com/gameknife/keep-suite-kit.git ../keep-suite-kit
cd ../keep-suite-kit && npm install && npm run build
```

### Local Development & Tests

```bash
cd apps/keepwise-tauri
npm install
npm run tauri:dev
npm run build
npm run test:frontend
npm run test:rust
```

Extended regression suites (Bash):

```bash
npm run test:boundaries
npm run test:rust:regression
npm run test:diff:core
npm run desktop:release:check
```

### Windows Portable Build

```powershell
cd apps/keepwise-tauri
.\scripts\build_keepwise_portable.ps1
```

Outputs `apps/keepwise-tauri/dist-portable/KeepWise.exe` with embedded frontend assets (`tauri/custom-protocol`).

### Android Build

Requires JDK 17, Android SDK/NDK, `adb`, and Rust target `aarch64-linux-android`.

```bash
cd apps/keepwise-tauri
npx tauri android init
python ../../../keep-suite-kit/scripts/sync-app-icons.py
npx tauri android build
```
