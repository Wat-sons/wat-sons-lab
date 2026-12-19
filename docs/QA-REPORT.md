# WAT—SONS / LAB · QA 验收报告

> 日期：2026-12-19 · 版本：v3.0 / V2 refinement（Projects / Lab Experiments · 可操作预览板 · 详情升级 · GitHub signals）  
> 工作目录：`D:\Claude Code project\projects\项目主站`  
> 对应规范：[INTERACTION-SPEC.md](./INTERACTION-SPEC.md)  
> 截图目录：[docs/screenshots](./screenshots/)

> 本文件保留 v1.1–v2.1 的历史验收记录；**当前版本结果请看本节与 [V2-REFINEMENT.md](./V2-REFINEMENT.md)**，第 2 节及其后的 53 单测 / 73 E2E 是 v2.1 历史基线。

## 1. 验收结论

**通过。** 交互规范、正式前端工程、五个可操作 Live Demo、命令面板、项目索引、详情抽屉、主题、响应式、键盘/触屏/reduced-motion 与真实链接均已落地；v2.0 增加 **English / 简体中文双语版本**（顶栏与命令面板切换、浏览器语言默认、持久化）。通过类型检查、单元测试、生产构建、**73 项端到端测试**与 axe 可访问性扫描（英文 13 个状态 + 中文 3 个状态，**0 violations**）。

本次验收发现并修复了一个真实缺陷：搜索框最初将受控值直接绑定 React Router 的 URL transition，连续快速键入时会丢失字符（如 `flight` → `fligt`）。修复方案为「HomePage 本地筛选状态即时响应、URL 镜像持久化、仅在挂载与 popstate 时从 URL 回填」；随后做了 12 轮快速键入压力回归（0 失败）并重跑全量 52 项 E2E。

**v1.1 增补（额外交互开发要求 1–10）**：自定义光标抽为统一 `useCustomCursor` Hook（粗指针/触摸自动关闭，初始隐藏至首次移动）；全局 `Ctrl/⌘+K` 抽为 `useGlobalShortcuts` Hook 并补齐输入冲突、IME、按键重复保护；新增 `useRouteLifecycle` 保证跨页滚动归零、焦点落到 `main`/案卷，主题跨路由保持；补齐面板/详情关闭中断重开、主题快速连点、命令面板跳转焦点等中断回归（`tests/e2e/extra.spec.ts` 9 项）。逐条对照见 [EXTRA-REQUIREMENTS.md](./EXTRA-REQUIREMENTS.md)。全量 E2E 从 52 增至 **61** 项。

**v1.2 增补（交互专项清单，真实 Chrome）**：按 14 项清单逐项操作，新增 `tests/e2e/checklist.spec.ts` 5 项，并修复 3 个可复现问题：① 光标外环因 CSS 独立 `scale` 与 JS 位移相乘，实际位置只有指针的 40%（中心偏差约 197px）→ 拆分 `.cursor__ring` 定位层与 `.cursor__ring-visual` 视觉层；② 自定义光标在禁用按钮上把 `cursor` 覆盖为 `none` 且仍显示链接态 → 禁用控件隐藏自定义光标并恢复原生 `not-allowed`；③ 窗口失焦/标签隐藏时背景数据板动画未显式暂停 → 新增 `usePageActivity` 共享状态，暂停预览、解绑 Hero 监听并保留滚动进度、隐藏光标。完整验证见 [INTERACTION-AUDIT.md](./INTERACTION-AUDIT.md)。全量 E2E 从 61 增至 **66** 项。

**v1.3 修正（用户截图反馈：红点与同心圆错位）**：复现确认——指针移到页脚「Open command menu」按钮的链接态目标 `(418.3,795.8)` 时，外环在目标点，红点却在 `(343.5,653.1)`，恰为目标的 82%。根因是 `.cursor[data-cursor-state='link'] .cursor__dot { scale: 0.82 }` 与圆点自身的 `translate3d` 叠加，独立 `scale` 把平移量也乘了 0.82（与 v1.2 外环问题同类，落在圆点上）。修复：改为**单一共享定位层** `.cursor__positioner`，JS 只移动它；圆环与圆点都是该原点下的绝对定位子元素，圆点用负 margin 居中、无位移 transform；移除 lerp，任何状态下两者几何中心都与指针重合。`checklist.spec.ts` 新增 link 态与 project 态中心断言，复现脚本显示移动后 0ms 两者均位于 `(418.3,795.8)`。详见 [INTERACTION-AUDIT.md](./INTERACTION-AUDIT.md) 第 2 节。

**v2.0 增补（中文版本 + 语言切换）**：新增 `LocaleProvider`（`localStorage["wat-locale"]` + 浏览器语言默认 + 首帧前内联脚本）、顶栏 `LanguageToggle`、命令面板 `toggle-locale` 动作；英文/中文两套 UI 文案、5 个项目完整中文文案、分类/分区、搜索关键词与 5 个 Demo（含动态日期、信号、题目、类别、校验、aria 与 live 播报）。中文搜索、中文命令面板、中文案卷内切换语言、中文移动端与 axe 均纳入自动化；英文 66 项全部回归。共新增 6 项单元测试与 7 项中文 E2E；E2E 66 → **73**，单元 47 → **53**。详见 [I18N.md](./I18N.md) 与下方 2.7。

