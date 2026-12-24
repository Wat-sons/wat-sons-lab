import { test, expect, type Locator } from '@playwright/test';
import { gotoHome, openProjectFromWork, stubGitHub, waitForDetailClosed } from './helpers';

/** A real capture must be a loaded image, not just an <img> with the right src. */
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
  await stubGitHub(page);
  await gotoHome(page);
});

test('case file shows sourced metadata, cover, background/problem, stack and the real doors', async ({ page }) => {
  // Cover -> gallery -> verification -> GitHub -> reading progress is a long single journey; give it headroom.
  test.setTimeout(60_000);
  await openProjectFromWork(page, 'flightly');
  await expect(page).toHaveURL(/project=flightly/);
  const dialog = page.getByRole('dialog', { name: 'Flightly' });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('#detail-title')).toHaveText('Flightly');
  await expect(dialog).toContainText(
    'Aerial Journal — a personal flight-fare notebook with an original sky navigator.',
  );
  await expect(dialog.locator('.detail__topline .kind-tag')).toHaveText('Product');
  await expect(dialog.locator('.detail__verified')).toHaveText('Verification · Verified');
  await expect(dialog.locator('.detail__name-zh')).toHaveText('Flightly 空中旅行手札');
  await expect(dialog.locator('.detail__status-pill')).toContainText('Live');
  await expect(dialog).toContainText('The brief');
  await expect(dialog.getByRole('heading', { name: 'Background' })).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'The problem' })).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'What it does' })).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'The build & the preview' })).toBeVisible();
  await expect(dialog.getByRole('heading', { name: 'How it is verified' })).toBeVisible();
  const meta = dialog.locator('.detail__meta');
  await expect(meta).toContainText('Last activity');
  await expect(meta).toContainText('2026-12-24');
  await expect(meta).toContainText('Data snapshot');
    await expect(meta).toContainText('2026-12-24 11:31:00 UTC');
  await expect(meta).toContainText('Verified · Checked 2026-12-24');
  await expect(meta).toContainText('Register verified');
  await expect(meta).toContainText('24 Dec 2026');
  await expect(meta).toContainText('WAT—SONS / LAB project register · verified 24 Dec 2026');
  const verification = dialog.locator('[data-detail-verification]');
  await expect(verification.locator('.detail__fact-value')).toHaveText([
    '5',
      '364',
    '228',
  ]);
  await expect(verification.locator('.detail__fact-label')).toHaveText([
    'Monitored routes',
    'Recorded observations',
    'TYN → FOC observations',
  ]);
  await expect(verification.locator('.detail__verification-notes')).toContainText(
      'Verified: live app, 5 configured routes, 364 recorded route observations at the 24 Dec 19:31 snapshot (228 on TYN → FOC)',
  );
  await expect(verification.locator('.detail__verification-notes')).toContainText(
    'Gaps: collection attempts remain uneven (134 successful runs in the last 200)',
  );
  await expect(dialog.locator('.detail__stack li')).toHaveCount(8);

  // The formal cover is a real-capture gallery, not a generated flighty plate.
  const figure = dialog.locator('figure[data-detail-figure="real-capture"]');
  await expect(figure).toBeVisible();
  await expect(dialog.locator('.detail__art')).toHaveCount(0);
  await expect(dialog.locator('.art--flighty, .art--study, .art--xcpc, .art--food')).toHaveCount(0);
  await expect(dialog.locator('.detail__figcaption')).toHaveCount(0);
  await expect(dialog.locator('.detail__art .flighty__chart[role="slider"]')).toHaveCount(0);
  const gallery = figure.locator('[data-project-gallery]');
  await expect(gallery).toBeVisible();
  await expect(gallery).toHaveAttribute('data-gallery-state', 'ready');
  await expect(gallery.locator('.detail-gallery__count')).toHaveText('CAPTURE 01 / 04');
  const stage = gallery.locator('[data-gallery-open]');
  await expect(stage).toHaveAttribute('data-gallery-active', 'desktop');
  await expect(stage).toHaveAttribute('aria-label', 'Click to enlarge — Overview, CAPTURE 01 / 04');
  const stageImage = stage.locator('img');
  await expect(stageImage).toHaveAttribute('src', '/previews/flighty/desktop.webp');
  await expect(stageImage).toHaveAttribute('alt', /Screenshot of FLIGHTLY — AERIAL JOURNAL overview/);
  await expectLoadedImage(stageImage);
  await expect(gallery.locator('[data-gallery-thumb]')).toHaveCount(4);
  for (const capture of ['desktop', 'routes', 'analytics', 'mobile']) {
    await expect(gallery.locator(`[data-gallery-thumb="${capture}"]`)).toHaveAttribute(
      'aria-pressed',
      capture === 'desktop' ? 'true' : 'false',
    );
  }
  // Desktop captures plus the real 390×844 mobile capture are all in the gallery.
  await expect(gallery.locator('[data-gallery-thumb="routes"] img')).toHaveAttribute(
    'src',
    '/previews/flighty/routes.webp',
  );
  await expect(gallery.locator('[data-gallery-thumb="analytics"] img')).toHaveAttribute(
    'src',
    '/previews/flighty/analytics.webp',
  );
  await expect(gallery.locator('[data-gallery-thumb="mobile"] img')).toHaveAttribute(
    'src',
    '/previews/flighty/mobile.webp',
  );
  await expect(gallery.locator('.detail-gallery__fineprint')).toContainText('Viewport: 1440×1000');
  await expect(gallery.locator('.detail-gallery__fineprint')).toContainText(
    'Source page: https://wat-sons.github.io/flightly/#/overview',
  );
  await expect(gallery.locator('.detail-gallery__hint')).toContainText(
    'Captured with Playwright from the live site.',
  );
  await expect(gallery.locator('[data-gallery-source]')).toHaveAttribute(
    'href',
    'https://wat-sons.github.io/flightly/#/overview',
  );

  // The data label is now a capture note, not an "interpretive simulation" claim.
  await expect(dialog.locator('.detail__data-label')).toContainText('Capture / data note');
  await expect(dialog.locator('.detail__data-label')).toContainText(
    'Fresh real captures of the live FLIGHTLY — AERIAL JOURNAL Vol. 02.1 (young AERO by the airport window, one master for all five states, a real route strip, Route Studio, Price Analysis), captured 24 Dec 2026.',
  );
  await expect(dialog.locator('.detail__data-label')).toContainText(
    'Screenshots are static; the live app opens externally.',
  );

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

  // Shipped case files no longer route to the old in-page simulations: the gallery is the preview.
  await expect(dialog.locator('[data-detail-study-link]')).toHaveCount(0);
  await expect(dialog.locator('.detail__in-page')).toHaveCount(0);
  await expect(dialog.locator('.detail__links')).not.toContainText('Try the in-page study');

  // GitHub signals: live API stub, no token in the request.
  await expect(dialog.locator('[data-github-panel]')).toHaveAttribute('data-github-source', 'live');
  await expect(dialog.locator('[data-github-badge]')).toContainText('Live from GitHub');
  await expect(dialog.locator('[data-github-stars]')).toHaveText('12');
  await expect(dialog.locator('[data-github-forks]')).toHaveText('3');
  await expect(dialog.locator('[data-github-language]')).toHaveText('TypeScript');
  await expect(dialog.locator('[data-github-push]')).toHaveText('18 Dec 2026');
  await expect(dialog.locator('.detail__live-note')).toContainText(
    'A shipped project, shown through real captures.',
  );
  await expect(dialog.locator('.detail__live-note')).toContainText(
    'Screenshots are captured from the deployed project and filed with their source URL and capture date.',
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

test('the real capture gallery opens a full lightbox: thumbnails, arrows, ESC, focus and backdrop', async ({ page }) => {
  // Lightbox + keyboard + backdrop + focus-return is a long interaction chain; give it headroom.
  test.setTimeout(60_000);
  await openProjectFromWork(page, 'flightly');
  // While the lightbox is open there are two dialogs (the detail goes inert), so anchor on .detail here.
  const dialog = page.locator('.detail');
  const gallery = dialog.locator('[data-project-gallery]');
  const stage = gallery.locator('[data-gallery-open]');
  const lightbox = page.locator('[data-preview-lightbox]');
  const counter = page.locator('.preview-lightbox__counter');
  await expect(gallery).toBeVisible();
  await expect(stage.locator('img')).toHaveAttribute('src', '/previews/flighty/desktop.webp');
  await expectLoadedImage(stage.locator('img'));

  // Thumbnails switch the stage between the real captures without opening the viewer.
  await gallery.locator('[data-gallery-thumb="routes"]').click();
  await expect(stage).toHaveAttribute('data-gallery-active', 'routes');
  await expect(stage.locator('img')).toHaveAttribute('src', '/previews/flighty/routes.webp');
  await expectLoadedImage(stage.locator('img'));
  await expect(gallery.locator('.detail-gallery__count')).toHaveText('CAPTURE 02 / 04');
  await expect(gallery.locator('.detail-gallery__caption')).toContainText('Route studio');
  await expect(gallery.locator('[data-gallery-thumb="routes"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(gallery.locator('[data-gallery-thumb="desktop"]')).toHaveAttribute('aria-pressed', 'false');
  await expect(lightbox).toHaveCount(0);

  // Clicking the stage opens the lightbox at the same capture; the detail underneath goes inert.
  await stage.click();
  await expect(lightbox).toBeVisible();
  await expect(lightbox).toHaveAttribute('role', 'dialog');
  await expect(lightbox).toHaveAttribute('aria-modal', 'true');
  await expect(lightbox).toHaveAttribute('aria-label', 'Flightly — real project screenshots');
  await expect(counter).toHaveText('CAPTURE 02 / 04 · Route studio');
  await expect(lightbox.locator('[data-lightbox-image]')).toHaveAttribute('src', '/previews/flighty/routes.webp');
  await expectLoadedImage(lightbox.locator('[data-lightbox-image]'));
  await expect(lightbox.locator('[data-lightbox-thumb]')).toHaveCount(4);
  await expect(lightbox.locator('[data-lightbox-thumb="routes"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(dialog).toHaveAttribute('inert', '');
  await expect(lightbox.locator('[data-lightbox-close]')).toBeFocused();
  await expect(lightbox.locator('[data-lightbox-close]')).toHaveAttribute('aria-label', 'Close screenshot viewer');
  await expect(lightbox.locator('[data-lightbox-prev]')).toHaveAttribute('aria-label', 'Previous screenshot');
  await expect(lightbox.locator('[data-lightbox-next]')).toHaveAttribute('aria-label', 'Next screenshot');
  await expect(lightbox.locator('.preview-lightbox__caption')).toContainText(
    'Route studio — the five-route journal with city stamps, young AERO searching and the real monitoring list.',
  );
  await expect(lightbox.locator('.preview-lightbox__caption')).toContainText('24.12.2026 · 1440×1000');

  // Keyboard arrows move through the real captures; focus stays inside the viewer.
  await page.keyboard.press('ArrowRight');
  await expect(counter).toHaveText('CAPTURE 03 / 04 · Price analysis');
  await expect(lightbox.locator('[data-lightbox-image]')).toHaveAttribute('src', '/previews/flighty/analytics.webp');
  await expect(lightbox.locator('[data-lightbox-thumb="analytics"]')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('ArrowLeft');
  await expect(counter).toHaveText('CAPTURE 02 / 04 · Route studio');
  await page.keyboard.press('End');
  await expect(counter).toHaveText('CAPTURE 04 / 04 · Mobile');
  await expect(lightbox.locator('[data-lightbox-image]')).toHaveAttribute('src', '/previews/flighty/mobile.webp');
  await expectLoadedImage(lightbox.locator('[data-lightbox-image]'));
  const mobileDimensions = await lightbox.locator('[data-lightbox-image]').evaluate((node) => {
    const img = node as HTMLImageElement;
    return { width: img.naturalWidth, height: img.naturalHeight };
  });
  expect(mobileDimensions).toEqual({ width: 390, height: 844 });
  await page.keyboard.press('Home');
  await expect(counter).toHaveText('CAPTURE 01 / 04 · Overview');
  await expect(lightbox.locator('[data-lightbox-image]')).toHaveAttribute('src', '/previews/flighty/desktop.webp');

  // Buttons and lightbox thumbnails work like the keyboard, including wrapping at the ends.
  await lightbox.locator('[data-lightbox-prev]').click();
  await expect(counter).toHaveText('CAPTURE 04 / 04 · Mobile');
  await lightbox.locator('[data-lightbox-next]').click();
  await expect(counter).toHaveText('CAPTURE 01 / 04 · Overview');
  await lightbox.locator('[data-lightbox-thumb="analytics"]').click();
  await expect(counter).toHaveText('CAPTURE 03 / 04 · Price analysis');
  await expectLoadedImage(lightbox.locator('[data-lightbox-image]'));

  for (let i = 0; i < 12; i += 1) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => Boolean(document.activeElement?.closest('[data-preview-lightbox]')))).toBe(true);
  }

  // ESC closes only the lightbox first: the detail stays open, un-inert, and focus returns to the stage.
  await page.keyboard.press('Escape');
  await expect(lightbox).toHaveCount(0);
  await expect(dialog).toBeVisible();
  await expect(dialog).not.toHaveAttribute('inert', '');
  await expect(page).toHaveURL(/project=flightly/);
  await expect(stage).toBeFocused();
  await expect(stage).toHaveAttribute('data-gallery-active', 'routes');
  await expect(gallery.locator('.detail-gallery__count')).toHaveText('CAPTURE 02 / 04');

  // Reopen and close with the close button; focus once again lands on the stage.
  await page.keyboard.press('Enter');
  await expect(lightbox).toBeVisible();
  await expect(lightbox.locator('[data-lightbox-close]')).toBeFocused();
  await lightbox.locator('[data-lightbox-close]').click();
  await expect(lightbox).toHaveCount(0);
  await expect(dialog).toBeVisible();
  await expect(stage).toBeFocused();

  // Reopen and close on the backdrop (the dark veil around the panel); the detail remains open.
  await page.keyboard.press('Enter');
  await expect(lightbox).toBeVisible();
  await page.waitForTimeout(250);
  const box = await lightbox.boundingBox();
  if (!box) throw new Error('Lightbox missing');
  await page.mouse.click(box.x + 6, box.y + 6);
  await expect(lightbox).toHaveCount(0);
  await expect(dialog).toBeVisible();
  await expect(dialog).not.toHaveAttribute('inert', '');
  await expect(stage).toBeFocused();

  // With the lightbox gone, ESC closes the case file itself.
  await page.keyboard.press('Escape');
  await waitForDetailClosed(page);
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
  test.setTimeout(60_000);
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

    if (entry.type === 'archive') {
      // The archive keeps its interpretive plate; it is not a shipped project, so it has no capture gallery.
      await expect(detail.locator('[data-detail-figure="real-capture"]')).toHaveCount(0);
      await expect(detail.locator('[data-project-gallery]')).toHaveCount(0);
      await expect(detail.locator('.detail__art .art--archive')).toBeVisible();
    } else {
      // Study Archive and Food Price Radar ship a real-capture gallery with a real mobile capture.
      const figure = detail.locator('figure[data-detail-figure="real-capture"]');
      await expect(figure).toBeVisible();
      await expect(detail.locator('.detail__art')).toHaveCount(0);
      await expect(detail.locator('[data-project-gallery]')).toBeVisible();
      const stageImage = detail.locator('[data-gallery-open] img');
      await expect(stageImage).toHaveAttribute('src', /\/desktop\.webp$/);
      await expectLoadedImage(stageImage);
      await expect(detail.locator('[data-gallery-thumb="mobile"] img')).toHaveAttribute('src', /\/mobile\.webp$/);
      if (entry.slug === 'study-archive') {
        await expect(detail.locator('.detail-gallery__count')).toHaveText('CAPTURE 01 / 05');
        await expect(detail.locator('[data-gallery-thumb]')).toHaveCount(5);
        await expect(detail.locator('[data-gallery-thumb="mobile"] img')).toHaveAttribute(
          'src',
          '/previews/study-archive/mobile.webp',
        );
        await expect(detail.locator('.detail__data-label')).toContainText(
          'Real captures of the live Study Archive (bank index, practice after answering, exam mode, wrong-book view), captured 20 Dec 2026.',
        );
      }
    }
  }

  // Food Price Radar shows real captures from the live report and keeps the real snapshot facts separate.
  await gotoHome(page, '/?project=food-price-radar');
  const food = page.getByRole('dialog', { name: 'Food Price Radar' });
  await expect(food.locator('.detail__data-label')).toContainText('Capture / data note');
  await expect(food.locator('.detail__data-label')).toContainText(
    'Real captures of the live Deal Radar static report (hero, deals, brands, archive, rules), captured 20 Dec 2026.',
  );
  await expect(food.locator('.detail__data-label')).toContainText(
    'The report has no trend chart, store filter or cross-brand price comparison.',
  );
  await expect(food.locator('figure[data-detail-figure="real-capture"]')).toBeVisible();
  await expect(food.locator('[data-project-gallery] .detail-gallery__count')).toHaveText('CAPTURE 01 / 06');
  await expect(food.locator('[data-gallery-thumb]')).toHaveCount(6);
  await expect(food.locator('[data-gallery-thumb="mobile"] img')).toHaveAttribute('src', '/previews/deal-radar/mobile.webp');
  await expectLoadedImage(food.locator('[data-gallery-open] img'));
  await expect(food.locator('[data-detail-verification] .detail__fact-value')).toHaveText([
    '5',
    '866',
    '335 / 275 / 256',
  ]);
  await expect(food.locator('[data-detail-verification] .detail__fact-label')).toHaveText([
    '24h alerts',
    'Comparable deals in library',
    'Brand mix (M / T / K)',
  ]);
  await expect(food.locator('.detail__verification-notes')).toContainText(
    'Verified: live static report, real SMZDM group-buy data, three brands, 5 alerts in 24h / 866 comparable deals in library',
  );

  // The archive points at the previous home, keeps its interpretive plate and provenance note.
  await gotoHome(page, '/?project=data-driven-homepage');
  const archive = page.getByRole('dialog', { name: 'Data-Driven Homepage' });
  await expect(archive.locator('.detail__live-note')).toContainText('An archive entry, kept for provenance.');
  await expect(archive.locator('.detail__link-hint').first()).toContainText('wat-sons.github.io/');
  await expect(archive.locator('.detail__data-label')).toContainText(
    'Archive card — static facts from the old homepage check; no live plate.',
  );
  await expect(archive.locator('[data-detail-figure="real-capture"]')).toHaveCount(0);
  await expect(archive.locator('[data-project-gallery]')).toHaveCount(0);
  await expect(archive.locator('.detail__art .art--archive')).toBeVisible();
  await expect(archive.locator('.detail__figcaption')).toContainText('Interpretive cover');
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
  // Lab case files keep their operable interpretive plate; they never show a screenshot gallery.
  await expect(dialog.locator('.detail__art .art--ledger')).toBeVisible();
  await expect(dialog.locator('[data-project-gallery]')).toHaveCount(0);
  await expect(dialog.locator('[data-detail-figure="real-capture"]')).toHaveCount(0);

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

  // Attention Atlas and Typefield keep their own detail plates and in-page demo doors.
  for (const [slug, name, art] of [
    ['attention-atlas', 'Attention Atlas', '.art--attn'],
    ['typefield', 'Typefield', '.art--type'],
  ] as const) {
    await gotoHome(page, `/?project=${slug}`);
    const lab = page.getByRole('dialog', { name });
    await expect(lab.locator('.detail__art')).toBeVisible();
    await expect(lab.locator(`.detail__art ${art}`)).toBeVisible();
    await expect(lab.locator('[data-project-gallery]')).toHaveCount(0);
    await expect(lab.locator('[data-detail-demo-link]')).toHaveAttribute('href', `/demo/${slug}`);
    await expect(lab.locator('[data-external-demo]')).toHaveCount(0);
    await expect(lab.locator('[data-github-panel]')).toHaveCount(0);
  }
});

test('real case files no longer link to the old in-page studies; the legacy /demo routes still open directly', async ({
  page,
}) => {
  const shipped = [
    { slug: 'flightly', type: 'product', demoUrl: 'https://wat-sons.github.io/flightly/' },
    { slug: 'xcpc-vp-tracker', type: 'tool', demoUrl: 'https://wat-sons.github.io/XCPC-VP-Tracker/' },
  ] as const;

  // The shipped case files use the real-capture gallery; the in-page simulation door is gone.
  for (const { slug, type, demoUrl } of shipped) {
    await gotoHome(page, `/?project=${slug}`);
    const dialog = page.getByRole('dialog');
    const detail = page.locator('.detail');
    await expect(detail).toHaveAttribute('data-project', slug);
    await expect(detail).toHaveAttribute('data-type', type);
    await expect(dialog.locator('[data-detail-study-link]')).toHaveCount(0);
    await expect(dialog.locator('.detail__in-page')).toHaveCount(0);
    await expect(dialog.locator('.detail__links')).not.toContainText('Try the in-page study');
    // The real-capture gallery and real doors remain.
    await expect(dialog.locator('figure[data-detail-figure="real-capture"]')).toBeVisible();
    await expect(dialog.locator('[data-project-gallery]')).toBeVisible();
    await expectLoadedImage(dialog.locator('[data-gallery-open] img'));
    await expect(dialog.locator('[data-external-demo]')).toHaveAttribute('href', demoUrl);
    await expect(dialog.locator('[data-external-demo]')).toContainText('Open real demo');
    await expect(dialog.locator('[data-source-link]')).toHaveAttribute('target', '_blank');
    await expect(dialog.locator('[data-source-link]')).toContainText('GitHub repository');
  }

  // The old simulation URLs are still directly reachable as standalone studies (covered by demos.spec.ts).
  for (const { slug, type, demoUrl } of shipped) {
    await page.goto(`/demo/${slug}`, { waitUntil: 'networkidle' });
    await expect(page).toHaveURL(new RegExp(`/demo/${slug}$`));
    await expect(page.locator('h1')).toHaveText(slug === 'flightly' ? 'Flightly' : 'XCPC-VP-Tracker');
    const context = page.locator('.demo-context');
    await expect(context).toHaveAttribute('data-type', type);
    await expect(context).toContainText('compact, simulated study');
    await expect(page.locator('.demo-data-badge')).toBeVisible();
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
