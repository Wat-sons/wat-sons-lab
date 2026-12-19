# 额外交互开发要求 · 对照与实现说明

> 对应版本：v1.1（在 v1.0 交付后补充的 10 项要求）  
> 关联文档：[交互设计规范](./INTERACTION-SPEC.md) · [QA 验收报告](./QA-REPORT.md)

> v2.0 增补：English / 简体中文双语与切换见 [I18N.md](./I18N.md)；本文件记录的 10 项额外要求仍全部成立，最新 E2E 为 73 项、单测 53 项。

本文件逐条说明 10 项额外要求如何落到代码、如何验证，以及为什么没有引入新的动画库。所有改动都保持同一套 token 与设计语言。

## 1. 动画库策略：不无必要地堆叠

**决定：当前不引入 Framer Motion / Motion / GSAP。**

理由：本站最复杂的动效是 Hero 的鼠标视差、五块 SVG/DOM 数据板、详情抽屉与命令面板的进入/退出。它们全部可以用 CSS `transform/opacity/stroke-dashoffset` + 少量 rAF 状态写入完成，不需要布局动画引擎或播放时间轴；引入库会增加首屏体积与第二套缓动/状态源。

| 场景 | 当前实现 | 若未来需要 |
|---|---|---|
| 抽屉、面板、遮罩、手风琴、列表入场 | CSS transition/keyframes + 语义 token（`tokens.css`） | 若做共享元素/高度 morph 的复杂布局过渡，可只引入 **Motion** 的 layout/AnimatePresence |
| 数据板（Flighty/XCPC/Attention/Ledgerline/Typefield） | CSS keyframes 限定在 `data-running="true"` 下；SVG stroke + transform | 保持 CSS；无需时间轴 |
| Hero 鼠标/滚动驱动 | 单个 rAF 域 `useHeroMotion`；CSS 变量输出 | 若需要多段编排时间轴（多个元素精确先后）再评估 **GSAP**，且只用于该场景 |
| 全局光标 | `useCustomCursor` 单一 rAF | 不引入库 |

> 结论：零动画库依赖、零重复缓动体系；`lib/motion.ts` 与 `tokens.css` 保持同一组数值。若后续引入 Motion，按功能边界只替代 CSS 难以表达的组件过渡，不同时引入 GSAP。

## 2. 自定义鼠标：统一 Hook + 移动端自动关闭

- **实现位置**：[`src/hooks/useCustomCursor.ts`](../src/hooks/useCustomCursor.ts) 拥有全部检测、状态机与 rAF；[`src/components/Cursor.tsx`](../src/components/Cursor.tsx) 只是渲染层。
- **启用条件**：同时满足 `(hover: hover) and (pointer: fine)` 且不匹配 `(pointer: coarse)`；任一 MediaQuery 变化（如连接/断开触摸设备）都会更新。移动端/粗指针 **不渲染** `.cursor`，也不会添加 `has-custom-cursor`，原生交互完全保留。
- **状态**：`hidden`（初始，直到第一次真实指针移动，避免圆环停在左上角）→ `default` → `link` → `project`（实心圆 + `OPEN`）→ 输入框内 `hidden`（原生 I-beam 由 CSS 恢复）；另有 `pressed` 数据属性。`pointerleave`/`visibilitychange`/`blur` 自动隐藏并释放按压态。
- **同心定位（v1.3 修正）**：只有一个共享 `.cursor__positioner` 被指针直接移动；内点与外环是同一原点的子元素，不各自维护坐标，也没有跟随延迟/lerp。因此任何状态（default/link/project/pressed）下两者几何中心重合于指针；状态缩放只作用于内部 `.cursor__ring-visual` 与圆点自身（圆点用负 margin 居中，无位移 transform，避免独立 `scale` 乘以平移）。`pointer-events: none`；`aria-hidden="true"`；不抢焦点；输入框/文本域保留原生光标。`prefers-reduced-motion` 下移除缩放过渡。
- **验证**：`previews.spec.ts` 的光标三态、输入框隐藏、按压缩放属性、移动端无 `.cursor`；新增初始 `hidden` 断言；`extra.spec.ts` 不涉及光标（触摸测试选择 3 组）。 

## 3. Command Palette：独立组件 + 全局快捷键 Hook

