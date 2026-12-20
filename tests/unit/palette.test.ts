import { describe, expect, it } from 'vitest';
import type { CategoryId } from '../../src/data/categories';
import { PROJECTS } from '../../src/data/projects';
import { SECTIONS } from '../../src/data/sections';
import { buildPalette, paletteSummary } from '../../src/lib/palette';

function model(query = '', category: CategoryId = 'all') {
  return buildPalette({
    projects: PROJECTS,
    sections: SECTIONS,
    filters: { query, category, type: 'all' },
    theme: 'light',
  });
}

describe('command palette model — V2.5', () => {
  it('builds the full eight-entry menu in grouped order', () => {
    const palette = model();
    expect(palette.groups.map((group) => group.meta.id)).toEqual(['projects', 'jump', 'github', 'actions']);
    expect(palette.groups.find((group) => group.meta.id === 'projects')?.items).toHaveLength(8);
    expect(palette.groups.find((group) => group.meta.id === 'jump')?.items).toHaveLength(5);
    expect(palette.groups.find((group) => group.meta.id === 'github')?.items).toHaveLength(8);
    expect(palette.groups.find((group) => group.meta.id === 'actions')?.items).toHaveLength(2);
    expect(palette.items).toHaveLength(23);
    expect(palette.isEmpty).toBe(false);
  });

  it('carries the V2.5 type and category into command subtitles', () => {
    const palette = model();
    expect(palette.items.find((item) => item.id === 'project-flightly')?.subtitle).toContain(
      'Product · MONITORING & DATA ·',
    );
    expect(palette.items.find((item) => item.id === 'project-attention-atlas')?.subtitle).toContain(
      'Lab experiment · LAB & INTERFACE ·',
    );
    expect(palette.items.find((item) => item.id === 'project-data-driven-homepage')?.subtitle).toContain(
      'Archive · ARCHIVE ·',
    );
    expect(palette.items.find((item) => item.id === 'source-flightly')?.title).toBe(
      'GitHub repository — Flightly',
    );
    expect(palette.items.find((item) => item.id === 'source-attention-atlas')?.title).toBe(
      'Source in this register — Attention Atlas',
    );
    expect(palette.items.find((item) => item.id === 'source-study-archive')?.title).toBe(
      'Source in parent repository — Study Archive',
    );
    expect(palette.items.find((item) => item.id === 'source-study-archive')?.subtitle).toContain('quiz/');
  });

  it('filters projects and source actions by the new category, hiding jump/actions', () => {
    const palette = model('', 'lab');
    expect(palette.groups.map((group) => group.meta.id)).toEqual(['projects', 'github']);
    expect(palette.items.every((item) => item.group === 'projects' || item.group === 'github')).toBe(true);
    expect(palette.items.filter((item) => item.group === 'projects').map((item) => item.title)).toEqual([
      'Attention Atlas',
      'Ledgerline',
      'Typefield',
    ]);
    expect(palette.items.filter((item) => item.group === 'github')).toHaveLength(3);
    expect(palette.items).toHaveLength(6);
    expect(paletteSummary(palette)).toBe('6 commands in LAB & INTERFACE');
  });

  it('matches a project name and shows the project and its source', () => {
    const palette = model('attention');
    const projects = palette.items.filter((item) => item.group === 'projects');
    const sources = palette.items.filter((item) => item.group === 'github');
    expect(projects).toHaveLength(1);
    expect(projects[0].title).toBe('Attention Atlas');
    expect(sources).toHaveLength(1);
    expect(sources[0].action).toMatchObject({ kind: 'open-source', slug: 'attention-atlas' });
    // A section command may also match ("attention" is a keyword of Experiments).
    expect(
      palette.items.some(
        (item) => item.action.kind === 'jump-section' && item.action.sectionId === 'experiments',
      ),
    ).toBe(true);
  });

  it('matches section commands and actions by keyword', () => {
    const section = model('work');
    expect(
      section.items.some((item) => item.action.kind === 'jump-section' && item.action.sectionId === 'work'),
    ).toBe(true);
    const experiments = model('experiments');
    expect(
      experiments.items.some(
        (item) => item.action.kind === 'jump-section' && item.action.sectionId === 'experiments',
      ),
    ).toBe(true);
    const theme = model('theme');
    expect(theme.items).toHaveLength(1);
    expect(theme.items[0].action).toEqual({ kind: 'toggle-theme' });
    expect(theme.items[0].title).toBe('Switch to dark theme');
  });

  it('uses the current theme for the toggle action label', () => {
    const palette = buildPalette({
      projects: PROJECTS,
      sections: SECTIONS,
      filters: { query: 'theme', category: 'all', type: 'all' },
      theme: 'dark',
    });
    expect(palette.items[0].title).toBe('Switch to light theme');
  });

  it('exposes eight source commands with the real URL for every entry', () => {
    const palette = model('github');
    const sources = palette.items.filter((item) => item.group === 'github');
    expect(sources).toHaveLength(8);
    for (const item of sources) {
      const action = item.action;
      if (action.kind === 'open-source') {
        expect(action.url).toMatch(/^https:\/\/github\.com\/Wat-sons\//);
        const project = PROJECTS.find((entry) => entry.id === action.slug);
        expect(project).toBeDefined();
        expect(project?.githubUrl).toBe(action.url);
      } else {
        throw new Error('Expected an open-source action');
      }
    }
  });

  it('returns an explicit empty model when no command matches', () => {
    const palette = model('zzzz');
    expect(palette.isEmpty).toBe(true);
    expect(palette.items).toEqual([]);
    expect(palette.groups).toEqual([]);
    expect(paletteSummary(palette)).toBe('No commands found');
    const wrongCategory = model('flightly', 'lab');
    expect(wrongCategory.isEmpty).toBe(true);
  });

  it('treats an empty category + query as the full menu', () => {
    const palette = model('   ');
    expect(palette.isEmpty).toBe(false);
    expect(palette.items).toHaveLength(23);
  });
});
