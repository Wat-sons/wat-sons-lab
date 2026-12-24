# WAT—SONS / LAB · REAL PROJECT PREVIEW（V2.6 → V2.7）

> 版本：V2.7 / Vol. 02.1 · 2026-12-24  
> 线上：https://wat-sons.github.io/wat-sons-lab/  
> 范围：四个已上线项目（Flightly / Study Archive / XCPC-VP-Tracker / Deal Radar）的封面、详情画廊、截图素材与采集自动化；不重新设计主站。

> **V2.7 / Vol. 02.1 更新（2026-12-24）**：Flightly 按用户两张参考构图重构——年轻领航员 AERO（二十岁出头、深栗棕长发、白色耳机、白/海军蓝飞行夹克、机场舷窗与跑道）、超大 FLIGHTLY 字标 + 粗体中文主标题、白色真实航线信息条（不是假搜索框）。Vol. 02.1 响应用户反馈“加载角色太成熟、与主页画风不一致”：删除偏成熟的独立侧脸母版，五个状态（含 Boot waiting）全部改为同一张 `welcome-master.webp` 裁切。本次只用 `npm run capture:previews -- --project=flighty` 重采 Flightly 的 4 张线上真实截图（`main@c003e76541`，2026-12-24 11:34 UTC），Study / XCPC / Deal 三组截图保持 V2.6 原样；`preview-manifest.json` 逐 capture 记录新时间与来源版本。主站没有绘制任何动漫版模拟 UI。

## 1. 结论：两套展示规则

| 项目类别 | 展示规则 | 实际组件 |
|---|---|---|
| **正式项目** product / tool（4 个） | **REAL PROJECT CAPTURE** — 封面与详情主视觉是真实线上页面的 Playwright 截图（WebP）；真实入口打开原应用 | `src/components/previews/RealProjectPreview.tsx`、`ProjectGallery.tsx` |
| **实验** experiment（3 个） | **LAB INTERACTIVE DEMO** — 保留原可操作 SVG/CSS 展板；明确标为实验 | `AttentionPreview`、`LedgerPreview`、`TypefieldPreview` |
| **档案** archive（1 个） | 静态档案卡；不进入 Selected Works | `ArchivePreview` |

**不再用自制的 Flightly 模拟、Study 样例题、XCPC 占位矩阵、Deal 模拟价格走势作为正式产品封面。** 四个旧正式展板组件与旧 Study/Food 文案、CSS 已移除；旧 `/demo/flightly`、`/demo/xcpc-vp-tracker`、三个实验 `/demo/<id>` 作为历史页内研究仍可直接访问（`demos.spec.ts` 覆盖；旧短路径 `/demo/flighty` 会重定向到 `/demo/flightly`），但正式详情不再链接它们（`inPageStudy: false`）。

没有 iframe：主站只加载本地静态 WebP；截图更新是离线脚本行为，**普通 `npm run build` 不访问任何外部站点**。

## 2. 截图清单（全部来自真实线上页面）

采集时间：Flightly 为 **2026-12-24 19:34 CST**（UTC `2026-12-24T11:34:55.145Z`，`main@c003e76541`）；Study / XCPC / Deal 为 2026-12-20 22:54 CST（manifest 内为 UTC `capturedAt`；运行记录在 `capture-log.json`）。视口：桌面 1440×1000 DPR 1；移动 390×844 DPR 1；系统 Chrome headless；无浏览器地址栏；保留线上项目原始布局/主题（中文界面）；不生成、不重绘、不补画任何 UI。

