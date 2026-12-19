import { test, expect } from '@playwright/test';
import { gotoHome, openProjectFromWork, waitForDetailClosed } from './helpers';

test.beforeEach(async ({ page }) => {
  await gotoHome(page);
});

test('case file shows sourced metadata, preview, intro, stack and two real doors', async ({ page }) => {
  await openProjectFromWork(page, 'flighty');
  await expect(page).toHaveURL(/project=flighty/);
  const dialog = page.getByRole('dialog', { name: 'Flighty' });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('#detail-title')).toHaveText('Flighty');
  await expect(dialog).toContainText('A calmer way to read a fare.');
  await expect(dialog).toContainText('The brief');
  await expect(dialog).toContainText('The interaction');
  await expect(dialog).toContainText('Prototype');
  await expect(dialog).toContainText('19 Dec 2026');
  await expect(dialog).toContainText('WAT—SONS / LAB project register');
  await expect(dialog).toContainText('No live repository or usage telemetry is claimed.');
  await expect(dialog.locator('.detail__stack li')).toHaveCount(5);
  await expect(dialog.locator('.art--flighty')).toBeVisible();
  await expect(dialog.locator('.detail__figcaption')).toContainText('Demo data');
  await expect(dialog.locator('.detail__data-label')).toContainText('Preview · Demo data');

  const demo = dialog.locator('[data-detail-demo-link]');
  await expect(demo).toHaveAttribute('href', '/demo/flighty');
  await expect(demo).toContainText('Open live demo');

  const github = dialog.getByRole('link', { name: /GitHub search for Flighty/i });
  await expect(github).toHaveAttribute('target', '_blank');
  await expect(github).toHaveAttribute('rel', /noopener/);
  await expect(github).toHaveAttribute('href', /^https:\/\/github\.com\/search\?q=/);
  await expect(github).toContainText('GitHub search');
  await expect(dialog.locator('.detail__github-note')).toContainText('No canonical repository was supplied');
});

test('Escape, close button and backdrop all close and restore focus', async ({ page }) => {
  const trigger = page.locator('#work-title-flighty a');
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  await expect(page.locator('.detail__close')).toBeFocused();
  await expect(page.locator('.detail__close')).toHaveAttribute('aria-label', 'Close Flighty case file');

  await page.keyboard.press('Escape');
  await waitForDetailClosed(page);
  await expect(page).not.toHaveURL(/project=/);
  await expect(trigger).toBeFocused();

  // Close button
  await trigger.click();
  await expect(page.locator('.detail__close')).toBeFocused();
  await page.locator('.detail__close').click();
  await waitForDetailClosed(page);
  await expect(trigger).toBeFocused();

  // Backdrop: the drawer is right-aligned, leaving a clickable veil on the left.
  await trigger.click();
  await expect(page.locator('.detail[data-state="open"]')).toBeVisible();
  await page.waitForTimeout(400);
  await page.mouse.click(80, 420);
  await waitForDetailClosed(page);
  await expect(trigger).toBeFocused();
});

test('focus stays trapped inside the dialog and background content is inert', async ({ page }) => {
  await openProjectFromWork(page, 'attention-atlas');
  const inside = async () =>
    page.evaluate(() => Boolean(document.activeElement?.closest('.detail')));
  for (let i = 0; i < 22; i += 1) {
    await page.keyboard.press('Tab');
    expect(await inside()).toBe(true);
  }
  for (let i = 0; i < 14; i += 1) {
    await page.keyboard.press('Shift+Tab');
    expect(await inside()).toBe(true);
  }
  const backgroundInert = await page.evaluate(() => Boolean(document.querySelector('.page-home')?.hasAttribute('inert')));
  expect(backgroundInert).toBe(true);
  await page.keyboard.press('Escape');
  await waitForDetailClosed(page);
  expect(await page.evaluate(() => Boolean(document.querySelector('.page-home')?.hasAttribute('inert')))).toBe(false);
});

test('deep links open a case file; invalid slugs are ignored; close falls back to a trigger', async ({ page }) => {
  await gotoHome(page, '/?project=attention-atlas');
  await expect(page.getByRole('dialog', { name: 'Attention Atlas' })).toBeVisible();
  await expect(page.locator('.detail__close')).toBeFocused();
  await page.keyboard.press('Escape');
  await waitForDetailClosed(page);
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('[data-project-trigger="attention-atlas"]').first()).toBeFocused();

  await gotoHome(page, '/?project=not-a-project');
  await expect(page.locator('.detail')).toHaveCount(0);
  await expect(page.locator('h1')).toHaveAttribute('aria-label', 'Ideas into systems.');
  await expect(page.locator('.index-card')).toHaveCount(5);
});

test('pager switches files inside the drawer and returns to the opening trigger', async ({ page }) => {
  const trigger = page.locator('#work-title-flighty a');
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  await expect(page.getByRole('dialog', { name: 'Flighty' })).toBeVisible();
  await page.getByRole('button', { name: /Next file/ }).click();
  await expect(page.getByRole('dialog', { name: 'XCPC-VP-Tracker' })).toBeVisible();
  await expect(page).toHaveURL(/project=xcpc-vp-tracker/);
  await expect(page.locator('#detail-title')).toHaveText('XCPC-VP-Tracker');
  await expect(page.locator('.detail').evaluate((node) => node.scrollTop)).resolves.toBe(0);

  await page.getByRole('button', { name: /Previous file/ }).click();
  await expect(page.getByRole('dialog', { name: 'Flighty' })).toBeVisible();
  await expect(page).toHaveURL(/project=flighty/);
  await page.locator('.detail__back').click();
  await waitForDetailClosed(page);
  await expect(trigger).toBeFocused();
});

test('live demo link goes to the working route and the header returns to the case', async ({ page }) => {
  await openProjectFromWork(page, 'ledgerline');
  await page.locator('[data-detail-demo-link]').click();
  await expect(page).toHaveURL(/\/demo\/ledgerline$/);
  await expect(page.locator('h1')).toHaveText('Ledgerline');
  await expect(page.locator('.detail')).toHaveCount(0);
  await expect(page.locator('.demo-data-badge')).toContainText('Sample week · local demo · CNY');

  await page.locator('.demo-crumb__link').click();
  await expect(page).toHaveURL(/\/\?project=ledgerline$/);
  await expect(page.getByRole('dialog', { name: 'Ledgerline' })).toBeVisible();
  await page.locator('.detail__close').click();
  await waitForDetailClosed(page);
  await expect(page).toHaveURL(/\/$/);
});

test('closed dialog cleans up body scroll lock and restores native page scrolling', async ({ page }) => {
  await openProjectFromWork(page, 'typefield');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden');
  await page.keyboard.press('Escape');
  await waitForDetailClosed(page);
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe('hidden');
  await page.mouse.wheel(0, 500);
  await page.waitForTimeout(450);
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
});
