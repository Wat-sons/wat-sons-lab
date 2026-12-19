# WAT—SONS / LAB · 交互设计规范

> 版本：v1.1 · 2026-12-19（增补：光标统一 Hook、全局快捷键 Hook、路由生命周期与中断状态；逐条对照见 [EXTRA-REQUIREMENTS.md](./EXTRA-REQUIREMENTS.md)）；v2.0 双语增补见 [I18N.md](./I18N.md)  
> 范围：个人项目聚合主站、项目详情层、全局命令面板、五个可操作 Live Demo  
> 设计立场：**交互不是页面完成后的装饰，而是内容本身。** 网页是一座可以走进去的实验场，而不是五张项目封面的展览墙。

本规范是正式开发前的第一份交付物。它先定义「用户能做什么、系统如何回应、动作之间如何衔接」，再由 React + TypeScript 工程逐项实现。界面文案以英文为主，规范与验收说明使用中文。

## 0. 不可妥协的原则

1. **真实可用**：每个按钮都完成一个可验证的动作；每个链接都指向真实可达的页面、站内锚点或真实 GitHub 搜索页。不使用 `href="#"`、空 `onClick` 或只播放动画的假按钮。
2. **状态先于样式**：每个交互组件在写视觉之前先确定 Default / Hover / Focus / Active / Disabled / Touch 的行为。
3. **触屏不是降级体验**：桌面端依赖 hover 才能看到的预览，在触屏上由「进入视口自动播放 + 显式播放/暂停按钮」等价提供；不依赖悬停才能完成任何任务。
4. **动效有语法**：全站共用一套时长、缓动、错峰和退场规则；没有组件自行发明速度。
5. **动效可停止、可关闭、可跳过**：没有强制加载动画；没有滚轮劫持；离屏动画暂停；`prefers-reduced-motion` 下所有位移、视差、自动播放与光标跟随全部退化。
6. **数据要诚实**：演示数据一律显式标注 `Preview · Demo data` / `Illustrative`；状态与更新日期只来自本仓库的项目登记表；没有提供真实仓库地址的项目，GitHub 入口指向真实的 GitHub 仓库搜索并明确标为「GitHub search」，绝不伪造仓库 URL 或实时行情。

---

## 1. 完整交互地图

### 1.1 信息架构与路由

```mermaid
flowchart LR
  Entry([打开主站]) --> Home["/ 首页"]
  Home --> Hero["01 Hero<br/>IDEAS INTO SYSTEMS."]
  Hero --> Work["02 Selected Works<br/>5 个项目 · 专属预览"]
  Work --> Index["03 Project Index<br/>筛选 / 搜索 / 计数"]
  Index --> Notes["04 Field Notes<br/>可展开的工作札记"]
  Notes --> Colophon["05 Colophon<br/>版本、字体、返回顶部"]
  Work -->|点击项目标题 / 卡片| Detail["项目详情层<br/>?project=slug"]
  Index -->|点击项目卡片| Detail
  Detail -->|Live Demo| Demo["/demo/:slug<br/>独立可操作 Demo"]
  Detail -->|GitHub search| GitHub["GitHub 仓库搜索 ↗<br/>真实外部目的地"]
  Demo -->|Back to case file| Detail
  Home -.->|Ctrl / ⌘ + K| Palette["全局命令面板"]
  Demo -.->|Ctrl / ⌘ + K| Palette
  Palette -->|搜索 / 分类 / ↑↓ / Enter| Work
  Palette -->|选择项目| Detail
  Palette -->|Jump to| Index
  Palette -->|GitHub 组| GitHub
  Palette -->|切换主题| Theme["主题切换"]
```

### 1.2 主站浏览旅程

1. **进入**：首屏立即出现品牌栏与超大标题，无启动遮挡、无倒计时、无加载页。标题按行遮罩显现；背景坐标网格跟随鼠标产生克制的位移；首次访问按系统偏好决定明暗主题，并在绘制前同步写入主题，避免闪白。
2. **探索 Hero**：鼠标移动改变网格与几何标记的位移；滚动时标题、说明与几何层分层退场，一道橙色信号线把 Hero 的阅读方向交给 Selected Works。滚动始终由浏览器原生控制。
3. **唤醒项目**：在 Selected Works，悬停、键盘聚焦或触屏播放使对应项目的专属「数据板」开始运作：Flighty 是航线与票价曲线；XCPC-VP-Tracker 是题目矩阵与训练轨迹；Attention Atlas 是连接权重；Ledgerline 是分类账柱；Typefield 是字形列阵。每块数据板在静止时也完整可读，动画是增强，不是内容的先决条件。
4. **打开案卷**：点击项目标题/索引卡片/命令面板条目 → 右侧案卷抽屉滑入，URL 写入 `?project=slug`。抽屉内含封面预览、用途、完整介绍、技术栈、状态与更新时间的来源、Live Demo 与 GitHub 搜索两个独立入口。
5. **进入 Live Demo**：`/demo/:slug` 是独立路由、独立 URL、可刷新、可分享，不是弹层里的假演示。每个 Demo 都有真实可计算的状态：价格查询、刷题状态、注意力权重、账本编辑、字体排版。
6. **从 Demo 返回**：Back 链接回到对应案卷；`Ctrl / ⌘ + K` 在任何页面都能唤起命令面板。
7. **筛选索引**：Project Index 支持分类筛选、关键词搜索、结果显示总数、清除、自然进入过渡、空状态；条件写入 `?category=&q=`，刷新与直接分享 URL 都能恢复。
8. **阅读札记**：Field Notes 是三条可展开的工作札记，一次一项；`aria-expanded` 与内容区域关联，动画不干扰阅读。
9. **收束**：Colophon 提供版本信息、真实站内导航、返回顶部与调起命令面板；没有联系方式时不伪造邮箱。

### 1.3 全局层与状态归属

| 状态 | 唯一来源 | 写入位置 | 刷新恢复 |
|---|---|---|---|
| 当前主题 | `html[data-theme]` | `localStorage["wat-theme"]` | 是；无存储时跟随 `prefers-color-scheme` |
| 索引分类 | URL `category` | `history.replaceState` via router | 是；非法值回落 `all` |
| 索引搜索词 | URL `q` | 同上 | 是 |
| 打开的项目详情 | URL `project` | router search params | 是；非法 slug 忽略，不报错 |
| 当前 Live Demo | `/demo/:slug` 路径 | BrowserRouter | 是 |
| 命令面板开关 | App 内存态 | `Ctrl/⌘+K`、按钮、关闭动作 | 否 |
| 当前悬停/聚焦/触屏播放预览 | ProjectCard 局部状态机 | 事件 + IntersectionObserver | 否 |
| Demo 数据 | 各 Demo 局部状态 | `localStorage`（XCPC、Ledgerline）；其他仅会话内 | 是（仅持久化项） |
| 滚动位置 | 浏览器原生 | — | 不拦截、不重置 |

**URL 模型**

- 首页：`/?category=tools&q=fare`
- 详情：`/?project=flighty`（保留 `category` 与 `q`）
- Demo：`/demo/flighty`；未知 slug 进入 404 页面，提供「Back to register」。

### 1.4 键盘地图

| 按键 | 生效范围 | 行为 |
|---|---|---|
| `Tab` / `Shift+Tab` | 全站 | 原生顺序；弹层打开时焦点困在弹层内 |
| `Ctrl+K` / `⌘K` | 全站 | 打开 / 关闭命令面板；不依赖当前焦点 |
| `Esc` | 命令面板 / 项目详情 | 关闭最上层；先关命令面板，再关详情 |
| `↑` `↓` | 命令面板搜索框聚焦时 | 在扁平结果列表中循环移动当前项；列表自动滚动到可见 |
| `Enter` | 命令面板搜索框聚焦时 | 执行当前高亮项；空状态无操作 |
| `Tab` | 命令面板 | 在「搜索框 → 分类筛选 → 关闭按钮」间循环；不把几十个结果放进 Tab 序列 |
| `Home` / `End` | 命令面板 | 跳至结果首项 / 末项 |
| `/` | 首页无输入焦点且无弹层 | 聚焦 Project Index 搜索框；输入框聚焦时不拦截 |
| `←` `→` | Flighty Demo 的票价图聚焦时 | 逐日移动读数；`Home` / `End` 到首尾 |
| 原生按钮键盘激活 | 全站 | `Enter` / `Space`；筛选、折叠、复选、滑块均使用原生语义控件 |