| 项目 | 目录 | 封面 Desktop | 移动封面 | 详情截图 |
|---|---|---|---|---|
| **Flightly — AERIAL JOURNAL** | `public/previews/flighty/` | `desktop.webp` — `#/overview` 年轻 AERO 机场舷窗 Hero + 超大 FLIGHTLY 字标 + 白色真实航线信息条 + 航线图集 | `mobile.webp` — `#/overview` 390×844 真实移动首屏（年轻 AERO 机场舷窗 + 手札 Hero） | `routes.webp` 航线工作室（年轻 AERO searching + 5 条真实航线手账）；`analytics.webp` 价格分析（年轻 AERO analyzing + TYN→FOC 真实已存观测） |
| **Study Archive** | `public/previews/study-archive/` | `desktop.webp` — 真实题库目录（区块链 100 / 习思想 346） | `mobile.webp` — 真实移动布局 | `practice.webp` 区块链第 01 题真实作答后的解析/来源；`exam.webp` 考试模式「提交后统一评分」；`wrongbook.webp` 答错后错题本（1 题） |
| **XCPC-VP-Tracker** | `public/previews/xcpc-vp-tracker/` | `desktop.webp` — 真实 NEON ARENA 首屏 | `mobile.webp` — 真实移动布局 | `dashboard.webp` 玩家 HUD/成就（160 场 / 40 VP / 1,344 题位 / 585 已过快照）；`archive.webp` 160 条比赛档案；`matrix.webp` 展开 2025 CCPC Fujian Invitational #159（9/9 已过，CF 自动勾选） |
| **Deal Radar / Food Price Radar** | `public/previews/deal-radar/` | `desktop.webp` — 真实报告首屏（今日白菜价） | `mobile.webp` — 真实移动布局 | `deals.webp` 今日白菜价/最近 24h；`brands.webp` 三品牌专区；`archive.webp` 团购档案；`rules.webp` 价格规则 |

共 **20 张**（4 + 5 + 5 + 6），17 张桌面 1440×1000 + 3 张移动 390×844，全部 WebP，总计约 1.4 MB。

- 每个 capture 的 `sourceUrl` 是实际访问的线上地址（含 Flightly hash route、Deal anchors 等）；`sourceVersion`：Flightly **`main@c003e76541`**（Vol. 02.1 重采；此前 Vol. 02 为 `main@a2364766ee`，V2.7 初版为 `main@7dcca4d89d`，V2.6 为 `main@ce16ea834d`）、Study Archive `main@c082860987`（父仓库）、XCPC `main@4179e388d7`、Deal Radar `gh-pages@23c19b10d6`。
- 截图中的数字随线上快照变化，记录于 `capturedAt`；主站 facts 已同步到本次截图对应的最新快照（Flightly **5 航线 / 364 条观测 / TYN→FOC 228 条，2026-12-24 19:31 CST**；Deal Radar 24h 提醒 5 / 在库可比较 866 / 品牌 335-275-256，21:16 CST）。
- Study 截图显示真实题库题目/解析；代码与 docs 不复制题库正文。Deal 截图展示真实 SMZDM 来源价，不构造历史趋势或跨品牌比价。XCPC 截图是 `partial` 快照的真实页面，**不表示其数据已清理完毕**。

## 3. 资源与清单管理

```
public/previews/
  flightly/{desktop,mobile,routes,analytics}.webp
  study-archive/{desktop,mobile,practice,exam,wrongbook}.webp
  xcpc-vp-tracker/{desktop,mobile,dashboard,archive,matrix}.webp
  deal-radar/{desktop,mobile,deals,brands,archive,rules}.webp
  capture-log.json
src/data/preview-manifest.json      ← machine-readable, generated
src/data/preview-manifest.ts        ← typed access + URL helper + labels
scripts/capture-previews.mjs        ← capture recipes + atomic update + log
```

每张 capture 在 `preview-manifest.json` 中记录：`id, projectId, role (cover-desktop | cover-mobile | detail), imagePath, sourceUrl, pageDescription{en,zh}, alt{en,zh}, viewport{width,height,dpr}, capturedAt, sourceVersion`。项目级还记录 `name, directory, capturedAt, sourceVersion`。组件只通过 `src/data/preview-manifest.ts` 的 `getProjectPreview` / `previewImageUrl` / `getDesktopCaptures` / `getMobileCover` / `getCaptureLabel` 读取，**不在 JSX 中硬编码截图路径**。

`public/previews/capture-log.json` 保留最近 20 次运行的 `runAt / requested / results`（每项目状态、时间、sourceVersion、每张图的字节数、错误信息、`retainedPrevious`）。当前记录包含首次调试失败与最终成功运行。

## 4. 截图采集自动化

