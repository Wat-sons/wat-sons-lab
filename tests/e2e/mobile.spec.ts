import { test, expect } from '@playwright/test';

test.describe('Mobile + touch', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });

  test('home is usable without hover: nav, theme, palette, index filter and full-screen detail', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('h1')).toHaveAttribute('aria-label', 'Ideas into systems.');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

    const nav = page.locator('.primary-nav');
    await expect(nav).toBeVisible();
    await expect(page.locator('.primary-nav__link')).toHaveCount(4);
    await page.locator('.primary-nav__link', { hasText: 'Index' }).tap();
    await expect(page.locator('.primary-nav__link', { hasText: 'Index' })).toHaveAttribute('aria-current', 'location');

    // Filter chips scroll horizontally and still filter with a tap.
    const experiments = page.locator('#index .filter-chip', { hasText: 'EXPERIMENTS' });
    await experiments.scrollIntoViewIfNeeded();
    await experiments.tap();
    await expect(page).toHaveURL(/category=experiments/);
    await expect(page.locator('#index .index-card')).toHaveCount(1);
    await expect(page.locator('#index .index-card__title')).toHaveText(['Typefield']);
    await page.locator('#index .index__clear').tap();
    await expect(page.locator('#index .index-card')).toHaveCount(5);

    // Mobile search accepts text (16px, no iOS zoom) and clearing works by tap.
    const search = page.locator('#index-search');
    await search.fill('ledgerline');
    await expect(page.locator('#index .index-card')).toHaveCount(1);
    await page.getByRole('button', { name: 'Clear search' }).tap();
    await expect(page.locator('#index .index-card')).toHaveCount(5);

    // Palette opens as a near-full-width sheet and selecting a project opens a full-screen case file.
    await page.locator('.site-header .palette-trigger').tap();
    await expect(page.locator('.palette')).toBeVisible();
    // The panel starts at 46px on mobile; the strip above it is the backdrop.
    await page.touchscreen.tap(195, 20);
    await expect(page.locator('.palette')).toHaveCount(0);
    await page.locator('.site-header .palette-trigger').tap();
    await expect(page.locator('.palette')).toBeVisible();
    const paletteBox = await page.locator('.palette').boundingBox();
    expect(paletteBox?.width).toBeGreaterThan(350);
    expect(paletteBox?.x).toBeGreaterThanOrEqual(0);
    expect((paletteBox?.x ?? 0) + (paletteBox?.width ?? 0)).toBeLessThanOrEqual(390);
    await page.locator('#palette-input').fill('attention');
    await page.locator('.palette__option').first().tap();
    const detail = page.getByRole('dialog', { name: 'Attention Atlas' });
    await expect(detail).toBeVisible();
    const detailBox = await page.locator('.detail').boundingBox();
    expect(detailBox?.width).toBeGreaterThan(388);
    await expect(page.locator('.detail__close')).toBeVisible();
    await page.locator('.detail__close').tap();
    await expect(page.locator('.detail')).toHaveCount(0, { timeout: 5000 });
    await expect(page).toHaveURL(/\/$/);

    // Theme toggle is reachable by tap.
    await page.locator('.site-header .theme-toggle').tap();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('no horizontal overflow and no undersized primary touch targets on home', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

    const undersized = await page.evaluate(() => {
      const elements = [...document.querySelectorAll('a, button, input, select, summary, [role="button"], [role="checkbox"], [role="switch"]')];
      return elements
        .filter((element) => {
          if (element.closest('.skip-link, .work-card__title a, .hero__grid-plane, .hero__orbit, [inert]')) return false;
          const style = getComputedStyle(element);
          if (style.display === 'none' || style.visibility === 'hidden') return false;
          const rect = element.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return false;
          return (rect.height < 43.5 || rect.width < 43.5) && rect.height < 44;
        })
        .map((element) => {
          const rect = element.getBoundingClientRect();
          return `${element.tagName}.${element.className}:${Math.round(rect.width)}x${Math.round(rect.height)}`;
        });
    });
    expect(undersized).toEqual([]);
  });

  test('all five live demos fit the mobile viewport and remain usable by touch', async ({ page }) => {
    for (const path of ['/demo/flightly', '/demo/xcpc-vp-tracker', '/demo/attention-atlas', '/demo/ledgerline', '/demo/typefield']) {
      await page.goto(path, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(250);
      const sizes = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        h1: document.querySelector('h1')?.textContent,
      }));
      expect(sizes.scrollWidth, path).toBeLessThanOrEqual(sizes.innerWidth);
      expect(sizes.h1?.length).toBeGreaterThan(3);
      await expect(page.locator('.demo-data-badge')).toBeVisible();
      await expect(page.locator('.demo-footer .text-link').first()).toBeVisible();
    }

    await page.goto('/demo/flightly', { waitUntil: 'networkidle' });
    const reading = page.locator('.fare-readout__cell').first().locator('strong');
    const before = await reading.innerText();
    await page.locator('.fare-toolbar .segment', { hasText: 'PVG → SIN' }).tap();
    await expect.poll(async () => reading.innerText()).not.toBe(before);
    const chart = page.locator('.fare-chart__stage');
    await chart.scrollIntoViewIfNeeded();
    const box = await chart.boundingBox();
    if (!box) throw new Error('Chart missing');
    await chart.tap({ position: { x: 20, y: Math.round(box.height / 2) } });
    await expect(page.locator('.fare-readout__cell').first().locator('.mono').first()).toContainText('20 Dec');

    await page.goto('/demo/attention-atlas', { waitUntil: 'networkidle' });
    await page.locator('.sentence-token[data-token="window"]').tap();
    await expect(page.locator('.sentence-token.is-active')).toHaveAttribute('data-token', 'window');
    await page.locator('[data-causal-switch]').tap();
    await expect(page.locator('[data-causal-switch]')).toHaveAttribute('aria-checked', 'true');

    await page.goto('/demo/typefield', { waitUntil: 'networkidle' });
    await page.locator('#type-text').fill('MOBILE');
    await expect(page.locator('[data-display-word]')).toHaveText('MOBILE');
    await page.locator('[data-type-shuffle]').tap();
    await expect(page.locator('.type-demo__stage')).toHaveAttribute('data-mode', 'echo');
    await page.locator('[data-type-reset]').tap();
    await expect(page.locator('.type-demo__stage')).toHaveAttribute('data-mode', 'still');
  });
});
