import { describe, expect, it } from 'vitest';
import {
  DEFAULT_FILTERS,
  buildHomeSearch,
  hasActiveFilters,
  isKnownCategory,
  normalizeCategory,
  parseFilters,
  parseProjectSlug,
} from '../../src/lib/urlState';
import { MAX_QUERY_LENGTH } from '../../src/lib/urlState';

describe('urlState', () => {
  it('parses known category and query parameters', () => {
    expect(parseFilters('?category=tools&q=fare')).toEqual({ category: 'tools', query: 'fare' });
  });

  it('falls back to all for unknown or empty categories', () => {
    expect(normalizeCategory('nope')).toBe('all');
    expect(normalizeCategory('')).toBe('all');
    expect(normalizeCategory(null)).toBe('all');
    expect(normalizeCategory('TOOLS')).toBe('tools');
    expect(parseFilters('category=not-real&q=window')).toEqual({
      category: 'all',
      query: 'window',
    });
  });

  it('truncates an overlong query to the documented limit', () => {
    const query = 'x'.repeat(MAX_QUERY_LENGTH + 20);
    expect(parseFilters(new URLSearchParams({ q: query })).query).toHaveLength(MAX_QUERY_LENGTH);
  });

  it('builds clean search strings and omits defaults', () => {
    expect(buildHomeSearch({ category: 'all', query: '' })).toBe('');
    expect(buildHomeSearch({ category: 'tools', query: 'fare' })).toBe('category=tools&q=fare');
    expect(buildHomeSearch({ category: 'tools', query: 'a b', project: 'flighty' })).toBe(
      'category=tools&q=a+b&project=flighty',
    );
  });

  it('detects active filters using trimmed query', () => {
    expect(hasActiveFilters(DEFAULT_FILTERS)).toBe(false);
    expect(hasActiveFilters({ category: 'all', query: '   ' })).toBe(false);
    expect(hasActiveFilters({ category: 'tools', query: '' })).toBe(true);
    expect(hasActiveFilters({ category: 'all', query: 'fare' })).toBe(true);
  });

  it('resolves only valid project slugs', () => {
    expect(parseProjectSlug(new URLSearchParams({ project: 'flighty' }))?.title).toBe('Flighty');
    expect(parseProjectSlug(new URLSearchParams({ project: 'not-a-project' }))).toBeUndefined();
    expect(parseProjectSlug(new URLSearchParams())).toBeUndefined();
  });

  it('recognises category ids without accepting all arbitrary strings', () => {
    expect(isKnownCategory('experiments')).toBe(true);
    expect(isKnownCategory('nope')).toBe(false);
  });
});
