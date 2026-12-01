---
title: 安装与构建指南
description: KeepWise 便携运行、本地开发、单文件 Windows 构建与 Android 打包指南
---

# 安装与构建指南

## 前置依赖

- Node.js 20+、Rust stable（MSVC x64 / macOS / Linux 工具链）
- 同级目录检出共享套件仓库 [keep-suite-kit](https://github.com/gameknife/keep-suite-kit)：

```bash
git clone https://github.com/gameknife/keep-suite-kit.git ../keep-suite-kit
cd ../keep-suite-kit && npm install && npm run build
```

## 本地开发与测试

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

完整回归检查（Bash 环境）：

```bash
cd apps/keepwise-tauri
npm run test:boundaries
npm run test:rust:regression
npm run test:diff:core
npm run desktop:release:check
```

## 构建 Windows 单文件便携版

```powershell
cd apps/keepwise-tauri
.\scripts\build_keepwise_portable.ps1
```

产物输出为 `apps/keepwise-tauri/dist-portable/KeepWise.exe`（已开启 `tauri/custom-protocol` 内嵌前端资源）。

## Android 构建

前置要求：JDK 17、Android SDK / NDK、`adb` 与 Rust target `aarch64-linux-android`。

```bash
cd apps/keepwise-tauri
npx tauri android init
python ../../../keep-suite-kit/scripts/sync-app-icons.py
npx tauri android build
```