**v2.1 增补（公开部署）**：仓库推送到 GitHub 公开仓库 `Wat-sons/wat-sons-lab`，启用 GitHub Pages（Actions workflow 构建），线上地址 **https://wat-sons.github.io/wat-sons-lab/**。为项目子路径增加 `VITE_BASE_PATH` 构建参数、`BrowserRouter basename`、品牌链接与 `.nojekyll`/`404.html` 深链回退；部署运行 `50480776967` 的 build/deploy 均成功。已在真实 Chrome 对线上首页、主题/语言持久化、命令面板、案卷、`/demo/flighty` 直链、`/?project=attention-atlas` 直链、站内 404、390×844 中文移动端逐项实测，无 pageerror / 无失败请求。详见 [DEPLOYMENT.md](./DEPLOYMENT.md) 与下方 2.8。

**v3.0 / V2 增补（交互与产品优化，2026-12-19）**：保留设计系统，把登记类型改为 **Projects（真实项目 2 个）** 与 **Lab Experiments（实验室实验 3 个）**；统一 Flightly 拼写（旧 `flighty` / `/demo/flighty` 自动规范化），真实项目接上真实 Demo、真实 GitHub 仓库与运行时 GitHub API 信号（无 Token、6h 缓存、失败回退快照、不阻塞首屏），实验室只保留站内研究与本站源码链接。首页按类型分组、索引新增 `?kind=` 筛选、命令面板改为 `Register / Jump to / Source / Actions`；五块预览板升级为可操作小 Demo（Flightly 机场节点/日期、XCPC 占位格/持久化、Attention token/head、Ledgerline 分类 ±¥10、Typefield 滑块与构图），详情页改为 Background / The problem / 真实入口三层 + 抽屉阅读进度 + 同步编号标题过渡，Back/Forward 可开关案卷。新增 `src/styles/v2.css` 增量层；新增 GitHub、Ledger 步进、V2 交互、缓存/回退、reduced-motion、触屏与外链审计测试。**结果：typecheck 通过；9 files / 60 unit tests passed；89 E2E passed；axe 16 状态 0 violations；Vite build 100 modules（JS gzip 153.68 kB / CSS gzip 32.53 kB）；真实 Chrome 外链 8/8 = 200；提交 `35a9793` 已部署（Actions run `50496947395` build/deploy success），线上 Chrome 复测通过。** 完整内容、外链清单与部署注意见 [V2-REFINEMENT.md](./V2-REFINEMENT.md)；命令与结果摘要见 `docs/evidence/v3-verification-summary.txt`（原始 `.log` 为本地产物）；外链记录见 `docs/evidence/external-links-audit.txt`。

### 环境

| 项目 | 版本 / 说明 |
|---|---|
| OS | Windows 11（PowerShell 7） |
| Node / npm | v22.23.2 / 10.9.2 |
| React / React Router | 19.3.1 / 7.18.8 |
| Vite / TypeScript | 8.4.4 / 5.9.3 |
| Vitest / Playwright | 5.1.2 / 1.66.1 |
| axe-core Playwright | 4.14.1 |
| 浏览器 | 系统 Google Chrome，Playwright `channel: 'chrome'`，headless |
| 语言 | English（`en`）/ 简体中文（`zh`）；英文基线 `locale: 'en-US'`，中文专项 `locale: 'zh-CN'` |
| 端口 | 开发/预览固定 `http://127.0.0.1:4321`（strictPort） |

## 2. 最终验证结果

| 检查 | 命令 | 结果 |
|---|---|---|
| 类型检查 | `npm run typecheck` | 通过，无错误 |
| 单元测试 | `npm test`（Vitest） | **8 files / 53 tests passed**，0.25s |
| 生产构建 | `npm run build`（tsc + vite build） | 通过，95 modules，0.21s |
| E2E 全量 | `npx playwright test --reporter=list` | **73 passed**，2.1m，0 failed / 0 skipped |
| Axe 可访问性 | 集成在 `tests/e2e/a11y.spec.ts` + `locale.spec.ts` | **4 test cases / 16 页面状态，0 violations**（英文 13 + 中文 3） |
| 布局/溢出审计 | 1440×1000、1024×768、768×1024、390×844、320×700；中英文均检查 | 无页面级横向溢出；无正文被裁切；中文 320px 顶栏不溢出；长中文 Typefield 样本不裁切 |
| 触控目标 | 390×844 触屏上下文，首页全部 + 五个 Demo 全部可见主交互控件 | ≥44px（首页 Work 导航、Demo 重置按钮/矩阵行/范围滑块等均已修复） |
| 快速键入回归 | 首页 `/` 聚焦 → 连续 `keyboard.type('flight')` × 12 轮 | 0 失败；URL 与输入值均为 `flight` |
| 首页 DOM | 1440×1000 加载后 | 1,023 个元素（< 1,500 目标） |

### 2.1 生产构建输出（节选）