```powershell
npm run capture:previews                              # 全部四个项目
npm run capture:previews -- --project=flighty
npm run capture:previews -- --project=study-archive
npm run capture:previews -- --project=xcpc-vp-tracker
npm run capture:previews -- --project=deal-radar
npm run capture:previews -- --project=flighty,xcpc-vp-tracker
npm run capture:previews -- --list                    # 只打印选中的项目
```

- 依赖：Node 22 + 本仓库 devDependency `playwright` + 系统 Google Chrome（`channel: 'chrome'`，与 E2E 相同）。不需要 Sharp / Python / ImageMagick：截图先由 Playwright 输出 PNG buffer，再在 Chromium canvas 中编码为 WebP（质量 0.87）。
- 每个 capture 使用独立 browser context（避免 localStorage/滚动状态互相污染）；`zh-CN`、`Asia/Shanghai`、`deviceScaleFactor: 1`；`isMobile/hasTouch` 仅用于 390×844 移动封面。
- 每个项目先全部截到系统临时目录并完成转换；**全部必需 shot 成功后才写入 `public/previews/<dir>/` 和 manifest**。任何一张失败 → 该项目标记 `failed`、不覆盖旧截图/manifest 条目、日志写 `retainedPrevious: true`、脚本退出码 1；其他成功项目照常更新。
- 截图前执行页面断言（真实内容是否渲染、滚动目标/模式/错题本等状态）；例如 Study `practice` 必须看到「回答错误 / 已在错题本」，`exam` 必须看到「提交后统一评分 / 提交试卷」，XCPC `matrix` 必须看到展开卡「题目地图 / 100% / 9/9」，Deal 各 section 必须见对应标题。防止截到加载动画/错误页/空壳。
- 动画在截取前会暂停（`animation-play-state: paused`）以保证静态画面清晰；滚动后等待字体/布局稳定。
- `--project` 在 Windows PowerShell 5 中通过 `npm_config_project` env fallback 支持（本机 npm 会吞掉 `--` 分隔符）；标准 `-- --project=...` 写法在 Bash/Git Bash 也有效。
- 外部站点只在 `capture:previews` 时访问；`npm run build`、`npm test`、页面运行时不会重新抓取。

### 采集失败/保留策略

1. 启动时读取现有 manifest；仅成功项目替换对应 entry。
2. 捕获/转换在临时目录进行；失败直接丢弃临时文件。
3. 失败时旧 `public/previews/<dir>/*.webp`、旧 manifest entry 与新日志失败项并存。
4. 页面若无 manifest entry，正式封面与详情画廊显示明确的 **Preview unavailable** 状态并保留真实 Demo / 源码链接——不会使用随机图或伪造界面。
5. 新项目接入：在 `PROJECTS` 中定义 URL/断言/描述/视口 → `npm run capture:previews` → `preview-manifest.json` 自动更新；组件自动按 `project.type` 选择真实截图或实验展板。

## 5. 封面与详情交互

### 5.1 Selected Works 正式封面（`RealProjectPreview`）

- 浏览器编辑器式 frame：`WAT—SONS / PROJECT P.01` + `REAL CAPTURE` 标签 + 真实 URL；不是截图内部重画，标签位于 frame 外。
- 桌面显示真实桌面截图；**≤640px 自动改用真实 390×844 移动截图**（不是横向压缩的桌面图）。
- Desktop 封面底部有截图切换按钮（Flightly 3 / Study 4 / XCPC 4 / Food 5 个桌面 capture）；切换改变真实图片、描述与 capture 编号；移动端不显示 switcher（只展示真实移动封面）。
- 悬停/聚焦真实截图显示 `VIEW PROJECT` 叠层与轻微缩放/位移；点击截图或标题打开案卷；真实 Demo、GitHub 源码入口仍在卡片文字区。
- 截图始终静态，不冒充实时产品；`data-preview-kind="real-capture"`。
- Food 的 `band` 版式在卡片上使用宽的顶部裁切（2.35:1 左右）以保持节奏；**案卷画廊始终展示完整 1440×1000 截图**。
- 卡片不渲染旧的 `Play/Pause`、`.art--…`、模拟数据控件；实验卡片仍保留 `.preview-toggle` 与 `LAB INTERACTIVE DEMO` 标签（`data-preview-kind="lab-interactive"`）。

