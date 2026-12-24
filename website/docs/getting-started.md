---
title: 安装与更新
description: 在 Windows 与 macOS 上安装知衡 KeepWise，第一次打开怎么用，以及如何更新、换电脑和从源码构建。
---

# 安装与更新

## 下载

| 系统 | 文件 | 怎么用 |
| :--- | :--- | :--- |
| Windows 10 / 11（x64） | [KeepWise-windows-x64.exe](https://github.com/gameknife/KeepWise/releases/latest/download/KeepWise-windows-x64.exe) | 放进一个可写的文件夹，双击打开 |
| macOS 11+（Apple 芯片与 Intel） | [KeepWise-macos-universal.dmg](https://github.com/gameknife/KeepWise/releases/latest/download/KeepWise-macos-universal.dmg) | 打开后把应用拖进「应用程序」 |

Windows 版使用系统自带的 WebView2，不需要安装程序。旧版本和校验文件在 [GitHub Releases](https://github.com/gameknife/KeepWise/releases)。

::: tip macOS 第一次打开
应用还没有经过 Apple 公证。请在「访达」里右键点按 KeepWise，再选「打开」。如果仍提示「已损坏」，在终端执行：

```bash
xattr -cr /Applications/KeepWise.app
```
:::

## 第一次打开

1. 打开后先到 **数据与规则 → 账户目录**，确认有哪些账户；没有的话，点侧栏的 **记一笔** 新增第一笔投资快照或资产估值。
2. 手边有账单，就在 **数据与规则 → 账单导入** 里选文件。导入前会先预检，重复的内容不会写入第二遍。
3. 回到 **财富总览**，净资产和资产构成已经算好了。

## 更新

启动时会检查新版本，点「更新并重启」就会原地替换，数据不受影响。下载的文件会先校验签名，对不上就不会安装。每个版本改了什么，见 [更新日志](/changelog)。

## 数据放在哪

账本是一个 SQLite 文件 `keepwise.db`。默认放在系统的应用数据目录；如果程序旁边已经有 `keepwise.db` 或名为 `keepwise.portable` 的空文件，就改用程序所在文件夹，整个文件夹拷走即可换电脑。

## 从源码构建

需要 Node.js 22、Rust stable，以及放在同一级目录的 [keep-suite-kit](https://github.com/gameknife/keep-suite-kit)。

```bash
git clone https://github.com/gameknife/keep-suite-kit.git
git clone https://github.com/gameknife/KeepWise.git
cd keep-suite-kit && npm install && npm run build
cd ../KeepWise && npm install
npx tauri dev
```

提交前运行：

```bash
npm run build
npm test  # 边界检查与前端单元测试
npm run test:rust  # Rust 测试
npm run desktop:release:check  # 发布前的完整检查（含核心指标基线对比）
```

打包成单个程序，Windows 用 PowerShell，macOS 与 Linux 用 `./scripts/build-app.sh`：

```powershell
.\scripts\build-app.ps1
```

### Android

手机界面目前需要自己构建，没有提供安装包。需要 JDK 17、Android SDK / NDK 与 Rust 目标 `aarch64-linux-android`。

```bash
npx tauri android init
python ../keep-suite-kit/scripts/sync-app-icons.py
npx tauri android build
```