焦点可见规则：仅 `:focus-visible` 显示 2px 信号色轮廓 + 3px 偏移；鼠标点击不出现多余轮廓。所有打开弹层的动作记录触发元素，关闭后焦点还原到该元素（若已不在 DOM，则回落到第一个项目入口或主标题）。

---

## 2. 各页面区域交互说明

### 2.1 全局 Chrome（Brand Bar + 顶部进度条）

- **品牌**：`WAT—SONS / LAB`，左侧信号橙方块。Hero 区域中作为当前区域标记；点击回到顶部（`#top`）。
- **主导航**：`Work` / `Index` / `Notes` / `Colophon`。通过 IntersectionObserver 计算视口中占主导的区块；当前项 `aria-current="location"`，显示实心点 + 下划线滑入。点击平滑滚动到对应区块（reduced-motion 时为瞬时跳转），保留 URL 查询条件，只更新 hash。滚动后当前指示自动更新。
- **主题切换**：显示当前模式（Light / Dark）与太阳/月亮图标；点击在暖灰纸色与深墨绿之间切换，表面颜色按 `--dur-base`（280ms）、控件颜色按 `--dur-fast`（160ms）过渡，写入 localStorage；`aria-label` 同时说明当前模式与将切换到的模式。
- **命令入口**：样式为「Search / Ctrl K（或 ⌘K）」的磁吸感小按钮；点击打开命令面板。快捷键提示根据平台显示。
- **滚动进度**：品牌栏底部 2px 信号线，`scaleX(0→1)` 仅使用 transform；`aria-hidden`，不打断读屏；rAF 节流、passive scroll 监听。
- **移动端**：第一行品牌 + 主题 + 搜索；第二行横向导航（四个区块 + 当前项下划线），不折叠为无功能的汉堡按钮；导航真实可达。

### 2.2 Hero（01 / Orientation）

- **标题**：`IDEAS INTO SYSTEMS.` 三行遮罩分段进入；句点为信号色。每行内层 `translateY(110%→0)`，单行 800ms、错峰 70ms、首行延迟 60ms，总时长约 1.0s；无加载等待、无逐字打字机。`prefers-reduced-motion` 直接显示。
- **鼠标驱动**：指针在 Hero 内移动时，用 rAF 把归一化坐标写入 `--mx` / `--my`（-1…1）。坐标网格、橙色轨道弧、十字定位标记分别做 ±10–18px、±3–5° 的细微响应；不产生随机粒子。
- **滚动退场**：rAF 读取 Hero 在视口中的进度写入 `--hero-progress`（0…1）；标题上移并淡出、背景层反向微移并放大、说明降透明度；超过 Hero 后监听暂停（IntersectionObserver），不持续占用主线程。
- **视觉衔接**：Hero 底部有一条标着 `SIGNAL 01 → 02` 的信号线，末端节点在右侧收束；Selected Works 顶部右侧的同色纵向基线从页面边界继续向下，接入 `Signal received / 02` 节点。滚动时标题让位，这条线把视线带入下一节。
- **行动入口**：主按钮「Explore work ↓」平滑滚动到 `#work`；次按钮「Open command menu」打开面板。二者均为真实操作并套用克制的磁吸位移（≤ 4px）。
- **触摸/减少动效**：粗指针不绑定指针视差；网格保持居中构图。减少动效下关闭视差、退场位移与标题动画，仅保留滚动进度条。

### 2.3 Selected Works（02 / Selected Works）

五条编辑式项目行，每行：序号 → 标题/简介/标签 → 专属数据板 + 状态条。整行左侧文字是真实锚点（`href="?project=slug"`，点击后打开案卷并保持筛选条件）；右侧数据板 `aria-hidden`，另有可访问的播放控制。

- **Flighty · 航线与票价板**：坐标纸底、SHA/HND 节点、虚线航线、价格折线、最低点标记与 `Preview · Demo data` 徽标。播放时：虚线沿航线流动、节点依次脉冲、折线描边重绘、最低价游标浮动；静止时全部数据仍可读。
- **XCPC-VP-Tracker · 题目矩阵**：12 列 × 5 行编号格 + 进度读数 + 评级轨迹。播放时：扫描高亮沿列步进、单元格依次点亮、轨迹线描出；不改变布局。
- **Attention Atlas · 注意力路由**：两列 token 节点与贝塞尔连接、行权重条。播放时：路径按权重依次描出/虚线流动、节点轻脉冲、活跃行底色点亮；不使用发光和粒子。
- **Ledgerline · 分类账**：收据式横线、分类柱状条、总计游标。播放时：柱依次从基线增长、横线扫过、印章轻微落位；数字一直静态可读。
- **Typefield · 字形列阵**：重复字符列与巨型字组。播放时：各列沿 Y 轴错位滑动、字符逐字落位、注册标记旋转、基线展开；只使用 transform，不触发布局。
- **状态机（触屏等价的核心）**：
  - `hovered`：仅 mouse/pen 的 `pointerenter/leave`；`focused`：卡片内 `focusin/focusout`。
  - `inView`：IntersectionObserver（阈值约 0.3）；`isCoarse`：`(hover: none), (pointer: coarse)`。
  - 默认播放条件 = `!reducedMotion && inView && (manualPlay || (manual !== 'pause' && (hovered || focused || isCoarse)))`。
  - 触屏：卡片进入视口即自动播放，不需要悬停；底部按钮明确显示 `Pause preview` / `Play preview`，可手动暂停/继续。手动选择在当前可见周期内保留，离开视口后重置。
  - 键盘：聚焦项目链接或播放按钮即播放；可按按钮暂停。桌面鼠标离开且未手动固定时停止并复位。
  - 减少动效：`data-running="false"`，播放按钮 `disabled`，文案为 `Preview motion reduced`；所有预览保持完整静止构图。
  - 离开视口：`data-running` 必为 false，CSS 动画不定义在运行态之外，因此不会在后台空转。
- **分区标题/说明**：左侧 `02 / Selected Works` 与 `Built to be touched.`；右侧说明桌面用 `Hover or focus to wake · click to open the file`，粗指针用 `Tap the preview control to play or pause · tap the copy to open`。视觉上以同一信号线与 Hero 衔接。

### 2.4 Project Index（03 / Project Index）

- **分类筛选**：`ALL 05`、`TOOLS 02`、`AI & RESEARCH 01`、`COMPETITIVE PROGRAMMING 01`、`EXPERIMENTS 01`。原生 `<button aria-pressed>`，选中态反相填充 + 信号色小方块；数量由数据计算，不写死。切换时写入 URL `category`，重置列表进入动画。
- **搜索**：可见 `<label>`，`type="search"`，实时过滤标题、类别、简介、技术栈、关键词；带清除按钮（仅非空时显示/可用）。输入更新 `q`（replaceState，不污染历史）；`/` 快捷键聚焦。
- **结果与层级**：结果行 `aria-live="polite"` 显示 `Showing 03 of 05 projects`；有筛选/搜索时出现 `Clear filters`。结果网格每张卡片含序号、类别、标题、摘要、技术栈短标签、状态与「Open file ↗」，点击即打开同一详情层；URL 保留 `category` / `q`。
- **过渡**：筛选变化时旧结果即时移除，新结果按 `--i` 做 `translateY(10px)+opacity` 90–300ms 入场（总错峰 ≤ 160ms）；没有高度塌陷的炫技动画，不影响搜索框焦点。
- **空状态**：显示大号 `00`、`No files match that brief.`、当前关键词/分类说明，提供 `Clear filters` 与 `Open command palette` 两个真实动作；`aria-live` 区域同步结果数 0。
- **移动端**：筛选胶囊横向滚动（不隐藏任何分类、可滑动/聚焦），搜索与计数紧随其后，卡片单列。

