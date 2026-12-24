import AxeBuilder from '@axe-core/playwright';
import { test, expect, type Locator, type Page } from '@playwright/test';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { gotoHome, stubGitHub } from './helpers';

/**
 * V2.6 REAL PROJECT PREVIEW — regression suite.
 *
 * Shipped projects (Flightly, Study Archive, XCPC-VP-Tracker, Deal Radar) show
 * real screenshots captured by Playwright from their live URLs. Labs keep their
 * generated, interactive plates. This file pins the manifest/assets, desktop
 * covers + capture switchers, detail gallery + full-screen lightbox, mobile
 * covers, localization, reduced motion and the untouched lab interactions.
 */

interface ManifestFile {
  schemaVersion: number;
  generatedAt: string;
  projects: Record<string, ProjectPreviewRecord>;
}

interface CaptureText {
  en: string;
  zh: string;
}

interface PreviewCapture {
  id: string;
  projectId: string;
  role: 'cover-desktop' | 'cover-mobile' | 'detail';
  imagePath: string;
  sourceUrl: string;
  pageDescription: CaptureText;
  alt: CaptureText;
  viewport: { width: number; height: number; dpr: number };
  capturedAt: string;
  sourceVersion: string | null;
}

interface ProjectPreviewRecord {
  projectId: string;
  name: string;
  directory: string;
  capturedAt: string;
  sourceVersion: string | null;
  captures: PreviewCapture[];
}

function findProjectRoot(start: string): string {
  let current = start;
  for (let depth = 0; depth < 8; depth += 1) {
    if (
      existsSync(path.join(current, 'src/data/preview-manifest.json')) &&
      existsSync(path.join(current, 'public/previews'))
    ) {
      return current;
    }
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }
  throw new Error(`Could not locate the project root from ${start}`);
}

const ROOT = findProjectRoot(process.cwd());
const MANIFEST = JSON.parse(
  readFileSync(path.join(ROOT, 'src/data/preview-manifest.json'), 'utf8'),
) as ManifestFile;

/** Capture order is part of the contract: desktop cover, detail screens, mobile cover. */
const EXPECTED_CAPTURES: Record<string, string[]> = {
  flightly: ['desktop', 'routes', 'analytics', 'mobile'],
  'study-archive': ['desktop', 'practice', 'exam', 'wrongbook', 'mobile'],
  'xcpc-vp-tracker': ['desktop', 'dashboard', 'archive', 'matrix', 'mobile'],
  'food-price-radar': ['desktop', 'deals', 'brands', 'archive', 'rules', 'mobile'],
};
const FORMAL_IDS = ['flightly', 'study-archive', 'xcpc-vp-tracker', 'food-price-radar'];
const EXPECTED_REFS: Record<string, string> = {
  flightly: 'main@',
  'study-archive': 'main@',
  'xcpc-vp-tracker': 'main@',
  'food-price-radar': 'gh-pages@',
};
const EXPECTED_SOURCE_ROOTS: Record<string, string> = {
  flightly: 'https://wat-sons.github.io/flightly/',
  'study-archive': 'https://wat-sons.github.io/quiz/',
  'xcpc-vp-tracker': 'https://wat-sons.github.io/XCPC-VP-Tracker/',
  'food-price-radar': 'https://wat-sons.github.io/deal-radar/',
};
/** Mirrors CAPTURE_LABELS in src/data/preview-manifest.ts — the label contract the DOM must show. */
const EXPECTED_LABELS: Record<string, CaptureText> = {
  desktop: { en: 'Overview', zh: '总览' },
  routes: { en: 'Route studio', zh: '航线工作室' },
  analytics: { en: 'Price analysis', zh: '价格分析' },
  mobile: { en: 'Mobile', zh: '移动端' },
  practice: { en: 'Practice', zh: '练习' },
  exam: { en: 'Exam mode', zh: '考试模式' },
  wrongbook: { en: 'Wrong book', zh: '错题本' },
  dashboard: { en: 'Player HUD', zh: '玩家面板' },
  archive: { en: 'Archive', zh: '比赛档案' },
  matrix: { en: 'Problem matrix', zh: '题目矩阵' },
  deals: { en: 'Today’s deals', zh: '今日白菜价' },
  brands: { en: 'Brand zone', zh: '品牌专区' },
  rules: { en: 'Price rules', zh: '价格规则' },
};
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

function expectedDesktopIds(projectId: string): string[] {
  return EXPECTED_CAPTURES[projectId].filter((id) => id !== 'mobile');
}

function captureFor(projectId: string, captureId: string): PreviewCapture {
  const capture = MANIFEST.projects[projectId].captures.find((entry) => entry.id === captureId);
  if (!capture) throw new Error(`Missing capture ${projectId}/${captureId}`);
  return capture;
}

function isIsoDateOn(iso: string, day = '2026-12-20'): boolean {
  const date = new Date(iso);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === day;
}

interface WebpDimensions {
  chunk: string;
  width: number;
  height: number;
}

/** Read real pixel dimensions from the RIFF/WEBP chunks Chrome emitted. */
function readWebpDimensions(buffer: Buffer): WebpDimensions {
  const riff = buffer.subarray(0, 4).toString('ascii');
  const webp = buffer.subarray(8, 12).toString('ascii');
  if (riff !== 'RIFF' || webp !== 'WEBP') throw new Error('Not a RIFF/WEBP image');
  const chunk = buffer.subarray(12, 16).toString('ascii');
  if (chunk === 'VP8X') {
    return {
      chunk,
      width: 1 + buffer.readUIntLE(24, 3),
      height: 1 + buffer.readUIntLE(27, 3),
    };
  }
  if (chunk === 'VP8 ') {
    return {
      chunk,
      width: buffer.readUInt16LE(26) & 0x3fff,
      height: buffer.readUInt16LE(28) & 0x3fff,
    };
  }
  if (chunk === 'VP8L') {
    const [b0, b1, b2, b3] = [buffer[21], buffer[22], buffer[23], buffer[24]];
    return {
      chunk,
      width: 1 + (b0 | ((b1 & 0x3f) << 8)),
      height: 1 + (((b1 & 0xc0) >> 6) | (b2 << 2) | ((b3 & 0x0f) << 10)),
    };
  }
  throw new Error(`Unsupported WebP chunk: ${chunk}`);
}

async function expectImageLoaded(image: Locator, width: number, height: number): Promise<void> {
  await expect(image).toBeVisible();
  await expect
    .poll(async () => image.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0), {
      message: 'image should finish loading',
    })
    .toBe(true);
  const size = await image.evaluate((node: HTMLImageElement) => ({
    width: node.naturalWidth,
    height: node.naturalHeight,
  }));
  expect(size).toEqual({ width, height });
}

async function expectNoPageOverflow(page: Page): Promise<void> {
  const widths = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(
    widths.scrollWidth,
    `document scrollWidth ${widths.scrollWidth} should not exceed clientWidth ${widths.clientWidth}`,
  ).toBeLessThanOrEqual(widths.clientWidth + 1);
}

async function expectFitsViewport(page: Page, locator: Locator, label: string): Promise<void> {
  const metrics = await locator.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return {
      left: rect.left,
      right: rect.right,
      width: rect.width,
      height: rect.height,
      scrollWidth: element.scrollWidth,
      clientWidth: element.clientWidth,
    };
  });
  const viewport = page.viewportSize();
  if (!viewport) throw new Error('Viewport is not configured');
  expect(metrics.width, `${label} should have width`).toBeGreaterThan(0);
  expect(metrics.height, `${label} should have height`).toBeGreaterThan(0);
  expect(metrics.left, `${label} left edge`).toBeGreaterThanOrEqual(-1);
  expect(metrics.right, `${label} right edge`).toBeLessThanOrEqual(viewport.width + 1);
  expect(metrics.scrollWidth, `${label} horizontal scroll width`).toBeLessThanOrEqual(metrics.clientWidth + 1);
}

async function touchTargetSizes(locator: Locator): Promise<Array<{ width: number; height: number }>> {
  return locator.evaluateAll((elements) =>
    elements.map((element) => {
      const rect = element.getBoundingClientRect();
      return { width: rect.width, height: rect.height };
    }),
  );
}

function expectTouchTargets(
  sizes: Array<{ width: number; height: number }>,
  label: string,
  minimum = 44,
): void {
  expect(sizes.length, `${label} should expose controls`).toBeGreaterThan(0);
  for (const size of sizes) {
    expect(size.width, `${label} width ${size.width} should clear ${minimum}px`).toBeGreaterThanOrEqual(minimum);
    expect(size.height, `${label} height ${size.height} should clear ${minimum}px`).toBeGreaterThanOrEqual(minimum);
  }
}

