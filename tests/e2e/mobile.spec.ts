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

    // Type chips filter by form; the long category row scrolls horizontally and still filters with a tap.
    const experimentsKind = page.locator('#index .kind-chip[data-type-filter="experiment"]');
    await experimentsKind.scrollIntoViewIfNeeded();
    await experimentsKind.tap();
    await expect(page).toHaveURL(/type=experiment/);
    await expect(page.locator('#index .index-card')).toHaveCount(3);
    await expect(page.locator('#index .index-card__title')).toHaveText(['Attention Atlas', 'Ledgerline', 'Typefield']);
    await page.locator('#index .index__clear').tap();
    await expect(page.locator('#index .index-card')).toHaveCount(8);

    const learning = page.locator('#index .filter-chip', { hasText: 'LEARNING & COMPETITION' });
    await learning.scrollIntoViewIfNeeded();
    await learning.tap();
    await expect(page).toHaveURL(/category=learning/);
    await expect(page.locator('#index .index-card')).toHaveCount(2);
    await expect(page.locator('#index .index-card__title')).toHaveText(['Study Archive', 'XCPC-VP-Tracker']);
    await page.locator('#index .index__clear').tap();
    await expect(page.locator('#index .index-card')).toHaveCount(8);

    // Mobile search accepts text (16px, no iOS zoom) and clearing works by tap.
    const search = page.locator('#index-search');
    await search.fill('ledgerline');
    await expect(page.locator('#index .index-card')).toHaveCount(1);
    await page.getByRole('button', { name: 'Clear search' }).tap();
    await expect(page.locator('#index .index-card')).toHaveCount(8);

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

    // V2.5: every visible card action (live demo / in-page study / source) is a real link and clears the 44px coarse floor.
    const cardActions = await page.evaluate(() =>
      [...document.querySelectorAll('.work-card')].flatMap((card) =>
        [...card.querySelectorAll('[data-card-demo], [data-card-source], .work-card__open')]
          .filter((link) => {
            const style = getComputedStyle(link);
            const rect = link.getBoundingClientRect();
            return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
          })
          .map((link) => {
            const rect = link.getBoundingClientRect();
            return {
              project: card.getAttribute('data-project'),
              action: link.hasAttribute('data-card-demo')
                ? 'demo'
                : link.hasAttribute('data-card-source')
                  ? 'source'
                  : 'open',
              width: Math.round(rect.width),
              height: Math.round(rect.height),
            };
          }),
      ),
    );
    // 7 cards × (demo + source); the "open case" link is display:none below 760px, so it is not a touch target here.
    expect(cardActions).toHaveLength(14);
    for (const action of cardActions) {
      expect(action.width, `${action.project} ${action.action} width`).toBeGreaterThanOrEqual(44);
      expect(action.height, `${action.project} ${action.action} height`).toBeGreaterThanOrEqual(44);
    }
  });

  test.describe('coarse pointer above the mobile stack', () => {
    test.use({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });

    test('case-file, demo and source links stay at least 44px tall when the open-case link is shown', async ({ page }) => {
      await page.goto('/', { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(820);

      const links = await page.locator('.work-card__links a').evaluateAll((anchors) =>
        anchors.map((anchor) => {
          const rect = anchor.getBoundingClientRect();
          const style = getComputedStyle(anchor);
          return {
            project: anchor.closest('.work-card')?.getAttribute('data-project'),
            action: anchor.hasAttribute('data-card-demo')
              ? 'demo'
              : anchor.hasAttribute('data-card-source')
                ? 'source'
                : 'open',
            visible: style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0,
            width: Math.round(rect.width),
            height: Math.round(rect.height),
          };
        }),
      );
      // 7 cards × (demo + source + open case): all three actions show at this width.
      expect(links).toHaveLength(21);
      for (const link of links) {
        expect(link.visible, `${link.project} ${link.action} visible`).toBe(true);
        expect(link.width, `${link.project} ${link.action} width`).toBeGreaterThanOrEqual(44);
        expect(link.height, `${link.project} ${link.action} height`).toBeGreaterThanOrEqual(44);
      }
    });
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
