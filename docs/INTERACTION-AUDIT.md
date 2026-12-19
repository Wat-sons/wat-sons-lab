# 交互专项测试报告（真实浏览器）

> 日期：2026-12-19 · 版本：v1.3（追加修复用户反馈的“红点与同心圆错位”）  
> 目标：按用户给出的 14 项交互检查清单，在本机真实 Google Chrome 中逐项操作、修复复现问题、重新构建并重跑测试。  
> 对应代码目录：`D:\Claude Code project\projects\项目主站`  
> 服务地址：`http://127.0.0.1:4321`

## 0. 测试方式

- **真实浏览器**：Playwright 1.66.1 驱动系统安装的 Google Chrome（`channel: 'chrome'`，headless），执行真实 DOM 渲染、真实鼠标移动/按下/释放/滚轮、真实键盘事件、`touchscreen.tap`、触屏设备仿真；不是 jsdom 或纯函数模拟。
- **操作结果断言**：不是只看截图；读取元素位置、计算样式、`animationName`、焦点 (`document.activeElement`)、URL、localStorage、网络响应状态，并保存截图/测试日志。
- **专项测试文件**：`tests/e2e/checklist.spec.ts`（5 项，覆盖光标几何、控件状态反馈、滚动稳定性、失焦/隐藏标签暂停、全站链接审计）。
- **既有交互回归**：`home / index / detail / palette / previews / theme / demos / mobile / a11y / extra` 共 10 个 spec 文件。
- **外部链接实测**：对 5 个 GitHub 搜索 URL 与 `https://github.com/` 执行实际 HTTPS GET，结果见第 3 节。
- 本轮共新增 **5 项**专项 E2E；总 E2E 数为 **66 项**。

## 1. 14 项检查清单逐项结果

