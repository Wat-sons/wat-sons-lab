import { expect, test } from '@playwright/test';
import { gotoHome } from './helpers';

test('theme toggle switches paper and ink, persists the choice and survives reload', async ({ page }) => {
  await gotoHome(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(lightBg).toBe('rgb(238, 235, 227)');

  const toggle = page.locator('.site-header .theme-toggle');
  await expect(toggle).toHaveAttribute('aria-label', /Light theme active/);
  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(toggle).toHaveAttribute('aria-label', /Dark theme active — switch to light/);
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(17, 20, 17)');
  expect(await page.evaluate(() => localStorage.getItem('wat-theme'))).toBe('dark');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#111411');

  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('.site-header .theme-toggle')).toHaveAttribute('aria-label', /Dark theme active/);

  await page.locator('.site-header .theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await page.evaluate(() => localStorage.getItem('wat-theme'))).toBe('light');
});

test('first visit follows system colour preference', async ({ browser }) => {
  const darkContext = await browser.newContext({ colorScheme: 'dark', viewport: { width: 1280, height: 900 } });
  const darkPage = await darkContext.newPage();
  await darkPage.goto('/');
  await darkPage.evaluate(() => document.fonts.ready);
  await expect(darkPage.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await darkPage.evaluate(() => localStorage.getItem('wat-theme'))).toBeNull();
  await expect.poll(() => darkPage.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(17, 20, 17)');

  // A saved preference wins over the system value.
  await darkPage.locator('.site-header .theme-toggle').click();
  await darkPage.reload();
  await expect(darkPage.locator('html')).toHaveAttribute('data-theme', 'light');
  await darkContext.close();

  const lightContext = await browser.newContext({ colorScheme: 'light' });
  const lightPage = await lightContext.newPage();
  await lightPage.goto('/');
  await expect(lightPage.locator('html')).toHaveAttribute('data-theme', 'light');
  await lightContext.close();
});
