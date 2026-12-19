import { expect, type Page } from '@playwright/test';

export const BASE = 'http://127.0.0.1:4321';

export const GITHUB_STUB_DATA = {
  stargazers_count: 12,
  forks_count: 3,
  language: 'TypeScript',
  pushed_at: '2026-12-18T10:00:00Z',
};

/** Deterministic GitHub API stub. Pass `status: 500` or `abort: true` to test the snapshot fallback. */
export async function stubGitHub(
  page: Page,
  options: { data?: Record<string, unknown>; status?: number; abort?: boolean; delayMs?: number } = {},
): Promise<void> {
  await page.route('https://api.github.com/**', async (route) => {
    if (options.delayMs) await new Promise((resolve) => setTimeout(resolve, options.delayMs));
    if (options.abort) return route.abort();
    await route.fulfill({
      status: options.status ?? 200,
      contentType: 'application/json',
      body: JSON.stringify(options.data ?? GITHUB_STUB_DATA),
    });
  });
}

export async function gotoHome(page: Page, path = '/'): Promise<void> {
  await page.goto(BASE + path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
}

export async function waitForDetailClosed(page: Page): Promise<void> {
  await expect(page.locator('.detail')).toHaveCount(0, { timeout: 5000 });
  await expect(page.locator('.detail-layer')).toHaveCount(0, { timeout: 5000 });
}

export async function openProjectFromWork(page: Page, slug: string): Promise<void> {
  const link = page.locator(`#work-title-${slug} a`);
  await link.scrollIntoViewIfNeeded();
  await link.click();
  await expect(page.locator('.detail')).toBeVisible();
  await expect(page.locator('.detail__close')).toBeFocused();
}

export async function openPaletteFromHeader(page: Page): Promise<void> {
  await page.locator('.site-header .palette-trigger').click();
  await expect(page.locator('.palette')).toBeVisible();
  await expect(page.locator('#palette-input')).toBeFocused();
}

export async function scrollToSection(page: Page, id: string): Promise<void> {
  await page.locator(`#${id}`).scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);
}

export async function activeWorkDoesNotOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => {
    const viewport = document.documentElement.clientWidth;
    return [...document.querySelectorAll('body *')].filter((element) => {
      if (element.closest('.hero__grid-plane, .hero__orbit, .art, .cursor, .palette-layer, .detail-layer')) return false;
      if (element.closest('.index__filters, .palette__filters')) return false;
      const style = getComputedStyle(element);
      if (style.position === 'fixed' || style.display === 'none') return false;
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return false;
      return rect.right > viewport + 2 || rect.left < -2;
    }).map((element) => `${element.tagName}.${element.className}`);
  });
  expect(overflow).toEqual([]);
}
