---
title: 安装、更新与构建指南
description: KeepWise Windows 免安装单文件、macOS 通用包首次打开、内置签名自动更新与本地源码构建指南
---

# 安装、更新与构建指南

## 下载运行

前往 [GitHub Releases](https://github.com/gameknife/KeepWise/releases) 下载对应平台的预编译版本：

- **Windows 10/11 (x64)**：下载 `KeepWise-windows-x64.exe`，放入任意可写文件夹双击即可运行（免安装，依赖系统内置 Microsoft Edge WebView2 Runtime）。
- **macOS 11+ (Apple 芯片 & Intel)**：下载 `KeepWise-macos-universal.dmg`，将 `KeepWise.app` 拖入「应用程序」文件夹。

> **macOS 首次打开提示**：应用暂未经过 Apple 公证。请在「访达」中右键点按 `KeepWise.app` → 选择「打开」；如系统仍提示“已损坏”，请在终端执行 `xattr -cr /Applications/KeepWise.app`。

## 内置签名自动更新

KeepWise 桌面端内置基于 `keep-tauri-core` 的原位自动更新器：

- 启动时自动检查 GitHub Releases 的 `latest.json` 清单，发现新版本后由内置 `UpdatePrompt` 提示安装；
- 下载后使用编译内置的知系公钥校验 `minisign` 签名，未通过校验绝不替换；
- **Windows / macOS** 均支持原位原子替换，升级过程完整保留本地 `keepwise.db` 与同步配置。

## 从源码构建

### 前置依赖

- Node.js 20+、Rust stable（MSVC x64 / macOS / Linux 工具链）
- 同级目录检出共享套件仓库 [keep-suite-kit](https://github.com/gameknife/keep-suite-kit)：

```bash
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

完整回归检查（Bash 环境）：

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