/** Real touch swipe through CDP — the lightbox listens to pointer events from the touch stream. */
async function touchSwipeLightbox(page: Page, direction: 'left' | 'right'): Promise<void> {
  const box = await page.locator('[data-lightbox-stage]').boundingBox();
  if (!box) throw new Error('Lightbox stage is not visible');
  const y = box.y + box.height / 2;
  const startX = direction === 'left' ? box.x + box.width * 0.76 : box.x + box.width * 0.24;
  const endX = direction === 'left' ? box.x + box.width * 0.24 : box.x + box.width * 0.76;
  const client = await page.context().newCDPSession(page);
  await client.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: startX, y, id: 1 }],
  });
  for (let step = 1; step <= 8; step += 1) {
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: startX + ((endX - startX) * step) / 8, y, id: 1 }],
    });
    await page.waitForTimeout(12);
  }
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(120);
  await client.detach().catch(() => {});
}

async function mouseDragLightbox(page: Page, direction: 'left' | 'right' | 'diagonal'): Promise<void> {
  const box = await page.locator('[data-lightbox-stage]').boundingBox();
  if (!box) throw new Error('Lightbox stage is not visible');
  const y = box.y + box.height / 2;
  if (direction === 'diagonal') {
    const x = box.x + box.width / 2;
    await page.mouse.move(x, y - 40);
    await page.mouse.down();
    await page.mouse.move(x + 28, y + 100, { steps: 10 });
    await page.mouse.up();
  } else {
    const startX = direction === 'left' ? box.x + box.width * 0.72 : box.x + box.width * 0.28;
    const endX = direction === 'left' ? box.x + box.width * 0.28 : box.x + box.width * 0.72;
    await page.mouse.move(startX, y);
    await page.mouse.down();
    await page.mouse.move(endX, y, { steps: 10 });
    await page.mouse.up();
  }
  await page.waitForTimeout(120);
}

async function openLightbox(page: Page, touch = false): Promise<Locator> {
  const trigger = page.locator('[data-gallery-open]');
  await trigger.scrollIntoViewIfNeeded();
  if (touch) await trigger.tap();
  else await trigger.click();
  const lightbox = page.locator('[data-preview-lightbox]');
  await expect(lightbox).toBeVisible();
  await expect(lightbox).toHaveAttribute('role', 'dialog');
  await expect(lightbox).toHaveAttribute('aria-modal', 'true');
  return lightbox;
}

async function expectDetailStillOpenWithFocusOnGallery(page: Page): Promise<void> {
  await expect(page.locator('[data-preview-lightbox]')).toHaveCount(0);
  await expect(page.locator('.detail')).toBeVisible();
  const detailInert = await page.locator('.detail').evaluate((element) => element.hasAttribute('inert'));
  expect(detailInert, 'the case file should be interactive again after the lightbox closes').toBe(false);
  await expect(page.locator('[data-gallery-open]')).toBeFocused();
}

/* ──────────────────────────────────────────────────────────────────────────
 * 1. Manifest, asset files and helper contract (no browser needed)
 * ────────────────────────────────────────────────────────────────────────── */

test.describe('real capture manifest, assets and helpers', () => {
  test('manifest lists four shipped projects, 20 captures and complete desktop/mobile roles', () => {
    expect(MANIFEST.schemaVersion).toBe(1);
    expect(isIsoDateOn(MANIFEST.generatedAt, '2026-12-24'), 'generatedAt should be captured on 2026-12-24').toBe(true);
    expect(Object.keys(MANIFEST.projects).sort()).toEqual([...FORMAL_IDS].sort());

    const total = FORMAL_IDS.reduce((sum, id) => sum + EXPECTED_CAPTURES[id].length, 0);
    expect(total).toBe(20);

    for (const projectId of FORMAL_IDS) {
      const record = MANIFEST.projects[projectId];
      expect(record, `${projectId} record`).toBeTruthy();
      expect(record.projectId).toBe(projectId);
      expect(record.name.trim().length).toBeGreaterThan(2);
      expect(record.directory.trim().length).toBeGreaterThan(2);
      const capturedDay = projectId === 'flightly' ? '2026-12-24' : '2026-12-20';
      expect(isIsoDateOn(record.capturedAt, capturedDay), `${projectId} capturedAt should be on ${capturedDay}`).toBe(true);
      expect(record.sourceVersion, `${projectId} sourceVersion`).toMatch(/^(main|gh-pages)@[0-9a-f]{10}$/);
      expect(record.sourceVersion?.startsWith(EXPECTED_REFS[projectId])).toBe(true);
      expect(record.captures.map((capture) => capture.id)).toEqual(EXPECTED_CAPTURES[projectId]);
      expect(record.captures).toHaveLength(EXPECTED_CAPTURES[projectId].length);

      const roles = record.captures.map((capture) => capture.role);
      expect(roles.filter((role) => role === 'cover-desktop')).toHaveLength(1);
      expect(roles.filter((role) => role === 'cover-mobile')).toHaveLength(1);
      expect(roles.filter((role) => role === 'detail').length).toBeGreaterThanOrEqual(2);
      expect(roles.every((role) => ['cover-desktop', 'cover-mobile', 'detail'].includes(role))).toBe(true);
      expect(new Set(record.captures.map((capture) => capture.id)).size).toBe(record.captures.length);
      expect(new Set(record.captures.map((capture) => capture.imagePath)).size).toBe(record.captures.length);

      for (const capture of record.captures) {
        const where = `${projectId}/${capture.id}`;
        expect(capture.projectId, `${where} projectId`).toBe(projectId);
        expect(capture.id.length, `${where} id`).toBeGreaterThan(1);
        expect(capture.imagePath, `${where} imagePath`).toBe(
          `previews/${record.directory}/${capture.id}.webp`,
        );
        expect(capture.sourceUrl.startsWith(EXPECTED_SOURCE_ROOTS[projectId]), `${where} source root`).toBe(
          true,
        );
        const source = new URL(capture.sourceUrl);
        expect(source.protocol, `${where} protocol`).toBe('https:');
        expect(source.hostname, `${where} hostname`).toBe('wat-sons.github.io');
        expect(isIsoDateOn(capture.capturedAt, capturedDay), `${where} capturedAt`).toBe(true);
        expect(capture.sourceVersion, `${where} sourceVersion`).toBe(record.sourceVersion);
        expect(capture.sourceVersion).toMatch(/^(main|gh-pages)@[0-9a-f]{10}$/);
        expect(capture.sourceVersion?.startsWith(EXPECTED_REFS[projectId])).toBe(true);

        if (capture.role === 'cover-mobile') {
          expect(capture.id).toBe('mobile');
          expect(capture.viewport).toEqual({ width: 390, height: 844, dpr: 1 });
        } else {
          expect(capture.id).not.toBe('mobile');
          expect(capture.viewport).toEqual({ width: 1440, height: 1000, dpr: 1 });
        }

        for (const locale of ['en', 'zh'] as const) {
          const description = capture.pageDescription[locale];
          const alt = capture.alt[locale];
          expect(description.trim().length, `${where} pageDescription.${locale}`).toBeGreaterThan(8);
          expect(alt.trim().length, `${where} alt.${locale}`).toBeGreaterThan(8);
          if (locale === 'en') {
            expect(description).toMatch(/[A-Za-z]{4}/);
            expect(alt).toMatch(/screenshot/i);
          } else {
            expect(description).toMatch(/[\u4e00-\u9fff]/);
            expect(alt).toMatch(/[\u4e00-\u9fff]/);
            expect(alt).toContain('截图');
          }
        }
        expect(capture.pageDescription.en).not.toBe(capture.pageDescription.zh);
        expect(capture.alt.en).not.toBe(capture.alt.zh);
        expect(capture.alt.en).not.toBe(capture.pageDescription.en);
      }
    }
  });

  test('every manifest image is a real WebP on disk with the expected pixel size, and is served by the dev server', async ({
    request,
  }) => {
    test.setTimeout(60_000);
    const previewDir = path.join(ROOT, 'public/previews');
    const filesOnDisk = readdirSync(previewDir, { recursive: true })
      .map((entry) => String(entry).split(path.sep).join('/'))
      .filter((entry) => entry.endsWith('.webp'))
      .map((entry) => `previews/${entry}`)
      .sort();
    const manifestPaths = FORMAL_IDS.flatMap((projectId) =>
      MANIFEST.projects[projectId].captures.map((capture) => capture.imagePath),
    ).sort();
    expect(filesOnDisk, 'public/previews should contain exactly the manifest assets, no strays').toEqual(
      manifestPaths,
    );

    for (const projectId of FORMAL_IDS) {
      for (const capture of MANIFEST.projects[projectId].captures) {
        const where = capture.imagePath;
        const file = path.join(ROOT, 'public', capture.imagePath);
        const buffer = readFileSync(file);
        expect(buffer.length, `${where} bytes`).toBeGreaterThan(1000);
        expect(buffer.subarray(0, 4).toString('ascii'), `${where} RIFF header`).toBe('RIFF');
        expect(buffer.subarray(8, 12).toString('ascii'), `${where} WEBP header`).toBe('WEBP');
        const dimensions = readWebpDimensions(buffer);
        expect(
          { width: dimensions.width, height: dimensions.height },
          `${where} real pixel size`,
        ).toEqual({ width: capture.viewport.width, height: capture.viewport.height });

        const response = await request.get(`/${capture.imagePath}`);
        expect(response.status(), `${where} HTTP status`).toBe(200);
        expect(response.headers()['content-type'], `${where} content type`).toContain('image/webp');
        const body = await response.body();
        expect(body.length, `${where} served bytes`).toBe(buffer.length);
        expect(body.subarray(0, 4).toString('ascii')).toBe('RIFF');
        expect(body.subarray(8, 12).toString('ascii')).toBe('WEBP');
      }
    }
  });

  test('capture ids, desktop/mobile roles and localized capture labels agree with the UI contract', () => {
    const allCaptureIds: string[] = [];
    for (const projectId of FORMAL_IDS) {
      const record = MANIFEST.projects[projectId];
      const desktop = record.captures.filter((capture) => capture.role === 'cover-desktop' || capture.role === 'detail');
      expect(desktop.map((capture) => capture.id), `${projectId} desktop capture order`).toEqual(
        expectedDesktopIds(projectId),
      );
      expect(desktop[0].role, `${projectId} leads with the desktop cover`).toBe('cover-desktop');
      const mobile = record.captures.filter((capture) => capture.role === 'cover-mobile');
      expect(mobile).toHaveLength(1);
      expect(mobile[0].id).toBe('mobile');
      expect(desktop.some((capture) => capture.id === mobile[0].id)).toBe(false);

      allCaptureIds.push(...record.captures.map((capture) => capture.id));
      for (const capture of record.captures) {
        const label = EXPECTED_LABELS[capture.id];
        expect(label, `${capture.id} should have a switcher/gallery label`).toBeTruthy();
        expect(label.en.trim().length).toBeGreaterThan(1);
        expect(label.zh.trim().length).toBeGreaterThan(0);
        expect(label.en).not.toBe(label.zh);
      }
    }
    expect([...new Set(allCaptureIds)].sort()).toEqual(Object.keys(EXPECTED_LABELS).sort());
    expect(EXPECTED_LABELS.desktop).toEqual({ en: 'Overview', zh: '总览' });
    expect(EXPECTED_LABELS.routes).toEqual({ en: 'Route studio', zh: '航线工作室' });
    expect(EXPECTED_LABELS.mobile).toEqual({ en: 'Mobile', zh: '移动端' });
  });
});

