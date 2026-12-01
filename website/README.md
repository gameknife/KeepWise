# 知衡 · KeepWise 官网源码

本目录为 **知衡 · KeepWise** 的官方项目主页与文档站源码，基于 **VitePress** 构建，并由 `.github/workflows/deploy-website.yml` 自动发布至 GitHub Pages (`https://gameknife.github.io/KeepWise/`)。

## 本地开发与构建

```bash
cd website
npm install

# 启动本地热重载开发服务
npm run dev

# 构建静态站点（输出至 website/.vitepress/dist）
npm run build

# 本地预览构建产物
npm run preview
```

模拟 GitHub Pages 子路径 (`/KeepWise/`) 构建：

```powershell
$env:GITHUB_PAGES='true'; npm run build
```
