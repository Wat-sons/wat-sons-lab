import {
  CATEGORY_IDS,
  LEGACY_CATEGORY_MAP,
  isCategoryId,
  type CategoryId,
} from '../data/categories';
import {
  getProject,
  isProjectType,
  resolveProjectSlug,
  type Project,
  type ProjectType,
} from '../data/projects';

export type TypeFilter = 'all' | ProjectType;
export type LegacyKind = 'project' | 'lab';

export interface FilterState {
  category: CategoryId;
  query: string;
  type: TypeFilter;
  /** Old V2 links used ?kind=project|lab. Kept only for legacy filters. */
  legacyKind?: LegacyKind;
}

export const DEFAULT_FILTERS: FilterState = { category: 'all', query: '', type: 'all' };
export const MAX_QUERY_LENGTH = 80;

function asParams(input: string | URLSearchParams): URLSearchParams {
  if (input instanceof URLSearchParams) return input;
  return new URLSearchParams(input.startsWith('?') ? input.slice(1) : input);
}

export function normalizeCategory(value: string | null | undefined): CategoryId {
  if (!value) return 'all';
  const lowered = value.trim().toLowerCase();
  if (isCategoryId(lowered)) return lowered as CategoryId;
  return LEGACY_CATEGORY_MAP[lowered] ?? 'all';
}

export function normalizeType(value: string | null | undefined): TypeFilter {
  if (!value) return 'all';
  const lowered = value.trim().toLowerCase();
  return isProjectType(lowered) ? lowered : 'all';
}

export function normalizeLegacyKind(value: string | null | undefined): LegacyKind | undefined {
  if (!value) return undefined;
  const lowered = value.trim().toLowerCase();
  return lowered === 'project' || lowered === 'lab' ? lowered : undefined;
}

export function parseFilters(input: string | URLSearchParams): FilterState {
  const params = asParams(input);
  const category = normalizeCategory(params.get('category'));
  const type = normalizeType(params.get('type'));
  const legacyKind = type === 'all' ? normalizeLegacyKind(params.get('kind')) : undefined;
  const rawQuery = params.get('q') ?? '';
  return {
    category,
    query: rawQuery.slice(0, MAX_QUERY_LENGTH),
    type,
    ...(legacyKind ? { legacyKind } : {}),
  };
}

export function buildHomeSearch(input: {
  category?: CategoryId;
  query?: string;
  type?: TypeFilter;
  legacyKind?: LegacyKind;
  project?: string | null;
}): string {
  const params = new URLSearchParams();
  if (input.category && input.category !== 'all') params.set('category', input.category);
  if (input.type) {
    if (input.type !== 'all') params.set('type', input.type);
    else if (input.legacyKind) params.set('kind', input.legacyKind);
  } else if (input.legacyKind) {
    params.set('kind', input.legacyKind);
  }
  if (input.query) params.set('q', input.query.slice(0, MAX_QUERY_LENGTH));
  if (input.project) params.set('project', input.project);
  return params.toString();
}

export function parseProjectSlug(input: string | URLSearchParams): Project | undefined {
  const params = asParams(input);
  return getProject(params.get('project'));
}

/** Canonical id for a possibly-legacy query param ("flighty" → "flighty"). */
export function canonicalProjectSlug(input: string | URLSearchParams): Project['id'] | undefined {
  const params = asParams(input);
  return resolveProjectSlug(params.get('project'));
}

export function hasActiveFilters(filters: FilterState): boolean {
  return (
    filters.category !== 'all' ||
    filters.type !== 'all' ||
    Boolean(filters.legacyKind) ||
    filters.query.trim().length > 0
  );
}

export function isKnownCategory(value: string): boolean {
  return (CATEGORY_IDS as readonly string[]).includes(value);
}