/* ──────────────────────────────────────────────────────────────────────────
 * 2. Desktop covers: real screenshots, switchers, hover/focus overlay
 * ────────────────────────────────────────────────────────────────────────── */

test.describe('desktop real-capture covers', () => {
  test.beforeEach(async ({ page }) => {
    await stubGitHub(page);
    await gotoHome(page);
  });

  test('four shipped covers show real desktop screenshots and no legacy interactive art', async ({
    page,
  }) => {
    const realCards = page.locator('#work .work-card[data-preview-kind="real-capture"]');
    await expect(realCards).toHaveCount(4);
    expect(await realCards.evaluateAll((cards) => cards.map((card) => card.getAttribute('data-project')))).toEqual(
      FORMAL_IDS,
    );

    for (const projectId of FORMAL_IDS) {
      const record = MANIFEST.projects[projectId];
      const cover = captureFor(projectId, 'desktop');
      const card = page.locator(`#work .work-card[data-project="${projectId}"]`);
      await card.scrollIntoViewIfNeeded();
      await expect(card).toHaveAttribute('data-preview-kind', 'real-capture');

      const preview = card.locator('.real-preview');
      await expect(preview).toHaveAttribute('data-preview', 'real-capture');
      await expect(preview).toHaveAttribute('data-preview-state', 'ready');
      await expect(preview).not.toHaveClass(/is-compact/);
      await expect(preview).toHaveAttribute('data-capture', 'desktop');
      await expect(preview).toHaveAttribute('data-capture-role', 'cover-desktop');
      await expect(preview).toHaveAttribute('data-capture-count', String(record.captures.length));

      // The old formal art and its controls are gone; only labs keep them.
      await expect(card.locator('.art, .work-card__art, .preview-toggle')).toHaveCount(0);
      await expect(card.locator('[data-route-id], [data-tile], [data-study-question], [data-food-brand]')).toHaveCount(0);

      const tag = preview.locator('.real-preview__tag');
      await expect(tag).toBeVisible();
      await expect(tag).toHaveText('REAL CAPTURE');

      const image = preview.locator('.real-preview__media img');
      await expect(image).toHaveAttribute('src', `/previews/${record.directory}/desktop.webp`);
      await expect(image).toHaveAttribute('alt', cover.alt.en);
      await expectImageLoaded(image, 1440, 1000);

      const link = preview.locator('[data-preview-open]');
      await expect(link).toHaveAttribute('href', `?project=${projectId}`);
      await expect(link).toHaveAttribute('data-preview-open', 'true');

      const switcher = preview.locator('.real-preview__switcher');
      await expect(switcher).toBeVisible();
      const chips = switcher.locator('[data-capture-switch]');
      await expect(chips).toHaveCount(expectedDesktopIds(projectId).length);
      expect(
        await chips.evaluateAll((buttons) => buttons.map((button) => (button as HTMLElement).dataset.captureSwitch)),
      ).toEqual(expectedDesktopIds(projectId));
      expect(await chips.evaluateAll((buttons) => buttons.map((button) => button.getAttribute('aria-pressed')))).toEqual(
        expectedDesktopIds(projectId).map((id) => (id === 'desktop' ? 'true' : 'false')),
      );
      // Mobile capture lives in the gallery, never in the desktop switcher.
      await expect(preview.locator('[data-capture-switch="mobile"]')).toHaveCount(0);
    }
  });

  test('hover and focus reveal the OVERLAY with VIEW PROJECT on the desktop cover', async ({ page }) => {
    const card = page.locator('#work .work-card[data-project="flightly"]');
    await card.scrollIntoViewIfNeeded();
    const link = card.locator('[data-preview-open]');
    const overlay = card.locator('.real-preview__overlay');

    await expect(overlay).toContainText('VIEW PROJECT');
    await expect.poll(() => overlay.evaluate((element) => getComputedStyle(element).opacity)).toBe('0');
    await expect(overlay).toHaveCSS('display', 'flex');

    await link.hover();
    await expect.poll(() => overlay.evaluate((element) => getComputedStyle(element).opacity)).toBe('1');
    await expect(overlay).toBeVisible();

    await page.mouse.move(5, 5);
    await expect.poll(() => overlay.evaluate((element) => getComputedStyle(element).opacity)).toBe('0');

    await link.focus();
    await expect(link).toBeFocused();
    await expect.poll(() => overlay.evaluate((element) => getComputedStyle(element).opacity)).toBe('1');
    await expect(overlay).toBeVisible();
  });

  test('switchers swap image, description and pressed state for every desktop capture', async ({ page }) => {
    test.setTimeout(90_000);
    for (const projectId of FORMAL_IDS) {
      const record = MANIFEST.projects[projectId];
      const card = page.locator(`#work .work-card[data-project="${projectId}"]`);
      await card.scrollIntoViewIfNeeded();
      const preview = card.locator('.real-preview');
      const image = preview.locator('.real-preview__media img');
      const desc = preview.locator('.real-preview__desc');

      for (const captureId of expectedDesktopIds(projectId)) {
        const capture = captureFor(projectId, captureId);
        const chip = preview.locator(`[data-capture-switch="${captureId}"]`);
        await chip.scrollIntoViewIfNeeded();
        await chip.click();

        await expect(preview).toHaveAttribute('data-capture', captureId);
        await expect(preview).toHaveAttribute('data-capture-role', capture.role);
        await expect(preview).toHaveAttribute('data-preview-state', 'ready');
        await expect(image).toHaveAttribute('src', `/previews/${record.directory}/${captureId}.webp`);
        await expect(image).toHaveAttribute('alt', capture.alt.en);
        await expectImageLoaded(image, 1440, 1000);
        await expect(desc).toHaveText(capture.pageDescription.en);
        await expect(chip).toHaveAttribute('aria-pressed', 'true');
        await expect(chip).toHaveClass(/is-active/);
        await expect(preview.locator('[data-capture-switch][aria-pressed="true"]')).toHaveCount(1);
      }

      // The switcher is a keyboard control too: Enter on the first chip returns to the cover.
      const firstChip = preview.locator('[data-capture-switch="desktop"]');
      await firstChip.focus();
      await page.keyboard.press('Enter');
      await expect(preview).toHaveAttribute('data-capture', 'desktop');
      await expect(firstChip).toHaveAttribute('aria-pressed', 'true');
      await expect(image).toHaveAttribute('src', `/previews/${record.directory}/desktop.webp`);
      await expect(desc).toHaveText(record.captures[0].pageDescription.en);
    }
  });
});

