# V2 交互与产品优化说明

> 日期：2026-12-19 · 版本：v3.0 / V2 refinement  
> 线上：https://wat-sons.github.io/wat-sons-lab/  
> 仓库：https://github.com/Wat-sons/wat-sons-lab  
> 工作目录：`D:\Claude Code project\projects\项目主站`

## 0. 结论

在 **不重做、保留原有设计系统**（暖灰纸/墨黑/信号橙、Archivo + Instrument Serif + JetBrains Mono、编辑式编号、自绘数据板、暗色主题）的前提下，把站点从「五个同样叫作研究的作品」升级为两个明确的登记类型：

- **Projects（真实项目，2 个）**：Flightly、XCPC-VP-Tracker。两者都有真实 GitHub 仓库、真实公网 Demo、真实技术栈；详情页同时保留一个明确标注为模拟的「页内研究」入口。
- **Lab Experiments（实验室实验，3 个）**：Attention Atlas、Ledgerline、Typefield。没有独立仓库与独立部署，不再在页面上宣称有；只提供本页内可操作的研究，源码链接指向本站仓库中真实存在的 demo 组件。

同时完成五个预览数据板从「观看」到「直接操作」的升级、详情页信息结构重排、GitHub 公开 API 信号（无 Token / 6 小时缓存 / 失败回退）、浏览器历史与旧链接兼容，以及完整双语、键盘、触屏、reduced-motion 与 axe 回归。

完整测试输出与验收命令见 [QA-REPORT.md](./QA-REPORT.md) 的 V3 / V2 段落。

## 1. 修改内容

### 1.1 数据与信息架构

- `src/data/projects.ts`：`ProjectKind = 'project' | 'lab'`；新增 `background` / `problem`（各两段）、`repoUrl`、`demoUrl?`、`github?`、`previewLabel`、`githubNote`；移除旧 `intro/githubUrl/githubLabel/githubQuery/whyItExists` 等会继续制造「GitHub 搜索」和「无真实仓库」误导的字段。
- 项目 slug 统一为真实拼写：**Flightly** → `flighty`（旧 `flighty` 继续可用，自动 301 式前端规范化）；其余 slug 不变。
- 详情、索引、命令面板、页脚、Demo 上下文条全部消费同一份数据；真实项目与实验室的类型、状态、元信息不会再出现互相矛盾的旧文案。
- `src/i18n/projectCopy.ts` 同步重写中文的 `background/problem/interaction/status/repo notes` 等；英文/中文共用同一 slug 与真实链接。

### 1.2 首页 Projects / Lab Experiments 分组

- Selected Works 分为两个登记组：
  - **Projects** — 02 个文件，标题「真实项目 / Real projects」，说明有 real build 与 repo。
  - **Lab Experiments** — 03 个文件，标题「Lab experiments / 实验室实验」，说明不宣称独立仓库。
- 每张卡片显示 `Project` / `Lab experiment` 类型标签、状态（`Live` / `Lab experiment`）与新的项目编号。
- 卡片保留原有 Hover / Focus / 触屏进入自动播放、`Play / Pause preview`、离屏停止与 reduced-motion 逻辑。

### 1.3 索引与命令面板

- Project Index 新增 `All files / Projects / Lab Experiments` 类型筛选（`?kind=all|project|lab`），与分类、搜索、计算计数联动；类型切换立即更新分类计数；清除筛选会一并清空 `kind/category/q`。
- 搜索 haystack 覆盖 `project / lab experiment / real project` 等类型词；空态区分项目/实验的中英文提示。
- 命令面板分组改为 `Register / Jump to / Source / Actions`（中文：`登记表 / 跳转 / 源码 / 操作`）；项目条目带 `Project · …` / `Lab experiment · …` 副标题。
- 原「GitHub search」来源命令改为：
  - 真实项目 → 打开真实仓库（`open-source` action，`repoUrl`）。
  - 实验室 → 打开本站仓库中的 demo 源文件。
- 语言动作、主题动作、搜索/过滤、17 条数量、键盘循环与焦点还原保持。

### 1.4 项目详情升级