| # | 检查项 | 结果 | 实际操作与观察 | 自动证据 |
|---:|---|---|---|---|
| 1 | 鼠标移动和自定义光标是否正常 | **通过（v1.2 + v1.3 修复后）** | 初始隐藏；内点与外环在 default/link/project 所有状态下中心均与指针重合（误差 <2px，两者中心差 <2px）；普通→链接→项目→输入框状态变化；按住缩放；失焦隐藏，聚焦并移动后恢复 | `checklist.spec.ts`「mouse tracking…」（含链接态/项目态几何断言）；`previews.spec.ts` 光标三态/触屏无光标/初始隐藏 |
| 2 | 可交互元素是否有准确的反馈 | **通过（修复后）** | 筛选 chip：hover 背景/边框变化、mousedown `transform` 非 none、点击后 `aria-pressed=true`；Skip link 键盘聚焦有可见 outline；禁用 Reset demo 为原生 disabled、opacity 0.42、`cursor:not-allowed` | `checklist.spec.ts`「interactive elements…」；`mobile.spec.ts` 触控目标；各 spec 的 disabled/aria 断言 |
| 3 | 项目悬停效果是否正常运行 | **通过** | 五个项目逐项 hover：`data-running=true`、各自专属 `animationName` 生效（`flighty-draw` / `xcpc-cell` / `art-dash-flow` / `ledger-bar` / `type-letter`），按钮变 `Pause preview`；移出即停。Focus 唤醒、手动 Play/Pause、离屏停止也通过 | `previews.spec.ts`「every project plate wakes…」等 4 项；截图 `03-selected-works-hover.png`、`11-selected-works-dark.png` |
| 4 | 项目详情面板是否能够正常打开和关闭 | **通过** | 从 Selected Works/索引/命令面板/直链打开 URL 带 `?project=`；关闭按钮、遮罩点击、`Back to index`、上/下一项均可用；抽屉内容/焦点/滚动恢复正确；移动端全屏 | `detail.spec.ts` 7 项；`mobile.spec.ts` 全屏案卷；`extra.spec.ts` 中断切换 |
| 5 | ESC 是否能够关闭弹窗和命令面板 | **通过** | 详情打开时 ESC 关闭并还原焦点；命令面板 ESC 关闭并还原原输入/触发按钮；只有顶层关闭；关闭动画中可中断重开 | `detail.spec.ts`、`palette.spec.ts`、`extra.spec.ts`「palette/detail can be interrupted…」 |
| 6 | Ctrl/Command + K 是否能打开全局命令面板 | **通过** | Control+K 在首页、Demo、输入框内均可打开；metaKey 路径（macOS Command+K）验证通过；面板内 Ctrl+K 关闭；输入框内不会插入 `k`；IME 组合/重复键不触发 | `palette.spec.ts`（含 Meta 键路径）、`extra.spec.ts` 快捷键 3 项 |
| 7 | 命令面板能否通过键盘完成搜索和导航 | **通过** | 输入 `atlas` → 2 条结果；↑/↓/Home/End 移动 `aria-selected`；Enter 打开项目详情；分类 chip 过滤；Tab 在面板内循环；空状态 Enter 无动作；Reset menu 恢复 | `palette.spec.ts` 10 项 |
| 8 | 项目分类筛选和实时搜索是否有效 | **通过** | 五分类计数（05/02/01/01/01）正确；TOOLS → 2 项；搜索即时过滤；分类+关键词组合、清除、空状态、URL 刷新恢复均正确；连续快速键入 `flight` 12 轮无丢字 | `index.spec.ts` 5 项；`checklist` 链接审计；`extra.spec.ts` 输入焦点 |
| 9 | 主题切换是否正确保存 | **通过** | 首访跟随系统偏好（暗色上下文 → 深色）；切换后写入 `localStorage["wat-theme"]`；刷新后保持；已保存偏好覆盖系统；页面切换后主题保持；快速连点最终态正确 | `theme.spec.ts` 2 项；`extra.spec.ts`「rapid theme toggles…」「home → demo → home…」 |
| 10 | 滚动动画是否自然，没有闪烁和跳动 | **通过** | 真实滚轮分 5 步向下：scrollY 单调递增；四个后续 section 的文档坐标偏移 ≤0.6px（无布局跳动）；文档总高度不变（±1px）；Hero `--hero-progress` 单调增、标题 opacity 单调降、transform 生效；进度条与 scrollY 计算值误差 <0.025 | `checklist.spec.ts`「scroll-linked hero exit…」；`home.spec.ts` 原生滚动/进度/退场 |
| 11 | 手机端触摸操作是否完整 | **通过** | 390×844 触屏上下文：第二行导航、横向筛选、搜索输入/清除、点击顶部背景关闭命令面板、全屏详情关闭、主题切换、五个 Demo 全部可操作；无页面级横向溢出；首页与 Demo 主交互目标 ≥44px；触摸自动播放/暂停/继续；移动端 axe 0 violations | `mobile.spec.ts` 3 项、`previews.spec.ts` 触屏、`a11y.spec.ts` 移动端；截图 13–16 |
| 12 | 减少动画模式是否生效 | **通过** | `prefers-reduced-motion: reduce` 下：Hero 标题 `transform:none`、opacity 1、入场动画 none；鼠标不写 `--mx`；悬停预览 `data-running=false`、按钮 disabled 且显示 `Preview motion reduced`、CSS `animationName=none`；内容完整；命令面板/详情仍可用 | `previews.spec.ts`「reduced motion」；`a11y.spec.ts` |
| 13 | 页面失去焦点或切换标签时，背景动画是否合理暂停 | **通过（修复后）** | 真实失焦事件：预览 `data-running=false`、动画 `animationName=none`、Hero 指针输入不再更新、自定义光标隐藏；重新聚焦恢复；标签页 hidden/visible 事件同样暂停/恢复；`html[data-page-active]` 同步 | `checklist.spec.ts`「background motion pauses…」 |
| 14 | 所有 Demo 和 GitHub 链接是否有效 | **通过** | 五个 Demo 路由/核心流程全部通过；遍历首页、筛选页、404、五个 Demo、五个案卷：内部链接 HTTP 200、锚点存在、无 `#`/空链接；外部链接均为 GitHub；5 个 GitHub 搜索 URL + GitHub 首页实测 HTTPS **200** | `demos.spec.ts` 7 项；`checklist.spec.ts`「all internal links…」；`home.spec.ts` 链接审计；下方实测记录 |

## 2. 本轮专项测试发现并修复的问题

