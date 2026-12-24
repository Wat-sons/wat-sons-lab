# WAT—SONS / LAB · Vol. 02

一个可探索、可操作的个人数字项目集合：**产品展厅 + 项目索引 + 数据工具集 + 技术实验室 + 个人数字档案**。视觉延续 **Swiss Editorial Design + Digital Brutalism + Experimental Interface**：暖灰纸、墨黑、信号橙、鼠尾草绿，Archivo / Instrument Serif / JetBrains Mono，`IDEAS INTO SYSTEMS.` Hero 与自绘 SVG 展板。

**V2.7 已上线（2026-12-24，Vol. 02.1）**：**Flightly → AERIAL JOURNAL / 空中旅行手札**。AERO 为二十岁出头的年轻领航员（深栗棕长发、白色耳机、白/海军蓝飞行夹克），Hero 按用户参考构图重构为超大 FLIGHTLY 字标 + 机场舷窗主视觉 + 白色真实航线信息条；整体为天空蓝/云白/海军蓝/暖橙。Vol. 02.1 根据反馈删除偏成熟的独立侧脸母版，**Boot 加载角色与主页改为同一张母版裁切**，五个状态同脸、同年龄感、同画风。主站重新采集了线上 **4 张真实截图**（`main@c003e76541`，2026-12-24 11:34 UTC）并替换封面/画廊；facts 更新为 **5 航线 / 364 条观测 / TYN→FOC 228 条**（2026-12-24 19:31 CST 快照）。登记表没有另画动漫版模拟 UI：所有封面与预览仍来自线上真实页面。

**V2.6 已上线（2026-12-20）**：**正式项目封面 = 真实项目截图**。Flightly、Study Archive、XCPC-VP-Tracker、Food Price Radar 的首页封面与详情主视觉改为从线上真实页面截取的 **20 张 WebP**（桌面 1440×1000 + 移动 390×844 + 详情页）；新增真实截图编辑器式 frame、桌面 capture 切换、移动端真实移动封面、详情截图画廊 + 全屏 lightbox（键盘 ←/→、Home/End、Esc、缩略图、触屏滑动）、`preview-manifest` 与 `npm run capture:previews` 离线采集管线（失败保留旧有效截图并记日志）。三个实验室实验**保留交互展板**，并明确区分 `REAL CAPTURE` 与 `LAB INTERACTIVE DEMO`。V2.5 的 8 条登记、4 种版式节奏、索引、命令面板、双语与可访问性全部保留。

> 当前版本：**V2.7 / Vol. 02.1**（2026-12-24）
>
> 工作目录：`D:\Claude Code project\projects\项目主站`
>
> 真实截图系统、清单、采集与验证：[docs/REAL-PROJECT-PREVIEW.md](docs/REAL-PROJECT-PREVIEW.md)
> V2.5 架构与数据边界（仍是大背景）：[docs/V2.5-UPGRADE.md](docs/V2.5-UPGRADE.md)

## 在线访问

