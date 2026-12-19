import { test, expect } from '@playwright/test';
import { gotoHome } from './helpers';

test.beforeEach(async ({ page }) => {
  await gotoHome(page);
});

test('loads with a complete hero and no blocking loader', async ({ page }) => {
  await expect(page.locator('h1')).toHaveAttribute('aria-label', 'Ideas into systems.');
  await expect(page.locator('#hero-title')).toContainText('IDEAS');
  await expect(page.locator('#hero-title')).toContainText('INTO');
  await expect(page.locator('#hero-title')).toContainText('SYSTEMS');
  await expect(page.getByRole('button', { name: /Explore selected work/i })).toBeInViewport();
  await expect(page.getByRole('button', { name: /Open command menu/i }).first()).toBeInViewport();
  await page.waitForTimeout(1100);
  const lineOpacity = await page.locator('.hero__line-inner').first().evaluate((node) => getComputedStyle(node).opacity);
  expect(Number(lineOpacity)).toBeGreaterThan(0.95);
  const loaderCount = await page.locator('[class*="loader"], [class*="preloader"], [class*="splash"], .loading-screen').count();
  expect(loaderCount).toBe(0);
});

test('pointer movement drives the hero field without random particles', async ({ page }) => {
  await page.mouse.move(220, 420);
  await page.waitForTimeout(550);
  const left = Number(
    await page.evaluate(() => getComputedStyle(document.querySelector('.hero')!).getPropertyValue('--mx')),
  );
  await page.mouse.move(1220, 480);
  await page.waitForTimeout(650);
  const right = Number(
    await page.evaluate(() => getComputedStyle(document.querySelector('.hero')!).getPropertyValue('--mx')),
  );
  expect(right).toBeGreaterThan(left + 0.4);
  expect(right).toBeLessThanOrEqual(1);
  await expect(page.locator('.hero__orbit svg')).toBeVisible();
  // No canvas or particle-layer is used for the hero.
  expect(await page.locator('.hero canvas, .hero .particles, .hero [data-particles]').count()).toBe(0);
});

test('native scroll drives hero exit and scroll progress without locking', async ({ page }) => {
  const before = await page.evaluate(() => ({
    overflow: getComputedStyle(document.documentElement).overflow,
    scrollY: window.scrollY,
  }));
  expect(before.overflow).not.toBe('hidden');
  expect(before.scrollY).toBe(0);

  await page.mouse.move(900, 520);
  await page.mouse.wheel(0, 520);
  await page.waitForTimeout(700);
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(420);

  const state = await page.evaluate(() => {
    const hero = document.querySelector('.hero')!;
    const title = document.querySelector('.hero__title')!;
    const grid = document.querySelector('.hero__grid-plane')!;
    const bar = document.querySelector('.scroll-progress__bar')!;
    return {
      progress: Number((hero as HTMLElement).style.getPropertyValue('--hero-progress')),
      titleTransform: getComputedStyle(title).transform,
      titleOpacity: Number(getComputedStyle(title).opacity),
      gridTransform: getComputedStyle(grid).transform,
      barProgress: Number((bar as HTMLElement).dataset.progress),
    };
  });
  expect(state.progress).toBeGreaterThan(0.25);
  expect(state.titleTransform).not.toBe('none');
  expect(state.titleOpacity).toBeLessThan(0.95);
  expect(state.gridTransform).not.toBe('none');
  expect(state.barProgress).toBeGreaterThan(0.03);
  // Native browser scrolling only: a further wheel scroll moves the page again.
  await page.mouse.wheel(0, 500);
  await page.waitForTimeout(450);
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(850);
});

test('section navigation, current-area indicator and brand return work', async ({ page }) => {
  const indexLink = page.locator('.primary-nav__link', { hasText: 'Index' });
  await indexLink.click();
  await expect(indexLink).toHaveAttribute('aria-current', 'location');
  await expect(page).toHaveURL(/#index$/);
  await expect
    .poll(async () => Number(await page.locator('.scroll-progress__bar').getAttribute('data-progress')))
    .toBeGreaterThan(0.2);

  const notesLink = page.locator('.primary-nav__link', { hasText: 'Notes' });
  await notesLink.click();
  await expect(notesLink).toHaveAttribute('aria-current', 'location');
  await expect(page).toHaveURL(/#notes$/);

  const workLink = page.locator('.primary-nav__link', { hasText: 'Work' });
  await workLink.click();
  await expect(workLink).toHaveAttribute('aria-current', 'location');
  await expect(page).toHaveURL(/#work$/);

  await page.locator('.brand').click();
  await expect(page.locator('.brand')).toHaveAttribute('aria-current', 'location');
  await expect.poll(async () => page.evaluate(() => window.scrollY)).toBeLessThan(8);
});

test('field notes accordion is operable and keeps one note open', async ({ page }) => {
  const first = page.locator('#note-button-interface');
  const second = page.locator('#note-button-data');
  await page.locator('#notes').scrollIntoViewIfNeeded();
  await expect(first).toHaveAttribute('aria-expanded', 'true');
  await expect(second).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#note-panel-interface')).toBeVisible();

  await second.click();
  await expect(second).toHaveAttribute('aria-expanded', 'true');
  await expect(first).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#note-panel-data')).toContainText('A demonstration is a claim about behaviour');
  await expect(page.locator('#note-panel-data')).toHaveAttribute('aria-labelledby', 'note-button-data');
  await expect(page.locator('#note-panel-interface')).toHaveAttribute('aria-hidden', 'true');

  await second.press('Enter');
  await expect(second).toHaveAttribute('aria-expanded', 'false');
});

test('footer back-to-top and palette entry work; links have real destinations', async ({ page }) => {
  await page.locator('#colophon').scrollIntoViewIfNeeded();
  await expect(page.getByRole('link', { name: /GitHub/i }).last()).toHaveAttribute(
    'href',
    'https://github.com/Wat-sons/wat-sons-lab',
  );
  await page.locator('#colophon').getByRole('button', { name: /Back to top/i }).click();
  await expect.poll(async () => page.evaluate(() => window.scrollY)).toBeLessThan(8);

  const hrefs = await page.locator('a').evaluateAll((links) =>
    links.map((link) => ({ href: link.getAttribute('href'), target: link.getAttribute('target'), rel: link.getAttribute('rel') })),
  );
  for (const link of hrefs) {
    expect(link.href).toBeTruthy();
    expect(link.href).not.toBe('#');
    expect(link.href).not.toBe('');
    if (link.target === '_blank') expect(link.rel).toContain('noopener');
  }
});

test('skip link is the first keyboard stop and moves to main content', async ({ page }) => {
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
});
