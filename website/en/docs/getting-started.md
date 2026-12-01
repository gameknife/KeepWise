---
title: Installation & Build Guide
description: Develop, test, and build KeepWise for Windows, macOS, Linux, and Android
---

# Installation & Build Guide

## Prerequisites

- Node.js 20+ and Rust stable toolchain
- Sibling checkout of [keep-suite-kit](https://github.com/gameknife/keep-suite-kit):

```bash
git clone https://github.com/gameknife/keep-suite-kit.git ../keep-suite-kit
cd ../keep-suite-kit && npm install && npm run build
```

## Local Development & Tests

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

## Windows Portable Build

```powershell
cd apps/keepwise-tauri
.\scripts\build_keepwise_portable.ps1
```

Outputs `apps/keepwise-tauri/dist-portable/KeepWise.exe` with embedded frontend assets (`tauri/custom-protocol`).

## Android Build

Requires JDK 17, Android SDK/NDK, `adb`, and Rust target `aarch64-linux-android`.

```bash
cd apps/keepwise-tauri
npx tauri android init
python ../../../keep-suite-kit/scripts/sync-app-icons.py
npx tauri android build
```
