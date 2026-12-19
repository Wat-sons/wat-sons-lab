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
    await expect(page.locator('.hero__intro')).toContainText('一个人的实践');
    await expect(page.getByRole('button', { name: '探索精选作品' })).toBeVisible();
    for (const [id, label] of [
      ['work', '作品'],
      ['index', '索引'],
      ['notes', '手记'],
      ['colophon', '题记'],
    ] as const) {
      await expect(page.locator(`.primary-nav__link[href="#${id}"]`)).toContainText(label);
    }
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
  });

  test('中文搜索/筛选驱动真实结果；从案卷打开面板切到英文后案卷内容更新、滚动不回顶', async ({ page }) => {
    await gotoHome(page);
    await page.locator('#index').scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await expect(page.getByLabel('搜索项目')).toBeVisible();
    await page.getByLabel('搜索项目').fill('机票');
    await expect(page.locator('.index-card')).toHaveCount(1);
    await expect(page.locator('#index-results-count')).toHaveText('显示 01 / 05 个文件');
    await expect(page.locator('.index-card')).toContainText('Flightly');
    await page.getByRole('button', { name: '清除搜索' }).click();
    await expect(page.locator('.index-card')).toHaveCount(5);

    await page.getByRole('button', { name: /^工具/ }).click();
    await expect(page.locator('.index-card')).toHaveCount(2);
    await expect(page.locator('#index-results-count')).toHaveText('显示 02 / 05 个文件');
    await expect(page).toHaveURL(/category=tools/);

    await page.locator('.index-card__link', { hasText: 'Flightly' }).click();
    const dialog = page.getByRole('dialog', { name: 'Flightly' });
    await expect(dialog).toBeVisible();
    await expect(page.locator('.detail__bar-title')).toHaveText('案卷');
    await expect(dialog.getByRole('heading', { name: '项目背景' })).toBeVisible();
    await expect(dialog.getByRole('heading', { name: '解决的问题' })).toBeVisible();
    await expect(dialog.getByRole('heading', { name: '真实项目与页内研究' })).toBeVisible();
    await expect(page.locator('.detail__close')).toHaveAttribute('aria-label', '关闭 Flightly 案卷');
    await expect(page.locator('.detail__meta')).toContainText('领域');
    await expect(page.locator('.detail__links')).toContainText('打开真实演示');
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
    await expect(page.locator('.palette__meta [role="status"]')).toHaveText('17 条命令');
    await expect(page.locator('.palette__option')).toHaveCount(17);
    await expect(page.locator('.palette__group-label')).toHaveText(['登记表', '跳转', '源码', '操作']);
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
    await page.getByRole('link', { name: /返回登记表/ }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('h1')).toHaveAttribute('aria-label', '把想法做成系统。');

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
    await expect(page.locator('.attn-controls')).toContainText('因果掩码');
    await expect(page.locator('.attn-heatmap__row')).toHaveCount(6);
    await page.locator('.sentence-token[data-token="window"]').click();
    await expect(page.locator('.sentence-token.is-active')).toHaveAttribute('data-token', 'window');
    await expect(page.locator('.attn-detail')).toContainText('输出权重');

    // Ledgerline
    await page.goto('/demo/ledgerline', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('.demo-hero__tagline')).toContainText('周记账本');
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
    await page.getByRole('button', { name: /^算法竞赛/ }).tap();
    await expect(page.locator('.index-card')).toHaveCount(1);
    await expect(page.locator('.index-card')).toContainText('XCPC-VP-Tracker');
    await page.locator('.index-card__link').tap();
    const dialog = page.getByRole('dialog', { name: 'XCPC-VP-Tracker' });
    await expect(dialog).toBeVisible();
    await expect(page.locator('.detail__close')).toHaveAttribute('aria-label', '关闭 XCPC-VP-Tracker 案卷');
    expect(await page.locator('.detail').evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
    await page.locator('.detail__close').tap();
    await waitForDetailClosed(page);

    await page.locator('.site-header .palette-trigger').tap();
    await expect(page.locator('.palette__title')).toHaveText('命令登记处');
    expect(await page.locator('.palette').evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
    await expect(page.locator('.palette__option')).toHaveCount(17);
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