```text
> wat-sons-lab@1.0.0 build
> tsc --noEmit && vite build

vite v8.4.4 building client environment for production...
✓ 95 modules transformed.
dist/index.html                                                     2.29 kB │ gzip:   0.98 kB
dist/assets/index-B06UCy14.css                                    157.35 kB │ gzip:  29.69 kB
dist/assets/index-BfImmc-h.js                                     450.27 kB │ gzip: 141.38 kB
…（13 个自托管字体子集文件：Archivo Variable、Instrument Serif Italic、JetBrains Mono Variable）
✓ built in 210ms
```

包体不含任何图片、分析脚本、动画库或 i18n 第三方库；项目图形全部是 SVG/DOM，中文不新增字体文件或网络请求（回退系统 CJK 字体）。v2.0 双语后 JS 约 141.4KB gzip、CSS 约 29.7KB gzip；index.html 约 1.0KB gzip（含主题/语言首帧内联脚本）。

### 2.2 单元测试输出（节选）

```text
 ✓ tests/unit/attention.test.ts (7 tests)
 ✓ tests/unit/ledger.test.ts (6 tests)
 ✓ tests/unit/flighty.test.ts (7 tests)
 ✓ tests/unit/filterProjects.test.ts (7 tests)
 ✓ tests/unit/xcpc.test.ts (5 tests)
 ✓ tests/unit/palette.test.ts (8 tests)
 ✓ tests/unit/urlState.test.ts (7 tests)
 ✓ tests/unit/i18n.test.ts (6 tests)

 Test Files  8 passed (8)
      Tests  53 passed (53)
```

### 2.3 端到端测试（最终 73 项，全部通过）

```text
Running 73 tests using 2 workers
…
  ok 68 tests\e2e\previews.spec.ts:83:3 › touch interaction › plates auto-play in view and can be paused and resumed by touch (3.3s)
  ok 70 tests\e2e\previews.spec.ts:107:3 › custom cursor and magnetic pull › cursor differentiates default, link, project and text fields; no custom cursor on touch (2.3s)
  ok 71 tests\e2e\previews.spec.ts:132:3 › custom cursor and magnetic pull › magnetic CTA displacement is capped at 4px and resets on leave (2.1s)
  ok 72 tests\e2e\previews.spec.ts:151:3 › custom cursor and magnetic pull › touch contexts do not render the custom cursor (2.4s)
  ok 73 tests\e2e\previews.spec.ts:165:3 › reduced motion › hero, reveals, previews and cursor respect prefers-reduced-motion while content stays complete (3.4s)

  73 passed (2.1m)
```

| 文件 | 测试数 | 覆盖摘要 |
|---|---:|---|
| `tests/e2e/home.spec.ts` | 7 | 首屏无 loader、Hero 鼠标视差、原生滚动/进度/退场、当前区域导航、Field Notes 手风琴、页脚/真实链接、Skip link |
| `tests/e2e/index.spec.ts` | 5 | 分类计数/筛选、搜索/清除/空状态、URL 刷新恢复、从筛选结果打开案卷并保留筛选、`/` 聚焦搜索（含快速键入回归） |
| `tests/e2e/detail.spec.ts` | 7 | 元数据来源/预览/技术栈/双入口、ESC/关闭按钮/背景点击/焦点还原、焦点陷阱与 inert、直链/非法 slug/回落、上一个/下一个项目、Demo 往返、解锁滚动 |
| `tests/e2e/palette.spec.ts` | 10 | Ctrl+K 打开/ESC/背景关闭/焦点还原、分类与搜索、↑↓/Home/End/Enter、项目打开、跳转区域、GitHub 新标签、主题动作、空状态/Reset、Tab 陷阱、Demo 页全局可用、Command(meta)+K |
| `tests/e2e/previews.spec.ts` | 8 | 五个项目各自专属动画与离开停止、Focus/按钮固定/离屏停止、Demo 数据标签与 alt、触屏自动播放/暂停/继续、光标三态/按压/输入框、磁吸≤4px 与复位、触屏无光标、reduced-motion |
| `tests/e2e/theme.spec.ts` | 2 | 明暗切换/ARIA/颜色/持久化/刷新保持、首次访问跟随系统且已保存选择优先 |
| `tests/e2e/demos.spec.ts` | 7 | Flighty 路线/窗口/键盘/指针/数据表；XCPC 勾选/筛选/持久化/重置；Attention token/head/causal/权重；Ledgerline 校验/增删/持久化/超预算/空账本/重置；Typefield 文本/滑块/构图/Shuffle/复制/重置；404 与命令面板恢复 |
| `tests/e2e/mobile.spec.ts` | 3 | 390×844 触屏：导航、筛选横滑、搜索、背景点击关闭面板、全屏案卷、主题；无横向溢出与 ≥44px 触控目标；五个 Demo 适配与触屏操作 |
| `tests/e2e/a11y.spec.ts` | 3 | 英文 13 个页面状态 axe 扫描（详见下节） |
| `tests/e2e/extra.spec.ts` | 9 | 全局快捷键不与输入冲突（搜索框/面板输入/IME/重复键）、路由切换滚动+焦点+主题保持、从 Demo 回案卷焦点、面板跳转焦点、面板/详情关闭中断重开、主题快速连点 |
| `tests/e2e/checklist.spec.ts` | 5 | 交互专项（真实 Chrome）：光标轨迹/中心误差/按压/失焦、控件 hover/active/focus/disabled 反馈、滚动单调无跳动、失焦/切标签暂停恢复、内部链接/锚点/GitHub 外链审计 |
| `tests/e2e/locale.spec.ts` | 7 | 双语专项（zh-CN 浏览器）：默认中文与语言切换/持久化/焦点/主题/滚动；中文搜索筛选与案卷内切语言；中文命令面板搜索+主题+语言动作；中文 404 与五个 Demo 真操作；保存偏好覆盖英文浏览器；中文移动端触摸/无溢出/长中文 Typefield 样本；中文首页/面板/案卷 axe |