### 2.5 Field Notes（04 / Field Notes）

- 三条笔记，标题分别是 `Interaction is the interface.`、`Demo data is still a promise.`、`Motion is a sentence.`。
- 每条是标题按钮 + 加号图标（展开时旋转成 ×）；`aria-expanded`、`aria-controls`；默认展开第一条。点击/Enter/Space 展开；一次仅一条展开，展开项下方用淡色竖线保持阅读边栏。
- 展开/收起用 `grid-template-rows: 0fr → 1fr`（仅小范围内高度变化）叠加透明度；reduced-motion 时即时切换。
- 整节纯内容 + 可折叠控件，不含假链接；是浏览节奏中的「慢下来」区域。

### 2.6 Colophon / 页脚（05 / Colophon）

- 大号收束语 `Built to be poked at.` 与站点说明；`Back to top ↑` 平滑回顶；`Open command menu` 调起面板；`GitHub ↗` 指向真实 `https://github.com/` 新标签页。
- 站点技术事实（React 19 / TypeScript / Vite / 字体）、版次、年份（运行时计算）与数据声明（这些是研究/原型，演示数据不声称实时）。不放虚构邮箱、社交账号或地址。
- 品牌大字标与橙色方块作为页面句点；底部所有链接均为真实锚点或外部目的地。

### 2.7 项目详情层（Project Detail Layer）

- **打开**：来自 Selected Works、Index 或命令面板；`?project=slug` 写入 URL；再次进入同一 URL 直接打开。URL 变化保持当前滚动位置。保存触发焦点。
- **结构**：右侧抽屉（桌面 `min(900px, 94vw)`；≤ 760px 全屏）：
  1. 吸顶工具条：`CASE FILE / 01`、`Esc to close` 提示、关闭按钮。
  2. 标题区：类别、状态徽章、巨大项目名、tagline、`Preview · Demo data` 标记。
  3. 大预览区：该项目的专属数据板（详情中在可视时运行，可被减少动效关闭），`figure` + 文字说明。
  4. 来源元数据：`Discipline`、`Status`、`Register updated`、`Source` 四格，明确标注来源为本项目登记表/本地构建记录；不展示无来源的 star、用户数、在线状态或「实时更新」。
  5. `The brief`：用途 + 完整介绍（2 段）。
  6. `The interaction`：悬停/触摸预览与 Demo 的具体操作说明。
  7. `Stack`：技术栈标签。
  8. 行动区：**Open live demo →**（站内 `<Link to="/demo/slug">`，真实路由）与 **GitHub search ↗**（真实 GitHub 搜索，新标签页，`rel="noopener noreferrer"`）两个独立入口；附一行小字说明 GitHub 入口在当前构建中为搜索页，因为未提供项目仓库地址。
  9. 关闭/返回索引按钮 + 上/下一个项目入口（真实切换 `?project=`，保持在案卷内）；切换时面板滚回顶部。
- **关闭**：右上关闭按钮、底部 `Back to index`、`Esc`、点击遮罩、浏览器后退（如果历史中有上一页，自然离开/更新 URL）。关闭后焦点回到触发元素；从直链进入没有触发元素时回落到该项目的标题入口。打开期间背景 `inert`，滚动条预留 `scrollbar-gutter: stable`；锁定的只有弹层后的页面滚动，抽屉内容独立滚动。关闭时恢复背景滚动。移动端全屏，无背景滚动穿透。
- **焦点管理**：打开后焦点落到关闭按钮；Tab 在面板内可聚焦元素间循环；`Shift+Tab` 反向循环；若焦点跑出则拉回；关闭/卸载时还原。`role="dialog" aria-modal="true" aria-labelledby`。
- **进出场**：遮罩淡入 240ms；面板从右 40px 滑入 + 淡入 560ms `--ease-out`；退场则位移 28px + 淡出，260ms 动画后延迟至约 290ms 卸载。减少动效下立即出现/卸载。因 React Router 的导航调度，实际关闭操作从触发到卸载约 0.5–0.7s；关闭后焦点与背景滚动立即恢复。
- **内容切换**：上一个/下一个项目时更新内容并做 280ms 内容淡入，不关闭整个抽屉；面板滚回顶部；播放状态随新项目重置。

### 2.8 全局命令面板（Command Palette）

- **唤起**：`Ctrl+K`（Windows/Linux）/ `⌘K`（macOS），或品牌栏、Hero、页脚、Index 空状态的入口。全站可用，包括 Demo 页；再次快捷键可关闭。打开时背景 `inert`，关闭后焦点还原到触发元素。
- **闭合**：`Esc`、右上 Close 按钮、点击遮罩。执行导航类动作后不还原到已消失的触发元素，而由目标层接管焦点。
- **布局**：非通用后台样式：纸张面板 + 墨线边框 + 右下信号色偏移块 + 十字注册标记。顶部为品牌/命令编号与 Esc 提示；大号搜索框；分类筛选胶囊；分组结果；底部快捷键条。宽度 `min(790px, calc(100vw - 32px))`，最大高度 `min(82dvh, 760px)`，结果区独立滚动。
- **搜索**：匹配项目标题、类别、摘要、技术栈、关键词；也匹配分区与操作。输入实时更新结果，清空即回到默认列表。输入为空且 `ALL` 时展示：Projects（全部 5 个）、Jump to（Top / Selected Works / Project Index / Field Notes / Colophon）、GitHub search（5 个）、Actions（Toggle theme）。
- **分类过滤**：`ALL / TOOLS / AI & RESEARCH / COMPETITIVE PROGRAMMING / EXPERIMENTS`，带计数；过滤 Projects 与 GitHub 两个项目相关分组。选择分类后，Jump to 与 Actions 隐藏，避免分类语义混淆；焦点回到搜索框。无匹配即进入空状态。
- **键盘**：输入框使用 combobox 语义（`role="combobox" aria-expanded aria-controls aria-activedescendant`）；扁平选项列表 `role="listbox"`，组标题 `role="group"`；`↑↓` 循环选择、`Enter` 执行、`Home/End` 首末；执行后列表项 active 状态同步 `aria-selected`。Tab 在搜索框/分类胶囊/关闭按钮间循环；鼠标点击不抢输入框焦点（`mousedown` preventDefault）。移动端结果项可点按；聚焦输入弹出软键盘，面板高度适配 `dvh`。
- **结果动作**：
  - Project → 打开项目详情（关闭面板；首页保留当前 `category/q`；Demo 页跳到首页并带 `?project=`）。
  - Jump to → 首页滚动到对应区域；其他页面先回首页再滚动；更新 hash。
  - GitHub search → 新标签打开对应真实 GitHub 搜索页；面板关闭；焦点尽量还原。
  - Toggle theme → 切换并立即生效；保持面板打开，项文案更新为 `Switch to light theme` 等。
- **空状态**：当所有分组无结果（例如 `TOOLS` + `zzzz`），结果区显示大号 `NO MATCH` 图形化排版、`No commands found for “zzzz”.`、说明当前分类、`Reset menu`（清空搜索 + 回到 ALL）按钮；`aria-live` 报告结果数；`Enter` 无操作。快捷键提示仍显示。
- **快捷键提示**：触发按钮显示平台化 `⌘K` / `Ctrl K`；面板右上 `ESC`；底部 `↑↓ Select`、`↵ Open`、`Tab Filters`、`Esc Close`；空状态保留提示。
- **动效**：遮罩淡入 180ms；面板 `translateY(10px)+scale(.985)` → 正常，280ms `--ease-out`；关闭 160ms 淡出后卸载；reduced-motion 时不做缩放/位移。

