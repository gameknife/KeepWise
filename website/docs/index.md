---
title: 文档总览
description: 知衡 · KeepWise 使用手册、多源账单导入、加密同步与 Tauri + Rust 架构文档
---

# 知衡 · KeepWise 文档手册

欢迎阅读 **知衡 · KeepWise** 官方文档。KeepWise 是一款本地优先的个人资产与财富管理原生应用，隶属于 **知系 · Keep Suite** 产品家族。

## 文档导航

- **[安装与构建指南](./getting-started)**：便携模式启动、同级 `keep-suite-kit` 准备、开发测试、单文件 EXE 构建与 Android 打包。
- **[多源账单导入与规则](./import-and-rules)**：有知有行 CSV/XLSX、招行信用卡 EML、招行银行流水 PDF 幂等导入及规则中心。
- **[便携账本与 COS 同步](./sync-and-privacy)**：便携模式与标准目录模式切换、`Argon2id + XChaCha20-Poly1305` 加密同步与冲突合并。
- **[技术架构与回归保障](./architecture)**：Tauri 2 + Rust 原生财务引擎、基线差分回归体系与 `keep-suite-kit` 套件集成。

## 常用命令速查

```bash
# 1. 准备同级共享套件 keep-suite-kit
git clone https://github.com/gameknife/keep-suite-kit.git ../keep-suite-kit
cd ../keep-suite-kit && npm install && npm run build

# 2. 开发与单测
cd ../KeepWise/apps/keepwise-tauri && npm install
npm run build
npm run test:frontend
npm run test:rust
npm run tauri:dev
```