### 2.4 Axe 扫描范围与结果

`AxeBuilder.withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice'])`

| 扫描状态 | 结果 |
|---|---|
| 首页浅色 / 首页深色（桌面） | 0 violations |
| 命令面板打开 | 0 violations |
| 项目详情抽屉打开 | 0 violations |
| Flighty / XCPC / Attention / Ledgerline / Typefield / 404 | 各 0 violations |
| 移动端首页浅色 / 移动端首页深色 / 移动端 XCPC Demo | 各 0 violations |
| 中文首页 / 中文命令面板 / 中文 Attention Atlas 案卷（v2.0） | 各 0 violations |

验收过程中修复的真实可访问性问题（保留记录）：

- `label-content-name-mismatch`：主题按钮、命令入口、索引卡片锚点、预览按钮的可见文本未包含在可访问名称内 → 调整 `aria-label`/改用可见文本 + `.sr-only` 补充。
- 对比度：Flighty 页面路线副标题、XCPC 计数、Attention 序号小字在浅色背景下低于 4.5:1 → 提升透明度/改用墨水色。
- 标题层级：Attention Demo 中 `Outgoing weights` 由 `h3` 调整为 `h2`，修正 h1 → h3 跳级。
- v2.0 中文版新增检查：语言按钮最初 `aria-label` 不包含可见文字 `EN / 中`（`label-content-name-mismatch`）→ 改为可见文字 + `.sr-only` 动作说明；语言按钮非激活项透明度导致对比度不足 → 改用不透明墨色/弱墨色；新增语言命令后命令面板的计数/序号/尾部标签被 axe 标出低对比 → 改用满足 4.5:1 的墨色层级（英文同样受益）。

### 2.5 额外交互开发要求对照（v1.1）

完整说明见 [EXTRA-REQUIREMENTS.md](./EXTRA-REQUIREMENTS.md)。要点：

| # | 要求 | 实现与验证 |
|---:|---|---|
| 1 | 动画库克制使用 | 未引入 Framer Motion / Motion / GSAP；统一 CSS token + 少量 rAF，零动画库依赖。若未来需要布局动画仅评估 Motion，复杂时间轴才评估 GSAP；不并行堆叠 |
| 2 | 自定义鼠标统一 Hook、移动端关闭 | `src/hooks/useCustomCursor.ts` 统一管理检测/状态/rAF/按压/清理；`Cursor.tsx` 仅渲染；仅在 fine pointer 且非 coarse 时启用；初始 `hidden` 直到首次移动；触屏不渲染且不隐藏原生光标；`previews.spec.ts` 验证三态、输入框、触屏与初始隐藏 |
| 3 | Palette 独立组件 + 全局快捷键、避免输入冲突 | `CommandPalette.tsx` 独立；`useGlobalShortcuts.ts` 只管理 Ctrl/⌘+K（preventDefault、IME、repeat、defaultPrevented、alt/shift 排除）；`/`、面板箭头/Enter、Esc/Tab 归所属组件；`extra.spec.ts` 3 项冲突回归 + `palette.spec.ts` 10 项 |
| 4 | 筛选/主题/详情使用真实状态 | 筛选为本地即时状态 + URL 镜像 + popstate 回填；主题为 ThemeProvider + localStorage + 系统偏好；详情由 URL `project` + presence 状态 + returnFocus 驱动；Demo 业务状态真实计算/持久化。详见 `EXTRA-REQUIREMENTS.md` 第 4 节与各 spec |
| 5 | 滚动动画用 IO/轻量机制 | `useInView`、`useActiveSection` 用 IntersectionObserver；Hero 只在相交时挂监听；全局仅一个 passive scroll + rAF 的 `ScrollProgress`；无滚轮劫持/滚动库；`home.spec.ts` 原生 wheel 断言 |
| 6 | 动画的进入、退出、中断状态 | 在 `EXTRA-REQUIREMENTS.md` 给出 Hero、预览、抽屉、面板、主题、手风琴、索引、路由的生命周期矩阵；`extra.spec.ts` 实测面板关闭中重开、详情关闭中切换项目、主题快速连点均稳定归一 |
| 7 | 页面切换滚动/焦点/主题不异常 | `useRouteLifecycle.ts`：无 hash 跨页滚动归零 + 焦点移到 `main`；带 hash 不抢滚动；已有模态框接管焦点时不抢；同页命令跳转聚焦目标 section；主题 Provider 在 Router 外层保持；`extra.spec.ts` 3 项 |
| 8 | 无死按钮/假搜索/假筛选/装饰控件 | `home.spec.ts` 全链接审计（无空 href、无 `href="#"`、新标签 rel）；所有按钮均有真实动作并由 `detail/palette/demos/index/extra` spec 验证状态变化；空状态 Enter no-op、Reset 真实复位；Disabled 均为原生 disabled 与逻辑同步 |
| 9 | 触屏/键盘/鼠标完整体验 | 见 `EXTRA-REQUIREMENTS.md` 第 9 节矩阵；`mobile.spec.ts`、`previews.spec.ts`、`palette.spec.ts`、`detail.spec.ts`、`demos.spec.ts` 与 axe 移动端扫描覆盖 |
| 10 | 非关键动画可关闭/减少 | 系统 `prefers-reduced-motion` 同时驱动 CSS 与 JS（测试覆盖视差/标题/预览/光标/按钮 disabled）；预览另有逐块 Play/Pause、离屏自动停；面板/详情功能不受减少动效影响 |

