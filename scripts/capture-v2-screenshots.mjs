import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

/**
 * V2 evidence screenshots. Run against the dev server on :4321:
 *   node scripts/capture-v2-screenshots.mjs
 * Output: docs/screenshots/v2/
 */
const BASE = 'http://127.0.0.1:4321';
const OUT = path.resolve('docs/screenshots/v2');
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];

async function open(locale, viewport, mobile = false) {
  const context = await browser.newContext({
    locale,
    viewport,
    isMobile: mobile,
    hasTouch: mobile,
    colorScheme: 'light',
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(String(error)));
  return { context, page };
}

async function ready(page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(550);
}

async function shot(page, name, options = {}) {
  const target = path.join(OUT, name);
  await page.screenshot({ path: target, ...options });
  console.log('saved', name);
}

// ── English desktop ──────────────────────────────────────────────────────
{
  const { context, page } = await open('en-US', { width: 1440, height: 1000 });
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await ready(page);
  await shot(page, '01-home-hero.png');

  await page.locator('#work').scrollIntoViewIfNeeded();
  await ready(page);
  await shot(page, '02-works-projects.png');
  await page.locator('.works__group--lab .works__group-head').scrollIntoViewIfNeeded();
  await ready(page);
  await shot(page, '03-works-labs.png');

  // Operated preview plates (hover wakes the plates so the animation state is captured too).
  await page.locator('#work-flightly').scrollIntoViewIfNeeded();
  await page.locator('#work-flightly [data-route-id="pvg-sin"]').click();
  await ready(page);
  await page.locator('#work-flightly').screenshot({ path: path.join(OUT, '04-preview-flightly.png') });
  console.log('saved 04-preview-flightly.png');

  const plates = [
    ['xcpc-vp-tracker', '05-preview-xcpc.png', async (card) => {
      await card.locator('.xcpc__cell').nth(0).click();
    }],
    ['attention-atlas', '06-preview-attention.png', async (card) => {
      await card.locator('[data-token-chip="window"]').click();
    }],
    ['ledgerline', '07-preview-ledger.png', async (card) => {
      await card.locator('.ledger__row[data-category="Studio"] [data-adjust="increase"]').click();
    }],
    ['typefield', '08-preview-typefield.png', async (card) => {
      await card.locator('[data-preview-control="weight"]').fill('600');
      await card.locator('[data-mode-chip="echo"]').click();
    }],
  ];
  for (const [slug, file, act] of plates) {
    const card = page.locator(`#work-${slug}`);
    await card.scrollIntoViewIfNeeded();
    await card.locator('.work-card__copy').hover();
    await ready(page);
    await act(card);
    await ready(page);
    await card.screenshot({ path: path.join(OUT, file) });
    console.log('saved', file);
  }

  // Project index with the new kind filter engaged.
  await page.locator('#index').scrollIntoViewIfNeeded();
  await page.locator('#index [data-kind-filter="project"]').click();
  await ready(page);
  await shot(page, '09-index-kind-filter.png');
  await page.locator('#index [data-kind-filter="all"]').click();

  // Real project detail with GitHub signals (live when the public API allows; snapshot otherwise).
  await page.goto(BASE + '/?project=flightly', { waitUntil: 'networkidle' });
  await ready(page);
  await page.waitForFunction(
    () => {
      const source = document.querySelector('[data-github-panel]')?.getAttribute('data-github-source');
      return source && source !== 'loading';
    },
    null,
    { timeout: 9000 },
  ).catch(() => {});
  await ready(page);
  await shot(page, '10-detail-flightly.png');
  console.log(
    'GitHub signal in screenshot:',
    await page.locator('[data-github-panel]').getAttribute('data-github-source'),
  );

  // Lab experiment detail.
  await page.goto(BASE + '/?project=ledgerline', { waitUntil: 'networkidle' });
  await ready(page);
  await shot(page, '11-detail-ledgerline-lab.png');

  // Command palette (new groups and source commands).
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await ready(page);
  await page.keyboard.press('Control+K');
  await page.waitForTimeout(450);
  await shot(page, '12-command-palette.png');
  await context.close();
}

// ── Chinese desktop ─────────────────────────────────────────────────────
{
  const { context, page } = await open('zh-CN', { width: 1440, height: 1000 });
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await ready(page);
  await shot(page, '13-home-zh.png');
  await page.locator('#work').scrollIntoViewIfNeeded();
  await ready(page);
  await shot(page, '14-works-zh.png');
  await page.goto(BASE + '/?project=flightly', { waitUntil: 'networkidle' });
  await ready(page);
  await page.waitForFunction(
    () => {
      const source = document.querySelector('[data-github-panel]')?.getAttribute('data-github-source');
      return source && source !== 'loading';
    },
    null,
    { timeout: 9000 },
  ).catch(() => {});
  await ready(page);
  await shot(page, '15-detail-zh.png');
  await context.close();
}

// ── Chinese mobile ──────────────────────────────────────────────────────
{
  const { context, page } = await open('zh-CN', { width: 390, height: 844 }, true);
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await ready(page);
  await page.locator('#work-flightly').scrollIntoViewIfNeeded();
  await ready(page);
  await shot(page, '16-mobile-works-zh.png');
  await page.goto(BASE + '/?project=flightly', { waitUntil: 'networkidle' });
  await ready(page);
  await shot(page, '17-mobile-detail-zh.png');
  await context.close();
}

await browser.close();
console.log(`pageerrors: ${errors.length}`);
if (errors.length) console.log(errors.slice(0, 5));
process.exitCode = errors.length ? 1 : 0;
