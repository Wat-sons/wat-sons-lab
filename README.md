# WAT—SONS / LAB · Vol. 02

一个可探索、可操作的个人数字项目集合：**产品展厅 + 项目索引 + 数据工具集 + 技术实验室 + 个人数字档案**。视觉延续 **Swiss Editorial Design + Digital Brutalism + Experimental Interface**：暖灰纸、墨黑、信号橙、鼠尾草绿，Archivo / Instrument Serif / JetBrains Mono，`IDEAS INTO SYSTEMS.` Hero 与自绘 SVG 展板。

**V2.5 已上线（2026-12-20）**：站点从 V2 的「2 个真实项目 + 3 个实验」升级为 **8 条登记** —— 4 件已上线（Flightly、Study Archive、XCPC-VP-Tracker、Food Price Radar）、3 项实验室实验（Attention Atlas、Ledgerline、Typefield）、1 份档案（Data-Driven Homepage）。新增第 04 章 Experiments；Selected Works 改为 4 种节奏；Study Archive 与 Food Price Radar 接入独立可操作展板与真实入口；详情、索引、命令面板、中英文、移动端与可访问性一并升级。设计系统与原有交互保留，不是重做。

> 当前版本：**V2.5 / Vol. 02**（2026-12-20）
>
> 工作目录：`D:\Claude Code project\projects\项目主站`
>
> 完整改动、数据边界与部署：[docs/V2.5-UPGRADE.md](docs/V2.5-UPGRADE.md)

## 在线访问

