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
  await expect(dialog).toContainText('A personal flight-price atlas.');
  await expect(dialog.locator('.detail__topline .kind-tag')).toHaveText('Product');
  await expect(dialog.locator('.detail__verified')).toHaveText('Verification · Verified');
  await expect(dialog.locator('.detail__name-zh')).toHaveText('Flightly 航线图集');
  await expect(dialog.locator('.detail__status-pill')).toContainText('Live');
  await expect(dialog).toContainText('The brief');
  await expect(dialog.getByRole('heading', { name: 'Background' })).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'The problem' })).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'What it does' })).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'The build & the preview' })).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'How it is verified' })).toBeVisible();
  const meta = dialog.locator('.detail__meta');
  await expect(meta).toContainText('Last activity');
  await expect(meta).toContainText('2026-12-20 · code 2026-12-18');
  await expect(meta).toContainText('Data snapshot');
  await expect(meta).toContainText('2026-12-20 05:01:52 UTC');
  await expect(meta).toContainText('Verified · Checked 2026-12-20');
  await expect(meta).toContainText('Register verified');
  await expect(meta).toContainText('20 Dec 2026');
  await expect(meta).toContainText('WAT—SONS / LAB project register · verified 20 Dec 2026');
  const verification = dialog.locator('[data-detail-verification]');
  await expect(verification.locator('.detail__fact-value')).toHaveText([
    '5',
    '132',
    '20 Dec 2026 05:01 UTC',
  ]);
  await expect(verification.locator('.detail__fact-label')).toHaveText([
    'Monitored routes',
    'Stored observations',
    'Last successful collection',
  ]);
  await expect(verification.locator('.detail__verification-notes')).toContainText(
    'Verified: live app, 5 configured routes, 132 stored observations at the 20 Dec snapshot',
  );
  await expect(verification.locator('.detail__verification-notes')).toContainText(
    'Gaps: collection attempts are unreliable',
  );
  await expect(dialog.locator('.detail__stack li')).toHaveCount(8);
  await expect(dialog.locator('.art--flighty')).toBeVisible();
  await expect(dialog.locator('.detail__figcaption')).toContainText('Interpretive cover');
  await expect(dialog.locator('.detail__figcaption')).toContainText('not a screenshot');
  await expect(dialog.locator('.detail__data-label')).toContainText(
    'Interpretive simulation (3 generated routes and fares)',
  );
  await expect(dialog.locator('.detail__data-label')).toContainText('not Flightly’s recorded observations');
  await expect(dialog.locator('.detail__art .flighty__chart[role="slider"]')).toBeVisible();

  // Demo door: the real deployed project, external and safe.
  const demo = dialog.locator('[data-external-demo]');
  await expect(demo).toHaveAttribute('href', 'https://wat-sons.github.io/flightly/');
  await expect(demo).toHaveAttribute('target', '_blank');
  await expect(demo).toHaveAttribute('rel', /noopener/);
  await expect(demo).toHaveAttribute('rel', /noreferrer/);
  await expect(demo).toContainText('Open real demo');

  // GitHub source door: the real repository.
  const repo = dialog.locator('[data-source-link]');
  await expect(repo).toHaveAttribute('href', 'https://github.com/Wat-sons/flightly');
  await expect(repo).toHaveAttribute('target', '_blank');
  await expect(repo).toHaveAttribute('rel', /noopener/);
  await expect(repo).toHaveAttribute('rel', /noreferrer/);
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
  await expect(dialog.locator('.detail__live-note')).toContainText(
    'A shipped project, plus an interpretive preview.',
  );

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
  await expect(page.locator('.index-card')).toHaveCount(8);
});

