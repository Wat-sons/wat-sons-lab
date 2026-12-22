import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { gotoHome, stubGitHub, waitForDetailClosed } from './helpers';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

test.beforeEach(async ({ page }) => {
  await stubGitHub(page);
});

test.describe('中文界面（zh-CN 浏览器）', () => {
  test.use({ locale: 'zh-CN' });

  test('首次访问默认中文；语言切换即时生效、可持久化，主题与焦点保持', async ({ page }) => {
    await gotoHome(page);
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    await expect(page.locator('html')).toHaveAttribute('data-locale', 'zh');
    await expect(page).toHaveTitle('WAT—SONS / LAB — 把想法做成系统');
    await expect(page.locator('h1')).toHaveAttribute('aria-label', '把想法做成系统。');
    await expect(page.locator('.hero__intro')).toContainText('四件已上线的东西、三项实验室实验与一份旧主页档案');
    await expect(page.locator('.hero__register-count')).toHaveText('08');
    await expect(page.locator('.hero__register')).toContainText('04 件已上线');
    await expect(page.locator('.hero__register')).toContainText('03 个实验室实验');
    await expect(page.locator('.hero__register')).toContainText('01 份档案');
    await expect(page.getByRole('button', { name: '探索精选作品' })).toBeVisible();
    await expect(page.locator('.primary-nav__link')).toHaveCount(4);
    for (const [id, label] of [
      ['work', '作品'],
      ['index', '索引'],
      ['experiments', '实验'],
      ['notes', '手记'],
    ] as const) {
      await expect(page.locator(`.primary-nav__link[href="#${id}"]`)).toContainText(label);
    }
    // Colophon stays as the footer anchor; it is no longer a numbered nav section.
    await expect(page.locator('.primary-nav__link[href="#colophon"]')).toHaveCount(0);
    await expect(page.locator('#colophon')).toBeVisible();
    await expect(page.locator('#colophon .eyebrow__index')).toHaveText('—');
    await expect(page.locator('#colophon .eyebrow')).toContainText('版本题记');
    await expect(page.locator('#colophon .site-footer__intro')).toContainText(
      '四件已上线作品、三项实验室实验和一份旧主页档案',
    );
    await expect(page.locator('#colophon .site-footer__edition')).toHaveText(
      '2026 年版 / 已上线 04 · 实验 03 · 档案 01 / 持续更新',
    );
    // No English fallback on primary chrome.
    await expect(page.locator('.site-header__tools .palette-trigger__label')).toHaveText('搜索');
    await expect(page.locator('.site-header .theme-toggle')).toHaveAttribute('aria-label', /浅色主题/);

    await page.locator('.site-header .theme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await page.locator('#index').scrollIntoViewIfNeeded();
    await page.waitForTimeout(650);
    const before = await page.evaluate(() => ({
      y: window.scrollY,
      indexTop: document.getElementById('index')!.getBoundingClientRect().top,
    }));
    const langToggle = page.locator('.site-header .lang-toggle');
    await langToggle.click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('data-locale', 'en');
    await expect(page).toHaveTitle('WAT—SONS / LAB — Ideas into systems');
    await expect(page.locator('.primary-nav__link[href="#work"]')).toContainText('Work');
    await expect(page.locator('.primary-nav__link[href="#experiments"]')).toContainText('Lab');
    await expect(page.locator('.primary-nav__link[href="#notes"]')).toContainText('Notes');
    await expect(page.getByRole('button', { name: 'Explore selected work' })).toBeVisible();
    await expect(langToggle).toBeFocused();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await page.evaluate(() => localStorage.getItem('wat-locale'))).toBe('en');
    // The reader keeps their place: same section stays on screen, scroll stays close.
    const after = await page.evaluate(() => ({
      y: window.scrollY,
      indexTop: document.getElementById('index')!.getBoundingClientRect().top,
    }));
    expect(Math.abs(after.y - before.y)).toBeLessThan(220);
    expect(Math.abs(after.indexTop - before.indexTop)).toBeLessThan(220);

    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveAttribute('data-locale', 'en');
    await expect(page).toHaveTitle('WAT—SONS / LAB — Ideas into systems');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('.primary-nav__link[href="#work"]')).toContainText('Work');

    await page.locator('.site-header .lang-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    await expect(page).toHaveTitle('WAT—SONS / LAB — 把想法做成系统');
    expect(await page.evaluate(() => localStorage.getItem('wat-locale'))).toBe('zh');
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveAttribute('data-locale', 'zh');
    await expect(page.locator('.primary-nav__link[href="#work"]')).toContainText('作品');
    await expect(page.locator('.primary-nav__link[href="#experiments"]')).toContainText('实验');
  });

  test('中文搜索/筛选驱动真实结果；从案卷打开面板切到英文后案卷内容更新、滚动不回顶', async ({ page }) => {
    await gotoHome(page);
    await page.locator('#index').scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await expect(page.getByLabel('搜索项目')).toBeVisible();
    await page.getByLabel('搜索项目').fill('机票');
    await expect(page.locator('.index-card')).toHaveCount(1);
    await expect(page.locator('#index-results-count')).toHaveText('显示 01 / 08 个文件');
    await expect(page.locator('.index-card')).toContainText('Flightly');
    await page.getByRole('button', { name: '清除搜索' }).click();
    await expect(page.locator('.index-card')).toHaveCount(8);

    // The new 工具 type chip + 监测与数据 discipline combine into real results.
    await page.getByRole('button', { name: /^工具/ }).click();
    await expect(page.locator('.index-card')).toHaveCount(2);
    await expect(page.locator('.index-card__title')).toHaveText(['XCPC-VP-Tracker', 'Food Price Radar']);
    await expect(page.locator('#index-results-count')).toHaveText('显示 02 / 08 个文件');
    await expect(page).toHaveURL(/type=tool/);
    await page.getByRole('button', { name: /^监测与数据/ }).click();
    await expect(page.locator('.index-card')).toHaveCount(1);
    await expect(page.locator('.index-card__title')).toHaveText(['Food Price Radar']);
    await expect(page.locator('#index-results-count')).toHaveText('显示 01 / 08 个文件');
    await expect(page).toHaveURL(/category=monitoring/);
    await page.locator('.index__clear').click();
    await expect(page.locator('.index-card')).toHaveCount(8);

    // V2.5 entry: the English title stays, the Chinese name sits beneath it, and the source is the parent repo.
    await page.locator('.index-card__link', { hasText: 'Study Archive' }).click();
    const study = page.getByRole('dialog', { name: 'Study Archive' });
    await expect(study).toBeVisible();
    await expect(study).toHaveAttribute('data-type', 'product');
    await expect(study.locator('#detail-title')).toHaveText('Study Archive');
    await expect(study.locator('.detail__name-zh')).toHaveText('刷题小站');
    await expect(study.locator('[data-github-panel]')).toHaveAttribute(
      'data-github-repo',
      'Wat-sons/Wat-sons.github.io',
    );
    await expect(study.locator('.detail__github-parent')).toContainText('父仓库');
    await expect(study.locator('.detail__links')).toContainText('父仓库中的源码');
    await expect(study.locator('[data-source-link]')).toHaveAttribute(
      'href',
      'https://github.com/Wat-sons/Wat-sons.github.io/tree/main/quiz',
    );
    await page.keyboard.press('Escape');
    await waitForDetailClosed(page);

    await page.locator('.index-card__link', { hasText: 'Flightly' }).click();
    const dialog = page.getByRole('dialog', { name: 'Flightly' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('data-type', 'product');
    await expect(page.locator('.detail__bar-title')).toHaveText('案卷');
    await expect(dialog.locator('#detail-title')).toHaveText('Flightly');
  await expect(dialog.locator('.detail__name-zh')).toHaveText('Flightly 空中旅行手札');
    await expect(dialog.getByRole('heading', { name: '项目背景' })).toBeVisible();
    await expect(dialog.getByRole('heading', { name: '解决的问题' })).toBeVisible();
    await expect(dialog.getByRole('heading', { name: '实际用途' })).toBeVisible();
    await expect(dialog.getByRole('heading', { name: '构建与预览' })).toBeVisible();
    await expect(dialog.getByRole('heading', { name: '核实情况' })).toBeVisible();
    await expect(dialog.getByRole('heading', { name: '真实项目与源码' })).toBeVisible();
    await expect(page.locator('.detail__close')).toHaveAttribute('aria-label', '关闭 Flightly 案卷');
    await expect(page.locator('.detail__meta')).toContainText('领域');
    await expect(page.locator('.detail__links')).toContainText('打开真实演示');
    await expect(page.locator('.detail__links')).toContainText('GitHub 仓库');
    await expect(page.locator('.detail__links')).not.toContainText('先试页内研究');
    await expect(dialog.locator('[data-project-gallery]')).toBeVisible();
    await expect(page.locator('.detail__links [data-source-link]')).toHaveAttribute(
      'href',
      'https://github.com/Wat-sons/flightly',
    );
    await expect(page.locator('[data-github-panel]')).toContainText('GitHub 数据');
    await expect(page.locator('[data-github-badge]')).toContainText('GitHub');

    await page.locator('.detail').evaluate((node) => {
      node.scrollTop = 480;
    });
    await page.waitForTimeout(180);
    const beforeScroll = await page.locator('.detail').evaluate((node) => node.scrollTop);
    expect(beforeScroll).toBeGreaterThan(300);

    await page.keyboard.press('Control+K');
    await expect(page.locator('.palette')).toBeVisible();
    await page.locator('#palette-input').fill('英文');
    await expect(page.locator('.palette__option')).toHaveCount(1);
    await expect(page.locator('.palette__option-title')).toHaveText('Switch to English');
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-locale', 'en');
    await expect(page.locator('.palette__title')).toHaveText('Command register');
    await page.keyboard.press('Escape');
    await expect(page.locator('.palette')).toHaveCount(0);

    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'Background' })).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'Background' })).not.toContainText('项目背景');
    await expect(page.locator('.detail__close')).toBeFocused();
    await expect(page).toHaveURL(/project=flightly/);
    const afterScroll = await page.locator('.detail').evaluate((node) => node.scrollTop);
    expect(afterScroll).toBeGreaterThan(200);
    await page.keyboard.press('Escape');
    await waitForDetailClosed(page);
    await expect(page.locator('html')).toHaveAttribute('data-locale', 'en');
    await expect(page.locator('.primary-nav__link[href="#work"]')).toContainText('Work');
  });

  test('中文命令面板：语言、分组、搜索与真实动作都更新', async ({ page }) => {
    await gotoHome(page);
    await page.locator('.site-header .palette-trigger').click();
    await expect(page.locator('.palette__title')).toHaveText('命令登记处');
    await expect(page.getByRole('listbox', { name: '命令' })).toBeVisible();
    await expect(page.locator('.palette__meta [role="status"]')).toHaveText('23 条命令');
    await expect(page.locator('.palette__option')).toHaveCount(23);
    await expect(page.locator('.palette__group-label')).toHaveText(['登记表', '跳转', '源码', '操作']);
    await expect(page.locator('.palette-chip')).toHaveText([
      '全部08',
      '监测与数据02',
      '学习与竞赛02',
      '实验与界面03',
      '档案01',
    ]);
    // Eight source commands, including the parent repo for Study Archive and in-register source for the labs.
    await expect(page.locator('[data-palette-option^="source-"] .palette__option-title')).toHaveText([
      'GitHub 仓库 — Flightly',
      '父仓库源码 — Study Archive',
      'GitHub 仓库 — XCPC-VP-Tracker',
      'GitHub 仓库 — Food Price Radar',
      '本站源码 — Attention Atlas',
      '本站源码 — Ledgerline',
      '本站源码 — Typefield',
      'GitHub 仓库 — Data-Driven Homepage',
    ]);
    await expect(page.locator('.palette__input')).toHaveAttribute('placeholder', /搜索项目/);
    const input = page.locator('#palette-input');

    await input.fill('主题');
    await expect(page.locator('.palette__option')).toHaveCount(1);
    await expect(page.locator('.palette__option-title')).toHaveText('切换到深色主题');
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('.palette__option-title')).toHaveText('切换到浅色主题');
    await expect(page.locator('.palette')).toBeVisible();

    await input.fill('英文');
    await expect(page.locator('.palette__option')).toHaveCount(1);
    await expect(page.locator('.palette__option-title')).toHaveText('Switch to English');
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-locale', 'en');
    await expect(page.locator('.palette__title')).toHaveText('Command register');
    await expect(page.getByRole('listbox', { name: 'Commands' })).toBeVisible();
    await expect(input).toBeFocused();
    await expect(page.locator('.palette__group-label')).toContainText(['Actions']);
    expect(await page.evaluate(() => localStorage.getItem('wat-locale'))).toBe('en');
    await page.keyboard.press('Escape');
    await expect(page.locator('.palette')).toHaveCount(0);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('中文 404、五个 Demo 与页脚真实可用', async ({ page }) => {
    test.setTimeout(120_000);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(String(error)));

    await page.goto('/no-such-route', { waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    await expect(page).toHaveTitle(/走错抽屉/);
    await expect(page.locator('.notfound__title')).toContainText('走错');
    await expect(page.locator('.notfound__copy')).toContainText('这里没有这份文件');
    await expect(page.locator('.notfound__copy')).toContainText('这个地址不在登记表里');
    await expect(page.locator('.notfound__text')).toContainText('四件已上线作品、三项实验室实验、一份档案');
    await page.getByRole('link', { name: /返回登记表/ }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('h1')).toHaveAttribute('aria-label', '把想法做成系统。');

    // V2.5: five numbered sections plus the unnumbered #colophon footer; notes now carry release log and traces.
    expect(await page.locator('main section, main footer').evaluateAll((nodes) => nodes.map((node) => node.id))).toEqual([
      'top',
      'work',
      'index',
      'experiments',
      'notes',
      'colophon',
    ]);
    for (const [id, label] of [
      ['work', '精选作品'],
      ['index', '项目索引'],
      ['experiments', '实验'],
      ['notes', '工作手记'],
    ] as const) {
      await expect(page.locator(`#${id} .eyebrow`)).toContainText(label);
    }
    await expect(page.locator('#colophon .eyebrow__index')).toHaveText('—');
    await expect(page.locator('#colophon .eyebrow')).toContainText('版本题记');
    await expect(page.locator('#colophon .site-footer__intro')).toContainText(
      '四件已上线作品、三项实验室实验和一份旧主页档案',
    );
    await expect(page.locator('#colophon .site-footer__edition')).toHaveText(
      '2026 年版 / 已上线 04 · 实验 03 · 档案 01 / 持续更新',
    );
    await expect(page.locator('#colophon .site-footer__links a')).toHaveText([
      '01引言',
      '02精选作品',
      '03项目索引',
      '04实验',
      '05工作手记',
    ]);
    await expect(page.locator('.notes__meta-title')).toHaveText(['版本记录', '早期痕迹']);
    await expect(page.locator('.release-log__version')).toHaveText(['V2.7', 'V2.6', 'V2.5', 'V2.1', 'V2.0']);
    await expect(page.locator('.release-log__item.is-current')).toContainText('Flightly — Aerial Journal');
    await expect(page.locator('.release-log__item.is-current')).toContainText(
      'AERIAL JOURNAL',
    );
    await expect(page.locator('.earlier-traces__label')).toHaveText([
      'Data-Driven Homepage',
      'Re01-one —— 第一个网页',
      'XCPC-Solutions —— 团队题解档案',
      'Daily CF Problems —— 上游贡献',
    ]);

    // Flighty
    await page.goto('/demo/flightly', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('h1')).toHaveText('Flightly');
    await expect(page).toHaveTitle(/Flightly — 页内研究/);
    await expect(page.locator('.demo-hero__eyebrow')).toContainText('页内研究');
    await expect(page.locator('.demo-hero__tagline')).toContainText('票价场');
    await expect(page.locator('.demo-data-badge')).toContainText('页内模拟');
    await expect(page.locator('.demo-context')).toContainText('已上线的真实项目');
    await expect(page.locator('.demo-context')).toContainText('打开真实演示');
    await expect(page.locator('.demo-context__links [data-real-demo-link]')).toHaveAttribute(
      'href',
      'https://wat-sons.github.io/flightly/',
    );
    await page.locator('.fare-node[data-node-route="pvg-sin"]').click();
    await expect(page.locator('.fare-chart__head')).toContainText('上海 → 新加坡');
    await expect(page.locator('.demo-footer')).toContainText('返回案卷');
    await expect(page.locator('.demo-footer')).toContainText('完整登记表');
    await expect(page.locator('.fare-readout')).toContainText('最低观测价');
    await page.locator('.fare-toolbar .segment', { hasText: 'PVG → SIN' }).click();
    await expect(page.locator('.fare-chart__head')).toContainText('上海 → 新加坡');
    await expect(page.locator('.fare-chart__head')).toContainText('30 天预览');
    await page.locator('.demo-fieldset--window .segment', { hasText: '14 天' }).click();
    await expect(page.locator('.fare-chart__head')).toContainText('14 天预览');

    // XCPC-VP-Tracker
    await page.goto('/demo/xcpc-vp-tracker', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('.demo-hero__tagline')).toContainText('页内练习样本');
    await expect(page.locator('.demo-context__links [data-real-demo-link]')).toHaveAttribute(
      'href',
      'https://wat-sons.github.io/XCPC-VP-Tracker/',
    );
    await expect(page.locator('.xcpc-readout__big strong')).toHaveText('04');
    await page.locator('.problem-row[data-problem="C"]').click();
    await expect(page.locator('.xcpc-readout__big strong')).toHaveText('05');
    const resetXcpc = page.locator('.xcpc-reset');
    await expect(resetXcpc).toHaveText('重置演示');
    await expect(resetXcpc).toBeEnabled();
    await resetXcpc.click();
    await expect(page.locator('.xcpc-readout__big strong')).toHaveText('04');

    // Attention Atlas
    await page.goto('/demo/attention-atlas', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('.demo-hero__tagline')).toContainText('注意力阅读器');
    // Lab studies have no external live build: no self-link "Open the real demo", only the source link.
    await expect(page.locator('.demo-context')).toContainText('这是登记表内部的一项实验室实验');
    await expect(page.locator('.demo-context__links [data-real-demo-link]')).toHaveCount(0);
    await expect(page.locator('.demo-context__links [data-source-link]')).toHaveAttribute(
      'href',
      'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/AttentionDemo.tsx',
    );
    await expect(page.locator('.demo-footer')).not.toContainText('打开真实演示');
    await expect(page.locator('.demo-footer')).toContainText('查看本站源码');
    await expect(page.locator('.attn-controls')).toContainText('因果掩码');
    await expect(page.locator('.attn-heatmap__row')).toHaveCount(6);
    await page.locator('.sentence-token[data-token="window"]').click();
    await expect(page.locator('.sentence-token.is-active')).toHaveAttribute('data-token', 'window');
    await expect(page.locator('.attn-detail')).toContainText('输出权重');

    // Ledgerline
    await page.goto('/demo/ledgerline', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('.demo-hero__tagline')).toContainText('周记账本');
    await expect(page.locator('.demo-context__links [data-real-demo-link]')).toHaveCount(0);
    await expect(page.locator('.demo-context__links [data-source-link]')).toHaveAttribute(
      'href',
      'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/LedgerDemo.tsx',
    );
    await expect(page.locator('.demo-footer')).not.toContainText('打开真实演示');
    await expect(page.locator('.ledger-demo__panel')).toContainText('这一周花在了哪里');
    await expect(page.locator('.entry')).toHaveCount(6);
    await page.getByLabel('描述').fill('咖啡豆');
    await page.getByLabel('金额（CNY）').fill('68.50');
    await page.getByRole('button', { name: '添加账目' }).click();
    await expect(page.locator('.entry')).toHaveCount(7);
    await expect(page.locator('.entry', { hasText: '咖啡豆' })).toBeVisible();
    await expect(page.locator('.ledger-demo__reset')).toBeEnabled();
    await page.locator('.ledger-demo__reset').click();
    await expect(page.locator('.entry')).toHaveCount(6);

    // Typefield
    await page.goto('/demo/typefield', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('.demo-hero__tagline')).toContainText('字体舞台');
    await expect(page.locator('.demo-context__links [data-real-demo-link]')).toHaveCount(0);
    await expect(page.locator('.demo-context__links [data-source-link]')).toHaveAttribute(
      'href',
      'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/TypefieldDemo.tsx',
    );
    await expect(page.locator('.demo-footer')).not.toContainText('打开真实演示');
    const word = page.locator('[data-display-word]');
    await expect(word).toHaveText('字样');
    await expect(page.locator('[data-type-reset]')).toBeDisabled();
    await page.locator('#type-text').fill('排版');
    await expect(word).toHaveText('排版');
    await page.locator('[data-type-shuffle]').click();
    await expect(page.locator('.type-demo__stage')).toHaveAttribute('data-mode', 'echo');
    await expect(page.getByRole('button', { name: '打乱构图' })).toBeVisible();
    await expect(page.locator('.type-demo__stage')).toContainText('实时样本');
    await page.locator('[data-type-reset]').click();
    await expect(word).toHaveText('字样');
    expect(errors).toEqual([]);
  });
});

