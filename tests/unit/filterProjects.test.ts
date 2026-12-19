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
import type { FilterState } from '../../src/lib/urlState';

const filters = (input: Partial<FilterState> = {}): FilterState => ({
  category: 'all',
  query: '',
  kind: 'all',
  ...input,
});

describe('filterProjects', () => {
  it('returns every project for the default filter', () => {
    expect(filterProjects(PROJECTS, filters())).toHaveLength(5);
  });

  it('separates real Projects from Lab Experiments', () => {
    expect(filterProjects(PROJECTS, filters({ kind: 'project' })).map((p) => p.slug)).toEqual([
      'flightly',
      'xcpc-vp-tracker',
    ]);
    expect(filterProjects(PROJECTS, filters({ kind: 'lab' })).map((p) => p.slug)).toEqual([
      'attention-atlas',
      'ledgerline',
      'typefield',
    ]);
    expect(filterProjects(PROJECTS, filters({ kind: 'lab', category: 'tools' })).map((p) => p.slug)).toEqual([
      'ledgerline',
    ]);
    expect(filterProjects(PROJECTS, filters({ kind: 'project', category: 'experiments' }))).toEqual([]);
  });

  it('filters by category', () => {
    expect(filterProjects(PROJECTS, filters({ category: 'tools' })).map((p) => p.slug)).toEqual([
      'flightly',
      'ledgerline',
    ]);
    expect(
      filterProjects(PROJECTS, filters({ category: 'competitive-programming' })).map((p) => p.slug),
    ).toEqual(['xcpc-vp-tracker']);
  });

  it('searches title, tagline, summary, stack and keywords without case sensitivity', () => {
    expect(filterProjects(PROJECTS, filters({ query: 'FLIGHTLY' })).map((p) => p.slug)).toEqual([
      'flightly',
    ]);
    expect(filterProjects(PROJECTS, filters({ query: 'attention' })).map((p) => p.slug)).toContain(
      'attention-atlas',
    );
    expect(filterProjects(PROJECTS, filters({ query: 'localStorage' })).map((p) => p.slug)).toEqual(
      expect.arrayContaining(['xcpc-vp-tracker', 'ledgerline']),
    );
    // Kind keywords are searchable too.
    expect(filterProjects(PROJECTS, filters({ query: 'lab experiment' })).map((p) => p.slug)).toEqual([
      'attention-atlas',
      'ledgerline',
      'typefield',
    ]);
    expect(filterProjects(PROJECTS, filters({ query: 'real project' })).map((p) => p.slug)).toEqual([
      'flightly',
      'xcpc-vp-tracker',
    ]);
  });

  it('requires every token to match and combines category with query', () => {
    expect(filterProjects(PROJECTS, filters({ category: 'tools', query: 'fare' })).map((p) => p.slug)).toEqual([
      'flightly',
    ]);
    expect(filterProjects(PROJECTS, filters({ category: 'tools', query: 'fare ledger' }))).toHaveLength(0);
    expect(filterProjects(PROJECTS, filters({ category: 'experiments', query: 'flightly' }))).toHaveLength(0);
  });

  it('returns an empty list when nothing matches', () => {
    const filtered = filterProjects(PROJECTS, filters({ query: 'zzzz-no-match' }));
    expect(filtered).toEqual([]);
  });

  it('normalises accents and whitespace', () => {
    expect(normalizeSearchText('  Cafe\u0301   NOIR ')).toBe('cafe noir');
    expect(queryTokens('  two   words ')).toEqual(['two', 'words']);
    expect(projectMatchesQuery(PROJECTS[0], '')).toBe(true);
  });

  it('describes empty results using query, kind and category labels', () => {
    const categoryLabel = CATEGORY_BY_ID.experiments.label;
    expect(
      describeEmptyResult(filters({ category: 'experiments', query: 'flight' }), categoryLabel),
    ).toBe('No projects match “flight” in EXPERIMENTS.');
    expect(describeEmptyResult(filters({ query: 'zzzz' }), 'ALL')).toBe('No projects match “zzzz”.');
    expect(describeEmptyResult(filters(), 'ALL')).toBe('Nothing matches those filters.');
    expect(describeEmptyResult(filters({ kind: 'project', category: 'experiments' }), categoryLabel)).toBe(
      'No projects have been filed under EXPERIMENTS yet.',
    );
    expect(describeEmptyResult(filters({ kind: 'lab', category: 'experiments', query: 'zz' }), categoryLabel)).toBe(
      'No lab experiments match “zz” in EXPERIMENTS.',
    );
  });
});
