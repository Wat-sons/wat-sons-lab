import { chromium } from '@playwright/test';
import { mkdir, readdir, rm } from 'node:fs/promises';
import path from 'node:path';

const base = process.env.BASE_URL ?? 'http://127.0.0.1:4321';
const outDir = path.resolve('docs/screenshots');
await mkdir(outDir, { recursive: true });
for (const name of await readdir(outDir)) {
  if (name.endsWith('.png')) await rm(path.join(outDir, name));
}
const zhDir = path.join(outDir, 'zh');
await mkdir(zhDir, { recursive: true });
for (const name of await readdir(zhDir)) {
  if (name.endsWith('.png')) await rm(path.join(zhDir, name));
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const errors = [];

async function waitReady(page) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
}

async function scrollThrough(page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 680) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(170);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
}

async function sectionShot(page, selector, filename, extra) {
  await page.locator(selector).scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  if (extra) await extra();
  await page.screenshot({ path: path.join(outDir, filename) });
  console.log('captured', filename);
}

// ── Desktop ─────────────────────────────────────────────────────────────
const desktop = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
const page = await desktop.newPage();
page.on('pageerror', (error) => errors.push(`desktop: ${error.message}`));
await page.goto(base + '/', { waitUntil: 'networkidle' });
await waitReady(page);
await page.waitForTimeout(1000);
await page.screenshot({ path: path.join(outDir, '01-home-hero-desktop.png') });
console.log('captured 01-home-hero-desktop.png');

await scrollThrough(page);
await page.screenshot({ path: path.join(outDir, '02-home-fullpage.png'), fullPage: true });
console.log('captured 02-home-fullpage.png');

await sectionShot(page, '#work', '03-selected-works-hover.png', async () => {
  await page.locator('#work-flighty .work-card__copy').hover();
  await page.waitForTimeout(1000);
});
await sectionShot(page, '#index', '04-project-index.png');
await sectionShot(page, '#notes', '05-field-notes.png');
await sectionShot(page, '#colophon', '06-colophon.png');

await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(450);
await page.locator('.site-header .palette-trigger').click();
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(outDir, '07-command-palette.png') });
console.log('captured 07-command-palette.png');
await page.keyboard.press('Escape');
await page.waitForTimeout(350);

await page.locator('#work-title-flighty a').scrollIntoViewIfNeeded();
await page.locator('#work-title-flighty a').click();
await page.waitForTimeout(900);
await page.screenshot({ path: path.join(outDir, '08-case-file-flighty.png') });
console.log('captured 08-case-file-flighty.png');
await page.keyboard.press('Escape');
await page.waitForTimeout(650);

for (const slug of ['flighty', 'xcpc-vp-tracker', 'attention-atlas', 'ledgerline', 'typefield']) {
  await page.goto(`${base}/demo/${slug}`, { waitUntil: 'networkidle' });
  await waitReady(page);
  await page.screenshot({ path: path.join(outDir, `09-demo-${slug}.png`), fullPage: true });
  console.log('captured', `09-demo-${slug}.png`);
}
await desktop.close();

// ── Dark preference ─────────────────────────────────────────────────────
const dark = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
  colorScheme: 'dark',
});
const darkPage = await dark.newPage();
darkPage.on('pageerror', (error) => errors.push(`dark: ${error.message}`));
await darkPage.goto(base + '/', { waitUntil: 'networkidle' });
await waitReady(darkPage);
await darkPage.waitForTimeout(1000);
await darkPage.screenshot({ path: path.join(outDir, '10-home-hero-dark.png') });
console.log('captured 10-home-hero-dark.png');
await sectionShot(darkPage, '#work', '11-selected-works-dark.png', async () => {
  await darkPage.locator('#work-attention-atlas .work-card__copy').hover();
  await darkPage.waitForTimeout(1000);
});
await sectionShot(darkPage, '#index', '12-project-index-dark.png');
await dark.close();

// ── Mobile + touch ──────────────────────────────────────────────────────
const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
  deviceScaleFactor: 2,
});
const mobilePage = await mobile.newPage();
mobilePage.on('pageerror', (error) => errors.push(`mobile: ${error.message}`));
await mobilePage.goto(base + '/', { waitUntil: 'networkidle' });
await waitReady(mobilePage);
await mobilePage.waitForTimeout(900);
await mobilePage.screenshot({ path: path.join(outDir, '13-home-hero-mobile.png') });
console.log('captured 13-home-hero-mobile.png');

await mobilePage.locator('#work').scrollIntoViewIfNeeded();
await mobilePage.waitForTimeout(650);
await mobilePage.locator('#work-flighty').evaluate((node) => node.scrollIntoView({ block: 'center' }));
await mobilePage.waitForTimeout(800);
await mobilePage.screenshot({ path: path.join(outDir, '14-selected-works-mobile.png') });
console.log('captured 14-selected-works-mobile.png');