- **公开站点：https://wat-sons.github.io/wat-sons-lab/**
- **GitHub 仓库：https://github.com/Wat-sons/wat-sons-lab**
- 四件已上线：
  - **Flightly — AERIAL JOURNAL** — [真实 Demo](https://wat-sons.github.io/flightly/) · [GitHub](https://github.com/Wat-sons/flightly)
  - **Study Archive** — [真实刷题小站](https://wat-sons.github.io/quiz/) · [源码（父仓库 `quiz/`）](https://github.com/Wat-sons/Wat-sons.github.io/tree/main/quiz)
  - **XCPC-VP-Tracker** — [真实面板](https://wat-sons.github.io/XCPC-VP-Tracker/) · [GitHub](https://github.com/Wat-sons/XCPC-VP-Tracker)
  - **Food Price Radar** — [真实快照报告](https://wat-sons.github.io/deal-radar/) · [GitHub](https://github.com/Wat-sons/deal-radar)
- 档案：**Data-Driven Homepage** — [旧主页（根路径）](https://wat-sons.github.io/) · [GitHub](https://github.com/Wat-sons/Wat-sons.github.io)
- 托管：GitHub Pages（`main` push 自动构建部署，`.github/workflows/deploy.yml`）

## 先读这些

- [V2.6 真实项目截图（两套规则 / 20 张素材 / manifest / 采集脚本 / 画廊与 lightbox / 未采集项）](docs/REAL-PROJECT-PREVIEW.md)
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
npm test               # Vitest：10 files / 67 tests
npm run build          # tsc + Vite 生产构建
npm run preview        # 预览生产构建（4321）
npm run capture:previews                 # 重新截取四个真实项目（不参与 build）
npm run capture:previews -- --project=flighty   # 只更新一个项目
npm run test:e2e       # Playwright：147 tests / 16 files（端到端 / a11y / 移动端 / 双语 / REAL CAPTURE 专项）
```

线上由 GitHub Pages 托管在 `/wat-sons-lab/` 子路径；`main` 推送后自动部署。GitHub Pages 不支持服务端 rewrite，`/demo/:slug` 等深链刷新由 `404.html` 回退加载同一 SPA（HTTP 404 但页面正确渲染）；`/?project=slug` 为 HTTP 200。`public/_redirects` 与 `vercel.json` 仍保留，供支持 rewrite 的平台使用。

## 项目登记（唯一口径）

| # | 项目 | 形态 / 领域 | 状态 | 真实入口 | 源码 | 封面 / 预览素材 |
|---|---|---|---|---|---|---|
| P.01 | **Flightly — AERIAL JOURNAL** | product / monitoring | live · verified | https://wat-sons.github.io/flighty/ | https://github.com/Wat-sons/flightly | **REAL CAPTURE**：年轻 AERO 机场舷窗 Hero / Route Studio / Price Analysis + mobile；真实产品 5 航线 / 364 观测（TYN→FOC 228） |
| P.02 | **Study Archive** | product / learning | live · verified | https://wat-sons.github.io/quiz/ | https://github.com/Wat-sons/Wat-sons.github.io/tree/main/quiz | **REAL CAPTURE**：真实题库目录 / 作答后练习 / 考试模式 / 错题本 + mobile；真实 2 题库 / 446 题 |
| P.03 | **XCPC-VP-Tracker** | tool / learning | live-snapshot · partial | https://wat-sons.github.io/XCPC-VP-Tracker/ | https://github.com/Wat-sons/XCPC-VP-Tracker | **REAL CAPTURE**：NEON ARENA / 玩家 HUD / 160 场档案 / 展开 9-9 矩阵 + mobile；2026-10-01 快照，待清理 |
| P.04 | **Food Price Radar** | tool / monitoring | live-snapshot · verified | https://wat-sons.github.io/deal-radar/ | https://github.com/Wat-sons/deal-radar | **REAL CAPTURE**：报告首屏 / 今日白菜价 / 品牌专区 / 团购档案 / 价格规则 + mobile；静态快照报告 |
| L.01 | **Attention Atlas** | experiment / lab | lab · verified | 本站 `/demo/attention-atlas` | 本站 `src/routes/demos/AttentionDemo.tsx` | **LAB INTERACTIVE DEMO**：说明性权重 |
| L.02 | **Ledgerline** | experiment / lab | lab · verified | 本站 `/demo/ledgerline` | 本站 `src/routes/demos/LedgerDemo.tsx` | **LAB INTERACTIVE DEMO**：示例周，CNY |
| L.03 | **Typefield** | experiment / lab | lab · verified | 本站 `/demo/typefield` | 本站 `src/routes/demos/TypefieldDemo.tsx` | **LAB INTERACTIVE DEMO**：规则字体实验 |
| A.01 | **Data-Driven Homepage** | archive / archive | archive · partial | https://wat-sons.github.io/ | https://github.com/Wat-sons/Wat-sons.github.io | 静态档案卡；旧版主页，非当前主站 |

> 真实产品由外部仓库维护；本站不拥有、不嵌入、不代理它们。Study Archive 的源码是父仓库的 `quiz/` 子目录，不是独立仓库；GitHub 信号面板会注明「父仓库」。旧短拼写 `?project=flighty` / `/demo/flighty` 仍解析到 `flightly` 并规范化。Data-Driven Homepage 属于档案，不进入 Selected Works。

## V2.7 变更（Flightly — AERIAL JOURNAL）

- **Flightly 新视觉（Vol. 02.1）**：`FLIGHTLY — AERIAL JOURNAL / 空中旅行手札`，年轻领航员 **AERO**（二十岁出头，五状态 AI 辅助原创主视觉）+ 机场舷窗与塔台/跑道 + 超大 FLIGHTLY 字标 + 粗体中文主标题 + 白色真实航线信息条 + 路线手账 + AERO 读价；详细设计在 Flightly 仓库的 `docs/AERIAL_JOURNAL_V2.md` 与 `docs/AERO_CHARACTER.md`。
- **角色一致性修复（Vol. 02.1）**：用户反馈加载角色偏成熟、与主页画风不一致。已删除独立侧脸母版，`waiting.webp` 改为 `welcome-master.webp` 裁切；实测五个状态对同一母版裁切的平均像素差 ≤1.26/255，Boot 内联字节与 `waiting.webp` 一致。AERO 定位回调为清爽年轻（early twenties），不再使用“成熟/成年御姐”设定。
- **真实截图重采**：`npm run capture:previews -- --project=flighty` 从线上 `https://wat-sons.github.io/flightly/` 重新截取 `desktop`、`routes`、`analytics`、`mobile`（1440×1000 / 390×844）；`preview-manifest.json` 记录 `capturedAt: 2026-12-24T11:34:55.145Z`、`sourceVersion: main@c003e76541`。其余三个项目的截图保留 V2.6 原样。
- **事实更新**：5 条配置航线；364 条已记录观测（TYN→FOC 228 条）；最近 200 次采集 134 次成功（2026-12-24 19:31 CST 快照；source: Flightly `data/analytics.json` / `latest.json`）。
- **文案与元数据**：`projects.ts` / `projectCopy.ts` 的 Flightly 名称副标、描述、背景、交互、facts、verification、previewNote、artAlt、keywords 与日期更新；中英文案同步；`REGISTER_SOURCE` 更新为 24 Dec 2026。项目 `name` 仍为 **Flightly**，canonical id 仍为 `flightly`，素材目录仍为 `previews/flighty/`。
- **发布记录**：新增 V2.7 release-log 条目；旧 V2.6 真实截图系统保留。
- **测试**：unit 67 项；受影响 E2E（detail / real-captures / previews / v25 / index / locale）更新日期、facts、alt/描述与逐项目捕获日期断言；不降低真实截图与可访问性检查。

## 当前结构

| 章节 | 内容 |
|---|---|
| **01 Intro** | 保留 `IDEAS INTO SYSTEMS.` Hero；登记数字 08 / 04 Shipped / 03 Lab / 01 Archive；Vol. 02 |
| **02 Selected Works** | P.01–P.04 四件已上线；Lead / Reverse split / Split / Full-width band 四种节奏；封面为真实截图（桌面可切换 capture，≤640px 用真实移动截图）；每张卡有真实 Demo、源码与案卷入口 |
| **03 Project Index** | 8 条完整登记；类型（Products 02 / Tools 02 / Lab Experiments 03 / Archive 01）+ 领域（Monitoring 02 / Learning 02 / Lab 03 / Archive 01）筛选、搜索、计数、URL 恢复 |
| **04 Experiments** | 3 列 lab bench：Attention Atlas / Ledgerline / Typefield；站内研究与源码链接；不声称生产部署 |
| **05 Field Notes** | 3 条手记 + Release log + Earlier traces（旧主页、Re01-one、XCPC-Solutions、上游贡献） |
| footer | Colophon 降为页脚题记；保留 `#colophon` 锚点与回顶/命令面板 |

- 命令面板：23 条（8 项目 + 5 跳转 + 8 源码 + 2 动作），支持类别筛选、搜索与键盘操作。
- 详情：背景、问题、实际用途、构建与预览、核实情况（facts / gaps / 时间）、真实 Demo、GitHub、状态；正式项目顶部为真实截图画廊（缩略图 + 点击放大 lightbox：←/→、Esc、触控滑动、焦点归还），实验仍为交互展板；ESC、URL `?project=`、浏览器前进后退、pager 与移动全屏保留。
- 旧锚点 `#top / #work / #index / #notes / #colophon` 保留；新增 `#experiments`。旧 `?kind=project|lab` 与旧 category 值由 `urlState` 兼容映射；新 canonical 为 `?type=` + 新 `category`。

## 数据诚实声明

1. **正式项目封面与详情主视觉（4 个）**：全部是真实线上页面的截图，`preview-manifest.json` 记录来源 URL、视口、截取时间与源码版本；不使用 AI 生成图、不重绘不一致 UI、不用 iframe 代替；未采集成功时显示明确不可用状态，不补假图。截图是采集时刻的快照，数字会随线上变化。
2. **Flightly — AERIAL JOURNAL**：真实截图来自 24 Dec 2026 19:34 CST 重新采集（`main@c003e76541`；5 航线 / 364 观测 / TYN→FOC 228，19:31 CST 快照）；机场舷窗 Hero、Route Studio 与 Price Analysis 全部截自线上 Vol. 02.1 版本，主站不重绘 UI。加载/主页/助手/空态插画共用同一张年轻 AERO 母版。真实产品采集仍不稳定（最近 200 次中 134 次成功）；不是订票引擎。
3. **XCPC-VP-Tracker**：真实截图来自当前线上 NEON ARENA 页面；数据仍是 2026-10-01 快照，`verified: partial` —— 重复卡、示例目录污染、手动 VP 复位、QOJ 未接线、计数口径混合等问题仍写入详情，数据清理刷新后才可升回 P.02。截图是真实页面状态，不代表问题已修复。
4. **Study Archive**：真实截图包含真实题库题目/解析/错题本状态（题库 2 / 446：区块链 100；习思想 346 = 198 单选 + 140 多选 + 8 判断）；代码不复制题库正文；不称官方真题/官方题库；考试无计时；进度只在当前浏览器。
5. **Food Price Radar / Deal Radar**：真实截图来自静态快照报告（20 Dec 2026 21:16 CST：24h 提醒 5 / 在库可比较 866 / 品牌 335-275-256）；由 SMZDM 好价爆料驱动，不是官方菜单，无城市/门店、无趋势图、无跨品牌同价比较，实际定时运行平均约 9.8 小时间隔（并非每小时）。
6. **实验**：三个页内研究均为说明性/规则驱动，保留交互展板，不是模型输出/生产部署；源码指向本站真实组件；不编造 Stars、账号或用户量。旧 `/demo/flightly`、`/demo/xcpc-vp-tracker` 页内研究保留为历史研究（旧短路径 `/demo/flighty` 会重定向到 `/demo/flightly`），不再作为正式产品封面/详情链接。
7. **档案**：Data-Driven Homepage 是上一任/并行主页，不是当前主站；旧主页链接指向根路径。私有归档不公开、不链接、不摘录。

## 关键交互约定

- 实验展板动画只在 `data-running="true"` 时运行；离屏/暂停关闭；hover / focus / 触屏唤活动效；正式截图保持静态，悬停显示 `VIEW PROJECT`，不冒充实时产品；`prefers-reduced-motion` 下关闭动效但所有内容/画廊/lightbox 完整可用。
- 正式截图卡可切换真实桌面 capture；≤640px 用真实移动截图；详情画廊缩略图 + 全屏 lightbox（方向键、Home/End、Esc、backdrop、触控滑动、焦点归还）。
- 新展板/画廊触控目标在粗指针下 ≥44px；键盘可完成全部操作；正确/错误、命中/未命中不只靠颜色（含文字/符号）。
- 中英文与明暗主题持久化；切换语言/主题不丢案卷、筛选与焦点；中文界面无横向溢出。
- 所有外部链接 `target="_blank"` + `rel="noopener noreferrer"`；生产页面/资源路径不包含 `127.0.0.1` / `localhost` 开发地址（第三方 Router 内部 sentinel 除外，不渲染为链接）；不发送 GitHub token。

## 工程结构

```text
src/
  data/       projects.ts（统一数据模型，previewKind / previewMode=capture）、preview-manifest.{json,ts}、categories.ts、sections.ts
  lib/        urlState（type / legacyKind / 旧值映射）、filterProjects、palette、github、flighty、attention、xcpc、ledger、theme、scroll
  i18n/       locale.tsx、copy.ts、projectCopy.ts、projectLabels.ts、previewCopy.ts、previewSurfaceCopy.ts
  components/ Experiments、ProjectCard、ProjectIndex、ProjectDetailLayer、GitHubSignals、DemoChrome、
              SiteFooter、CommandPalette、previews/{RealProjectPreview,ProjectGallery,ProjectArt,AttentionPreview,
              LedgerPreview,TypefieldPreview,ArchivePreview}…
  routes/     HomePage.tsx、DemoPage.tsx、demos/*（5 个历史/实验页内研究）、NotFoundPage.tsx
  styles/     tokens / base / chrome / hero / home / previews / overlays / demos / i18n / v2 / v25 / v26
tests/
  unit/       10 files / 67 tests（含 previewManifest.test.ts）
  e2e/        home、index、detail、demos、previews、mobile、a11y、palette、locale、checklist、extra、v2、v25、v25-qa、real-captures…
docs/
  REAL-PROJECT-PREVIEW.md、V2.5-UPGRADE.md、V2.5-QA-REPORT.md、DEPLOYMENT.md、I18N.md、INTERACTION-SPEC.md、V2-REFINEMENT.md、QA-REPORT.md…
```

- 路由：`#experiments` 新章节；`/demo/flightly`、`/demo/xcpc-vp-tracker` 仍为明确标为解释性研究的旧页（不再从正式详情链接，真实 Demo 用外部链接）；`/demo/attention-atlas`、`/demo/ledgerline`、`/demo/typefield` 保留；Study Archive / Food Price Radar / Data-Driven Homepage 不提供 `/demo` 路由，直接访问会进入站内 404。
- 依赖：React 19、TypeScript、Vite、React Router、Playwright（dev）；V2.6 未新增运行时依赖；截图采集复用 Playwright + 系统 Chrome，WebP 用 Chromium canvas，无 Sharp/Python 依赖。
- 采集脚本：`scripts/capture-previews.mjs`（`npm run capture:previews`，`--project=<id>`，失败保留旧截图并写 `public/previews/capture-log.json`）；普通 build 不访问外站。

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