### 2.9 Live Demo 页面（`/demo/:slug`）

共用：独立页头（返回案卷、主题、命令入口）；滚动进度；页脚返回入口。每页显著展示数据属性标签和真实操作说明；全键盘可用；不伪造账号、支付、在线服务或模型推理。

1. **Flighty — Fare field**
   - 控件：3 条航线（`SHA → HND`、`PVG → SIN`、`PEK → LHR`）与 3 个窗口（14 / 30 / 60 天）的原生按钮组；切换后图表、最低价及摘要全部重算。
   - 图表：SVG 折线与面积；指针移动读取最近日期（tooltip/readout），键盘聚焦图表后 `←/→/Home/End` 读取；显示「最低观察价 / 区间中位数 / 当前预览」；每次更新 `aria-live` 读数。`<details>` 内提供可访问的数据表。
   - 明确 `Preview · Demo data — no live fares`，不使用「实时」「立即预订」等误导文案；「Booking signal」只是基于样本曲线的 Demo 规则，显式标注。可切换「Route comparison」中的航线。
2. **XCPC-VP-Tracker — Practice session**
   - 10 道原创占位题（A–J），原生 checkbox 式切换按钮；筛选 `All / Solved / Open`；已解数量、积分、进度条、下一题、进度方块实时计算；localStorage 持久化；`Reset demo` 恢复初始集合并清除存储；按钮在初始态禁用。
   - 明确 `Demo set 01 · local only`，不是真实比赛，不连接 OJ。
3. **Attention Atlas — Attention reader**
   - 3 个示例句子、3 个 head、`Causal mask` 开关、token 选择按钮；6×6 矩阵热图、平均/加权读数、选中 token 的 outgoing 权重条和 top target 实时更新；可访问的文字读数与图例。
   - 确定性规则生成权重并按行归一化；`Causal mask` 开启时屏蔽未来 token 并重归一化。明确 `Illustrative weights — not a live model`；无粒子、无发光。
4. **Ledgerline — Weekly ledger**
   - 演示周账本：添加条目表单（描述、金额、分类），校验错误态、提交禁用态、删除按钮、分类柱图、合计与 Demo 预算进度实时计算；localStorage 持久化；空账本状态；`Reset demo` 恢复；重置在初始态禁用。
   - 明确 `Sample week · local demo · CNY`；不使用真实支付或银行连接。
5. **Typefield — Type stage**
   - 文本输入（≤ 10 字符）、字号 / 字重 / 字距滑块、构图模式（Still / Echo / Tilt）、Shuffle composition 与 Reset；所有控件实时作用于大字舞台；reset 在默认态禁用；显示当前参数读数。无上传、无模型调用；说明为规则驱动。
6. **404**：未知路径/项目给出 404 版式、真实 `Back to register` 与 `Open command menu`，不白屏。

---

## 3. 组件交互状态表

> 图例：`→` 表示通过统一 token 过渡；`✕` 表示不应出现该状态；`—` 表示不适用。  
> Focus 一律为 `:focus-visible`；颜色为 `--focus` 2px + 3px 偏移。所有按压态只做 1px 下沉或 0.985 缩放，不产生布局抖动。

| 组件 | Default | Hover（fine pointer） | Focus-visible | Active / Pressed | Disabled | Touch / 粗指针 | Reduced motion |
|---|---|---|---|---|---|---|---|
| Primary `.btn`（实心墨色） | 墨色底、纸色字、箭头位 | 底色过渡为信号色/墨色、箭头右移 3px；磁吸 ≤4px | 2px 信号色轮廓 + 偏移；文字可读 | `translateY(1px)`、底色加深 | 45% 不透明度、`cursor:not-allowed`、不响应磁吸/点击 | 无 hover 依赖；按下有 1px 反馈；保持 48px 触控高 | 去掉磁吸、箭头位移与过渡；保留颜色/轮廓 |
| Secondary `.btn`（纸色描边） | 1px 墨线、透明/纸底 | 墨色底、纸色字反相 | 同上 | 反相再加深 + 1px 下沉 | 45% 不透明度、虚线边框、不可点 | 按下同反相；足够触控面积 | 瞬时反相 |
| 文字链接（正文/元数据） | 墨色，底部细线或箭头 | 下划线展开、箭头偏移 | 轮廓 | 颜色加深、箭头复位 | 不适用 | 较大可点区域（≥44px 行高） | 无动画，仍可辨 hover/focus |
| 导航链接 | 墨色/次级字 | 下划线/当前点过渡 | 轮廓 | 1px 下沉 | 不适用 | 第二行可横滑/换行；当前项常显 | 无滑入动画 |
| 主题切换 | 图标 + Light/Dark 文字 | 反相填充 / 图标轻微转动 | 轮廓 | 图标缩放 0.94 | 不适用 | 图标按钮 44×44；可读 aria-label | 无旋转/位移；主题颜色可短时淡化 |
| 命令入口 | 描边胶囊 + 平台快捷键 | 反相、快捷键字反色 | 轮廓 | 1px 下沉 | 不适用 | 第一行显示 Search 图标/文字 | 无过渡 |
| 命令面板结果项 | 透明底、编号 + 标题 + 类型 | 浅纸色/墨色反相高亮 | 焦点留在输入框；`aria-activedescendant` 高亮 | 点击后执行；无停留态 | 不适用（空结果由空状态替代） | 整行 ≥48px，可点按 | 高亮即时切换，无过渡 |
| 分类筛选 chip（Index） | 1px 墨线、透明底、计数 | 墨色边加深/淡底 | 轮廓 | `aria-pressed=true` 时墨底纸字；按压 0.985 | 不适用 | 换行排布；选中反相 | 颜色即时 |
| 分类筛选 chip（Palette） | 同上，尺寸更小 | 反相浅底 | 轮廓 | 墨色底纸色字 | 不适用 | 横向滚动、可点按 | 即时 |
| 搜索框（Index） | 墨线边、纸底、图标 + 占位 | 边框加深 | 外轮廓 + 内 1px 信号线 | 输入即过滤；有值时出现清除 | 不适用；`aria-invalid` 备用样式已定义 | 16px 字号防 iOS 缩放、清空按钮 44px | 结果无入场位移动画 |
| 项目行标题链接 / 索引卡片 | 无下划线；箭头静止；卡片边线 | 标题下划线/箭头右移；预览进入播放；卡片边线变信号色、轻微抬升 2px | 轮廓；`focus-within` 同时唤醒预览 | 0.99 缩放/1px 下沉，打开案卷 | 不适用 | 链接可点开案卷；预览独立播放/暂停 | 预览不自动播放；无抬升/箭头位移 |
| 预览播放按钮 | 小号胶囊 `Play preview` + 三角 | 反相 | 轮廓 | `Play/Pause` 切换；按压 0.96 | reduced-motion 时禁用，文案 `Preview motion reduced`；禁用样式清晰 | 唯一必需的触屏预览入口；44px 高；进入视口自动播放 | 禁用，静态图完整 |
| Field Notes 折叠按钮 | 标题 + `+` | 标题右移 4px、加号变信号色 | 轮廓 | `aria-expanded=true`，加号转 45° | 不适用 | 整行 ≥56px 可点按 | 内容即时开合 |
| 详情抽屉打开/关闭按钮 | 方形墨线按钮 / Close 文案 | 墨底纸字反相 | 轮廓 | 0.96 缩放 | 不适用 | 44×44；顶部吸顶可触达 | 遮罩即时/短淡入，无滑入 |
| 详情遮罩（backdrop） | 墨色 58% 透明 + blur | — | — | 点击命中背景关闭；点击面板不关闭 | 不适用 | 全屏可点；关闭按钮始终可见 | 同左 |
| 表单输入 / textarea（Demo） | 纸底、墨线、清晰标签 | 边框加深 | 轮廓 + inset 信号线 | 输入中无布局变化 | `disabled` 50% 透明；`aria-invalid` 时信号红边 + 错误文字 | 16px 字号；标签常显 | 无过渡 |
| 原生 checkbox（XCPC 题行） | 方框 + 题号；未解空心 | 方框描边加粗，题行浅底 | 轮廓作用在整个可点区域 | 勾选墨色/信号色填充，进度条更新 | 不适用 | 整行 ≥56px 可点按 | 勾选即时，无扫描动画 |
| 滑块（Typefield） | 细轨 + 方形滑块 + 当前数值 | 滑块反相 | 轨道轮廓 | 拖动实时更新舞台；键盘方向键可调 | 不适用 | 原生 range 触控；标签/读数常显 | 舞台内容即时更新 |
| 图表交互区（Flighty） | 折线 + 基线 + 当前读数 | 指针移动跟随最近点，出现竖向准星 | 轮廓；←→ 改变选中点 | 选中的点放大/显色 | 不适用 | 触摸点按图面读取；表格 `<details>` 作为等价通道 | 无动画描边/游标浮动 |
| 光标（custom） | 信号色小圆点 + 细环（fine pointer） | 链接：环放大到 34px + 中心点；项目/预览区域：环放大为实心信号色圆（56px）+ `OPEN` 标签；输入框：隐藏，使用原生 I-beam | — | 按压缩小到 0.86 | — | 不渲染，使用原生行为 | 取消缓动跟随与缩放过渡，直接定位；仍区分三种状态 |

