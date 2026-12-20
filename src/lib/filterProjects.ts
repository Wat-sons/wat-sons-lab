import { getCategoryById } from '../data/categories';
import type { Project, ProjectType } from '../data/projects';
import type { Locale } from '../i18n/locale';
import { projectStatusLabel, projectTypeLabel } from '../i18n/projectLabels';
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
  const category = getCategoryById(project.category, locale);
  const type = projectTypeLabel(project.type, locale);
  const status = projectStatusLabel(project.status, locale);
  const parts = [
    project.name,
    project.nameZh,
    project.id.replace(/-/g, ' '),
    project.number,
    project.code,
    project.type,
    project.status,
    project.verified,
    type,
    status,
    status === 'Live' || project.status === 'live' ? 'project live build repository real' : '',
    project.type === 'experiment' ? 'lab experiment prototype study' : '',
    project.type === 'archive' ? 'archive legacy old home' : '',
    project.type === 'product' || project.type === 'tool' ? 'shipped real project' : '',
    '真实 已上线 项目 工具 产品 实验 实验室 档案 归档',
    category.label,
    category.shortLabel,
    category.hint,
    project.description,
    project.useCase,
    project.summary,
    project.stack.join(' '),
    project.fields.join(' '),
    project.paletteKeywords.join(' '),
    project.statusDetail,
    project.previewType,
  ];
  if (locale === 'zh') {
    const english = getCategoryById(project.category, 'en');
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

function matchesType(project: Project, filters: FilterState): boolean {
  if (filters.type !== 'all') return project.type === filters.type;
  if (filters.legacyKind === 'project') return project.type === 'product' || project.type === 'tool';
  if (filters.legacyKind === 'lab') return project.type === 'experiment';
  return true;
}

export function filterProjects(
  projects: readonly Project[],
  filters: FilterState,
  locale: Locale = 'en',
): Project[] {
  return projects.filter((project) => {
    const categoryMatches = filters.category === 'all' || project.category === filters.category;
    return categoryMatches && matchesType(project, filters) && projectMatchesQuery(project, filters.query, locale);
  });
}

export function describeEmptyResult(
  filters: FilterState,
  categoryLabel: string,
  locale: Locale = 'en',
): string {
  const query = filters.query.trim();
  const type: ProjectType | 'all' = filters.type !== 'all' ? filters.type : filters.legacyKind === 'project' ? 'product' : filters.legacyKind === 'lab' ? 'experiment' : 'all';
  if (locale === 'zh') {
    const typeWord =
      filters.legacyKind === 'project'
        ? '已上线作品'
        : filters.legacyKind === 'lab'
          ? '实验室实验'
          : type === 'product'
            ? '产品'
            : type === 'tool'
              ? '工具'
              : type === 'experiment'
                ? '实验室实验'
                : type === 'archive'
                  ? '档案'
                  : '项目';
    if (type !== 'all' || filters.legacyKind) {
      if (filters.category !== 'all' && query) return `「${categoryLabel}」中没有与“${query}”匹配的${typeWord}。`;
      if (query) return `没有与“${query}”匹配的${typeWord}。`;
      if (filters.category !== 'all') return `「${categoryLabel}」下还没有归档任何${typeWord}。`;
      return `当前视图里还没有${typeWord}。`;
    }
    if (filters.category !== 'all' && query) return `「${categoryLabel}」中没有与“${query}”匹配的项目。`;
    if (query) return `没有与“${query}”匹配的项目。`;
    if (filters.category !== 'all') return `「${categoryLabel}」下还没有归档任何项目。`;
    return '没有符合这些筛选条件的项目。';
  }
  const typePlural =
    filters.legacyKind === 'project'
      ? 'shipped works'
      : filters.legacyKind === 'lab'
        ? 'lab experiments'
        : type === 'product'
          ? 'products'
          : type === 'tool'
            ? 'tools'
            : type === 'experiment'
              ? 'lab experiments'
              : type === 'archive'
                ? 'archive entries'
                : 'projects';
  if (type !== 'all' || filters.legacyKind) {
    if (filters.category !== 'all' && query) return `No ${typePlural} match “${query}” in ${categoryLabel}.`;
    if (query) return `No ${typePlural} match “${query}”.`;
    if (filters.category !== 'all') return `No ${typePlural} have been filed under ${categoryLabel} yet.`;
    return `No ${typePlural} in this view yet.`;
  }
  if (filters.category !== 'all' && query) {
    return `No projects match “${query}” in ${categoryLabel}.`;
  }
  if (query) return `No projects match “${query}”.`;
  if (filters.category !== 'all') return `Nothing has been filed under ${categoryLabel} yet.`;
  return 'Nothing matches those filters.';
}
