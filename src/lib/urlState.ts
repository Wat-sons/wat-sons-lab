import { CATEGORY_IDS, isCategoryId, type CategoryId } from '../data/categories';
import {
  getProject,
  isProjectKind,
  resolveProjectSlug,
  type Project,
  type ProjectKind,
} from '../data/projects';

export type KindFilter = 'all' | ProjectKind;

export interface FilterState {
  category: CategoryId;
  query: string;
  kind: KindFilter;
}

export const DEFAULT_FILTERS: FilterState = { category: 'all', query: '', kind: 'all' };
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

export function normalizeKind(value: string | null | undefined): KindFilter {
  if (!value) return 'all';
  const lowered = value.trim().toLowerCase();
  return isProjectKind(lowered) ? lowered : 'all';
}

export function parseFilters(input: string | URLSearchParams): FilterState {
  const params = asParams(input);
  const category = normalizeCategory(params.get('category'));
  const rawQuery = params.get('q') ?? '';
  return {
    category,
    query: rawQuery.slice(0, MAX_QUERY_LENGTH),
    kind: normalizeKind(params.get('kind')),
  };
}

export function buildHomeSearch(input: {
  category?: CategoryId;
  query?: string;
  kind?: KindFilter;
  project?: string | null;
}): string {
  const params = new URLSearchParams();
  if (input.category && input.category !== 'all') params.set('category', input.category);
  if (input.kind && input.kind !== 'all') params.set('kind', input.kind);
  if (input.query) params.set('q', input.query.slice(0, MAX_QUERY_LENGTH));
  if (input.project) params.set('project', input.project);
  return params.toString();
}

export function parseProjectSlug(input: string | URLSearchParams): Project | undefined {
  const params = asParams(input);
  return getProject(params.get('project'));
}

/** Canonical slug for a possibly-legacy query param ("flighty" → "flighty"). */
export function canonicalProjectSlug(input: string | URLSearchParams): Project['slug'] | undefined {
  const params = asParams(input);
  return resolveProjectSlug(params.get('project'));
}

export function hasActiveFilters(filters: FilterState): boolean {
  return filters.category !== 'all' || filters.kind !== 'all' || filters.query.trim().length > 0;
}

export function isKnownCategory(value: string): boolean {
  return (CATEGORY_IDS as readonly string[]).includes(value);
}
