import { describe, expect, it } from 'vitest';
import { CATEGORY_BY_ID } from '../../src/data/categories';
import { PROJECTS } from '../../src/data/projects';
import {
  describeEmptyResult,
  filterProjects,
  normalizeSearchText,
  projectMatchesQuery,
  queryTokens,
} from '../../src/lib/filterProjects';

describe('filterProjects', () => {
  it('returns every project for the default filter', () => {
    expect(filterProjects(PROJECTS, { category: 'all', query: '' })).toHaveLength(5);
  });

  it('filters by category', () => {
    expect(filterProjects(PROJECTS, { category: 'tools', query: '' }).map((p) => p.slug)).toEqual([
      'flighty',
      'ledgerline',
    ]);
    expect(
      filterProjects(PROJECTS, { category: 'competitive-programming', query: '' }).map(
        (p) => p.slug,
      ),
    ).toEqual(['xcpc-vp-tracker']);
  });

  it('searches title, tagline, summary, stack and keywords without case sensitivity', () => {
    expect(filterProjects(PROJECTS, { category: 'all', query: 'FLIGHTY' }).map((p) => p.slug)).toEqual([
      'flighty',
    ]);
    expect(filterProjects(PROJECTS, { category: 'all', query: 'attention' }).map((p) => p.slug)).toContain(
      'attention-atlas',
    );
    expect(filterProjects(PROJECTS, { category: 'all', query: 'localStorage' }).map((p) => p.slug)).toEqual(
      expect.arrayContaining(['xcpc-vp-tracker', 'ledgerline']),
    );
  });

  it('requires every token to match and combines category with query', () => {
    expect(filterProjects(PROJECTS, { category: 'tools', query: 'fare' }).map((p) => p.slug)).toEqual([
      'flighty',
    ]);
    expect(filterProjects(PROJECTS, { category: 'tools', query: 'fare ledger' })).toHaveLength(0);
    expect(filterProjects(PROJECTS, { category: 'experiments', query: 'flighty' })).toHaveLength(0);
  });

  it('returns an empty list when nothing matches', () => {
    const filtered = filterProjects(PROJECTS, { category: 'all', query: 'zzzz-no-match' });
    expect(filtered).toEqual([]);
  });

  it('normalises accents and whitespace', () => {
    expect(normalizeSearchText('  Café   NOIR ')).toBe('cafe noir');
    expect(queryTokens('  two   words ')).toEqual(['two', 'words']);
    expect(projectMatchesQuery(PROJECTS[0], '')).toBe(true);
  });

  it('describes empty results using query and category label', () => {
    const categoryLabel = CATEGORY_BY_ID.experiments.label;
    expect(
      describeEmptyResult({ category: 'experiments', query: 'flight' }, categoryLabel),
    ).toBe('No projects match “flight” in EXPERIMENTS.');
    expect(describeEmptyResult({ category: 'all', query: 'zzzz' }, 'ALL')).toBe(
      'No projects match “zzzz”.',
    );
    expect(describeEmptyResult({ category: 'all', query: '' }, 'ALL')).toBe(
      'Nothing matches those filters.',
    );
  });
});
