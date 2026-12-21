import { test, expect, type Locator, type Page } from '@playwright/test';
import { gotoHome } from './helpers';

/**
 * The home page now has two very different preview surfaces:
 *  - three lab plates (#experiments .lab-bench) that stay interactive, animated and operable;
 *  - four shipped covers (#work .work-card) that are static, real screenshots captured from
 *    the live deployment, with a switcher for the other captured screens.
 */
const LAB_PLATES = [
  { slug: 'attention-atlas', selector: '.attn__wire', animation: 'art-dash-flow' },
  { slug: 'ledgerline', selector: '.ledger__bar', animation: 'ledger-bar' },
  { slug: 'typefield', selector: '.type__word span', animation: 'type-letter' },
] as const;

const REAL_CAPTURES = [
  { slug: 'flightly', count: 4, desktop: '/previews/flighty/desktop.webp', mobile: '/previews/flighty/mobile.webp' },
  {
    slug: 'study-archive',
    count: 5,
    desktop: '/previews/study-archive/desktop.webp',
    mobile: '/previews/study-archive/mobile.webp',
  },
  {
    slug: 'xcpc-vp-tracker',
    count: 5,
    desktop: '/previews/xcpc-vp-tracker/desktop.webp',
    mobile: '/previews/xcpc-vp-tracker/mobile.webp',
  },
  {
    slug: 'food-price-radar',
    count: 6,
    desktop: '/previews/deal-radar/desktop.webp',
    mobile: '/previews/deal-radar/mobile.webp',
  },
] as const;

async function bringCardIntoView(page: Page, slug: string) {
  const card = page.locator(`#work-${slug}`);
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(450);
  return card;
}

/** A real screenshot is genuinely loaded, not just an <img> stub with an empty box. */
async function expectLoadedImage(image: Locator) {
  await expect
    .poll(() =>
      image.evaluate((node) => {
        const img = node as HTMLImageElement;
        return img.complete && img.naturalWidth > 0 && img.naturalHeight > 0;
      }),
    )
    .toBe(true);
}

test.beforeEach(async ({ page }) => {
  await gotoHome(page);
});

test('every lab plate wakes on hover with its own animation and stops on leave', async ({ page }) => {
  for (const preview of LAB_PLATES) {
    const card = await bringCardIntoView(page, preview.slug);
    await expect(card).toHaveAttribute('data-preview-kind', 'lab-interactive');
    await expect(card).toHaveAttribute('data-running', 'false');
    const toggle = card.locator('.preview-toggle');
    await expect(toggle).toHaveAttribute('aria-label', /Play preview/);
    await card.locator('.work-card__copy').hover();
    await expect(card).toHaveAttribute('data-running', 'true');
    await expect(toggle).toHaveAttribute('aria-label', /Pause preview/);
    await expect(toggle).toContainText('Pause preview');
    const animationName = await card.locator(preview.selector).first().evaluate((node) => getComputedStyle(node).animationName);
    expect(animationName).toContain(preview.animation);
    await page.mouse.move(8, 8);
    await expect(card).toHaveAttribute('data-running', 'false');
    await expect(toggle).toHaveAttribute('aria-label', /Play preview/);
  }
});

test('focus wakes a plate, the toggle pins play/pause, and leaving the viewport stops it', async ({ page }) => {
  const plate = await bringCardIntoView(page, 'attention-atlas');
  await plate.locator('.work-card__title a').focus();
  await expect(plate).toHaveAttribute('data-running', 'true');

  const toggle = plate.locator('.preview-toggle');
  await toggle.focus();
  await page.keyboard.press('Space');
  await expect(plate).toHaveAttribute('data-running', 'false');
  await expect(toggle).toContainText('Play preview');
  await page.keyboard.press('Space');
  await expect(plate).toHaveAttribute('data-running', 'true');
  await expect(toggle).toContainText('Pause preview');
  await expect(plate.locator('.attn__wire').first()).toHaveCSS('animation-name', /art-dash-flow/);

  // Blur inside the viewport; a manually pinned plate keeps playing.
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await expect(plate).toHaveAttribute('data-running', 'true');

  // Scrolling it offscreen resets playback and the manual pin.
  await page.locator('#index').scrollIntoViewIfNeeded();
  await expect(plate).toHaveAttribute('data-running', 'false');
  await expect(toggle).toHaveAttribute('aria-label', /Play preview/);
});