/* ──────────────────────────────────────────────────────────────────────────
 * 3. Detail gallery, archive boundary and the legacy in-page studies
 * ────────────────────────────────────────────────────────────────────────── */

test.describe('real-capture case files and lightbox', () => {
  test.beforeEach(async ({ page }) => {
    await stubGitHub(page);
  });

  test('every shipped case file uses the real screenshot gallery with all captures and source links', async ({
    page,
  }) => {
    test.setTimeout(120_000);

    for (const projectId of FORMAL_IDS) {
      const record = MANIFEST.projects[projectId];
      const captures = record.captures;
      await gotoHome(page, `/?project=${projectId}`);

      const detail = page.locator(`.detail[data-project="${projectId}"]`);
      await expect(detail).toBeVisible();
      await expect(detail).toHaveAttribute('data-type', /^(product|tool)$/);
      expect(await page.evaluate(() => document.fonts.ready)).toBeTruthy();

      // Formal case files replace ProjectArt with the gallery figure.
      const figure = detail.locator('figure[data-detail-figure="real-capture"]');
      await expect(figure).toHaveCount(1);
      await expect(detail.locator('.detail__art')).toHaveCount(0);
      await expect(
        detail.locator('.art--flighty, .art--xcpc, .art--study, .art--food, .art--attn, .art--ledger, .art--type, .art--archive'),
      ).toHaveCount(0);
      await expect(detail.locator('[data-detail-study-link]')).toHaveCount(0);
      // Shipped projects open their live deployment, not a /demo study.
      const demoDoor = detail.locator('[data-external-demo]');
      await expect(demoDoor).toHaveAttribute('href', EXPECTED_SOURCE_ROOTS[projectId]);
      await expect(demoDoor).toHaveAttribute('target', '_blank');
      await expect(demoDoor).toHaveAttribute('rel', /noopener/);
      await expect(demoDoor).toHaveAttribute('rel', /noreferrer/);

      const gallery = figure.locator('[data-project-gallery]');
      await expect(gallery).toHaveAttribute('data-gallery-state', 'ready');
      await expect(gallery.locator('.detail-gallery__kicker')).toHaveText('REAL PROJECT CAPTURE');

      const stage = gallery.locator('[data-gallery-open]');
      const stageImage = gallery.locator('.detail-gallery__stage img');
      const counter = gallery.locator('.detail-gallery__count');
      const caption = gallery.locator('.detail-gallery__caption p');
      const sourceLink = gallery.locator('[data-gallery-source]');
      const fineprint = gallery.locator('.detail-gallery__fineprint');

      const thumbs = gallery.locator('[data-gallery-thumb]');
      await expect(thumbs).toHaveCount(captures.length);
      expect(
        await thumbs.evaluateAll((buttons) => buttons.map((button) => (button as HTMLElement).dataset.galleryThumb)),
      ).toEqual(captures.map((capture) => capture.id));
      for (const capture of captures) {
        const thumb = gallery.locator(`[data-gallery-thumb="${capture.id}"]`);
        await expect(thumb).toContainText(EXPECTED_LABELS[capture.id].en);
      }

      for (let index = 0; index < captures.length; index += 1) {
        const capture = captures[index];
        const position = String(index + 1).padStart(2, '0');
        const total = String(captures.length).padStart(2, '0');
        const thumb = gallery.locator(`[data-gallery-thumb="${capture.id}"]`);
        await thumb.scrollIntoViewIfNeeded();
        await thumb.click();

        await expect(counter).toHaveText(`CAPTURE ${position} / ${total}`);
        await expect(stage).toHaveAttribute('data-gallery-active', capture.id);
        await expect(thumb).toHaveAttribute('aria-pressed', 'true');
        await expect(gallery.locator('[data-gallery-thumb][aria-pressed="true"]')).toHaveCount(1);
        await expect(stageImage).toHaveAttribute('src', `/previews/${record.directory}/${capture.id}.webp`);
        await expect(stageImage).toHaveAttribute('alt', capture.alt.en);
        await expectImageLoaded(stageImage, capture.viewport.width, capture.viewport.height);
        await expect(caption).toHaveText(capture.pageDescription.en);
        await expect(sourceLink).toHaveAttribute('href', capture.sourceUrl);
        await expect(sourceLink).toHaveAttribute('target', '_blank');
        await expect(sourceLink).toHaveAttribute('rel', /noopener/);
        await expect(sourceLink).toHaveAttribute('rel', /noreferrer/);
        await expect(sourceLink).toContainText('Open live page');
        await expect(fineprint).toContainText(`${capture.viewport.width}×${capture.viewport.height}`);
        await expect(fineprint).toContainText(capture.sourceVersion ?? 'not recorded');
        await expect(fineprint).toContainText(capture.sourceUrl);
      }

      // The stage is a labelled button that opens the viewer; Escape/close behaviour is tested below.
      await expect(stage).toHaveAttribute('data-gallery-open', 'true');
      await expect(stage).toHaveAttribute(
        'aria-label',
        `Click to enlarge — ${EXPECTED_LABELS[captures[captures.length - 1].id].en}, CAPTURE 0${captures.length} / 0${captures.length}`,
      );

      await expectNoPageOverflow(page);
      await expectFitsViewport(page, gallery, `${projectId} gallery`);
      await expectFitsViewport(page, detail, `${projectId} case file`);
    }
  });

  test('archive stays out of #work and keeps its legacy art, while the old in-page studies still open', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await gotoHome(page);

    // Archive is only in the index — it never gets a real-capture cover or gallery.
    await expect(page.locator('#work .work-card[data-project="data-driven-homepage"]')).toHaveCount(0);
    await expect(page.locator('#work .work-card')).toHaveCount(4);
    await expect(page.locator('#index .index-card')).toHaveCount(8);
    const archiveCard = page.locator('#index .index-card[data-type="archive"]');
    await expect(archiveCard).toHaveCount(1);
    await archiveCard.scrollIntoViewIfNeeded();
    await archiveCard.locator('a').click();

    await expect(page).toHaveURL(/project=data-driven-homepage/);
    const archiveDetail = page.locator('.detail[data-project="data-driven-homepage"]');
    await expect(archiveDetail).toBeVisible();
    await expect(archiveDetail).toHaveAttribute('data-type', 'archive');
    await expect(archiveDetail.locator('.detail__art .art--archive')).toBeVisible();
    await expect(archiveDetail.locator('.art--interactive')).toHaveCount(0);
    await expect(archiveDetail.locator('[data-project-gallery]')).toHaveCount(0);
    await expect(archiveDetail.locator('[data-detail-figure="real-capture"]')).toHaveCount(0);
    await expect(archiveDetail.locator('[data-detail-close]')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('.detail')).toHaveCount(0);

    // Old research studies remain directly reachable and operable at /demo/<slug>.
    const flightyResponse = await page.goto('/demo/flighty', { waitUntil: 'networkidle' });
    expect(flightyResponse?.status()).toBe(200);
    await expect(page.locator('main.demo--flightly')).toBeVisible();
    await expect(page.locator('h1')).toHaveText('Flightly');
    await expect(page.locator('.detail, [data-preview-lightbox]')).toHaveCount(0);
    await expect(page.locator('.fare-node[data-node-route="pvg-sin"]')).toHaveAttribute('aria-pressed', 'false');
    await page.locator('.fare-node[data-node-route="pvg-sin"]').click();
    await expect(page.locator('.fare-node[data-node-route="pvg-sin"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.fare-toolbar .segment', { hasText: 'PVG → SIN' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    const xcpcResponse = await page.goto('/demo/xcpc-vp-tracker', { waitUntil: 'networkidle' });
    expect(xcpcResponse?.status()).toBe(200);
    await expect(page.locator('main.demo--xcpc-vp-tracker')).toBeVisible();
    await expect(page.locator('h1')).toHaveText('XCPC-VP-Tracker');
    await expect(page.locator('.detail, [data-preview-lightbox]')).toHaveCount(0);
    const problemC = page.locator('.problem-row[data-problem="C"]');
    await expect(problemC).toHaveAttribute('aria-checked', 'false');
    await problemC.scrollIntoViewIfNeeded();
    await problemC.click();
    await expect(problemC).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('.xcpc-readout__big strong')).toHaveText('05');
    await page.locator('.xcpc-reset').click();
    await expect(page.locator('.xcpc-readout__big strong')).toHaveText('04');
    await expect(problemC).toHaveAttribute('aria-checked', 'false');
  });

  test('lightbox is a modal dialog: focus stays inside, keyboard switches, Esc only closes the viewer and restores focus', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await gotoHome(page, '/?project=flightly');

    const gallery = page.locator('[data-project-gallery]');
    const stage = gallery.locator('[data-gallery-open]');
    const routes = captureFor('flightly', 'routes');
    await gallery.locator('[data-gallery-thumb="routes"]').scrollIntoViewIfNeeded();
    await gallery.locator('[data-gallery-thumb="routes"]').click();
    await expect(stage).toHaveAttribute('data-gallery-active', 'routes');

    const lightbox = await openLightbox(page);
    const image = lightbox.locator('[data-lightbox-image]');
    const counter = lightbox.locator('.preview-lightbox__counter');
    const caption = lightbox.locator('.preview-lightbox__caption p');

    await expect(lightbox).toHaveAttribute('aria-label', 'Flightly — real project screenshots');
    await expect(lightbox.locator('[data-lightbox-close]')).toBeFocused();
    await expect(lightbox.locator('[data-lightbox-close]')).toHaveAttribute('aria-label', 'Close screenshot viewer');
    await expect(lightbox.locator('[data-lightbox-prev]')).toHaveAttribute('aria-label', 'Previous screenshot');
    await expect(lightbox.locator('[data-lightbox-next]')).toHaveAttribute('aria-label', 'Next screenshot');
    await expect(lightbox.locator('[data-lightbox-thumb]')).toHaveCount(4);
    await expect(lightbox.locator('[data-lightbox-thumb="routes"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(counter).toBeVisible();
    await expect(counter).toHaveText('CAPTURE 02 / 04 · Route studio');
    await expect(image).toHaveAttribute('src', `/previews/${routes.imagePath.replace('previews/', '')}`);
    await expect(image).toHaveAttribute('alt', routes.alt.en);
    await expectImageLoaded(image, 1440, 1000);
    await expect(caption).toHaveText(routes.pageDescription.en);

    // The case file is inert while the viewer is open, and Tab never leaves the viewer.
    expect(await page.locator('.detail').evaluate((element) => element.hasAttribute('inert'))).toBe(true);
    for (let step = 0; step < 22; step += 1) {
      await page.keyboard.press('Tab');
      expect(
        await page.evaluate(() => Boolean(document.activeElement?.closest('[data-preview-lightbox]'))),
        `Tab focus should stay inside the lightbox (step ${step + 1})`,
      ).toBe(true);
    }

    // ArrowRight / ArrowLeft move (and wrap); Home / End jump to the ends.
    await page.keyboard.press('ArrowRight');
    await expect(counter).toHaveText('CAPTURE 03 / 04 · Price analysis');
    await expect(image).toHaveAttribute('src', '/previews/flighty/analytics.webp');
    await expect(caption).toHaveText(captureFor('flightly', 'analytics').pageDescription.en);
    await expectImageLoaded(image, 1440, 1000);

    await page.keyboard.press('End');
    await expect(counter).toHaveText('CAPTURE 04 / 04 · Mobile');
    await expect(image).toHaveAttribute('src', '/previews/flighty/mobile.webp');
    await expectImageLoaded(image, 390, 844);

    await page.keyboard.press('ArrowRight');
    await expect(counter).toHaveText('CAPTURE 01 / 04 · Overview');
    await expect(image).toHaveAttribute('src', '/previews/flighty/desktop.webp');

    await page.keyboard.press('Home');
    await expect(counter).toHaveText('CAPTURE 01 / 04 · Overview');
    await page.keyboard.press('ArrowLeft');
    await expect(counter).toHaveText('CAPTURE 04 / 04 · Mobile');
    await page.keyboard.press('ArrowRight');
    await expect(counter).toHaveText('CAPTURE 01 / 04 · Overview');

    // Prev / next buttons and a thumbnail jump all keep the counter, image and caption in sync.
    await lightbox.locator('[data-lightbox-next]').click();
    await expect(counter).toHaveText('CAPTURE 02 / 04 · Route studio');
    await lightbox.locator('[data-lightbox-prev]').click();
    await expect(counter).toHaveText('CAPTURE 01 / 04 · Overview');
    await lightbox.locator('[data-lightbox-thumb="analytics"]').click();
    await expect(counter).toHaveText('CAPTURE 03 / 04 · Price analysis');
    await expect(lightbox.locator('[data-lightbox-thumb="analytics"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(lightbox.locator('[data-lightbox-thumb][aria-pressed="true"]')).toHaveCount(1);
    await expect(image).toHaveAttribute('src', '/previews/flighty/analytics.webp');
    await expect(caption).toHaveText(captureFor('flightly', 'analytics').pageDescription.en);

    // Escape closes ONLY the viewer: the case file survives, is interactive, and focus goes back to the stage.
    await page.keyboard.press('Escape');
    await expectDetailStillOpenWithFocusOnGallery(page);
    await expect(page).toHaveURL(/project=flightly/);
    await expect(page.locator('.detail')).toHaveAttribute('data-state', 'open');
    // The viewer keeps its own index; the gallery underneath stays on the thumb it was opened from.
    await expect(page.locator('[data-gallery-open]')).toHaveAttribute('data-gallery-active', 'routes');
    await expect(page.locator('.detail-gallery__stage img')).toHaveAttribute('src', '/previews/flighty/routes.webp');
  });

  test('lightbox follows pointer drag, ignores diagonals, and closes from the backdrop or close button', async ({
    page,
  }) => {
    await gotoHome(page, '/?project=flightly');
    const stage = page.locator('[data-gallery-open]');
    await stage.scrollIntoViewIfNeeded();
    await stage.click();

    let lightbox = page.locator('[data-preview-lightbox]');
    await expect(lightbox).toBeVisible();
    const counter = lightbox.locator('.preview-lightbox__counter');
    const image = lightbox.locator('[data-lightbox-image]');
    await expect(counter).toHaveText('CAPTURE 01 / 04 · Overview');

    // Dragging left advances; dragging right goes back.
    await mouseDragLightbox(page, 'left');
    await expect(counter).toHaveText('CAPTURE 02 / 04 · Route studio');
    await expect(image).toHaveAttribute('src', '/previews/flighty/routes.webp');
    await mouseDragLightbox(page, 'right');
    await expect(counter).toHaveText('CAPTURE 01 / 04 · Overview');
    await expect(image).toHaveAttribute('src', '/previews/flighty/desktop.webp');

    // A mostly-vertical drag must not count as a horizontal swipe.
    await mouseDragLightbox(page, 'diagonal');
    await expect(counter).toHaveText('CAPTURE 01 / 04 · Overview');
    await expect(image).toHaveAttribute('src', '/previews/flighty/desktop.webp');

    // Backdrop = a click on the dark veil outside the panel.
    await page.mouse.click(3, 500);
    await expect(lightbox).toHaveCount(0);
    await expectDetailStillOpenWithFocusOnGallery(page);

    // Reopen and close with the explicit close button.
    await openLightbox(page);
    lightbox = page.locator('[data-preview-lightbox]');
    await lightbox.locator('[data-lightbox-close]').click();
    await expect(lightbox).toHaveCount(0);
    await expectDetailStillOpenWithFocusOnGallery(page);
    await expect(page).toHaveURL(/project=flightly/);
  });
});

/* ──────────────────────────────────────────────────────────────────────────
 * 4. Touch: 375 and 390 — mobile cover, gallery fit, lightbox fit, swipe
 * ────────────────────────────────────────────────────────────────────────── */

for (const device of [
  { width: 375, height: 812 },
  { width: 390, height: 844 },
]) {
  test.describe(`${device.width}px touch real captures`, () => {
    test.use({
      viewport: { width: device.width, height: device.height },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 2,
      locale: 'en-US',
    });

    test.beforeEach(async ({ page }) => {
      await stubGitHub(page);
      await gotoHome(page);
    });

    test(`mobile covers use the real 390×844 capture; gallery and lightbox fit ${device.width}px with ≥44px controls and swipe`, async ({
      page,
    }) => {
      test.setTimeout(90_000);

      // Every shipped card swaps its desktop screenshot for the real mobile cover.
      const cards = page.locator('#work .work-card[data-preview-kind="real-capture"]');
      await expect(cards).toHaveCount(4);
      for (const projectId of FORMAL_IDS) {
        const record = MANIFEST.projects[projectId];
        const mobile = captureFor(projectId, 'mobile');
        const card = page.locator(`#work .work-card[data-project="${projectId}"]`);
        await expect(card).toHaveCount(1);
        const preview = card.locator('.real-preview');
        await expect(preview).toHaveClass(/is-compact/);
        await expect(preview).toHaveAttribute('data-preview', 'real-capture');
        await expect(preview).toHaveAttribute('data-preview-state', 'ready');
        await expect(preview).toHaveAttribute('data-capture', 'mobile');
        await expect(preview).toHaveAttribute('data-capture-role', 'cover-mobile');
        await expect(preview.locator('.real-preview__tag')).toHaveText('REAL CAPTURE');
        await expect(preview.locator('.real-preview__corner')).toContainText('MOBILE CAPTURE');
        await expect(preview.locator('.real-preview__desc')).toHaveText(mobile.pageDescription.en);
        await expect(preview.locator('[data-capture-switch]')).toHaveCount(0);
        await expect(preview.locator('.real-preview__overlay')).toHaveCSS('display', 'none');

        const image = preview.locator('.real-preview__media img');
        await expect(image).toHaveAttribute('src', `/previews/${record.directory}/mobile.webp`);
        await expect(image).toHaveAttribute('alt', mobile.alt.en);
        await card.scrollIntoViewIfNeeded();
        await expectImageLoaded(image, 390, 844);
        await expectFitsViewport(page, card, `${projectId} mobile cover card`);
        const coverLink = preview.locator('[data-preview-open]');
        await expectFitsViewport(page, coverLink, `${projectId} mobile cover link`);
        const linkSize = await coverLink.boundingBox();
        expect(linkSize?.height ?? 0, `${projectId} mobile cover tap height`).toBeGreaterThanOrEqual(44);
      }
      await expectNoPageOverflow(page);

      // Open Flightly from its mobile cover, then inspect the gallery (starts at the desktop capture).
      const flightyCard = page.locator('#work .work-card[data-project="flightly"]');
      await flightyCard.locator('[data-preview-open]').scrollIntoViewIfNeeded();
      await flightyCard.locator('[data-preview-open]').tap();
      const detail = page.locator('.detail[data-project="flightly"]');
      await expect(detail).toBeVisible();
      await expect(page).toHaveURL(/project=flightly/);
      await expect(detail.locator('[data-detail-figure="real-capture"]')).toHaveCount(1);
      await expect(detail.locator('[data-detail-study-link]')).toHaveCount(0);

      const gallery = detail.locator('[data-project-gallery]');
      const stage = gallery.locator('[data-gallery-open]');
      const stageImage = gallery.locator('.detail-gallery__stage img');
      await stage.scrollIntoViewIfNeeded();
      await expect(stageImage).toHaveAttribute('src', '/previews/flighty/desktop.webp');
      await expectImageLoaded(stageImage, 1440, 1000);
      await expect(gallery.locator('.detail-gallery__count')).toHaveText('CAPTURE 01 / 04');
      await expectNoPageOverflow(page);
      await expectFitsViewport(page, detail, 'mobile case file');
      await expectFitsViewport(page, gallery, 'mobile gallery');
      await expectFitsViewport(page, stage, 'mobile gallery stage');
      const galleryThumbs = gallery.locator('[data-gallery-thumb]');
      await expect(galleryThumbs).toHaveCount(4);
      expectTouchTargets(await touchTargetSizes(galleryThumbs), 'gallery thumbnails');
      expectTouchTargets(await touchTargetSizes(stage), 'gallery stage');

      // Open the lightbox and verify it fits the phone, image included.
      let lightbox = await openLightbox(page, true);
      const image = lightbox.locator('[data-lightbox-image]');
      const counter = lightbox.locator('.preview-lightbox__counter');
      await expect(counter).toHaveText('CAPTURE 01 / 04 · Overview');
      await expect(image).toHaveAttribute('src', '/previews/flighty/desktop.webp');
      await expectImageLoaded(image, 1440, 1000);
      expect(await page.locator('.detail').evaluate((element) => element.hasAttribute('inert'))).toBe(true);
      await expectNoPageOverflow(page);
      await expectFitsViewport(page, lightbox, 'mobile lightbox');
      await expectFitsViewport(page, lightbox.locator('.preview-lightbox__panel'), 'mobile lightbox panel');
      await expectFitsViewport(page, lightbox.locator('.preview-lightbox__footer'), 'mobile lightbox footer');
      await expectFitsViewport(page, lightbox.locator('[data-lightbox-stage]'), 'mobile lightbox stage');

      const lightboxControls = lightbox.locator(
        '[data-lightbox-close], [data-lightbox-prev], [data-lightbox-next], [data-lightbox-thumb]',
      );
      await expect(lightboxControls).toHaveCount(7);
      expectTouchTargets(await touchTargetSizes(lightboxControls), 'lightbox controls');
      const controlBoxes = await lightboxControls.evaluateAll((elements) =>
        elements.map((element) => {
          const rect = element.getBoundingClientRect();
          return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
        }),
      );
      for (const box of controlBoxes) {
        expect(box.left, 'lightbox control left edge').toBeGreaterThanOrEqual(-1);
        expect(box.right, 'lightbox control right edge').toBeLessThanOrEqual(device.width + 1);
        expect(box.top, 'lightbox control top edge').toBeGreaterThanOrEqual(-1);
        expect(box.bottom, 'lightbox control bottom edge').toBeLessThanOrEqual(device.height + 1);
      }

      // The screenshot must be fully inside the stage and the viewport (never clipped horizontally or vertically).
      const imageMetrics = await image.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        const stageRect = element.closest('[data-lightbox-stage]')!.getBoundingClientRect();
        return {
          left: rect.left,
          right: rect.right,
          top: rect.top,
          bottom: rect.bottom,
          width: rect.width,
          height: rect.height,
          stageLeft: stageRect.left,
          stageRight: stageRect.right,
          stageTop: stageRect.top,
          stageBottom: stageRect.bottom,
        };
      });
      expect(imageMetrics.width).toBeGreaterThan(100);
      expect(imageMetrics.height).toBeGreaterThan(100);
      expect(imageMetrics.left).toBeGreaterThanOrEqual(-0.5);
      expect(imageMetrics.right).toBeLessThanOrEqual(device.width + 0.5);
      expect(imageMetrics.top).toBeGreaterThanOrEqual(-0.5);
      expect(imageMetrics.bottom).toBeLessThanOrEqual(device.height + 0.5);
      expect(imageMetrics.left).toBeGreaterThanOrEqual(imageMetrics.stageLeft - 0.5);
      expect(imageMetrics.right).toBeLessThanOrEqual(imageMetrics.stageRight + 0.5);
      expect(imageMetrics.top).toBeGreaterThanOrEqual(imageMetrics.stageTop - 0.5);
      expect(imageMetrics.bottom).toBeLessThanOrEqual(imageMetrics.stageBottom + 0.5);

      // Swipe left → next; swipe right → previous (real touch events through CDP).
      await touchSwipeLightbox(page, 'left');
      await expect(counter).toHaveText('CAPTURE 02 / 04 · Route studio');
      await expect(image).toHaveAttribute('src', '/previews/flighty/routes.webp');
      await expectImageLoaded(image, 1440, 1000);
      await expect(lightbox.locator('.preview-lightbox__caption p')).toHaveText(
        captureFor('flightly', 'routes').pageDescription.en,
      );
      await expect(lightbox.locator('[data-lightbox-thumb="routes"]')).toHaveAttribute('aria-pressed', 'true');

      await touchSwipeLightbox(page, 'right');
      await expect(counter).toHaveText('CAPTURE 01 / 04 · Overview');
      await expect(image).toHaveAttribute('src', '/previews/flighty/desktop.webp');

      // Tapping the next / previous buttons works on touch too.
      await lightbox.locator('[data-lightbox-next]').tap();
      await expect(counter).toHaveText('CAPTURE 02 / 04 · Route studio');
      await lightbox.locator('[data-lightbox-prev]').tap();
      await expect(counter).toHaveText('CAPTURE 01 / 04 · Overview');

      // The mobile capture itself is viewable full-screen (portrait, natural 390×844) and still fits.
      await lightbox.locator('[data-lightbox-thumb="mobile"]').tap();
      await expect(counter).toHaveText('CAPTURE 04 / 04 · Mobile');
      await expect(image).toHaveAttribute('src', '/previews/flighty/mobile.webp');
      await expectImageLoaded(image, 390, 844);
      const portrait = await image.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        return { width: rect.width, height: rect.height, top: rect.top, bottom: rect.bottom };
      });
      expect(portrait.height).toBeGreaterThan(portrait.width);
      expect(portrait.top).toBeGreaterThanOrEqual(-0.5);
      expect(portrait.bottom).toBeLessThanOrEqual(device.height + 0.5);
      await expectNoPageOverflow(page);

      // Escape closes only the viewer, restoring focus to the gallery stage and leaving the gallery usable.
      await page.keyboard.press('Escape');
      await expectDetailStillOpenWithFocusOnGallery(page);
      // The viewer index is independent: the gallery stays on the desktop capture it was opened from.
      await expect(gallery.locator('[data-gallery-open]')).toHaveAttribute('data-gallery-active', 'desktop');
      await expect(gallery.locator('.detail-gallery__stage img')).toHaveAttribute(
        'src',
        '/previews/flighty/desktop.webp',
      );
      await expect(gallery.locator('.detail-gallery__count')).toHaveText('CAPTURE 01 / 04');
      await expectNoPageOverflow(page);
    });
  });
}