- **公开站点：https://wat-sons.github.io/wat-sons-lab/**
- **GitHub 仓库：https://github.com/Wat-sons/wat-sons-lab**
- 四件已上线：
  - **Flightly** — [真实 Demo](https://wat-sons.github.io/flightly/) · [GitHub](https://github.com/Wat-sons/flightly)
  - **Study Archive** — [真实刷题小站](https://wat-sons.github.io/quiz/) · [源码（父仓库 `quiz/`）](https://github.com/Wat-sons/Wat-sons.github.io/tree/main/quiz)
  - **XCPC-VP-Tracker** — [真实面板](https://wat-sons.github.io/XCPC-VP-Tracker/) · [GitHub](https://github.com/Wat-sons/XCPC-VP-Tracker)
  - **Food Price Radar** — [真实快照报告](https://wat-sons.github.io/deal-radar/) · [GitHub](https://github.com/Wat-sons/deal-radar)
- 档案：**Data-Driven Homepage** — [旧主页（根路径）](https://wat-sons.github.io/) · [GitHub](https://github.com/Wat-sons/Wat-sons.github.io)
- 托管：GitHub Pages（`main` push 自动构建部署，`.github/workflows/deploy.yml`）

## 先读这些

- [V2.5 项目架构升级（分类 / 结构 / 新展板 / 数据边界 / 修改清单 / 部署）](docs/V2.5-UPGRADE.md)
- [V2.5 Final QA 报告（修复 / 未修复 / 项目与链接清单 / 交互 / 视觉矩阵 / 部署注意）](docs/V2.5-QA-REPORT.md)
- [部署说明](docs/DEPLOYMENT.md) · [双语说明](docs/I18N.md) · [交互设计规范](docs/INTERACTION-SPEC.md)
- 历史记录（V2 及更早，保留备查）：[V2-REFINEMENT](docs/V2-REFINEMENT.md) · [QA-REPORT](docs/QA-REPORT.md) · [INTERACTION-AUDIT](docs/INTERACTION-AUDIT.md)

## 启动与测试

环境：Node.js 22+、npm；E2E 与 axe 使用系统 Google Chrome（Playwright `channel: 'chrome'`）。

```powershell
npm install
npm run dev            # http://127.0.0.1:4321（strictPort）
npm run typecheck      # TypeScript 严格检查（应用 + 测试）
npm test               # Vitest：9 files / 61 tests
npm run build          # tsc + Vite 生产构建
npm run preview        # 预览生产构建（4321）
npm run test:e2e       # Playwright：117 tests（端到端 / a11y / 移动端 / 双语 / V2.5 专项）
```

线上由 GitHub Pages 托管在 `/wat-sons-lab/` 子路径；`main` 推送后自动部署。GitHub Pages 不支持服务端 rewrite，`/demo/:slug` 等深链刷新由 `404.html` 回退加载同一 SPA（HTTP 404 但页面正确渲染）；`/?project=slug` 为 HTTP 200。`public/_redirects` 与 `vercel.json` 仍保留，供支持 rewrite 的平台使用。

## 项目登记（唯一口径）

| # | 项目 | 形态 / 领域 | 状态 | 真实入口 | 源码 | 展板数据 |
|---|---|---|---|---|---|---|
| P.01 | **Flightly** | product / monitoring | live · verified | https://wat-sons.github.io/flighty/ | https://github.com/Wat-sons/flightly | 解释性模拟（3 生成航线）；真实产品为 5 航线 / 132 观测 |
| P.02 | **Study Archive** | product / learning | live · verified | https://wat-sons.github.io/quiz/ | https://github.com/Wat-sons/Wat-sons.github.io/tree/main/quiz | 原创示例题；真实 2 题库 / 446 题 |
| P.03 | **XCPC-VP-Tracker** | tool / learning | live-snapshot · partial | https://wat-sons.github.io/XCPC-VP-Tracker/ | https://github.com/Wat-sons/XCPC-VP-Tracker | 占位矩阵；真实 2026-10-01 快照，待清理 |
| P.04 | **Food Price Radar** | tool / monitoring | live-snapshot · verified | https://wat-sons.github.io/deal-radar/ | https://github.com/Wat-sons/deal-radar | **DEMO DATA**；真实项目是静态快照报告 |
| L.01 | **Attention Atlas** | experiment / lab | lab · verified | 本站 `/demo/attention-atlas` | 本站 `src/routes/demos/AttentionDemo.tsx` | 说明性权重 |
| L.02 | **Ledgerline** | experiment / lab | lab · verified | 本站 `/demo/ledgerline` | 本站 `src/routes/demos/LedgerDemo.tsx` | 示例周，CNY |
| L.03 | **Typefield** | experiment / lab | lab · verified | 本站 `/demo/typefield` | 本站 `src/routes/demos/TypefieldDemo.tsx` | 规则字体实验 |
| A.01 | **Data-Driven Homepage** | archive / archive | archive · partial | https://wat-sons.github.io/ | https://github.com/Wat-sons/Wat-sons.github.io | 静态档案卡；旧版主页，非当前主站 |

> 真实产品由外部仓库维护；本站不拥有、不嵌入、不代理它们。Study Archive 的源码是父仓库的 `quiz/` 子目录，不是独立仓库；GitHub 信号面板会注明「父仓库」。旧短拼写 `?project=flighty` / `/demo/flighty` 仍解析到 `flightly` 并规范化。Data-Driven Homepage 属于档案，不进入 Selected Works。

## V2.5 结构

| 章节 | 内容 |
|---|---|
| **01 Intro** | 保留 `IDEAS INTO SYSTEMS.` Hero；登记数字 08 / 04 Shipped / 03 Lab / 01 Archive；Vol. 02 |
| **02 Selected Works** | P.01–P.04 四件已上线；Lead / Reverse split / Split / Full-width band 四种节奏；每张卡有真实 Demo/研究、源码与案卷入口 |
| **03 Project Index** | 8 条完整登记；类型（Products 02 / Tools 02 / Lab Experiments 03 / Archive 01）+ 领域（Monitoring 02 / Learning 02 / Lab 03 / Archive 01）筛选、搜索、计数、URL 恢复 |
| **04 Experiments** | 3 列 lab bench：Attention Atlas / Ledgerline / Typefield；站内研究与源码链接；不声称生产部署 |
| **05 Field Notes** | 3 条手记 + Release log + Earlier traces（旧主页、Re01-one、XCPC-Solutions、上游贡献） |
| footer | Colophon 降为页脚题记；保留 `#colophon` 锚点与回顶/命令面板 |

- 命令面板：23 条（8 项目 + 5 跳转 + 8 源码 + 2 动作），支持类别筛选、搜索与键盘操作。
- 详情：背景、问题、实际用途、构建与预览、核实情况（facts / gaps / 时间）、真实 Demo、GitHub、状态；ESC、URL `?project=`、浏览器前进后退、pager 与移动全屏保留。
- 旧锚点 `#top / #work / #index / #notes / #colophon` 保留；新增 `#experiments`。旧 `?kind=project|lab` 与旧 category 值由 `urlState` 兼容映射；新 canonical 为 `?type=` + 新 `category`。

## 数据诚实声明

1. **Flightly 展板**：3 条生成航线与模拟票价为解释性模拟，不是已采集的观测（真实产品 5 航线 / 132 观测，20 Dec 2026 快照；采集约有一半尝试失败）。
2. **XCPC 展板/页内研究**：32 格 / 10 题占位数据；真实面板是 2026-10-01 快照，`verified: partial` —— 重复卡、示例目录污染、手动 VP 复位、QOJ 未接线、计数口径混合等已写入详情，数据清理刷新后才可升回 P.02。
3. **Study Archive 展板**：三道原创示例题（单选 / 多选 / 判断），不是真实题库；真实题库总计 2 / 446 已核实（区块链 100；习思想 346 = 198 单选 + 140 多选 + 8 判断）；进度只在当前预览；不称官方真题/官方题库，未实现计时。
4. **Food Price Radar 展板**：全部价格/趋势/日志是固定 **DEMO DATA**；真实项目由 SMZDM 好价爆料驱动，是静态快照报告 —— 不是官方菜单、无城市/门店、无趋势图、无跨品牌同价比较，实际定时运行平均约 9.8 小时间隔（并非每小时）。
5. **实验**：三个页内研究均为说明性/规则驱动，不是模型输出/生产部署；源码指向本站真实组件；不编造 Stars、账号或用户量。
6. **档案**：Data-Driven Homepage 是上一任/并行主页，不是当前主站；旧主页链接指向根路径。私有归档不公开、不链接、不摘录。

## 关键交互约定

- 预览动画只在 `data-running="true"` 时运行；离屏/暂停关闭；hover / focus / 触屏唤活动效；`prefers-reduced-motion` 下关闭动效但所有控件与内容完整可操作。
- 新展板触控目标在粗指针下 ≥44px；键盘可完成全部操作；正确/错误、命中/未命中不只靠颜色（含文字/符号）。
- 中英文与明暗主题持久化；切换语言/主题不丢案卷、筛选与焦点；中文界面无横向溢出。
- 所有外部链接 `target="_blank"` + `rel="noopener noreferrer"`；生产页面/资源路径不包含 `127.0.0.1` / `localhost` 开发地址（第三方 Router 内部 sentinel 除外，不渲染为链接）；不发送 GitHub token。

## 工程结构

```text
src/
  data/       projects.ts（V2.5 统一数据模型）、categories.ts、sections.ts
  lib/        urlState（type / legacyKind / 旧值映射）、filterProjects、palette、github、flighty、attention、xcpc、ledger、theme、scroll
  i18n/       locale.tsx、copy.ts、projectCopy.ts、projectLabels.ts、previewCopy.ts、studyPreviewCopy.ts、foodRadarPreviewCopy.ts
  components/ Experiments、ProjectCard、ProjectIndex、ProjectDetailLayer、GitHubSignals、DemoChrome、
              SiteFooter、CommandPalette、previews/{Flighty,Study,Xcpc,FoodRadar,Attention,Ledger,Typefield,Archive}Preview…
  routes/     HomePage.tsx、DemoPage.tsx、demos/*（5 个原页内研究）、NotFoundPage.tsx
  styles/     tokens / base / chrome / hero / home / previews / overlays / demos / i18n / v2 / v25 /
              study-preview / food-radar-preview
tests/
  unit/       9 files / 61 tests
  e2e/        home、index、detail、demos、previews、mobile、a11y、palette、locale、checklist、extra、v2、v25…
docs/
  V2.5-UPGRADE.md、DEPLOYMENT.md、I18N.md、INTERACTION-SPEC.md、V2-REFINEMENT.md、QA-REPORT.md…
```

- 路由：`#experiments` 新章节；`/demo/flightly`、`/demo/xcpc-vp-tracker` 仍为明确标为解释性研究的旧页（真实 Demo 用外部链接）；`/demo/attention-atlas`、`/demo/ledgerline`、`/demo/typefield` 保留；Study Archive / Food Price Radar / Data-Driven Homepage 不提供 `/demo` 路由，直接访问会进入站内 404。
- 依赖：React 19、TypeScript、Vite、React Router、Playwright（dev）；V2.5 未新增运行时依赖。

## 部署

```powershell
npm ci
npm run typecheck
npm test
npm run build
npm run test:e2e
```

- GitHub Actions workflow：`main` push 后安装依赖 → `VITE_BASE_PATH=/wat-sons-lab/ npm run build` → 生成 `dist/404.html` / `dist/.nojekyll` → 上传并部署 GitHub Pages。
- 详细步骤、线上核对清单与回滚见 [docs/V2.5-UPGRADE.md](docs/V2.5-UPGRADE.md) 与 [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)。
- 本地审计稿与规划稿不随源码提交；公开源码不包含私有归档。
