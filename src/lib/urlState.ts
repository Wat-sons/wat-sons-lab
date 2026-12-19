import { CATEGORY_IDS, isCategoryId, type CategoryId } from '../data/categories';
import { getProject, type Project } from '../data/projects';

export interface FilterState {
  category: CategoryId;
  query: string;
}

export const DEFAULT_FILTERS: FilterState = { category: 'all', query: '' };
export const MAX_QUERY_LENGTH = 80;

function asParams(input: string | URLSearchParams): URLSearchParams {
  if (input instanceof URLSearchParams) return input;
  return new URLSearchParams(input.startsWith('?') ? input.slice(1) : input);
}

export function normalizeCategory(value: string | null | undefined): CategoryId {
  if (!value) return 'all';
  const lowered = value.trim().toLowerCase();
  return isCategoryId(lowered) ? lowered : 'all';
}

export function parseFilters(input: string | URLSearchParams): FilterState {
  const params = asParams(input);
  const category = normalizeCategory(params.get('category'));
  const rawQuery = params.get('q') ?? '';
  return {
    category,
    query: rawQuery.slice(0, MAX_QUERY_LENGTH),
  };
}

export function buildHomeSearch(input: {
  category?: CategoryId;
  query?: string;
  project?: string | null;
}): string {
  const params = new URLSearchParams();
  if (input.category && input.category !== 'all') params.set('category', input.category);
  if (input.query) params.set('q', input.query.slice(0, MAX_QUERY_LENGTH));
  if (input.project) params.set('project', input.project);
  return params.toString();
}

export function parseProjectSlug(input: string | URLSearchParams): Project | undefined {
  const params = asParams(input);
  return getProject(params.get('project'));
}

export function hasActiveFilters(filters: FilterState): boolean {
  return filters.category !== 'all' || filters.query.trim().length > 0;
}

export function isKnownCategory(value: string): boolean {
  return (CATEGORY_IDS as readonly string[]).includes(value);
}
