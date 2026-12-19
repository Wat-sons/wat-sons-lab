import { test, expect } from '@playwright/test';
import { gotoHome, openProjectFromWork, stubGitHub, waitForDetailClosed } from './helpers';

test.beforeEach(async ({ page }) => {
  await stubGitHub(page);
  await gotoHome(page);
});

test('case file shows sourced metadata, cover, background/problem, stack and the real doors', async ({ page }) => {
  await openProjectFromWork(page, 'flightly');
  await expect(page).toHaveURL(/project=flightly/);
  const dialog = page.getByRole('dialog', { name: 'Flightly' });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('#detail-title')).toHaveText('Flightly');
  await expect(dialog).toContainText('A personal flight price atlas.');
  await expect(dialog.locator('.detail__topline .kind-tag')).toHaveText('Project');
  await expect(dialog.locator('.detail__status-pill')).toContainText('Live');
  await expect(dialog).toContainText('The brief');
  await expect(dialog.getByRole('heading', { name: 'Background' })).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'The problem' })).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'The build & the in-page study' })).toBeVisible();
  await expect(dialog).toContainText('Register verified');
  await expect(dialog).toContainText('19 Dec 2026');
  await expect(dialog).toContainText('WAT—SONS / LAB project register');
  await expect(dialog.locator('.detail__stack li')).toHaveCount(8);
  await expect(dialog.locator('.art--flighty')).toBeVisible();
  await expect(dialog.locator('.detail__figcaption')).toContainText('Interpretive cover');
  await expect(dialog.locator('.detail__figcaption')).toContainText('not a screenshot');
  await expect(dialog.locator('.detail__data-label')).toContainText('In-page simulation');
  await expect(dialog.locator('.detail__art .flighty__chart[role="slider"]')).toBeVisible();

  // Demo door: the real deployed project, external and safe.
  const demo = dialog.locator('[data-external-demo]');
  await expect(demo).toHaveAttribute('href', 'https://wat-sons.github.io/flightly/');
  await expect(demo).toHaveAttribute('target', '_blank');
  await expect(demo).toHaveAttribute('rel', /noopener/);
  await expect(demo).toContainText('Open real demo');

  // GitHub source door: the real repository.
  const repo = dialog.locator('[data-source-link]');
  await expect(repo).toHaveAttribute('href', 'https://github.com/Wat-sons/flightly');
  await expect(repo).toHaveAttribute('target', '_blank');
  await expect(repo).toHaveAttribute('rel', /noopener/);
  await expect(repo).toContainText('GitHub repository');

  // In-page study door: the official in-register simulation, clearly secondary.
  const study = dialog.locator('[data-detail-study-link]');
  await expect(study).toHaveAttribute('href', '/demo/flightly');
  await expect(study).toContainText('Try the in-page study');

  // GitHub signals: live API stub, no token in the request.
  await expect(dialog.locator('[data-github-panel]')).toHaveAttribute('data-github-source', 'live');
  await expect(dialog.locator('[data-github-badge]')).toContainText('Live from GitHub');
  await expect(dialog.locator('[data-github-stars]')).toHaveText('12');
  await expect(dialog.locator('[data-github-forks]')).toHaveText('3');
  await expect(dialog.locator('[data-github-language]')).toHaveText('TypeScript');
  await expect(dialog.locator('[data-github-push]')).toHaveText('18 Dec 2026');
  await expect(dialog.locator('.detail__live-note')).toContainText('A shipped project, plus a study.');

  // The drawer carries its own lightweight reading progress.
  await dialog.evaluate((node) => {
    node.scrollTop = 900;
  });
  await expect
    .poll(() =>
      dialog.locator('.detail__reading span').evaluate((node) => Number(getComputedStyle(node).getPropertyValue('--reading'))),
    )
    .toBeGreaterThan(0.25);
});

