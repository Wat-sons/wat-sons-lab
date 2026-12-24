import {
  LEGACY_PROJECT_SLUGS,
  PROJECTS,
  PROJECT_BY_SLUG,
  type Project,
  type ProjectSlug,
} from '../data/projects';
import type { Locale } from './locale';

type ProjectZhCopy = Pick<
  Project,
  | 'description'
  | 'useCase'
  | 'summary'
  | 'background'
  | 'problem'
  | 'interaction'
  | 'statusDetail'
  | 'statusNote'
  | 'previewNote'
  | 'updated'
  | 'updatedSource'
  | 'artAlt'
  | 'demoTitle'
  | 'demoBlurb'
  | 'demoDataNote'
  | 'previewLabel'
  | 'githubNote'
  | 'verificationNotes'
>;

const REGISTER_SOURCE_ZH = 'WAT—SONS / LAB 项目登记表 · 2026 年 12 月 24 日核对';

const PROJECT_GITHUB_NOTE_ZH =
  'Stars、Forks、主要语言与最近推送时间来自公开的 GitHub REST API，并在本地缓存 6 小时；请求失败时显示已核对的登记表快照。此页面不会发送任何令牌。';

const PARENT_GITHUB_NOTE_ZH =
  '源码位于 Wat-sons.github.io 仓库的 quiz/ 子目录。下面的 GitHub 信号描述的是这个父仓库，而不是一个独立的 Study Archive 仓库。';

const LAB_GITHUB_NOTE_ZH =
  '这项研究没有独立仓库，它属于本登记表本身。源码链接会打开本站公开仓库里的演示组件。';

const ARCHIVE_GITHUB_NOTE_ZH =
  '这条档案指向此前的个人主页仓库，仅用于保留来历；当前主站是 WAT—SONS / LAB。';

