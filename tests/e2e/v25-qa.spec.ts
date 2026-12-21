import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

/** Real touch swipe over the lightbox stage (pointer events come from the CDP touch stream). */
async function swipeLightbox(page: Page, direction: 'left' | 'right'): Promise<void> {
  const box = await page.locator('[data-lightbox-stage]').boundingBox();
  if (!box) throw new Error('Lightbox stage is not visible');
  const y = box.y + box.height / 2;
  const startX = direction === 'left' ? box.x + box.width * 0.76 : box.x + box.width * 0.24;
  const endX = direction === 'left' ? box.x + box.width * 0.24 : box.x + box.width * 0.76;
  const client = await page.context().newCDPSession(page);
  await client.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: startX, y, id: 1 }],
  });
  for (let step = 1; step <= 8; step += 1) {
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: startX + ((endX - startX) * step) / 8, y, id: 1 }],
    });
    await page.waitForTimeout(12);
  }
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(120);
  await client.detach().catch(() => {});
}

async function horizontalOverflow(page: Page): Promise<{ doc: number; detail: number; gallery: number }> {
  return page.evaluate(() => {
    const detail = document.querySelector<HTMLElement>('.detail');
    const gallery = document.querySelector<HTMLElement>('[data-project-gallery]');
    return {
      doc: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      detail: detail ? detail.scrollWidth - detail.clientWidth : 0,
      gallery: gallery ? gallery.scrollWidth - gallery.clientWidth : 0,
    };
  });
}

/**
 * Regressions from the Task 04 final QA pass, carried forward into V2.6:
 * - 375px touch: shipped cards show the real 390×844 mobile capture; the detail
 *   gallery and full-screen viewer fit the phone with ≥44px controls, and a
 *   touch swipe moves between real screenshots (replaces the removed XCPC art test);
 * - axe contrast on the Typefield stage and the release log in reduced motion;
 * - WCAG 2.5.8 24px minimum for compact desktop controls, including the real
 *   capture switcher chips.
 */
