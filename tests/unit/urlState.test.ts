import { describe, expect, it } from 'vitest';
import {
  DEFAULT_FILTERS,
  buildHomeSearch,
  hasActiveFilters,
  isKnownCategory,
  normalizeCategory,
  normalizeLegacyKind,
  normalizeType,
  parseFilters,
  parseProjectSlug,
} from '../../src/lib/urlState';
import { MAX_QUERY_LENGTH } from '../../src/lib/urlState';

describe('urlState — V2.5', () => {
  it('parses new category/type/query parameters', () => {
    expect(parseFilters('?category=monitoring&type=product&q=fare')).toEqual({
      category: 'monitoring',
      query: 'fare',
      type: 'product',
    });
    expect(parseFilters('?category=learning&type=tool&q=tracker')).toEqual({
      category: 'learning',
      query: 'tracker',
      type: 'tool',
    });
  });

  it('maps old V2 category slugs and keeps legacy ?kind= filters', () => {
    expect(parseFilters('?category=tools&q=fare')).toEqual({
      category: 'all',
      query: 'fare',
      type: 'all',
    });
    expect(parseFilters('?kind=project&category=competitive-programming&q=fare')).toEqual({
      category: 'learning',
      query: 'fare',
      type: 'all',
      legacyKind: 'project',
    });
    expect(parseFilters('?kind=lab')).toEqual({
      category: 'all',
      query: '',
      type: 'all',
      legacyKind: 'lab',
    });
    // Canonical type wins over an old kind parameter.
    expect(parseFilters('?kind=lab&type=product')).toEqual({
      category: 'all',
      query: '',
      type: 'product',
    });
  });

  it('falls back for unknown categories, types and kinds', () => {
    expect(normalizeCategory('nope')).toBe('all');
    expect(normalizeCategory('')).toBe('all');
    expect(normalizeCategory(null)).toBe('all');
    expect(normalizeCategory('MONITORING')).toBe('monitoring');
    expect(normalizeCategory('TOOLS')).toBe('all');
    expect(normalizeCategory('AI-RESEARCH')).toBe('lab');
    expect(normalizeCategory('COMPETITIVE-PROGRAMMING')).toBe('learning');
    expect(normalizeCategory('EXPERIMENTS')).toBe('lab');
    expect(normalizeType('nope')).toBe('all');
    expect(normalizeType('EXPERIMENT')).toBe('experiment');
    expect(normalizeLegacyKind('LAB')).toBe('lab');
    expect(normalizeLegacyKind('project')).toBe('project');
    expect(normalizeLegacyKind('nope')).toBeUndefined();
    expect(parseFilters('category=not-real&type=not-real&q=window')).toEqual({
      category: 'all',
      query: 'window',
      type: 'all',
    });
  });

  it('truncates an overlong query to the documented limit', () => {
    const query = 'x'.repeat(MAX_QUERY_LENGTH + 20);
    expect(parseFilters(new URLSearchParams({ q: query })).query).toHaveLength(MAX_QUERY_LENGTH);
  });

  it('builds clean search strings with canonical type and legacy kind', () => {
    expect(buildHomeSearch({ category: 'all', query: '', type: 'all' })).toBe('');
    expect(buildHomeSearch({ category: 'monitoring', query: 'fare', type: 'all' })).toBe(
      'category=monitoring&q=fare',
    );
    expect(
      buildHomeSearch({ category: 'learning', type: 'tool', legacyKind: 'project', query: 'a b', project: 'study-archive' }),
    ).toBe('category=learning&type=tool&q=a+b&project=study-archive');
    expect(buildHomeSearch({ type: 'experiment' })).toBe('type=experiment');
    expect(buildHomeSearch({ legacyKind: 'project' })).toBe('kind=project');
    expect(buildHomeSearch({ query: 'x'.repeat(MAX_QUERY_LENGTH + 4) }).length).toBeLessThanOrEqual(MAX_QUERY_LENGTH + 5);
  });

  it('detects active filters using category, type, legacy kind and trimmed query', () => {
    expect(hasActiveFilters(DEFAULT_FILTERS)).toBe(false);
    expect(hasActiveFilters({ category: 'all', query: '   ', type: 'all' })).toBe(false);
    expect(hasActiveFilters({ category: 'lab', query: '', type: 'all' })).toBe(true);
    expect(hasActiveFilters({ category: 'all', query: 'fare', type: 'all' })).toBe(true);
    expect(hasActiveFilters({ category: 'all', query: '', type: 'archive' })).toBe(true);
    expect(hasActiveFilters({ category: 'all', query: '', type: 'all', legacyKind: 'lab' })).toBe(true);
  });

  it('resolves canonical and legacy project slugs into the eight-entry register', () => {
    expect(parseProjectSlug(new URLSearchParams({ project: 'flightly' }))?.name).toBe('Flightly');
    expect(parseProjectSlug(new URLSearchParams({ project: 'flighty' }))?.id).toBe('flightly');
    expect(parseProjectSlug(new URLSearchParams({ project: 'flightly' }))?.id).toBe('flightly');
    expect(parseProjectSlug(new URLSearchParams({ project: 'study-archive' }))?.name).toBe('Study Archive');
    expect(parseProjectSlug(new URLSearchParams({ project: 'food-price-radar' }))?.name).toBe('Food Price Radar');
    expect(parseProjectSlug(new URLSearchParams({ project: 'data-driven-homepage' }))?.type).toBe('archive');
    expect(parseProjectSlug(new URLSearchParams({ project: 'not-a-project' }))).toBeUndefined();
    expect(parseProjectSlug(new URLSearchParams())).toBeUndefined();
  });

  it('recognises current category ids without accepting old or arbitrary strings', () => {
    expect(isKnownCategory('lab')).toBe(true);
    expect(isKnownCategory('monitoring')).toBe(true);
    expect(isKnownCategory('experiments')).toBe(false);
    expect(isKnownCategory('nope')).toBe(false);
  });
});