- **独立组件**：[`src/components/CommandPalette.tsx`](../src/components/CommandPalette.tsx) 只负责面板 UI、combobox 语义、列表导航与动作执行；命令模型纯函数在 [`src/lib/palette.ts`](../src/lib/palette.ts)。
- **全局快捷键管理**：[`src/hooks/useGlobalShortcuts.ts`](../src/hooks/useGlobalShortcuts.ts) 由 `SiteProvider` 调用，唯一全局和弦为 `Ctrl+K` / `Command+K`。
  - 输入框内按 `Ctrl/⌘+K` 仍会打开面板：`preventDefault()` 阻止 `k` 被写入；关闭后焦点回到原输入框，值保留。
  - 在面板输入框内普通输入 `k` 正常；`Ctrl+K` 再次关闭面板。
  - `event.isComposing` / `keyCode === 229`（IME 组合中）、`event.repeat`、`event.defaultPrevented`、`Alt/Shift` 组合均被排除。
  - 上下文快捷键归各自组件：`/` 聚焦索引搜索（在输入框、弹层、`inert`、组合输入中不触发）；面板内 `↑↓/Home/End/Enter` 仅在搜索输入框；`Esc/Tab` 由顶层 `useFocusTrap` 管理；`/` 不会在面板中输入 `/` 时抢焦点。
- **焦点管理**：打开时记录触发元素；关闭（非动作导航）时恢复；动作导航由目标层（详情关闭按钮/新页面 main/目标区块）接管。详细见 `useFocusTrap` 与 `SiteContext`。
- **验证**：`palette.spec.ts` 10 项（含 Meta 键路径、GitHub 新标签、空状态、Tab 循环）；`extra.spec.ts` 3 项快捷键/输入冲突回归。

## 4. 真实状态管理

| 状态 | 真实来源/写入 | 持久化 | 验证 |
|---|---|---|---|
| 项目筛选 `category` / `q` | `HomePage` 本地 `useState` 即时响应 → `replace` 镜像到 URL；`popstate` 时从 URL 回填；不读回延迟的导航更新，避免丢字 | URL 查询参数 | `index.spec.ts`（筛选/搜索/清除/刷新恢复/保留条件）；12 轮快速键入回归 |
| 主题 | `ThemeProvider` Context；`html[data-theme]` + `color-scheme`；首访读取系统偏好；系统未保存偏好时跟随变化 | `localStorage["wat-theme"]` | `theme.spec.ts` 2 项；深色 axe；`extra.spec.ts` 快速连点主题 |
| 详情面板 | URL `?project=slug` 为打开/深链来源；`ProjectDetailLayer` 内部 `displayedProject`/`isClosing` presence 状态负责退出动画与焦点；`returnFocus` 记录触发元素 | URL；状态来自 DTO | `detail.spec.ts` 7 项；`extra.spec.ts` 中断重开、Demo 返回案卷 |
| 命令面板 | `SiteProvider` 的 `paletteOpen` + 触发元素 ref；`CommandPalette` 的 rendered/closing 状态；独立 query/category/activeIndex | 会话内（打开时复位） | `palette.spec.ts`；`extra.spec.ts` 中断重开 |
| 预览播放 | `ProjectCard` 的 `hovered/focused/inView/manual/isCoarse/reduced` 派生 `running` → `data-running` | 会话内（点击 Play 固定） | `previews.spec.ts` 8 项 |
| Demo 业务状态 | 各 Demo 的 `useState`/`useMemo` 真实计算；XCPC/Ledgerline 用 `usePersistentState` | localStorage（仅这两项） | `demos.spec.ts` 7 项（重载持久化、校验、删除、重置） |
| 当前区域 / 滚动进度 | `useActiveSection` IO；`ScrollProgress` 单 rAF 读 scrollY 写 transform | 无 | `home.spec.ts` |

没有任何业务操作被动画替代：打开案卷=URL+对话框状态；Demo 增删/复选/掩码=实际计算与持久化。详见 QA 报告第 3 节。

## 5. 滚动动画：IntersectionObserver 优先、监听极轻

- **IntersectionObserver**：
  - `useInView`（`Reveal` 与 `ProjectCard`）：只在进入视口时更新 `is-visible` / `inView`；一次性 Reveal 触发后断开；卡片离屏 → `data-running=false`，CSS 不定义运行态之外的动画。
  - `useActiveSection`：只观察 5 个区域，`rootMargin` 窄带判定，回调只做 setState（值不变则 React bail-out）。
  - `useHeroMotion`：只有 Hero 与视口相交时才挂 `scroll`/`pointermove` 监听；离开即解绑并取消 rAF。
