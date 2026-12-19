# 公开部署 · GitHub Pages

> 版本：v2.1 · 2026-12-19  
> 在线地址：**https://wat-sons.github.io/wat-sons-lab/**  
> 源码仓库：**https://github.com/Wat-sons/wat-sons-lab**

## 1. 当前状态

| 项 | 值 |
|---|---|
| 托管 | GitHub Pages（账号 `Wat-sons`，public 仓库 `wat-sons-lab`，项目站点） |
| 构建方式 | GitHub Actions（`.github/workflows/deploy.yml`，`build_type: workflow`） |
| 触发 | push 到 `main` 自动部署；也可在 Actions 页手动 `workflow_dispatch` |
| 子路径 | `/wat-sons-lab/`（项目站点路径，不是根域名） |
| 首次部署运行 | Actions run `50480776967`：build ✓ / deploy ✓ |
| 部署前应用提交 | `1eb61ea`（`ci: deploy WAT—SONS / LAB to GitHub Pages`） |

## 2. 工作流做了什么

```text
push main
  └─ build (ubuntu-latest, Node 22)
       ├─ npm ci
       ├─ VITE_BASE_PATH=/wat-sons-lab/ npm run build
       ├─ cp dist/index.html dist/404.html       # SPA 深链回退
       ├─ dist/.nojekyll                        # 原样发布，不经 Jekyll
       └─ upload-pages-artifact(dist)
  └─ deploy (github-pages environment)
       └─ actions/deploy-pages → https://wat-sons.github.io/wat-sons-lab/
```

关键改动：

- `vite.config.ts` 读取 `VITE_BASE_PATH`（默认 `/`）；本地 `dev/e2e/preview` 仍在根路径，构建为 Pages 产物时使用 `/wat-sons-lab/`，资源 URL 自动加前缀（`/wat-sons-lab/assets/…`、`favicon.svg`）。
- `App.tsx` 的 `BrowserRouter basename` 取自 `import.meta.env.BASE_URL`（`/` → 根；`/wat-sons-lab/` → `/wat-sons-lab`），`Link` / `navigate` / 深链全部落在项目子路径下。
- `SiteHeader` 的品牌链接使用 `import.meta.env.BASE_URL`，避免在项目站点上点 logo 跳到账号根站 `wat-sons.github.io`。
- `public/.nojekyll` 随构建复制；`dist/404.html` 由工作流从 `index.html` 复制，用于 GitHub Pages 的 SPA 深链回退。
- `public/_redirects`（Netlify）与 `vercel.json` 保留，将来迁到支持 rewrite 的平台可直接用。

## 3. 路由在 GitHub Pages 上的行为

GitHub Pages 是纯静态主机，不支持服务端 rewrite；本项目使用其 **404 回退**：

| 访问地址 | HTTP 状态 | 实际效果 |
|---|---|---|
| `https://wat-sons.github.io/wat-sons-lab/` | 200 | 首页 |
| `https://wat-sons.github.io/wat-sons-lab` | 301 → 带 `/` | 首页 |
| `https://wat-sons.github.io/wat-sons-lab/?project=flighty` | 200 | 直接打开 Flighty 案卷 |
| `https://wat-sons.github.io/wat-sons-lab?project=flighty` | 301 → 带 `/` 且保留查询 | 打开 Flighty 案卷；页面内点击后可能短暂为无斜杠 URL，刷新自动回到带斜杠形式 |
| `https://wat-sons.github.io/wat-sons-lab/demo/flighty` | **404**（回退 `404.html`） | SPA 启动后正确渲染 Flighty Demo；导航、刷新、脚本/字体加载均正常 |
| `https://wat-sons.github.io/wat-sons-lab/demo/not-filed` | 404 | 正确渲染站内 404 页面（「Wrong drawer / 走错抽屉了」） |

> 说明：`/demo/:slug` 直接刷新时 HTTP 响应是 404，但浏览器加载的是同一套 `index.html`，React Router 正常接管并渲染对应页面；用户可见界面与交互无异常。若要求所有深链都返回 HTTP 200，可改用带 rewrite 的 Vercel/Netlify（仓库已含 `vercel.json` / `_redirects`），或改用 hash 路由（会改变现有 URL 设计，未采用）。

## 4. 上线后实测（真实 Chrome）

2026-12-19 使用 Playwright + 系统 Chrome 访问线上地址：

- 首页：`https://wat-sons.github.io/wat-sons-lab/` → 200；HTML、JS `/wat-sons-lab/assets/index-CL8WykAG.js`、CSS、favicon、自托管字体全部加载；3 个字体族 `loaded`；无 pageerror、无 requestfailed。
- 中文与主题：切换 `中文` + 深色 → 标题、`lang="zh-CN"`、导航、Hero 全部中文；刷新后 `zh` 与 `dark` 均保持；再切回英文正常。
- 命令面板：`Ctrl+K` 打开，17 条命令，输入框聚焦；ESC 关闭。
- 案卷：点击 Flighty → 抽屉打开、URL 带 `?project=flighty`、关闭按钮聚焦；ESC 关闭。
- 直链 `/demo/flighty`：直接打开后 `h1=Flighty`、标题 `Flighty — Live demo · WAT—SONS / LAB`、Demo 徽标与 6 个路线/窗口按钮正常；页面渲染正常（HTTP 404 回退见上表）。
- 直链 `/?project=attention-atlas`：抽屉与标题 Attention Atlas 正常，关闭按钮聚焦。
- 未知路由 `/demo/not-filed`：站内 404 页面正常显示，品牌链接指向 `/wat-sons-lab`。
- 移动端（390×844，zh-CN，触屏）：`lang=zh-CN`、无横向溢出；顶栏语言/主题/搜索按钮均 44px 高；中文截图已保存。
- 无 pageerror，无失败请求。

