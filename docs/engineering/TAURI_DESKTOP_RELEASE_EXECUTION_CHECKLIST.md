# 桌面端发布清单

## 1. 写好版本

- 同步 `package.json`、`src-tauri/Cargo.toml` 与 `src-tauri/tauri.conf.json` 的版本号，三者与标签不一致时发布会中止
- 在 `CHANGELOG.md` 顶部写这一版，标题格式 `## vX.Y.Z · 日期`，它会成为发布说明

## 2. 自动检查

```bash
npm test
npm run test:rust
npm run desktop:release:check
```

## 3. 人工回归

按 [TAURI_DESKTOP_USER_REGRESSION_CHECKLIST.md](TAURI_DESKTOP_USER_REGRESSION_CHECKLIST.md) 逐页走一遍。

## 4. 发布

合并到 `main` 后推送标签，例如 `v1.2.3`。`Release Desktop` 工作流会发布：

- `KeepWise-windows-x64.exe`
- `KeepWise-macos-universal.dmg` 与 `.app.tar.gz`
- `.sha256`、`.sig` 与应用更新要用的 `latest.json`

## 5. 发布之后

- 从上一版打开应用，确认能收到更新并原地重启
- 打开官网，确认版本号与更新日志已经更新

macOS 版尚未经过 Apple 签名与公证。