await mobilePage.locator('.site-header .palette-trigger').tap();
await mobilePage.waitForTimeout(500);
await mobilePage.screenshot({ path: path.join(outDir, '15-command-palette-mobile.png') });
console.log('captured 15-command-palette-mobile.png');
await mobilePage.locator('#palette-input').fill('atlas');
await mobilePage.locator('.palette__option').first().tap();
await mobilePage.waitForTimeout(950);
await mobilePage.screenshot({ path: path.join(outDir, '16-case-file-mobile.png') });
console.log('captured 16-case-file-mobile.png');
await mobile.close();

// ── 404 ─────────────────────────────────────────────────────────────────
const extra = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const notFound = await extra.newPage();
await notFound.goto(base + '/demo/not-filed', { waitUntil: 'networkidle' });
await waitReady(notFound);
await notFound.screenshot({ path: path.join(outDir, '17-not-found.png') });
console.log('captured 17-not-found.png');
await extra.close();

// ── Simplified Chinese (zh-CN) ──────────────────────────────────────────
const zh = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1, locale: 'zh-CN' });
const zhPage = await zh.newPage();
zhPage.on('pageerror', (error) => errors.push(`zh: ${error.message}`));
const zhShot = async (name) => {
  await zhPage.screenshot({ path: path.join(zhDir, name) });
  console.log('captured zh/' + name);
};
await zhPage.goto(base + '/', { waitUntil: 'networkidle' });
await waitReady(zhPage);
await zhPage.waitForTimeout(1000);
await zhShot('01-home-hero-desktop.png');
await scrollThrough(zhPage);
await zhPage.screenshot({ path: path.join(zhDir, '02-home-fullpage.png'), fullPage: true });
console.log('captured zh/02-home-fullpage.png');

await zhPage.locator('#work').scrollIntoViewIfNeeded();
await zhPage.waitForTimeout(700);
await zhPage.locator('#work-flighty .work-card__copy').hover();
await zhPage.waitForTimeout(1000);
await zhShot('03-selected-works-hover.png');
await zhPage.locator('#index').scrollIntoViewIfNeeded();
await zhPage.waitForTimeout(700);
await zhShot('04-project-index.png');
await zhPage.locator('#notes').scrollIntoViewIfNeeded();
await zhPage.waitForTimeout(700);
await zhShot('05-field-notes.png');
await zhPage.locator('#colophon').scrollIntoViewIfNeeded();
await zhPage.waitForTimeout(700);
await zhShot('06-colophon.png');

await zhPage.evaluate(() => window.scrollTo(0, 0));
await zhPage.waitForTimeout(450);
await zhPage.locator('.site-header .palette-trigger').click();
await zhPage.waitForTimeout(500);
await zhShot('07-command-palette.png');
await zhPage.keyboard.press('Escape');
await zhPage.waitForTimeout(350);

await zhPage.locator('#work-title-flighty a').scrollIntoViewIfNeeded();
await zhPage.locator('#work-title-flighty a').click();
await zhPage.waitForTimeout(900);
await zhShot('08-case-file-flighty.png');
await zhPage.keyboard.press('Escape');
await zhPage.waitForTimeout(650);

for (const slug of ['flighty', 'xcpc-vp-tracker', 'attention-atlas', 'ledgerline', 'typefield']) {
  await zhPage.goto(`${base}/demo/${slug}`, { waitUntil: 'networkidle' });
  await waitReady(zhPage);
  await zhPage.screenshot({ path: path.join(zhDir, `09-demo-${slug}.png`), fullPage: true });
  console.log('captured', `zh/09-demo-${slug}.png`);
}
await zh.close();

const zhMobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
  deviceScaleFactor: 2,
  locale: 'zh-CN',
});
const zhMobilePage = await zhMobile.newPage();
zhMobilePage.on('pageerror', (error) => errors.push(`zh-mobile: ${error.message}`));
await zhMobilePage.goto(base + '/', { waitUntil: 'networkidle' });
await waitReady(zhMobilePage);
await zhMobilePage.waitForTimeout(900);
await zhMobilePage.screenshot({ path: path.join(zhDir, '10-home-hero-mobile.png') });
console.log('captured zh/10-home-hero-mobile.png');
await zhMobilePage.locator('.site-header .palette-trigger').tap();
await zhMobilePage.waitForTimeout(500);
await zhMobilePage.screenshot({ path: path.join(zhDir, '11-command-palette-mobile.png') });
console.log('captured zh/11-command-palette-mobile.png');
await zhMobilePage.locator('#palette-input').fill('atlas');
await zhMobilePage.locator('.palette__option').first().tap();
await zhMobilePage.waitForTimeout(950);
await zhMobilePage.screenshot({ path: path.join(zhDir, '12-case-file-mobile.png') });
console.log('captured zh/12-case-file-mobile.png');
await zhMobile.close();

const zhExtra = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'zh-CN' });
const zhNotFound = await zhExtra.newPage();
await zhNotFound.goto(base + '/demo/not-filed', { waitUntil: 'networkidle' });
await waitReady(zhNotFound);
await zhNotFound.screenshot({ path: path.join(zhDir, '13-not-found.png') });
console.log('captured zh/13-not-found.png');
await zhExtra.close();

await browser.close();
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log('No page errors during capture.');
}
