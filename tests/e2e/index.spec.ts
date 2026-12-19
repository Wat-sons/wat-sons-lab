import { test, expect } from '@playwright/test';
import { gotoHome, waitForDetailClosed } from './helpers';

test.beforeEach(async ({ page }) => {
  await gotoHome(page);
});

test('project index exposes all projects, computed counts, filters and search', async ({ page }) => {
  const index = page.locator('#index');
  await expect(index.locator('.index-card')).toHaveCount(5);
  await expect(page.locator('#index-results-count')).toHaveText('Showing 05 of 05 projects');
  await expect(index.getByRole('button', { name: /^ALL/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(index.getByRole('button', { name: /^TOOLS/ })).toContainText('02');
  await expect(index.getByRole('button', { name: /^AI & RESEARCH/ })).toContainText('01');
  await expect(index.getByRole('button', { name: /^COMPETITIVE PROGRAMMING/ })).toContainText('01');
  await expect(index.getByRole('button', { name: /^EXPERIMENTS/ })).toContainText('01');

  await index.getByRole('button', { name: /^TOOLS/ }).click();
  await expect(page).toHaveURL(/category=tools/);
  await expect(index.locator('.index-card')).toHaveCount(2);
  await expect(page.locator('#index-results-count')).toHaveText('Showing 02 of 05 projects');
  await expect(index.locator('.index-card__title')).toHaveText(['Flighty', 'Ledgerline']);
  await expect(index.getByRole('button', { name: /^TOOLS/ })).toHaveAttribute('aria-pressed', 'true');

  await index.getByLabel('Search projects').fill('ledger');
  await expect(page).toHaveURL(/category=tools/);
  await expect(page).toHaveURL(/q=ledger/);
  await expect(index.locator('.index-card')).toHaveCount(1);
  await expect(page.locator('#index-results-count')).toHaveText('Showing 01 of 05 projects');
  await expect(index.locator('.index-card__title')).toHaveText(['Ledgerline']);

  await index.getByRole('button', { name: /^AI & RESEARCH/ }).click();
  await expect(index.locator('.index-card')).toHaveCount(0);
  await expect(index.locator('.index-empty')).toBeVisible();
  await expect(page.locator('#index-results-count')).toHaveText('Showing 00 of 05 projects');
  await expect(index.locator('.index-empty__text')).toContainText('ledger');
  await expect(index.locator('.index-empty__text')).toContainText('AI & RESEARCH');

  await index.locator('.index-empty').getByRole('button', { name: /Clear filters/i }).click();
  await expect(index.locator('.index-card')).toHaveCount(5);
  await expect(page.locator('#index-results-count')).toHaveText('Showing 05 of 05 projects');
  await expect(index.getByLabel('Search projects')).toHaveValue('');
  await expect(page).not.toHaveURL(/category=|q=/);
});

test('search supports stack/keyword matching, clear button and empty state', async ({ page }) => {
  const index = page.locator('#index');
  const search = index.getByLabel('Search projects');
  await search.fill('localstorage');
  await expect(index.locator('.index-card__title')).toHaveText(['XCPC-VP-Tracker', 'Ledgerline']);
  await expect(index.locator('.index__clear')).toBeVisible();

  await search.fill('zzzz-no-file');
  await expect(index.locator('.index-card')).toHaveCount(0);
  await expect(index.locator('.index-empty__title')).toHaveText('No files match that brief.');
  await expect(index.locator('.index-empty__text')).toContainText('zzzz-no-file');
  await expect(index.locator('.index__clear')).toBeVisible();

  await index.getByRole('button', { name: 'Clear search' }).click();
  await expect(search).toHaveValue('');
  await expect(search).toBeFocused();
  await expect(index.locator('.index-card')).toHaveCount(5);

  await search.fill('atlas');
  await index.getByRole('button', { name: 'Clear search' }).click();
  await expect(index.locator('.index-card')).toHaveCount(5);
});

test('filters and search survive reload through URL query parameters', async ({ page }) => {
  await gotoHome(page, '/?category=experiments&q=type');
  const index = page.locator('#index');
  await expect(index.locator('.index-card')).toHaveCount(1);
  await expect(index.locator('.index-card__title')).toHaveText(['Typefield']);
  await expect(index.getByRole('button', { name: /^EXPERIMENTS/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(index.getByLabel('Search projects')).toHaveValue('type');
  await expect(page.locator('#index-results-count')).toHaveText('Showing 01 of 05 projects');

  await gotoHome(page, '/?category=not-real&q=fare');
  await expect(index.getByRole('button', { name: /^ALL/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(index.locator('.index-card')).toHaveCount(1);
  await expect(index.locator('.index-card__title')).toHaveText(['Flighty']);
});

test('opening a project from a filtered card preserves filters and returns to the card', async ({ page }) => {
  await gotoHome(page, '/?category=tools&q=ledger');
  const card = page.locator('.index-card__link').first();
  await card.scrollIntoViewIfNeeded();
  await card.click();
  await expect(page.locator('.detail')).toBeVisible();
  await expect(page.locator('#detail-title')).toHaveText('Ledgerline');
  await expect(page).toHaveURL(/category=tools/);
  await expect(page).toHaveURL(/q=ledger/);
  await expect(page).toHaveURL(/project=ledgerline/);

  await page.keyboard.press('Escape');
  await waitForDetailClosed(page);
  await expect(page).toHaveURL(/category=tools/);
  await expect(page).toHaveURL(/q=ledger/);
  await expect(page).not.toHaveURL(/project=/);
  await expect(page.locator('#index .index-card')).toHaveCount(1);
  await expect(card).toBeFocused();
});

test('the "/" shortcut focuses the index search when nothing is being edited', async ({ page }) => {
  await expect(page.locator('#index-search')).not.toBeFocused();
  await page.keyboard.press('/');
  await expect(page.locator('#index-search')).toBeFocused();
  await page.keyboard.type('flight');
  await expect(page.locator('#index-search')).toHaveValue('flight');
  await expect(page.locator('#index .index-card')).toHaveCount(1);
});
