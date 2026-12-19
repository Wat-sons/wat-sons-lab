import { test, expect } from '@playwright/test';
import { gotoHome, openPaletteFromHeader, waitForDetailClosed } from './helpers';

test.beforeEach(async ({ page }) => {
  await gotoHome(page);
});

test('Ctrl+K opens a command register with groups, hints and input focus; Escape closes and restores focus', async ({ page }) => {
  const trigger = page.locator('.site-header .palette-trigger');
  await page.keyboard.press('Control+K');
  const dialog = page.getByRole('dialog', { name: 'Command register' });
  await expect(dialog).toBeVisible();
  await expect(page.locator('#palette-input')).toBeFocused();
  await expect(page.locator('.palette__meta [role="status"]')).toHaveText('17 commands');
  await expect(page.locator('.palette__option')).toHaveCount(17);
  await expect(page.getByRole('listbox', { name: 'Commands' })).toBeVisible();
  for (const label of ['Register', 'Jump to', 'Source', 'Actions']) {
    await expect(dialog.locator('.palette__group-label').filter({ hasText: label })).toBeVisible();
  }
  await expect(dialog.locator('.palette__foot')).toContainText('Select');
  await expect(dialog.locator('.palette__foot')).toContainText('Open');
  await expect(dialog.locator('.palette__esc')).toBeVisible();
  await expect(page.locator('#page')).toHaveAttribute('inert', '');
  await page.screenshot({ path: 'test-results/palette-desktop.png' });

  await page.keyboard.press('Escape');
  await expect(page.locator('.palette')).toHaveCount(0);
  await expect(page.locator('#page')).not.toHaveAttribute('inert', '');
  await expect(trigger).toBeFocused();

  await trigger.click();
  await expect(dialog).toBeVisible();
  await page.mouse.click(24, 500);
  await expect(page.locator('.palette')).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('category chips filter projects and GitHub commands; arrows move selection; Enter opens the case', async ({ page }) => {
  await openPaletteFromHeader(page);
  const input = page.locator('#palette-input');
  const options = page.locator('.palette__option');
  await page.locator('[data-palette-category="tools"]').click();
  await expect(input).toBeFocused();
  await expect(page.locator('.palette__meta [role="status"]')).toHaveText('4 commands in TOOLS');
  await expect(options).toHaveCount(4);
  await expect(options.locator('.palette__option-title')).toHaveText([
    'Flightly',
    'Ledgerline',
    'GitHub repository — Flightly',
    'Source in this register — Ledgerline',
  ]);
  await expect(page.locator('[data-palette-category="tools"]')).toHaveAttribute('aria-pressed', 'true');

  await input.fill('ledger');
  await expect(page.locator('.palette__meta [role="status"]')).toHaveText('2 commands in TOOLS');
  await expect(options).toHaveCount(2);
  await expect(options.nth(0)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowDown');
  await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(input).toHaveAttribute('aria-activedescendant', 'palette-option-1');
  await page.keyboard.press('ArrowUp');
  await expect(options.nth(0)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('ArrowUp');
  await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Home');
  await expect(options.nth(0)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('End');
  await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Home');
  await page.keyboard.press('Enter');

  await expect(page.getByRole('dialog', { name: 'Ledgerline' })).toBeVisible();
  await expect(page).toHaveURL(/\/\?project=ledgerline$/);
  await expect(page.locator('.detail__close')).toBeFocused();
  await expect(page.locator('.palette')).toHaveCount(0);
});

test('searching a project and pressing Enter opens it; reopening starts clean', async ({ page }) => {
  await openPaletteFromHeader(page);
  await page.locator('#palette-input').fill('attention');
  await expect(page.locator('.palette__option-title')).toHaveText([
    'Attention Atlas',
    'Source in this register — Attention Atlas',
  ]);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Attention Atlas' })).toBeVisible();
  await expect(page).toHaveURL(/project=attention-atlas/);
  await page.keyboard.press('Escape');
  await waitForDetailClosed(page);
  await page.keyboard.press('Control+K');
  await expect(page.locator('#palette-input')).toHaveValue('');
  await expect(page.locator('.palette__option')).toHaveCount(17);
});

test('Jump to section closes the palette, scrolls, updates hash and current-area indicator', async ({ page }) => {
  await openPaletteFromHeader(page);
  await page.locator('#palette-input').fill('work');
  await expect(page.locator('.palette__option')).toHaveCount(2);
  await expect(page.locator('.palette__option').first()).toContainText('Selected Works');
  await expect(page.locator('.palette__option').first()).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Enter');
  await expect(page.locator('.palette')).toHaveCount(0);
  await expect(page).toHaveURL(/#work$/);
  await expect(page.locator('.primary-nav__link', { hasText: 'Work' })).toHaveAttribute('aria-current', 'location');
  await expect.poll(async () => page.evaluate(() => window.scrollY)).toBeGreaterThan(500);
});

test('source commands open the real repository in a new tab and close the palette', async ({ page }) => {
  await page.context().route('https://github.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/html', body: '<title>GitHub search — offline test stub</title><p>stub</p>' }),
  );
  await openPaletteFromHeader(page);
  await page.locator('#palette-input').fill('repository');
  await expect(page.locator('.palette__meta [role="status"]')).toHaveText('5 commands');
  await expect(page.locator('.palette__option')).toHaveCount(5);
  await expect(page.locator('.palette__option-title').first()).toHaveText('GitHub repository — Flightly');
  const popupPromise = page.waitForEvent('popup');
  await page.keyboard.press('Enter');
  const popup = await popupPromise;
  await expect.poll(() => popup.url(), { timeout: 8000 }).toBe('https://github.com/Wat-sons/flightly');
  await popup.close();
  await expect(page.locator('.palette')).toHaveCount(0);
  await expect(page.locator('.site-header .palette-trigger')).toBeFocused();
});

test('theme action toggles immediately and keeps the palette open with an updated label', async ({ page }) => {
  await openPaletteFromHeader(page);
  await page.locator('#palette-input').fill('theme');
  await expect(page.locator('.palette__option')).toHaveCount(1);
  await expect(page.locator('.palette__option-title')).toHaveText('Switch to dark theme');
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('.palette__option-title')).toHaveText('Switch to light theme');
  await expect(page.locator('.palette')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('wat-theme'))).toBe('dark');
  await page.keyboard.press('Escape');
  await expect(page.locator('.palette')).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('empty state is explicit and resettable; Enter is a no-op when nothing matches', async ({ page }) => {
  await openPaletteFromHeader(page);
  const input = page.locator('#palette-input');
  await input.fill('zzzz');
  await expect(page.locator('.palette__meta [role="status"]')).toHaveText('No commands found');
  await expect(page.locator('.palette__empty')).toBeVisible();
  await expect(page.locator('.palette__empty-title')).toHaveText('No commands found for “zzzz”.');
  await expect(page.locator('.palette__option')).toHaveCount(0);
  expect(await page.locator('#palette-input').getAttribute('aria-activedescendant')).toBeNull();
  await page.keyboard.press('Enter');
  await expect(page.locator('.palette')).toBeVisible();
  await expect(page.locator('.detail')).toHaveCount(0);

  await page.locator('[data-palette-category="experiments"]').click();
  await input.fill('flightly');
  await expect(page.locator('.palette__empty-title')).toHaveText('No commands found for “flightly”.');
  await expect(page.locator('.palette__empty-text')).toContainText('EXPERIMENTS');
  await page.getByRole('button', { name: 'Reset menu' }).click();
  await expect(input).toHaveValue('');
  await expect(input).toBeFocused();
  await expect(page.locator('[data-palette-category="all"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.palette__option')).toHaveCount(17);
});

test('Tab is trapped in the palette and real controls cycle in order', async ({ page }) => {
  await openPaletteFromHeader(page);
  for (let index = 0; index < 14; index += 1) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => Boolean(document.activeElement?.closest('.palette')))).toBe(true);
  }
  for (let index = 0; index < 10; index += 1) {
    await page.keyboard.press('Shift+Tab');
    expect(await page.evaluate(() => Boolean(document.activeElement?.closest('.palette')))).toBe(true);
  }
  // Clicking a chip returns focus to the search field so arrows/Enter keep working.
  await page.locator('[data-palette-category="ai-research"]').click();
  await expect(page.locator('#palette-input')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('.palette__option').nth(1)).toHaveAttribute('aria-selected', 'true');
});

test('the palette is global: it opens on a demo, opens a project, and jumps to a home section', async ({ page }) => {
  await page.goto('/demo/flightly', { waitUntil: 'networkidle' });
  await page.keyboard.press('Control+K');
  await expect(page.locator('.palette')).toBeVisible();
  await expect(page.locator('#palette-input')).toBeFocused();
  await page.locator('#palette-input').fill('attention');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/\?project=attention-atlas$/);
  await expect(page.getByRole('dialog', { name: 'Attention Atlas' })).toBeVisible();
  await page.keyboard.press('Escape');
  await waitForDetailClosed(page);

  await page.keyboard.press('Control+K');
  await page.locator('#palette-input').fill('notes');
  await expect(page.locator('.palette__option')).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#notes$/);
  await expect(page.locator('.primary-nav__link', { hasText: 'Notes' })).toHaveAttribute('aria-current', 'location');
});

test('Command+K (metaKey path, used on macOS) opens the same palette', async ({ page }) => {
  await page.evaluate(() => {
    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true, cancelable: true }),
    );
  });
  await expect(page.locator('.palette')).toBeVisible();
  await expect(page.locator('#palette-input')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('.palette')).toHaveCount(0);
});
