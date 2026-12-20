import type { Locale } from '../i18n/locale';

export const CATEGORY_IDS = ['all', 'monitoring', 'learning', 'lab', 'archive'] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];
export type ProjectCategoryId = Exclude<CategoryId, 'all'>;

export interface Category {
  id: CategoryId;
  label: string;
  shortLabel: string;
  hint: string;
}

export const CATEGORIES: readonly Category[] = [
  { id: 'all', label: 'ALL', shortLabel: 'All', hint: 'The complete register' },
  {
    id: 'monitoring',
    label: 'MONITORING & DATA',
    shortLabel: 'Monitoring',
    hint: 'Prices, routes and observations, with their time stamps',
  },
  {
    id: 'learning',
    label: 'LEARNING & COMPETITION',
    shortLabel: 'Learning',
    hint: 'Practice, revision and contest tools',
  },
  { id: 'lab', label: 'LAB & INTERFACE', shortLabel: 'Lab', hint: 'Experiments in attention, money and type' },
  { id: 'archive', label: 'ARCHIVE', shortLabel: 'Archive', hint: 'Previous versions, kept for provenance' },
] as const;

export const CATEGORY_BY_ID: Record<CategoryId, Category> = Object.fromEntries(
  CATEGORIES.map((category) => [category.id, category]),
) as Record<CategoryId, Category>;

export const CATEGORIES_ZH: readonly Category[] = [
  { id: 'all', label: '全部', shortLabel: '全部', hint: '完整的项目登记表' },
  { id: 'monitoring', label: '监测与数据', shortLabel: '监测', hint: '价格、航线与观测——都带着时间戳' },
  { id: 'learning', label: '学习与竞赛', shortLabel: '学习', hint: '练习、复习与竞赛辅助' },
  { id: 'lab', label: '实验与界面', shortLabel: '实验', hint: '注意力、金钱与字形的实验场' },
  { id: 'archive', label: '档案', shortLabel: '档案', hint: '保留的旧版本与来历' },
] as const;

const CATEGORY_ZH_BY_ID: Record<CategoryId, Category> = Object.fromEntries(
  CATEGORIES_ZH.map((category) => [category.id, category]),
) as Record<CategoryId, Category>;

/** Old V2 category slugs; map to the closest V2.5 desk without breaking old links. */
export const LEGACY_CATEGORY_MAP: Record<string, CategoryId> = {
  tools: 'all',
  'ai-research': 'lab',
  'competitive-programming': 'learning',
  experiments: 'lab',
};

export function getCategories(locale: Locale = 'en'): readonly Category[] {
  return locale === 'zh' ? CATEGORIES_ZH : CATEGORIES;
}

export function getCategoryById(id: CategoryId, locale: Locale = 'en'): Category {
  return (locale === 'zh' ? CATEGORY_ZH_BY_ID : CATEGORY_BY_ID)[id];
}

export function isCategoryId(value: string): boolean {
  return (CATEGORY_IDS as readonly string[]).includes(value);
}