/* ──────────────────────────────────────────────────────────────────────────
 * 5. Localization, reduced motion + axe, and the untouched interactive labs
 * ────────────────────────────────────────────────────────────────────────── */

test.describe('Chinese localization of real captures', () => {
  test.use({ viewport: { width: 1440, height: 1000 }, locale: 'en-US' });

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      try {
        window.localStorage.setItem('wat-locale', 'zh');
      } catch {
        // Storage can be unavailable in private modes; the test still exercises the in-memory choice.
      }
    });
    await stubGitHub(page);
    await gotoHome(page);
  });

  test('cover, switcher, gallery and lightbox copy all use the Chinese labels', async ({ page }) => {
    test.setTimeout(60_000);
    await expect(page.locator('html')).toHaveAttribute('data-locale', 'zh');
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');

    const desktop = captureFor('flightly', 'desktop');
    const routes = captureFor('flightly', 'routes');
    const analytics = captureFor('flightly', 'analytics');
    const card = page.locator('#work .work-card[data-project="flightly"]');
    await card.scrollIntoViewIfNeeded();
    const preview = card.locator('.real-preview');

    await expect(preview.locator('.real-preview__tag')).toHaveText('真实截图');
    await expect(preview.locator('.real-preview__desc')).toHaveText(desktop.pageDescription.zh);
    await expect(preview.locator('.real-preview__meta')).toContainText('截取于 24.12.2026 · 真实截图');
    await expect(preview.locator('.real-preview__corner')).toContainText('截图 01 / 04');
    await expect(preview.locator('.real-preview__media img')).toHaveAttribute('alt', desktop.alt.zh);
    await expect(preview.locator('[data-capture-switch="desktop"]')).toContainText('总览');
    await expect(preview.locator('[data-capture-switch="routes"]')).toContainText('航线工作室');
    await expect(preview.locator('[data-capture-switch="analytics"]')).toContainText('价格分析');
    await expect(preview.locator('[data-capture-switch="mobile"]')).toHaveCount(0);

    const overlay = preview.locator('.real-preview__overlay');
    await expect(overlay.locator('.real-preview__overlay-label')).toHaveText('查看项目');
    await preview.locator('[data-preview-open]').focus();
    await expect.poll(() => overlay.evaluate((element) => getComputedStyle(element).opacity)).toBe('1');

    // Chinese switcher labels drive zh descriptions.
    await preview.locator('[data-capture-switch="routes"]').scrollIntoViewIfNeeded();
    await preview.locator('[data-capture-switch="routes"]').click();
    await expect(preview.locator('.real-preview__desc')).toHaveText(routes.pageDescription.zh);
    await expect(preview.locator('.real-preview__corner')).toContainText('截图 02 / 04');

    await preview.locator('[data-preview-open]').click();
    const detail = page.locator('.detail[data-project="flightly"]');
    await expect(detail).toBeVisible();
    const gallery = detail.locator('[data-project-gallery]');
    await expect(gallery.locator('.detail-gallery__kicker')).toHaveText('真实项目截图');
    await expect(gallery.locator('.detail-gallery__count')).toHaveText('截图 01 / 04');
    await expect(gallery.locator('.detail-gallery__stage img')).toHaveAttribute('alt', desktop.alt.zh);
    await expect(gallery.locator('.detail-gallery__caption p')).toHaveText(desktop.pageDescription.zh);
    await expect(gallery.locator('[data-gallery-source]')).toContainText('打开线上页面');
    await expect(gallery.locator('.detail-gallery__hint')).toContainText('由 Playwright 从线上站点截取');

    await gallery.locator('[data-gallery-thumb="routes"]').scrollIntoViewIfNeeded();
    await gallery.locator('[data-gallery-thumb="routes"]').click();
    await expect(gallery.locator('.detail-gallery__count')).toHaveText('截图 02 / 04');
    await expect(gallery.locator('.detail-gallery__caption p')).toHaveText(routes.pageDescription.zh);
    await expect(gallery.locator('[data-gallery-source]')).toHaveAttribute('href', routes.sourceUrl);
    await expect(gallery.locator('.detail-gallery__stage img')).toHaveAttribute('alt', routes.alt.zh);

    const lightbox = await openLightbox(page);
    await expect(lightbox).toHaveAttribute('aria-label', 'Flightly —— 真实项目截图');
    await expect(lightbox.locator('.preview-lightbox__identity > span')).toHaveText('真实项目截图');
    await expect(lightbox.locator('.preview-lightbox__counter')).toHaveText('截图 02 / 04 · 航线工作室');
    await expect(lightbox.locator('.preview-lightbox__caption p')).toHaveText(routes.pageDescription.zh);
    await expect(lightbox.locator('[data-lightbox-close]')).toHaveAttribute('aria-label', '关闭截图查看器');
    await expect(lightbox.locator('[data-lightbox-prev]')).toHaveAttribute('aria-label', '上一张截图');
    await expect(lightbox.locator('[data-lightbox-next]')).toHaveAttribute('aria-label', '下一张截图');
    await expect(lightbox.locator('[data-lightbox-thumb="routes"]')).toHaveAttribute('aria-pressed', 'true');

    await page.keyboard.press('ArrowRight');
    await expect(lightbox.locator('.preview-lightbox__counter')).toHaveText('截图 03 / 04 · 价格分析');
    await expect(lightbox.locator('.preview-lightbox__caption p')).toHaveText(analytics.pageDescription.zh);
    await expect(lightbox.locator('[data-lightbox-image]')).toHaveAttribute('alt', analytics.alt.zh);
    await expect(lightbox.locator('[data-lightbox-image]')).toHaveAttribute('src', '/previews/flighty/analytics.webp');

    await page.keyboard.press('Escape');
    await expectDetailStillOpenWithFocusOnGallery(page);
    await expect(page.locator('.detail')).toHaveAttribute('data-project', 'flightly');
  });
});