test('已保存的中文偏好覆盖英文浏览器；英文仍是默认', async ({ page }) => {
  await gotoHome(page);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('data-locale', 'en');
  await expect(page.locator('.primary-nav__link[href="#work"]')).toContainText('Work');

  await page.evaluate(() => localStorage.setItem('wat-locale', 'zh'));
  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(page.locator('html')).toHaveAttribute('data-locale', 'zh');
  await expect(page.locator('.primary-nav__link[href="#work"]')).toContainText('作品');
  await expect(page).toHaveTitle('WAT—SONS / LAB — 把想法做成系统');
  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('data-locale', 'zh');

  await page.locator('.site-header .lang-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-locale', 'en');
  expect(await page.evaluate(() => localStorage.getItem('wat-locale'))).toBe('en');
  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('data-locale', 'en');
  await expect(page.locator('.primary-nav__link[href="#work"]')).toContainText('Work');
});

test.describe('中文移动端', () => {
  test.use({ locale: 'zh-CN', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('中文移动端触摸：无横向溢出、语言切换、筛选、全屏案卷与面板', async ({ page }) => {
    await gotoHome(page);
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await expect(page.locator('.hero__actions')).toContainText('探索精选作品');
    for (const selector of ['.lang-toggle', '.theme-toggle', '.palette-trigger']) {
      const box = await page.locator(`.site-header ${selector}`).boundingBox();
      if (!box) throw new Error(`${selector} missing`);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }

    await page.locator('.site-header .lang-toggle').tap();
    await expect(page.locator('html')).toHaveAttribute('data-locale', 'en');
    await expect(page.locator('.primary-nav__link[href="#work"]')).toContainText('Work');
    await page.locator('.site-header .lang-toggle').tap();
    await expect(page.locator('html')).toHaveAttribute('data-locale', 'zh');
    await expect(page.locator('.primary-nav__link[href="#work"]')).toContainText('作品');

    await page.locator('#index').scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);
    await page.getByRole('button', { name: /^学习与竞赛/ }).tap();
    await expect(page.locator('.index-card')).toHaveCount(2);
    await expect(page.locator('.index-card__title')).toHaveText(['Study Archive', 'XCPC-VP-Tracker']);
    await page.locator('.index-card__link', { hasText: 'XCPC-VP-Tracker' }).tap();
    const dialog = page.getByRole('dialog', { name: 'XCPC-VP-Tracker' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('data-type', 'tool');
    await expect(page.locator('.detail__close')).toHaveAttribute('aria-label', '关闭 XCPC-VP-Tracker 案卷');
    expect(await page.locator('.detail').evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
    await page.locator('.detail__close').tap();
    await waitForDetailClosed(page);

    await page.locator('.site-header .palette-trigger').tap();
    await expect(page.locator('.palette__title')).toHaveText('命令登记处');
    expect(await page.locator('.palette').evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
    await expect(page.locator('.palette__option')).toHaveCount(23);
    await page.locator('.palette__close').tap();
    await expect(page.locator('.palette')).toHaveCount(0);

    // Long Chinese type specimens stay inside the mobile stage (no clipped glyphs).
    await page.goto('/demo/typefield', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.locator('#type-text').fill('把想法做成系统并持续练习');
    await expect(page.locator('[data-display-word]')).toHaveText('把想法做成系统并持续');
    const fits = await page.evaluate(() => {
      const stage = document.querySelector('.type-demo__stage')!.getBoundingClientRect();
      return [...document.querySelectorAll('.type-demo__word span')].every((span) => {
        const rect = span.getBoundingClientRect();
        return rect.left >= stage.left - 1 && rect.right <= stage.right + 1;
      });
    });
    expect(fits).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
});

test.describe('中文可访问性', () => {
  test.use({ locale: 'zh-CN' });

  test('中文首页、命令面板与案卷通过 axe 扫描', async ({ page }) => {
    test.setTimeout(90_000);
    const analyze = () => new AxeBuilder({ page }).withTags(TAGS).analyze();
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    await page.waitForTimeout(500);
    expect((await analyze()).violations).toEqual([]);

    await page.keyboard.press('Control+K');
    await expect(page.locator('.palette')).toBeVisible();
    await page.waitForTimeout(350);
    expect((await analyze()).violations).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(page.locator('.palette')).toHaveCount(0);

    await page.goto('/?project=attention-atlas', { waitUntil: 'networkidle' });
    await expect(page.getByRole('dialog', { name: 'Attention Atlas' })).toBeVisible();
    await page.waitForTimeout(500);
    expect((await analyze()).violations).toEqual([]);
  });
});