| 问题 | 复现方式 | 根因 | 修复 | 回归验证 |
|---|---|---|---|---|
| **红点与同心圆错位（用户截图反馈，v1.3 修复）** | 指针移到页脚「Open command menu」按钮（链接态），目标 `(418.3,795.8)`：外环在 `(418.3,795.8)`，红点却在 `(343.5,653.1)`，恰为目标的 82% 位置；用户截图中红点在左上、圆环在右下的按钮上 | `.cursor[data-cursor-state='link'] .cursor__dot { scale: 0.82 }` 与圆点自身 `translate3d(x,y) translate(-50%,-50%)` 叠加，独立 `scale` 先于 `transform` 生效，把平移量也乘了 0.82（与上一轮外环同类问题，只是落在圆点上） | 彻底改为**单一共享定位层** `.cursor__positioner`：JS 只移动它；圆环与圆点都是该原点下的绝对定位子元素（圆点用负 margin 居中、无位移 transform），状态缩放只影响各自视觉中心；移除 lerp，指针与两者零延迟对齐 | `checklist.spec.ts` 在 link 态与 project 态分别断言：圆点/圆环中心与指针误差 <2px、彼此中心差 <2px；复现脚本显示目标与两点均为 `(418.3,795.8)`，移动后 0ms 即对齐 |
| **光标外环位置错误（中心偏移约 197px）** | 光标移动到 `(360,430)` 后读取 `.cursor__ring` 的 bounding box，中心在 `(163.2,191.2)`，而不是指针位置 | `.cursor__ring` 同时用独立 `scale` 属性做状态缩放和 JS `transform: translate3d(x,y) translate(-50%,-50%)` 定位；CSS 独立 `scale` 在 `transform` 之前生效，导致平移量被乘以 0.4 | v1.2 先拆为定位层与视觉层 `.cursor__ring-visual`；v1.3 进一步统一为单一 `.cursor__positioner`，从结构上杜绝内点/外环任何缩放平移耦合 | `checklist.spec.ts` 光标中心误差 <2px/<3px；`previews.spec.ts` 三态/初始隐藏/触屏全部通过 |
| **禁用按钮在自定义光标下反馈错误** | 桌面 Chrome 悬停初始为禁用态的 `Reset demo`，`getComputedStyle(button).cursor` 被 `html.has-custom-cursor * { cursor:none !important }` 覆盖为 `none`，光标状态仍是链接 | 自定义光标规则一刀切覆盖所有元素，`stateFromTarget` 也未识别 disabled | `stateFromTarget` 对 disabled/aria-disabled 返回 `hidden`；CSS 为 `button:disabled` 等显式恢复 `cursor: not-allowed !important` | `checklist.spec.ts`「interactive elements…」断言 opacity<0.6 且 cursor=`not-allowed`；`demos.spec.ts` Reset disabled 仍通过 |
| **页面失焦 / 切标签时背景动画未明确暂停** | 在预览悬停运行时派发 `window.blur`，原实现 `data-running` 仍为 true、CSS 动画仍在；Hero 滚动/指针监听也仍附着 | 运行条件只依赖 hover/focus/inView/reduced，没有页面活跃状态 | 新增 `usePageActivity` 共享外部 store（blur/focus、visibilitychange、pointerdown 兜底），写入 `html[data-page-active]`；`ProjectCard` 运行条件加入 `pageActive`；`useHeroMotion` 在失焦时解绑、聚焦后重挂并保留滚动进度；光标在失焦/隐藏时隐藏并忽略指针；CSS 侧对 `.art *` 加 `animation-play-state: paused` 兜底 | `checklist.spec.ts`「background motion pauses…」：blur→暂停、Hero `--mx` 不变、光标 hidden；focus→恢复；visibility hidden/visible→暂停/恢复；`previews.spec.ts`、`extra.spec.ts` 全通过 |
| （上一轮 QA 已修复，本轮纳入回归）快速键入搜索丢字 | `keyboard.type('flight')` 偶发得到 `fligt` | 输入值直接由 React Router transition 的 URL 驱动 | HomePage 本地即时筛选状态 + URL 镜像 + popstate 回填；仅挂载与 popstate 读回 URL | 12 轮快速键入 0 失败；`index.spec.ts` 与 `extra.spec.ts` 稳定通过 |

修复后没有留下新的已知交互阻断问题；所有修复均有对应自动断言。

## 3. 外部 GitHub 链接实测

服务器可达性（实际 HTTPS GET，跟随重定向，Mozilla/5.0 UA，2026-12-19）：

```text
200  https://github.com/
200  https://github.com/search?q=flight+fare+tracker+react&type=repositories
200  https://github.com/search?q=XCPC+VP+tracker+competitive+programming&type=repositories
200  https://github.com/search?q=transformer+attention+visualization&type=repositories
200  https://github.com/search?q=personal+ledger+finance+react&type=repositories
200  https://github.com/search?q=variable+font+playground+react&type=repositories
```

