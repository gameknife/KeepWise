# 桌面端构建手册

所有命令都在仓库根目录运行，并需要同级目录有构建好的 `keep-suite-kit`。Windows 上的 `.sh` 脚本请用 Git Bash。

## 本地开发

```bash
npm install
npx tauri dev
```

## 发布前检查

```bash
npm run desktop:release:check
```

依次运行 Rust 回归子集、核心接口差分回归、前端构建与 `cargo check`。报告写在 `.artifacts/tauri-desktop-check/`。

## 本地打包

```powershell
.\scripts\build-app.ps1      # Windows，得到 KeepWise.exe
```

```bash
./scripts/build-app.sh       # macOS 与 Linux
```

## GitHub Actions

三个工作流都只有几行，步骤写在 `keep-suite-kit/.github/workflows/`，四个应用共用。

- `ci.yml`：推送与 PR 时检查前端、Rust 与差分回归
- `release.yml`：推送 `v*` 标签后构建、签名并发布
- `deploy-website.yml`：官网内容变化后部署