const ZH_COPY: Record<ProjectSlug, ProjectZhCopy & { paletteKeywords: string[] }> = {
  flightly: {
    description: '空中旅行手札 —— 带原创领航员 AERO 的个人机票价格观测手记。',
    useCase:
      '跟踪五条国内单程航线，阅读已存票价观测，在一个很小的监测集合里读手札。它是个人观测手记，不是订票引擎。',
    summary: '一套只给一个人使用的机票价格手札：二十岁出头的年轻领航员 AERO、机场舷窗与跑道、超大 FLIGHTLY 字标、实时航线图集、真实航线信息条与采集日志。',
    background: [
      'Flightly（AERIAL JOURNAL / 空中旅行手札）是一套只给一个人使用的机票价格观测手记。它从一个很小的疑问开始：追踪机票价格，能不能更像在读一本旅行手札，而不是在管理一个仪表盘？Vol. 02/02.1（2026 年 12 月）把首屏做成一页航空杂志：超大 FLIGHTLY 字标、粗体中文主标题，以及坐在机场舷窗边、望着塔台与跑道的年轻领航员 AERO——二十岁出头、深栗棕长发、白色耳机、白/海军蓝飞行夹克。她下方是一条白色真实航线信息条，显示航线、日期、最新观测价与 AERO 读价；再往下是本地 SVG 世界地图与已采价格历史。五个插画状态（Hero、整理航线、读价分析、加载、空态）全部来自同一张欢迎母版，Boot 加载角色与主页为同一位 AERO、同一年龄感与画风。',
      '定时采集器通过飞猪 FlyAI 官方 MCP/CLI 把票价观测写入仓库里的 JSON 与 JSONL 文件，前端只读取已经存下来的数据。没有服务器、数据库或登录。它是给一个人用的观测仪器，不是订票平台。',
    ],
    problem: [
      '票价历史通常以一面搜索结果墙的形式出现：价格在那里，但决策的形状不在。Flightly 把监测范围保持得很小，让已采集的票价可以被放在一起阅读——最近观测、目标价、历史最低价与采集日志。',
      '还没有观测时，它显示空状态，而不是编造一条曲线。FlyAI 有时会返回暂无直飞票源；采集器会保留上一条真实观测并标记近期失败。在最近记录的窗口里，约一半采集尝试成功——所以这里的「live」指一个仍在运行的实验，而不是稳定在线的承诺。',
    ],
    interaction: [
      '在真实的 Flightly 中，点击航线、票价标签或白色信息条上的「查看航线」即可打开航线档案；地图高亮、下方价格图与全部航线对比会一起移动。AERO 在航线工作室与价格分析里做读价助手，只陈述已存观测。目标价先在本地草稿里修改，再导出 routes.json 供下一次定时采集读取。设置里可以切换 English / 中文，并查看数据健康状态；浏览器里不保存任何 GitHub 令牌。那条白色信息条不是搜索框：它读取已存数据，也不提供订票。',
      '本登记表现在展示来自线上 Vol. 02.1 Aerial Journal 的最新真实截图——AERO 机场舷窗首屏、航线工作室与价格分析——截取于 2026 年 12 月 24 日。Hero 白色信息条里是真实数据；AERO 手中的登机牌是插画道具，细字不承载真实票价。你可以在封面切换这些真实页面，或在案卷中打开完整截图画廊。截图是静态的，不是实时控件；真实应用请从在线项目按钮打开。',
    ],
    statusDetail: '公开应用 · GitHub Pages',
    statusNote: '真实应用持续采集，但采集有成功也有失败；本登记表展示真实界面截图，真实应用从外部打开。',
    previewNote: '线上 FLIGHTLY — AERIAL JOURNAL Vol. 02.1 的最新真实截图（年轻 AERO 机场舷窗首屏、同一母版五状态、真实航线信息条、航线工作室、价格分析），截取于 2026 年 12 月 24 日。截图为静态；真实应用从外部打开。',
    updated: '2026 年 12 月 24 日',
    updatedSource: REGISTER_SOURCE_ZH,
    verificationNotes:
      '已核实：线上应用、5 条配置航线、截至 12 月 24 日 19:31 快照的 364 条航线观测（其中 TYN → FOC 228 条）、FlyAI 来源、51 项采集器测试通过，以及来自线上站点的 Vol. 02.1 真实截图——加载、主页、整理、读价与空态插画全部来自同一张年轻 AERO 母版。缺口：采集尝试仍不稳定（最近 200 次中 134 次成功）；目标价提醒未在线上触发；前端没有自动化 E2E；旧演示与 repo About 可能仍停留在 Aerial Journal 之前。',
    artAlt: 'FLIGHTLY — AERIAL JOURNAL 总览的真实截图：年轻 AERO 机场舷窗、超大 FLIGHTLY 字标与真实航线信息条。',
    demoTitle: '页内票价场',
    demoBlurb: '一块紧凑的模拟票价看板。用机场节点切换航线，点击某一天读取生成的模拟票价，并比较曲线。真实项目使用已采集的观测数据。',
    demoDataNote: '页内模拟 · 演示数据 —— 不是 Flightly 已采集的票价',
    previewLabel: '真实截图 · AERIAL JOURNAL · 机场舷窗 Hero · 航线工作室 · 价格分析',
    githubNote: PROJECT_GITHUB_NOTE_ZH,
    paletteKeywords: ['航班', '旅行', '机票', '票价', '价格', '机场', '航线', '观测', '追踪', '看板', '航空', '空中旅行手札', '手札', '领航员', '二次元', '插画', '动画', '舷窗', '跑道', '塔台', '年轻'],
  },
  'study-archive': {
    description: '两个题库，一处安静刷题的地方。',
    useCase:
      '复习课程题库：练习单选、多选与判断，交卷式自测，错题本，导入本地 DOCX/XLSX 题库。学习进度只保存在浏览器。',
    summary: '一个本地优先的刷题小站：两个题库共 446 题，配有练习模式、交卷式自测、错题本与 DOCX/XLSX 导入。',
    background: [
      'Study Archive 是一个藏在 Wat-sons.github.io 仓库 quiz/ 子目录里的个人学习空间。它包含两个题库：区块链期末刷题（100 道单选题，覆盖七个模块）与习思想自测题库（346 题：198 道单选、140 道多选、8 道判断，覆盖 18 章）。',
      '它是没有账号、服务器或框架的纯静态站点：原生 JavaScript、本地字体与图标、Service Worker 离线缓存、localStorage 保存进度。题库是课程复习材料，不是官方试卷；应用也不宣称自己是官方题库。',
    ],
    problem: [
      '复习适合短循环：看题、作答、读原因，再回到错过的题。Study Archive 把这个循环留在本地、立即响应：单选与判断点击即判，多选确认后才给反馈，答错的题会进入错题本，你可以只看错题或重做一轮。',
      '第二个问题是归属：导入新的 DOCX 或 XLSX 题库时，文件只在浏览器内解析，随后存进 localStorage，不上传。重新开始会清空作答与错题，但保留导入的题；另一个动作只移除导入内容。代价是进度只属于当前浏览器——没有账号，也没有跨设备同步。',
    ],
    interaction: [
      '在真实应用中，选择题库、按模块筛选，进入练习模式，或切到交卷式自测并提交查看成绩与分类明细。错题本会记录错题并支持重做；DOCX/XLSX 模板可在本地导入；首次联网后，PWA 可离线打开。完整应用只差一次点击。',
      '本登记表现在展示真实 Study Archive 的截图——题库目录、区块链练习作答后的界面（含解析与来源）、考试模式与错题本视图——截取于 2026 年 12 月 20 日。封面可切换真实页面，案卷里有完整截图画廊；真实应用从外部打开。',
    ],
    statusDetail: '静态 PWA · GitHub Pages',
    statusNote: '纯静态应用已上线；进度与导入只保存在各自浏览器，无账号、无服务器，也不是官方考试。本登记表展示真实截图；真实应用从外部打开。',
    previewNote:
      '线上 Study Archive 的真实截图（题库首页、作答后的练习界面、考试模式、错题本），截取于 2026 年 12 月 20 日。截图中是真实题库内容；应用从外部打开。',
    updated: '2026 年 12 月 20 日',
    updatedSource: REGISTER_SOURCE_ZH,
    verificationNotes:
      '已核实：线上 hub 与两个题库、2 个题库 / 446 题、练习模式、交卷式自测、错题本、XLSX 在线导入、离线重载与 9 项 smoke tests。缺口：考试没有计时；hub 首次加载请求 /sw.js 会产生 404；xisi 导入后计数标签不更新；Word 竖线格式导入会错位；xisi 没有解析。',
    artAlt: 'Study Archive 题库目录真实截图：两个真实题库——区块链期末刷题 100 题、习思想自测题库 346 题——以及本地学习进度。',
    demoTitle: 'Study Archive 真实截图',
    demoBlurb: '来自线上 Study Archive 的真实截图：题库目录、作答后的练习、考试模式与错题本。完整题库在真实应用里。',
    demoDataNote: '真实截图 · 2026 年 12 月 20 日 —— 真实应用从外部打开',
    previewLabel: '真实截图 · 题库目录 · 练习 · 考试 · 错题本',
    githubNote: PARENT_GITHUB_NOTE_ZH,
    paletteKeywords: ['刷题', '题库', '考试', '错题本', '学习', '自测', '导入', '离线', 'PWA', 'study'],
  },
  'xcpc-vp-tracker': {
    description: '让练习变得可见。',
    useCase:
      '记录 XCPC 虚拟赛进度：每场比赛一张卡、每道题一块方格、Codeforces VP 标记与本地进度。它是个人工具，不是在线评测。',
    summary: '一个建立在 XCPC-Solutions 题解档案之上的个人虚拟赛（VP）打卡面板。',
    background: [
      'XCPC-VP-Tracker 是用于 XCPC 虚拟赛（VP）的个人可视化面板。它把原本散落在 XCPC-Solutions 各个目录里的赛站与题解链接收拢起来，再在上面加一层本地进度：每张卡片是一场比赛，每个题号是一块方格，并为下一场 VP 留出清晰的入口。',
      '当前展示的数据是 2026 年 10 月 1 日快照：160 张卡片、1,344 个跟踪题位、40 场 VP、585 个已过题位。审计发现一张重复比赛卡与一个示例目录被算进了真实赛事，因此这些数字在数据清理前标为暂定。带 VIRTUAL 标记的 Codeforces 提交可以勾选比赛；手动状态保存在浏览器里。',
    ],
    problem: [
      '题解档案本身不是训练计划：散落的目录不会告诉你打过哪些比赛、已过了哪些题，以及下一场该试什么。XCPC-VP-Tracker 把这些材料变成一面可筛选的墙，并补上一层真实的进度模型。',
      '难点在证据。Codeforces 的排行榜不返回 VP 选手，所以面板改为读取每条提交里的 participantType：VIRTUAL 才算，PRACTICE 不算。QOJ 同步是本地脚本，尚未接入页面；进度默认只保存在浏览器里，除非你手动导出备份。',
    ],
    interaction: [
      '在真实面板中，点击赛站卡片展开题目，点击题号方块循环切换「未做 → 已过 → 待复习」，按赛制、年份或状态筛选，并把本地进度导出 / 导入为 JSON。Codeforces 同步由仓库脚本完成；面板不连接在线评测系统。',
      '本登记表现在展示线上 NEON ARENA 的真实截图——首屏、玩家面板与成就、160 条比赛档案，以及展开后的真实题目矩阵（#159，9/9，CF 自动勾选）——截取于 2026 年 12 月 20 日。数据仍是 2026-10-01 快照，保持暂定；真实页面从在线项目按钮打开。',
    ],
    statusDetail: '快照页面 · GitHub Pages',
    statusNote: '页面已上线，但数据是 2026-10-01 的快照，尚待清理；本登记表展示该快照页的真实截图，不是实时评测或 CF 同步。',
    previewNote: '线上 NEON ARENA 页面的真实截图（首屏、玩家面板、比赛档案、展开的 9/9 已过矩阵），截取于 2026 年 12 月 20 日。数据仍为 2026-10-01 快照，含暂定项。',
    updated: '2026 年 12 月 20 日',
    updatedSource: REGISTER_SOURCE_ZH,
    verificationNotes:
      '部分核实：页面与交互可用，但审计发现重复比赛卡（160 张卡实际 159 个不同赛事）、示例目录被当成真实赛事、手动取消 VP 刷新后会复位、重置后刷新又自动预填、QOJ 同步尚未接入、计数混合了官方题数与个人题位。升入前两席前应先刷新快照并修复这些问题。',
    artAlt: 'XCPC-VP-Tracker NEON ARENA 面板真实截图：玩家面板、160 场比赛、40 场已 VP、585 已过（真实快照）。',
    demoTitle: '页内练习样本',
    demoBlurb: '十道题的进度模型样本：勾选方格、按状态筛选、重置，并让进度留在这个浏览器里。占位数据——不是真实面板的数据集。',
    demoDataNote: '页内研究 · 10 道占位题 —— 未连接评测系统',
    previewLabel: '真实截图 · NEON ARENA · 玩家面板 · 比赛档案 · 题目矩阵',
    githubNote: PROJECT_GITHUB_NOTE_ZH,
    paletteKeywords: ['算法竞赛', '竞赛', '虚拟赛', '刷题', '题目', '题集', '练习', '训练', '积分', '轨迹', '赛站', '打卡', 'xcpc'],
  },
  'food-price-radar': {
    description: '三个品牌，一条自己定的白菜线。',
    useCase:
      '盯着 SMZDM 好价爆料里的麦当劳、肯德基、塔斯汀团购，对照自己设定的价格线与重点规格，然后读一份静态快照报告。不是官方菜单价，也不是实时数据流。',
    summary: '一个给麦当劳、肯德基、塔斯汀团购好价做的个人价格雷达：SMZDM 爆料、SQLite 价格底表与 GitHub Pages 静态报告，由 GitHub Actions 更新。',
    background: [
      'Food Price Radar 是一个个人数据工具，只回答一个具体问题：麦当劳、肯德基、塔斯汀的团购里，有没有低于我愿意接受的价位的？它通过关键词矩阵搜索 SMZDM 好价接口，按标题识别品牌，再套用个人价格线、重点规格、折扣阈值与同款低价检查。',
      '项目以 GitHub Actions 工作流运行：扫描、把价格存进 SQLite、生成自包含 HTML 报告并发布到 GitHub Pages。2026-12-20 21:16 CST 的快照显示：最近 24 小时提醒 5 条、在库可比较 866 份，麦当劳 / 塔斯汀 / 肯德基分别为 335 / 275 / 256 条。它是一份静态快照，不是实时看板。',
    ],
    problem: [
      '官方 App 并不向个人开放抓取：美团、抖音有登录墙、验证码与反爬；因此项目改用 SMZDM 的公开好价爆料流，它聚合美团、抖音、淘宝、京东的团购线索。价格是爆料人在发帖时的实付价，可能过期，也可能随城市和账号浮动。',
      '这个选择带来诚实的边界：没有官方菜单流、没有城市或门店维度、没有标准化跨品牌比价、没有价格趋势图。工作流实际运行频率也低于 README 写的「每小时」：12.5 天里 30 次定时运行，平均间隔 9.8 小时。历史存放在 Actions Cache 中；缓存被清，同款低价也会重置。线上是只读静态报告；阈值设置只在本地运行。',
    ],
    interaction: [
      '在真实工具里，线上页面是静态快照报告：本轮命中、重点款、最近提醒与最近抓到的团购，每个卡片链接回 SMZDM 原帖。本地运行 python serve.py 会打开阈值设置页，并可把配置提交回 GitHub。通知（webhook、邮件、Windows toast）在代码里存在，但审计中未真实触发；线上报告也不宣称已送达。',
      '本登记表现在展示真实报告的截图——首屏、今日白菜价、三品牌专区、团购档案与价格规则——截取于 2026 年 12 月 20 日。这是一份静态快照，没有趋势图、门店筛选或跨品牌比价；真实报告从在线项目按钮打开。',
    ],
    statusDetail: '静态快照报告 · GitHub Pages',
    statusNote: '线上是静态报告快照，不是实时监测。本登记表展示该快照报告的真实截图。',
    previewNote:
      '线上 Deal Radar 静态报告的真实截图（首屏、今日白菜价、品牌专区、团购档案、价格规则），截取于 2026 年 12 月 20 日。报告没有趋势图、门店筛选或跨品牌比价。',
    updated: '2026 年 12 月 20 日',
    updatedSource: REGISTER_SOURCE_ZH,
    verificationNotes:
      '已核实：线上静态报告、真实 SMZDM 团购数据、三个品牌、2026-12-20 21:16 CST 快照的 5 条 24h 提醒 / 866 份在库可比较、真实 GitHub Actions 运行。缺口：不是官方菜单；没有城市/门店、趋势图或标准化跨品牌比较；30 次定时运行平均间隔 9.8 小时，并非每小时；没有测试；README 阈值与「每小时」文案需要修正；通知投递未实测；历史依赖 Actions Cache。',
    artAlt: 'Deal Radar 报告真实截图：今日团购好价、三品牌导航与真实 SMZDM 来源价格。',
    demoTitle: 'Deal Radar 真实截图',
    demoBlurb: '来自线上静态报告的真实截图：今日白菜价、品牌专区、团购档案与价格规则。真实报告从外部打开。',
    demoDataNote: '真实截图 · 2026 年 12 月 20 日 —— 静态快照报告，不是实时流',
    previewLabel: '真实截图 · 首屏 · 今日白菜价 · 品牌专区 · 团购档案 · 价格规则',
    githubNote: PROJECT_GITHUB_NOTE_ZH,
    paletteKeywords: ['团购', '快餐', '麦当劳', '肯德基', '塔斯汀', '白菜价', '价格', '优惠', '监测', '食品', 'deal', 'radar'],
  },
  'attention-atlas': {
    description: '一张句子往哪里看的图。',
    useCase: '一张用来解读注意力权重的阅读台：选一个源词元，换一个注意力头，看说明性权重流向哪里。',
    summary: '一张用来解读注意力权重的阅读台：选一个词元，换一个注意力头，看权重流向哪里。',
    background: [
      'Attention Atlas 是一项独立研究：让注意力权重变得可读，而不是变成装饰。它把一张很小的注意力矩阵当作一件编辑对象——有限的几个词元、一个选中的注意力头，以及一行可以从两个方向阅读的权重。',
      '这里的数值是依照小型确定性规则、为每个示例句子计算出的说明性权重。它们不是训练好的语言模型的输出，也不对任何真实模型的行为作出断言。',
    ],
    problem: [
      '热力图只能说明权重存在，却教不会人怎么读它。这项研究追问：选中的那个词元在看什么？换一个注意力头会怎样改变？因果掩码在重新归一化之前，又移除了什么？',
      '答案被刻意做得很小：三个示例句子、三个说明性注意力头和六个词元。每个数字都从同一张本地矩阵重新计算，因此图像与读数不可能互相矛盾。',
    ],
    interaction: [
      '在完整研究中，选择一个句子与一个注意力头，点选源词元，再开关因果掩码。输出权重条与最高目标都会从同一张说明性矩阵重新归一化；连接线跟随选中的源词元。',
      '首页展板是同一模型的可操作缩影：先在那里选一个词元或切换注意力头，再打开完整研究查看句子与掩码。',
    ],
    statusDetail: '自主研究',
    statusNote: '完整运行在本页内。说明性权重，不是训练模型输出。',
    previewNote: '说明性权重 —— 非训练模型输出。',
    updated: '2026 年 12 月 20 日',
    updatedSource: REGISTER_SOURCE_ZH,
    verificationNotes: '已在 V2 审计中核实：源码、线上研究、键盘操作与说明性数据标注。不是训练模型；所有权重都是基于规则的样本。',
    artAlt: '两列词元节点由加权曲线相连，旁边是一条注意力矩阵带和输出权重条。说明性数据。',
    demoTitle: '注意力阅读器',
    demoBlurb: '一张为六词句子而做的解读矩阵。选一个源词元、换一个头、遮住未来。所有权重都是说明性的。',
    demoDataNote: '说明性权重 —— 非训练模型输出',
    previewLabel: '词元路由 · 注意力矩阵 · 说明性权重',
    githubNote: LAB_GITHUB_NOTE_ZH,
    paletteKeywords: ['人工智能', '研究', '注意力', '注意力机制', '词元', '矩阵', '语言模型', '可解释性', 'transformer', '实验'],
  },
  ledgerline: {
    description: '小钱，也要看得明白。',
    useCase: '探索一周账本：增删条目、按固定步长调整分类，看合计、预算与分类横条一起重新计算。',
    summary: '一本周记账本：把几张小票，变成一幅关于钱去哪了的诚实图画。',
    background: [
      'Ledgerline 是一项安静的记账研究，为那些不想要财务仪表盘的人而做。它把一周保持得很小：一列短短的条目、一个滚动的合计，以及几根一眼就能看出花钱形状的横条。',
      '示例周、预算和条目都是保存在浏览器 localStorage 里的演示数据。添加、删除或调整一个分类，所有数字都会重新计算；重置则回到最初的示例周。',
    ],
    problem: [
      '大多数预算工具要求你先维护一套系统。Ledgerline 只问一个小一点的问题：这一周看起来是什么样？一份短账本加上分类横条，就足以看清钱去了哪里，不需要连接银行，也不需要注册账号。',
      '研究也处理那些安静的状态：空的一周、超出演示预算的一周，以及被手动调整过的分类。每种状态都用文字解释自己，而不是只靠颜色。',
    ],
    interaction: [
      '在完整研究中，填写描述与金额添加一笔、删除一笔，或以固定步长调整任意分类金额。合计、预算线与分类占比会一起重新计算；重置恢复示例周。',
      '首页展板保留了同一个核心手势的缩影：把某个分类往上或往下拨一点，合计与预算条会立刻回应。',
    ],
    statusDetail: '自主研究',
    statusNote: '完整运行在本页内。示例周，不连接银行。',
    previewNote: '示例周 · 演示数据 · 人民币 —— 不连接银行。',
    updated: '2026 年 12 月 20 日',
    updatedSource: REGISTER_SOURCE_ZH,
    verificationNotes: '已在 V2 审计中核实：源码、线上研究、增删/步进交互、预算状态与减少动效行为。仅示例周；没有银行或账号连接。',
    artAlt: '一张小票式账本，包含创作、餐饮、交通、材料与文化五类横条，以及合计和演示预算标记。演示数据。',
    demoTitle: '周记账本',
    demoBlurb: '一份以人民币计的六笔示例周账。添加一笔开销、删除一笔或调整分类，看横条与预算线重新计算。',
    demoDataNote: '示例周 · 本地演示 · 人民币 —— 未连接银行',
    previewLabel: '分类横条 · 账本合计 · 演示预算',
    githubNote: LAB_GITHUB_NOTE_ZH,
    paletteKeywords: ['账本', '记账', '小钱', '财务', '预算', '开销', '收据', '消费', '支出', 'ledger', '实验'],
  },
  typefield: {
    description: '一份故意不太守规矩的字体样本。',
    useCase: '一方小型字体舞台：调整字号、字重、字距，切换静止/重影/倾斜构图，重置或复制当前样本配方。',
    summary: '一方小小的舞台，用来试字号、字重、字距，以及一点点被克制的失序。',
    background: [
      'Typefield 是一项排印研究：一行文字、三个可测量的变量，以及一个坐不住的构图控件。它一半是字体样张，一半是游乐场，完全由规则驱动——没有生成模型，也没有隐藏层。',
      '拉丁字形由 Archivo Variable 承担；中文样本回退到系统的中文黑体与宋体。舞台刻意保持为一件小巧、有边界的仪器，而不是完整的编辑器。',
    ],
    problem: [
      '字体样张通常是静态海报。Typefield 追问：当样张变成一块控制面时会发生什么？字号、字重与字距能推到多远而不失去可读性？一次刻意的倾斜或重影，又给阅读增加了什么？',
      '答案不是更多控件。三个滑块、三种构图与一次重置，已经足以看清一行字与它的框之间的关系；复制设置则把这场游戏变成一份可留存的记录。',
    ],
    interaction: [
      '在完整研究中，输入一个新词，移动字号、字重与字距滑块，并在静止 / 重影 / 倾斜三种构图间切换。「打乱构图」会同时改变构图与种子；「复制当前设置」把样本配方写入剪贴板；「重置」回到开场样本。',
      '首页展板以缩影形式保留了同样的三个旋钮与构图，让你在打开完整舞台之前就能读出设置带来的变化。',
    ],
    statusDetail: '自主研究',
    statusNote: '完整运行在本页内。基于规则的字体实验，不上传、不调用模型。',
    previewNote: '基于规则的演示 —— 字体、排印，零上传。',
    updated: '2026 年 12 月 20 日',
    updatedSource: REGISTER_SOURCE_ZH,
    verificationNotes: '已在 V2 审计中核实：源码、线上研究、滑块/构图、打乱、复制设置与重置。只有规则排版；无上传或模型。',
    artAlt: '一方信号橙色的字体舞台，包含大字形、重复字形列和沿基线错动的套准标记。基于规则的演示。',
    demoTitle: '字体舞台',
    demoBlurb: '一行字、一方舞台、四个控件。塑造样本、切换构图并重置。没有模型，也不上传内容。',
    demoDataNote: '本地演示 —— 规则、字体与零上传',
    previewLabel: '字形列 · 可变字体 · 构图研究',
    githubNote: LAB_GITHUB_NOTE_ZH,
    paletteKeywords: ['字体', '排印', '排版', '字号', '字重', '字距', '样本', '可变字体', '构图', '实验', 'type'],
  },
  'data-driven-homepage': {
    description: '上一任个人主页，作为档案保留。',
    useCase: '一份旧版个人主页：项目、Codeforces 评分历史、奖项与时间线由 JSON 生成，零运行时依赖。保留来路，而非当前主页。',
    summary: '第一版数据驱动个人主页——项目、Codeforces 评分、奖项与时间线，全部由结构化数据生成，零运行时依赖。',
    background: [
      'wat-sons.github.io 上的数据驱动主页是上一版/并行的个人站点。它用一个小型 Node 构建，把结构化 JSON 渲染成项目、Codeforces 评分历史、竞赛奖项与时间线；发布的页面没有运行时框架或 CDN 依赖。',
      '它引入了命令面板、单 HTML 离线导出与发布前隐私检查。当前登记表（wat-sons-lab）是另一个仓库，位于 /wat-sons-lab/；旧站继续保留在根路径，用于延续。',
    ],
    problem: [
      '静态站点不必是一堆手工编辑的 HTML。这个主页追问：一个小数据模型加一个确定性构建，能走多远？个人档案、奖项、评分、时间线、搜索与无障碍静态页面，再加上发布前阻止敏感材料的检查。',
      '代价是维护：项目数据如今分散在旧主页和当前登记表。这条档案让旧作仍可被找到，同时说明哪一个才是当前站点。',
    ],
    interaction: [
      '在旧主页里可以读项目、打开 Codeforces 评分图、按年份查询奖项、沿时间线跳转并使用命令面板；单文件导出提供离线副本。审计核实了结构、数据与部署，但未重新跑完整浏览器交互。',
      '本索引条目链接到根路径的线上站点与仓库。它是静态档案——不宣称有交互展板，也不属于精选作品。',
    ],
    statusDetail: '保留的旧版主页 · 根路径在线',
    statusNote: '一条旧档案。当前登记表是 /wat-sons-lab/ 的 WAT—SONS / LAB。',
    previewNote: '档案卡——来自旧主页检查的静态事实；没有在线展板。',
    updated: '2026 年 12 月 20 日',
    updatedSource: REGISTER_SOURCE_ZH,
    verificationNotes: '部分核实：结构、数据、构建检查与部署已验证；本次审计没有重跑完整浏览器交互套件。它是旧主页，不是当前登记表。',
    artAlt: '一张低饱和的旧主页档案卡：三个项目、二十三项奖项与零运行时依赖。',
    demoTitle: '旧版主页',
    demoBlurb: 'wat-sons.github.io 根路径上的旧个人主页——项目、评分、奖项与时间线。',
    demoDataNote: '旧版静态档案 —— 不是当前登记表',
    previewLabel: '旧版主页 · 档案卡 · 静态事实',
    githubNote: ARCHIVE_GITHUB_NOTE_ZH,
    paletteKeywords: ['个人主页', '旧站', '旧版', '归档', '档案', 'legacy', 'archive', 'homepage', 'portfolio', '数据驱动'],
  },
};

function localizeProject(project: Project, locale: Locale): Project {
  if (locale !== 'zh') return project;
  const zh = ZH_COPY[project.id];
  return {
    ...project,
    ...zh,
    paletteKeywords: Array.from(new Set([...zh.paletteKeywords, ...project.paletteKeywords])),
  };
}

const ZH_PROJECTS: readonly Project[] = PROJECTS.map((project) => localizeProject(project, 'zh'));

export function getProjects(locale: Locale = 'en'): readonly Project[] {
  return locale === 'zh' ? ZH_PROJECTS : PROJECTS;
}

/** Accepts both canonical and legacy slugs ("flighty" → "flighty"). */
export function getProjectBySlug(slug: string | null | undefined, locale: Locale = 'en'): Project | undefined {
  if (!slug) return undefined;
  const canonical = slug in PROJECT_BY_SLUG ? (slug as ProjectSlug) : LEGACY_PROJECT_SLUGS[slug];
  if (!canonical) return undefined;
  if (locale !== 'zh') return PROJECT_BY_SLUG[canonical];
  return ZH_PROJECTS.find((project) => project.id === canonical);
}
