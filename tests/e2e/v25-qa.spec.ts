import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

/**
 * Regressions from the Task 04 final QA pass:
 * - phone XCPC matrix reflows 8×4 → 4×8 so every tile clears 44px;
 * - axe contrast on the Typefield stage and the release log in reduced motion;
 * - WCAG 2.5.8 24px minimum for compact desktop controls.
 */
test.describe('V2.5 QA regressions', () => {
  test('375px XCPC matrix uses four columns, 32 large tiles and row-aware keyboard navigation', async ({ browser }) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      baseURL: 'http://127.0.0.1:4321',
      viewport: { width: 375, height: 812 },
      locale: 'en-US',
      hasTouch: true,
      isMobile: true,
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    await page.goto('/', { waitUntil: 'networkidle' });
    const card = page.locator('#work-xcpc-vp-tracker');
    await card.scrollIntoViewIfNeeded();

    await expect(card.locator('.xcpc__cell')).toHaveCount(32);
    await expect(card.locator('.xcpc__col-labels span')).toHaveText(['A', 'B', 'C', 'D']);
    const sizes = await card.locator('.xcpc__cell').evaluateAll((cells) =>
      cells.map((cell) => {
        const rect = cell.getBoundingClientRect();
        return { width: rect.width, height: rect.height };
      }),
    );
    expect(Math.min(...sizes.map((size) => size.width))).toBeGreaterThanOrEqual(44);
    expect(Math.min(...sizes.map((size) => size.height))).toBeGreaterThanOrEqual(44);

    const first = card.locator('.xcpc__cell').nth(0);
    const tile5 = card.locator('.xcpc__cell').nth(4);
    await expect(first).toHaveAttribute('data-solved', 'false');
    await expect(tile5).toHaveAttribute('data-solved', 'true');
    await first.tap();
    await expect(first).toHaveAttribute('data-solved', 'true');

    await first.focus();
    await page.keyboard.press('ArrowDown');
    await expect(tile5).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(tile5).toHaveAttribute('data-solved', 'false');

    const layout = await page.evaluate(() => ({
      docW: document.documentElement.scrollWidth,
      clientW: document.documentElement.clientWidth,
    }));
    expect(layout.docW).toBeLessThanOrEqual(layout.clientW + 1);
    await context.close();
  });

  test('reduced-motion home and Typefield detail pass axe; desktop compact controls clear 24px', async ({ browser }) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      baseURL: 'http://127.0.0.1:4321',
      viewport: { width: 1440, height: 1000 },
      locale: 'en-US',
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    let result = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(result.violations, result.violations.map((item) => item.id).join(', ')).toEqual([]);

    const interactive = await page
      .locator('a[href], button, input:not([type="hidden"]), select, [role="button"], [role="slider"]')
      .evaluateAll((elements) =>
        elements
          .filter((element) => {
            const style = getComputedStyle(element);
            const rect = element.getBoundingClientRect();
            return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
          })
          .map((element) => {
            const rect = element.getBoundingClientRect();
            return { width: rect.width, height: rect.height, cls: String(element.className).slice(0, 40) };
          }),
      );
    const undersized = interactive.filter((item) => item.width < 24 || item.height < 24);
    expect(undersized).toEqual([]);

    await page.goto('/?project=typefield', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    result = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(result.violations, result.violations.map((item) => item.id).join(', ')).toEqual([]);
    await context.close();
  });
});
