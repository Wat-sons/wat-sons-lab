import { test, expect } from '@playwright/test';
import { gotoHome, openPaletteFromHeader, waitForDetailClosed } from './helpers';

test.beforeEach(async ({ page }) => {
  await gotoHome(page);
});

const SOURCE_COMMANDS = [
  { title: 'GitHub repository — Flightly', url: 'https://github.com/Wat-sons/flightly' },
  {
    title: 'Source in parent repository — Study Archive',
    url: 'https://github.com/Wat-sons/Wat-sons.github.io/tree/main/quiz',
  },
  { title: 'GitHub repository — XCPC-VP-Tracker', url: 'https://github.com/Wat-sons/XCPC-VP-Tracker' },
  { title: 'GitHub repository — Food Price Radar', url: 'https://github.com/Wat-sons/deal-radar' },
  {
    title: 'Source in this register — Attention Atlas',
    url: 'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/AttentionDemo.tsx',
  },
  {
    title: 'Source in this register — Ledgerline',
    url: 'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/LedgerDemo.tsx',
  },
  {
    title: 'Source in this register — Typefield',
    url: 'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/TypefieldDemo.tsx',
  },
  {
    title: 'GitHub repository — Data-Driven Homepage',
    url: 'https://github.com/Wat-sons/Wat-sons.github.io',
  },
];

