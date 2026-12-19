import type { Locale } from '../i18n/locale';

export interface PageSection {
  id: 'top' | 'work' | 'index' | 'notes' | 'colophon';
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
    label: 'Orientation',
    navLabel: 'Top',
    hint: 'Back to the opening statement',
    keywords: ['top', 'home', 'hero', 'opening', 'start', 'orientation'],
  },
  {
    id: 'work',
    number: '02',
    label: 'Selected Works',
    navLabel: 'Work',
    hint: 'Five studies, each with a pulse',
    keywords: ['work', 'selected works', 'projects', 'studies', 'cases'],
  },
  {
    id: 'index',
    number: '03',
    label: 'Project Index',
    navLabel: 'Index',
    hint: 'Filter and search the complete register',
    keywords: ['index', 'project index', 'filter', 'search', 'all', 'register'],
  },
  {
    id: 'notes',
    number: '04',
    label: 'Field Notes',
    navLabel: 'Notes',
    hint: 'Three working notes from the bench',
    keywords: ['notes', 'field notes', 'journal', 'method', 'reading'],
  },
  {
    id: 'colophon',
    number: '05',
    label: 'Colophon',
    navLabel: 'Colophon',
    hint: 'Type, build & back to top',
    keywords: ['colophon', 'about', 'credits', 'footer', 'top', 'contact'],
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
    label: '起点',
    navLabel: '顶部',
    hint: '回到开场的宣言',
    keywords: ['顶部', '首页', '开头', '起点', 'top', 'home', 'hero', 'opening', 'start'],
  },
  {
    id: 'work',
    number: '02',
    label: '精选作品',
    navLabel: '作品',
    hint: '五件研究，各有各的脉搏',
    keywords: ['作品', '项目', '研究', '案例', 'work', 'projects', 'studies', 'cases'],
  },
  {
    id: 'index',
    number: '03',
    label: '项目索引',
    navLabel: '索引',
    hint: '筛选并搜索完整的登记表',
    keywords: ['索引', '项目', '筛选', '搜索', '全部', '登记表', 'index', 'filter', 'search', 'register'],
  },
  {
    id: 'notes',
    number: '04',
    label: '工作手记',
    navLabel: '手记',
    hint: '来自工作台的三则短记',
    keywords: ['手记', '笔记', '方法', '阅读', 'notes', 'journal', 'method', 'reading'],
  },
  {
    id: 'colophon',
    number: '05',
    label: '版本题记',
    navLabel: '题记',
    hint: '字体、构建与回到顶部',
    keywords: ['题记', '关于', '版权', '字体', '页脚', '顶部', 'colophon', 'about', 'credits', 'footer', 'contact'],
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