test('legacy Flighty links canonicalise to Flightly without losing filters', async ({ page }) => {
  await gotoHome(page, '/?project=flighty&category=monitoring');
  await expect(page.getByRole('dialog', { name: 'Flightly' })).toBeVisible();
  await expect(page).toHaveURL(/project=flightly/);
  await expect(page).toHaveURL(/category=monitoring/);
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
  await expect(page.getByRole('dialog', { name: 'Study Archive' })).toBeVisible();
  await expect(page).toHaveURL(/project=study-archive/);
  await expect(page.locator('#detail-title')).toHaveText('Study Archive');
  await expect(page.locator('.detail').evaluate((node) => node.scrollTop)).resolves.toBe(0);
  await expect(page.locator('.detail__topline .kind-tag')).toHaveText('Product');
  // Number and title enter together on a project switch.
  expect(await page.locator('.detail__title').evaluate((node) => getComputedStyle(node).animationName)).toContain(
    'v2-detail-title-in',
  );
  expect(await page.locator('.detail__big-index').evaluate((node) => getComputedStyle(node).animationName)).toContain(
    'v2-detail-title-in',
  );

  await page.getByRole('button', { name: /Next file/ }).click();
  await expect(page.getByRole('dialog', { name: 'XCPC-VP-Tracker' })).toBeVisible();
  await expect(page).toHaveURL(/project=xcpc-vp-tracker/);
  await expect(page.locator('#detail-title')).toHaveText('XCPC-VP-Tracker');
  await expect(page.locator('.detail__topline .kind-tag')).toHaveText('Tool');

  await page.getByRole('button', { name: /Previous file/ }).click();
  await expect(page.getByRole('dialog', { name: 'Study Archive' })).toBeVisible();
  await expect(page).toHaveURL(/project=study-archive/);

  await page.getByRole('button', { name: /Previous file/ }).click();
  await expect(page.getByRole('dialog', { name: 'Flightly' })).toBeVisible();
  await expect(page).toHaveURL(/project=flightly/);
  await page.locator('.detail__back').click();
  await waitForDetailClosed(page);
  await expect(trigger).toBeFocused();
});

test('pager follows the eight-file register in order and wraps from the archive to Flightly', async ({ page }) => {
  const order = [
    { slug: 'flightly', name: 'Flightly', type: 'product' },
    { slug: 'study-archive', name: 'Study Archive', type: 'product' },
    { slug: 'xcpc-vp-tracker', name: 'XCPC-VP-Tracker', type: 'tool' },
    { slug: 'food-price-radar', name: 'Food Price Radar', type: 'tool' },
    { slug: 'attention-atlas', name: 'Attention Atlas', type: 'experiment' },
    { slug: 'ledgerline', name: 'Ledgerline', type: 'experiment' },
    { slug: 'typefield', name: 'Typefield', type: 'experiment' },
    { slug: 'data-driven-homepage', name: 'Data-Driven Homepage', type: 'archive' },
  ];
  await gotoHome(page, '/?project=flightly');
  const detail = page.locator('.detail');
  await expect(detail).toHaveAttribute('data-project', 'flightly');
  await expect(page.getByRole('button', { name: /Previous file/ })).toContainText('Data-Driven Homepage');
  await expect(page.getByRole('button', { name: /Next file/ })).toContainText('Study Archive');

  // Walk the full register through Next and come back around to Flightly.
  for (const step of [...order.slice(1), order[0]]) {
    await page.getByRole('button', { name: /Next file/ }).click();
    await expect(detail).toHaveAttribute('data-project', step.slug);
    await expect(detail).toHaveAttribute('data-type', step.type);
    await expect(page.locator('#detail-title')).toHaveText(step.name);
    await expect(page).toHaveURL(new RegExp(`project=${step.slug}`));
  }

  // Flightly's previous file is the archive; the archive's previous file is Typefield.
  await page.getByRole('button', { name: /Previous file/ }).click();
  await expect(detail).toHaveAttribute('data-project', 'data-driven-homepage');
  await expect(detail).toHaveAttribute('data-type', 'archive');
  await expect(page.locator('#detail-title')).toHaveText('Data-Driven Homepage');
  await expect(page.getByRole('button', { name: /Previous file/ })).toContainText('Typefield');
  await expect(page.getByRole('button', { name: /Next file/ })).toContainText('Flightly');
  await page.getByRole('button', { name: /Next file/ }).click();
  await expect(detail).toHaveAttribute('data-project', 'flightly');
  await expect(page).toHaveURL(/project=flightly/);
});

