import { test, expect, type Page } from '@playwright/test';
import { gotoHome } from './helpers';

const PREVIEWS = [
  { slug: 'flightly', selector: '.flighty__price-line', animation: 'flighty-draw' },
  { slug: 'xcpc-vp-tracker', selector: '.xcpc__cell', animation: 'xcpc-cell' },
  { slug: 'attention-atlas', selector: '.attn__wire', animation: 'art-dash-flow' },
  { slug: 'ledgerline', selector: '.ledger__bar', animation: 'ledger-bar' },
  { slug: 'typefield', selector: '.type__word span', animation: 'type-letter' },
] as const;

async function bringCardIntoView(page: Page, slug: string) {
  const card = page.locator(`#work-${slug}`);
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(450);
  return card;
}

test.beforeEach(async ({ page }) => {
  await gotoHome(page);
});

test('every project plate wakes on hover with its own animation and stops on leave', async ({ page }) => {
  for (const preview of PREVIEWS) {
    const card = await bringCardIntoView(page, preview.slug);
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
  const flighty = await bringCardIntoView(page, 'flightly');
  await flighty.locator('.work-card__title a').focus();
  await expect(flighty).toHaveAttribute('data-running', 'true');

  const toggle = flighty.locator('.preview-toggle');
  await toggle.focus();
  await page.keyboard.press('Space');
  await expect(flighty).toHaveAttribute('data-running', 'false');
  await expect(toggle).toContainText('Play preview');
  await page.keyboard.press('Space');
  await expect(flighty).toHaveAttribute('data-running', 'true');
  await expect(toggle).toContainText('Pause preview');

  // Blur inside the viewport; a manually pinned plate keeps playing.
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await expect(flighty).toHaveAttribute('data-running', 'true');

  // Scrolling it offscreen resets playback and the manual pin.
  await page.locator('#index').scrollIntoViewIfNeeded();
  await expect(flighty).toHaveAttribute('data-running', 'false');
  await expect(toggle).toHaveAttribute('aria-label', /Play preview/);
});

test('all five plates carry a visible Preview / Demo data label and alt text', async ({ page }) => {
  for (const preview of PREVIEWS) {
    const card = await bringCardIntoView(page, preview.slug);
    const dataLabel = card.locator('.art__data');
    await expect(dataLabel).toBeVisible();
    await expect(dataLabel).toContainText(/Demo data|no uploads|Placeholder|Illustrative/i);
    await expect(card.locator('.sr-only')).toContainText(/Demo|Illustrat|Rule|Interpretive|Placeholder/i);
    const art = card.locator('.art');
    const box = await art.boundingBox();
    expect(box?.height).toBeGreaterThan(250);
    const clipped = await art.evaluate((node) => node.scrollHeight > node.clientHeight + 2);
    expect(clipped).toBe(false);
  }
});

test.describe('touch interaction', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });

  test('plates auto-play in view and can be paused and resumed by touch', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const card = page.locator('#work-flightly');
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

    const card = page.locator('#work-flightly');
    await card.scrollIntoViewIfNeeded();
    await page.waitForTimeout(450);
    await card.locator('.work-card__copy').hover();
    await expect(card).toHaveAttribute('data-running', 'false');
    const toggle = card.locator('.preview-toggle');
    await expect(toggle).toBeDisabled();
    await expect(toggle).toContainText('Preview motion reduced');
    const line = card.locator('.flighty__price-line');
    expect(await line.evaluate((node) => getComputedStyle(node).animationName)).toBe('none');
    await expect(card.locator('.art__head')).toBeVisible();
    await expect(card.locator('.art__foot')).toBeVisible();

    // Non-motion features remain fully usable.
    await page.keyboard.press('Control+K');
    await expect(page.locator('#palette-input')).toBeFocused();
    await page.keyboard.press('Escape');
    const trigger = page.locator('#work-title-flightly a');
    await trigger.scrollIntoViewIfNeeded();
    await trigger.click();
    await expect(page.getByRole('dialog', { name: 'Flightly' })).toBeVisible();
    await page.keyboard.press('Escape');
  });
});