### 2.6 交互专项清单（v1.2 + v1.3，真实 Chrome）

完整记录见 [INTERACTION-AUDIT.md](./INTERACTION-AUDIT.md)。14 项全部通过（修复后），新增 `tests/e2e/checklist.spec.ts` 5 项覆盖光标几何、控件状态、滚动稳定性、失焦/切标签暂停、全站链接。本轮实际修复：

1. **光标外环位置错误**：CSS 独立 `scale` 与 JS 位移叠加导致外环位移被乘以 0.4（中心偏差约 197px）；拆出 `.cursor__ring-visual` 视觉层后，内点与外环中心和指针误差分别 <2px / <3px。
2. **禁用控件光标反馈错误**：自定义光标将 `cursor` 覆盖为 `none` 且状态仍为链接；现在禁用控件触发自定义光标隐藏并使用原生 `not-allowed`。
3. **失焦/切标签未暂停背景动画**：新增 `usePageActivity`；窗口 blur 或标签 hidden 时预览停止（`data-running=false` / `animationName=none`）、Hero 监听解绑并保留进度、光标隐藏；focus/visible 后恢复。
4. **红点与同心圆错位（用户反馈）**：链接态圆点 `scale:0.82` 把自身平移缩放为 82%，导致红点偏离外环/指针（实测偏差约 100px）；改为单一共享 `.cursor__positioner` + 同原点子元素，移除 lerp，任何状态与移动瞬间都同心。`checklist.spec.ts` 在 link/project 态直接断言圆点、圆环与指针中心误差 <2px。

外部链接实测：5 个 GitHub 搜索 URL + GitHub 首页均返回真实 HTTPS **200**（详见 AUDIT 第 3 节）。测试在 `checklist.spec.ts` 中对全部内部链接发起真实请求（HTTP 200）、校验锚点存在、确认无 `#`/空链接及外部链接均为 GitHub；E2E 中对 GitHub 的导航使用本地 stub 以避免外网波动，另以上述实测确认外网可达。

### 2.7 双语版本（v2.0）

完整设计说明见 [I18N.md](./I18N.md)。本轮新增/修复记录：

- **切换入口**：顶栏 `EN / 中`（首页/Demo/404 均可见）+ 命令面板“操作”分组中的 `切换到中文 / Switch to English`（可搜索“语言/英文/中文/English/language”）。首次访问按浏览器语言（`zh*` → 中文），随后以 `localStorage["wat-locale"]` 为准；首帧前内联脚本设置 `lang` 与 `data-locale`，无英文闪帧。
- **状态保持**：切换语言不导航、不重建 Provider；主题保持；焦点留在语言按钮/面板搜索框；页面滚动位置保持；已打开案卷原地替换为另一语言，**不重置阅读滚动**（案卷仅在同 slug 切换时回顶；实测切换后滚动位置从 480 变为 498，仅重排微调，未回顶）；命令面板保持打开并更新自身标题/命令/分组，`17 条命令` 与英文 `17 commands` 对应。
- **覆盖范围**：全部界面与项目文案、五分类/五分区、五项目详情与卡片、三则手记、页脚、404、命令面板 17 条命令、五个 Demo 的全部控件/读数/表格/校验/空状态/aria/live 播报、搜索关键词、中文帮助文本。英文所有既有断言保持通过；数据 id、URL 查询参数、localStorage 键、数值与算法未变。
- **本轮修复的真实问题**：
  1. 语言按钮 `aria-label` 不含可见文字 `EN / 中` → axe `label-content-name-mismatch`；改为可见文字 + `.sr-only` 动作说明。
  2. 语言按钮未激活项透明度/激活项样式优先级导致对比度不足（3.93 / 2.16）→ 改为不透明 `--ink-3` 与 `--ink`，两级均 ≥4.5:1。
  3. 新增语言命令后面板暴露既有的低对比微型信息（计数 3.09、序号 2.93、尾部 3.93）→ 统一改用 `--ink-3` 并在深色激活行继承浅色，英文/中文面板均通过 axe。
  4. **中断切换案卷时焦点丢失**（真实回归）：详情关闭中点击另一项目时，`displayedProject` 比 `project` prop 晚一帧更新，焦点 effect 在旧/新 slug 不匹配的那一帧调度 rAF，下一帧清理时将其取消且 `didInitialFocusRef` 已置 true → 焦点落在 `body`。修复为仅当 `displayedProject.slug === project.slug` 才调度且重置初始聚焦；`extra.spec.ts` 与 `detail.spec.ts` 全部通过。
  5. **Typefield 10 个中文字在移动端被舞台裁切**：原 fit 按拉丁字符数计算，且 `clamp` 下限 2.6rem 使 10 字约 395px 超出台宽；新增中文视觉宽度权重（全角约 1.8×）与中文专用下限 1.85rem，10 字样本跨度 `51.5–338.5px`，完整落在舞台 `[18,372]` 内；已加入中文移动端 E2E。
  6. 中文微型标签偏小：命令面板中文标签/计数/副标题/尾部整体上调 1–2px 并保持 390/320px 不溢出；CJK 使用系统回退字体，不增加字体下载。
