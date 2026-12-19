import { describe, expect, it } from 'vitest';
import type { CategoryId } from '../../src/data/categories';
import { PROJECTS } from '../../src/data/projects';
import { SECTIONS } from '../../src/data/sections';
import { buildPalette, paletteSummary } from '../../src/lib/palette';

function model(query = '', category: CategoryId = 'all') {
  return buildPalette({
    projects: PROJECTS,
    sections: SECTIONS,
    filters: { query, category, kind: 'all' },
    theme: 'light',
  });
}

describe('command palette model', () => {
  it('builds the full default menu in grouped order', () => {
    const palette = model();
    expect(palette.groups.map((group) => group.meta.id)).toEqual(['projects', 'jump', 'github', 'actions']);
    expect(palette.groups.find((group) => group.meta.id === 'projects')?.items).toHaveLength(5);
    expect(palette.groups.find((group) => group.meta.id === 'jump')?.items).toHaveLength(5);
    expect(palette.groups.find((group) => group.meta.id === 'github')?.items).toHaveLength(5);
    expect(palette.groups.find((group) => group.meta.id === 'actions')?.items).toHaveLength(2);
    expect(palette.items).toHaveLength(17);
    expect(palette.isEmpty).toBe(false);
  });

  it('carries the Projects / Lab Experiments distinction into command subtitles', () => {
    const palette = model();
    expect(palette.items.find((item) => item.id === 'project-flightly')?.subtitle).toContain('Project ·');
    expect(palette.items.find((item) => item.id === 'project-attention-atlas')?.subtitle).toContain(
      'Lab experiment ·',
    );
    expect(palette.items.find((item) => item.id === 'source-flightly')?.title).toBe(
      'GitHub repository — Flightly',
    );
    expect(palette.items.find((item) => item.id === 'source-attention-atlas')?.title).toBe(
      'Source in this register — Attention Atlas',
    );
  });

  it('filters projects and source actions by category, hiding jump/actions', () => {
    const palette = model('', 'tools');
    expect(palette.groups.map((group) => group.meta.id)).toEqual(['projects', 'github']);
    expect(palette.items.every((item) => item.group === 'projects' || item.group === 'github')).toBe(true);
    expect(palette.items.filter((item) => item.group === 'projects').map((item) => item.title)).toEqual([
      'Flightly',
      'Ledgerline',
    ]);
    expect(palette.items.filter((item) => item.group === 'github')).toHaveLength(2);
    expect(paletteSummary(palette)).toBe('4 commands in TOOLS');
  });

  it('matches project names and shows the project and its source', () => {
    const palette = model('attention');
    const projects = palette.items.filter((item) => item.group === 'projects');
    const sources = palette.items.filter((item) => item.group === 'github');
    expect(projects).toHaveLength(1);
    expect(projects[0].title).toBe('Attention Atlas');
    expect(sources).toHaveLength(1);
    expect(sources[0].action).toMatchObject({ kind: 'open-source', slug: 'attention-atlas' });
    expect(palette.items.some((item) => item.group === 'jump')).toBe(false);
  });

  it('matches section commands and actions by keyword', () => {
    const section = model('work');
    expect(section.items.some((item) => item.action.kind === 'jump-section' && item.action.sectionId === 'work')).toBe(
      true,
    );
    const theme = model('theme');
    expect(theme.items).toHaveLength(1);
    expect(theme.items[0].action).toEqual({ kind: 'toggle-theme' });
    expect(theme.items[0].title).toBe('Switch to dark theme');
  });

  it('uses the current theme for the toggle action label', () => {
    const palette = buildPalette({
      projects: PROJECTS,
      sections: SECTIONS,
      filters: { query: 'theme', category: 'all', kind: 'all' },
      theme: 'dark',
    });
    expect(palette.items[0].title).toBe('Switch to light theme');
  });

  it('exposes source commands that carry the real repo or in-register source URL', () => {
    const palette = model('github');
    const sources = palette.items.filter((item) => item.group === 'github');
    expect(sources).toHaveLength(5);
    for (const item of sources) {
      const action = item.action;
      if (action.kind === 'open-source') {
        expect(action.url).toMatch(/^https:\/\/github\.com\/Wat-sons\//);
        const project = PROJECTS.find((entry) => entry.slug === action.slug);
        expect(project).toBeDefined();
        expect(project?.repoUrl).toBe(action.url);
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
    const experiments = model('flighty', 'experiments');
    expect(experiments.isEmpty).toBe(true);
  });

  it('treats an empty category + query as the full menu', () => {
    const palette = model('   ');
    expect(palette.isEmpty).toBe(false);
    expect(palette.items).toHaveLength(17);
  });
});