**全局禁用原则**：按钮禁用时同时设置原生 `disabled`，不只用样式；不可用的动作不保留可点击状态。所有可交互元素的最小触控目标为 44×44px（内联正文链接除外，其行高 ≥44px）。

---

## 4. 动画时间与缓动规范

### 4.1 Token

所有 JS 动画与 CSS 动画引用同一套语义变量（定义于 `src/styles/tokens.css`，JS 需要时从 `src/lib/motion.ts` 读取同一组数值）：

| Token | 值 | 用途 |
|---|---|---|
| `--dur-instant` | `90ms` | 按压下沉、图标微缩、即时反馈 |
| `--dur-fast` | `160ms` | 链接下划线、颜色反转、小图标、关闭按钮 |
| `--dur-base` | `280ms` | 面板入场、accordion、卡片抬起、颜色主题过渡 |
| `--dur-slow` | `560ms` | 详情抽屉滑入、较大层次变化 |
| `--dur-cinematic` | `800ms` | 仅 Hero 标题遮罩进入（首行 delay 60ms + 两段 70ms 错峰，总时长约 1.0s） |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | 进入、展开、退出交互后的默认；绝大多数动效 |
| `--ease-in` | `cubic-bezier(0.55, 0, 1, 0.45)` | 退出、关闭、被替代的旧状态 |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | 循环往复、位置切换 |
| `--ease-snap` | `cubic-bezier(0.34, 1.25, 0.64, 1)` | 仅用于小范围状态确认（≤4px 或 ≤0.03 缩放）；不用于大面积或循环 |
| `--stagger-1` | `60ms` | 列表/标题行错峰 |
| `--stagger-2` | `90ms` | 预览数据点/节点错峰 |

规则：

- 同一个交互里进入用 `--ease-out`，退出用 `--ease-in`；禁止随机曲线与线性缓动（除必须匀速的无限轨道线/进度光带）。
- Hover 类过渡 ≤ 280ms；关闭类 ≤ 300ms；任何遮挡内容的打开动画 ≤ 560ms。
- 无限循环只在预览运行或滚动进度条等确有持续状态的元素上出现；运行条件包含「在视口内」；离开视口/失焦/关闭即移除动画。
- 只动 `transform`、`opacity`、`clip-path`、`stroke-dashoffset`、颜色类属性；不通过动画改 `width/height/top/left`。字体舞台的 `font-size/font-weight/letter-spacing` 是用户直接操作的结果，不是自动动画。
- 每个动画元素都先有完整的静止构图；不得让 opacity:0 成为内容存在的前提（`.reveal` 在 reduced-motion 与无 JS 状态下可见）。
- 不在滚动监听中调用 `getBoundingClientRect` 以外的布局写入；滚动与指针数据用 rAF 合并；监听统一 `passive: true`。

### 4.2 编排表

| 场景 | 属性 | 时长 | 缓动 / 错峰 | Reduced motion |
|---|---|---|---|---|
| Hero 三行标题进入 | 内层 `translateY(108%→0)`，外层 `overflow:hidden` | 800ms | `--ease-out`；行间 70ms；`delay 40ms` 起 | 直接显示，无遮罩位移 |
| Hero 鼠标视差 | 网格/弧线 `translate3d/rotate` | 无 CSS 过渡，rAF 插值约 0.08 | 即时跟随，带轻微阻尼 | 禁用，坐标固定 0 |
| Hero 滚动退场 | 标题 `translateY(-56px)` + opacity；背景 `translateY(34px)` + scale(1.04) | 随滚动连续 | 无额外缓动，进度即状态 | 禁用；标题/背景静止，仅进度条 |
| 区块 Reveal | `translateY(16px)` + opacity | 520ms | `--ease-out`；同组子项错峰 60ms | 全部即时可见 |
| 磁吸按钮 | `translate3d` | 松开 160ms | `--ease-out`；位移上限 4px | 禁用 |
| 自定义光标跟随 | 单个共享 `.cursor__positioner` 直接定位；内点与外环为同原点子元素（无 lerp、无分离坐标） | — | 无过渡；状态变化 160ms | 直接定位、无状态过渡/缩放 |
| 项目预览（运行态） | 见各区专属动画；由 `data-running` 控制 | 一次入场 400–900ms；持续部分循环 2.4–4.8s | 入场 `--ease-out`；循环 `linear` 或 `--ease-in-out` | 不运行，静态完整 |
| 预览按钮状态切换 | 背景/文字颜色 + 三角/暂停图标切换 | 160ms | `--ease-out` | 即时 |
| 筛选结果入场 | opacity + `translateY(10px)` | 320ms | `--ease-out`；每个卡片延迟 `i×40ms`，上限 160ms | 即时出现 |
| 索引卡片 Hover | 边框色、`translateY(-2px)`、箭头 `translateX(3px)` | 160ms | `--ease-out` | 仅颜色变化，无位移 |
| Field Notes 展开 | `grid-template-rows` + opacity | 300ms | `--ease-out` | 即时开合 |
| 详情抽屉进入 | 面板 `translateX(40px→0)` + opacity；遮罩 opacity | 560ms / 240ms | `--ease-out` | 无位移，即时 |
| 详情抽屉退出 | 面板 `translateX(28px)` + opacity；遮罩淡出 | 260ms / 220ms | `--ease-in`，结束后卸载 | 即时/短淡出 |
| 命令面板进入/退出 | `translateY(10px)+scale(.985)` + opacity | 280ms / 160ms | `--ease-out` / `--ease-in` | 无位移缩放 |
| 主题切换 | 颜色/边框/填充/描边颜色 | 280ms（表面）/ 160ms（控件） | `--ease-out` | 无位移；保留短时颜色淡化 |
| 路由 View Transition | 旧页淡出 160ms / 新页淡入 320ms | 见左 | `--ease-in` / `--ease-out` | 禁用，即时切换 |

### 4.3 Hero 到 Selected Works 的视觉衔接