- **验证**：`tests/unit/i18n.test.ts` 6 项；`tests/e2e/locale.spec.ts` 7 项（含 3 个中文 axe 状态与移动端）；英文全量 66 项回归；最终全量 **73 项通过**。截图：英文 21 张 + 中文 17 张（`docs/screenshots/zh/`）。

### 2.8 公开部署（v2.1，GitHub Pages）

| 检查 | 结果 |
|---|---|
| 仓库 | https://github.com/Wat-sons/wat-sons-lab（public，`main`） |
| 在线地址 | **https://wat-sons.github.io/wat-sons-lab/**（HTTP 200） |
| Pages 配置 | GitHub Actions workflow，`build_type: workflow`，HTTPS enforced；push `main` 自动部署 |
| 部署运行 | Actions run `50480776967`：build ✓、deploy ✓（仓库 `1eb61ea` 提交） |
| 子路径产物 | HTML 引用 `/wat-sons-lab/assets/index-CL8WykAG.js`、`index-umGjppcW.css`、`/wat-sons-lab/favicon.svg`；3 个字体族 loaded |
| 真实 Chrome 线上验收 | 首页、语言+主题切换与刷新持久化、命令面板（17 条）、Flighty 案卷与 ESC、`/demo/flighty` 直链、`/?project=attention-atlas` 直链、未知路由站内 404、390×844 中文移动端均正常；**0 pageerror、0 requestfailed** |
| 直链行为 | `/?project=slug` 返回 200；`/demo/:slug` 首次请求由 `404.html` 回退（HTTP 404，SPA 正常渲染）；无斜杠 URL 由 Pages 301 到带斜杠并保留查询，页面内点击/刷新正常 |
| 移动端 | 390×844 zh-CN：`lang=zh-CN`、无横向溢出、顶栏语言/主题/搜索按钮均 44px 高 |

上线截图：[live-home.png](./evidence/live-home.png)、[live-mobile-zh.png](./evidence/live-mobile-zh.png)、[live-404.png](./evidence/live-404.png)。完整工作流、路由行为与复现命令见 [DEPLOYMENT.md](./DEPLOYMENT.md)。

## 3. 需求逐项验收

| 规范章节 | 实现位置 | 自动验证 |
|---|---|---|
| 1 全局：光标三态、磁吸≤4px、鼠标驱动背景、Hover/Focus/Active/Disabled、当前区域、滚动进度、进入退出、统一 token、触屏等价 | `Cursor.tsx`、`Magnetic.tsx`、`useHeroMotion.ts`、`SiteHeader.tsx`、`ScrollProgress.tsx`、`tokens.css`、`useFocusTrap.ts`、`useScrollLock.ts`；Route View Transition 关键帧位于 `base.css` | `previews.spec.ts`、`home.spec.ts`、`theme.spec.ts`、`mobile.spec.ts` |
| 2 Hero：超大标题、分段显现、鼠标几何、滚动退场、无加载等待、无随机粒子 | `Hero.tsx`、`hero.css`、`useHeroMotion.ts` | `home.spec.ts` 第 1–3 项；截图 `01`,`10`,`13` |
| 3 项目悬停：Flighty 航线/曲线/机场码/Preview 标注；XCPC 矩阵/轨迹/编号；Attention 节点连接/无粒子发光；工具匹配视觉；60fps/不重排 | 五套 `previews/*.tsx` + `previews.css`；进度用 `transform`/`opacity`/stroke | `previews.spec.ts` 第 1–3 项（逐项目断言 `animationName` 与运行态）；截图 `03`,`11`,`09-demo-*` |
| 4 详情：封面/用途/完整介绍/技术栈/有来源的状态与更新时间/预览区/Live Demo 与 GitHub 双入口/关闭三路/焦点/移动端 | `ProjectDetailLayer.tsx`、`overlays.css`、`data/projects.ts` | `detail.spec.ts` 7 项；`mobile.spec.ts` 全屏案卷；截图 `08`,`16` |
| 5 命令面板：Ctrl/⌘+K、ESC、项目搜索、分类过滤、快速跳转、打开详情、GitHub、↑↓/Enter、快捷键提示、空状态、非后台风格 | `CommandPalette.tsx`、`palette.ts`、`SiteContext.tsx` | `palette.spec.ts` 10 项（含 Meta 键、GitHub 新标签、空状态、Tab 循环） |
| 6 项目索引：五分类、关键词、结果总数、过渡、清除、无结果、URL 恢复、真实卡片操作 | `ProjectIndex.tsx`、`HomePage.tsx`、`filterProjects.ts`、`urlState.ts` | `index.spec.ts` 5 项；`mobile.spec.ts` 筛选项 |
| 7 滚动：区块逐步显现、Hero↔Works 信号线、层级、不强制锁滚动/不劫持滚轮、离屏暂停 | `Reveal.tsx`、`hero.css`、`home.css`、`ProjectCard.tsx`、`useInView.ts` | `home.spec.ts`（原生 scrollY、进度、退场、无 overflow hidden）、`previews.spec.ts`（离屏停止） |
| 8 主题：Light/Dark 色彩、过渡、localStorage、系统首访 | `theme.tsx`、`index.html` 无闪白启动脚本、`tokens.css` | `theme.spec.ts` 2 项；深色 axe；截图 `10–12` |
| 9 质量：按钮真实、链接真实、Disable 真实、无假操作、可读性、transform/opacity 优先、触屏/键盘/鼠标、reduced-motion、焦点、性能/a11y | 见全工程；`README.md` 数据声明 | 73 项 E2E；`detail.spec.ts`/`home.spec.ts`/`checklist.spec.ts` 真实链接与 `href="#"` 扫描；`previews.spec.ts` reduced-motion；`a11y.spec.ts` + `locale.spec.ts` 共 16 个状态 axe 0；`mobile.spec.ts` 触控目标 |
| 10 双语（v2.0）：顶栏/命令面板切换、浏览器默认、持久化、全站文案/Demo/aria、英文零回归 | `i18n/`、`LanguageToggle.tsx`、Demo 本地 COPY、`i18n.css`、`index.html` | `tests/unit/i18n.test.ts` 6 项；`locale.spec.ts` 7 项；英文 66 项全量回归；详见 2.7 与 I18N.md |
| 11 公开部署（v2.1）：GitHub Pages 自动构建、子路径资源、深链回退、线上实测 | `.github/workflows/deploy.yml`、`vite.config.ts`、`App.tsx`、`SiteHeader.tsx`、`public/.nojekyll` | 2.8；[DEPLOYMENT.md](./DEPLOYMENT.md)；线上真实 Chrome 冒烟 |
| 12 交付：先规范后工程、真实可运行代码 | `src/`、`tests/`、`docs/`、`scripts/` | 本报告第 2 节；截图 21 张英文 + 17 张中文 |