说明：自动化 E2E 对 GitHub 目标地址采用真实 `window.open` + 新标签页事件，但用本地路由 stub 返回 200 HTML，避免外部网络波动影响测试稳定性；链接 URL、`target="_blank"` 与 `rel="noopener noreferrer"` 由 `checklist.spec.ts` / `palette.spec.ts` / `detail.spec.ts` 验证；上表是另行进行的真实网络可达性检查。链接仍指向真实 GitHub 仓库**搜索**（未提供 canonical repo；界面标注 `GitHub search`，详情脚注解释）。

## 4. 本轮新增/相关测试清单

| 测试 | 对应清单项 |
|---|---|
| `checklist.spec.ts` → `mouse tracking: cursor follows the pointer, shows distinct states and hides on blur` | 1、2、13 |
| `checklist.spec.ts` → `interactive elements expose accurate hover, active, focus-visible and disabled feedback` | 2 |
| `checklist.spec.ts` → `scroll-linked hero exit stays monotonic and does not shift layout or flicker` | 10 |
| `checklist.spec.ts` → `background motion pauses when the window loses focus or the tab is hidden, then resumes` | 13（亦覆盖 1、3、12 相关状态） |
| `checklist.spec.ts` → `all internal links, section anchors and external GitHub destinations are real and valid` | 14 |
| `demos.spec.ts` 7 项 | 14、3、8、9、11 |
| `previews.spec.ts` 8 项 | 1、3、11、12、13 |
| `detail.spec.ts` 7 项 | 4、5 |
| `palette.spec.ts` 10 项 | 5、6、7、14 |
| `index.spec.ts` 5 项 | 8 |
| `theme.spec.ts` 2 项 | 9 |
| `home.spec.ts` 7 项 | 2、10、14 |
| `mobile.spec.ts` 3 项 | 11 |
| `a11y.spec.ts` 3 项 | 2、11、12 |
| `extra.spec.ts` 9 项 | 2、5、6、7、9、13（快捷键冲突、路由生命周期、动画中断） |

## 5. 最终验证（本轮修复后重新执行）

> 说明：下表是 v1.3 交互专项当时的验收结果；v2.0 加入双语后总 E2E 为 **73 项**、单元测试为 **53 项**，最新数字见 [QA-REPORT.md](./QA-REPORT.md)。14 项清单与光标/失焦修复在 v2.0 仍全部通过。

| 命令 | 结果 |
|---|---|
| `npm run typecheck` | 通过 |
| `npm test` | **7 files / 47 tests passed**，1.56s |
| `npm run build` | 通过；90 modules，1.05s；JS gzip **120.93KB** / CSS gzip **28.89KB**（精确值见 QA 报告） |
| `npx playwright test --reporter=list` | **66 passed**，6.2m（含 checklist 5 项 + extra 9 项 + 原 52 项），0 failed / 0 skipped |
| Axe | 13 个页面状态扫描，0 violations |
| 真实 GitHub 可达性 | 6/6 URL 返回 HTTP 200 |

> 精确构建大小、测试耗时与最终日志摘要见 [QA-REPORT.md](./QA-REPORT.md) 第 2 节；最终截图 21 张见 [docs/screenshots](./screenshots/)（由最终代码重新采集）。

**光标记号实测证据**：[`docs/evidence/cursor-alignment.png`](./evidence/cursor-alignment.png) 为修复后真实 Chrome 在页脚「Open command menu」链接态下的截图（2× 像素密度）：指针、圆点、圆环中心均为 `(406.30, 795.84)`；圆点实际宽 4.9px（6px × 0.82）、圆环宽 41px（64px × 0.64），缩放只改变大小，不再拖偏位置。对照用户反馈图（红点在左上、圆环偏在按钮上）已同心重合。

## 6. 未覆盖边界

- 真实设备人工测试：仅在桌面 Chrome（真实鼠标/键盘/滚轮）与 390×844 触屏仿真上下文中验证；未在实体 iOS/Android、Safari、Firefox 上人工验收。
- GitHub 页面仅在网络层确认 HTTP 200；搜索结果内容不属于本站控制范围。
- 屏幕阅读器（NVDA/VoiceOver）人工验收未执行；以 axe WCAG 2.2 AA + best-practice 自动扫描、语义结构、aria 属性与键盘路径自动验证代替。
- 因未提供真实仓库/联系方式，GitHub 入口为真实搜索页而非项目仓库；见 README 数据声明。
