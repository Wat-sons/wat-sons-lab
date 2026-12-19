import { test, expect } from '@playwright/test';
import {
  GITHUB_STUB_DATA,
  gotoHome,
  stubGitHub,
  waitForDetailClosed,
} from './helpers';

test.describe('V2 register: Projects vs Lab Experiments', () => {
  test.beforeEach(async ({ page }) => {
    await gotoHome(page);
  });

  test('Selected Works presents two registers with honest kinds and statuses', async ({ page }) => {
    await expect(page.locator('.works__group-label')).toHaveText(['Projects', 'Lab Experiments']);
    await expect(page.locator('.works__group--project .work-card')).toHaveCount(2);
    await expect(page.locator('.works__group--lab .work-card')).toHaveCount(3);
    await expect(page.locator('.work-card')).toHaveCount(5);
    await expect(page.locator('.work-card__status')).toHaveText([
      'Live',
      'Live',
      'Lab experiment',
      'Lab experiment',
      'Lab experiment',
    ]);
    await expect(page.locator('.work-card--project .work-card__meta')).toContainText(['Project 01', 'Project 02']);
    await expect(page.locator('.work-card--lab .work-card__meta')).toContainText([
      'Lab experiment 03',
      'Lab experiment 04',
      'Lab experiment 05',
    ]);
  });

  test('kind filter combines with category and search, survives reload, and clears cleanly', async ({ page }) => {
    const index = page.locator('#index');
    await index.scrollIntoViewIfNeeded();
    await expect(index.locator('.kind-chip')).toHaveCount(3);
    await expect(index.locator('.kind-chip')).toHaveText(['All files05', 'Projects02', 'Lab Experiments03']);

    await index.locator('[data-kind-filter="project"]').click();
    await expect(page).toHaveURL(/kind=project/);
    await expect(index.locator('.index-card')).toHaveCount(2);
    await expect(index.locator('.index-card__title')).toHaveText(['Flightly', 'XCPC-VP-Tracker']);
    await expect(index.locator('.kind-chip[data-kind-filter="project"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(index.locator('.filter-chip', { hasText: 'TOOLS' })).toContainText('01');
    await expect(index.locator('.filter-chip', { hasText: 'EXPERIMENTS' })).toContainText('00');
    await expect(page.locator('#index-results-count')).toHaveText('Showing 02 of 05 files');

    await index.locator('[data-kind-filter="lab"]').click();
    await expect(index.locator('.index-card')).toHaveCount(3);
    await expect(index.locator('.index-card__title')).toHaveText([
      'Attention Atlas',
      'Ledgerline',
      'Typefield',
    ]);
    await index.locator('.filter-chip', { hasText: 'TOOLS' }).click();
    await expect(index.locator('.index-card__title')).toHaveText(['Ledgerline']);
    await expect(page).toHaveURL(/kind=lab/);
    await expect(page).toHaveURL(/category=tools/);

    await index.getByLabel('Search projects').fill('ledger');
    await expect(index.locator('.index-card')).toHaveCount(1);
    await expect(page).toHaveURL(/q=ledger/);
    await index.locator('.index__clear').click();
    await expect(index.locator('.index-card')).toHaveCount(5);
    await expect(index.locator('[data-kind-filter="all"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page).not.toHaveURL(/kind=|category=|q=/);

    await gotoHome(page, '/?kind=project&category=tools');
    await expect(page.locator('#index .index-card')).toHaveCount(1);
    await expect(page.locator('#index .index-card__title')).toHaveText(['Flightly']);
    await expect(page.locator('#index [data-kind-filter="project"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#index .filter-chip', { hasText: 'TOOLS' })).toHaveAttribute('aria-pressed', 'true');

    await gotoHome(page, '/?kind=project&category=experiments');
    await expect(page.locator('#index .index-card')).toHaveCount(0);
    await expect(page.locator('#index .index-empty')).toBeVisible();
    await expect(page.locator('#index .index-empty__text')).toContainText('No projects have been filed under EXPERIMENTS');
  });
});

test.describe('V2 operable plates', () => {
  test.beforeEach(async ({ page }) => {
    await gotoHome(page);
  });

  test('Flightly plate: airport nodes switch the simulated route, the curve scrubs dates by pointer and keyboard', async ({ page }) => {
    const card = page.locator('#work-flightly');
    await card.scrollIntoViewIfNeeded();
    const art = card.locator('.art--flighty');
    await expect(art).toHaveAttribute('data-route', 'sha-hnd');
    const firstPrice = await card.locator('.flighty__price').innerText();
    const firstIndex = await art.getAttribute('data-selected-index');

    await card.locator('[data-route-id="pvg-sin"]').click();
    await expect(art).toHaveAttribute('data-route', 'pvg-sin');
    await expect(card.locator('[data-route-id="pvg-sin"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(card.locator('[data-route-id="sha-hnd"]')).toHaveAttribute('aria-pressed', 'false');
    await expect(card.locator('.flighty__route-code')).toHaveText('PVG → SIN');
    await expect.poll(() => card.locator('.flighty__price').innerText()).not.toBe(firstPrice);

    const chart = card.locator('.flighty__chart');
    await chart.scrollIntoViewIfNeeded();
    const box = await chart.boundingBox();
    if (!box) throw new Error('Flightly chart missing');
    await page.mouse.click(box.x + box.width * 0.82, box.y + box.height * 0.55);
    await expect.poll(() => art.getAttribute('data-selected-index')).not.toBe(firstIndex);
    const clickedIndex = Number(await art.getAttribute('data-selected-index'));
    expect(clickedIndex).toBeGreaterThan(20);
    await expect(chart).toHaveAttribute('role', 'slider');
    await expect(chart).toHaveAttribute('aria-valuenow', String(clickedIndex));
    await expect(chart).toHaveAttribute('aria-valuetext', /simulated fare ¥/);

    await chart.focus();
    await page.keyboard.press('End');
    await expect(art).toHaveAttribute('data-selected-index', '29');
    await page.keyboard.press('ArrowLeft');
    await expect(art).toHaveAttribute('data-selected-index', '28');
    await expect(chart).toHaveAttribute('aria-valuenow', '28');
    await page.keyboard.press('Home');
    await expect(art).toHaveAttribute('data-selected-index', '0');
    await expect(card.locator('.art__data')).toContainText('Simulation');
  });

  test('XCPC plate: tiles toggle by click and keyboard, count/progress update, localStorage persists, reset restores', async ({ page }) => {
    const card = page.locator('#work-xcpc-vp-tracker');
    await card.scrollIntoViewIfNeeded();
    const cells = card.locator('.xcpc__cell');
    const fraction = card.locator('.xcpc__fraction strong');
    const reset = card.locator('[data-preview-reset]');
    await expect(cells).toHaveCount(32);
    await expect(cells.nth(0)).toHaveAttribute('data-solved', 'false');
    await expect(fraction).toHaveText('07');
    await expect(reset).toBeDisabled();

    await cells.nth(0).click();
    await expect(cells.nth(0)).toHaveAttribute('aria-pressed', 'true');
    await expect(cells.nth(0)).toHaveAttribute('data-solved', 'true');
    await expect(fraction).toHaveText('08');
    await expect(reset).toBeEnabled();
    expect(await page.evaluate(() => localStorage.getItem('wat-xcpc-preview-v1'))).toContain('0');

    // Roving keyboard: one tab stop, arrows move, Space toggles natively.
    await cells.nth(0).focus();
    await page.keyboard.press('ArrowRight');
    await expect(cells.nth(1)).toBeFocused();
    await page.keyboard.press('Space');
    await expect(cells.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expect(fraction).toHaveText('09');
    await page.keyboard.press('End');
    await expect(cells.nth(31)).toBeFocused();
    await page.keyboard.press('Home');
    await expect(cells.nth(0)).toBeFocused();

    await reset.click();
    await expect(fraction).toHaveText('07');
    await expect(cells.nth(0)).toHaveAttribute('data-solved', 'false');
    await expect(reset).toBeDisabled();
    await expect(card.locator('.art__foot')).toContainText('no judge');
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
        'Verified against the public repository on 19 Dec 2026',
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
});

test.describe('V2 reduced motion and touch equivalence', () => {
  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('all plates stay fully operable while motion is off', async ({ page }) => {
      await gotoHome(page);
      const flighty = page.locator('#work-flightly');
      await flighty.scrollIntoViewIfNeeded();
      await expect(flighty).toHaveAttribute('data-running', 'false');
      expect(
        await flighty.locator('.flighty__price-line').evaluate((node) => getComputedStyle(node).animationName),
      ).toBe('none');
      await flighty.locator('[data-route-id="pvg-sin"]').click();
      await expect(flighty.locator('.flighty__route-code')).toHaveText('PVG → SIN');

      const xcpc = page.locator('#work-xcpc-vp-tracker');
      await xcpc.scrollIntoViewIfNeeded();
      await expect(xcpc).toHaveAttribute('data-running', 'false');
      await xcpc.locator('.xcpc__cell').nth(0).click();
      await expect(xcpc.locator('.xcpc__fraction strong')).toHaveText('08');

      const typefield = page.locator('#work-typefield');
      await typefield.scrollIntoViewIfNeeded();
      await typefield.locator('[data-mode-chip="tilt"]').click();
      await expect(typefield.locator('.art')).toHaveAttribute('data-mode', 'tilt');
      await expect(typefield.locator('.preview-toggle')).toBeDisabled();
    });
  });

  test.describe('touch', () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

    test('route nodes, problem tiles and type modes are tappable on a 390px screen', async ({ page }) => {
      await gotoHome(page);
      await expect(page.locator('.xcpc__matrix--interactive')).toBeVisible();
      const flighty = page.locator('#work-flightly');
      await flighty.scrollIntoViewIfNeeded();
      await flighty.locator('[data-route-id="pek-lhr"]').tap();
      await expect(flighty.locator('.flighty__route-code')).toHaveText('PEK → LHR');

      const xcpc = page.locator('#work-xcpc-vp-tracker');
      await xcpc.scrollIntoViewIfNeeded();
      await xcpc.locator('.xcpc__cell').nth(0).tap();
      await expect(xcpc.locator('.xcpc__fraction strong')).toHaveText('08');

      const typefield = page.locator('#work-typefield');
      await typefield.scrollIntoViewIfNeeded();
      await typefield.locator('[data-mode-chip="echo"]').tap();
      await expect(typefield.locator('.art')).toHaveAttribute('data-mode', 'echo');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    });
  });
});