test.describe('reduced motion and real-capture accessibility', () => {
  test.use({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });

  test.beforeEach(async ({ page }) => {
    await stubGitHub(page);
  });

  test('reduced motion keeps real captures visible and the gallery/lightbox fully usable without animation', async ({
    page,
  }) => {
    await gotoHome(page);

    const previews = page.locator('#work .real-preview[data-preview="real-capture"][data-preview-state="ready"]');
    await expect(previews).toHaveCount(4);
    for (const projectId of FORMAL_IDS) {
      const preview = page.locator(`#work .work-card[data-project="${projectId}"] .real-preview`);
      await preview.scrollIntoViewIfNeeded();
      const image = preview.locator('.real-preview__media img');
      await expectImageLoaded(image, 1440, 1000);
      await expect(image).toHaveCSS('opacity', '1');
      await expect(image).toHaveCSS('display', 'block');
      expect(await preview.evaluate((element) => getComputedStyle(element).animationName)).toBe('none');
      expect(await preview.evaluate((element) => getComputedStyle(element).transitionDuration)).toBe('0s');
      await expect(preview.locator('.real-preview__tag')).toBeVisible();
    }

    // Motion reduction removes transitions, not the capture switcher or the viewer.
    const flightly = page.locator('#work .work-card[data-project="flightly"]');
    await flightly.locator('[data-capture-switch="routes"]').click();
    await expect(flightly.locator('.real-preview')).toHaveAttribute('data-capture', 'routes');
    await expectImageLoaded(flightly.locator('.real-preview__media img'), 1440, 1000);

    await flightly.locator('[data-preview-open]').click();
    const detail = page.locator('.detail[data-project="flightly"]');
    await expect(detail).toBeVisible();
    await expect(detail.locator('figure[data-detail-figure="real-capture"]')).toBeVisible();
    const gallery = detail.locator('[data-project-gallery]');
    const stage = gallery.locator('[data-gallery-open]');
    await expectImageLoaded(gallery.locator('.detail-gallery__stage img'), 1440, 1000);

    const lightbox = await openLightbox(page);
    expect(await lightbox.evaluate((element) => getComputedStyle(element).animationName)).toBe('none');
    await expect(lightbox.locator('[data-lightbox-image]')).toHaveAttribute('src', '/previews/flighty/desktop.webp');
    await expectImageLoaded(lightbox.locator('[data-lightbox-image]'), 1440, 1000);
    await expect(lightbox.locator('.preview-lightbox__counter')).toHaveText('CAPTURE 01 / 04 · Overview');

    await page.keyboard.press('ArrowRight');
    await expect(lightbox.locator('.preview-lightbox__counter')).toHaveText('CAPTURE 02 / 04 · Route studio');
    await expect(lightbox.locator('[data-lightbox-image]')).toHaveAttribute('src', '/previews/flighty/routes.webp');
    await expectImageLoaded(lightbox.locator('[data-lightbox-image]'), 1440, 1000);

    await page.keyboard.press('ArrowLeft');
    await expect(lightbox.locator('.preview-lightbox__counter')).toHaveText('CAPTURE 01 / 04 · Overview');
    await page.keyboard.press('Escape');
    await expectDetailStillOpenWithFocusOnGallery(page);
    await expect(stage).toHaveAttribute('data-gallery-active', 'desktop');
  });

  test('the real-capture gallery and lightbox pass axe (WCAG 2 A/AA + best practice)', async ({ page }) => {
    test.setTimeout(60_000);
    await gotoHome(page, '/?project=flightly');
    const detail = page.locator('.detail[data-project="flightly"]');
    await expect(detail).toBeVisible();
    await page.evaluate(() => document.fonts.ready);

    const galleryResult = await new AxeBuilder({ page }).include('.detail-gallery').withTags(AXE_TAGS).analyze();
    expect(
      galleryResult.violations,
      galleryResult.violations.map((violation) => violation.id).join(', '),
    ).toEqual([]);

    const lightbox = await openLightbox(page);
    await expect(lightbox).toBeVisible();
    const lightboxResult = await new AxeBuilder({ page }).include('.preview-lightbox').withTags(AXE_TAGS).analyze();
    expect(
      lightboxResult.violations,
      lightboxResult.violations.map((violation) => violation.id).join(', '),
    ).toEqual([]);
  });
});

