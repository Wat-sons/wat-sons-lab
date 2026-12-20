import type { Locale } from '../i18n/locale';

export interface PageSection {
  id: 'top' | 'work' | 'index' | 'experiments' | 'notes';
  number: string;
  label: string;
  navLabel: string;
  hint: string;
  keywords: string[];
}

export const SECTIONS: readonly PageSection[] = [
  {
    id: 'top',
    number: '01',
    label: 'Intro',
    navLabel: 'Intro',
    hint: 'Back to the opening statement',
    keywords: ['top', 'home', 'hero', 'intro', 'opening', 'start', 'orientation'],
  },
  {
    id: 'work',
    number: '02',
    label: 'Selected Works',
    navLabel: 'Work',
    hint: 'Four shipped things, each with a pulse',
    keywords: ['work', 'selected works', 'projects', 'products', 'tools', 'cases'],
  },
  {
    id: 'index',
    number: '03',
    label: 'Project Index',
    navLabel: 'Index',
    hint: 'Search and filter the complete register',
    keywords: ['index', 'project index', 'filter', 'search', 'all', 'register', 'archive'],
  },
  {
    id: 'experiments',
    number: '04',
    label: 'Experiments',
    navLabel: 'Lab',
    hint: 'Three in-page studies from the bench',
    keywords: ['experiments', 'lab', 'studies', 'prototypes', 'attention', 'ledger', 'type'],
  },
  {
    id: 'notes',
    number: '05',
    label: 'Field Notes',
    navLabel: 'Notes',
    hint: 'Notes, release log and earlier traces',
    keywords: ['notes', 'field notes', 'journal', 'method', 'release', 'log', 'archive', 'reading'],
  },
] as const;

export const SECTION_BY_ID = Object.fromEntries(SECTIONS.map((section) => [section.id, section])) as Record<
  PageSection['id'],
  PageSection
>;

export const SECTIONS_ZH: readonly PageSection[] = [
  {
    id: 'top',
    number: '01',
    label: '引言',
    navLabel: '开篇',
    hint: '回到开场的宣言',
    keywords: ['顶部', '首页', '开头', '起点', 'top', 'home', 'hero', 'intro', 'opening', 'start'],
  },
  {
    id: 'work',
    number: '02',
    label: '精选作品',
    navLabel: '作品',
    hint: '四件已上线的东西，各有各的脉搏',
    keywords: ['作品', '项目', '产品', '工具', '案例', 'work', 'projects', 'products', 'tools', 'cases'],
  },
  {
    id: 'index',
    number: '03',
    label: '项目索引',
    navLabel: '索引',
    hint: '搜索并筛选完整的登记表',
    keywords: ['索引', '项目', '筛选', '搜索', '全部', '登记表', '档案', 'index', 'filter', 'search', 'register'],
  },
  {
    id: 'experiments',
    number: '04',
    label: '实验',
    navLabel: '实验',
    hint: '来自工作台的三项页内研究',
    keywords: ['实验', '实验室', '研究', '原型', '注意力', '账本', '字体', 'experiments', 'lab', 'studies'],
  },
  {
    id: 'notes',
    number: '05',
    label: '工作手记',
    navLabel: '手记',
    hint: '手记、版本记录与早期档案',
    keywords: ['手记', '笔记', '方法', '版本', '记录', '档案', '阅读', 'notes', 'journal', 'release', 'log'],
  },
] as const;

const SECTION_ZH_BY_ID = Object.fromEntries(SECTIONS_ZH.map((section) => [section.id, section])) as Record<
  PageSection['id'],
  PageSection
>;

export function getSections(locale: Locale = 'en'): readonly PageSection[] {
  return locale === 'zh' ? SECTIONS_ZH : SECTIONS;
}

export function getSectionById(id: PageSection['id'], locale: Locale = 'en'): PageSection {
  return (locale === 'zh' ? SECTION_ZH_BY_ID : SECTION_BY_ID)[id];
}

/** Footer anchor retained for old #colophon links; Colophon is no longer a numbered section. */
export const COLOPHON_ID = 'colophon';
