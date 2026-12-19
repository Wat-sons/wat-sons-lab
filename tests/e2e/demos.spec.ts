import { test, expect } from '@playwright/test';

test.describe('Flightly — In-page fare field', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/demo/flightly', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
  });

  test('has an honest demo label, route/window controls and a truthful readout', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText('Flightly');
    await expect(page.locator('.demo-data-badge')).toContainText('In-page simulation');
    await expect(page.locator('.demo-context')).toContainText('compact, simulated study');
    await expect(page.locator('.demo-context')).toContainText('Open the real demo');
    await expect(page.locator('.demo-context')).toContainText('GitHub repository');
    await expect(page.locator('.demo-hero')).not.toContainText(/live price|book now|real-time/i);
    await expect(page.locator('.fare-chart__head')).toContainText('Shanghai → Tokyo');
    await expect(page.locator('.fare-chart__head')).toContainText('30-day preview');
    const reading = page.locator('.fare-readout__cell').first();
    const firstReading = await reading.locator('strong').innerText();
    expect(firstReading).toMatch(/^¥[\d,]+$/);
    await expect(page.locator('.fare-compare.is-active')).toContainText('SHA → HND');
    await expect(page.locator('.fare-toolbar .segment', { hasText: 'SHA → HND' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.fare-toolbar .segment', { hasText: '30 days' })).toHaveAttribute('aria-pressed', 'true');

    // Airport nodes are real route controls in the full in-page study.
    const nodes = page.locator('.fare-node');
    await expect(nodes).toHaveCount(3);
    await page.locator('.fare-node[data-node-route="pvg-sin"]').click();
    await expect(page.locator('.fare-node[data-node-route="pvg-sin"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.fare-chart__head')).toContainText('Shanghai → Singapore');
    await expect(page.locator('.fare-toolbar .segment', { hasText: 'PVG → SIN' })).toHaveAttribute('aria-pressed', 'true');

    await page.locator('.fare-toolbar .segment', { hasText: 'PVG → SIN' }).click();
    await expect(page.locator('.fare-chart__head')).toContainText('Shanghai → Singapore');
    await expect(page.locator('.fare-compare.is-active')).toContainText('PVG → SIN');
    await expect
      .poll(async () => reading.locator('strong').innerText())
      .not.toBe(firstReading);

    await page.locator('.demo-fieldset--window .segment', { hasText: '14 days' }).click();
    await expect(page.locator('.fare-chart__head')).toContainText('14-day preview');
    await expect(page.locator('.fare-toolbar .segment', { hasText: '14 days' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('chart supports pointer, keyboard and an accessible table alternative', async ({ page }) => {
    const stage = page.locator('.fare-chart__stage');
    const reading = page.locator('.fare-readout__cell').first();
    await stage.scrollIntoViewIfNeeded();
    const box = await stage.boundingBox();
    if (!box) throw new Error('Chart stage missing');
    await page.mouse.move(box.x + 14, box.y + box.height * 0.6);
    await expect(reading.locator('.mono').first()).toContainText('20 Dec');

    await stage.focus();
    await expect(stage).toBeFocused();
    await page.keyboard.press('End');
    await expect(reading.locator('.mono').first()).toContainText('18 Jan');
    await page.keyboard.press('ArrowLeft');
    await expect(reading.locator('.mono').first()).toContainText('17 Jan');
    await expect(page.locator('.fare-chart .sr-only')).toContainText('17 Jan');
    await page.keyboard.press('Home');
    await expect(reading.locator('.mono').first()).toContainText('20 Dec');

    await page.locator('.demo-details summary').click();
    await expect(page.locator('.demo-details')).toHaveAttribute('open', '');
    await expect(page.locator('.demo-table tbody tr')).toHaveCount(30);
    await expect(page.locator('.demo-table')).toContainText('Preview fare (CNY)');
    await expect(page.locator('.demo-table caption')).toContainText('demo data');
  });
});

test.describe('XCPC-VP-Tracker — Practice session', () => {
  test('ticking, filtering, persistence and reset all drive the real readout', async ({ page }) => {
    await page.goto('/demo/xcpc-vp-tracker', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('h1')).toHaveText('XCPC-VP-Tracker');
    await expect(page.locator('.demo-data-badge')).toContainText('In-page study');
    const rows = page.locator('.problem-row');
    await expect(rows).toHaveCount(10);
    await expect(page.locator('.xcpc-readout__big strong')).toHaveText('04');
    await expect(page.locator('.xcpc-readout__stats dd').first()).toContainText('1,800');
    await expect(page.locator('.xcpc-reset')).toBeDisabled();

    const problemC = page.locator('.problem-row[data-problem="C"]');
    await expect(problemC).toHaveAttribute('aria-checked', 'false');
    await problemC.click();
    await expect(problemC).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('.xcpc-readout__big strong')).toHaveText('05');
    await expect(page.locator('.xcpc-readout__stats dd').first()).toContainText('2,100');
    await expect(page.locator('.xcpc-reset')).toBeEnabled();

    await page.locator('.xcpc-session__toolbar .segment', { hasText: 'Solved' }).click();
    await expect(rows).toHaveCount(5);
    await expect(page.locator('.problem-row[data-problem="C"]')).toBeVisible();
    await page.locator('.xcpc-session__toolbar .segment', { hasText: 'Open' }).click();
    await expect(rows).toHaveCount(5);
    await expect(page.locator('.problem-row[data-problem="C"]')).toHaveCount(0);
    await page.locator('.xcpc-session__toolbar .segment', { hasText: 'All' }).click();
    await expect(rows).toHaveCount(10);

    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('.xcpc-readout__big strong')).toHaveText('05');
    await expect(page.locator('.problem-row[data-problem="C"]')).toHaveAttribute('aria-checked', 'true');
    expect(await page.evaluate(() => localStorage.getItem('wat-xcpc-demo-v1'))).toContain('"C"');

    await page.locator('.xcpc-reset').click();
    await expect(page.locator('.xcpc-readout__big strong')).toHaveText('04');
    await expect(page.locator('.problem-row[data-problem="C"]')).toHaveAttribute('aria-checked', 'false');
    await expect(page.locator('.xcpc-reset')).toBeDisabled();
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('.xcpc-readout__big strong')).toHaveText('04');
  });
});

test.describe('Attention Atlas — Attention reader', () => {
  test('tokens, heads, causal mask and outgoing weights recompute together', async ({ page }) => {
    await page.goto('/demo/attention-atlas', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('h1')).toHaveText('Attention Atlas');
    await expect(page.locator('.demo-data-badge')).toContainText('Illustrative weights');
    await expect(page.locator('.sentence-token.is-active')).toHaveAttribute('data-token', 'light');
    await expect(page.locator('.attn-detail__source strong')).toContainText('light');
    await expect(page.locator('.attn-weights li')).toHaveCount(6);
    await expect(page.locator('.attn-heatmap__row')).toHaveCount(6);
    await expect(page.locator('.attn-heatmap__col')).toHaveCount(6);
    const topBefore = await page.locator('.attn-top-target strong').innerText();

    await page.locator('.sentence-token[data-token="window"]').click();
    await expect(page.locator('.sentence-token.is-active')).toHaveAttribute('data-token', 'window');
    await expect(page.locator('.attn-detail__source strong')).toContainText('window');
    await expect(page.locator('.attn-top-target strong')).not.toHaveText(topBefore);

    await page.locator('.attn-controls__heads .segment', { hasText: 'Head 01' }).click();
    await expect(page.locator('.attn-controls__heads .segment', { hasText: 'Head 01' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.attn-detail__source')).toContainText('Head 01');

    const causal = page.locator('[data-causal-switch]');
    await expect(causal).toHaveAttribute('aria-checked', 'false');
    await expect(page.locator('.attn-cell.is-masked')).toHaveCount(0);
    await causal.click();
    await expect(causal).toHaveAttribute('aria-checked', 'true');
    expect(await page.locator('.attn-cell.is-masked').count()).toBeGreaterThan(0);
    expect(await page.locator('.attn-weights li.is-masked').count()).toBeGreaterThan(0);
    await expect(page.locator('.attn-top-target p')).toContainText('Causal mask');

    await page.locator('.sentence-token[data-token="A"]').click();
    await expect(page.locator('.attn-detail__source strong')).toContainText('“A”');
    await expect(page.locator('.attn-weights li.is-masked')).toHaveCount(5);
    await expect(page.locator('.attn-weights li:not(.is-masked)')).toHaveCount(1);
    await expect(page.locator('.attn-top-target strong')).toContainText('A');
    await expect(page.locator('.attn-top-target strong')).toContainText('at 1.00');
    await expect(page.locator('.attn-detail__source')).toContainText('local');

    await page.locator('.sentence-token[data-token="held"]').click();
    await expect(page.locator('.attn-detail__source strong')).toContainText('held');
    await expect(page.locator('.attn-weights li.is-masked')).toHaveCount(3);
    await expect(page.locator('.sr-only[role="status"]').last()).toContainText('causal mask on');
  });
});

test.describe('Ledgerline — Weekly ledger', () => {
  test('validates and adds entries, persists, removes, resets and handles an empty week', async ({ page }) => {
    await page.goto('/demo/ledgerline', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('h1')).toHaveText('Ledgerline');
    await expect(page.locator('.demo-data-badge')).toContainText('Sample week · local demo · CNY');
    const total = page.locator('[data-ledger-total]');
    const entries = page.locator('.entry');
    const addButton = page.locator('[data-add-entry]');
    await expect(entries).toHaveCount(6);
    await expect(total).toHaveText('¥992.40');
    await expect(addButton).toBeDisabled();
    await expect(page.locator('.ledger-demo__reset')).toBeDisabled();

    await page.getByLabel('Description').fill('Coffee beans');
    await page.getByLabel('Amount (CNY)').fill('abc');
    await page.getByLabel('Amount (CNY)').blur();
    await expect(page.locator('.field--amount .field__error')).toContainText('positive number');
    await expect(addButton).toBeDisabled();

    await page.getByLabel('Amount (CNY)').fill('68.50');
    await page.getByLabel('Category', { exact: true }).selectOption('Food');
    await expect(addButton).toBeEnabled();
    await addButton.click();
    await expect(entries).toHaveCount(7);
    await expect(total).toHaveText('¥1,060.90');
    await expect(page.locator('.entry', { hasText: 'Coffee beans' })).toContainText('Food');
    await expect(page.locator('.entry', { hasText: 'Coffee beans' })).toContainText('¥68.50');
    await expect(page.locator('.ledger-demo__reset')).toBeEnabled();
    expect(await page.evaluate(() => localStorage.getItem('wat-ledger-demo-v1'))).toContain('Coffee beans');

    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('.entry')).toHaveCount(7);
    await expect(page.locator('[data-ledger-total]')).toHaveText('¥1,060.90');
    await page.getByRole('button', { name: 'Remove Coffee beans' }).click();
    await expect(page.locator('.entry')).toHaveCount(6);
    await expect(page.locator('[data-ledger-total]')).toHaveText('¥992.40');
    await expect(page.locator('.ledger-demo__reset')).toBeDisabled();

    // Invalid/empty draft stays disabled; over-budget math is visible.
    await page.getByLabel('Description').fill('Desk lamp');
    await page.getByLabel('Amount (CNY)').fill('900');
    await addButton.click();
    await expect(page.locator('[data-ledger-total]')).toHaveText('¥1,892.40');
    await expect(page.locator('.ledger-budget')).toContainText('Over by ¥392.40');
    await expect(page.locator('.ledger-budget')).toHaveClass(/is-over/);
    await page.locator('.ledger-demo__reset').click();
    await expect(page.locator('.entry')).toHaveCount(6);
    await expect(page.locator('[data-ledger-total]')).toHaveText('¥992.40');
    await expect(page.locator('.ledger-demo__reset')).toBeDisabled();

    for (let index = 0; index < 6; index += 1) {
      await page.locator('.entry__remove').first().click();
      await expect(page.locator('.entry')).toHaveCount(5 - index);
    }
    await expect(page.locator('.ledger-empty')).toBeVisible();
    await expect(page.locator('[data-ledger-total]')).toHaveText('¥0.00');
    await expect(page.locator('.ledger-bars__empty')).toBeVisible();
    await expect(page.locator('.ledger-demo__reset')).toBeEnabled();
    await page.locator('.ledger-demo__reset').click();
    await expect(page.locator('.entry')).toHaveCount(6);
    await expect(page.locator('[data-ledger-total]')).toHaveText('¥992.40');
  });

  test('category amounts can be adjusted by stepper, recompute the total and persist locally', async ({ page }) => {
    await page.goto('/demo/ledgerline', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const total = page.locator('[data-ledger-total]');
    const adjust = page.locator('.ledger-adjust');
    await expect(adjust).toBeVisible();
    await expect(adjust.locator('.ledger-adjust__row')).toHaveCount(5);
    await expect(total).toHaveText('¥992.40');
    await expect(page.locator('.ledger-demo__reset')).toBeDisabled();

    const studioRow = page.locator('.ledger-adjust__row[data-adjust-row="Studio"]');
    await expect(studioRow.locator('.ledger-adjust__amount')).toHaveText('¥520.00');
    await studioRow.locator('[data-adjust="increase"]').click();
    await expect(total).toHaveText('¥1,002.40');
    await expect(studioRow.locator('.ledger-adjust__amount')).toHaveText('¥530.00');
    await expect(page.locator('.ledger-demo__reset')).toBeEnabled();
    expect(await page.evaluate(() => localStorage.getItem('wat-ledger-demo-v1'))).toContain('530');

    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('[data-ledger-total]')).toHaveText('¥1,002.40');
    await expect(page.locator('.ledger-adjust__row[data-adjust-row="Studio"] .ledger-adjust__amount')).toHaveText(
      '¥530.00',
    );

    await page.locator('.ledger-adjust__row[data-adjust-row="Studio"] [data-adjust="decrease"]').click();
    await expect(page.locator('[data-ledger-total]')).toHaveText('¥992.40');
    await expect(page.locator('.ledger-adjust__row[data-adjust-row="Studio"] .ledger-adjust__amount')).toHaveText(
      '¥520.00',
    );
    await expect(page.locator('.ledger-demo__reset')).toBeDisabled();
  });
});

test.describe('Typefield — Type stage', () => {
  test('type, sliders, composition, shuffle, reset and copy settings all work', async ({ page }) => {
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/demo/typefield', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('h1')).toHaveText('Typefield');
    await expect(page.locator('.demo-data-badge')).toContainText('Local demo');
    const word = page.locator('[data-display-word]');
    const stage = page.locator('.type-demo__stage');
    const reset = page.locator('[data-type-reset]');
    const field = page.locator('#type-text');
    await expect(word).toHaveText('TYPE');
    await expect(reset).toBeDisabled();
    await expect(stage).toHaveAttribute('data-mode', 'still');

    await field.fill('FIELD');
    await expect(word).toHaveText('FIELD');
    await expect(reset).toBeEnabled();
    await page.locator('#type-size').fill('140');
    await expect(page.locator('output[for="type-size"]')).toHaveText('140px');
    expect(await stage.evaluate((node) => getComputedStyle(node).getPropertyValue('--type-size').trim())).toBe('140px');
    await page.locator('#type-weight').fill('700');
    await expect(page.locator('output[for="type-weight"]')).toHaveText('700');
    expect(await stage.evaluate((node) => getComputedStyle(node).getPropertyValue('--type-weight').trim())).toBe('700');
    await page.locator('#type-tracking').fill('4');
    await expect(page.locator('output[for="type-tracking"]')).toHaveText('+0.04em');
    expect(await stage.evaluate((node) => getComputedStyle(node).getPropertyValue('--type-tracking').trim())).toBe('0.04em');

    await page.locator('[data-type-shuffle]').click();
    await expect(stage).toHaveAttribute('data-mode', 'echo');
    await expect(stage.locator('.type-demo__ghost')).toHaveCount(2);
    await page.locator('[data-type-shuffle]').click();
    await expect(stage).toHaveAttribute('data-mode', 'tilt');
    await expect(stage.locator('.type-demo__ghost')).toHaveCount(0);
    const charTransform = await word.locator('span').first().evaluate((node) => getComputedStyle(node).transform);
    expect(charTransform).not.toBe('none');

    await page.getByRole('button', { name: 'Copy current settings' }).click();
    await expect(page.locator('.type-demo__copy-status')).toContainText(/copied/i);
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toContain('Word: FIELD');
    expect(clip).toContain('Composition: tilt');

    await reset.click();
    await expect(word).toHaveText('TYPE');
    await expect(field).toHaveValue('TYPE');
    await expect(stage).toHaveAttribute('data-mode', 'still');
    await expect(page.locator('output[for="type-size"]')).toHaveText('112px');
    await expect(page.locator('output[for="type-weight"]')).toHaveText('900');
    await expect(reset).toBeDisabled();

    await field.fill('');
    await expect(word).toHaveText('TYPE');
    await expect(page.locator('.type-demo__field-note')).toContainText('0/10');
  });
});

test.describe('404 and route fallback', () => {
  test('unknown demo and unknown path show the 404 page; palette can still recover to a section', async ({ page }) => {
    await page.goto('/demo/not-a-real-project', { waitUntil: 'networkidle' });
    await expect(page.locator('h1')).toHaveText('Wrong drawer.');
    await expect(page.getByRole('link', { name: /Back to register/i })).toBeVisible();

    await page.keyboard.press('Control+K');
    await page.locator('#palette-input').fill('index');
    await expect(page.locator('.palette__option').first()).toContainText('Project Index');
    await page.keyboard.press('Enter');
    await expect(page.locator('h1')).toHaveAttribute('aria-label', 'Ideas into systems.');
    await expect(page).toHaveURL(/#index$/);
    await expect(page.locator('.primary-nav__link', { hasText: 'Index' })).toHaveAttribute('aria-current', 'location');

    await page.goto('/this/path/is/not/filed', { waitUntil: 'networkidle' });
    await expect(page.locator('h1')).toHaveText('Wrong drawer.');
    await page.getByRole('link', { name: /Back to register/i }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('h1')).toHaveAttribute('aria-label', 'Ideas into systems.');
  });
});