test('Escape, close button and backdrop all close and restore focus', async ({ page }) => {
  const trigger = page.locator('#work-title-flightly a');
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  await expect(page.locator('.detail__close')).toBeFocused();
  await expect(page.locator('.detail__close')).toHaveAttribute('aria-label', 'Close Flightly case file');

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
  for (let i = 0; i < 26; i += 1) {
    await page.keyboard.press('Tab');
    expect(await inside()).toBe(true);
  }
  for (let i = 0; i < 16; i += 1) {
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

test('legacy Flighty links canonicalise to Flightly without losing filters', async ({ page }) => {
  await gotoHome(page, '/?project=flighty&category=tools');
  await expect(page.getByRole('dialog', { name: 'Flightly' })).toBeVisible();
  await expect(page).toHaveURL(/project=flightly/);
  await expect(page).toHaveURL(/category=tools/);
  await expect(page.locator('.detail__close')).toBeFocused();
  await page.keyboard.press('Escape');
  await waitForDetailClosed(page);

  await page.goto('/demo/flighty', { waitUntil: 'networkidle' });
  await expect(page).toHaveURL(/\/demo\/flightly$/);
  await expect(page.locator('h1')).toHaveText('Flightly');
});

test('browser Back closes and Forward reopens the case file, with focus intact', async ({ page }) => {
  const trigger = page.locator('#work-title-flightly a');
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  await expect(page.getByRole('dialog', { name: 'Flightly' })).toBeVisible();
  await page.waitForTimeout(400);

  await page.goBack();
  await waitForDetailClosed(page);
  await expect(page).toHaveURL(/\/$/);
  await expect(trigger).toBeFocused();

  await page.goForward();
  await expect(page.getByRole('dialog', { name: 'Flightly' })).toBeVisible();
  await expect(page.locator('.detail__close')).toBeFocused();
  await page.keyboard.press('Escape');
  await waitForDetailClosed(page);
});

test('pager switches files inside the drawer and returns to the opening trigger', async ({ page }) => {
  const trigger = page.locator('#work-title-flightly a');
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  await expect(page.getByRole('dialog', { name: 'Flightly' })).toBeVisible();
  await page.getByRole('button', { name: /Next file/ }).click();
  await expect(page.getByRole('dialog', { name: 'XCPC-VP-Tracker' })).toBeVisible();
  await expect(page).toHaveURL(/project=xcpc-vp-tracker/);
  await expect(page.locator('#detail-title')).toHaveText('XCPC-VP-Tracker');
  await expect(page.locator('.detail').evaluate((node) => node.scrollTop)).resolves.toBe(0);
  await expect(page.locator('.detail__topline .kind-tag')).toHaveText('Project');
  // Number and title enter together on a project switch.
  expect(await page.locator('.detail__title').evaluate((node) => getComputedStyle(node).animationName)).toContain(
    'v2-detail-title-in',
  );
  expect(await page.locator('.detail__big-index').evaluate((node) => getComputedStyle(node).animationName)).toContain(
    'v2-detail-title-in',
  );

  await page.getByRole('button', { name: /Previous file/ }).click();
  await expect(page.getByRole('dialog', { name: 'Flightly' })).toBeVisible();
  await expect(page).toHaveURL(/project=flightly/);
  await page.locator('.detail__back').click();
  await waitForDetailClosed(page);
  await expect(trigger).toBeFocused();
});

test('lab experiments use in-page demos and in-register sources, with no invented GitHub repo', async ({ page }) => {
  await openProjectFromWork(page, 'ledgerline');
  const dialog = page.getByRole('dialog', { name: 'Ledgerline' });
  await expect(dialog.locator('.detail__topline .kind-tag')).toHaveText('Lab experiment');
  await expect(dialog.locator('.detail__status-pill')).toContainText('Lab experiment');
  await expect(dialog.getByRole('heading', { name: 'Background' })).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'The problem' })).toBeVisible();

  const demo = dialog.locator('[data-detail-demo-link]');
  await expect(demo).toHaveAttribute('href', '/demo/ledgerline');
  await expect(demo).toContainText('Open in-page study');
  await expect(dialog.locator('[data-external-demo]')).toHaveCount(0);

  const source = dialog.locator('[data-source-link]');
  await expect(source).toHaveAttribute('href', /^https:\/\/github\.com\/Wat-sons\/wat-sons-lab\/blob\/main\//);
  await expect(source).toContainText('View source in this register');
  await expect(dialog.locator('[data-github-panel]')).toHaveCount(0);
  await expect(dialog.locator('.detail__live-note')).toContainText('A lab experiment, kept in this register.');
  await expect(dialog.locator('.detail__github-note')).toContainText('No standalone repository is claimed');

  await demo.click();
  await expect(page).toHaveURL(/\/demo\/ledgerline$/);
  await expect(page.locator('h1')).toHaveText('Ledgerline');
  await expect(page.locator('.detail')).toHaveCount(0);
  await expect(page.locator('.demo-data-badge')).toContainText('Sample week · local demo · CNY');
  await expect(page.locator('.demo-context')).toHaveAttribute('data-kind', 'lab');
  await expect(page.locator('.demo-context')).toContainText('lab experiment inside the register');

  await page.locator('.demo-crumb__link').click();
  await expect(page).toHaveURL(/\/\?project=ledgerline$/);
  await expect(page.getByRole('dialog', { name: 'Ledgerline' })).toBeVisible();
  await page.locator('.detail__close').click();
  await waitForDetailClosed(page);
  await expect(page).toHaveURL(/\/$/);
});

test('in-page study links from the two real projects open the simulated studies', async ({ page }) => {
  for (const slug of ['flightly', 'xcpc-vp-tracker'] as const) {
    await openProjectFromWork(page, slug);
    const dialog = page.getByRole('dialog');
    const study = dialog.locator('[data-detail-study-link]');
    await expect(study).toHaveAttribute('href', `/demo/${slug}`);
    await study.click();
    await expect(page).toHaveURL(new RegExp(`/demo/${slug}$`));
    await expect(page.locator('.demo-context')).toHaveAttribute('data-kind', 'project');
    await expect(page.locator('.demo-context')).toContainText('compact, simulated study');
    await expect(page.locator('.demo-context')).toContainText('Open the real demo');
    await page.goto('/', { waitUntil: 'networkidle' });
  }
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
