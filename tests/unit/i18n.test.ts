import { describe, expect, it } from 'vitest';
import { getCategories, getCategoryById } from '../../src/data/categories';
import { SECTIONS, getSections } from '../../src/data/sections';
import { PROJECTS } from '../../src/data/projects';
import { buildPalette, paletteSummary } from '../../src/lib/palette';
import { describeEmptyResult, filterProjects } from '../../src/lib/filterProjects';
import { getProjectBySlug, getProjects } from '../../src/i18n/projectCopy';

describe('localized register data', () => {
  it('keeps English intact and provides meaningful Chinese project copy', () => {
    const en = getProjects('en');
    const zh = getProjects('zh');
    expect(en).toBe(PROJECTS);
    expect(zh).toHaveLength(5);
    expect(en[0].tagline).toBe('A personal flight price atlas.');
    expect(zh[0].tagline).toBe('只给一个人使用的机票价格观测图集。');
    expect(zh[0].background).toHaveLength(2);
    expect(zh[0].problem).toHaveLength(2);
    expect(zh.every((project) => /[\u4e00-\u9fff]/.test(project.summary))).toBe(true);
    expect(getProjectBySlug('flightly', 'zh')?.demoTitle).toBe('页内票价场');
    expect(getProjectBySlug('unknown', 'zh')).toBeUndefined();
    // Project titles, slugs, real links and repo facts never change with language.
    expect(zh.map((project) => project.slug)).toEqual(en.map((project) => project.slug));
    expect(zh.map((project) => project.repoUrl)).toEqual(en.map((project) => project.repoUrl));
    expect(zh.map((project) => project.demoUrl)).toEqual(en.map((project) => project.demoUrl));
    expect(zh[0].github).toEqual(en[0].github);
    expect(zh[0].kind).toBe('project');
    expect(zh[2].kind).toBe('lab');
  });

  it('provides the verified real-project facts and honest lab labelling', () => {
    expect(getProjectBySlug('flightly')?.repoUrl).toBe('https://github.com/Wat-sons/flightly');
    expect(getProjectBySlug('flightly')?.demoUrl).toBe('https://wat-sons.github.io/flightly/');
    expect(getProjectBySlug('xcpc-vp-tracker')?.repoUrl).toBe(
      'https://github.com/Wat-sons/XCPC-VP-Tracker',
    );
    expect(getProjectBySlug('xcpc-vp-tracker')?.demoUrl).toBe(
      'https://wat-sons.github.io/XCPC-VP-Tracker/',
    );
    for (const slug of ['attention-atlas', 'ledgerline', 'typefield']) {
      const project = getProjectBySlug(slug);
      expect(project?.kind).toBe('lab');
      expect(project?.demoUrl).toBeUndefined();
      expect(project?.github).toBeUndefined();
      expect(project?.repoUrl).toContain('github.com/Wat-sons/wat-sons-lab/blob/main/');
    }
    expect(getProjectBySlug('flightly')?.github?.repo).toBe('Wat-sons/flightly');
    expect(getProjectBySlug('xcpc-vp-tracker')?.github?.language).toBe('JavaScript');
  });

  it('localizes categories and sections without changing their IDs', () => {
    expect(getCategoryById('tools', 'en').label).toBe('TOOLS');
    expect(getCategoryById('tools', 'zh').label).toBe('工具');
    expect(getCategories('zh').map((category) => category.label)).toEqual([
      '全部',
      '工具',
      'AI 与研究',
      '算法竞赛',
      '实验',
    ]);
    expect(getSections('zh').map((section) => section.id)).toEqual(SECTIONS.map((section) => section.id));
    expect(getSections('zh')[1]).toMatchObject({ id: 'work', label: '精选作品', navLabel: '作品' });
  });
});

