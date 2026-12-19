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
  | 'tagline'
  | 'summary'
  | 'background'
  | 'problem'
  | 'interaction'
  | 'status'
  | 'statusDetail'
  | 'updated'
  | 'updatedSource'
  | 'artAlt'
  | 'demoTitle'
  | 'demoBlurb'
  | 'demoDataNote'
  | 'previewLabel'
  | 'githubNote'
>;

const REGISTER_SOURCE_ZH = 'WAT—SONS / LAB 项目登记表 · 2026 年 12 月 19 日核对';

const PROJECT_GITHUB_NOTE_ZH =
  'Stars、Forks、主要语言与最近推送时间来自公开的 GitHub REST API，并在本地缓存 6 小时；请求失败时显示已核对的登记表快照。此页面不会发送任何令牌。';

const LAB_GITHUB_NOTE_ZH =
  '这项研究没有独立仓库，它属于本登记表本身。源码链接会打开本站公开仓库里的演示组件。';

const ZH_COPY: Record<ProjectSlug, ProjectZhCopy & { paletteKeywords: string[] }> = {
  flightly: {
    tagline: '只给一个人使用的机票价格观测图集。',
    summary: '一套只给一个人使用的机票价格观测图集：把监测航线、机场节点与已采集票价放在同一张地图上。',
    background: [
      'Flightly（AERIAL）是一套只给一个人使用的机票价格观测图集。它从一个很小的疑问开始：追踪机票价格，能不能更像在读一张地图，而不是在管理一个仪表盘？航线、机场节点、已采集票价和价格历史被放进同一张图，界面围绕本地 SVG 世界地图与单条选中航线展开。',
      '定时采集器把票价观测写入仓库里的 JSON 与 JSONL 文件，前端只读取已经存下来的数据。没有服务器、数据库或登录。它是给一个人用的观测仪器，不是订票平台。',
    ],
    problem: [
      '票价历史通常以一面搜索结果墙的形式出现：价格在那里，但决策的形状不在。Flightly 把监测范围保持得很小，让已采集的票价可以被放在一起阅读——最近观测、目标价、历史最低价与采集日志。',
      '还没有观测时，它显示空状态，而不是编造一条曲线。地图、价格分析与航线工作台读取的是同一批已存记录，所以「安静的空状态」本身就是产品的一部分，而不是错误。',
    ],
    interaction: [
      '在真实的 Flightly 中，点击航线或票价标签打开航线档案；地图高亮、下方价格图与全部航线对比会一起移动。目标价先在本地草稿里修改，再导出 routes.json 供下一次定时采集读取。设置里可以切换 English / 中文，并查看数据健康状态；浏览器里不保存任何 GitHub 令牌。',
      '本登记表里的页内研究是一个更小的、自包含的票价场：通过机场节点切换模拟航线，再点击曲线上的日期读取当日模拟票价。这些数字是为本研究生成的，不是 Flightly 已采集的观测数据。',
    ],
    status: '已上线',
    statusDetail: '公开版本 · GitHub Pages',
    updated: '2026 年 12 月 19 日',
    updatedSource: REGISTER_SOURCE_ZH,
    artAlt: '一张纸色票价看板，包含机场节点、虚线航路与下探至标记低点的票价曲线。页内解释性研究，不是实时票价。',
    demoTitle: '页内票价场',
    demoBlurb: '一块紧凑的模拟票价看板。用机场节点切换航线，点击某一天读取生成的模拟票价，并比较曲线。真实项目使用已采集的观测数据。',
    demoDataNote: '页内模拟 · 演示数据 —— 不是 Flightly 已采集的票价',
    previewLabel: '票价场 · 机场节点 · 模拟曲线',
    githubNote: PROJECT_GITHUB_NOTE_ZH,
    paletteKeywords: ['航班', '旅行', '机票', '票价', '价格', '机场', '航线', '观测', '追踪', '看板', '航空'],
  },
  'xcpc-vp-tracker': {
    tagline: '让练习变得可见。',
    summary: '一个建立在 XCPC-Solutions 题解档案之上的个人虚拟赛（VP）打卡面板。',
    background: [
      'XCPC-VP-Tracker 是用于 XCPC 虚拟赛（VP）的个人可视化面板。它把原本散落在 XCPC-Solutions 各个目录里的赛站与题解链接收拢起来，再在上面加一层本地进度：每张卡片是一场比赛，每个题号是一块方块，并为下一场 VP 留出清晰的入口。',
      '在 2026 年 12 月 19 日核对登记时，面板覆盖 160 场赛站与 1,344 道题，其中包括链接表原本未收录的 CF 场次。带有 VIRTUAL 标记的 Codeforces 提交可以自动打勾；你手动勾选的状态永远优先。',
    ],
    problem: [
      '题解档案本身不是训练计划：散落的目录不会告诉你打过哪些比赛、已过了哪些题，以及下一场该试什么。XCPC-VP-Tracker 把这些材料变成一面可筛选的墙，并补上一层真实的进度模型。',
      '难点在证据。Codeforces 的排行榜不返回 VP 选手，所以面板改为读取每条提交里的 participantType：VIRTUAL 才算，PRACTICE 不算。QOJ 同步是可选的，只在本机用你自己的凭证运行；进度默认只保存在浏览器里，除非你手动导出备份。',
    ],
    interaction: [
      '在真实面板中，点击赛站卡片展开题目，点击题号方块循环切换「未做 → 已过 → 待复习」，按赛制、年份或状态筛选，并把本地进度导出 / 导入为 JSON。Codeforces 同步由仓库脚本完成；这个面板不连接在线评测系统。',
      '本登记表里的页内练习样本被缩减为十道题。勾选、筛选、重置与 localStorage 持久化都是真的；题目标题为原创占位，不是真实面板那套 160 场赛站的数据集。',
    ],
    status: '已上线',
    statusDetail: '公开版本 · GitHub Pages',
    updated: '2026 年 12 月 19 日',
    updatedSource: REGISTER_SOURCE_ZH,
    artAlt: '一块深色题目矩阵，字母方块中有高亮的已解格，旁边是已解计数与积分轨迹。页内解释性研究，使用占位数据。',
    demoTitle: '页内练习样本',
    demoBlurb: '十道题的进度模型样本：勾选方格、按状态筛选、重置，并让进度留在这个浏览器里。占位数据——不是真实面板的数据集。',
    demoDataNote: '页内研究 · 10 道占位题 —— 未连接评测系统',
    previewLabel: '题目矩阵 · 进度计数 · 占位题集',
    githubNote: PROJECT_GITHUB_NOTE_ZH,
    paletteKeywords: ['算法竞赛', '竞赛', '虚拟赛', '刷题', '题目', '题集', '练习', '训练', '积分', '轨迹', '赛站', '打卡', 'xcpc'],
  },
  'attention-atlas': {
    tagline: '一张句子往哪里看的图。',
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
    status: '实验室实验',
    statusDetail: '自主研究',
    updated: '2026 年 12 月 19 日',
    updatedSource: REGISTER_SOURCE_ZH,
    artAlt: '两列词元节点由加权曲线相连，旁边是一条注意力矩阵带和输出权重条。说明性数据。',
    demoTitle: '注意力阅读器',
    demoBlurb: '一张为六词句子而做的解读矩阵。选一个源词元、换一个头、遮住未来。所有权重都是说明性的。',
    demoDataNote: '说明性权重 —— 非训练模型输出',
    previewLabel: '词元路由 · 注意力矩阵 · 说明性权重',
    githubNote: LAB_GITHUB_NOTE_ZH,
    paletteKeywords: ['人工智能', '研究', '注意力', '注意力机制', '词元', '矩阵', '语言模型', '可解释性', 'transformer', '实验'],
  },
  ledgerline: {
    tagline: '小钱，也要看得明白。',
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
    status: '实验室实验',
    statusDetail: '自主研究',
    updated: '2026 年 12 月 19 日',
    updatedSource: REGISTER_SOURCE_ZH,
    artAlt: '一张小票式账本，包含创作、餐饮、交通、材料与文化五类横条，以及合计和演示预算标记。演示数据。',
    demoTitle: '周记账本',
    demoBlurb: '一份以人民币计的六笔示例周账。添加一笔开销、删除一笔或调整分类，看横条与预算线重新计算。',
    demoDataNote: '示例周 · 本地演示 · 人民币 —— 未连接银行',
    previewLabel: '分类横条 · 账本合计 · 演示预算',
    githubNote: LAB_GITHUB_NOTE_ZH,
    paletteKeywords: ['账本', '记账', '小钱', '财务', '预算', '开销', '收据', '消费', '支出', 'ledger', '实验'],
  },
  typefield: {
    tagline: '一份故意不太守规矩的字体样本。',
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
    status: '实验室实验',
    statusDetail: '自主研究',
    updated: '2026 年 12 月 19 日',
    updatedSource: REGISTER_SOURCE_ZH,
    artAlt: '一方信号橙色的字体舞台，包含大字形、重复字形列和沿基线错动的套准标记。基于规则的演示。',
    demoTitle: '字体舞台',
    demoBlurb: '一行字、一方舞台、四个控件。塑造样本、切换构图并重置。没有模型，也不上传内容。',
    demoDataNote: '本地演示 —— 规则、字体与零上传',
    previewLabel: '字形列 · 可变字体 · 构图研究',
    githubNote: LAB_GITHUB_NOTE_ZH,
    paletteKeywords: ['字体', '排印', '排版', '字号', '字重', '字距', '样本', '可变字体', '构图', '实验', 'type'],
  },
};

function localizeProject(project: Project, locale: Locale): Project {
  if (locale !== 'zh') return project;
  const zh = ZH_COPY[project.slug];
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
  return ZH_PROJECTS.find((project) => project.slug === canonical);
}