- **轻量滚动监听**：全局只有 `ScrollProgress` 一个 passive scroll 监听（`{passive: true}`，rAF 合并，写一个 CSS `transform: scaleX()`，无布局读改写循环）；`ResizeObserver` 仅观察 `body` 尺寸变化。
- **没有**：自定义滚轮劫持、preventDefault 滚动、scroll snapping 强制分页、平滑滚动库、每帧 getBoundingClientRect 的组件动画。`scrollIntoView` 仅在用户点击/命令选择时调用（reduced-motion 为 `auto`）。
- **验证**：`home.spec.ts` 用真实 `mouse.wheel` 断言 scrollY 前进、`overflow` 非 hidden；`previews.spec.ts` 离屏停止与 reduced-motion。 

## 6. 每个动画的进入 / 退出 / 中断状态

统一原则：**进入**使用 `--ease-out`；**退出**使用 `--ease-in` 并延后卸载；**中断**时新状态立即接管或快速反向，不产生重复图层/双焦点/回写旧值；`prefers-reduced-motion` 下位移与循环取消，内容保持完整。

| 表面 | 进入 | 退出 | 中断 / 恢复 | Reduced motion |
|---|---|---|---|---|
| Hero 标题 | 三行 `translateY(110%→0)`，800ms，延迟 60ms、错峰 70ms | 滚动退场：`--hero-progress` 驱动上移 + opacity；到页底自然消失 | 入场中滚动：外层位移/透明度与内层入场同时作用，不跳变；再回到顶部由滚动进度连续恢复 | 无入场动画、无视差/退场位移；标题完整显示 |
| Hero 视差 | 指针进入 Hero 后 rAF 阻尼写入 `--mx/--my` | 指针离开缓动回 0；离开视口解绑监听 | 指针再次移动立即重新驱动；隐藏标签页不更新 | JS 不挂载监听，CSS 固定 `transform:none` |
| 区块 Reveal | `opacity+translateY(16px)` 520ms，按 `--reveal-delay` 错峰 | 单次显现后保持；离开不反向隐藏 | 已显现元素不重复播放；快速滚动由 IO 最终状态决定 | 直接可见，无过渡 |
| 项目预览 | `data-running=true` 时 CSS 入场/循环（各项目专属，约 0.5–1.4s 入场；循环 2.2–3.4s） | `data-running=false`：动画声明不存在，回到完整静止构图 | Hover→Focus 保持运行；Pause→Play 从静止重新入场；离屏→回屏重置；手动固定后离屏自动复位；`manual==='pause'` 优先于 hover | `data-running=false`，按钮 `disabled`「Preview motion reduced」；静止构图仍完整 |
| 详情抽屉 | 遮罩 240ms 淡入；面板 40px→0 + opacity 560ms；内容 key 切换 280ms 淡入 | 清空 URL 立即恢复焦点/滚动锁，切 `closing`，28px+淡出 260ms，约 290ms 后卸载 | 关闭中选另一项目：清理旧定时器，显示新内容，保持单一 `.detail-layer[data-state=open]`；焦点仍落关闭按钮 | 动画取消，立即出现/卸载；焦点与滚动行为不变 |
| 命令面板 | 遮罩 180ms；面板 10px 上移 + 0.985 缩放 280ms | `closing` 160ms 淡出，170ms 后卸载；焦点立即还原 | 关闭中再次 `Ctrl+K`：清除关闭定时器，重新打开；最终只有一个打开的层与一个焦点 | 动画取消；开关即时 |
| 主题 | 颜色 transition：表面 280ms、控件 160ms | 反向同理 | 快速连点以最终状态为准并持久化（`theme.spec.ts`/`extra.spec.ts`） | 无位移；颜色可短时淡化 |
| Field Notes | `grid-template-rows: 0fr→1fr` + opacity 280ms | 1fr→0fr；`aria-hidden` 与 `aria-expanded` 同步 | 连续点击其他项时以最新 `openId` 为准；CSS 过渡可自然反转 | 即时开合 |
| 索引结果 | 卡片入场 280ms + 40ms 错峰（上限 160ms）；切换分类 remount 网格 | 立即移除不等待；结果数 `aria-live` 同步 | 连续输入/切类以当前状态重新计算；状态由本地即时状态驱动，不依赖旧 URL | 无入场动画，直接显示结果 |
| 路由页面 | `viewTransition` Link：旧页淡出 160ms / 新页淡入 280ms | 同上；浏览器不支持则原生导航 | 连续导航由浏览器 View Transition 丢弃过期截图；`useRouteLifecycle` 仅按最终 pathname 处理滚动与焦点 | `::view-transition-*` 禁用，立即切换 |

