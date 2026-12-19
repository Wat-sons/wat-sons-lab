import { describe, expect, it } from 'vitest';
import {
  DEFAULT_FILTERS,
  buildHomeSearch,
  hasActiveFilters,
  isKnownCategory,
  normalizeCategory,
  normalizeKind,
  parseFilters,
  parseProjectSlug,
} from '../../src/lib/urlState';
import { MAX_QUERY_LENGTH } from '../../src/lib/urlState';

describe('urlState', () => {
  it('parses known category, kind and query parameters', () => {
    expect(parseFilters('?category=tools&q=fare')).toEqual({
      category: 'tools',
      query: 'fare',
      kind: 'all',
    });
    expect(parseFilters('?kind=project&category=tools&q=fare')).toEqual({
      category: 'tools',
      query: 'fare',
      kind: 'project',
    });
    expect(parseFilters('?kind=lab')).toEqual({ category: 'all', query: '', kind: 'lab' });
  });

  it('falls back to all for unknown or empty categories and kinds', () => {
    expect(normalizeCategory('nope')).toBe('all');
    expect(normalizeCategory('')).toBe('all');
    expect(normalizeCategory(null)).toBe('all');
    expect(normalizeCategory('TOOLS')).toBe('tools');
    expect(normalizeKind('nope')).toBe('all');
    expect(normalizeKind('LAB')).toBe('lab');
    expect(parseFilters('category=not-real&kind=not-real&q=window')).toEqual({
      category: 'all',
      query: 'window',
      kind: 'all',
    });
  });

  it('truncates an overlong query to the documented limit', () => {
    const query = 'x'.repeat(MAX_QUERY_LENGTH + 20);
    expect(parseFilters(new URLSearchParams({ q: query })).query).toHaveLength(MAX_QUERY_LENGTH);
  });

  it('builds clean search strings and omits defaults', () => {
    expect(buildHomeSearch({ category: 'all', query: '', kind: 'all' })).toBe('');
    expect(buildHomeSearch({ category: 'tools', query: 'fare', kind: 'all' })).toBe('category=tools&q=fare');
    expect(buildHomeSearch({ category: 'tools', kind: 'lab', query: 'a b', project: 'flighty' })).toBe(
      'category=tools&kind=lab&q=a+b&project=flighty',
    );
    expect(buildHomeSearch({ kind: 'project' })).toBe('kind=project');
  });

  it('detects active filters using trimmed query and kind', () => {
    expect(hasActiveFilters(DEFAULT_FILTERS)).toBe(false);
    expect(hasActiveFilters({ category: 'all', query: '   ', kind: 'all' })).toBe(false);
    expect(hasActiveFilters({ category: 'tools', query: '', kind: 'all' })).toBe(true);
    expect(hasActiveFilters({ category: 'all', query: 'fare', kind: 'all' })).toBe(true);
    expect(hasActiveFilters({ category: 'all', query: '', kind: 'lab' })).toBe(true);
  });

  it('resolves canonical and legacy project slugs', () => {
    expect(parseProjectSlug(new URLSearchParams({ project: 'flighty' }))?.title).toBe('Flightly');
    expect(parseProjectSlug(new URLSearchParams({ project: 'flighty' }))?.slug).toBe('flightly');
    expect(parseProjectSlug(new URLSearchParams({ project: 'flightly' }))?.slug).toBe('flightly');
    expect(parseProjectSlug(new URLSearchParams({ project: 'not-a-project' }))).toBeUndefined();
    expect(parseProjectSlug(new URLSearchParams())).toBeUndefined();
  });

  it('recognises category ids without accepting all arbitrary strings', () => {
    expect(isKnownCategory('experiments')).toBe(true);
    expect(isKnownCategory('nope')).toBe(false);
  });
});
