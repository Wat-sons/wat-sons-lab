import { describe, expect, it } from 'vitest';
import { getCategories, getCategoryById } from '../../src/data/categories';
import { SECTIONS, getSections } from '../../src/data/sections';
import { PROJECTS } from '../../src/data/projects';
import { buildPalette, paletteSummary } from '../../src/lib/palette';
import { describeEmptyResult, filterProjects } from '../../src/lib/filterProjects';
import { getProjectBySlug, getProjects } from '../../src/i18n/projectCopy';

describe('localized register data — V2.5', () => {
  it('keeps English intact and provides meaningful Chinese project copy', () => {
    const en = getProjects('en');
    const zh = getProjects('zh');
    expect(en).toBe(PROJECTS);
    expect(zh).toHaveLength(8);
    expect(en[0].description).toBe(
      'Aerial Journal — a personal flight-fare notebook with an original sky navigator.',
    );
    expect(zh[0].description).toBe('空中旅行手札 —— 带原创领航员 AERO 的个人机票价格观测手记。');
    expect(zh[0].background).toHaveLength(2);
    expect(zh[0].problem).toHaveLength(2);
    expect(zh.every((project) => /[\u4e00-\u9fff]/.test(project.summary))).toBe(true);
    expect(zh.every((project) => /[\u4e00-\u9fff]/.test(project.useCase))).toBe(true);
    expect(zh.every((project) => /[\u4e00-\u9fff]/.test(project.verificationNotes))).toBe(true);
    expect(getProjectBySlug('flightly', 'zh')?.demoTitle).toBe('页内票价场');
    expect(getProjectBySlug('flightly', 'zh')?.id).toBe('flightly');
    expect(getProjectBySlug('unknown', 'zh')).toBeUndefined();
    // Canonical IDs, real links and repo facts never change with language.
    expect(zh.map((project) => project.id)).toEqual(en.map((project) => project.id));
    expect(zh.map((project) => project.githubUrl)).toEqual(en.map((project) => project.githubUrl));
    expect(zh.map((project) => project.demoUrl)).toEqual(en.map((project) => project.demoUrl));
    expect(zh[0].github).toEqual(en[0].github);
    expect(zh[0].type).toBe('product');
    expect(zh[2].type).toBe('tool');
    expect(zh[4].type).toBe('experiment');
    expect(zh[7].type).toBe('archive');
  });

  it('provides verified real-project links and honest preview labels', () => {
    const flightly = getProjectBySlug('flightly');
    expect(flightly?.githubUrl).toBe('https://github.com/Wat-sons/flightly');
    expect(flightly?.demoUrl).toBe('https://wat-sons.github.io/flightly/');
    expect(flightly?.type).toBe('product');
    expect(flightly?.inPageStudy).toBe(false);
    expect(flightly?.previewKind).toBe('real-capture');
    expect(flightly?.previewMode).toBe('capture');
    expect(flightly?.cover.kind).toBe('real-capture');

    const study = getProjectBySlug('study-archive');
    expect(study?.demoUrl).toBe('https://wat-sons.github.io/quiz/');
    expect(study?.githubUrl).toBe('https://github.com/Wat-sons/Wat-sons.github.io/tree/main/quiz');
    expect(study?.sourcePath).toBe('quiz/');
    expect(study?.githubSignals).toBe('parent');
    expect(study?.github?.repo).toBe('Wat-sons/Wat-sons.github.io');
    expect(study?.previewKind).toBe('real-capture');
    expect(study?.previewMode).toBe('capture');
    expect(study?.inPageStudy).toBe(false);

    const food = getProjectBySlug('food-price-radar');
    expect(food?.demoUrl).toBe('https://wat-sons.github.io/deal-radar/');
    expect(food?.githubUrl).toBe('https://github.com/Wat-sons/deal-radar');
    expect(food?.previewNote).toContain('Real captures of the live Deal Radar');
    expect(food?.previewKind).toBe('real-capture');
    expect(food?.type).toBe('tool');

    const archive = getProjectBySlug('data-driven-homepage');
    expect(archive?.demoUrl).toBe('https://wat-sons.github.io/');
    expect(archive?.githubUrl).toBe('https://github.com/Wat-sons/Wat-sons.github.io');
    expect(archive?.type).toBe('archive');
    expect(archive?.featured).toBe(false);
    expect(archive?.previewKind).toBe('archive');

    for (const slug of ['attention-atlas', 'ledgerline', 'typefield']) {
      const project = getProjectBySlug(slug);
      expect(project?.type).toBe('experiment');
      expect(project?.demoKind).toBe('in-page');
      expect(project?.demoUrl).toBe(`/demo/${slug}`);
      expect(project?.github).toBeUndefined();
      expect(project?.githubSignals).toBe('none');
      expect(project?.githubUrl).toContain('github.com/Wat-sons/wat-sons-lab/blob/main/');
      expect(project?.previewKind).toBe('lab-interactive');
      expect(project?.previewMode).toBe('illustrative');
    }
    expect(getProjectBySlug('xcpc-vp-tracker')?.github?.language).toBe('JavaScript');
  });

  it('localizes categories and sections without changing their IDs', () => {
    expect(getCategoryById('monitoring', 'en').label).toBe('MONITORING & DATA');
    expect(getCategoryById('learning', 'zh').label).toBe('学习与竞赛');
    expect(getCategories('zh').map((category) => category.label)).toEqual([
      '全部',
      '监测与数据',
      '学习与竞赛',
      '实验与界面',
      '档案',
    ]);
    expect(getSections('zh').map((section) => section.id)).toEqual(SECTIONS.map((section) => section.id));
    expect(getSections('zh').map((section) => section.id)).toEqual([
      'top',
      'work',
      'index',
      'experiments',
      'notes',
    ]);
    expect(getSections('zh')[1]).toMatchObject({ id: 'work', label: '精选作品', navLabel: '作品' });
    expect(getSections('zh')[3]).toMatchObject({ id: 'experiments', label: '实验', navLabel: '实验' });
  });
});