**中断回归用例**（`extra.spec.ts`）：

- 面板关闭 60ms 时再按 `Ctrl+K` → 350ms 后仅 1 个 `data-state="open"` 的 `.palette-layer`，输入框聚焦，16 条命令；再关闭清空。
- 详情关闭 80ms 时点击另一个项目 → 最终仅 1 个打开的抽屉、内容/URL 为新项目、关闭按钮聚焦，无重复层。
- 主题快速连点两次 → 回到亮色并持久化 `light`；再切一次 → 深色并持久化 `dark`。
- 预览 Hover→Focus→Pause→Play→离屏→回屏 由 `previews.spec.ts` 覆盖。

## 7. 页面切换：滚动、焦点与主题不异常

- **实现**：[`src/hooks/useRouteLifecycle.ts`](../src/hooks/useRouteLifecycle.ts) 在 `AppShell`（位于 `BrowserRouter` 内、Providers 下）监听 `location.pathname`。
  - 仅 **pathname 变化** 触发（查询参数/筛选写入不触发）。
  - 无 hash 的跨页导航：`window.scrollTo({top:0, behavior:'auto'})`，并在 rAF 后把焦点移到新页 `<main id="main" tabindex="-1">`，避免旧页面卸载后焦点掉到 `body`。
  - 带 hash 的导航（例如 404 → `/#index`）：不强制回顶，交由 `HomePage` 的 hash 逻辑滚动；焦点仍落到 `<main>`。
  - 若 rAF 时已有 `role="dialog" aria-modal="true"` 正在接管焦点（从 Demo 返回 `/?project=slug` 案卷），则不抢焦点；案卷的关闭按钮保持聚焦。
  - 同页 hash 跳转（Header/页脚/命令面板）不改变 pathname；命令面板跳转在滚动后把焦点移到目标 section（`tabIndex=-1`，`aria-labelledby` 可读），不让焦点丢在 `body`。
- **主题**：`ThemeProvider` 与 `SiteProvider` 位于 `BrowserRouter` 外层，路由切换不会重建；首访由 `index.html` 内联脚本在绘制前设置 `data-theme`，无闪白。
- **返回 Demo 的案卷**：`DemoHeader`/`DemoFooter` 的 `viewTransition` Link 回到 `/?project=slug`；`ProjectDetailLayer` 打开后接管焦点，`returnFocus`/`data-project-trigger` 处理关闭后的回落。
- **验证**（`extra.spec.ts`）：首页→Demo→首页 滚动归零、`activeElement#main`、深色主题保持、背景色仍为深墨绿；Demo→案卷返回时关闭按钮保持聚焦；命令面板跳 Notes 后 `activeElement#notes` 且导航当前项正确。

## 8. 无死按钮 / 假搜索 / 假筛选 / 装饰性交互

- **搜索/筛选/命令**：输入即时过滤真实数据；无匹配进入明确空状态，Enter 不执行伪动作；分类 chip 真实更新结果数与 URL；命令面板每一条命令都对应真实动作（打开项目、跳转、打开 GitHub、执行主题切换、打开/关闭、Reset）。
- **按钮/链接审计**：`home.spec.ts` 遍历所有 `a`：无空 href、无 `href="#"`、新标签必有 `rel noopener`；`detail.spec.ts`/`palette.spec.ts`/`demos.spec.ts` 逐项操作按钮断言状态变化；`extra.spec.ts` 快捷键与中断也真实响应。
- **没有“演示动画假装业务成功”**：Demo 中的票价曲线、已解数、账本合计、预算、权重、字体舞台全部来自真实状态/计算；重置会改变存储与界面。
- **Disabled 是真实禁用**：Reset demo 初始态、添加按钮校验未通过、预览在 reduced-motion 下、清空过滤在无筛选时（不可见/禁用）均由原生 `disabled` 与逻辑共同约束。

## 9. 触屏 / 键盘 / 鼠标完整体验