### 5.2 详情画廊（`ProjectGallery`）

- 正式项目详情主视觉：`REAL PROJECT CAPTURE` 画廊，含主截图、截图切换缩略图（桌面 + 移动全部 capture）、说明、截取日期、视口、sourceVersion、来源页面链接、打开线上页面。
- 点击主截图打开全屏 **PreviewLightbox**；缩略图切换主图；选择移动端 capture 时，主图容器保留真实 390×844 比例（contain），不裁掉信息。
- 保留原详情：背景/问题/实际用途/构建与预览/How it is verified、真实 Demo、GitHub、状态、pager、ESC、Back/Forward、刷新恢复、焦点归还。
- 实验室详情仍用原交互展板（`.detail__art` + `ProjectArt`）；archive 详情仍是档案卡，无真实截图。
- 旧 `StudyPreview` / `FoodRadarPreview` / `FlightyPreview` / `XcpcPreview` 及其专属 copy/CSS 已移除；旧 `/demo` 路由的独立页内研究保留为 legacy（直接访问仍可用、在 demos 测试中覆盖），但产品封面/详情不链接。

### 5.3 Lightbox

- `role="dialog" aria-modal="true"`；打开时 `.detail` 变 `inert`，焦点移到关闭按钮；Tab 被限制在 lightbox 内。
- 键盘：`←` / `→` / `Home` / `End` 切换；`Esc` 只关闭 lightbox（详情保留，焦点回到 `[data-gallery-open]`）；关闭按钮、点击 backdrop 关闭。
- 触屏：在图片区横向 pointer swipe 切换；前后按钮 44×44；缩略图可点；footer 可滚动，无横向溢出。
- 每个 capture 显示真实 alt、pageDescription、captured 日期、viewport、sourceVersion、来源页面（真实 sourceUrl）。

## 6. 数据诚实与未变边界

- 截图反映真实页面在 capture 时刻的样子：Flightly 的最近采集包含失败状态、XCPC 是 provisional 快照、Study 的真实题库/错题本、Deal Radar 是静态快照报告；**没有为了让截图好看而修改线上项目或其数据**。
- 本次不修真实子项目自身缺陷：XCPC 数据清理、Study 的计时/sw 404/导入小问题、Deal 的无趋势/无门店、Flightly 采集不稳定、旧主页 partial——仍按 V2.5 QA 报告如实标注。
- 证据/截图可能过时需重跑：页面明显变化后执行 `npm run capture:previews -- --project=<id>`；`capturedAt` 与 `capture-log.json` 是判断时效的依据。
- 未采集的可选状态（不是遗漏的必需项）：Study 的导入弹窗/多选未提交状态、XCPC 搜索/筛选后结果与部分其他赛站、Deal 的搜索/重点套餐榜折叠、Flightly 的其他两条航线细节、各项目的暗色主题截图。需要时在 `scripts/capture-previews.mjs` 的 recipes 中新增 shot 并重跑。

## 7. 验证结果（2026-12-20 至 12-21）

- `npm run typecheck`：通过。
- `npm test`：**10 files / 67 tests passed**（新增 `preview-manifest.test.ts`：真实素材存在、WebP 文件头、viewport、sourceVersion、每项目 capture 数量、无旧模拟措辞）。
- `npm run build`：通过。
- E2E：**16 files / 147 tests passed（2 workers，20.6m，0 failed）** —— 含 4 个正式项目真实截图、20 张素材/清单、4 个画廊与 lightbox、键盘/触控/焦点/axe、移动真实封面、3 个实验交互展板不回归、Index/Palette/Locale/Legacy 全量回归。日志与产物见本地 `D:\Temp\pw-final-2`；新增 `real-captures.spec.ts`（16 tests），改写 `v25.spec.ts`（22）、`v2.spec.ts`（13）、`previews.spec.ts`（12）、`detail.spec.ts`（13）、`v25-qa.spec.ts`（2）。
- 外部链接：`checklist.spec.ts` 全量链接审计通过（17+ 真实外链、内部路由 200、无 search fallback）。
- 线上：部署后复核见下节 / 最终交付消息。

