import { test, expect } from '@playwright/test';
import {
  GITHUB_STUB_DATA,
  gotoHome,
  stubGitHub,
  waitForDetailClosed,
} from './helpers';

test.describe('V2.5 register: shipped work, lab bench and the complete index', () => {
  test.beforeEach(async ({ page }) => {
    await gotoHome(page);
  });

  test('Selected Works lists one shipped group, the lab bench lists three experiments, and every card carries its type and real links', async ({ page }) => {
    await expect(page.locator('.works__group-label')).toHaveText(['Shipped']);
    await expect(page.locator('.works__group-meta')).toHaveText('04 shipped / 03 lab / 01 archive');
    await expect(page.locator('.works__group--featured .work-card')).toHaveCount(4);
    await expect(page.locator('.works__group--lab')).toHaveCount(0);
    await expect(page.locator('.lab-bench .work-card')).toHaveCount(3);
    await expect(page.locator('.work-card')).toHaveCount(7);
    await expect(page.locator('.work-card__status')).toHaveText([
      'Live',
      'Live',
      'Live snapshot',
      'Live snapshot',
      'Lab experiment',
      'Lab experiment',
      'Lab experiment',
    ]);
    await expect(page.locator('.works__group--featured .work-card__meta')).toContainText([
      'MONITORING & DATA',
      'LEARNING & COMPETITION',
      'LEARNING & COMPETITION',
      'MONITORING & DATA',
    ]);
    await expect(page.locator('.work-card--product .work-card__meta')).toContainText(['Product · P.01', 'Product · P.02']);
    await expect(page.locator('.work-card--tool .work-card__meta')).toContainText(['Tool · P.03', 'Tool · P.04']);
    await expect(page.locator('.lab-bench .work-card__meta')).toContainText([
      'Lab experiment · L.01',
      'Lab experiment · L.02',
      'Lab experiment · L.03',
    ]);
    expect(
      await page.locator('.work-card').evaluateAll((cards) => cards.map((card) => card.getAttribute('data-type'))),
    ).toEqual(['product', 'product', 'tool', 'tool', 'experiment', 'experiment', 'experiment']);
    await expect(page.locator('.work-card[data-kind]')).toHaveCount(0);

    // Four shipped covers are real screenshots; only the three lab-bench cards are interactive plates.
    expect(
      await page
        .locator('.work-card')
        .evaluateAll((cards) => cards.map((card) => card.getAttribute('data-preview-kind'))),
    ).toEqual([
      'real-capture',
      'real-capture',
      'real-capture',
      'real-capture',
      'lab-interactive',
      'lab-interactive',
      'lab-interactive',
    ]);
    await expect(page.locator('#work .work-card[data-preview-kind="real-capture"]')).toHaveCount(4);
    await expect(page.locator('#experiments .lab-bench .work-card[data-preview-kind="lab-interactive"]')).toHaveCount(3);
    await expect(page.locator('#work .real-preview[data-preview="real-capture"]')).toHaveCount(4);
    await expect(page.locator('#work .real-preview__tag')).toHaveText([
      'REAL CAPTURE',
      'REAL CAPTURE',
      'REAL CAPTURE',
      'REAL CAPTURE',
    ]);
    await expect(page.locator('#work .preview-toggle')).toHaveCount(0);
    await expect(page.locator('#work .art')).toHaveCount(0);
    for (const slug of ['flightly', 'study-archive', 'xcpc-vp-tracker', 'food-price-radar']) {
      await expect(page.locator(`#work-${slug} .real-preview__link[data-preview-open]`)).toHaveAttribute(
        'href',
        `?project=${slug}`,
      );
      await expect(page.locator(`#work-${slug} .real-preview__link img`)).toHaveAttribute(
        'src',
        /\/previews\/.+\/desktop\.webp$/,
      );
    }

    // Shipped cards open external live builds; the lab bench opens in-register /demo/<id> studies.
    expect(
      await page
        .locator('.works__group--featured [data-card-demo]')
        .evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
    ).toEqual([
      'https://wat-sons.github.io/flightly/',
      'https://wat-sons.github.io/quiz/',
      'https://wat-sons.github.io/XCPC-VP-Tracker/',
      'https://wat-sons.github.io/deal-radar/',
    ]);
    expect(
      await page
        .locator('.lab-bench [data-card-demo]')
        .evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
    ).toEqual(['/demo/attention-atlas', '/demo/ledgerline', '/demo/typefield']);
    await expect(page.locator('.work-card [data-card-demo]')).toHaveCount(7);
    await expect(page.locator('.work-card [data-card-source]')).toHaveCount(7);
    await expect(page.locator('#work-flightly [data-card-demo]')).toHaveAttribute(
      'href',
      'https://wat-sons.github.io/flightly/',
    );
    await expect(page.locator('#work-flightly [data-card-demo]')).toHaveAttribute('target', '_blank');
    await expect(page.locator('#work-flightly [data-card-source]')).toHaveAttribute(
      'href',
      'https://github.com/Wat-sons/flightly',
    );
    await expect(page.locator('#work-study-archive [data-card-source]')).toHaveAttribute(
      'href',
      'https://github.com/Wat-sons/Wat-sons.github.io/tree/main/quiz',
    );
    await expect(page.locator('#work-attention-atlas [data-card-source]')).toHaveAttribute(
      'href',
      'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/AttentionDemo.tsx',
    );
    // The case file opens from the title link or the dedicated "Open case file" anchor, not the whole card.
    for (const slug of [
      'flightly',
      'study-archive',
      'xcpc-vp-tracker',
      'food-price-radar',
      'attention-atlas',
      'ledgerline',
      'typefield',
    ]) {
      const card = page.locator(`#work-${slug}`);
      await expect(card.locator('.work-card__title a[data-project-trigger]')).toHaveAttribute(
        'href',
        `?project=${slug}`,
      );
      await expect(card.locator('a.work-card__open')).toHaveAttribute('href', `?project=${slug}`);
    }
  });

  test('type filter combines with category and search, survives reload, keeps legacy links working, and clears cleanly', async ({ page }) => {
    // Several reloads + filter journeys make this the slowest register test; give it headroom beyond the 35s default.
    test.setTimeout(60_000);
    const index = page.locator('#index');
    await index.scrollIntoViewIfNeeded();
    await expect(index.locator('.kind-chip')).toHaveCount(5);
    await expect(index.locator('.kind-chip')).toHaveText([
      'All files08',
      'Products02',
      'Tools02',
      'Lab Experiments03',
      'Archive01',
    ]);
    await expect(index.locator('.filter-chip')).toHaveText([
      'ALL08',
      'MONITORING & DATA02',
      'LEARNING & COMPETITION02',
      'LAB & INTERFACE03',
      'ARCHIVE01',
    ]);
    await expect(index.locator('[data-kind-filter]')).toHaveCount(0);
    await expect(index.locator('.index__kinds-note')).toHaveText('04 shipped · 03 lab experiments · 01 archive');
    await expect(page.locator('#index-results-count')).toHaveText('Showing 08 of 08 files');

    await index.locator('[data-type-filter="product"]').click();
    await expect(page).toHaveURL(/type=product/);
    await expect(index.locator('.index-card')).toHaveCount(2);
    await expect(index.locator('.index-card__title')).toHaveText(['Flightly', 'Study Archive']);
    await expect(index.locator('.kind-chip[data-type-filter="product"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(index.locator('.kind-chip[data-type-filter="all"]')).toHaveAttribute('aria-pressed', 'false');
    await expect(index.locator('.filter-chip[data-category="monitoring"] .filter-chip__count')).toHaveText('01');
    await expect(index.locator('.filter-chip[data-category="learning"] .filter-chip__count')).toHaveText('01');
    await expect(index.locator('.filter-chip[data-category="lab"] .filter-chip__count')).toHaveText('00');
    await expect(index.locator('.filter-chip[data-category="archive"] .filter-chip__count')).toHaveText('00');
    await expect(page.locator('#index-results-count')).toHaveText('Showing 02 of 08 files');

    await index.locator('.filter-chip[data-category="learning"]').click();
    await expect(index.locator('.index-card')).toHaveCount(1);
    await expect(index.locator('.index-card__title')).toHaveText(['Study Archive']);
    await expect(page).toHaveURL(/type=product/);
    await expect(page).toHaveURL(/category=learning/);
    await expect(page.locator('#index-results-count')).toHaveText('Showing 01 of 08 files');

    await index.getByLabel('Search projects').fill('study');
    await expect(index.locator('.index-card')).toHaveCount(1);
    await expect(page).toHaveURL(/q=study/);
    await index.locator('.index__clear').click();
    await expect(index.locator('.index-card')).toHaveCount(8);
    await expect(index.locator('[data-type-filter="all"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(index.locator('.filter-chip[data-category="all"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page).not.toHaveURL(/type=|category=|q=|kind=/);

    // The new experiment type chip is what now selects the lab experiments.
    await index.locator('[data-type-filter="experiment"]').click();
    await expect(page).toHaveURL(/type=experiment/);
    await expect(index.locator('.index-card')).toHaveCount(3);
    await expect(index.locator('.index-card__title')).toHaveText([
      'Attention Atlas',
      'Ledgerline',
      'Typefield',
    ]);
    await expect(index.locator('.kind-chip[data-type-filter="experiment"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(index.locator('.index__kinds-note')).toHaveText('Studies that live inside this register.');
    expect(
      await index.locator('.index-card').evaluateAll((cards) => cards.map((card) => card.getAttribute('data-type'))),
    ).toEqual(['experiment', 'experiment', 'experiment']);

    // Reloading a URL with type + category + query restores the chips, the input and the single result.
    await gotoHome(page, '/?type=tool&category=learning&q=xcpc');
    await expect(page.locator('#index .index-card')).toHaveCount(1);
    await expect(page.locator('#index .index-card__title')).toHaveText(['XCPC-VP-Tracker']);
    await expect(page.locator('#index [data-type-filter="tool"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#index [data-category="learning"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#index-search')).toHaveValue('xcpc');
    await page.locator('#index .index__clear').click();
    await expect(page.locator('#index .index-card')).toHaveCount(8);

    // Old ?kind= links still filter through the legacy kind: no specific type chip (product/tool/
    // experiment/archive) is lit; the filter is carried by the legacy kind, not by a V2.5 type.
    await gotoHome(page, '/?kind=project&category=learning');
    await expect(page.locator('#index .index-card')).toHaveCount(2);
    await expect(page.locator('#index .index-card__title')).toHaveText(['Study Archive', 'XCPC-VP-Tracker']);
    for (const type of ['product', 'tool', 'experiment', 'archive']) {
      await expect(page.locator(`#index [data-type-filter="${type}"]`)).toHaveAttribute('aria-pressed', 'false');
    }
    await expect(page.locator('#index .filter-chip[data-category="learning"]')).toHaveAttribute('aria-pressed', 'true');

    await gotoHome(page, '/?kind=lab');
    await expect(page.locator('#index .index-card__title')).toHaveText(['Attention Atlas', 'Ledgerline', 'Typefield']);
    await expect(page.locator('#index [data-type-filter="experiment"]')).toHaveAttribute('aria-pressed', 'false');

    // Legacy category names map onto the V2.5 disciplines: tools → all, experiments → lab.
    await gotoHome(page, '/?kind=project&category=tools');
    await expect(page.locator('#index .index-card')).toHaveCount(4);
    await expect(page.locator('#index .filter-chip[data-category="all"]')).toHaveAttribute('aria-pressed', 'true');

    await gotoHome(page, '/?kind=project&category=experiments');
    await expect(page.locator('#index .index-card')).toHaveCount(0);
    await expect(page.locator('#index .index-empty')).toBeVisible();
    await expect(page.locator('#index .index-empty__text')).toContainText(
      'No shipped works have been filed under LAB & INTERFACE',
    );
  });
});

test.describe('V2 operable plates', () => {
  test.beforeEach(async ({ page }) => {
    await gotoHome(page);
  });

  test('Flightly cover: the real Route studio and Price analysis captures swap src, description and counter', async ({ page }) => {
    const card = page.locator('#work-flightly');
    await card.scrollIntoViewIfNeeded();
    await expect(card).toHaveAttribute('data-preview-kind', 'real-capture');
    const preview = card.locator('.real-preview[data-preview="real-capture"]');
    const image = preview.locator('.real-preview__link img');
    await expect(preview).toHaveAttribute('data-capture', 'desktop');
    await expect(image).toHaveAttribute('src', '/previews/flighty/desktop.webp');
    await expect(card.locator('.real-preview__desc')).toContainText('Overview');

    await card.locator('[data-capture-switch="routes"]').click();
    await expect(preview).toHaveAttribute('data-capture', 'routes');
    await expect(preview).toHaveAttribute('data-capture-role', 'detail');
    await expect(image).toHaveAttribute('src', '/previews/flighty/routes.webp');
    await expect.poll(() => image.evaluate((node) => (node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect(card.locator('.real-preview__desc')).toContainText('Route studio');
    await expect(card.locator('.real-preview__corner')).toHaveText('CAPTURE 02 / 04');
    await expect(card.locator('[data-capture-switch="routes"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(card.locator('[data-capture-switch="desktop"]')).toHaveAttribute('aria-pressed', 'false');

    await card.locator('[data-capture-switch="analytics"]').click();
    await expect(preview).toHaveAttribute('data-capture', 'analytics');
    await expect(image).toHaveAttribute('src', '/previews/flighty/analytics.webp');
    await expect.poll(() => image.evaluate((node) => (node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect(card.locator('.real-preview__desc')).toContainText('Price analysis');
    await expect(card.locator('.real-preview__corner')).toHaveText('CAPTURE 03 / 04');
    await expect(card.locator('[data-capture-switch="analytics"]')).toHaveAttribute('aria-pressed', 'true');

    // The old simulated plate and its controls are gone: this is a static screenshot surface.
    await expect(card).toHaveAttribute('data-running', 'false');
    await expect(
      card.locator(
        '.preview-toggle, .art, .art--flighty, [data-route-id], .flighty__price, .flighty__chart, [data-preview-reset]',
      ),
    ).toHaveCount(0);
    expect(await preview.evaluate((node) => getComputedStyle(node).animationName)).toBe('none');
    expect(await image.evaluate((node) => getComputedStyle(node).animationName)).toBe('none');

    // The cover itself opens the real case file with its real-capture gallery.
    await card.locator('.real-preview__link[data-preview-open]').click();
    await expect(page.getByRole('dialog', { name: 'Flightly' })).toBeVisible();
    await expect(page.locator('.detail')).toHaveAttribute('data-project', 'flightly');
    await expect(page.locator('[data-detail-figure="real-capture"]')).toBeVisible();
    await expect(page.locator('[data-project-gallery]')).toBeVisible();
    await expect(page.locator('[data-detail-study-link]')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await waitForDetailClosed(page);
  });

  test('XCPC cover: the real Archive and Problem matrix captures swap src and description, with no simulated tiles', async ({ page }) => {
    const card = page.locator('#work-xcpc-vp-tracker');
    await card.scrollIntoViewIfNeeded();
    await expect(card).toHaveAttribute('data-preview-kind', 'real-capture');
    const preview = card.locator('.real-preview[data-preview="real-capture"]');
    const image = preview.locator('.real-preview__link img');
    await expect(image).toHaveAttribute('src', '/previews/xcpc-vp-tracker/desktop.webp');
    await expect(card.locator('.real-preview__desc')).toContainText('NEON ARENA');

    await card.locator('[data-capture-switch="archive"]').click();
    await expect(preview).toHaveAttribute('data-capture', 'archive');
    await expect(image).toHaveAttribute('src', '/previews/xcpc-vp-tracker/archive.webp');
    await expect.poll(() => image.evaluate((node) => (node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect(card.locator('.real-preview__desc')).toContainText('Contest archive');
    await expect(card.locator('[data-capture-switch="archive"]')).toHaveAttribute('aria-pressed', 'true');

    await card.locator('[data-capture-switch="matrix"]').click();
    await expect(preview).toHaveAttribute('data-capture', 'matrix');
    await expect(image).toHaveAttribute('src', '/previews/xcpc-vp-tracker/matrix.webp');
    await expect.poll(() => image.evaluate((node) => (node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await expect(card.locator('.real-preview__desc')).toContainText('Problem-state matrix');
    await expect(card.locator('.real-preview__corner')).toHaveText('CAPTURE 04 / 05');

    // The old simulated matrix is gone: no tiles, no counter, no progress storage, no play toggle.
    await expect(card).toHaveAttribute('data-running', 'false');
    await expect(
      card.locator(
        '.preview-toggle, .art, .xcpc__cell, .xcpc__matrix--interactive, [data-tile], [data-preview-reset], [data-route-id]',
      ),
    ).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem('wat-xcpc-preview-v1'))).toBeNull();
  });

  test('Attention plate: source tokens and heads update the wires, selected row and readout together', async ({ page }) => {
    const card = page.locator('#work-attention-atlas');
    await card.scrollIntoViewIfNeeded();
    const readout = card.locator('.attn__readout');
    const sourceValue = readout.locator('strong').first();
    const topValue = readout.locator('strong').last();
    await expect(card.locator('.attn__wire')).toHaveCount(3);
    await expect(sourceValue).toHaveText('light');
    const topBefore = await topValue.innerText();

    await card.locator('[data-token-chip="window"]').click();
    await expect(card.locator('[data-token-chip="window"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(sourceValue).toHaveText('window');
    await expect.poll(() => topValue.innerText()).not.toBe(topBefore);
    await expect(card.locator('.attn__cell.is-active')).toHaveCount(6);

    await card.locator('[data-head-chip="0"]').click();
    await expect(card.locator('.art__kicker')).toContainText('Head 01');
    await expect(card.locator('[data-head-chip="0"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(card.locator('.attn__cell.is-active')).toHaveCount(6);
    await expect(card.locator('.attn__wire')).toHaveCount(3);
    await expect(card.locator('.art__data')).toContainText('Illustrative');
  });

  test('Ledgerline plate: +/- steppers adjust category amounts and the total, reset returns to the sample', async ({ page }) => {
    const card = page.locator('#work-ledgerline');
    await card.scrollIntoViewIfNeeded();
    const total = card.locator('.ledger__total');
    const studio = card.locator('.ledger__row[data-category="Studio"] .ledger__amount');
    const reset = card.locator('[data-preview-reset]');
    await expect(total).toHaveText('¥992.40');
    await expect(studio).toHaveText('¥520.00');
    await expect(reset).toBeDisabled();

    await card.locator('.ledger__row[data-category="Studio"] [data-adjust="increase"]').click();
    await expect(total).toHaveText('¥1,002.40');
    await expect(studio).toHaveText('¥530.00');
    await expect(reset).toBeEnabled();
    await expect(card.locator('.art__foot')).toContainText('no bank connection');

    await card.locator('.ledger__row[data-category="Food"] [data-adjust="decrease"]').click();
    await expect(total).toHaveText('¥992.40');
    await expect(card.locator('.ledger__row[data-category="Food"] .ledger__amount')).toHaveText('¥218.40');
    await reset.click();
    await expect(total).toHaveText('¥992.40');
    await expect(card.locator('.ledger__row[data-category="Food"] .ledger__amount')).toHaveText('¥228.40');
    await expect(studio).toHaveText('¥520.00');
    await expect(reset).toBeDisabled();
  });

  test('Typefield plate: size, weight and tracking sliders + compositions update instantly and reset', async ({ page }) => {
    const card = page.locator('#work-typefield');
    await card.scrollIntoViewIfNeeded();
    const word = card.locator('.type__word');
    const reset = card.locator('[data-preview-reset]');
    const outputs = card.locator('.art__slider output');
    await expect(outputs).toHaveText(['112px', '900', '−0.05em']);
    await expect(reset).toBeDisabled();
    const before = await word.evaluate((node) => {
      const style = getComputedStyle(node);
      return { fontSize: parseFloat(style.fontSize), fontWeight: style.fontWeight, letterSpacing: parseFloat(style.letterSpacing) };
    });

    await card.locator('[data-preview-control="size"]').fill('140');
    await card.locator('[data-preview-control="weight"]').fill('500');
    await card.locator('[data-preview-control="tracking"]').fill('8');
    await expect(outputs).toHaveText(['140px', '500', '+0.08em']);
    await expect(card.locator('[data-preview-control="weight"]')).toHaveValue('500');
    // The stage transitions font-weight (a variable axis), so an immediate computed-style read can land
    // on an in-between value such as 500.5. Wait for the transition to settle on the real 500.
    await expect
      .poll(async () => word.evaluate((node) => getComputedStyle(node).fontWeight))
      .toBe('500');
    const after = await word.evaluate((node) => {
      const style = getComputedStyle(node);
      return { fontSize: parseFloat(style.fontSize), fontWeight: style.fontWeight, letterSpacing: parseFloat(style.letterSpacing) };
    });
    expect(after.fontSize).toBeGreaterThan(before.fontSize);
    expect(after.fontWeight).toBe('500');
    expect(after.letterSpacing).toBeGreaterThan(before.letterSpacing);
    await expect(reset).toBeEnabled();

    await card.locator('[data-mode-chip="echo"]').click();
    await expect(card.locator('.art')).toHaveAttribute('data-mode', 'echo');
    expect(await word.evaluate((node) => getComputedStyle(node).textShadow)).not.toBe('none');
    await card.locator('[data-mode-chip="tilt"]').click();
    await expect(card.locator('.art')).toHaveAttribute('data-mode', 'tilt');
    expect(await word.evaluate((node) => getComputedStyle(node).transform)).not.toBe('none');

    await reset.click();
    await expect(outputs).toHaveText(['112px', '900', '−0.05em']);
    await expect(card.locator('.art')).toHaveAttribute('data-mode', 'still');
    await expect
      .poll(async () => word.evaluate((node) => getComputedStyle(node).fontWeight))
      .toBe('900');
    await expect(reset).toBeDisabled();
  });
});

test.describe('V2 GitHub signals', () => {
  test('home makes no GitHub request; opening a project shows content first, then live data, caches it, and sends no token', async ({ page }) => {
    test.setTimeout(60_000);
    const calls: string[] = [];
    let authHeader: string | null | undefined;
    await page.route('https://api.github.com/**', async (route) => {
      calls.push(route.request().url());
      authHeader = await route.request().headerValue('authorization');
      await new Promise((resolve) => setTimeout(resolve, 1200));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(GITHUB_STUB_DATA),
      });
    });
    await gotoHome(page);
    expect(calls).toHaveLength(0);

    const trigger = page.locator('#work-title-flightly a');
    await trigger.scrollIntoViewIfNeeded();
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'Flightly' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'Background' })).toBeVisible();
    await expect(dialog.locator('[data-github-panel]')).toHaveAttribute('data-github-source', 'loading');
    await expect(dialog.locator('[data-github-badge]')).toContainText('Checking GitHub');
    await expect(dialog.locator('[data-github-panel]')).toHaveAttribute('data-github-source', 'live');
    await expect(dialog.locator('[data-github-badge]')).toContainText('Live from GitHub');
    await expect(dialog.locator('[data-github-stars]')).toHaveText('12');
    await expect(dialog.locator('[data-github-forks]')).toHaveText('3');
    await expect(dialog.locator('[data-github-language]')).toHaveText('TypeScript');
    await expect(dialog.locator('[data-github-push]')).toHaveText('18 Dec 2026');
    expect(authHeader).toBeNull();
    expect(calls.length).toBeGreaterThan(0);
    expect(calls.every((url) => url === 'https://api.github.com/repos/Wat-sons/flightly')).toBe(true);

    await page.keyboard.press('Escape');
    await waitForDetailClosed(page);
    const callsBeforeReopen = calls.length;
    await trigger.click();
    await expect(page.getByRole('dialog', { name: 'Flightly' })).toBeVisible();
    await expect(page.locator('[data-github-panel]')).toHaveAttribute('data-github-source', 'cached');
    await expect(page.locator('[data-github-badge]')).toContainText('Cached from GitHub');
    await expect(page.locator('[data-github-stars]')).toHaveText('12');
    await page.waitForTimeout(400);
    expect(calls.length).toBe(callsBeforeReopen);
    expect(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('wat-github-cache-v1') || '{"repos":{}}').repos))).toEqual([
      'Wat-sons/flightly',
    ]);
    await page.keyboard.press('Escape');
    await waitForDetailClosed(page);
  });

  for (const [label, options] of [
    ['HTTP 500', { status: 500 } as const],
    ['malformed payload', { data: { unexpected: true } } as const],
  ] as const) {
    test(`GitHub API ${label}: the case file still opens and falls back to the verified register snapshot`, async ({ page }) => {
      test.setTimeout(60_000);
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(String(error)));
      await stubGitHub(page, options);
      await gotoHome(page, '/?project=xcpc-vp-tracker');
      const dialog = page.getByRole('dialog', { name: 'XCPC-VP-Tracker' });
      await expect(dialog).toBeVisible();
      await expect(dialog.getByRole('heading', { name: 'Background' })).toBeVisible();
      await expect(dialog.locator('[data-github-panel]')).toHaveAttribute('data-github-source', 'snapshot');
      await expect(dialog.locator('[data-github-badge]')).toHaveText('Register snapshot');
      await expect(dialog.locator('[data-github-stars]')).toHaveText('0');
      await expect(dialog.locator('[data-github-forks]')).toHaveText('0');
      await expect(dialog.locator('[data-github-language]')).toHaveText('JavaScript');
      await expect(dialog.locator('[data-github-push]')).toHaveText('1 Oct 2026');
      await expect(dialog.locator('.detail__github-status')).toContainText('GitHub unavailable');
      await expect(dialog.locator('[data-github-panel] .detail__github-note')).toContainText(
        'Verified against the public repository on 20 Dec 2026',
      );
      await expect(dialog.locator('[data-external-demo]')).toHaveAttribute(
        'href',
        'https://wat-sons.github.io/XCPC-VP-Tracker/',
      );
      await expect(dialog.locator('[data-source-link]')).toHaveAttribute(
        'href',
        'https://github.com/Wat-sons/XCPC-VP-Tracker',
      );
      expect(errors).toEqual([]);
    });
  }

  test('Study Archive reads the parent repository signals and lab case files never mount a GitHub panel', async ({ page }) => {
    test.setTimeout(60_000);
    const calls: string[] = [];
    await page.route('https://api.github.com/**', async (route) => {
      calls.push(route.request().url());
      await new Promise((resolve) => setTimeout(resolve, 400));
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(GITHUB_STUB_DATA),
      });
    });
    await gotoHome(page, '/?project=study-archive');
    const study = page.getByRole('dialog', { name: 'Study Archive' });
    await expect(study).toBeVisible();
    await expect(study).toHaveAttribute('data-type', 'product');
    const studyPanel = study.locator('[data-github-panel]');
    await expect(studyPanel).toHaveAttribute('data-github-repo', 'Wat-sons/Wat-sons.github.io');
    await expect(studyPanel).toHaveAttribute('data-github-source', 'live');
    await expect(study.locator('[data-github-badge]')).toContainText('Live from GitHub');
    await expect(study.locator('.detail__github-parent')).toContainText('parent repository');
    await expect(studyPanel.locator('.detail__github-note')).toContainText('Read from the public GitHub REST API');
    await expect(study.locator('.detail__links')).toContainText('Source in parent repository');
    await expect(study.locator('[data-source-link]')).toHaveAttribute(
      'href',
      'https://github.com/Wat-sons/Wat-sons.github.io/tree/main/quiz',
    );
    expect(calls.length).toBeGreaterThan(0);
    expect(calls.every((url) => url === 'https://api.github.com/repos/Wat-sons/Wat-sons.github.io')).toBe(true);

    await page.keyboard.press('Escape');
    await waitForDetailClosed(page);

    // Lab studies claim no standalone repository: no panel, no GitHub request, source points into this repo.
    const callsBeforeLab = calls.length;
    await gotoHome(page, '/?project=attention-atlas');
    const lab = page.getByRole('dialog', { name: 'Attention Atlas' });
    await expect(lab).toBeVisible();
    await expect(lab).toHaveAttribute('data-type', 'experiment');
    await expect(lab.locator('[data-github-panel]')).toHaveCount(0);
    await expect(lab.locator('.detail__links')).toContainText('View source in this register');
    await expect(lab.locator('[data-source-link]')).toHaveAttribute(
      'href',
      'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/AttentionDemo.tsx',
    );
    await expect(lab.locator('.detail__github-note')).toContainText('No standalone repository is claimed');
    await page.waitForTimeout(400);
    expect(calls.length).toBe(callsBeforeLab);
  });
});

test.describe('V2 reduced motion and touch equivalence', () => {
  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('real captures stay static and openable while the three lab plates remain operable without motion', async ({
      page,
    }) => {
      await gotoHome(page);

      // Real captures are already still: no animation, no play/pause, loaded pixels, and the switcher still works.
      for (const slug of ['flightly', 'study-archive', 'xcpc-vp-tracker', 'food-price-radar']) {
        const card = page.locator(`#work-${slug}`);
        await card.scrollIntoViewIfNeeded();
        await expect(card).toHaveAttribute('data-preview-kind', 'real-capture');
        const preview = card.locator('.real-preview[data-preview="real-capture"]');
        await expect(preview).toBeVisible();
        await expect(card.locator('.real-preview__tag')).toHaveText('REAL CAPTURE');
        const image = card.locator('.real-preview__link img');
        await expect
          .poll(() => image.evaluate((node) => (node as HTMLImageElement).naturalWidth))
          .toBeGreaterThan(0);
        expect(await preview.evaluate((node) => getComputedStyle(node).animationName)).toBe('none');
        expect(await image.evaluate((node) => getComputedStyle(node).animationName)).toBe('none');
        await expect(card.locator('.preview-toggle')).toHaveCount(0);
      }

      const flightly = page.locator('#work-flightly');
      await flightly.locator('[data-capture-switch="routes"]').click();
      await expect(flightly.locator('.real-preview__link img')).toHaveAttribute(
        'src',
        '/previews/flighty/routes.webp',
      );
      await expect(flightly.locator('.real-preview__desc')).toContainText('Route studio');
      // The real cover still opens its case file and real-capture gallery while motion is reduced.
      await flightly.locator('.real-preview__link').click();
      await expect(page.getByRole('dialog', { name: 'Flightly' })).toBeVisible();
      await expect(page.locator('[data-project-gallery]')).toBeVisible();
      await page.keyboard.press('Escape');
      await waitForDetailClosed(page);

      // The three lab plates remain operable: their controls work without animation, but the play toggle is disabled.
      const attention = page.locator('#work-attention-atlas');
      await attention.scrollIntoViewIfNeeded();
      await expect(attention).toHaveAttribute('data-running', 'false');
      await expect(attention.locator('.preview-toggle')).toBeDisabled();
      expect(
        await attention.locator('.attn__wire').first().evaluate((node) => getComputedStyle(node).animationName),
      ).toBe('none');
      await attention.locator('[data-token-chip="window"]').click();
      await expect(attention.locator('.attn__readout strong').first()).toHaveText('window');
      await attention.locator('[data-head-chip="0"]').click();
      await expect(attention.locator('.art__kicker')).toContainText('Head 01');

      const ledger = page.locator('#work-ledgerline');
      await ledger.scrollIntoViewIfNeeded();
      await expect(ledger).toHaveAttribute('data-running', 'false');
      await expect(ledger.locator('.preview-toggle')).toBeDisabled();
      expect(
        await ledger.locator('.ledger__bar').first().evaluate((node) => getComputedStyle(node).animationName),
      ).toBe('none');
      await ledger.locator('.ledger__row[data-category="Studio"] [data-adjust="increase"]').click();
      await expect(ledger.locator('.ledger__total')).toHaveText('¥1,002.40');

      const typefield = page.locator('#work-typefield');
      await typefield.scrollIntoViewIfNeeded();
      await expect(typefield).toHaveAttribute('data-running', 'false');
      await expect(typefield.locator('.preview-toggle')).toBeDisabled();
      expect(
        await typefield.locator('.type__word span').first().evaluate((node) => getComputedStyle(node).animationName),
      ).toBe('none');
      await typefield.locator('[data-mode-chip="tilt"]').click();
      await expect(typefield.locator('.art')).toHaveAttribute('data-mode', 'tilt');
    });
  });

  test.describe('touch', () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

    test('real mobile captures, their gallery entry and the lab plates are all tappable on a 390px screen', async ({
      page,
    }) => {
      await gotoHome(page);

      // Every shipped cover swaps to its real 390×844 mobile capture; no desktop switcher is offered.
      for (const [slug, src] of [
        ['flightly', '/previews/flighty/mobile.webp'],
        ['study-archive', '/previews/study-archive/mobile.webp'],
        ['xcpc-vp-tracker', '/previews/xcpc-vp-tracker/mobile.webp'],
        ['food-price-radar', '/previews/deal-radar/mobile.webp'],
      ] as const) {
        const card = page.locator(`#work-${slug}`);
        await card.scrollIntoViewIfNeeded();
        await expect(card).toHaveAttribute('data-preview-kind', 'real-capture');
        await expect(card.locator('.real-preview')).toHaveClass(/is-compact/);
        await expect(card.locator('.real-preview__tag')).toHaveText('REAL CAPTURE');
        await expect(card.locator('.real-preview__corner')).toHaveText('MOBILE CAPTURE');
        await expect(card.locator('[data-capture-switch]')).toHaveCount(0);
        const image = card.locator('.real-preview__link img');
        await expect(image).toHaveAttribute('src', src);
        await expect
          .poll(() =>
            image.evaluate((node) => {
              const img = node as HTMLImageElement;
              return img.complete && img.naturalWidth === 390 && img.naturalHeight === 844;
            }),
          )
          .toBe(true);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

      // The gallery opens by tapping the cover and its real mobile thumbnail; the lightbox works by touch.
      const flightly = page.locator('#work-flightly');
      await flightly.scrollIntoViewIfNeeded();
      await flightly.locator('.real-preview__link[data-preview-open]').tap();
      await expect(page.getByRole('dialog', { name: 'Flightly' })).toBeVisible();
      const gallery = page.locator('[data-project-gallery]');
      await expect(gallery).toBeVisible();
      await gallery.locator('[data-gallery-thumb="mobile"]').tap();
      await expect(gallery.locator('[data-gallery-open]')).toHaveAttribute('data-gallery-active', 'mobile');
      await expect(gallery.locator('[data-gallery-open] img')).toHaveAttribute(
        'src',
        '/previews/flighty/mobile.webp',
      );
      await gallery.locator('[data-gallery-open]').tap();
      const lightbox = page.locator('[data-preview-lightbox]');
      await expect(lightbox).toBeVisible();
      await expect(lightbox.locator('[data-lightbox-image]')).toHaveAttribute(
        'src',
        '/previews/flighty/mobile.webp',
      );
      await expect(page.locator('.detail')).toHaveAttribute('inert', '');
      await lightbox.locator('[data-lightbox-close]').tap();
      await expect(lightbox).toHaveCount(0);
      await expect(gallery.locator('[data-gallery-open]')).toBeFocused();
      await page.locator('.detail__close').tap();
      await waitForDetailClosed(page);

      // The three lab plates keep their touch controls on the narrow screen.
      const attention = page.locator('#work-attention-atlas');
      await attention.scrollIntoViewIfNeeded();
      await page.waitForTimeout(650);
      await expect(attention).toHaveAttribute('data-running', 'true');
      await attention.locator('[data-token-chip="window"]').tap();
      await expect(attention.locator('.attn__readout strong').first()).toHaveText('window');
      await attention.locator('.preview-toggle').tap();
      await expect(attention).toHaveAttribute('data-running', 'false');

      const ledger = page.locator('#work-ledgerline');
      await ledger.scrollIntoViewIfNeeded();
      await ledger.locator('.ledger__row[data-category="Studio"] [data-adjust="increase"]').tap();
      await expect(ledger.locator('.ledger__total')).toHaveText('¥1,002.40');

      const typefield = page.locator('#work-typefield');
      await typefield.scrollIntoViewIfNeeded();
      await typefield.locator('[data-mode-chip="echo"]').tap();
      await expect(typefield.locator('.art')).toHaveAttribute('data-mode', 'echo');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    });
  });
});
