import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { stubGitHub } from './helpers';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

async function analyze(page: Page) {
  return new AxeBuilder({ page }).withTags(TAGS).analyze();
}

test('home, palette, detail, dark mode and mobile pass axe with no violations', async ({ page }) => {
  test.setTimeout(60_000);
  await stubGitHub(page);
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  expect((await analyze(page)).violations).toEqual([]);

  await page.locator('.site-header .theme-toggle').click();
  await page.waitForTimeout(400);
  expect((await analyze(page)).violations).toEqual([]);
  await page.locator('.site-header .theme-toggle').click();
  await page.waitForTimeout(350);

  await page.keyboard.press('Control+K');
  await expect(page.locator('.palette')).toBeVisible();
  await page.waitForTimeout(350);
  expect((await analyze(page)).violations).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(page.locator('.palette')).toHaveCount(0);

  await page.locator('#work-title-flightly a').scrollIntoViewIfNeeded();
  await page.locator('#work-title-flightly a').click();
  await expect(page.locator('.detail')).toBeVisible();
  await page.waitForTimeout(700);
  expect((await analyze(page)).violations).toEqual([]);
});

test('all five demos and the 404 page pass axe', async ({ page }) => {
  test.setTimeout(90_000);
  for (const path of ['/demo/flightly', '/demo/xcpc-vp-tracker', '/demo/attention-atlas', '/demo/ledgerline', '/demo/typefield', '/demo/nope']) {
    await page.goto(path, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    const result = await analyze(page);
    expect(result.violations, `${path}: ${result.violations.map((item) => item.id).join(', ')}`).toEqual([]);
  }
});

test.describe('mobile accessibility', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('home and demo pass axe on mobile, in light and dark', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    expect((await analyze(page)).violations).toEqual([]);
    await page.locator('.site-header .theme-toggle').tap();
    await page.waitForTimeout(400);
    expect((await analyze(page)).violations).toEqual([]);
    await page.goto('/demo/xcpc-vp-tracker', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    expect((await analyze(page)).violations).toEqual([]);
  });
});
