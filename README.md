# Algorithm Lab

面向初学者的交互式数据结构与排序算法可视化实验室。所有算法推演、快照生成与播放都在浏览器内完成，不需要后端服务器。

## Local development

需要 Node.js 22.13 或更高版本。

```bash
pnpm install
pnpm dev
```

打开终端输出的本地地址，默认是 `http://127.0.0.1:5173/`。

生产构建与预览：

```bash
pnpm run typecheck
pnpm run build
pnpm preview
```

## GitHub Pages

1. 将整个 `algo-lab` 文件夹作为独立 Git 仓库推送到 GitHub。
2. 默认分支命名为 `main`。
3. 打开仓库的 **Settings → Pages**。
4. 在 **Build and deployment** 中选择 **GitHub Actions**。
5. 推送到 `main` 后，[deploy.yml](.github/workflows/deploy.yml) 会自动构建并部署 `dist/`。

`vite.config.ts` 使用 `base: './'`，因此可部署在 `https://<username>.github.io/<repo>/` 子路径。
