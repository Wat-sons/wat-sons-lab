import type { Locale } from '../i18n/locale';

export const CATEGORY_IDS = [
  'all',
  'tools',
  'ai-research',
  'competitive-programming',
  'experiments',
] as const;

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
  { id: 'tools', label: 'TOOLS', shortLabel: 'Tools', hint: 'Instruments for getting something done' },
  { id: 'ai-research', label: 'AI & RESEARCH', shortLabel: 'AI & Research', hint: 'Studies in how systems read' },
  {
    id: 'competitive-programming',
    label: 'COMPETITIVE PROGRAMMING',
    shortLabel: 'Competitive Programming',
    hint: 'Practice, made visible',
  },
  { id: 'experiments', label: 'EXPERIMENTS', shortLabel: 'Experiments', hint: 'Rules with a taste for trouble' },
] as const;

export const CATEGORY_BY_ID: Record<CategoryId, Category> = Object.fromEntries(
  CATEGORIES.map((category) => [category.id, category]),
) as Record<CategoryId, Category>;

export const CATEGORIES_ZH: readonly Category[] = [
  { id: 'all', label: '全部', shortLabel: '全部', hint: '完整的项目登记表' },
  { id: 'tools', label: '工具', shortLabel: '工具', hint: '把一件事做成的工具' },
  { id: 'ai-research', label: 'AI 与研究', shortLabel: 'AI 与研究', hint: '研究系统如何阅读' },
  { id: 'competitive-programming', label: '算法竞赛', shortLabel: '算法竞赛', hint: '让练习变得可见' },
  { id: 'experiments', label: '实验', shortLabel: '实验', hint: '带着一点淘气的规则' },
] as const;

const CATEGORY_ZH_BY_ID: Record<CategoryId, Category> = Object.fromEntries(
  CATEGORIES_ZH.map((category) => [category.id, category]),
) as Record<CategoryId, Category>;

export function getCategories(locale: Locale = 'en'): readonly Category[] {
  return locale === 'zh' ? CATEGORIES_ZH : CATEGORIES;
}

export function getCategoryById(id: CategoryId, locale: Locale = 'en'): Category {
  return (locale === 'zh' ? CATEGORY_ZH_BY_ID : CATEGORY_BY_ID)[id];
}

export function isCategoryId(value: unknown): value is CategoryId {
  return typeof value === 'string' && (CATEGORY_IDS as readonly string[]).includes(value);
}
