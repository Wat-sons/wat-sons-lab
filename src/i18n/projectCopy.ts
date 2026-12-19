import { PROJECTS, type Project, type ProjectSlug } from '../data/projects';
import type { Locale } from './locale';

type ProjectZhCopy = Pick<
  Project,
  | 'tagline'
  | 'summary'
  | 'intro'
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
  | 'githubLabel'
  | 'githubNote'
>;

const ZH_COPY: Record<ProjectSlug, ProjectZhCopy & { paletteKeywords: string[] }> = {
  flighty: {
    tagline: '更从容地读懂一张票价。',
    summary: '把「什么时候买票」这件吵闹的事，收束成一条读得懂的票价曲线。',
    intro: [
      'Flighty 是一处为特定时刻而做的决策界面：你已经选定航线，接下来只想知道眼前的票价是合理、偏早，还是偏晚。它不再堆出另一面结果墙，而是把决策收束成三条线索——一段票价历史、一小组可比较的航线，以及一段对曲线的大白话解读。',
      '这项研究想探问：一个旅行工具如何在交代清楚推理的同时，仍然让人感到从容。日期、区间和最优惠票价始终留在同一屏；票价曲线承担视觉层级。这个版本里的每一个数字都是确定性的演示数据，出现在哪里就在哪里标明——本站没有任何实时报价。',
    ],
    interaction: [
      '悬停看板，让航线安顿下来：机场节点醒来，虚线航路开始行进，票价曲线朝低点缓缓画出自己。在触屏上，预览会在进入视口时播放，也可以在展板控件里暂停。静止画面本身就是完整的。',
      '在可交互演示中，可以切换三条航线和三个订票窗口。在图表上移动——或聚焦图表后用方向键——读取任意一天。曲线、最低价标记、常见区间和价格信号，都由同一份演示数据重新计算。',
    ],
    status: '原型',
    statusDetail: '可交互实验版本',
    updated: '2026 年 12 月 19 日',
    updatedSource: 'WAT—SONS / LAB 项目登记表 · 本地构建记录',
    artAlt: '一张纸色票价看板，SHA、PVG、PEK 与 HND 机场节点由虚线航路相连，票价曲线下探至标记出的低点。演示数据。',
    demoTitle: '票价场',
    demoBlurb: '一台小巧的票价读取仪。选择一条航线和一段订票窗口，再沿曲线移动，查看任意一天的票价。',
    demoDataNote: '预览 · 演示数据 —— 非实时票价',
    previewLabel: '票价曲线 · 航线节点 · 演示数据',
    githubLabel: 'GitHub 搜索',
    githubNote:
      '这个原型没有提供官方仓库，因此这里打开的是基于技术栈的真实 GitHub 搜索。当有公开仓库后，只需替换 src/data/projects.ts 中的 githubUrl。',
    paletteKeywords: ['航班', '旅行', '机票', '票价', '价格', '机场', '航线', '订票', '看板', '航空'],
  },
  'xcpc-vp-tracker': {
    tagline: '让练习变得可见。',
    summary: '一本为虚拟赛而做的训练账本：看清已解出的题、时间花在哪里，以及下一题该试什么。',
    intro: [
      'XCPC-VP-Tracker 是算法竞赛的练习搭档。一场虚拟参赛很容易散成许多个浏览器标签和半记得的尝试；这项研究把它们收拢成一份整齐的登记：题目、进度与手感。',
      '下方演示是一段本地的十题示例练习，题目标题均为原创占位文本。勾选「已解出」只会写入你的浏览器，并重新计算本轮读数。它不连接任何在线评测系统，也不对应某场真实比赛。',
    ],
    interaction: [
      '悬停看板，解题矩阵会开始扫描：格子依次翻成已解，得分的轨迹随之画出。在触屏上，预览会在进入视口时播放，也可以在展板控件里暂停。静止时，题号、进度和数字依然清楚可读。',
      '在可交互演示中，勾选题目、按状态筛选，看已解数、积分和进度条随之变化。重置会恢复示例练习，并清空它的本地记录。',
    ],
    status: '原型',
    statusDetail: '可交互实验版本',
    updated: '2026 年 12 月 19 日',
    updatedSource: 'WAT—SONS / LAB 项目登记表 · 本地构建记录',
    artAlt: '一块深色题目矩阵，字母格子里有高亮的已解方块，旁边是已解进度和一条积分轨迹。演示数据。',
    demoTitle: '练习场',
    demoBlurb: '一本本地的虚拟赛账本。做完一题勾一题，本轮读数会跟上节奏。没有任何数据离开这个浏览器。',
    demoDataNote: '示例题集 01 · 仅本地 —— 非真实比赛',
    previewLabel: '题目矩阵 · 进度方格 · 积分轨迹',
    githubLabel: 'GitHub 搜索',
    githubNote:
      '这个原型没有提供官方仓库，因此这里打开的是基于技术栈的真实 GitHub 搜索。当有公开仓库后，只需替换 src/data/projects.ts 中的 githubUrl。',
    paletteKeywords: ['算法竞赛', '竞赛', '虚拟赛', '刷题', '题目', '题集', '练习', '训练', '积分', '轨迹', 'xcpc'],
  },
  'attention-atlas': {
    tagline: '一张句子往哪里看的图。',
    summary: '一张用来解读注意力权重的阅读台：选一个词元，换一个注意力头，看权重流向哪里。',
    intro: [
      'Attention Atlas 是一项实验：让模型的内部过程变得可读，而不是变成装饰。它把注意力矩阵当作一件编辑对象——有限的几个词元、一个注意力头，以及一行可以从两个方向阅读的权重。',
      '这个演示中的数值，是依照小型确定性规则为示例句子计算出的说明性权重。它们不是训练好的语言模型的输出，也不对任何真实模型的行为作出断言。',
    ],
    interaction: [
      '悬停看板，连接开始传递：权重沿着边流动，当前行亮起。在触屏上，预览会在进入视口时播放，也可以在展板控件里暂停。没有光晕，没有漂浮粒子——只有边、行和数字。',
      '在可交互演示中，选一个句子和一个注意力头，点选任意源词元，再开关因果掩码，看未来的词元如何被排除。输出权重条和最高目标，都会从同一张说明性矩阵重新归一化。',
    ],
    status: '原型',
    statusDetail: '可交互实验版本',
    updated: '2026 年 12 月 19 日',
    updatedSource: 'WAT—SONS / LAB 项目登记表 · 本地构建记录',
    artAlt: '两列词元节点由加权曲线相连，旁边是一条注意力矩阵带和输出权重条。说明性数据。',
    demoTitle: '注意力阅读器',
    demoBlurb: '一张为六词句子而做的解读矩阵。选一个源词元、换一个头、遮住未来。所有权重都是说明性的。',
    demoDataNote: '说明性权重 —— 非实时模型',
    previewLabel: '词元路由 · 注意力矩阵 · 说明性权重',
    githubLabel: 'GitHub 搜索',
    githubNote:
      '这个原型没有提供官方仓库，因此这里打开的是基于技术栈的真实 GitHub 搜索。当有公开仓库后，只需替换 src/data/projects.ts 中的 githubUrl。',
    paletteKeywords: ['人工智能', '研究', '注意力', '注意力机制', '词元', '矩阵', '语言模型', '可解释性', 'transformer'],
  },
  ledgerline: {
    tagline: '小钱，也要看得明白。',
    summary: '一本周记账本：把几张小票，变成一幅关于钱去哪了的诚实图画。',
    intro: [
      'Ledgerline 是一处安静的记账界面，为那些不想要财务仪表盘的人而做。它把一周保持得很小：一列短短的条目、一个滚动的合计，以及几根一眼就能看出花钱形状的横条。',
      '示例周、预算和条目都是保存在浏览器 localStorage 里的演示数据。添加或删除一笔，所有数字都会重新计算；重置则回到最初的示例周。',
    ],
    interaction: [
      '悬停看板，账本栏开始填入：分类横条依次升起，合计标记踏步到位，一条收据线向下扫过。在触屏上，预览会在进入视口时播放，也可以在展板控件里暂停。静止时账本依然清楚可读。',
      '在可交互演示中，填写说明与金额添加一笔，删除其中一笔，或重置整周。空账本与超预算状态都被明确处理；数据不会发送到任何地方。',
    ],
    status: '原型',
    statusDetail: '可交互实验版本',
    updated: '2026 年 12 月 19 日',
    updatedSource: 'WAT—SONS / LAB 项目登记表 · 本地构建记录',
    artAlt: '一张小票式账本，包含创作、餐饮、交通、材料与文化五类横条，以及合计和演示预算标记。演示数据。',
    demoTitle: '周记账本',
    demoBlurb: '一份以人民币计的六笔示例周账。添加一笔小开销、删除一笔，看分类条和预算线重新计算。',
    demoDataNote: '示例周 · 本地演示 · 人民币',
    previewLabel: '分类横条 · 账本合计 · 演示预算',
    githubLabel: 'GitHub 搜索',
    githubNote:
      '这个原型没有提供官方仓库，因此这里打开的是基于技术栈的真实 GitHub 搜索。当有公开仓库后，只需替换 src/data/projects.ts 中的 githubUrl。',
    paletteKeywords: ['账本', '记账', '小钱', '财务', '预算', '开销', '收据', '消费', '支出', 'ledger'],
  },
  typefield: {
    tagline: '一份故意不太守规矩的字体样本。',
    summary: '一方小小的舞台，用来试字号、字重、字距，以及一点点被克制的失序。',
    intro: [
      'Typefield 是一件排印乐器：一行文字、三个可测量的变量，以及一个坐不住的构图控件。它一半是游乐场，一半是字体样张，完全由规则驱动——没有生成模型，也没有隐藏层。',
      '改一个词，拖动字号、字重与字距，再打乱构图，看同一行字换一种活法。不会上传任何内容；舞台在你的浏览器里实时渲染。',
    ],
    interaction: [
      '悬停看板，字形列开始沿基线错动。在触屏上，预览会在进入视口时播放，也可以在展板控件里暂停。静止时，样本画面已经完整构图。',
      '在可交互演示中，输入一个新词、调整滑块，再按下「打乱构图」。重置会把每个控件恢复到开场样本。所有行为都在本地、按规则发生。',
    ],
    status: '原型',
    statusDetail: '可交互实验版本',
    updated: '2026 年 12 月 19 日',
    updatedSource: 'WAT—SONS / LAB 项目登记表 · 本地构建记录',
    artAlt: '一方信号橙色的字体舞台，包含大字形、重复字形列和沿基线错动的套准标记。基于规则的演示。',
    demoTitle: '字体舞台',
    demoBlurb: '一行字、一方舞台、四个控件。让样本变形，再打乱它的构图。没有模型，也不上传内容。',
    demoDataNote: '本地演示 —— 规则、字体与零上传',
    previewLabel: '字形列 · 可变字体 · 构图研究',
    githubLabel: 'GitHub 搜索',
    githubNote:
      '这个原型没有提供官方仓库，因此这里打开的是基于技术栈的真实 GitHub 搜索。当有公开仓库后，只需替换 src/data/projects.ts 中的 githubUrl。',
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

export function getProjectBySlug(slug: string | null | undefined, locale: Locale = 'en'): Project | undefined {
  if (!slug) return undefined;
  return getProjects(locale).find((project) => project.slug === slug);
}