- 保留右侧抽屉、全屏移动端、焦点陷阱、`Esc`/遮罩/关闭按钮、上/下一个项目、滚动锁定与背景 `inert`。
- 顶部新增类型标签；状态区分 `Live · Public build · GitHub Pages` 与 `Lab experiment · Self-initiated study`；登记核对日期与快照说明保持可见。
- 封面区：自绘解释性图版（现在可操作），图注拆成「图版身份」+「非真实应用截图」说明；不再让图版看起来像真实产品截图。
- 内容区重排为：**The brief → Background → The problem → The build & the in-page study**（中文：登记摘要 → 项目背景 → 解决的问题 → 真实项目与页内研究）。两段式背景、两段式问题，避免旧版「为什么做它」与页内研究混在一起。
- 右侧入口分三层：
  1. 真实项目：**Open real demo ↗**（外链，真实公网 Demo）+ **GitHub repository ↗**（真实仓库）+ **Try the in-page study →**（站内模拟研究）。
  2. 实验室：**Open in-page study →**（站内）+ **View source in this register ↗**（本站仓库的真实 `.tsx`）；明确写「No standalone repository is claimed」。
  3. 技术栈 chips、`GitHub signals` 面板、live note。
- **GitHub signals**：打开真实项目详情时异步读取 `https://api.github.com/repos/Wat-sons/<repo>`，展示 Stars / Forks / Language / Last push、来源徽标（`Live from GitHub` / `Cached from GitHub` / `Register snapshot` / 正在核对）与核对时间；请求不带 Token、不带凭据、6 秒超时、6 小时 localStorage 缓存；失败/超时/字段异常时静默回退到登记表快照并显示明确提示，不阻塞首屏，不把错误抛给页面。
- 抽屉内部新增 2px 阅读进度（rAF 节流，面板 `scroll` 驱动）；项目切换时编号与标题一起进入 `v2-detail-title-in` 过渡；`prefers-reduced-motion` 下关闭。
- 真实项目与实验室的静态外链均带 `target="_blank"` 与 `rel="noopener noreferrer"`。

### 1.5 五个可操作预览数据板

首页 Selected Works 与详情封面共用同一套预览组件，全部支持鼠标/键盘/触屏：

| 预览 | 现在能做什么 | 数据边界 |
|---|---|---|
| Flightly · Fare field | 点击三组 **机场节点** 切换模拟航线；在 SVG 曲线上移动/点击选日期；聚焦后 `← → ↑ ↓ Home End` 逐日读数；价格、最低点、日期读数同步 | `Simulation · demo data`；不是 Flightly 的真实采集记录 |
| XCPC-VP-Tracker · Practice matrix | 8×4 共 32 个占位格的 **可切换求解状态**；点击、方向键漫游、`Space/Enter` 切换、`Home/End`；已完成数 / 待完成数 / 进度条同步；Reset；`localStorage["wat-xcpc-preview-v1"]` 持久化 | `Placeholder tiles · local state`；与真实站点的 160 站 / 1,344 题无数据连接、不连接 OJ |
| Attention Atlas · Attention reader | 选择 6 个 token 作为 source；切换 Head 01/02/03；6×6 热图、3 条 strongest wires、active row、top target 与读数实时重算 | `Illustrative · demo data`；是解释性权重规则，不是训练模型的输出 |
| Ledgerline · Weekly ledger | 每个分类直接 `− / + ¥10` 调整；总计、预算剩余/超支与占比实时更新；Reset 回到示例周；触屏步进器 44px | `Demo data · local state`；不是银行连接 |
| Typefield · Type stage | 字号 / 字重 / 字距三个滑块实时改变字形；Still / Echo / Tilt 三种排版构图切换；Reset；构图与滑块状态同步到画面 | `Rule-based · no uploads`；纯规则排版，不上传字体或文本 |

> XCPC 预览的 32 个占位格是为了演示交互而存在的本地状态，**不是**真实站点的 160 个赛站/1,344 题；详情文案与徽标都明确说明这一点。

### 1.6 五个完整页内研究（`/demo/:slug`）

- 所有 Demo 页面顶部新增 `demo-context` 横幅：类型标签 + 说明 + 真实项目/源码外链；明确「本页是精简模拟研究」或「实验室实验」。
- Flightly 完整页新增 3 个 `fare-node` 机场节点按钮，与路线分段按钮双向联动；路线/窗口/日期/键盘/表格保持。
- Ledgerline 完整页新增「按分类调整金额」块（5 类 × `−/+ ¥10`），与原有增删改、预算、空账本、重置、localStorage 联动；总合计始终由条目重算。
- XCPC 完整页保留 10 道占位题、按状态筛选、完成计数、Reset、localStorage；继续明示 `10 placeholder problems — no judge connection`。
- Attention Atlas 完整页保留 3 句示例 × 3 Head、Causal mask、token 选择、权重与图；仍为解释性示例。
- Typefield 完整页保留 ≤10 字符、字号/字重/字距、Still/Echo/Tilt、Shuffle、Reset、Copy settings。
- 所有 Demo 页主徽标与数据边界使用新的 `demoDataNote`；不再出现「真实已上线数据」之类的误导。