test('all three lab plates carry a visible Lab interactive demo label and alt text', async ({ page }) => {
  for (const preview of LAB_PLATES) {
    const card = await bringCardIntoView(page, preview.slug);
    await expect(card).toHaveAttribute('data-preview-kind', 'lab-interactive');
    await expect(card.locator('.work-card__plate-label')).toBeVisible();
    await expect(card.locator('.work-card__plate-label')).toContainText('Lab interactive demo');
    const dataLabel = card.locator('.art__data');
    await expect(dataLabel).toBeVisible();
    await expect(dataLabel).toContainText(/Demo data|no uploads|Placeholder|Illustrative/i);
    await expect(card.locator('.sr-only')).toContainText(/Demo|Illustrat|Rule|Interpretive|Placeholder/i);
    await expect(card.locator('.art')).toHaveCount(1);
    await expect(card.locator('.preview-toggle')).toBeVisible();
    await expect(card.locator('.real-preview')).toHaveCount(0);
    const art = card.locator('.art');
    const box = await art.boundingBox();
    expect(box?.height).toBeGreaterThan(250);
    const clipped = await art.evaluate((node) => node.scrollHeight > node.clientHeight + 2);
    expect(clipped).toBe(false);
  }
});

test('the four shipped covers are real captures: static screenshots, REAL CAPTURE labels and no fake controls', async ({
  page,
}) => {
  await expect(page.locator('#work .work-card')).toHaveCount(4);
  await expect(page.locator('#experiments .lab-bench .work-card')).toHaveCount(3);

  for (const capture of REAL_CAPTURES) {
    const card = await bringCardIntoView(page, capture.slug);
    await expect(card).toHaveAttribute('data-preview-kind', 'real-capture');

    const preview = card.locator('.real-preview[data-preview="real-capture"]');
    await expect(preview).toBeVisible();
    await expect(preview).toHaveAttribute('data-preview-state', 'ready');
    await expect(preview).toHaveAttribute('data-capture', 'desktop');
    await expect(preview).toHaveAttribute('data-capture-count', String(capture.count));
    await expect(card.locator('.real-preview__tag')).toHaveText('REAL CAPTURE');
    await expect(card.locator('.real-preview__meta')).toContainText(/CAPTURED \d{2}\.\d{2}\.\d{4} · REAL CAPTURE/);
    await expect(card.locator('.real-preview__corner')).toHaveText(`CAPTURE 01 / 0${capture.count}`);

    // The cover opens the case file and is the only control that opens it.
    const coverLink = card.locator('.real-preview__link[data-preview-open]');
    await expect(coverLink).toBeVisible();
    await expect(coverLink).toHaveAttribute('href', `?project=${capture.slug}`);

    // A real <img>, loaded from the captured screenshot files.
    const image = coverLink.locator('img');
    await expect(image).toHaveAttribute('src', capture.desktop);
    await expectLoadedImage(image);
    await expect(image).toHaveAttribute('alt', /\S/);
    await expect(card.locator('.real-preview__desc')).not.toBeEmpty();

    // The switcher lists the desktop captures; mobile is reserved for the compact cover.
    const switches = card.locator('.real-preview__switcher [data-capture-switch]');
    await expect(switches).toHaveCount(capture.count - 1);
    await expect(card.locator('[data-capture-switch="desktop"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(card.locator('[data-capture-switch="desktop"]')).toContainText('Overview');

    // No generated plate, no play/pause toggle and none of the deleted mock controls.
    await expect(
      card.locator(
        '.art, .preview-toggle, [data-route-id], [data-tile], [data-preview-reset], [data-preview-control], [data-token-chip], [data-head-chip], [data-mode-chip], [data-adjust]',
      ),
    ).toHaveCount(0);

    // Hovering a shipped cover must not start an autonomous animation or swap the capture.
    await card.locator('.work-card__copy').hover();
    await page.waitForTimeout(500);
    await expect(card).toHaveAttribute('data-running', 'false');
    await expect(preview).toHaveAttribute('data-capture', 'desktop');
    await expect(image).toHaveAttribute('src', capture.desktop);
    expect(await preview.evaluate((node) => getComputedStyle(node).animationName)).toBe('none');
    expect(await image.evaluate((node) => getComputedStyle(node).animationName)).toBe('none');
    await page.mouse.move(8, 8);
  }
});

test('switching a real cover swaps the screenshot and description, not a simulated interaction', async ({ page }) => {
  // Flightly: Overview → Route studio → Price analysis.
  const flightly = await bringCardIntoView(page, 'flightly');
  const flightlyPreview = flightly.locator('.real-preview');
  const flightlyImage = flightly.locator('.real-preview__link img');
  await expect(flightlyImage).toHaveAttribute('src', '/previews/flighty/desktop.webp');
  await expect(flightly.locator('.real-preview__desc')).toContainText('Overview');

  await flightly.locator('[data-capture-switch="routes"]').click();
  await expect(flightlyPreview).toHaveAttribute('data-capture', 'routes');
  await expect(flightlyPreview).toHaveAttribute('data-capture-role', 'detail');
  await expect(flightlyImage).toHaveAttribute('src', '/previews/flighty/routes.webp');
  await expectLoadedImage(flightlyImage);
  await expect(flightly.locator('.real-preview__desc')).toContainText('Route studio');
  await expect(flightly.locator('.real-preview__corner')).toHaveText('CAPTURE 02 / 04');
  await expect(flightly.locator('[data-capture-switch="routes"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(flightly.locator('[data-capture-switch="desktop"]')).toHaveAttribute('aria-pressed', 'false');

  await flightly.locator('[data-capture-switch="analytics"]').click();
  await expect(flightlyPreview).toHaveAttribute('data-capture', 'analytics');
  await expect(flightlyImage).toHaveAttribute('src', '/previews/flighty/analytics.webp');
  await expectLoadedImage(flightlyImage);
  await expect(flightly.locator('.real-preview__desc')).toContainText('Price analysis');
  await expect(flightly.locator('.real-preview__corner')).toHaveText('CAPTURE 03 / 04');
  await expect(flightly).toHaveAttribute('data-running', 'false');
  await expect(flightly.locator('.preview-toggle')).toHaveCount(0);

  // XCPC-VP-Tracker: Overview → Archive → Problem matrix.
  const xcpc = await bringCardIntoView(page, 'xcpc-vp-tracker');
  const xcpcPreview = xcpc.locator('.real-preview');
  const xcpcImage = xcpc.locator('.real-preview__link img');
  await expect(xcpcImage).toHaveAttribute('src', '/previews/xcpc-vp-tracker/desktop.webp');

  await xcpc.locator('[data-capture-switch="archive"]').click();
  await expect(xcpcPreview).toHaveAttribute('data-capture', 'archive');
  await expect(xcpcImage).toHaveAttribute('src', '/previews/xcpc-vp-tracker/archive.webp');
  await expectLoadedImage(xcpcImage);
  await expect(xcpc.locator('.real-preview__desc')).toContainText('Contest archive');

  await xcpc.locator('[data-capture-switch="matrix"]').click();
  await expect(xcpcPreview).toHaveAttribute('data-capture', 'matrix');
  await expect(xcpcImage).toHaveAttribute('src', '/previews/xcpc-vp-tracker/matrix.webp');
  await expectLoadedImage(xcpcImage);
  await expect(xcpc.locator('.real-preview__desc')).toContainText('Problem-state matrix');
  await expect(xcpc.locator('.real-preview__corner')).toHaveText('CAPTURE 04 / 05');
  await expect(xcpc.locator('[data-capture-switch="matrix"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(xcpc.locator('.preview-toggle')).toHaveCount(0);
  await expect(xcpc).toHaveAttribute('data-running', 'false');
});

test('clicking a real cover opens the case file and Escape returns focus to the cover', async ({ page }) => {
  const card = await bringCardIntoView(page, 'flightly');
  const coverLink = card.locator('.real-preview__link[data-preview-open]');
  await coverLink.click();
  await expect(page.getByRole('dialog', { name: 'Flightly' })).toBeVisible();
  await expect(page.locator('.detail')).toHaveAttribute('data-project', 'flightly');
  await expect(page.locator('[data-detail-figure="real-capture"]')).toBeVisible();
  await expect(page.locator('[data-project-gallery]')).toBeVisible();
  await expect(page.locator('.detail__close')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('.detail')).toHaveCount(0);
  await expect(coverLink).toBeFocused();
});

test.describe('touch interaction', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });

  test('lab plates auto-play in view and can be paused and resumed by touch', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const card = page.locator('#work-attention-atlas');
    await card.evaluate((node) => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.waitForTimeout(650);
    await expect(card).toHaveAttribute('data-running', 'true');
    const toggle = card.locator('.preview-toggle');
    await expect(toggle).toHaveAttribute('aria-label', /Pause preview/);
    await toggle.scrollIntoViewIfNeeded();
    await toggle.tap();
    await expect(card).toHaveAttribute('data-running', 'false');
    await expect(toggle).toHaveAttribute('aria-label', /Play preview/);
    await toggle.tap();
    await expect(card).toHaveAttribute('data-running', 'true');
    await expect(toggle).toHaveAttribute('aria-label', /Pause preview/);

    await page.locator('#index').scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);
    await expect(card).toHaveAttribute('data-running', 'false');
  });

  test('mobile covers use the real 390×844 capture and their gallery and lightbox work by touch', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(350);

    for (const capture of REAL_CAPTURES) {
      const card = page.locator(`#work-${capture.slug}`);
      await card.scrollIntoViewIfNeeded();
      await page.waitForTimeout(200);
      await expect(card).toHaveAttribute('data-preview-kind', 'real-capture');
      const preview = card.locator('.real-preview');
      await expect(preview).toHaveClass(/is-compact/);
      await expect(card.locator('.real-preview__tag')).toHaveText('REAL CAPTURE');
      await expect(card.locator('.real-preview__corner')).toHaveText('MOBILE CAPTURE');
      // Compact covers reserve mobile for the cover itself; no desktop switcher is offered.
      await expect(card.locator('[data-capture-switch]')).toHaveCount(0);
      const image = card.locator('.real-preview__link img');
      await expect(image).toHaveAttribute('src', capture.mobile);
      await expectLoadedImage(image);
      const dimensions = await image.evaluate((node) => {
        const img = node as HTMLImageElement;
        return { width: img.naturalWidth, height: img.naturalHeight };
      });
      expect(dimensions).toEqual({ width: 390, height: 844 });
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

    // Open Flightly from the mobile capture, show the mobile thumbnail, enlarge it to the lightbox.
    const cover = page.locator('#work-flightly .real-preview__link');
    await cover.scrollIntoViewIfNeeded();
    await cover.tap();
    await expect(page.getByRole('dialog', { name: 'Flightly' })).toBeVisible();
    const gallery = page.locator('[data-project-gallery]');
    await expect(gallery).toBeVisible();
    await expect(gallery.locator('[data-gallery-open] img')).toHaveAttribute('src', '/previews/flighty/desktop.webp');

    await gallery.locator('[data-gallery-thumb="mobile"]').tap();
    await expect(gallery.locator('[data-gallery-open]')).toHaveAttribute('data-gallery-active', 'mobile');
    await expect(gallery.locator('[data-gallery-open] img')).toHaveAttribute('src', '/previews/flighty/mobile.webp');
    await expectLoadedImage(gallery.locator('[data-gallery-open] img'));

    await gallery.locator('[data-gallery-open]').tap();
    const lightbox = page.locator('[data-preview-lightbox]');
    await expect(lightbox).toBeVisible();
    await expect(lightbox.locator('[data-lightbox-image]')).toHaveAttribute('src', '/previews/flighty/mobile.webp');
    await expectLoadedImage(lightbox.locator('[data-lightbox-image]'));
    await expect(lightbox.locator('.preview-lightbox__counter')).toHaveText('CAPTURE 04 / 04 · Mobile');
    await expect(page.locator('.detail')).toHaveAttribute('inert', '');

    await lightbox.locator('[data-lightbox-next]').tap();
    await expect(lightbox.locator('[data-lightbox-image]')).toHaveAttribute('src', '/previews/flighty/desktop.webp');
    await expect(lightbox.locator('.preview-lightbox__counter')).toHaveText('CAPTURE 01 / 04 · Overview');

    await lightbox.locator('[data-lightbox-close]').tap();
    await expect(lightbox).toHaveCount(0);
    await expect(page.locator('.detail')).toBeVisible();
    await expect(gallery.locator('[data-gallery-open]')).toBeFocused();
  });
});

test.describe('custom cursor and magnetic pull', () => {
  test('cursor differentiates default, link, project and text fields; no custom cursor on touch', async ({ page }) => {
    // Cursor starts hidden (no ring parked in the page corner) until the first real pointer move.
    await expect(page.locator('.cursor')).toHaveAttribute('data-cursor-state', 'hidden');
    await page.mouse.move(700, 420);
    await expect(page.locator('.cursor')).toHaveAttribute('data-cursor-state', 'default');
    await page.locator('.primary-nav__link', { hasText: 'Index' }).hover();
    await expect(page.locator('.cursor')).toHaveAttribute('data-cursor-state', 'link');
    const card = await bringCardIntoView(page, 'flightly');
    await card.locator('.work-card__copy').hover();
    await expect(page.locator('.cursor')).toHaveAttribute('data-cursor-state', 'project');
    await expect(page.locator('.cursor__label')).toHaveText('OPEN');
    await expect(page.locator('.cursor')).toHaveAttribute('data-cursor-pressed', 'false');
    await page.mouse.move(400, 260);
    await page.mouse.down();
    await expect(page.locator('.cursor')).toHaveAttribute('data-cursor-pressed', 'true');
    await page.mouse.up();

    const search = page.locator('#index-search');
    await search.scrollIntoViewIfNeeded();
    await search.hover();
    await expect(page.locator('.cursor')).toHaveAttribute('data-cursor-state', 'hidden');
    const cursorStyle = await search.evaluate((node) => getComputedStyle(node).cursor);
    expect(cursorStyle).toBe('text');
  });

  test('magnetic CTA displacement is capped at 4px and resets on leave', async ({ page }) => {
    const wrapper = page.locator('.hero__actions .magnetic').first();
    const box = await wrapper.boundingBox();
    if (!box) throw new Error('Magnetic wrapper missing');
    await page.mouse.move(box.x + box.width - 4, box.y + box.height / 2);
    await page.waitForTimeout(350);
    const moved = await wrapper.evaluate((node) => ({
      x: Number(node.style.getPropertyValue('--magnet-x').replace('px', '')),
      y: Number(node.style.getPropertyValue('--magnet-y').replace('px', '')),
    }));
    expect(Math.abs(moved.x)).toBeGreaterThan(0.5);
    expect(Math.abs(moved.x)).toBeLessThanOrEqual(4);
    expect(Math.abs(moved.y)).toBeLessThanOrEqual(4);
    await page.mouse.move(1100, 900);
    await page.waitForTimeout(350);
    const reset = await wrapper.evaluate((node) => node.style.getPropertyValue('--magnet-x'));
    expect(reset).toBe('0px');
  });

  test('touch contexts do not render the custom cursor', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    await page.goto('/');
    await page.waitForTimeout(350);
    await expect(page.locator('.cursor')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.classList.contains('has-custom-cursor'))).toBe(false);
    await context.close();
  });
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('hero, reveals, previews and cursor respect prefers-reduced-motion while content stays complete', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(350);
    await expect(page.locator('h1')).toHaveAttribute('aria-label', 'Ideas into systems.');
    const heroState = await page.evaluate(() => {
      const title = document.querySelector('.hero__title')!;
      const line = document.querySelector('.hero__line-inner')!;
      return {
        transform: getComputedStyle(title).transform,
        opacity: getComputedStyle(title).opacity,
        animation: getComputedStyle(line).animationName,
      };
    });
    expect(heroState.transform).toBe('none');
    expect(Number(heroState.opacity)).toBeGreaterThan(0.99);
    expect(heroState.animation).toBe('none');

    // Pointer parallax does not attach.
    await page.mouse.move(1200, 500);
    await page.waitForTimeout(450);
    expect(await page.locator('.hero').evaluate((node) => (node as HTMLElement).style.getPropertyValue('--mx'))).toBe('0');

    // The three lab plates stay complete and readable, but their motion is off and the toggle is disabled.
    for (const preview of LAB_PLATES) {
      const card = await bringCardIntoView(page, preview.slug);
      await card.locator('.work-card__copy').hover();
      await expect(card).toHaveAttribute('data-running', 'false');
      const toggle = card.locator('.preview-toggle');
      await expect(toggle).toBeDisabled();
      await expect(toggle).toContainText('Preview motion reduced');
      expect(
        await card.locator(preview.selector).first().evaluate((node) => getComputedStyle(node).animationName),
      ).toBe('none');
      await expect(card.locator('.art__head')).toBeVisible();
      await expect(card.locator('.art__foot')).toBeVisible();
      await expect(card.locator('.art__data')).toBeVisible();
    }

    // Real captures stay visible as still images: no autonomous animation, loaded pixels, still operable.
    const flightly = await bringCardIntoView(page, 'flightly');
    const preview = flightly.locator('.real-preview');
    await expect(preview).toBeVisible();
    await expect(preview).toHaveAttribute('data-capture', 'desktop');
    await expect(flightly).toHaveAttribute('data-running', 'false');
    await expect(flightly.locator('.real-preview__tag')).toHaveText('REAL CAPTURE');
    const image = flightly.locator('.real-preview__link img');
    await expectLoadedImage(image);
    expect(await preview.evaluate((node) => getComputedStyle(node).animationName)).toBe('none');
    expect(await image.evaluate((node) => getComputedStyle(node).animationName)).toBe('none');
    await flightly.locator('[data-capture-switch="routes"]').click();
    await expect(image).toHaveAttribute('src', '/previews/flighty/routes.webp');
    await expectLoadedImage(image);
    await expect(flightly.locator('.real-preview__desc')).toContainText('Route studio');

    // Non-motion features remain fully usable.
    await page.keyboard.press('Control+K');
    await expect(page.locator('#palette-input')).toBeFocused();
    await page.keyboard.press('Escape');
    await flightly.locator('.real-preview__link').click();
    await expect(page.getByRole('dialog', { name: 'Flightly' })).toBeVisible();
    await expect(page.locator('[data-project-gallery]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.detail')).toHaveCount(0);
  });
});