Hero 底部是编号 `00` 的信号端点；一段橙/鼠尾草色 2px 纵线从 Hero 右栏向下延伸，进入 Selected Works 顶部的 `02` 标签，再由 `01` 项目行继续。滚动时 Hero 内容淡出而这条线留在视觉层，形成从「宣言」到「证据」的连续路径。线不拦截指针，不造成横向溢出。

### 4.4 `prefers-reduced-motion` 全量映射

- CSS：`@media (prefers-reduced-motion: reduce)` 将滚动行为设为 `auto`；移除 Hero/区块 reveal 位移；禁用 View Transition、Hero 位移动画与所有预览/循环动画；保留必要的颜色与焦点反馈（不做位移；主题/控件颜色可做不超过 280ms 的淡化）。
- JS：`useReducedMotion()`（监听媒体查询变化）；禁用鼠标视差、磁吸、光标缩放过过渡、自动预览播放；预览按钮禁用并说明原因；自动平滑滚动改为即时。
- 仍保留：主题切换、命令面板、筛选、详情、Demo 的全部功能；自动播放的预览以完整静止状态呈现。

---

## 5. 桌面端与移动端交互差异

断点：`≥ 1100px` 宽屏编辑布局；`720–1099px` 紧凑布局；`≤ 719px` 移动布局。指针能力单独通过 `(hover: hover) and (pointer: fine)` / `(hover: none), (pointer: coarse)` 判断，不用宽度猜测设备。

| 能力 | 桌面（mouse + keyboard） | 触屏 / 移动 | 键盘 / 辅助技术 |
|---|---|---|---|
| 光标 | 自定义点/环三种状态；输入框用原生 I-beam；不隐藏原生 focus 轮廓 | 不渲染自定义光标，使用系统行为，避免挡住阅读 | 焦点轮廓始终可见；`aria-current`/`aria-expanded` 同步 |
| 磁吸 | Hero/详情主要 CTA，≤4px | 禁用；用按压缩放反馈 | 禁用，不移焦点 |
| Hero 视差 | 鼠标驱动 `--mx/--my` | 固定构图 | 禁用；标题仍完整呈现 |
| 项目预览 | Hover / focus-within 播放，离开暂停；有 Play/Pause 按钮 | 进入视口自动播放 + 显式暂停/播放按钮；不要求悬停 | Focus 进入播放；按钮可键盘操作；reduced-motion 禁用播放并保持完整静态画面 |
| 导航 | 单行，当前项圆点 + 下划线 | 品牌行 + 可换行/横向排列的导航行；当前项下划线 | 原生链接可 Tab/Enter |
| 详情层 | 右侧抽屉，保留左侧背景遮罩；内容区独立滚动 | 全屏面板；关闭按钮吸顶；面板内容滚动；遮罩不滚动穿透 | 同一 DOM 顺序；焦点陷阱；Esc/关闭/遮罩三路退出 |
| 命令面板 | 居中浮层面板；分类胶囊横排；底部鼠标/键盘提示 | 接近全宽的纵向面板，`max-height: 86dvh`；胶囊横向滚动；结果整行可点按；输入 16px 防缩放 | 输入框 combobox；箭头/Enter；焦点限制在面板内 |
| 索引筛选 | 胶囊横排 + 搜索框 + 计数；卡片两列 | 胶囊可换行 + 搜索 + 计数；卡片单列；触控目标 ≥44px | 原生按钮 `aria-pressed`；`/` 聚焦搜索；结果计数 aria-live |
| Field Notes | 编号 + 标题 + 右侧加号单行；正文展开 | 标题可换行，加号固定右侧；整行可点 | 原生按钮 aria-expanded/controls |
| 表单单选/滑块 Demo | 鼠标 + 键盘均可；滑块有数值读数 | 16px 输入防缩放；滑块原生触控；主按钮满宽 | 显式 label、错误 `aria-describedby`；checkbox/radio 原生语义 |
| Hover-only 信息 | 禁止存在；Hover 仅增强 | 所有信息在默认/点按/展开状态可见 | 不依赖 hover，所有动作可键盘达成 |

触摸补充原则：

- 任何 hover 才出现的交互必须同时满足：① 默认静态可见完整信息；② 触屏有等价触发（进入视口播放、点按、展开或独立按钮）；③ 不依赖长按、双击或精确指针。
- `touch-action: manipulation` 用于按钮与卡片，减少 300ms 延迟；不阻止纵向滚动；不设置 `overflow: hidden` 于页面主体（仅打开模态时锁定背景）。
- 不以设备宽度决定交互；带触控板的笔记本仍可按键盘与硬件指针操作。

---

## 6. 技术实现方案

### 6.1 技术栈

- **React 19 + TypeScript 5 + Vite 8**：单页应用，声明式状态与类型安全的数据模型；无 UI 框架依赖，视觉与交互全部由本工程设计系统实现。
- **React Router 7（BrowserRouter）**：`/`、`/demo/:slug`、`*`；`viewTransition` 支持的路由使用 View Transitions，不支持时自然降级；查询参数用于筛选与详情深链。
- **纯 CSS 设计系统 + CSS custom properties**：主题、间距、字体、动效、明暗全由 token 驱动；没有运行时 CSS-in-JS。
- **SVG + CSS 动画**：全部项目预览与 Flighty/Attention 图表为内联 SVG/DOM，无图片依赖、无 Canvas 粒子、无动画库，首屏零额外网络请求。
- **字体自托管**：`@fontsource-variable/archivo`（标题与正文变量字体）、`@fontsource/instrument-serif`（斜体旁注）、`@fontsource-variable/jetbrains-mono`（数据与标签）。构建后由 Vite 打包，无 Google Fonts 运行时请求。
- **持久化**：`localStorage` 仅保存主题与 Demo 会话（XCPC、Ledgerline）；没有后端、账号或遥测。
- **测试**：Vitest（纯函数：筛选、URL 解析、权重与账本计算）；Playwright + 系统 Chrome（端到端、移动视口、键盘、reduced-motion、axe 可访问性）；`npm run build` / `tsc --noEmit` 验收。

### 6.2 代码结构（职责边界）

```text
src/
  main.tsx / App.tsx             入口、BrowserRouter、Theme/Site Provider、#page inert、命令面板与光标挂载
  data/projects.ts               项目登记表（唯一事实来源）
  data/categories.ts             分类定义与计数
  data/sections.ts               页面区域与快捷跳转元数据
  lib/
    urlState.ts                  分类/查询词/项目参数的解析与规范化
    filterProjects.ts            纯过滤/搜索函数
    palette.ts                   命令构造、分组、过滤与空状态数据
    attention.ts                 确定性注意力矩阵、因果掩码、归一化
    ledger.ts                    账本纯计算（合计、分类占比、校验）
    flighty.ts                   确定性票价序列与读图区间计算
    xcpc.ts                      题库、积分、进度计算
    motion.ts                    与 CSS 同步的缓动/时长常量
    theme.tsx                    主题 Provider、持久化、系统偏好监听
    scroll.ts                    平滑滚动、回顶、reduced-motion 判断
    platform.ts                  平台快捷键标签
  hooks/
    useInView.ts                 IntersectionObserver 封装（可断开/一次性）
    useMediaQuery.ts / useReducedMotion.ts
    usePersistentState.ts        localStorage 安全读写 + 跨标签同步
    useActiveSection.ts          当前区域
    useFocusTrap.ts              弹层焦点陷阱
    useScrollLock.ts             引用计数滚动锁定（仅模态）
    useHeroMotion.ts             Hero 唯一 rAF/监听域
    useCustomCursor.ts           光标启用判定/状态机/rAF/按压/清理（统一 Hook）
    useGlobalShortcuts.ts        唯一全局和弦 Ctrl/⌘+K（IME/重复键/defaultPrevented 防护）
    useRouteLifecycle.ts         跨页滚动归零、main 聚焦、模态框焦点避让
  context/SiteContext.tsx        命令面板开关、触发焦点记录；调用 useGlobalShortcuts
  components/
    Cursor.tsx                   光标 Hook 的纯渲染层（ring/dot/label）
    Magnetic.tsx                 克制的磁吸包装
    SiteHeader.tsx / ScrollProgress.tsx / ThemeToggle.tsx / Icons.tsx
    Hero.tsx / Reveal.tsx
    SelectedWorks.tsx / ProjectCard.tsx / previews/{Flighty,Xcpc,Attention,Ledger,Typefield}Preview.tsx
    ProjectIndex.tsx / ProjectMark.tsx
    FieldNotes.tsx / SiteFooter.tsx
    ProjectDetailLayer.tsx       对话框、焦点陷阱、关闭、来源与入口
    CommandPalette.tsx           combobox 命令面板与键盘导航
    DemoChrome.tsx               DemoIntro / DemoFooter
  routes/
    HomePage.tsx                 Hero → Works → Index → Notes → Colophon + 详情层
    DemoPage.tsx                 根据 slug 选择 Demo；错误 slug → NotFound
    demos/FlightyDemo.tsx / XcpcDemo.tsx / AttentionDemo.tsx / LedgerDemo.tsx / TypefieldDemo.tsx
    NotFoundPage.tsx
  styles/
    tokens.css                   颜色/字体/间距/动效/断点
    base.css                     reset、排版、focus、按钮、工具类
    chrome.css                   header、theme、palette trigger、cursor、progress
    hero.css                     Hero 布局与动效
    home.css                     sections、works、index、notes、footer
    previews.css                 五块数据板的专属图形与运行态动画
    overlays.css                 命令面板、项目详情抽屉
    demos.css                    五个 Demo 与 404
```