### 1.7 历史、URL 与可访问性

- 打开项目从 `replace` 改为 **push** 历史：浏览器 Back 关闭案卷、Forward 重新打开；关闭抽屉仍用 replace，避免每次关闭都堆历史。分页切换项目同样 push，可逐步 Back。
- 旧链接兼容：`/?project=flighty` → `/?project=flighty`（保留 `category/q/kind`）；`/demo/flighty` → `/demo/flighty`（`Navigate replace`）。
- 新预览控件全部有可读名称、`aria-pressed` / `aria-valuenow` / `role="slider"` 等语义、清晰 `:focus-visible`；XCPC 占位格采用 roving tabindex 的原生按钮，避免 32 个 Tab stop；不依赖颜色单独传达状态。
- 触屏：新增的 chip、节点、重置、步进器、range 均为 ≥44px 点击区域；XCPC 占位格在粗指针下 44px 高。
- axe：中英文首页、暗色首页、移动端首页、命令面板、详情（真实项目与实验室）及五个 Demo + 404 全部 **0 violations**。
- reduced-motion：所有预览继续可操作，只是动画关闭；`Pause/Play` 按钮明确禁用。

### 1.8 其他

- 页脚 GitHub 链接从 `github.com/` 改为本站真实仓库 `https://github.com/Wat-sons/wat-sons-lab`。
- 语言切换、主题、命令面板、索引搜索的既有行为保持；新增文案全部补齐 English / 简体中文（`previewCopy.ts`、`copy.ts`、`projectCopy.ts`、`DemoChrome`、`SiteFooter`）。
- 新增 `src/styles/v2.css`，以最后加载的增量层方式覆盖新结构，不改旧文件的设计 token 与基础排印；移动端新控件适配在粗指针与 ≤640px 规则中。

## 2. 真实数据与外部链接

以下数据在 2026-12-19 通过 GitHub API 与真实 Chrome 核对（`/` 中显示的 live 数据来自运行时 API；失败时才显示登记快照）：

| 实体 | 类型 | 真实 Demo | GitHub / 源码 | 2026-12-19 公开快照 |
|---|---|---|---|---|
| Flightly | Project | https://wat-sons.github.io/flightly/ | https://github.com/Wat-sons/flightly | TypeScript · ★0 · forks 0 · pushed `2026-12-19T13:46:22Z` |
| XCPC-VP-Tracker | Project | https://wat-sons.github.io/XCPC-VP-Tracker/ | https://github.com/Wat-sons/XCPC-VP-Tracker | JavaScript · ★0 · forks 0 · pushed `2026-10-01T02:55:38Z` |
| Attention Atlas | Lab | 本站 `/demo/attention-atlas` | https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/AttentionDemo.tsx | 无独立仓库 / 无独立部署 |
| Ledgerline | Lab | 本站 `/demo/ledgerline` | https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/LedgerDemo.tsx | 无独立仓库 / 无独立部署 |
| Typefield | Lab | 本站 `/demo/typefield` | https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/TypefieldDemo.tsx | 无独立仓库 / 无独立部署 |
| 本站 | — | https://wat-sons.github.io/wat-sons-lab/ | https://github.com/Wat-sons/wat-sons-lab | 公开仓库 |

### 外链清单（8 个独立目的地）

| 用途 | URL | 核对 |
|---|---|---|
| Flightly 真实 Demo | https://wat-sons.github.io/flightly/ | 真实 Chrome 200，标题 `FLIGHTLY — AERIAL 航线图集` |
| XCPC 真实 Demo | https://wat-sons.github.io/XCPC-VP-Tracker/ | 真实 Chrome 200，标题 `XCPC VP 打卡台 · 已 VP 40/160` |
| Flightly 仓库 | https://github.com/Wat-sons/flightly | 真实 Chrome 200 |
| XCPC 仓库 | https://github.com/Wat-sons/XCPC-VP-Tracker | 真实 Chrome 200 |
| 本站仓库 | https://github.com/Wat-sons/wat-sons-lab | 真实 Chrome 200 |
| Attention 源码 | https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/AttentionDemo.tsx | 真实 Chrome 200 |
| Ledgerline 源码 | https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/LedgerDemo.tsx | 真实 Chrome 200 |
| Typefield 源码 | https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/TypefieldDemo.tsx | 真实 Chrome 200 |

可用 `node scripts/audit-external-links.mjs` 重新核对；2026-12-19 记录见 [docs/evidence/external-links-audit.txt](./evidence/external-links-audit.txt)。由于该网络到 GitHub 偶发丢连接，脚本会在真实 Chrome 中对单个目的地最多重试 3 次并记录最终状态。

