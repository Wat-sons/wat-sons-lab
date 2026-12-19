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
    expect(en[0].tagline).toBe('A calmer way to read a fare.');
    expect(zh[0].tagline).toBe('更从容地读懂一张票价。');
    expect(zh[0].intro).toHaveLength(2);
    expect(zh.every((project) => /[\u4e00-\u9fff]/.test(project.summary))).toBe(true);
    expect(getProjectBySlug('flighty', 'zh')?.demoTitle).toBe('票价场');
    expect(getProjectBySlug('unknown', 'zh')).toBeUndefined();
    // Project titles remain the brand names; IDs/codes and links never change.
    expect(zh.map((project) => project.slug)).toEqual(en.map((project) => project.slug));
    expect(zh.map((project) => project.githubUrl)).toEqual(en.map((project) => project.githubUrl));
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
    expect(filterProjects(zh, { category: 'all', query: '机票' }, 'zh').map((p) => p.slug)).toEqual(['flighty']);
    expect(filterProjects(zh, { category: 'all', query: '小钱' }, 'zh').map((p) => p.slug)).toEqual(['ledgerline']);
    expect(filterProjects(zh, { category: 'all', query: '账本' }, 'zh').map((p) => p.slug)).toEqual([
      'xcpc-vp-tracker',
      'ledgerline',
    ]);
    expect(filterProjects(zh, { category: 'all', query: 'fare' }, 'zh').map((p) => p.slug)).toEqual(['flighty']);
    expect(filterProjects(zh, { category: 'all', query: 'type' }, 'zh').map((p) => p.slug)).toContain('typefield');
    expect(filterProjects(zh, { category: 'tools', query: '' }, 'zh').map((p) => p.slug)).toEqual([
      'flighty',
      'ledgerline',
    ]);
    expect(filterProjects(zh, { category: 'experiments', query: 'flighty' }, 'zh')).toEqual([]);
  });

  it('describes empty Chinese results without falling back to English', () => {
    expect(describeEmptyResult({ category: 'experiments', query: 'flight' }, '实验', 'zh')).toContain('实验');
    expect(describeEmptyResult({ category: 'all', query: 'zzzz' }, '全部', 'zh')).toBe(
      '没有与“zzzz”匹配的项目。',
    );
    expect(describeEmptyResult({ category: 'all', query: '' }, '全部', 'zh')).toBe('没有符合这些筛选条件的项目。');
  });
});

describe('localized command palette', () => {
  const build = (query = '', category: 'all' | 'tools' = 'all') =>
    buildPalette({
      projects: getProjects('zh'),
      sections: getSections('zh'),
      filters: { query, category },
      theme: 'light',
      locale: 'zh',
    });

  it('builds Chinese groups, project commands and the language action', () => {
    const model = build();
    expect(model.items).toHaveLength(17);
    expect(model.groups.map((group) => group.meta.label)).toEqual(['项目', '跳转', 'GitHub 搜索', '操作']);
    expect(model.items.some((item) => item.action.kind === 'toggle-locale')).toBe(true);
    expect(model.items.find((item) => item.id === 'project-flighty')?.trailing).toBe('打开案卷');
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