仓库根目录另有：

```text
tests/unit/                      Vitest 纯函数测试（7 文件）
tests/e2e/                       Playwright + axe 端到端测试（12 个 spec 文件 + helpers）
docs/                            交互规范、实施计划、QA 报告、截图
scripts/capture-screenshots.mjs 可复现的最终截图采集脚本（英文 21 张 + 中文 17 张）
```

### 6.3 数据与 URL 流

- **数据登记表**：每个项目包含 `slug/title/category/tagline/summary/intro/interaction/stack/status/updated/updatedSource/artAlt/githubQuery/paletteKeywords`；所有页面从同一对象取数，不重复写死项目文案或计数。分类计数由 `projects.filter` 计算。
- **URL 是深链与筛选持久化的来源；本地状态保证击键不被导航调度拖慢**：`useSearchParams` 读取 `category`、`q`、`project`；非法分类回落 `all`，非法项目忽略。筛选状态在 HomePage 内先同步更新并立刻过滤，再以 `replace: true` 镜像到 URL；不把自己的 URL 更新回写输入框，避免 React Router transition 导致快速击键丢字；仅在挂载（直链）与 `popstate`（浏览器前进/后退）时从 URL 同步本地筛选。详情打开/关闭使用替换式导航并保留筛选条件，不改变滚动位置。E2E 用 12 次连续快速键入回归验证。
- **真实链接**：项目打开使用带真实 `href` 的 `<a>` 并拦截为增强（可复制 URL，刷新恢复）；详情 Live Demo 使用 React Router `<Link to="/demo/:slug">`；GitHub 使用真实 `https://github.com/search?q=...&type=repositories` 并新标签打开；页脚 GitHub 指向 `https://github.com/`。无 `href="#"`。

### 6.4 弹层、焦点与 `inert`

- `App` 结构：`<div id="page" inert={paletteOpen}>` 包裹路由；`<CommandPalette />` 与 `<Cursor />` 位于其外。命令面板打开时整页不可聚焦/点击，焦点限制在面板。
- 详情层位于 HomePage 内；打开时给整个 `.page-home` 容器加 `inert`，同时以 `role="dialog" aria-modal` + JS 焦点陷阱 + 背景遮挡保证。打开时保存触发元素（由打开函数显式传入，避免浏览器未聚焦链接导致丢失），关闭时若仍 connected 则 `.focus()`；否则回落到同 slug 的 `[data-project-trigger]` 或 `.brand`。`#page` 由 App 在命令面板打开时统一设为 `inert`。
- 统一 `useFocusTrap(ref, active, onEscape)`：监听 `keydown`，`Escape` 调关闭；`Tab` 时计算容器内可聚焦元素集合（排除 disabled、inert、tabindex=-1、隐藏元素），首尾循环；焦点异常移出时拉回。仅顶层弹层活动时启用。
- 滚动锁定仅用于打开弹层时：在 `document.documentElement` 添加 `.is-scroll-locked`（`overflow: hidden`），`scrollbar-gutter: stable` 预防横向跳动；关闭时完整移除并保持原滚动位置。普通页面没有任何滚动锁定、滚轮拦截或自定义滚动条。
- 详情退出动画由组件内部 `presence` 状态控制：`?project` 清空后立即恢复焦点与滚动、切到 `closing`，约 290ms 后卸载；`Esc` 由捕获阶段的 `useFocusTrap` 消费并阻止冒泡，防止同时触发其他层。
- **跨页生命周期**：`AppShell` 中的 `useRouteLifecycle` 仅在 pathname 变化时动作——无 hash 的跨页导航把滚动归零并聚焦新页 `<main id="main" tabindex="-1">`；带 hash 的导航不抢滚动；若 rAF 时已有模态框在接管焦点（如从 Demo 返回案卷），不抢焦点。主题 Provider 位于 Router 之外，跨页保持。命令面板跳转同页 section 后聚焦目标 section（`tabIndex=-1`），不留焦点在 `body`。
- **全局快捷键归属**：`useGlobalShortcuts` 只绑定 `Ctrl/⌘+K`（输入框内也生效，`preventDefault` 防误输入，忽略 IME/重复键/被其他处理器消费的事件）；`/` 归 `ProjectIndex` 且主动避开输入框、弹层与 `inert`；弹层内 `↑↓/Enter/Esc/Tab` 归 `CommandPalette` 与其 `useFocusTrap`。

### 6.5 光标与磁吸实现

- `useCustomCursor`（统一 Hook）+ `Cursor`（仅渲染）：仅当 `(hover: hover) and (pointer: fine)` 且不匹配 `(pointer: coarse)` 时启用；MediaQuery 变化会重新判定，触屏自动关闭（不渲染、不隐藏原生光标）；`html.has-custom-cursor`。初始 `data-cursor-state="hidden"`，直到第一次真实指针移动才显示。单次 `pointermove` 直接写入共享 `.cursor__positioner` 的 `transform`；内点与外环是该原点下的绝对定位子元素，**同心由结构保证**，没有 lerp/独立坐标，也不会因状态缩放产生平移偏移。`pointerover` 通过事件委托判断 `[data-cursor]` 或 `a,button,label,summary`；禁用控件与输入框检测到时设置 `hidden`（禁用控件还原原生 `not-allowed`，输入框还原 I-beam）。`pointerdown/up` 切换 pressed；`pointerleave`/失焦/页面隐藏隐藏；卸载时完整解绑并移除根类名。仅使用 transform，不触发布局。
- `Magnetic`：包装器 `pointermove` 计算相对中心偏移，`clamp(0.16 × offset, ±4px)`，写入子元素 `style.transform`；`pointerleave`、失焦或 `reducedMotion` 时清零；粗指针直接跳过。按钮自身按压/反相状态由 CSS 管，二者互不覆盖。

### 6.6 预览引擎

