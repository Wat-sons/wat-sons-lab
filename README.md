# WAT—SONS / LAB · Vol. 01

一个可探索、可操作的个人项目聚合主站。视觉方向为 **Swiss Editorial Design + Digital Brutalism + Experimental Interface**；交互不是页面完成后的装饰，而是内容如何被阅读、唤醒和验证的一部分。

**所有内容都是真实前端工程**：五个项目各有专属动态数据板与独立 Live Demo，命令面板、项目索引、主题、详情抽屉、URL 深链、焦点管理、触屏与 reduced-motion 全部可用。**English / 简体中文双语**：顶栏 `EN / 中` 一键切换，命令面板也可切换语言；选择持久化，中文浏览器首次访问自动进入中文。页面没有使用图片作为项目视觉，五套图形均为自绘 SVG/DOM。

> 当前目录状态：工程、交互规范、测试、QA 报告与截图均已完成。  
> 工作目录：`D:\Claude Code project\projects\项目主站`

## 在线访问

- **公开站点：https://wat-sons.github.io/wat-sons-lab/**
- **GitHub 仓库：https://github.com/Wat-sons/wat-sons-lab**
- 托管：GitHub Pages（`main` push 自动构建部署，工作流 `.github/workflows/deploy.yml`）
- 详细部署说明、子路径与深链行为：[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

## 先读交互规范

开发前完成的完整交付文档：

- [交互设计规范（交互地图 / 分区说明 / 状态表 / 动效规范 / 端差异 / 技术方案）](docs/INTERACTION-SPEC.md)
- [额外交互开发要求对照（v1.1：动画库策略、光标 Hook、全局快捷键、路由生命周期与中断状态）](docs/EXTRA-REQUIREMENTS.md)
- [交互专项测试报告（v1.2–v1.3：真实 Chrome 逐项 14 项清单、光标对齐等 4 个修复、GitHub 实测）](docs/INTERACTION-AUDIT.md)
- [双语版本说明（v2.0：语言规则、翻译范围、架构、字体与边界）](docs/I18N.md)
- [GitHub Pages 部署说明（v2.1：在线地址、工作流、子路径路由与上线实测）](docs/DEPLOYMENT.md)
- [实施计划与风险处理](docs/IMPLEMENTATION-PLAN.md)
- [QA 报告（真实测试输出与验收对照）](docs/QA-REPORT.md)
- [最终截图](docs/screenshots/)

## 启动

环境：Node.js 22+（开发使用 v22.23）、npm；端到端测试使用已安装的 Google Chrome。

```powershell
npm install
npm run dev
# http://127.0.0.1:4321
```

`dev` 固定使用 **4321** 端口（`strictPort`），避免与机器上其他本地站点冲突。

```powershell
npm run typecheck     # TypeScript 严格检查（应用 + 测试）
npm test              # Vitest：53 个纯逻辑测试
npm run build         # tsc + Vite 生产构建（输出 dist/）
npm run preview       # 预览生产构建（4321）
npm run test:e2e      # Playwright：73 个端到端/可访问性/移动端/双语/交互专项测试
```

线上由 GitHub Pages 托管在 `/wat-sons-lab/` 子路径；`main` 推送后自动部署。GitHub Pages 不支持服务端 rewrite，因此 `/demo/:slug` 直接刷新由 `404.html` 回退加载同一 SPA（HTTP 404 但页面正确渲染）；`/?project=slug` 为 HTTP 200。`public/_redirects` 与 `vercel.json` 仍保留，供 Netlify/Vercel 等支持 rewrite 的平台使用；详见 [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)。

## 能做什么

| 区域 | 真实交互 |
|---|---|
| Hero | `IDEAS INTO SYSTEMS.` 遮罩分段入场；鼠标驱动坐标网格与轨道几何（transform），滚动驱动退场；底部 `SIGNAL 01 → 02` 与 Selected Works 顶部的右侧信号线衔接；无加载等待、无粒子 |
| Selected Works | 五条项目行，每行一块会「醒」的数据板：Flighty 航线/票价、XCPC 题目矩阵/轨迹、Attention 权重路由、Ledgerline 分类账、Typefield 字形列阵；Hover / Focus / 触屏进入视口自动播放；统一 `Play / Pause preview` 按钮；离屏即停；reduced-motion 下禁用并保留完整静止构图 |
| Project Index | ALL / TOOLS / AI & RESEARCH / COMPETITIVE PROGRAMMING / EXPERIMENTS 筛选 + 实时搜索 + 计算计数 + 清除 + 空状态；条件写入 `?category=&q=`，刷新/分享恢复；`/` 聚焦搜索；卡片可打开案卷并保留筛选 |
| 项目详情 | 右侧抽屉（移动端全屏）；封面/预览、用途与完整介绍、技术栈、状态与登记更新时间及其来源、预览图注；**Open live demo →** 与 **GitHub search ↗** 两个独立真实入口；关闭按钮 / `Esc` / 遮罩 / `Back to index`；焦点陷阱与还原；上/下一个项目 |
| 命令面板 | 全局 `Ctrl+K` / `⌘K`；项目搜索、分类过滤、分组（Projects / Jump to / GitHub search / Actions）、↑↓/Home/End、Enter、Esc、Tab 循环、空状态、Reset；选择项目打开详情、跳转区域、打开 GitHub 搜索、切换主题；快捷键提示；打开时整页 `inert` |
| 语言（v2.0） | 顶栏 `EN / 中` 与命令面板语言动作即时切换 English ↔ 简体中文；中文浏览器首次访问自动中文；保存于 `localStorage["wat-locale"]`；切换不换 URL、不丢主题/焦点/滚动/已开案卷与命令面板状态；全站界面、项目文案、五个 Demo、aria 与文档标题均双语 |
| Field Notes | 三条可展开的工作札记；`aria-expanded` / `aria-controls`；一次只展开一条 |
| 主题 | Light 暖灰纸/墨黑/信号橙；Dark 深墨绿/浅字/鼠尾草绿；首访跟随系统；选择写入 localStorage；无闪白；颜色 240ms 过渡 |
| Live Demos | 五页真实可操作演示，状态与计算见下 |
| 404 | 未知路径与未知 Demo 均进入有品牌的 404 页面；命令面板与返回注册表仍可用 |

### 五个 Live Demo

- **Flighty — Fare field**（`/demo/flighty`）：三条路线 × 14/30/60 天窗口；SVG 票价曲线；指针移动或聚焦后 `← → Home End` 读每日 Demo 价格；最低观察价、中位区间、Demo 信号与可访问数据表同步计算。所有数字为确定性模拟，标注 `Preview · Demo data — no live fares`。
- **XCPC-VP-Tracker — Practice session**（`/demo/xcpc-vp-tracker`）：十道原创占位题；勾选/筛选；已解数、积分、进度条、下一题实时更新；localStorage 持久化；Reset 恢复初始四解样例。标注 `Demo set 01 · local only`。
- **Attention Atlas — Attention reader**（`/demo/attention-atlas`）：三个示例句子 × 三个 Head；选择源 token；6×6/7×7 热图、outgoing 权重条与 top target；Causal mask 掩去未来 token 并按行重归一化。权重为确定性示例规则生成，不是真实模型输出。
- **Ledgerline — Weekly ledger**（`/demo/ledgerline`）：六条样例账目；添加表单带前置校验/禁用/错误态；删除逐条；合计、分类柱图、Demo 预算与超支状态实时计算；localStorage；空账本与 Reset。标注 `Sample week · local demo · CNY`。
- **Typefield — Type stage**（`/demo/typefield`）：≤10 字符输入；字号/字重/字距滑块；Still / Echo / Tilt 构图；Shuffle composition；Reset；Copy settings；舞台为规则驱动的实时排版，无模型、无上传。

## 关键交互约定

- **一套动效语法**：`tokens.css` 定义 `--dur-instant/fast/base/slow/cinematic` 与四组 easing；JS 只消费 `lib/motion.ts` 中同一组数值。进入用 `--ease-out`，退出用 `--ease-in`。
- **只为真实状态付费**：预览动画只在 `data-running="true"` 时由 CSS 定义，关闭/离屏/暂停即没有动画；Hero 的指针与滚动监听仅在视口内存在；滚动与指针用 rAF 合并。
- **触屏不是降级**：粗指针下数据板进入视口自动播放，并提供 44px 的显式 Play/Pause；所有主要触控目标 ≥44px；悬停不承载任何必读信息。
- **键盘完整**：跳转链接、导航、筛选、搜索、详情焦点陷阱与还原、命令面板 combobox 语义与方向键/Enter、手风琴、Demo 表单/滑块/开关/token/矩阵行标签均可用键盘完成。
- **减少动效**：CSS + JS 双通道；视差、磁吸、预览播放、标题位移动画、抽屉滑入、光标缓动均关闭/退化；所有内容保持完整可用。
- **真实入口**：无 `href="#"`、无空事件、无假按钮。详情里 `GitHub search` 指向真实 `https://github.com/search?q=...&type=repositories`，新标签打开；LIVE DEMO 是站内真实路由。
- **语言不是整页重载**：`LocaleProvider` 是唯一语言状态源；切换只更新文案与 `html lang`，不重建 Router / Theme Provider；中文长文本不溢出，Typefield 的 10 字中文样本也不会被舞台裁切。

## 数据诚实声明（重要）

本项目是一个从零构建的作品集/原型工程，没有提供真实的项目仓库地址、外部产品 API、联系方式或社交账号。因此：

1. **项目内容**是 WAT—SONS / LAB 的 Lab Prototype 文案；状态 `Prototype` 与更新时间 `19 Dec 2026` 来自仓库内 [`src/data/projects.ts`](src/data/projects.ts) 的项目登记表（本地构建记录），详情中明确标注来源，不声称任何实时仓库/用户遥测。
2. **GitHub 入口**当前指向对应技术栈的真实 GitHub 仓库搜索页，标签与说明均写作 `GitHub search`；`githubNote` 明确说明没有 canonical repository。拥有真实仓库后，只需修改登记表中的 `githubUrl` / `githubLabel`，无需改组件。
3. **所有 Demo 数据均为本地示例**：Flighty 票价由 `lib/flighty.ts` 确定性生成；XCPC 为原创占位题并只保存在 localStorage；Attention 权重为确定性示例规则的 softmax 结果；Ledgerline 为样例周账本；Typefield 为纯规则排版。每页都有显著的 Demo 数据徽标，不提供支付、预订、OJ 连接或真实模型调用。
4. **不编造**邮箱、社交账号、地图坐标、真实比赛或用户数。

## 工程结构

```text
src/
  App.tsx / main.tsx            BrowserRouter、Providers、inert 页面壳、全局面板/光标挂载
  data/                         projects（唯一事实来源）、categories、sections
  lib/                          urlState、filterProjects、palette、flighty、attention、xcpc、ledger、theme、scroll、platform
  hooks/                        useCustomCursor（统一光标）、useGlobalShortcuts（Ctrl/⌘+K）、useRouteLifecycle（跨页滚动/焦点）、usePageActivity（失焦/切标签暂停）、useHeroMotion、useFocusTrap、useInView、useActiveSection、useScrollLock、usePersistentState、useReducedMotion
  i18n/                         locale.tsx（LocaleProvider / useLocale / useLocalized）、copy.ts（UI 双语文案）、projectCopy.ts（五个项目中文文案与本地化 getter）
  context/SiteContext.tsx       面板状态、触发元素记录/焦点还原；调用 useGlobalShortcuts
  components/                   Hero、ProjectCard、五套 previews、ProjectIndex、FieldNotes、SiteFooter、CommandPalette、ProjectDetailLayer、Cursor、Magnetic、LanguageToggle…
  routes/                       HomePage、DemoPage、NotFoundPage、demos/*（五个可操作 Demo）
  styles/                       tokens、base、chrome、hero、home、previews、overlays、demos、i18n（CJK 回退与中文排版）
tests/unit/                     53 个 Vitest 纯函数测试（含 i18n.test.ts）
tests/e2e/                      73 个 Playwright 测试（含 locale.spec.ts、axe、移动端、reduced-motion、中断状态、路由生命周期与交互专项清单）
scripts/capture-screenshots.mjs 最终截图采集脚本
docs/                           INTERACTION-SPEC、IMPLEMENTATION-PLAN、QA-REPORT、I18N、screenshots（英文 + zh/ 中文）
```

## 设计系统速查

| Token | Light | Dark |
|---|---|---|
| Paper | `#eeebe3` 暖灰纸 | `#111411` 深墨绿 |
| Raised | `#f7f4ec` | `#181c18` |
| Ink | `#12120f` | `#edf0e8` |
| Accent / signal | `#ef5327` 信号橙 | `#b7d2ab` 鼠尾草绿 |
| Footer | `#14130f` 墨黑底 | `#090c09` |
| Display | Archivo Variable（wght 100–900 / wdth 62–125，自托管） | 同左 |
| Editorial italic / Mono | Instrument Serif Italic / JetBrains Mono Variable | 同左 |

断点：`≤1000px` 项目行改为纵向编辑布局；`≤899px` 移动导航成为第二行；`≤760px` 详情全屏、Demo 堆叠、筛选横向滑动；粗指针能力由 `(hover: none), (pointer: coarse)` 判断，不依赖宽度推断。

## 验收与证据

- 单元测试：**8 个文件 / 53 个测试通过**
- 端到端：**73 个测试通过**（英文全量回归 + `locale.spec.ts` 7 项中文专项：首次语言、持久化、搜索/筛选、案卷内切换、面板、404/五个 Demo、移动端、中文 axe；以及原有首页/索引/详情/主题/预览/光标/触屏/reduced-motion/动画中断/路由生命周期/链接审计）
- Axe：英文 13 个页面状态 + 中文首页/命令面板/案卷 3 个状态，**共 16 个状态全部 0 violations**
- 构建：`tsc --noEmit` 通过，Vite 产物见 `dist/`；详细数字、截图说明与需求逐项对照见 [QA 报告](docs/QA-REPORT.md)

最终截图（由 [`scripts/capture-screenshots.mjs`](scripts/capture-screenshots.mjs) 真实采集）：

- 首页桌面：[浅色 Hero](docs/screenshots/01-home-hero-desktop.png)、[整页](docs/screenshots/02-home-fullpage.png)、[作品悬停](docs/screenshots/03-selected-works-hover.png)、[索引](docs/screenshots/04-project-index.png)、[札记](docs/screenshots/05-field-notes.png)、[页脚](docs/screenshots/06-colophon.png)
- 叠层：[命令面板](docs/screenshots/07-command-palette.png)、[Flighty 案卷](docs/screenshots/08-case-file-flighty.png)
- Demo：[Flighty](docs/screenshots/09-demo-flighty.png)、[XCPC](docs/screenshots/09-demo-xcpc-vp-tracker.png)、[Attention](docs/screenshots/09-demo-attention-atlas.png)、[Ledgerline](docs/screenshots/09-demo-ledgerline.png)、[Typefield](docs/screenshots/09-demo-typefield.png)
- 深色：[Hero](docs/screenshots/10-home-hero-dark.png)、[作品](docs/screenshots/11-selected-works-dark.png)、[索引](docs/screenshots/12-project-index-dark.png)
- 移动端：[Hero](docs/screenshots/13-home-hero-mobile.png)、[作品](docs/screenshots/14-selected-works-mobile.png)、[命令面板](docs/screenshots/15-command-palette-mobile.png)、[案卷](docs/screenshots/16-case-file-mobile.png)
- [404](docs/screenshots/17-not-found.png)

中文版截图（`docs/screenshots/zh/`，由同一脚本按 `locale: 'zh-CN'` 采集）：

- 桌面：[首页 Hero](docs/screenshots/zh/01-home-hero-desktop.png)、[整页](docs/screenshots/zh/02-home-fullpage.png)、[作品悬停](docs/screenshots/zh/03-selected-works-hover.png)、[项目索引](docs/screenshots/zh/04-project-index.png)、[工作手记](docs/screenshots/zh/05-field-notes.png)、[版本题记](docs/screenshots/zh/06-colophon.png)、[命令面板](docs/screenshots/zh/07-command-palette.png)、[Flighty 案卷](docs/screenshots/zh/08-case-file-flighty.png)
- Demo：[Flighty](docs/screenshots/zh/09-demo-flighty.png)、[XCPC](docs/screenshots/zh/09-demo-xcpc-vp-tracker.png)、[Attention](docs/screenshots/zh/09-demo-attention-atlas.png)、[Ledgerline](docs/screenshots/zh/09-demo-ledgerline.png)、[Typefield](docs/screenshots/zh/09-demo-typefield.png)
- 移动端：[Hero](docs/screenshots/zh/10-home-hero-mobile.png)、[命令面板](docs/screenshots/zh/11-command-palette-mobile.png)、[案卷](docs/screenshots/zh/12-case-file-mobile.png)；[404](docs/screenshots/zh/13-not-found.png)

## 已知边界

- 本站是纯前端单页应用（BrowserRouter）；没有后端、账号、数据库或分析脚本。Demo 持久化仅 localStorage，清除站点数据即回到初始样例。
- 未提供真实仓库/联系方式，因此没有虚构 repo、邮箱、社交账号；相关占位策略见上文数据声明。
- 端到端测试使用系统 Chrome（`channel: 'chrome'`）；在未安装 Chrome 的 CI 上可执行 `npx playwright install chrome` 或把 `playwright.config.ts` 的 channel 改为 Playwright 自带 Chromium。
- 关闭详情抽屉的真实总耗时约 0.5–0.7s（包含 260ms 退场动画与 React Router 导航调度）；关闭那一刻焦点与滚动锁定已经恢复，不是等待解锁。
- 语言只支持 English 与简体中文，且不写入 URL：分享链接按对方浏览器语言/保存偏好显示；中文字体使用系统回退（不额外打包/下载字体）；图形内部装饰字保留英文样本。详见 [docs/I18N.md](docs/I18N.md)。