test('Ctrl+K opens a 23-command register with four groups, discipline chips and input focus; Escape and backdrop restore focus', async ({ page }, testInfo) => {
  const trigger = page.locator('.site-header .palette-trigger');
  await page.keyboard.press('Control+K');
  const dialog = page.getByRole('dialog', { name: 'Command register' });
  await expect(dialog).toBeVisible();
  await expect(page.locator('#palette-input')).toBeFocused();
  await expect(page.locator('.palette__meta [role="status"]')).toHaveText('23 commands');
  await expect(page.locator('.palette__option')).toHaveCount(23);
  await expect(page.getByRole('listbox', { name: 'Commands' })).toBeVisible();

  for (const [id, label, count] of [
    ['projects', 'Register', '08'],
    ['jump', 'Jump to', '05'],
    ['github', 'Source', '08'],
    ['actions', 'Actions', '02'],
  ] as const) {
    const group = dialog.locator('.palette__group').filter({ has: page.locator(`#palette-group-${id}`) });
    await expect(group).toBeVisible();
    await expect(group.locator('.palette__group-label')).toHaveText(label);
    await expect(group.locator('.palette__group-count')).toHaveText(count);
    await expect(group.locator('.palette__option')).toHaveCount(Number(count));
  }

  const chips = page.locator('[data-palette-category]');
  await expect(chips).toHaveCount(5);
  expect(await chips.evaluateAll((els) => els.map((el) => el.getAttribute('data-palette-category')))).toEqual([
    'all',
    'monitoring',
    'learning',
    'lab',
    'archive',
  ]);
  for (const [category, label, count] of [
    ['all', 'ALL', '08'],
    ['monitoring', 'MONITORING & DATA', '02'],
    ['learning', 'LEARNING & COMPETITION', '02'],
    ['lab', 'LAB & INTERFACE', '03'],
    ['archive', 'ARCHIVE', '01'],
  ] as const) {
    const chip = page.locator(`[data-palette-category="${category}"]`);
    await expect(chip).toContainText(label);
    await expect(chip.locator('.palette-chip__count')).toHaveText(count);
  }
  await expect(page.locator('[data-palette-category="all"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(dialog.locator('.palette__filters')).toHaveAttribute('aria-label', 'Filter commands by discipline');
  await expect(page.locator('#palette-input')).toHaveAttribute(
    'placeholder',
    'Search projects, sections, or “github”…',
  );
  await expect(dialog.locator('.palette__foot')).toContainText('Select');
  await expect(dialog.locator('.palette__foot')).toContainText('Open');
  await expect(dialog.locator('.palette__foot')).toContainText('Filters');
  await expect(dialog.locator('.palette__esc')).toBeVisible();
  await expect(page.locator('#page')).toHaveAttribute('inert', '');
  await page.screenshot({ path: testInfo.outputPath('palette-desktop.png') });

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

test('discipline chips filter Register and Source commands; arrows move selection; Enter opens the case', async ({ page }) => {
  await openPaletteFromHeader(page);
  const input = page.locator('#palette-input');
  const options = page.locator('.palette__option');
  await page.locator('[data-palette-category="lab"]').click();
  await expect(input).toBeFocused();
  await expect(page.locator('.palette__meta [role="status"]')).toHaveText('6 commands in LAB & INTERFACE');
  await expect(options).toHaveCount(6);
  await expect(options.locator('.palette__option-title')).toHaveText([
    'Attention Atlas',
    'Ledgerline',
    'Typefield',
    'Source in this register — Attention Atlas',
    'Source in this register — Ledgerline',
    'Source in this register — Typefield',
  ]);
  await expect(page.locator('[data-palette-category="lab"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-palette-category="all"]')).toHaveAttribute('aria-pressed', 'false');
  // A discipline narrows the register and sources; jump and actions are only available under ALL.
  await expect(page.locator('.palette__group-label')).toHaveText(['Register', 'Source']);
  await expect(page.locator('.palette__group-count')).toHaveText(['03', '03']);

  await input.fill('ledger');
  await expect(page.locator('.palette__meta [role="status"]')).toHaveText('2 commands in LAB & INTERFACE');
  await expect(options).toHaveCount(2);
  await expect(options.locator('.palette__option-title')).toHaveText([
    'Ledgerline',
    'Source in this register — Ledgerline',
  ]);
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

test('the five discipline chips partition the 23 commands by V2.5 desk', async ({ page }) => {
  await openPaletteFromHeader(page);
  const status = page.locator('.palette__meta [role="status"]');
  const titles = page.locator('.palette__option-title');
  const chip = (id: string) => page.locator(`[data-palette-category="${id}"]`);

  await chip('monitoring').click();
  await expect(status).toHaveText('4 commands in MONITORING & DATA');
  await expect(titles).toHaveText([
    'Flightly',
    'Food Price Radar',
    'GitHub repository — Flightly',
    'GitHub repository — Food Price Radar',
  ]);

  await chip('learning').click();
  await expect(status).toHaveText('4 commands in LEARNING & COMPETITION');
  await expect(titles).toHaveText([
    'Study Archive',
    'XCPC-VP-Tracker',
    'Source in parent repository — Study Archive',
    'GitHub repository — XCPC-VP-Tracker',
  ]);

  await chip('archive').click();
  await expect(status).toHaveText('2 commands in ARCHIVE');
  await expect(titles).toHaveText([
    'Data-Driven Homepage',
    'GitHub repository — Data-Driven Homepage',
  ]);

  await chip('all').click();
  await expect(status).toHaveText('23 commands');
  await expect(titles).toHaveCount(23);
  await expect(chip('all')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#palette-input')).toBeFocused();
});

test('searching a project and pressing Enter opens it; reopening starts clean', async ({ page }) => {
  await openPaletteFromHeader(page);
  const input = page.locator('#palette-input');
  // The seven-letter legacy spelling still finds the canonical Flightly entry and its source.
  await input.fill('flighty');
  await expect(page.locator('.palette__option-title')).toHaveText(['Flightly', 'GitHub repository — Flightly']);
  await expect(page.locator('.palette__meta [role="status"]')).toHaveText('2 commands');

  // "attention" matches the project, the Experiments jump (section keyword) and the in-register source.
  await input.fill('attention');
  await expect(page.locator('.palette__meta [role="status"]')).toHaveText('3 commands');
  await expect(page.locator('.palette__option-title')).toHaveText([
    'Attention Atlas',
    'Experiments',
    'Source in this register — Attention Atlas',
  ]);
  await expect(page.locator('.palette__option').first()).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Attention Atlas' })).toBeVisible();
  await expect(page).toHaveURL(/project=attention-atlas/);
  await page.keyboard.press('Escape');
  await waitForDetailClosed(page);
  await page.keyboard.press('Control+K');
  await expect(page.locator('#palette-input')).toHaveValue('');
  await expect(page.locator('.palette__meta [role="status"]')).toHaveText('23 commands');
  await expect(page.locator('.palette__option')).toHaveCount(23);
  await expect(page.locator('[data-palette-category="all"]')).toHaveAttribute('aria-pressed', 'true');
});

test('Jump to section closes the palette, scrolls, updates hash and the current-area indicator', async ({ page }) => {
  await openPaletteFromHeader(page);
  const input = page.locator('#palette-input');
  // "work" now matches the whole register plus the Selected Works jump and one source, so it is not a jump-only query.
  await input.fill('work');
  await expect(page.locator('.palette__meta [role="status"]')).toHaveText('10 commands');
  await expect(page.locator('.palette__option')).toHaveCount(10);
  await expect(page.locator('.palette__option-title').first()).toHaveText('Flightly');
  await expect(page.locator('.palette__group:has(#palette-group-jump) .palette__option-title')).toHaveText([
    'Selected Works',
  ]);

  await input.fill('notes');
  await expect(page.locator('.palette__meta [role="status"]')).toHaveText('1 command');
  await expect(page.locator('.palette__option')).toHaveCount(1);
  await expect(page.locator('.palette__option-title')).toHaveText('Field Notes');
  await expect(page.locator('.palette__option').first()).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Enter');
  await expect(page.locator('.palette')).toHaveCount(0);
  await expect(page).toHaveURL(/#notes$/);
  await expect(page.locator('.primary-nav__link', { hasText: 'Notes' })).toHaveAttribute('aria-current', 'location');
  await expect.poll(async () => page.evaluate(() => window.scrollY)).toBeGreaterThan(500);
});

test('all eight source commands open their real repository in a new tab and close the palette', async ({ page }) => {
  // Eight popup round-trips can exceed the default 35s budget on a loaded test host.
  test.setTimeout(120_000);
  await page.context().route('https://github.com/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'text/html',
      body: '<title>GitHub search — offline test stub</title><p>stub</p>',
    }),
  );
  const trigger = page.locator('.site-header .palette-trigger');

  for (let position = 0; position < SOURCE_COMMANDS.length; position += 1) {
    const expected = SOURCE_COMMANDS[position];
    await openPaletteFromHeader(page);
    const input = page.locator('#palette-input');
    await input.fill('repository');
    await expect(page.locator('.palette__meta [role="status"]')).toHaveText('8 commands');
    await expect(page.locator('.palette__option')).toHaveCount(8);
    await expect(page.locator('.palette__option-title')).toHaveText(SOURCE_COMMANDS.map((item) => item.title));
    await expect(page.locator('.palette__option').nth(position).locator('.palette__option-title')).toHaveText(
      expected.title,
    );

    const popupPromise = page.waitForEvent('popup');
    if (position === 0) {
      await page.keyboard.press('Enter');
    } else {
      await page.locator('.palette__option').nth(position).click();
    }
    const popup = await popupPromise;
    await expect.poll(() => popup.url(), { timeout: 8000 }).toBe(expected.url);
    await popup.close();
    await expect(page.locator('.palette')).toHaveCount(0);
    await expect(trigger).toBeFocused();
  }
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

test('language action switches the interface and keeps the palette open with an updated label', async ({ page }) => {
  await openPaletteFromHeader(page);
  await page.locator('#palette-input').fill('language');
  const action = page.locator('[data-palette-option="action-locale"]');
  await expect(action).toBeVisible();
  await expect(action.locator('.palette__option-title')).toHaveText('切换到中文');
  await action.click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(page.locator('html')).toHaveAttribute('data-locale', 'zh');
  expect(await page.evaluate(() => localStorage.getItem('wat-locale'))).toBe('zh');
  await expect(page.locator('.palette')).toBeVisible();
  await expect(action.locator('.palette__option-title')).toHaveText('Switch to English');
  await page.keyboard.press('Escape');
  await expect(page.locator('.palette')).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('data-locale', 'zh');
});

test('empty state is explicit and resettable; Enter is a no-op when nothing matches', async ({ page }) => {
  await openPaletteFromHeader(page);
  const input = page.locator('#palette-input');
  await input.fill('zzzz');
  await expect(page.locator('.palette__meta [role="status"]')).toHaveText('No commands found');
  await expect(page.locator('.palette__empty')).toBeVisible();
  await expect(page.locator('.palette__empty-title')).toHaveText('No commands found for “zzzz”.');
  await expect(page.locator('.palette__empty-text')).toContainText('Try a project name');
  await expect(page.locator('.palette__option')).toHaveCount(0);
  expect(await page.locator('#palette-input').getAttribute('aria-activedescendant')).toBeNull();
  await page.keyboard.press('Enter');
  await expect(page.locator('.palette')).toBeVisible();
  await expect(page.locator('.detail')).toHaveCount(0);

  // The old V2 chips are gone; the new LAB & INTERFACE chip produces the empty state.
  await expect(page.locator('[data-palette-category="experiments"]')).toHaveCount(0);
  await expect(page.locator('[data-palette-category="ai-research"]')).toHaveCount(0);
  await page.locator('[data-palette-category="lab"]').click();
  await input.fill('flighty');
  await expect(page.locator('.palette__meta [role="status"]')).toHaveText('No commands found');
  await expect(page.locator('.palette__empty-title')).toHaveText('No commands found for “flighty”.');
  await expect(page.locator('.palette__empty-text')).toContainText('LAB & INTERFACE');
  await page.getByRole('button', { name: 'Reset menu' }).click();
  await expect(input).toHaveValue('');
  await expect(input).toBeFocused();
  await expect(page.locator('[data-palette-category="all"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.palette__option')).toHaveCount(23);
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
  await page.locator('[data-palette-category="lab"]').click();
  await expect(page.locator('#palette-input')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('.palette__option').nth(1)).toHaveAttribute('aria-selected', 'true');
});

test('the palette is global: it opens on a demo, opens a project, and jumps to a home section', async ({ page }) => {
  await page.goto('/demo/flighty', { waitUntil: 'networkidle' });
  await expect(page).toHaveURL(/\/demo\/flightly$/);
  await page.keyboard.press('Control+K');
  await expect(page.locator('.palette')).toBeVisible();
  await expect(page.locator('#palette-input')).toBeFocused();
  await page.locator('#palette-input').fill('attention');
  await expect(page.locator('.palette__option')).toHaveCount(3);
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

test.describe('Chinese command register', () => {
  test.use({ locale: 'zh-CN' });

  test('opens in Chinese with translated groups, source commands and actions', async ({ page }) => {
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    await expect(page.locator('html')).toHaveAttribute('data-locale', 'zh');
    await openPaletteFromHeader(page);
    await expect(page.locator('.palette__meta [role="status"]')).toHaveText('23 条命令');
    await expect(page.locator('.palette__option')).toHaveCount(23);
    await expect(page.locator('.palette__group-label')).toHaveText(['登记表', '跳转', '源码', '操作']);
    await expect(page.locator('.palette__group-count')).toHaveText(['08', '05', '08', '02']);
    for (const [category, label, count] of [
      ['all', '全部', '08'],
      ['monitoring', '监测与数据', '02'],
      ['learning', '学习与竞赛', '02'],
      ['lab', '实验与界面', '03'],
      ['archive', '档案', '01'],
    ] as const) {
      const chip = page.locator(`[data-palette-category="${category}"]`);
      await expect(chip).toContainText(label);
      await expect(chip.locator('.palette-chip__count')).toHaveText(count);
    }

    const input = page.locator('#palette-input');
    await input.fill('源码');
    await expect(page.locator('.palette__meta [role="status"]')).toHaveText('8 条命令');
    await expect(page.locator('.palette__option-title')).toHaveText([
      'GitHub 仓库 — Flightly',
      '父仓库源码 — Study Archive',
      'GitHub 仓库 — XCPC-VP-Tracker',
      'GitHub 仓库 — Food Price Radar',
      '本站源码 — Attention Atlas',
      '本站源码 — Ledgerline',
      '本站源码 — Typefield',
      'GitHub 仓库 — Data-Driven Homepage',
    ]);

    await page.locator('[data-palette-category="all"]').click();
    await input.fill('主题');
    await expect(page.locator('.palette__option')).toHaveCount(1);
    await expect(page.locator('.palette__option-title')).toHaveText('切换到深色主题');
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('.palette__option-title')).toHaveText('切换到浅色主题');
    await expect(page.locator('.palette')).toBeVisible();

    await input.fill('zzzz');
    await expect(page.locator('.palette__meta [role="status"]')).toHaveText('没有找到命令');
    await expect(page.locator('.palette__empty-title')).toHaveText('没有找到与「zzzz」匹配的命令。');
    await page.getByRole('button', { name: '重置菜单' }).click();
    await expect(input).toHaveValue('');
    await expect(input).toBeFocused();
    await expect(page.locator('[data-palette-category="all"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.palette__option')).toHaveCount(23);
  });
});