- `ProjectCard` 管理 `hovered / focused / isCoarse / inView / manual ('play'|'pause'|null) / reducedMotion`，派生 `running`；通过 `data-running` 属性交给 CSS 控制所有子动画。CSS 只定义 `[data-running="true"]` 下的动画，因此暂停/离屏 = 属性为 false = 完全无动画。
- 五个预览组件均为纯展示（`aria-hidden` 艺术区），JSON 文案与数据全部静态；动画仅作用于 transform / opacity / stroke-dashoffset / color；无 JS setInterval 循环，无 requestAnimationFrame 渲染循环，无布局读写。
- 触屏：`isCoarse = matchMedia('(hover: none), (pointer: coarse)').matches`；`inView` 由每卡 `useInView` 的 IntersectionObserver 维护（卸载即断开）；进入视口自动播放；手动暂停在视口内保留，离开后重置。
- 键盘：`focusin/focusout` 更新 `focused`；播放按钮是原生 `<button>`，可在焦点进入播放按钮时切换；reduced-motion 时按钮 `disabled`。
- 详情与索引卡片复用同一 `ProjectArt` 组件（索引卡片用轻量 `ProjectMark` 小标记，不重复重动画），详情中 `running = inView && !reducedMotion`；可暂停按钮同样提供（或通过系统 reduced-motion 关闭）。

### 6.7 性能与可访问性预算

- **首屏**：无加载遮罩、无阻塞字体（`font-display: swap` 由 fontsource 提供）；JS 入口实测 gzip 约 121KB、CSS 约 29KB（不使用动画库）；字体子集自托管，页面总图片请求 0；首页 DOM 节点少于 1,500。
- **动画**：只使用合成层友好属性与 SVG stroke；不在滚动回调中写布局；一个 rAF 循环（光标）+ 一个滚动 rAF；所有窗口监听 `passive`；IntersectionObserver 断开清理。预览动画在离屏/暂停/减少动效时不运行。
- **无障碍**：语义地标 `header/nav/main/section/footer`；每节有可读标题；Skip link；所有表单有 label、错误信息通过 `aria-describedby`；按钮、筛选、折叠、checkbox、滑块用原生或完整 ARIA 模式；弹层焦点陷阱与还原；对比度达到 WCAG AA（浅色墨 #12120F on #EEEAE0；深色 #ECEFE7 on #111411；信号橙只用于大号字/图形/深色字对比，正文按钮不依赖低对比橙字）；axe 扫描 0 serious/critical。
- **触控目标**：≥44px；iOS 输入字号 16px；不依赖 hover；不设置 user-scalable=no；不禁用缩放。
- **减少动效**：CSS + JS 双通道（见 4.4）；`prefers-reduced-motion` 的 E2E 与对比度/axe 一起验证。
- **无 JS / 不能运行**：本站为 CSR 应用，不承诺无 JS 交互；但所有内容在 React 渲染后立即可读，无必需加载动画；错误路径显示 404 而非空白。

### 6.8 数据诚实与外部链接声明

| 数据 | 来源 | 展示规则 |
|---|---|---|
| 项目名称、介绍、技术栈、状态、更新时间 | `src/data/projects.ts`（本仓库项目登记表） | 详情页显示 `Prototype` 与 `19 Dec 2026 · project register`，脚注说明为本地登记，不是实时遥测 |
| 分类计数、结果总数 | 由项目登记表运行时计算 | 不写死 |
| Flighty 价格、航线 | `src/lib/flighty.ts` 确定性生成（固定基准 + 规则） | 所有出现位置标 `Preview · Demo data` / `No live fares`；不显示「实时」「已确认」等词；不提供支付/预订操作 |
| XCPC 题目、积分、进度 | 原创占位 Demo 集，初始状态 + 用户本地勾选 | 标明 `Demo set · local only`、不连接 OJ；localStorage 仅本机 |
| Attention 权重 | `src/lib/attention.ts` 确定性规则生成并按行归一化 | 标明 `Illustrative weights — not a live model`；不声称真实模型输出或研究结论 |
| Ledgerline 账本 | 演示周样例 + 用户本地添加 | 标明 `Sample week · local demo · CNY`；不连接银行/支付 |
| Typefield 排版 | 用户输入 + 本地规则 | 标明无上传、无模型、规则驱动 |
| GitHub 入口 | 已提供的真实项目仓库地址：**未提供** | 采用真实可访问的 `github.com/search?q=...&type=repositories`，入口文字与 aria-label 明确为 `GitHub search`；详情页脚注解释「当前构建未绑定 canonical repo，打开的是 GitHub 搜索」。日后只需替换登记表中的 `githubUrl` / `githubLabel` 即可升级为仓库直达，不需要改组件 |
| 博客/联系方式/社交账号 | 未提供 | 不编造；Field Notes 是站内工作札记，Colophon 不含虚构邮箱/社交账号 |

### 6.9 测试与验收计划

| 层级 | 工具 | 覆盖 |
|---|---|---|
| 单元 | Vitest | 分类/搜索/URL 解析、palette 分组与空状态、Flighty 序列/区间、Attention 行归一化与因果掩码、Ledgerline 合计与校验、XCPC 进度/积分 |
| E2E | Playwright + Chrome | 首屏标题与无加载遮罩；Hero 视差/滚动退场/进度；导航 active；五项目卡片 hover/focus/触屏播放/暂停/reduced-motion；详情打开/ESC/背景/关闭/焦点陷阱/焦点还原/URL/来源/双入口；索引筛选/搜索/计数/URL 刷新恢复/清除/空状态；命令面板快捷键/搜索/分类/方向键+Enter/跳转/GitHub/主题/空状态/焦点；主题持久化与系统偏好；Notes 折叠；五个 Demo 的完整功能循环（含 localStorage 持久化与 Reset）；404；移动端视口与触屏等价；`prefers-reduced-motion`；axe 扫描 |
| 静态 | `tsc --noEmit`、`vite build` | 类型、构建、产物检查 |
| 视觉 | Playwright 截图 | 1440×1000 桌面、390×844 移动；浅色/深色；详情、命令面板、五个 Demo；英文/中文；输出到 `docs/screenshots/`（中文在 `zh/`）并人工复核溢出、遮挡、层级 |

**完成定义**：以上测试与构建全部通过；需求逐条映射到实现；没有 `href="#"`、空事件、仅装饰按钮、无来源数据或不可达的 GitHub 假链接；QA 报告记录真实命令输出与截图路径。

---

## 7. 需求映射速查

| 验收项 | 实现位置 | 自动化验证 |
|---|---|---|
| 全局光标 / 磁吸 / 鼠标驱动背景 / 状态 / 当前区 / 进度 / 过渡 / token | `Cursor`、`Magnetic`、`Hero`、`SiteHeader`、`tokens.css` | `home.spec.ts`、`motion.spec.ts` |
| Hero 记忆点 / 无强制加载 / 无随机粒子 | `Hero.tsx` + `hero.css` | `home.spec.ts` |
| Flighty / XCPC / AI / 工具 专属悬停 | `previews/*` + `ProjectCard` | `previews.spec.ts` + 截图 |
| 详情层完整交互 | `ProjectDetailLayer` | `detail.spec.ts` |
| 命令面板全部要求 | `CommandPalette` + `palette.ts` | `palette.spec.ts` |
| 索引筛选 / 搜索 / URL 恢复 | `ProjectIndex` + `urlState.ts` | `index.spec.ts` |
| 滚动显现 / 衔接 / 视差 / 不劫持 / 离屏暂停 | `Reveal`、`Hero`、`ProjectCard`、`ScrollProgress` | `home.spec.ts`、`previews.spec.ts` |
| 主题切换 / 持久化 / 系统偏好 | `ThemeProvider`、`tokens.css`、`index.html` 启动脚本 | `theme.spec.ts` |
| 质量：所有按钮真实、链接真实、a11y、reduced motion、性能 | 全域 | `demos.spec.ts`、`a11y.spec.ts`、`motion.spec.ts`、构建预算 |
| 五套 Live Demo | `routes/demos.tsx`、`lib/*` | `demos.spec.ts` |