> 真实项目的外部 Demo / 仓库是真实存在的第三方页面；本站只负责链接它们，不对其可用性、数据或后续变更作实时保证。GitHub API 公开、无 Token 时限额较低（未认证约 60 次/小时/IP）；命中限额或断网时会自动回退到上表快照。

## 3. 测试结果

| 检查 | 命令 | 结果 |
|---|---|---|
| TypeScript（应用 + 测试） | `npm run typecheck` | 通过 |
| 单元测试 | `npm test`（Vitest） | **9 files / 60 tests passed**（新增 GitHub 解析/缓存 3、账本步进 1；更新 i18n / urlState / filterProjects / palette） |
| 生产构建 | `npm run build` | 通过；**100 modules**，JS `489.37 kB` / gzip `153.68 kB`，CSS `176.04 kB` / gzip `32.53 kB`（首次 5.46s，最终复建 1.04s） |
| E2E 全量 | `npx playwright test --reporter=list` | **89 passed**（原 73 + V2 新增 16：寄存器/类型筛选 2、五个可操作板 5、GitHub 成功/缓存/非阻塞 1 + 失败回退 2、reduced-motion 1、触屏 1；detail 扩充 3、ledger 完整页步进 1、演示补充等；详见下方文件分布） |
| axe 可访问性 | Playwright + `@axe-core/playwright` | 16 个页面/状态，**0 violations**（英文首页浅/暗、面板、真实项目详情；五个 Demo + 404；移动端首页浅/暗 + XCPC；中文首页/面板/实验室详情） |
| 外部链接 | `node scripts/audit-external-links.mjs` | **8/8 返回 200**（真实 Chrome；`docs/evidence/external-links-audit.txt`） |
| 线上部署 | push `main` → Actions `Deploy to GitHub Pages` | 提交 `35a9793`；运行 `50496947395`：build success / deploy success；线上 Chrome 核验通过 |

验证摘要：`docs/evidence/v3-verification-summary.txt`（已提交）；原始日志 `_e2e-v2-full.log` / `_build-v2.log` / `_a11y-v2.log` 为本地运行产物（`.gitignore` 忽略 `*.log`）。

### E2E 覆盖要点

- `v2.spec.ts`：登记分组与真实状态、类型筛选 × 分类 × 搜索 × 刷新、五个预览板逐项交互、GitHub API 成功/缓存/无 Authorization/不阻塞首屏、HTTP 500 与字段异常回退、reduced-motion 可操作、390px 触屏可操作。
- `detail.spec.ts`：真实项目/实验室两套详情结构、真实/站内外链、旧链接 canonicalise、Back/Forward/Focus、分页器、抽屉阅读进度与编号/标题同步动画、焦点陷阱与滚动锁。
- `previews.spec.ts`：原播放/暂停/离屏/动画/reduced-motion 回归；数据标签与 alt 更新。
- `demos.spec.ts`：五个完整 Demo 回归 + Flightly 机场节点 + Ledgerline 分类步进/持久化。
- `a11y.spec.ts` / `locale.spec.ts`：中英文 axe、移动端 axe、中文新结构/新外链、语言切换。
- `checklist.spec.ts`：所有站内链、锚点、真实外链集合（不再有 GitHub 搜索兜底）。
- `mobile.spec.ts`：390px 无横向溢出、全部新控件 ≥44px 触控目标、五个 Demo 触屏。
- `home / index / palette / extra / theme`：原有首页、索引、命令面板、主题与动画中断回归；按新分组/真实来源更新。

## 4. 部署注意事项

