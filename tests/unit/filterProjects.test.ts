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
  type: 'all',
  ...input,
});

const ids = (input: Partial<FilterState>) => filterProjects(PROJECTS, filters(input)).map((p) => p.id);

describe('filterProjects — V2.5 register', () => {
  it('returns all eight entries for the default filter', () => {
    expect(filterProjects(PROJECTS, filters())).toHaveLength(8);
    expect(ids({})).toEqual([
      'flightly',
      'study-archive',
      'xcpc-vp-tracker',
      'food-price-radar',
      'attention-atlas',
      'ledgerline',
      'typefield',
      'data-driven-homepage',
    ]);
  });

  it('separates products, tools, experiments and archive', () => {
    expect(ids({ type: 'product' })).toEqual(['flightly', 'study-archive']);
    expect(ids({ type: 'tool' })).toEqual(['xcpc-vp-tracker', 'food-price-radar']);
    expect(ids({ type: 'experiment' })).toEqual(['attention-atlas', 'ledgerline', 'typefield']);
    expect(ids({ type: 'archive' })).toEqual(['data-driven-homepage']);
  });

  it('keeps old ?kind=project|lab links meaningful through legacyKind', () => {
    expect(ids({ legacyKind: 'project' })).toEqual([
      'flightly',
      'study-archive',
      'xcpc-vp-tracker',
      'food-price-radar',
    ]);
    expect(ids({ legacyKind: 'lab' })).toEqual(['attention-atlas', 'ledgerline', 'typefield']);
    expect(ids({ legacyKind: 'project', category: 'learning' })).toEqual([
      'study-archive',
      'xcpc-vp-tracker',
    ]);
    expect(ids({ legacyKind: 'project', category: 'lab' })).toEqual([]);
  });

  it('filters by the four V2.5 disciplines', () => {
    expect(ids({ category: 'monitoring' })).toEqual(['flightly', 'food-price-radar']);
    expect(ids({ category: 'learning' })).toEqual(['study-archive', 'xcpc-vp-tracker']);
    expect(ids({ category: 'lab' })).toEqual(['attention-atlas', 'ledgerline', 'typefield']);
    expect(ids({ category: 'archive' })).toEqual(['data-driven-homepage']);
    expect(ids({ category: 'monitoring', type: 'product' })).toEqual(['flightly']);
  });

  it('searches names, descriptions, stack and keywords without case sensitivity', () => {
    expect(ids({ query: 'FLIGHTLY' })).toEqual(['flightly']);
    expect(ids({ query: 'attention' })).toContain('attention-atlas');
    expect(ids({ query: 'localStorage' })).toEqual(expect.arrayContaining(['xcpc-vp-tracker', 'ledgerline']));
    expect(ids({ query: 'lab experiment' })).toEqual(['attention-atlas', 'ledgerline', 'typefield']);
    expect(ids({ query: 'real project' })).toEqual([
      'flightly',
      'study-archive',
      'xcpc-vp-tracker',
      'food-price-radar',
    ]);
    expect(ids({ query: '刷题' })).toEqual(['study-archive', 'xcpc-vp-tracker']);
    expect(ids({ query: '团购' })).toEqual(['food-price-radar']);
  });

  it('requires every token and combines category with query', () => {
    expect(ids({ category: 'monitoring', query: 'fare' })).toEqual(['flightly']);
    expect(ids({ category: 'monitoring', query: 'fare ledger' })).toEqual([]);
    expect(ids({ category: 'lab', query: 'flightly' })).toEqual([]);
    expect(ids({ query: 'zzzz-no-match' })).toEqual([]);
  });

  it('normalises accents and whitespace', () => {
    expect(normalizeSearchText('  Cafe\u0301   NOIR ')).toBe('cafe noir');
    expect(queryTokens('  two   words ')).toEqual(['two', 'words']);
    expect(projectMatchesQuery(PROJECTS[0], '')).toBe(true);
  });

  it('describes empty results with query, type and category labels', () => {
    const labLabel = CATEGORY_BY_ID.lab.label;
    const archiveLabel = CATEGORY_BY_ID.archive.label;
    expect(describeEmptyResult(filters({ category: 'lab', query: 'flight' }), labLabel)).toBe(
      'No projects match “flight” in LAB & INTERFACE.',
    );
    expect(describeEmptyResult(filters({ query: 'zzzz' }), 'ALL')).toBe('No projects match “zzzz”.');
    expect(describeEmptyResult(filters(), 'ALL')).toBe('Nothing matches those filters.');
    expect(describeEmptyResult(filters({ type: 'product', category: 'archive' }), archiveLabel)).toBe(
      'No products have been filed under ARCHIVE yet.',
    );
    expect(
      describeEmptyResult(filters({ type: 'experiment', category: 'lab', query: 'zz' }), labLabel),
    ).toBe('No lab experiments match “zz” in LAB & INTERFACE.');
    expect(describeEmptyResult(filters({ type: 'tool', query: 'zz' }), 'ALL')).toBe('No tools match “zz”.');
  });
});