test.describe('interactive lab benches remain', () => {
  test.beforeEach(async ({ page }) => {
    await stubGitHub(page);
    await gotoHome(page);
  });

  test('three lab cards keep their generated art, wake/pause controls and real lab interactions', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const labs = page.locator('#experiments .lab-bench .work-card[data-preview-kind="lab-interactive"]');
    await expect(labs).toHaveCount(3);
    expect(await labs.evaluateAll((cards) => cards.map((card) => card.getAttribute('data-project')))).toEqual([
      'attention-atlas',
      'ledgerline',
      'typefield',
    ]);
    // Labs never masquerade as shipped screenshots.
    await expect(page.locator('#experiments .real-preview')).toHaveCount(0);
    await expect(page.locator('#work .work-card[data-preview-kind="lab-interactive"]')).toHaveCount(0);

    for (const labId of ['attention-atlas', 'ledgerline', 'typefield']) {
      const card = page.locator(`#experiments .work-card[data-project="${labId}"]`);
      await card.scrollIntoViewIfNeeded();
      await expect(card).toHaveAttribute('data-preview-kind', 'lab-interactive');
      await expect(card.locator('.work-card__art .art')).toHaveCount(1);
      await expect(card.locator('.art__data')).toContainText(/Demo data|no uploads|Placeholder|Illustrative/i);
      await expect(card.locator('.preview-toggle')).toBeVisible();
      await expect(card).toHaveAttribute('data-running', 'false');

      await card.locator('.work-card__copy').hover();
      await expect(card).toHaveAttribute('data-running', 'true');
      const toggle = card.locator('.preview-toggle');
      await expect(toggle).toHaveAttribute('aria-label', /Pause preview/);
      await toggle.click();
      await expect(card).toHaveAttribute('data-running', 'false');
      await expect(toggle).toHaveAttribute('aria-label', /Play preview/);
      await toggle.click();
      await expect(card).toHaveAttribute('data-running', 'true');

      // Scrolling the lab out of view resets the manual pin and stops it.
      await page.locator('#index').scrollIntoViewIfNeeded();
      await expect(card).toHaveAttribute('data-running', 'false');
    }

    // Attention Atlas: selecting another token/head recomputes the readout.
    const attention = page.locator('#experiments .work-card[data-project="attention-atlas"]');
    await attention.scrollIntoViewIfNeeded();
    const attentionRow = attention.locator('.attn__matrix-wrap .art__label');
    await expect(attentionRow).toContainText('row 6');
    const attentionKicker = attention.locator('.art__kicker');
    const kickerBefore = await attentionKicker.textContent();
    await attention.locator('[data-token-chip]').nth(1).click();
    await expect(attention.locator('[data-token-chip]').nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expect(attention.locator('[data-token-chip]').first()).toHaveAttribute('aria-pressed', 'false');
    await expect(attentionRow).toContainText('row 2');
    const headChip = attention.locator('[data-head-chip]').nth(1);
    await headChip.click();
    await expect(headChip).toHaveAttribute('aria-pressed', 'true');
    await expect(attentionKicker).not.toHaveText(kickerBefore ?? '');

    // Ledgerline: the +/- steppers change the real total and reset restores it.
    const ledger = page.locator('#experiments .work-card[data-project="ledgerline"]');
    await ledger.scrollIntoViewIfNeeded();
    const total = ledger.locator('.ledger__total');
    const totalBefore = await total.textContent();
    await ledger.locator('[data-adjust="increase"]').first().click();
    await expect(total).not.toHaveText(totalBefore ?? '');
    await expect(ledger.locator('[data-preview-reset]')).toBeEnabled();
    await ledger.locator('[data-preview-reset]').click();
    await expect(total).toHaveText(totalBefore ?? '');
    await expect(ledger.locator('[data-preview-reset]')).toBeDisabled();

    // Typefield: the real range input and composition chips reshape the specimen; reset clears it.
    const typefield = page.locator('#experiments .work-card[data-project="typefield"]');
    await typefield.scrollIntoViewIfNeeded();
    const stageLabel = typefield.locator('.type__stage-label--right');
    await expect(stageLabel).toHaveText('900 / 112');
    const size = typefield.locator('[data-preview-control="size"]');
    await size.focus();
    await page.keyboard.press('ArrowRight');
    await expect(stageLabel).toHaveText('900 / 116');
    const tilt = typefield.locator('[data-mode-chip="tilt"]');
    await tilt.click();
    await expect(typefield.locator('.art--type')).toHaveAttribute('data-mode', 'tilt');
    await expect(tilt).toHaveAttribute('aria-pressed', 'true');
    await typefield.locator('[data-preview-reset]').click();
    await expect(stageLabel).toHaveText('900 / 112');
    await expect(typefield.locator('.art--type')).toHaveAttribute('data-mode', 'still');
    await expect(typefield.locator('[data-preview-reset]')).toBeDisabled();

    // Opening a lab case file still renders its interactive plate (no gallery, no real capture).
    await gotoHome(page, '/?project=typefield');
    const detail = page.locator('.detail[data-project="typefield"]');
    await expect(detail).toBeVisible();
    await expect(detail).toHaveAttribute('data-type', 'experiment');
    await expect(detail.locator('.detail__art .art--type.art--interactive')).toBeVisible();
    await expect(detail.locator('[data-project-gallery]')).toHaveCount(0);
    await expect(detail.locator('[data-detail-figure="real-capture"]')).toHaveCount(0);
    await expect(detail.locator('[data-detail-demo-link]')).toHaveAttribute('href', '/demo/typefield');
  });
});