### 真实功能抽查（不是视觉装饰）

- 五个 Hero/页脚/Empty State 命令入口均可实际打开同一命令面板；GitHub 命令用 `window.open` 打开真实搜索（E2E 通过路由 stub 验证真实 URL 与新标签页，不依赖外网加载）。
- `Explore selected work`、`Jump to the index`、导航与 `Back to top` 真实滚动并更新 hash/当前区域。
- 详情 `Next file`/`Previous file` 真实切换 URL 与内容并复位滚动；`Open live demo` 进入独立路由；`GitHub search` 为真实外链。
- XCPC 勾选会重算并写入 localStorage；Ledgerline 表单校验、增删、预算与空状态真实计算；Flighty 图表由确定性数据重算；Attention 因果掩码真实重归一化；Typefield 控件实时作用于舞台。
- 输入无匹配时 Enter 不执行伪操作；空状态 `Reset menu` 真实复位。

## 4. 数据诚实与边界

| 项 | 处理方式 |
|---|---|
| 项目状态 / 更新时间 | 仅来自仓库内 `src/data/projects.ts` 的本地构建登记；详情页展示 `Source` 与脚注，不展示无来源的 star / 用户数 / 实时状态 |
| GitHub | 未提供真实仓库地址 → 采用真实可访问的 GitHub 仓库搜索 URL，界面标为 `GitHub search`，详情脚注说明原因；E2E 校验 `https://github.com/search?q=…&type=repositories` 与 `target=_blank rel=noopener` |
| Flighty | 固定公式 + 固定起始日 20 Dec 2026 的 60 天 demo 序列；每处标 `Preview · Demo data` / `no live fares` / `Demo signal`；无 booking / 支付 |
| XCPC | 10 道原创占位题；localStorage key `wat-xcpc-demo-v1`；不连接 OJ；标 `Demo set 01 · local only` |
| Attention | 确定性规则 + softmax；标注 `Illustrative weights` / `not a live model`；标题注释说明无训练模型 |
| Ledgerline | 样例周 + CNY + ¥1,500 demo 预算；localStorage key `wat-ledger-demo-v1`；无银行/支付连接 |
| Typefield | ≤10 字符、原生 range、规则构图、Copy settings 使用真实 Clipboard API 并处理拒绝；无上传/无模型 |
| 联系方式 / 社交账号 | 未提供，不编造；Colophon 不含虚构地址/邮箱 |
| 真实设备 / 其他浏览器 | 已做 390×844 触屏仿真与 reduced-motion 仿真；未在实体 iOS/Android 设备、Safari、Firefox 做人工验收 |
| 外网 GitHub 页面内容 | E2E 对目标 URL 做了真实导航封装但用本地路由 stub 防止外网波动；真实链接字符串与详情锚点已验证 |
| 语言 | 仅 English / 简体中文；语言不写入 URL（分享链接按接收方浏览器/已存偏好显示）；图形内英文样本字与品牌/技术名不翻译；中文字形使用系统回退，未打包中文字体。详见 [I18N.md](./I18N.md) |