| 能力 | 鼠标 | 键盘 | 触屏 |
|---|---|---|---|
| 全局导航 | Hover/Active/Focus 反馈；磁吸 CTA | Tab/Enter/Space；Skip link；`aria-current`；`/` 聚焦搜索；`Ctrl/⌘+K` 面板 | 第二行可横滑导航；44px 目标；点击/滚动等价 |
| 项目预览 | Hover / 点击 Play·Pause / 移出停止 | 聚焦标题或按钮唤醒；Space 固定/暂停；离屏停止 | 进入视口自动播放 + 显式 Play/Pause；≥44px 按钮 |
| 详情 | 点击卡片/标题/遮罩；关闭按钮 | Enter 打开、Tab 陷阱、Shift+Tab、Esc 关闭、焦点还原、Pager 按钮 | 全屏面板、关闭/返回按钮、上一项下一项、内容独立滚动 |
| 命令面板 | 点击入口/选项/chip/背景；指针 hover 高亮 | `Ctrl/⌘+K`、↑↓/Home/End、Enter、Tab 循环、Esc；输入法组合安全 | 近全宽面板、横滑 chip、52px 结果项、点击选项/顶部背景关闭；输入弹键盘 |
| 索引 | Hover/点击筛选与卡片 | 原生 button/chip、搜索框、`aria-pressed`、`/` 快捷键 | 横向滚动 chips、44px 清空/筛选、单列卡片、触摸键盘 16px 输入 |
| Demos | 指针/点击/原生 range | Tab 到每个控件、Space/Enter、range 方向键、图表 ←→/Home/End、原生表单校验 | 44px 控件、原生 range/select、图表点按、表单 16px 防缩放；全部可完成业务流程 |
| 主题/动画 | Hover/Active | Enter/Space 切换主题；面板动作切换 | 44px 图标按钮；系统 reduced-motion |

**证据**：`home.spec.ts`、`detail.spec.ts`、`palette.spec.ts`、`previews.spec.ts`（键盘/触屏/reduced-motion/光标）、`demos.spec.ts`、`mobile.spec.ts`、`extra.spec.ts`；移动端还有 axe 扫描。

## 10. 非关键动画的关闭 / 减少

- **系统级**：`prefers-reduced-motion: reduce` 同时作用于 CSS 媒体查询与 JS `useReducedMotion`（监听媒体查询变化）：
  - 取消 Hero 入场/视差/退场、reveal 位移、磁吸、光标缩放与缓动、预览自动播放与按钮（disabled）、View Transition 动画、抽屉/面板入场位移动画；
  - 保留完整内容与所有业务功能（搜索、筛选、详情、Demo 实际操作、主题等）；颜色只做不超过 280ms 的淡化，不做位移。
- **按需暂停**：每块数据板有独立 `Play/Pause preview` 按钮；触屏自动播放可随时暂停；离屏自动停止并复位手动固定状态；`manual='pause'` 优先于 hover/focus；按钮文案实时反映状态。
- **失焦/切标签暂停**（v1.2 补充）：`usePageActivity` 共享外部 store 监听 `window.blur/focus`、`visibilitychange`（并以 `pointerdown` 兜底），把状态写入 `html[data-page-active]`。窗口失焦或标签隐藏时，预览 `data-running=false`、Hero 解绑滚动/指针监听且保留当前滚动进度、自定义光标隐藏；聚焦/可见后恢复。`tests/e2e/checklist.spec.ts` 的「background motion pauses…」逐项验证。
- **不提供额外的站点总开关**：全站动画统一受系统 reduced-motion 控制，预览另有逐项暂停；避免再引入一个需要与系统偏好、组件局部状态同步的重复状态源。若未来需要「站点内强制减弱」，建议新增 `SiteContext.motionPreference` 并让 `useReducedMotion` 与 CSS `[data-motion='reduced']` 共用同一实现，而不是新增零散开关。
- **验证**：`previews.spec.ts` 的 reduced-motion 描述（Hero transform 为 none、标题 opacity=1、鼠标不写 `--mx`、预览 `data-running=false`、按钮 disabled、CSS `animationName=none`、面板/详情仍可打开）；全量 axe 与移动端测试。

## 验证命令（v1.1 最终）

```powershell
npm run typecheck        # TypeScript 严格检查（应用 + 测试）
npm test                 # Vitest 47 项
npm run build            # tsc + Vite 生产构建
npx playwright test --reporter=list   # 73 项（原 52 + v1.1 新增 9 项 + v1.2 交互专项 5 项 + v2.0 中文专项 7 项）
node scripts/capture-screenshots.mjs  # 如需重拍 21 张英文 + 17 张中文截图
```

最终计数、构建大小与日志节选见 [QA-REPORT.md](./QA-REPORT.md)；测试文件见 [`tests/e2e/extra.spec.ts`](../tests/e2e/extra.spec.ts)。
