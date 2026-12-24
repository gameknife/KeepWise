---
title: 技术架构
description: KeepWise 的目录结构、数据流动与测试，以及和 Keep Suite 共用的部分。
---

# 技术架构

## 目录结构

```text
src/                前端：React 19、TypeScript、Vite
src-tauri/          本机部分：Rust、Tauri 2、SQLite
db/migrations/      账本的数据库迁移
scripts/            打包与检查脚本
docs/               开发文档
website/            这个网站的内容
CHANGELOG.md        更新日志，也是发布说明的来源
```

## 计算都在 Rust 里

界面只负责展示，收益、净资产、预算和 FIRE 都由 Rust 计算，账单解析与加密同步也在这一侧。

- 收益率使用修正迪茨法，把区间内的资金进出按时间加权剔除。
- FIRE 进度按年度预算和提取率计算，可以选择先扣除全部负债。
- 海报在前端画布上绘制，不经过网络。

## 算错就不能发布

核心分析接口的结果保存为基准。每次提交都会重新计算并逐项比较，任何一个数字变了，发布流程就会停下。

```bash
npm test                      # 模块边界与前端测试
npm run test:rust             # Rust 测试
npm run test:diff:core        # 核心指标与基准对比
npm run desktop:release:check # 以上全部
```

## 与套件共用的部分

知衡、知律、知脉与知序共用 [keep-suite-kit](https://github.com/gameknife/keep-suite-kit)，每个仓库只保留自己的功能：

| 模块 | 提供什么 |
| :--- | :--- |
| `@keep-suite/brand` | 图标与字标 |
| `@keep-suite/tokens` | 色板、字号、圆角与内置衬线字体 |
| `@keep-suite/ui` | 窗口外壳、侧栏、页面封面、同步面板与更新提示 |
| `@keep-suite/site` | 这个网站的外观与版式 |
| `keep-tauri-core` | 数据位置、窗口、签名校验与原地更新 |
| `keep-sync-cos` | 端到端加密同步 |
| GitHub 工作流 | 检查、发布与网站部署 |