test.describe('V2.5 QA regressions', () => {
  test('375px touch shows the mobile real capture; gallery and lightbox fit with 44px controls and swipe', async ({
    browser,
  }) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      baseURL: 'http://127.0.0.1:4321',
      viewport: { width: 375, height: 812 },
      locale: 'en-US',
      hasTouch: true,
      isMobile: true,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    await page.route('https://api.github.com/**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          stargazers_count: 12,
          forks_count: 3,
          language: 'TypeScript',
          pushed_at: '2026-12-18T10:00:00Z',
        }),
      }),
    );
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);

    // The XCPC interactive matrix is gone: this work card is now a real mobile capture.
    const card = page.locator('#work .work-card[data-project="xcpc-vp-tracker"]');
    await expect(card).toHaveAttribute('data-preview-kind', 'real-capture');
    await expect(card.locator('.xcpc__cell, .preview-toggle, .art')).toHaveCount(0);
    const preview = card.locator('.real-preview');
    await expect(preview).toHaveClass(/is-compact/);
    await expect(preview).toHaveAttribute('data-preview', 'real-capture');
    await expect(preview).toHaveAttribute('data-preview-state', 'ready');
    await expect(preview).toHaveAttribute('data-capture', 'mobile');
    await expect(preview).toHaveAttribute('data-capture-role', 'cover-mobile');
    await expect(preview.locator('[data-capture-switch]')).toHaveCount(0);
    await expect(preview.locator('.real-preview__overlay')).toHaveCSS('display', 'none');
    await expect(preview.locator('.real-preview__tag')).toHaveText('REAL CAPTURE');

    const coverImage = preview.locator('.real-preview__media img');
    await expect(coverImage).toHaveAttribute('src', '/previews/xcpc-vp-tracker/mobile.webp');
    await card.scrollIntoViewIfNeeded();
    await expect
      .poll(() => coverImage.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0))
      .toBe(true);
    expect(await coverImage.evaluate((image: HTMLImageElement) => ({ width: image.naturalWidth, height: image.naturalHeight }))).toEqual({
      width: 390,
      height: 844,
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

    // Every visible control on the phone home clears 44×44 — the old 44px tile intent now covers the whole touch surface.
    const undersized = await page
      .locator('a[href], button, input:not([type="hidden"]), select, [role="button"], [role="slider"]')
      .evaluateAll((elements) =>
        elements
          .filter((element) => {
            if (element.closest('[inert]')) return false;
            const style = getComputedStyle(element);
            const rect = element.getBoundingClientRect();
            return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
          })
          .map((element) => {
            const rect = element.getBoundingClientRect();
            return { width: rect.width, height: rect.height, cls: String(element.className).slice(0, 50) };
          })
          .filter((item) => item.width < 44 || item.height < 44),
      );
    expect(undersized).toEqual([]);

    // Open the XCPC case file from the mobile cover.
    await card.locator('[data-preview-open]').tap();
    const detail = page.locator('.detail[data-project="xcpc-vp-tracker"]');
    await expect(detail).toBeVisible();
    await expect(page).toHaveURL(/project=xcpc-vp-tracker/);
    await expect(detail.locator('[data-detail-figure="real-capture"]')).toHaveCount(1);
    await expect(detail.locator('[data-detail-study-link]')).toHaveCount(0);

    const gallery = detail.locator('[data-project-gallery]');
    await expect(gallery).toHaveAttribute('data-gallery-state', 'ready');
    const stage = gallery.locator('[data-gallery-open]');
    await stage.scrollIntoViewIfNeeded();
    await expect(gallery.locator('.detail-gallery__count')).toHaveText('CAPTURE 01 / 05');
    await expect(gallery.locator('[data-gallery-thumb]')).toHaveCount(5);
    const stageImage = gallery.locator('.detail-gallery__stage img');
    await expect(stageImage).toHaveAttribute('src', '/previews/xcpc-vp-tracker/desktop.webp');
    await expect
      .poll(() => stageImage.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0))
      .toBe(true);
    expect(await stageImage.evaluate((image: HTMLImageElement) => ({ width: image.naturalWidth, height: image.naturalHeight }))).toEqual({
      width: 1440,
      height: 1000,
    });

    const galleryLayout = await horizontalOverflow(page);
    expect(galleryLayout.doc).toBeLessThanOrEqual(1);
    expect(galleryLayout.detail).toBeLessThanOrEqual(1);
    expect(galleryLayout.gallery).toBeLessThanOrEqual(1);
    // The five-thumbnail strip may scroll internally; it must never widen the page.
    expect(await gallery.locator('.detail-gallery__thumbs').evaluate((element) => getComputedStyle(element).overflowX)).toBe('auto');

    const galleryTargets = await gallery
      .locator('[data-gallery-open], [data-gallery-thumb]')
      .evaluateAll((elements) =>
        elements.map((element) => {
          const rect = element.getBoundingClientRect();
          return { width: rect.width, height: rect.height };
        }),
      );
    expect(galleryTargets).toHaveLength(6);
    for (const target of galleryTargets) {
      expect(target.width).toBeGreaterThanOrEqual(44);
      expect(target.height).toBeGreaterThanOrEqual(44);
    }

    // Open the real-screenshot lightbox and confirm it fits the phone without clipping the image.
    const lightbox = page.locator('[data-preview-lightbox]');
    await stage.tap();
    await expect(lightbox).toBeVisible();
    await expect(lightbox).toHaveAttribute('role', 'dialog');
    await expect(lightbox).toHaveAttribute('aria-modal', 'true');
    await expect(lightbox.locator('[data-lightbox-close]')).toBeFocused();
    expect(await detail.evaluate((element) => element.hasAttribute('inert'))).toBe(true);

    const lightboxImage = lightbox.locator('[data-lightbox-image]');
    const counter = lightbox.locator('.preview-lightbox__counter');
    await expect(counter).toHaveText('CAPTURE 01 / 05 · Overview');
    await expect(lightboxImage).toHaveAttribute('src', '/previews/xcpc-vp-tracker/desktop.webp');
    await expect
      .poll(() => lightboxImage.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0))
      .toBe(true);
    expect(await lightboxImage.evaluate((image: HTMLImageElement) => ({ width: image.naturalWidth, height: image.naturalHeight }))).toEqual({
      width: 1440,
      height: 1000,
    });

    const lightboxLayout = await page.evaluate(() => {
      const lightboxElement = document.querySelector<HTMLElement>('[data-preview-lightbox]');
      const panel = lightboxElement?.querySelector<HTMLElement>('.preview-lightbox__panel');
      const stageElement = lightboxElement?.querySelector<HTMLElement>('[data-lightbox-stage]');
      const footer = lightboxElement?.querySelector<HTMLElement>('.preview-lightbox__footer');
      const measure = (element: HTMLElement | null | undefined) =>
        element ? element.scrollWidth - element.clientWidth : 0;
      return {
        doc: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        lightbox: measure(lightboxElement),
        panel: measure(panel),
        stage: measure(stageElement),
        footer: measure(footer),
      };
    });
    expect(lightboxLayout).toEqual({ doc: 0, lightbox: 0, panel: 0, stage: 0, footer: 0 });

    const imageBounds = await lightboxImage.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      const stageRect = element.closest('[data-lightbox-stage]')!.getBoundingClientRect();
      return {
        left: rect.left,
        right: rect.right,
        top: rect.top,
        bottom: rect.bottom,
        stageLeft: stageRect.left,
        stageRight: stageRect.right,
        stageTop: stageRect.top,
        stageBottom: stageRect.bottom,
      };
    });
    expect(imageBounds.left).toBeGreaterThanOrEqual(0);
    expect(imageBounds.right).toBeLessThanOrEqual(375);
    expect(imageBounds.top).toBeGreaterThanOrEqual(0);
    expect(imageBounds.bottom).toBeLessThanOrEqual(812);
    expect(imageBounds.left).toBeGreaterThanOrEqual(imageBounds.stageLeft - 0.5);
    expect(imageBounds.right).toBeLessThanOrEqual(imageBounds.stageRight + 0.5);
    expect(imageBounds.top).toBeGreaterThanOrEqual(imageBounds.stageTop - 0.5);
    expect(imageBounds.bottom).toBeLessThanOrEqual(imageBounds.stageBottom + 0.5);

    const lightboxControls = lightbox.locator(
      '[data-lightbox-close], [data-lightbox-prev], [data-lightbox-next], [data-lightbox-thumb]',
    );
    await expect(lightboxControls).toHaveCount(8);
    const controlBoxes = await lightboxControls.evaluateAll((elements) =>
      elements.map((element) => {
        const rect = element.getBoundingClientRect();
        return { width: rect.width, height: rect.height, left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
      }),
    );
    for (const box of controlBoxes) {
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.left).toBeGreaterThanOrEqual(-1);
      expect(box.right).toBeLessThanOrEqual(376);
      expect(box.top).toBeGreaterThanOrEqual(-1);
      expect(box.bottom).toBeLessThanOrEqual(813);
    }

    // Swipe left advances to the next real screen; swipe right goes back.
    await swipeLightbox(page, 'left');
    await expect(counter).toHaveText('CAPTURE 02 / 05 · Player HUD');
    await expect(lightboxImage).toHaveAttribute('src', '/previews/xcpc-vp-tracker/dashboard.webp');
    await expect(lightbox.locator('[data-lightbox-thumb="dashboard"]')).toHaveAttribute('aria-pressed', 'true');
    await expect
      .poll(() => lightboxImage.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0))
      .toBe(true);
    expect(await lightboxImage.evaluate((image: HTMLImageElement) => ({ width: image.naturalWidth, height: image.naturalHeight }))).toEqual({
      width: 1440,
      height: 1000,
    });

    await swipeLightbox(page, 'right');
    await expect(counter).toHaveText('CAPTURE 01 / 05 · Overview');
    await expect(lightboxImage).toHaveAttribute('src', '/previews/xcpc-vp-tracker/desktop.webp');

    // Escape closes only the lightbox: the case file stays open, inert is lifted and focus returns to the stage.
    await page.keyboard.press('Escape');
    await expect(lightbox).toHaveCount(0);
    await expect(detail).toBeVisible();
    expect(await detail.evaluate((element) => element.hasAttribute('inert'))).toBe(false);
    await expect(stage).toBeFocused();
    await expect(page).toHaveURL(/project=xcpc-vp-tracker/);
    const afterLayout = await horizontalOverflow(page);
    expect(afterLayout.doc).toBeLessThanOrEqual(1);
    expect(afterLayout.detail).toBeLessThanOrEqual(1);
    expect(afterLayout.gallery).toBeLessThanOrEqual(1);

    await context.close();
  });

  test('reduced-motion home and Typefield detail pass axe; desktop compact controls clear 24px', async ({ browser }) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      baseURL: 'http://127.0.0.1:4321',
      viewport: { width: 1440, height: 1000 },
      locale: 'en-US',
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    await page.route('https://api.github.com/**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          stargazers_count: 12,
          forks_count: 3,
          language: 'TypeScript',
          pushed_at: '2026-12-18T10:00:00Z',
        }),
      }),
    );
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    let result = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(result.violations, result.violations.map((item) => item.id).join(', ')).toEqual([]);

    const interactive = await page
      .locator('a[href], button, input:not([type="hidden"]), select, [role="button"], [role="slider"]')
      .evaluateAll((elements) =>
        elements
          .filter((element) => {
            if (element.closest('[inert]')) return false;
            const style = getComputedStyle(element);
            const rect = element.getBoundingClientRect();
            return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
          })
          .map((element) => {
            const rect = element.getBoundingClientRect();
            return { width: rect.width, height: rect.height, cls: String(element.className).slice(0, 40) };
          }),
      );
    const undersized = interactive.filter((item) => item.width < 24 || item.height < 24);
    expect(undersized).toEqual([]);

    // The real-capture switcher chips are part of that 24px compact-control contract.
    for (const slug of ['flightly', 'study-archive', 'xcpc-vp-tracker', 'food-price-radar']) {
      const chips = page.locator(`#work-${slug} .real-preview__chip`);
      await expect(chips.first()).toBeVisible();
      const chipSizes = await chips.evaluateAll((elements) =>
        elements.map((element) => {
          const rect = element.getBoundingClientRect();
          return { width: rect.width, height: rect.height };
        }),
      );
      expect(chipSizes.length).toBeGreaterThanOrEqual(3);
      expect(Math.min(...chipSizes.map((size) => size.width))).toBeGreaterThanOrEqual(24);
      expect(Math.min(...chipSizes.map((size) => size.height))).toBeGreaterThanOrEqual(24);
    }

    await page.goto('/?project=typefield', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    result = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(result.violations, result.violations.map((item) => item.id).join(', ')).toEqual([]);
    await context.close();
  });
});