1. **构建 base**：GitHub Pages 在 `/wat-sons-lab/` 子路径；工作流构建时注入 `VITE_BASE_PATH=/wat-sons-lab/`。本地 `npm run build` 使用默认 `/`，用于本地 `preview`；不要拿本地 `dist/` 直接污染 Pages。`App.tsx` 的 Router basename 与 `src/lib/urlState.ts` 的链接都由 `BASE_URL` 驱动。
2. **深链回退**：工作流继续 `cp dist/index.html dist/404.html` 并生成 `.nojekyll`；`/demo/<slug>` 直接刷新会先收到 HTTP 404 再由 SPA 正确渲染（`/?project=` 为 200）。旧 `/demo/flighty` 在 SPA 启动后由 React Router `Navigate replace` 到 `/demo/flighty`，并保留查询。
3. **GitHub API**：纯浏览器 GET，无 Token、无 Secret、无构建时数据；接口 `https://api.github.com/repos/Wat-sons/flightly` 与 `.../XCPC-VP-Tracker`。缓存键 `wat-github-cache-v1`，只接受 `stargazers_count / forks_count / language / pushed_at`，TTL 6h，7 天后清理过期项；请求 6s 超时；失败显示登记快照。若需要更高 API 限额，可后续加服务端代理/条件请求，但当前设计刻意不把 Token 暴露到前端。
4. **登记快照**：`src/data/projects.ts` 中的 `github` 对象是 2026-12-19 核对快照；如仓库 Star/推送时间变化，打开详情会优先显示 live API 数据，失败时才回退该快照。需要更新快照时请重新核对并同步 `docs/V2-REFINEMENT.md` 与测试 fixture（测试用的是独立 fixture，不依赖线上真实值）。
5. **旧链接**：`?project=flighty` 与 `/demo/flighty` 均继续工作，并会在前端规范化到新拼写。外部已分享的旧链接无需改。
6. **部署验证**：推送 `main` 后等待 GitHub Actions `deploy.yml` 的 build/deploy 成功；线上复测：首页类型分组、`?kind=project`、真实外链（不拦截）、`/demo/flighty` 刷新、`/?project=flighty`、中文、390px 移动端与 `404` 回退。
7. **无需改动**：GitHub Pages 的 Source 仍为 `GitHub Actions`；无需添加 Secret；不需要后端；不新增依赖（GitHub API 使用原生 `fetch`）。
8. **缓存提示**：访问过旧版的浏览器可能仍持有旧 `localStorage` 键；现有 `wat-xcpc-preview-v1`、`wat-github-cache-v1`、`wat-ledger-demo-v1` 均为新增键，不会覆盖现有 `wat-theme` / `wat-locale`；如手动测试时看到旧数据，可清站点数据。
9. **本次实际部署与线上验证（2026-12-19）**：提交 `35a9793` 已推送到 `main`；Actions 运行 `50496947395`（build + deploy）均 success。真实 Chrome 线上确认：Projects / Lab Experiments 分组、`?kind=project` → 2 个真实项目、Flightly 详情新结构与三个真实入口、Ledgerline 实验室详情无 GitHub 面板、旧 `?project=flighty` 规范化且保留筛选、`/demo/flighty` 重定向到 `/demo/flightly`、中文 390px 无溢出、404 正常；0 pageerror / 0 requestfailed。线上未认证 GitHub API 在本网络被限流/较慢，约 2.9s 后按设计回退 `Register snapshot` 并显示提示；live/cached 成功路径由确定性 fixture 测试覆盖。证据见 `docs/evidence/live-v2-*.png` 与 [DEPLOYMENT.md](./DEPLOYMENT.md) 第 7 节。
10. **Pages 尾斜杠已知边界**：站内筛选/旧链接 canonicalise 后，地址栏可能短暂为 `/wat-sons-lab?...`（无尾斜杠）；刷新会 301 回带斜杠并保留查询，不影响功能。`/demo/:slug` 刷新仍走 404 回退。

## 5. 已知边界（如实说明）

- In-page preview 与完整 Demo 都是**解释性模拟**：Flightly 价格由确定性规则生成；XCPC 预览是 32 个占位格，完整页是 10 道占位题；Attention 权重是规则示例；Ledgerline 是样例周；Typefield 是规则排版。它们不连接真实采集数据、在线评测、模型或银行。
- 真实项目公开 Demo 属于外部仓库；本站不嵌入、不代理、不监控它们。其数据可能随真实项目更新而变。
- GitHub API 数据只在 detail 打开时异步读取；首页与首屏不等待任何 GitHub 请求。断网/限流会显示快照与提示，不会显示错误页。
- 旧 `docs/QA-REPORT.md` 的 v2.1 数字是历史基线；V3/V2 结果以本文件和 QA 报告新增段落为准。旧 `docs/screenshots/` 是 v2.1 基线截图；V2 证据截图见 `docs/evidence/v2-*.png` 与 `docs/screenshots/v2/`。
- 外部链接审计在受限网络下可能偶发连接失败；脚本通过真实 Chrome 重试并记录每次最终状态，不把真实外链替换为占位页来「保证通过」。
- `docs/screenshots/v2/10-detail-flightly.png` 采集时公共未认证 GitHub API 已限流，所以截图展示的是**失败回退的登记快照**（有明确提示）；live 与 cached 两条成功路径由 `v2.spec.ts` 的拦截 fixture 与手动浏览器验证覆盖。这不是把假数据当 live：页面徽标会按实际来源显示 `Live` / `Cached` / `Register snapshot`。