test('Study Archive, Food Price Radar and the archive entry keep their real doors and labelled limits', async ({
  page,
}) => {
  const cases = [
    {
      slug: 'study-archive',
      name: 'Study Archive',
      type: 'product',
      kind: 'Product',
      demo: 'https://wat-sons.github.io/quiz/',
      demoLabel: 'Open real demo',
      source: 'https://github.com/Wat-sons/Wat-sons.github.io/tree/main/quiz',
      sourceLabel: 'Source in parent repository',
      sourceHint: 'quiz/ (subdirectory, not a standalone repo)',
      verified: 'Verification · Verified',
    },
    {
      slug: 'food-price-radar',
      name: 'Food Price Radar',
      type: 'tool',
      kind: 'Tool',
      demo: 'https://wat-sons.github.io/deal-radar/',
      demoLabel: 'Open real demo',
      source: 'https://github.com/Wat-sons/deal-radar',
      sourceLabel: 'GitHub repository',
      sourceHint: 'Wat-sons/deal-radar',
      verified: 'Verification · Verified',
    },
    {
      slug: 'data-driven-homepage',
      name: 'Data-Driven Homepage',
      type: 'archive',
      kind: 'Archive',
      demo: 'https://wat-sons.github.io/',
      demoLabel: 'Open previous home',
      source: 'https://github.com/Wat-sons/Wat-sons.github.io',
      sourceLabel: 'GitHub repository',
      sourceHint: 'Wat-sons/Wat-sons.github.io',
      verified: 'Verification · Partial',
    },
  ] as const;

  for (const entry of cases) {
    await gotoHome(page, `/?project=${entry.slug}`);
    const dialog = page.getByRole('dialog', { name: entry.name });
    await expect(dialog).toBeVisible();
    const detail = page.locator('.detail');
    await expect(detail).toHaveAttribute('data-type', entry.type);
    await expect(detail.locator('.detail__topline .kind-tag')).toHaveText(entry.kind);
    await expect(detail.locator('.detail__verified')).toHaveText(entry.verified);

    // Real deployed build: external, new tab, noopener + noreferrer.
    const demo = detail.locator('[data-external-demo]');
    await expect(demo).toHaveAttribute('href', entry.demo);
    await expect(demo).toHaveAttribute('target', '_blank');
    await expect(demo).toHaveAttribute('rel', /noopener/);
    await expect(demo).toHaveAttribute('rel', /noreferrer/);
    await expect(demo).toContainText(entry.demoLabel);
    await expect(detail.locator('[data-detail-demo-link]')).toHaveCount(1);

    // Real source door, with the hint naming the actual repository / subdirectory.
    const source = detail.locator('[data-source-link]');
    await expect(source).toHaveAttribute('href', entry.source);
    await expect(source).toHaveAttribute('target', '_blank');
    await expect(source).toHaveAttribute('rel', /noopener/);
    await expect(source).toHaveAttribute('rel', /noreferrer/);
    await expect(source).toContainText(entry.sourceLabel);
    const sourceHint = detail.locator('.detail__door', { has: page.locator('[data-source-link]') });
    await expect(sourceHint.locator('.detail__link-hint')).toContainText(entry.sourceHint);

    // None of these three claims an in-page study.
    await expect(detail.locator('[data-detail-study-link]')).toHaveCount(0);
    await expect(detail.locator('[data-github-panel]')).toHaveCount(1);
  }

  // Food Price Radar labels its plate as DEMO DATA and keeps the real snapshot facts separate.
  await gotoHome(page, '/?project=food-price-radar');
  const food = page.getByRole('dialog', { name: 'Food Price Radar' });
  await expect(food.locator('.detail__data-label')).toContainText('DEMO DATA only');
  await expect(food.locator('[data-detail-verification] .detail__fact-value')).toHaveText([
    '3',
    '866',
    '1,097',
    '335 / 275 / 256',
  ]);
  await expect(food.locator('[data-detail-verification] .detail__fact-label')).toHaveText([
    'Hit this round',
    'Shortlisted deals',
    'Items in library',
    'Brand mix (M / T / K)',
  ]);
  await expect(food.locator('.detail__verification-notes')).toContainText(
    'Verified: live static report, real SMZDM group-buy data',
  );

  // The archive points at the previous home and keeps its provenance note.
  await gotoHome(page, '/?project=data-driven-homepage');
  const archive = page.getByRole('dialog', { name: 'Data-Driven Homepage' });
  await expect(archive.locator('.detail__live-note')).toContainText('An archive entry, kept for provenance.');
  await expect(archive.locator('.detail__link-hint').first()).toContainText('wat-sons.github.io/');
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
  const context = page.locator('.demo-context');
  await expect(context).toHaveAttribute('data-type', 'experiment');
  await expect(context.locator('.kind-tag')).toHaveText('Lab experiment');
  await expect(context).toContainText('lab experiment inside the register');
  // A lab demo is in-page only: no external "real demo" door, just the in-register source backlink.
  await expect(page.locator('[data-real-demo-link]')).toHaveCount(0);
  await expect(context).not.toContainText('Open the real demo');
  const demoSource = context.locator('[data-source-link]');
  await expect(demoSource).toHaveAttribute('href', /^https:\/\/github\.com\/Wat-sons\/wat-sons-lab\/blob\/main\//);
  await expect(demoSource).toHaveAttribute('target', '_blank');
  await expect(demoSource).toHaveAttribute('rel', /noopener/);
  await expect(demoSource).toContainText('View source in this register');
  await expect(page.locator('.demo-footer a[href^="/demo/"]')).toHaveCount(0);
  await expect(page.locator('.demo-footer')).not.toContainText('Open the real demo');

  await page.locator('.demo-crumb__link').click();
  await expect(page).toHaveURL(/\/\?project=ledgerline$/);
  await expect(page.getByRole('dialog', { name: 'Ledgerline' })).toBeVisible();
  await page.locator('.detail__close').click();
  await waitForDetailClosed(page);
  await expect(page).toHaveURL(/\/$/);
});

test('in-page study links from the two real projects open the simulated studies', async ({ page }) => {
  const studies = [
    { slug: 'flightly', type: 'product', demoUrl: 'https://wat-sons.github.io/flightly/' },
    { slug: 'xcpc-vp-tracker', type: 'tool', demoUrl: 'https://wat-sons.github.io/XCPC-VP-Tracker/' },
  ] as const;
  for (const { slug, type, demoUrl } of studies) {
    await openProjectFromWork(page, slug);
    const dialog = page.getByRole('dialog');
    const study = dialog.locator('[data-detail-study-link]');
    await expect(study).toHaveAttribute('href', `/demo/${slug}`);
    await study.click();
    await expect(page).toHaveURL(new RegExp(`/demo/${slug}$`));
    const context = page.locator('.demo-context');
    await expect(context).toHaveAttribute('data-type', type);
    await expect(context).toContainText('compact, simulated study');
    // The shipped project keeps a real external demo door beside its source link.
    const realDemo = context.locator('[data-real-demo-link]');
    await expect(realDemo).toHaveCount(1);
    await expect(realDemo).toHaveAttribute('href', demoUrl);
    await expect(realDemo).toHaveAttribute('target', '_blank');
    await expect(realDemo).toHaveAttribute('rel', /noopener/);
    await expect(realDemo).toContainText('Open the real demo');
    const source = context.locator('[data-source-link]');
    await expect(source).toHaveAttribute('target', '_blank');
    await expect(source).toContainText('GitHub repository');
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