describe('Chinese search and filtering — V2.5', () => {
  const zh = getProjects('zh');
  const ids = (input: Parameters<typeof filterProjects>[1]) =>
    filterProjects(zh, input, 'zh').map((p) => p.id);

  it('finds projects by Chinese keywords as well as their English material', () => {
    expect(ids({ category: 'all', query: '机票', type: 'all' })).toEqual(['flightly']);
    expect(ids({ category: 'all', query: '小钱', type: 'all' })).toEqual(['ledgerline']);
    expect(ids({ category: 'all', query: '账本', type: 'all' })).toEqual(['ledgerline']);
    expect(ids({ category: 'all', query: 'fare', type: 'all' })).toEqual(['flightly']);
    expect(ids({ category: 'all', query: 'type', type: 'all' })).toContain('typefield');
    expect(ids({ category: 'monitoring', query: '', type: 'all' })).toEqual(['flightly', 'food-price-radar']);
    expect(ids({ category: 'learning', query: '', type: 'all' })).toEqual(['study-archive', 'xcpc-vp-tracker']);
    expect(ids({ category: 'lab', query: 'flightly', type: 'all' })).toEqual([]);
    expect(ids({ category: 'all', query: '刷题', type: 'all' })).toEqual([
      'study-archive',
      'xcpc-vp-tracker',
    ]);
    expect(ids({ category: 'all', query: '团购', type: 'all' })).toEqual(['food-price-radar']);
    expect(ids({ category: 'all', query: '', type: 'product' })).toEqual(['flightly', 'study-archive']);
    expect(ids({ category: 'all', query: '', type: 'experiment' })).toEqual([
      'attention-atlas',
      'ledgerline',
      'typefield',
    ]);
    expect(ids({ category: 'all', query: '', type: 'all', legacyKind: 'lab' })).toEqual([
      'attention-atlas',
      'ledgerline',
      'typefield',
    ]);
    expect(ids({ category: 'all', query: '', type: 'all', legacyKind: 'project' })).toEqual([
      'flightly',
      'study-archive',
      'xcpc-vp-tracker',
      'food-price-radar',
    ]);
  });

  it('describes empty Chinese results without falling back to English', () => {
    expect(
      describeEmptyResult({ category: 'lab', query: 'flight', type: 'all' }, '实验与界面', 'zh'),
    ).toContain('实验与界面');
    expect(describeEmptyResult({ category: 'all', query: 'zzzz', type: 'all' }, '全部', 'zh')).toBe(
      '没有与“zzzz”匹配的项目。',
    );
    expect(describeEmptyResult({ category: 'all', query: '', type: 'all' }, '全部', 'zh')).toBe(
      '没有符合这些筛选条件的项目。',
    );
    expect(describeEmptyResult({ category: 'archive', query: '', type: 'product' }, '档案', 'zh')).toBe(
      '「档案」下还没有归档任何产品。',
    );
    expect(
      describeEmptyResult(
        { category: 'archive', query: '', type: 'all', legacyKind: 'project' },
        '档案',
        'zh',
      ),
    ).toBe('「档案」下还没有归档任何已上线作品。');
  });
});

describe('localized command palette — V2.5', () => {
  const build = (query = '', category: 'all' | 'lab' = 'all') =>
    buildPalette({
      projects: getProjects('zh'),
      sections: getSections('zh'),
      filters: { query, category, type: 'all' },
      theme: 'light',
      locale: 'zh',
    });

  it('builds Chinese groups, eight project commands and source actions', () => {
    const model = build();
    expect(model.items).toHaveLength(23);
    expect(model.groups.map((group) => group.meta.label)).toEqual(['登记表', '跳转', '源码', '操作']);
    expect(model.items.some((item) => item.action.kind === 'toggle-locale')).toBe(true);
    expect(model.items.find((item) => item.id === 'project-flightly')?.trailing).toBe('打开案卷');
    expect(model.items.find((item) => item.id === 'source-flightly')?.title).toBe('GitHub 仓库 — Flightly');
    expect(model.items.find((item) => item.id === 'source-attention-atlas')?.title).toBe(
      '本站源码 — Attention Atlas',
    );
    expect(model.items.find((item) => item.id === 'source-study-archive')?.title).toBe(
      '父仓库源码 — Study Archive',
    );
    expect(model.items.find((item) => item.id === 'action-theme')?.title).toBe('切换到深色主题');
    expect(paletteSummary(model)).toBe('23 条命令');
  });

  it('matches Chinese keywords for theme, language and categories', () => {
    const theme = build('主题');
    expect(theme.items).toHaveLength(1);
    expect(theme.items[0].action).toEqual({ kind: 'toggle-theme' });
    const language = build('英文');
    expect(language.items.some((item) => item.action.kind === 'toggle-locale')).toBe(true);
    const lab = build('', 'lab');
    expect(lab.items).toHaveLength(6);
    expect(paletteSummary(lab)).toBe('6 条命令 · 实验与界面');
    expect(build('没有这个').isEmpty).toBe(true);
    expect(paletteSummary(build('没有这个'))).toBe('没有找到命令');
  });
});