上线截图：[`docs/evidence/live-home.png`](./evidence/live-home.png)、[`live-mobile-zh.png`](./evidence/live-mobile-zh.png)、[`live-404.png`](./evidence/live-404.png)。

## 5. 本地复现 Pages 构建

```powershell
# 本地开发/E2E：根路径不变
npm run dev          # http://127.0.0.1:4321
npm test
npx playwright test --reporter=list

# 模拟 Pages 子路径构建
$env:VITE_BASE_PATH = '/wat-sons-lab/'
npm run build
Copy-Item dist\index.html dist\404.html -Force
Remove-Item Env:VITE_BASE_PATH
```

提交并推送到 `main` 即自动重新部署；Actions 页面可看 build/deploy 状态。也可用 GitHub CLI/网页手动触发 `workflow_dispatch`。

## 6. 后续可选

- **自定义域名**：Pages 设置里绑定域名后，需把 `VITE_BASE_PATH` 改为 `/`（或域名根路径）并同步 workflow，再重新部署。
- **改为 Vercel/Netlify**：仓库已有 SPA rewrite 配置；在对应平台导入仓库、build `npm run build`、输出 `dist` 即可获得全路径 200 回退；届时可作为 GitHub Pages 的替代或并行入口。
- **自动 E2E 上线前门禁**：可在部署 workflow 的 build job 前加入 `npm test` / Playwright（需要安装浏览器）；当前为避免拖慢 Pages 发布，工作流只跑构建。

## 7. V2 refinement 上线记录（2026-12-19）

- **提交**：`35a9793`（`feat(v2): split projects and lab experiments, add operable plates, detail upgrade and GitHub signals`）已推送到 `main`。
- **Actions 运行**：`50496947395`（`Deploy to GitHub Pages`）→ build **success**、deploy **success**；线上仍为 https://wat-sons.github.io/wat-sons-lab/ 。GitHub 仓库 description 已同步为「2 shipped projects and 3 lab experiments …」。
- **真实 Chrome 线上核验（2026-12-19）**：
  - 首页出现 `Projects / Lab Experiments` 两组与 5 张卡片；类型筛选计数 `All files 05 / Projects 02 / Lab experiments 03`。
  - 索引点击 Projects → URL 带 `kind=project`，显示 `Flightly`、`XCPC-VP-Tracker` 与 `Showing 02 of 05 files`。
  - `/?project=flightly` 详情：`Background / The problem / The build & the in-page study`；真实入口为 `Open real demo → https://wat-sons.github.io/flightly/`、`GitHub repository → https://github.com/Wat-sons/flightly`、站内 `Try the in-page study → /wat-sons-lab/demo/flightly`。
  - `/?project=ledgerline`：`data-kind=lab`；只有站内 `/wat-sons-lab/demo/ledgerline` 与本站仓库源码外链，没有 GitHub signals 面板。
  - 旧链：`/?project=flighty&category=tools` → 前端规范为 `?category=tools&project=flightly` 并保留筛选；`/demo/flighty` → `/wat-sons-lab/demo/flightly`，渲染 Flightly Demo；未知 Demo 仍为站内 404。
  - 简体中文移动端 390×844：`lang=zh-CN`，分组为「项目 / 实验室实验」，`scrollWidth=390` 无横向溢出。
  - 0 个 `pageerror`、0 个 `requestfailed`；证据截图 [live-v2-home.png](./evidence/live-v2-home.png)、[live-v2-detail-flightly.png](./evidence/live-v2-detail-flightly.png)、[live-v2-mobile-zh.png](./evidence/live-v2-mobile-zh.png)。
- **GitHub API 线上现场**：未认证公共 API 在本网络被限流/响应慢；打开详情约 2.9 秒后按设计回退为 `Register snapshot`，并显示「GitHub unavailable — showing the verified register snapshot」；标题、背景/问题、真实外链与其余内容始终可用。live / cached 成功路径由 `tests/e2e/v2.spec.ts` 的确定性 fixture 覆盖（校验值、缓存不再请求、无 Authorization 头）；仓库事实另经认证 API 核对。
- **已知边界延续**：Pages 子路径下，站内筛选 / 关闭 / 旧链接 canonicalise 之后地址栏可能短暂为无尾斜杠的 `/wat-sons-lab?...`（例如 `/wat-sons-lab?kind=project`）；刷新时 GitHub Pages 自动 301 回到带斜杠并保留查询。这是 v2.1 已记录的 Pages 行为，不影响功能。`/demo/:slug` 直链刷新仍为 HTTP 404 + `404.html` 回退渲染，详见第 3 节。
- **V2 完整报告**：[V2-REFINEMENT.md](./V2-REFINEMENT.md)；测试摘要：[v3-verification-summary.txt](./evidence/v3-verification-summary.txt)。