### 7.1 测试期间发现并修复

- `checklist.spec.ts` 的 hero 鼠标缓动测试在 full run 并发下会读到 blur 前最后一个残余 rAF 值（`-0.474` vs `-0.493`）；已让测试先等指针 easing 稳定再取基线，单测与 full run 均绿。这是测试时序问题，不是 hero 行为回归。
- `641–760px` 断点：非 compact 卡片（desktop capture + switcher）曾因 `max-width:760px` 的 overlay 隐藏规则看不到 hover 叠层；已将 overlay 隐藏对齐到 `max-width:640px`（与 JS compact 断点一致），桌面/平板 hover 正常，375/390 仍为真实移动截图 + 无 overlay。
- `.detail__live-note`、`notes` interface 段落等旧“interpretive preview / plate”文案已更新为真实截图 + 实验展板两套规则；Flightly facts 随最终截图快照更新为 **5 航线 / 155 观测 / TYN→FOC 97（22:01 CST）**。
- 拼写注意：canonical 项目 id / `?project=` / `data-project` = `flightly`（8 字母）；素材目录 / 仓库 / 旧 demo 路由 = `flighty`（7 字母，旧 `/demo/flighty` 重定向到 `/demo/flightly`）。

### 7.2 线上复核（commit `5e82166`，Actions run `50733236968` success）

- 线上资源：`index-CK_dyiXR.js` / `index-D22tHaxz.css`（`/wat-sons-lab/assets/`）。
- 首页：4 张正式封面 `data-preview-kind="real-capture"`，真实图片 `naturalWidth×naturalHeight = 1440×1000`，`REAL CAPTURE` 标签，无旧 `.art` / `.preview-toggle`；3 张实验卡仍为 `data-preview-kind="lab-interactive"` 且 `.art` + `.preview-toggle` 存在。
- 桌面：Flightly 切换到 analytics 成功（`/wat-sons-lab/previews/flighty/analytics.webp`）；详情画廊 4 缩略图、`data-detail-figure="real-capture"`、无 `[data-detail-study-link]`；facts 显示 **5 / 155 / 97**；lightbox 打开 → ArrowRight 到 `CAPTURE 02 / 04 · ROUTE STUDIO` → ESC 只关 lightbox、详情保留、焦点回到 `[data-gallery-open]`。
- 其余画廊：Study 5 / XCPC 5 / Deal 6 张缩略图；首图均为对应 `/previews/<dir>/desktop.webp` 且加载成功；无旧页内研究链接。
- 390px 移动：4 张正式封面均为 `is-compact`，加载 `/previews/<dir>/mobile.webp`（原图 390×844，实际显示 352×762），无页面横向溢出；打开 Study 练习截图 lightbox 正常（`截图 02 / 05 · 练习`）。
- **20 / 20** 个线上截图资源 HTTP 200 + `content-type: image/webp` + 非平凡字节；线上 HTML 引用新 JS/CSS。

## 8. 视觉证据（开发服务器 1440×1000 / 375×812，reduced motion）

- [01 · Selected Works 真实封面与桌面 capture 切换](./evidence/real-previews/01-home-selected-works.png)
- [02 · Flightly 案卷：真实截图主视觉 + 截图画廊](./evidence/real-previews/02-detail-flighty-gallery.png)
- [03 · XCPC-VP-Tracker 全屏 lightbox：展开 9/9 题目矩阵截图](./evidence/real-previews/03-detail-xcpc-lightbox.png)
- [04 · 实验室工作台：仍为可交互展板，标注 LAB INTERACTIVE DEMO](./evidence/real-previews/04-home-lab-bench.png)
- [05 · 375px 首页：正式卡片使用真实 390×844 移动截图](./evidence/real-previews/05-home-mobile-captures.png)
- [06 · 375px Study Archive lightbox：真实练习截图 + 缩略图/滑动](./evidence/real-previews/06-mobile-study-lightbox.png)
