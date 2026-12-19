import { getCategoryById } from '../data/categories';
import type { Project } from '../data/projects';
import type { Locale } from '../i18n/locale';
import type { FilterState } from './urlState';

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function queryTokens(query: string): string[] {
  const normalized = normalizeSearchText(query);
  return normalized ? normalized.split(' ') : [];
}

export function projectHaystack(project: Project, locale: Locale = 'en'): string {
  const category = getCategoryById(project.categoryId, locale);
  const parts = [
      project.title,
      project.slug.replace(/-/g, ' '),
      category.label,
      category.shortLabel,
      project.tagline,
      project.summary,
      project.stack.join(' '),
      project.paletteKeywords.join(' '),
      project.code,
      project.status,
    ];
  if (locale === 'zh') {
    // Let English and Chinese terms both find a project in either language.
    const english = getCategoryById(project.categoryId, 'en');
    parts.push(english.label, english.shortLabel, english.hint, 'prototype');
  }
  return normalizeSearchText(parts.join(' '));
}

export function projectMatchesQuery(project: Project, query: string, locale: Locale = 'en'): boolean {
  const tokens = queryTokens(query);
  if (tokens.length === 0) return true;
  const haystack = projectHaystack(project, locale);
  return tokens.every((token) => haystack.includes(token));
}

export function filterProjects(
  projects: readonly Project[],
  filters: FilterState,
  locale: Locale = 'en',
): Project[] {
  return projects.filter((project) => {
    const categoryMatches = filters.category === 'all' || project.categoryId === filters.category;
    return categoryMatches && projectMatchesQuery(project, filters.query, locale);
  });
}

export function describeEmptyResult(
  filters: FilterState,
  categoryLabel: string,
  locale: Locale = 'en',
): string {
  const query = filters.query.trim();
  if (locale === 'zh') {
    if (filters.category !== 'all' && query) return `「${categoryLabel}」中没有与“${query}”匹配的项目。`;
    if (query) return `没有与“${query}”匹配的项目。`;
    if (filters.category !== 'all') return `「${categoryLabel}」下还没有归档任何项目。`;
    return '没有符合这些筛选条件的项目。';
  }
  if (filters.category !== 'all' && query) {
    return `No projects match “${query}” in ${categoryLabel}.`;
  }
  if (query) return `No projects match “${query}”.`;
  if (filters.category !== 'all') return `Nothing has been filed under ${categoryLabel} yet.`;
  return 'Nothing matches those filters.';
}
