# WAT—SONS / LAB · Vol. 01

一个可探索、可操作的个人项目主站。视觉方向为 **Swiss Editorial Design + Digital Brutalism + Experimental Interface**：暖灰纸、墨黑、信号橙，Archivo / Instrument Serif / JetBrains Mono，编辑式编号与五块自绘数据板。

**V2 产品优化已上线**：站点现在明确区分 **Projects（真实项目，2 个）** 与 **Lab Experiments（实验室实验，3 个）**；真实项目提供真实 Demo、真实 GitHub 仓库与运行时 GitHub 信号，实验室只提供页内研究与本站源码链接。五个预览数据板从「观看」升级成可直接操作的小 Demo；详情页、索引、命令面板、双语、移动端和旧链接一并升级。设计系统与原有全部交互保留，**不是重做**。

> 当前版本：**v3.0 / V2 refinement**（2026-12-19）  
> 工作目录：`D:\Claude Code project\projects\项目主站`  
> 完整变更、数据核对、外链与部署说明：[docs/V2-REFINEMENT.md](docs/V2-REFINEMENT.md)

## 在线访问

- **公开站点：https://wat-sons.github.io/wat-sons-lab/**
- **GitHub 仓库：https://github.com/Wat-sons/wat-sons-lab**
- 真实项目：
  - **Flightly** — [真实 Demo](https://wat-sons.github.io/flightly/) · [GitHub](https://github.com/Wat-sons/flightly)
  - **XCPC-VP-Tracker** — [真实 Demo](https://wat-sons.github.io/XCPC-VP-Tracker/) · [GitHub](https://github.com/Wat-sons/XCPC-VP-Tracker)
- 托管：GitHub Pages（`main` push 自动构建部署，`.github/workflows/deploy.yml`）

## 先读这些

- [V2 交互与产品优化说明（结论 / 修改 / 交互 / 外链 / 测试 / 部署注意）](docs/V2-REFINEMENT.md)
- [QA 报告（v3.0 / V2 结果 + v2.1 历史基线）](docs/QA-REPORT.md)
- [交互设计规范](docs/INTERACTION-SPEC.md) · [双语版本说明](docs/I18N.md) · [部署说明](docs/DEPLOYMENT.md)
- [额外交互要求对照](docs/EXTRA-REQUIREMENTS.md) · [交互专项审计](docs/INTERACTION-AUDIT.md) · [实施计划](docs/IMPLEMENTATION-PLAN.md)
- V2 真实浏览器证据：[external-links-audit.txt](docs/evidence/external-links-audit.txt)、`docs/evidence/v2-*.png`

## 启动与测试

环境：Node.js 22+（开发使用 v22.23）、npm；端到端与 axe 测试使用系统 Google Chrome（Playwright `channel: 'chrome'`）。

```powershell
npm install
npm run dev            # http://127.0.0.1:4321（strictPort）
npm run typecheck      # TypeScript 严格检查（应用 + 测试）
npm test               # Vitest：9 files / 60 tests
npm run build          # tsc + Vite 生产构建（100 modules → dist/）
npm run preview        # 预览生产构建（4321）
npm run test:e2e       # Playwright：89 个端到端 / 可访问性 / 移动端 / 双语 / V2 专项
node scripts/audit-external-links.mjs   # 真实 Chrome 核对 8 个外部目的地 → 200
```

线上由 GitHub Pages 托管在 `/wat-sons-lab/` 子路径；`main` 推送后自动部署。GitHub Pages 不支持服务端 rewrite，因此 `/demo/:slug` 直接刷新由 `404.html` 回退加载同一 SPA（HTTP 404 但页面正确渲染）；`/?project=slug` 为 HTTP 200。`public/_redirects` 与 `vercel.json` 仍保留，供 Netlify/Vercel 等支持 rewrite 的平台使用；详见 [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)。

## 项目事实（唯一口径）

| 项目 | 类型 | 状态 | 真实 Demo | 仓库 / 源码 | 2026-12-19 核对 |
|---|---|---|---|---|---|
| **Flightly** | Project | Live · Public build | https://wat-sons.github.io/flightly/ | https://github.com/Wat-sons/flightly | TypeScript · ★0 · forks 0 · pushed `2026-12-19T13:46:22Z` |
| **XCPC-VP-Tracker** | Project | Live · Public build | https://wat-sons.github.io/XCPC-VP-Tracker/ | https://github.com/Wat-sons/XCPC-VP-Tracker | JavaScript · ★0 · forks 0 · pushed `2026-10-01T02:55:38Z` |
| **Attention Atlas** | Lab Experiment | Lab experiment | 本站 `/demo/attention-atlas` | 本站 `src/routes/demos/AttentionDemo.tsx` | 无独立仓库 / 无独立部署 |
| **Ledgerline** | Lab Experiment | Lab experiment | 本站 `/demo/ledgerline` | 本站 `src/routes/demos/LedgerDemo.tsx` | 无独立仓库 / 无独立部署 |
| **Typefield** | Lab Experiment | Lab experiment | 本站 `/demo/typefield` | 本站 `src/routes/demos/TypefieldDemo.tsx` | 无独立仓库 / 无独立部署 |

> 真实项目的 Demo 与仓库由真实外部项目维护；本站不拥有、不嵌入、不代理它们。实验室三个项目没有独立 GitHub 仓库，源码链接指向本仓库真实存在的组件文件。旧拼写 `?project=flighty` 与 `/demo/flighty` 仍可用并自动规范化到 `flighty`。

## V2 能做什么

| 区域 | 真实交互 |
|---|---|
| Hero | 保留原 Hero：`IDEAS INTO SYSTEMS.` 遮罩入场、指针驱动网格与轨道、滚动退场、无加载等待与粒子；登记表数字改为 `02 Projects / 03 Lab experiments` |
| Selected Works | 按 **Projects** 与 **Lab Experiments** 两组陈列 5 个项目；每张卡片有类型标签、状态与编号；五块数据板在 Hover / Focus / 触屏进入视口时可操作，统一 `Play / Pause preview`，离屏停止；reduced-motion 下关闭动画但保留全部操作 |
| Project Index | `ALL / TOOLS / AI & RESEARCH / COMPETITIVE PROGRAMMING / EXPERIMENTS` 分类 + **All files / Projects / Lab experiments** 类型筛选 + 实时搜索 + 计算计数 + URL 恢复；`?kind=project|lab` 可与分类/搜索组合；清除按钮一并清空；`/` 聚焦搜索 |
| 项目详情 | 新结构：类型标签与真实状态 → 可操作封面 + 图注说明 → The brief → Background / The problem / The build & the in-page study → 真实 Demo / GitHub / 站内研究三层入口 → GitHub signals → 技术栈 → live note；抽屉内阅读进度；上/下一个项目；编号与标题同步过渡；Back/Forward 历史、焦点陷阱与还原 |
| 真实外链与 GitHub API | 真实项目打开真实公网 Demo 与真实仓库；详情异步读取 GitHub 公开 API（无 Token、6s 超时、6h 缓存、失败回退登记快照、不阻塞首屏）；实验室只给站内 Demo 与本站源码，不虚构仓库 |
| 命令面板 | 全局 `Ctrl+K` / `⌘K`；分组 `Register / Jump to / Source / Actions`；`Source` 打开真实仓库或本站源码；17 条命令、分类过滤、键盘循环、空状态、Reset 与焦点还原保持 |
| 语言与主题 | 顶栏与命令面板即时切换 English / 简体中文，`localStorage["wat-locale"]` 持久化；中文浏览器首次自动中文；Light/Dark 持久化跟随系统；新增 V2 文案全部双语；切换不丢主题、焦点、已开案卷与面板状态 |
| 五个完整页内研究 | `/demo/:slug`；顶部新增类型与真实入口上下文条；保留并强化各 Demo 交互（见下） |
| Field Notes / 404 / 页脚 | 保留三条可展开札记、品牌 404 与命令面板恢复；页脚 GitHub 改指本站真实仓库 |

### 五个可操作预览板（首页 / 详情封面共用）

| 预览 | 新增 / 强化交互 | 数据徽标 |
|---|---|---|
| Flightly · Fare field | 3 个机场节点按钮切换模拟航线；SVG 曲线指针选日；`← → ↑ ↓ Home End` 键盘逐日读取；价格、最低点与日期读数同步 | `Simulation · demo data` |
| XCPC-VP-Tracker · Practice matrix | 8×4 共 32 个占位格点击/键盘切换、方向键 roving focus、已完成/待完成/进度条同步、Reset；`localStorage["wat-xcpc-preview-v1"]` 持久化 | `Placeholder tiles · local state` |
| Attention Atlas · Attention reader | 6 个 token 作为 source；Head 01/02/03 切换；6×6 热图、3 条 strongest wires、active row、top target 与读数实时重算 | `Illustrative · demo data` |
| Ledgerline · Weekly ledger | 每个分类 `− / + ¥10` 步进；总支出、预算剩余/超支与占比实时更新；Reset 回示例周 | `Demo data · local state` |
| Typefield · Type stage | 字号 / 字重 / 字距滑块实时改字形；Still / Echo / Tilt 三种排版构图；Reset | `Rule-based · no uploads` |

### 五个完整页内研究

- **Flightly — Fare field**（`/demo/flighty`）：三条模拟航线 × 14/30/60 天窗口；新增 3 个机场节点按钮并联动；SVG 票价曲线指针/键盘读日、最低观测价、中位区间、Demo 信号与可访问数据表。所有数字为确定性模拟，页头带真实 Demo / GitHub 入口。
- **XCPC-VP-Tracker — Practice session**（`/demo/xcpc-vp-tracker`）：十道原创占位题、勾选/筛选、已解数、进度、Reset、localStorage。**不是**真实站点的 160 站/1,344 题，也不连接 OJ。
- **Attention Atlas — Attention reader**（`/demo/attention-atlas`）：3 句示例 × 3 Head、源 token、6×6/7×7 热图、权重条、Causal mask 行重归一化；解释性规则，不是真实模型输出。
- **Ledgerline — Weekly ledger**（`/demo/ledgerline`）：样例周增删改、前置校验、合计/分类柱图/预算超支/空账本/Reset/localStorage；新增分类 `−/+ ¥10` 步进；不连接银行。
- **Typefield — Type stage**（`/demo/typefield`）：≤10 字符、字号/字重/字距、Still/Echo/Tilt、Shuffle、Reset、Copy settings；纯规则排版，无模型、无上传。

## 关键交互约定（保留）

- **设计系统未重做**：`tokens.css` 的纸/墨/信号橙与暗色鼠尾草绿、三套字体、断点、圆角与动效四组 easing 保持；V2 仅在最后加载的 `src/styles/v2.css` 增量覆盖新结构。
- **只为真实状态付费**：预览动画仅在 `data-running="true"`；关闭/离屏/暂停即无动画；V2 的控件不触发额外循环动画。
- **触屏不是降级**：新增 chip、节点、重置、步进器、range 在粗指针下均为 ≥44px；XCPC 占位格 44px 高；悬停不承载必读信息；移动端无横向溢出。
- **键盘完整**：跳转链接、导航、筛选、搜索、详情焦点陷阱与还原、命令面板 combobox、方向键/Enter、手风琴、Demo 表单/滑块/开关/token/矩阵格均可完成；XCPC 预览使用 roving tabindex（32 格只有 1 个 Tab 停靠）。
- **减少动效**：CSS + JS 双通道；视差、磁吸、预览、标题位移、抽屉滑入、光标缓动关闭/退化；V2 五个预览仍可操作。
- **真实入口**：无 `href="#"`、无空事件、无假按钮、无 GitHub 搜索兜底。详情外链带 `target="_blank"` + `rel="noopener noreferrer"`。
- **语言不是整页重载**：`LocaleProvider` 是唯一语言状态源；中文长文本不溢出；新 V2 文案与已有 demo 中文全部保持。

## 数据诚实声明

1. **项目身份**：`Projects` 是已上线的真实个人项目；`Lab Experiments` 是站内进行的实验研究。研究页不连接真实账户、银行、评测平台或模型 API；不编造用户数、邮箱、社交账号或仓库。
2. **链接**：Flightly 与 XCPC-VP-Tracker 的真实 Demo / GitHub 仓库均来自实际公开仓库（见上表与 [V2-REFINEMENT.md](docs/V2-REFINEMENT.md)）；三个实验室只链接本站仓库里真实存在的 `.tsx` 源文件。
3. **GitHub signals**：Stars / Forks / Language / Last push 仅来自公开 GitHub REST API，页面不内置 Token；6 小时缓存；失败/超时/字段异常回退到 2026-12-19 登记快照并明示来源。快照与真实 API 可能随时间不同。
4. **所有页内数据都是解释性模拟**：Flightly 票价由 `lib/flighty.ts` 确定性生成；XCPC 预览是 32 个占位格、完整 Demo 是 10 道占位题；Attention 权重为解释性规则；Ledgerline 是样例周；Typefield 是规则排版。每块预览/每页顶部与底部都给出明确徽标，不提供支付、预订、OJ 连接或真实模型调用。
5. **不编造**：没有虚构的仓库、部署、Telemetry、联系方式或使用数据。

## 工程结构

```text
src/
  App.tsx / main.tsx            BrowserRouter、Providers、inert 页面壳、全局面板/光标挂载、v2.css 引入
  data/                         projects（唯一事实来源：kind / 真实链接 / GitHub 快照）、categories、sections
  lib/                          urlState（kind）、filterProjects（kind 搜索）、palette（source 动作）、github（API 解析/缓存）、flighty、attention、xcpc、ledger（adjustCategoryTotal）、theme、scroll、platform
  hooks/                        useGitHubRepo（fetch/缓存/回退）、useCustomCursor、useGlobalShortcuts、useRouteLifecycle、usePageActivity、useHeroMotion、useFocusTrap、useInView、useActiveSection、useScrollLock、usePersistentState、useReducedMotion
  i18n/                         locale.tsx、copy.ts（V2 新文案）、projectCopy.ts（真实背景/问题）、previewCopy.ts（五块可操作板文案）
  components/                   Hero、SelectedWorks、ProjectCard、ProjectIndex、ProjectDetailLayer、GitHubSignals、DemoChrome、CommandPalette、SiteFooter、五个 previews、Cursor、Magnetic、LanguageToggle…
  routes/                       HomePage、DemoPage、NotFoundPage、demos/*（FlightlyDemo 等五个完整页内研究）
  styles/                       tokens、base、chrome、hero、home、previews、overlays、demos、i18n、v2（V2 增量层）
tests/unit/                     9 files / 60 tests（含 github.test.ts、ledger adjust、更新后的 i18n/urlState/filterProjects/palette）
tests/e2e/                      89 tests（含 v2.spec.ts、detail、demos、previews、mobile、a11y、locale、checklist 等）
scripts/                        capture-screenshots.mjs、audit-external-links.mjs（Chrome 真实外链审计）
docs/                           V2-REFINEMENT、QA-REPORT、INTERACTION-SPEC、I18N、DEPLOYMENT、evidence/、screenshots/
```

## 设计系统速查（未改）

| Token | Light | Dark |
|---|---|---|
| Paper | `#eeebe3` 暖灰纸 | `#111411` 深墨绿 |
| Raised | `#f7f4ec` | `#181c18` |
| Ink | `#12120f` | `#edf0e8` |
| Accent / signal | `#ef5327` 信号橙 | `#b7d2ab` 鼠尾草绿 |
| Footer | `#14130f` 墨黑底 | `#090c09` |
| Display | Archivo Variable（wght 100–900 / wdth 62–125，自托管） | 同左 |
| Editorial italic / Mono | Instrument Serif Italic / JetBrains Mono Variable | 同左 |

断点：`≤1000px` 项目行纵向；`≤899px` 移动导航第二行；`≤760px` 详情全屏、Demo 堆叠；粗指针由 `(hover: none), (pointer: coarse)` 判断。V2 控件只在既有 token 上增加少量颜色混合，不引入新主题。

## 验收与证据

- 类型检查：`npm run typecheck` 通过。
- 单元测试：**9 files / 60 tests passed**。
- 端到端：**89 passed**（原 73 回归 + V2 新增 16；含 `v2.spec.ts` 12 项、detail 扩充 3 项、完整页内研究新增 1 项）。
- Axe：16 个页面/状态 **0 violations**（中英文首页、暗色、面板、真实项目/实验室详情、五个 Demo + 404、移动端）。
- 生产构建：**100 modules**；JS `489.37 kB` / gzip `153.68 kB`，CSS `176.04 kB` / gzip `32.53 kB`。
- 外链：真实 Chrome 核对 **8/8 = HTTP 200**，见 [external-links-audit.txt](docs/evidence/external-links-audit.txt)。
- 线上部署：提交 `35a9793` → Actions 运行 `50496947395`，build / deploy 均 success；线上真实 Chrome 复测通过（见 [DEPLOYMENT.md](docs/DEPLOYMENT.md) 第 7 节）。
- 证据文件：`docs/evidence/v3-verification-summary.txt`（命令与结果摘要）、`docs/evidence/external-links-audit.txt`、`docs/evidence/v2-*.png`、`docs/screenshots/v2/`；原始运行日志为本地 `.log`（`.gitignore` 忽略）；完整 V2 变更与部署注意见 [V2-REFINEMENT.md](docs/V2-REFINEMENT.md)。
- 旧 v2.1 截图基线仍在 `docs/screenshots/` 与 `docs/screenshots/zh/`；V2 截图在 `docs/screenshots/v2/`（更新后以 V2 文件为准）。

## 已知边界

- 纯前端单页应用（BrowserRouter）；没有后端、账号、数据库或分析脚本。演示持久化仅 localStorage，清除站点数据即回示例状态。
- GitHub 公共 API 无 Token 限额约 60 次/小时/IP；命中限额/断网/字段异常时显示已核对快照，不阻塞页面。
- 真实项目的外部 Demo / 仓库归其各自仓库所有；其数据与可用性可能随时变化；本站只做外链与核对快照，不实时同步其内容。
- 旧版 `docs/QA-REPORT.md` 的 v2.1 数字、旧 `docs/screenshots/` 是历史基线，保留用于追溯；当前结果以本 README 与 [V2-REFINEMENT.md](docs/V2-REFINEMENT.md) / QA 报告 V3 段为准。
- 旧 `/demo/flighty`、`?project=flighty` 会先在 SPA 内规范到新拼写；直接刷新 `/demo/<slug>` 在 GitHub Pages 上仍走 `404.html` 回退（页面正常渲染）。
- 语言仅 English / 简体中文；不写入 URL，分享链接按对方浏览器语言/保存偏好显示；中文字体系统回退。
- E2E 使用系统 Chrome；未安装 Chrome 的环境可 `npx playwright install chrome` 或改 `playwright.config.ts` 的 channel。
