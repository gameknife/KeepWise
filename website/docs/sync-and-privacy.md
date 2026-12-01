---
title: 便携账本与 COS 端到端加密同步
description: KeepWise 便携模式与标准目录模式说明、隐私安全边界及 COS 多端同步机制
---

# 便携账本与 COS 端到端加密同步

## 双存储模式

- **便携模式**：当可执行文件同目录存在 `keepwise.db`、`keepwise.portable` 标记文件或设置环境变量 `KEEPWISE_PORTABLE=1` 时自动启用。账本读写同目录 `keepwise.db`，同步配置存放于 `.keepwise-sync/`。
- **标准目录模式**：未启用便携模式时，账本位于系统 `app_local_data_dir/ledger/keepwise.db`，同步配置位于 `app_config_dir/sync/`。

## 安全边界与隐私脱敏

- 应用开启严格 CSP 策略。
- 所有账本核算、解析与加解密均在本机 Rust 层完成，无任何明文数据上传至第三方云服务。
- 界面支持全局一键金额隐私遮罩，适合在共享屏幕或移动公共场景下浏览。

## 多端 COS 端到端加密同步

基于共享 crate `keep-sync-cos` 实现桌面端与 Android 双向同步：

- **端到端加密**：`Argon2id`（按 `keepwise-sync-key::{workspace_id}` 派生密钥）+ `XChaCha20-Poly1305` + `BLAKE3` 校验，腾讯云 COS 仅存放密文。
- **独立通道隔离**：独立 `keepwise-sync/{workspace_id}` 通道与 `kwsync2_` 分享码（向下兼容 `kwsync1_`），自动拒绝其他知系产品的分享码。
- **跨端合并与锁自愈**：双端并发修改时自动备份冲突库并执行 SQLite 合并；进程内内存锁在异常重启后自动自愈。
