import { expect, test } from '@playwright/test';
import { gotoHome, waitForDetailClosed } from './helpers';

test.describe('global shortcuts do not fight inputs', () => {
  test('Ctrl+K from the index search opens the palette without inserting a character, then restores the input', async ({ page }) => {
    await gotoHome(page);
    const search = page.locator('#index-search');
    await search.fill('fare');
    await search.focus();
    await page.keyboard.press('Control+K');
    await expect(page.locator('.palette')).toBeVisible();
    await expect(page.locator('#palette-input')).toBeFocused();
    await expect(search).toHaveValue('fare');
    await page.keyboard.press('Escape');
    await expect(page.locator('.palette')).toHaveCount(0);
    await expect(search).toBeFocused();
    await expect(search).toHaveValue('fare');
  });

  test('typing k in the palette works, while Ctrl+K toggles it closed', async ({ page }) => {
    await gotoHome(page);
    await page.locator('.site-header .palette-trigger').click();
    const input = page.locator('#palette-input');
    await input.type('k');
    await expect(input).toHaveValue('k');
    await page.keyboard.press('Control+K');
    await expect(page.locator('.palette')).toHaveCount(0);
    await expect(page.locator('.site-header .palette-trigger')).toBeFocused();
  });

  test('Ctrl+K ignores key repeat and IME composition', async ({ page }) => {
    await gotoHome(page);
    await page.evaluate(() => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, repeat: true, bubbles: true, cancelable: true }),
      );
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, isComposing: true, bubbles: true, cancelable: true }),
      );
    });
    await expect(page.locator('.palette')).toHaveCount(0);
    await page.keyboard.press('Control+K');
    await expect(page.locator('.palette')).toBeVisible();
  });
});

test.describe('route lifecycle: scroll, focus and theme', () => {
  test('home → demo → home resets scroll, focuses main, and keeps the chosen theme', async ({ page }) => {
    await gotoHome(page);
    await page.locator('.site-header .theme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    // Formal case files no longer link to legacy in-page studies; use a lab
    // experiment's real in-register study for the detail → demo lifecycle.
    await page.locator('#work-title-attention-atlas a').scrollIntoViewIfNeeded();
    await page.locator('#work-title-attention-atlas a').click();
    await expect(page.locator('.detail__close')).toBeFocused();
    await page.locator('.detail__links [data-detail-demo-link]').click();
    await expect(page).toHaveURL(/\/demo\/attention-atlas$/);
    await expect(page.locator('h1')).toHaveText('Attention Atlas');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe('main');
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(17, 20, 17)');

    await page.locator('.demo-footer').scrollIntoViewIfNeeded();
    await page.locator('.demo-footer').getByRole('link', { name: /Full register/i }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('h1')).toHaveAttribute('aria-label', 'Ideas into systems.');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe('main');
  });

  test('returning from a demo to a case file keeps the dialog focus, not <main>', async ({ page }) => {
    await page.goto('/demo/typefield', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.locator('.demo-footer').scrollIntoViewIfNeeded();
    await page.locator('.demo-crumb__link').click();
    await expect(page).toHaveURL(/\/\?project=typefield$/);
    const dialog = page.getByRole('dialog', { name: 'Typefield' });
    await expect(dialog).toBeVisible();
    await page.waitForTimeout(500);
    await expect(page.locator('.detail__close')).toBeFocused();
    await page.keyboard.press('Escape');
    await waitForDetailClosed(page);
  });

  test('palette jump moves focus to the destination section (no lost focus)', async ({ page }) => {
    await gotoHome(page);
    await page.keyboard.press('Control+K');
    await page.locator('#palette-input').fill('notes');
    await expect(page.locator('.palette__option')).toHaveCount(1);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#notes$/);
    await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe('notes');
    await expect(page.locator('.primary-nav__link', { hasText: 'Notes' })).toHaveAttribute('aria-current', 'location');
  });
});

test.describe('animation interruption and recovery', () => {
  test('palette can be interrupted mid-close and reopened to one clean open layer', async ({ page }) => {
    await gotoHome(page);
    await page.locator('.site-header .palette-trigger').click();
    await expect(page.locator('.palette')).toBeVisible();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(60);
    await page.keyboard.press('Control+K');
    await page.waitForTimeout(350);
    await expect(page.locator('.palette-layer')).toHaveCount(1);
    await expect(page.locator('.palette-layer')).toHaveAttribute('data-state', 'open');
    await expect(page.locator('#palette-input')).toBeFocused();
    // 8 registered files + 5 sections + 8 source entries + theme/language actions.
    await expect(page.locator('.palette__option')).toHaveCount(23);
    await page.keyboard.press('Escape');
    await expect(page.locator('.palette')).toHaveCount(0);
  });

  test('detail can be interrupted mid-close by another project and settles in one open state', async ({ page }) => {
    await gotoHome(page);
    const flighty = page.locator('#work-title-flightly a');
    await flighty.scrollIntoViewIfNeeded();
    await flighty.click();
    await expect(page.getByRole('dialog', { name: 'Flightly' })).toBeVisible();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(80);
    const atlas = page.locator('#work-title-attention-atlas a');
    await atlas.scrollIntoViewIfNeeded();
    await atlas.click();
    await expect(page.getByRole('dialog', { name: 'Attention Atlas' })).toBeVisible();
    await page.waitForTimeout(650);
    await expect(page.locator('.detail-layer')).toHaveCount(1);
    await expect(page.locator('.detail-layer')).toHaveAttribute('data-state', 'open');
    await expect(page.locator('#detail-title')).toHaveText('Attention Atlas');
    await expect(page).toHaveURL(/project=attention-atlas/);
    await expect(page.locator('.detail__close')).toBeFocused();
    await page.keyboard.press('Escape');
    await waitForDetailClosed(page);
  });

  test('rapid theme toggles settle in the correct theme and persist it', async ({ page }) => {
    await gotoHome(page);
    const toggle = page.locator('.site-header .theme-toggle');
    await toggle.click();
    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    expect(await page.evaluate(() => localStorage.getItem('wat-theme'))).toBe('light');
    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await page.evaluate(() => localStorage.getItem('wat-theme'))).toBe('dark');
  });
});