describe('Chinese search and filtering', () => {
  const zh = getProjects('zh');

  it('finds projects by Chinese keywords as well as their English material', () => {
    expect(filterProjects(zh, { category: 'all', query: '机票', kind: 'all' }, 'zh').map((p) => p.slug)).toEqual([
      'flightly',
    ]);
    expect(filterProjects(zh, { category: 'all', query: '小钱', kind: 'all' }, 'zh').map((p) => p.slug)).toEqual([
      'ledgerline',
    ]);
    expect(filterProjects(zh, { category: 'all', query: '账本', kind: 'all' }, 'zh').map((p) => p.slug)).toEqual([
      'ledgerline',
    ]);
    expect(filterProjects(zh, { category: 'all', query: 'fare', kind: 'all' }, 'zh').map((p) => p.slug)).toEqual([
      'flightly',
    ]);
    expect(
      filterProjects(zh, { category: 'all', query: 'type', kind: 'all' }, 'zh').map((p) => p.slug),
    ).toContain('typefield');
    expect(filterProjects(zh, { category: 'tools', query: '', kind: 'all' }, 'zh').map((p) => p.slug)).toEqual([
      'flightly',
      'ledgerline',
    ]);
    expect(filterProjects(zh, { category: 'experiments', query: 'flightly', kind: 'all' }, 'zh')).toEqual([]);
    expect(filterProjects(zh, { category: 'all', query: '', kind: 'lab' }, 'zh').map((p) => p.slug)).toEqual([
      'attention-atlas',
      'ledgerline',
      'typefield',
    ]);
    expect(filterProjects(zh, { category: 'all', query: '', kind: 'project' }, 'zh').map((p) => p.slug)).toEqual([
      'flightly',
      'xcpc-vp-tracker',
    ]);
  });

  it('describes empty Chinese results without falling back to English', () => {
    expect(
      describeEmptyResult({ category: 'experiments', query: 'flight', kind: 'all' }, '实验', 'zh'),
    ).toContain('实验');
    expect(describeEmptyResult({ category: 'all', query: 'zzzz', kind: 'all' }, '全部', 'zh')).toBe(
      '没有与“zzzz”匹配的项目。',
    );
    expect(describeEmptyResult({ category: 'all', query: '', kind: 'all' }, '全部', 'zh')).toBe(
      '没有符合这些筛选条件的项目。',
    );
    expect(describeEmptyResult({ category: 'experiments', query: '', kind: 'project' }, '实验', 'zh')).toBe(
      '「实验」下还没有归档任何项目。',
    );
  });
});

describe('localized command palette', () => {
  const build = (query = '', category: 'all' | 'tools' = 'all') =>
    buildPalette({
      projects: getProjects('zh'),
      sections: getSections('zh'),
      filters: { query, category, kind: 'all' },
      theme: 'light',
      locale: 'zh',
    });

  it('builds Chinese groups, project commands and the language action', () => {
    const model = build();
    expect(model.items).toHaveLength(17);
    expect(model.groups.map((group) => group.meta.label)).toEqual(['登记表', '跳转', '源码', '操作']);
    expect(model.items.some((item) => item.action.kind === 'toggle-locale')).toBe(true);
    expect(model.items.find((item) => item.id === 'project-flightly')?.trailing).toBe('打开案卷');
    expect(model.items.find((item) => item.id === 'source-flightly')?.title).toBe('GitHub 仓库 — Flightly');
    expect(model.items.find((item) => item.id === 'source-attention-atlas')?.title).toBe(
      '本站源码 — Attention Atlas',
    );
    expect(model.items.find((item) => item.id === 'action-theme')?.title).toBe('切换到深色主题');
    expect(paletteSummary(model)).toBe('17 条命令');
  });

  it('matches Chinese keywords for theme, language and categories', () => {
    const theme = build('主题');
    expect(theme.items).toHaveLength(1);
    expect(theme.items[0].action).toEqual({ kind: 'toggle-theme' });
    const language = build('英文');
    expect(language.items.some((item) => item.action.kind === 'toggle-locale')).toBe(true);
    const tools = build('', 'tools');
    expect(tools.items).toHaveLength(4);
    expect(paletteSummary(tools)).toBe('4 条命令 · 工具');
    expect(build('没有这个').isEmpty).toBe(true);
    expect(paletteSummary(build('没有这个'))).toBe('没有找到命令');
  });
});
