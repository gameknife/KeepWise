---
title: 技术架构与回归保障
description: KeepWise Tauri 2 + Rust 架构、前端边界校验与核心差分基线测试说明
---

# 技术架构与回归保障

## 核心架构

- **原生壳层与核心计算**：Tauri 2 + Rust stable + SQLite（`keepwise.db`）
- **前端工程**：React 19 + TypeScript 5.8 + Vite 7，源码位于 `apps/keepwise-tauri`
- **视觉体系**：共享 `@keep-suite/tokens`（默认 `emerald` 翡翠私行）与 `@keep-suite/brand` `@3x` 固化字标

## 基线回归与质量防线

KeepWise 对所有财富分析接口实施严格的工程回归锁定：

- `npm run test:boundaries`：校验前端模块依赖边界，防止视图层耦合数据细节。
- `npm run test:rust:regression`：验证 Rust 财务计算、账单解析与跨端合并回归。
- `npm run test:diff:core`：核心分析指标差分基线比对。
- `npm run desktop:release:check`：桌面端发布前综合核验。

更多深度设计文档可直接查阅仓库内 `docs/engineering/` 与 `docs/foundation/` 目录。