### 已知体验边界

1. 详情关闭动作从触发到 DOM 卸载约 0.5–0.7s（React Router transition 调度 + 260ms 退场动画 + 290ms unmount 定时）；焦点与滚动锁定在触发时立即恢复，不需要等待动画结束。已在 `detail.spec.ts` 与 `home.spec.ts` 验证无残留锁定。
2. 移动端命令面板两侧 gutter 约 10px；方便点按的背景关闭区为面板上方留白与关闭按钮，已实现 `onClick` 背景关闭并在触屏上下文验证（通过顶部留白点按）；硬件键盘 `Esc` 可用。
3. 本站是纯前端 SPA；没有服务端/数据库；Demo 数据仅本机 localStorage。部署到静态主机需配置 SPA fallback（已带 `_redirects` 与 `vercel.json`）。
4. 视觉截图已生成（英文 21 张 + 中文 17 张）；自动审计保证中英文均无横向溢出/触控目标/对比度问题，最终主观设计质感仍建议由设计者打开页面与截图复核。

## 5. 截图清单（全部由最终代码采集）

采集脚本：[`scripts/capture-screenshots.mjs`](../scripts/capture-screenshots.mjs)（Playwright + 系统 Chrome；自动清理旧 PNG；采集英文 21 张 + `zh/` 下中文 17 张；采集完成无 pageerror）。

| 文件 | 内容 |
|---|---|
| `01-home-hero-desktop.png` | 1440×1000 首页 Hero（浅色） |
| `02-home-fullpage.png` | 首页整页（浅色） |
| `03-selected-works-hover.png` | Selected Works，Flighty 悬停唤醒状态 |
| `04-project-index.png` | Project Index |
| `05-field-notes.png` | Field Notes |
| `06-colophon.png` | Colophon / 页脚 |
| `07-command-palette.png` | 命令面板（17 条默认命令，含语言切换） |
| `08-case-file-flighty.png` | Flighty 项目详情抽屉 |
| `09-demo-flighty.png` | Flighty Live Demo 整页 |
| `09-demo-xcpc-vp-tracker.png` | XCPC-VP-Tracker Live Demo 整页 |
| `09-demo-attention-atlas.png` | Attention Atlas Live Demo 整页 |
| `09-demo-ledgerline.png` | Ledgerline Live Demo 整页 |
| `09-demo-typefield.png` | Typefield Live Demo 整页 |
| `10-home-hero-dark.png` | 深色系统偏好下的 Hero |
| `11-selected-works-dark.png` | 深色 Selected Works（Attention Atlas 悬停） |
| `12-project-index-dark.png` | 深色 Project Index |
| `13-home-hero-mobile.png` | 390×844 手机 Hero（2x） |
| `14-selected-works-mobile.png` | 手机 Selected Works 自动播放状态 |
| `15-command-palette-mobile.png` | 手机命令面板 |
| `16-case-file-mobile.png` | 手机全屏案卷 |
| `17-not-found.png` | 404 页面 |
| `zh/01` … `zh/13` | 中文版 17 张：Hero、整页、Works 悬停、Index、Notes、Colophon、命令面板、Flighty 案卷、五个 Demo 整页、移动端 Hero/面板/案卷、404（`zh/` 子目录） |

## 6. 复现方式

```powershell
npm install
npm run typecheck
npm test
npm run build
# 终端 A：启动 4321 端口
npm run dev
# 终端 B：
npm run test:e2e
# 可选：在 dev/preview 运行时重拍最终截图（会替换 docs/screenshots 中的 PNG）
node scripts/capture-screenshots.mjs
```

## 7. 交付物索引

- [README](../README.md) — 启动、功能、数据声明、工程结构
- [交互设计规范](./INTERACTION-SPEC.md) — 六项开发前交付物与实现对齐
- [额外交互开发要求对照](./EXTRA-REQUIREMENTS.md) — v1.1 的 10 项要求、Hook 架构、生命周期与中断矩阵
- [交互专项测试报告](./INTERACTION-AUDIT.md) — v1.2–v1.3 真实 Chrome 14 项清单、4 个复现问题与修复、GitHub 实测 200
- [双语版本说明](./I18N.md) — v2.0 语言规则、翻译范围、LocaleProvider/useLocalized 架构、中文字体排版、7 项中文 E2E 与边界
- [公开部署说明](./DEPLOYMENT.md) — v2.1 GitHub Pages 工作流、子路径、深链行为与线上实测；上线地址 https://wat-sons.github.io/wat-sons-lab/
- [光标对齐证据截图](./evidence/cursor-alignment.png) — v1.3 用户反馈修复后，指针/红点/圆环中心重合（链接态）
- [实施计划](./IMPLEMENTATION-PLAN.md)
- [QA 报告](./QA-REPORT.md)（本文件）
- [最终截图](./screenshots/)（英文 21 张）· [中文截图](./screenshots/zh/)（17 张）
- [上线截图](./evidence/) — live-home.png、live-mobile-zh.png、live-404.png
- [`src/`](../src) · [`tests/`](../tests) · [`scripts/`](../scripts) · `dist/`（生产构建）
