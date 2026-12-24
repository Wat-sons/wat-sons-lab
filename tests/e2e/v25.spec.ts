import { test, expect, type Locator, type Page } from '@playwright/test';
import { gotoHome, openProjectFromWork, stubGitHub, waitForDetailClosed } from './helpers';

// v25 walks several cards/projects per test and the shared dev server can be busy
// with other suites. Individual assertions keep their 7s expect budget; this only
// stops a long, fully passing walk from being cut off mid-way.
test.describe.configure({ timeout: 180_000 });

// Canonical project id / live URL / repo use the 8-letter "flightly"; only the
// screenshot asset directory and the legacy alias keep the 7-letter "flighty".
const FLIGHTLY_DEMO = 'https://wat-sons.github.io/flightly/';
const FLIGHTLY_SOURCE = 'https://github.com/Wat-sons/flightly';
const STUDY_DEMO = 'https://wat-sons.github.io/quiz/';
const STUDY_SOURCE = 'https://github.com/Wat-sons/Wat-sons.github.io/tree/main/quiz';
const XCPC_DEMO = 'https://wat-sons.github.io/XCPC-VP-Tracker/';
const XCPC_SOURCE = 'https://github.com/Wat-sons/XCPC-VP-Tracker';
const FOOD_DEMO = 'https://wat-sons.github.io/deal-radar/';
const FOOD_SOURCE = 'https://github.com/Wat-sons/deal-radar';
const ARCHIVE_DEMO = 'https://wat-sons.github.io/';
const ARCHIVE_SOURCE = 'https://github.com/Wat-sons/Wat-sons.github.io';

const REGISTER_TITLES = [
  'Flightly',
  'Study Archive',
  'XCPC-VP-Tracker',
  'Food Price Radar',
  'Attention Atlas',
  'Ledgerline',
  'Typefield',
  'Data-Driven Homepage',
];

const REGISTER_SLUGS = [
  'flightly',
  'study-archive',
  'xcpc-vp-tracker',
  'food-price-radar',
  'attention-atlas',
  'ledgerline',
  'typefield',
  'data-driven-homepage',
];

/**
 * The four shipped files show REAL captures of their live deployments.
 * This is the single source of truth shared by the cover, gallery, lightbox
 * and mobile assertions below. `gallerySources[i]` is the live page that
 * `galleryIds[i]` was captured from; the first capture is always the desktop
 * cover and the last one is the real 390×844 mobile capture.
 */
interface CaptureCase {
  slug: 'flightly' | 'study-archive' | 'xcpc-vp-tracker' | 'food-price-radar';
  title: string;
  number: string;
  kind: 'product' | 'tool';
  dir: string;
  coverIds: string[];
  labels: Record<string, string>;
  gallerySources: string[];
  desc: Record<string, RegExp>;
  demo: string;
  source: string;
  pager: [string, string];
}

const CAPTURE_CASES: CaptureCase[] = [
  {
    slug: 'flightly',
    title: 'Flightly',
    number: 'P.01',
    kind: 'product',
    dir: 'flighty',
    coverIds: ['desktop', 'routes', 'analytics'],
    labels: { desktop: 'Overview', routes: 'Route studio', analytics: 'Price analysis', mobile: 'Mobile' },
    gallerySources: [
      'https://wat-sons.github.io/flightly/#/overview',
      'https://wat-sons.github.io/flightly/#/routes',
      'https://wat-sons.github.io/flightly/#/analytics',
      'https://wat-sons.github.io/flightly/#/overview',
    ],
    desc: {
      desktop: /Overview — the AERIAL JOURNAL Vol\. 02\.1 hero with young AERO/,
      routes: /Route studio — the five-route journal with city stamps, young AERO searching/,
      analytics: /Price analysis — young AERO reading the fare notes/,
      mobile: /Mobile overview — young AERO in the airport window/,
    },
    demo: FLIGHTLY_DEMO,
    source: FLIGHTLY_SOURCE,
    pager: ['Data-Driven Homepage', 'Study Archive'],
  },
  {
    slug: 'study-archive',
    title: 'Study Archive',
    number: 'P.02',
    kind: 'product',
    dir: 'study-archive',
    coverIds: ['desktop', 'practice', 'exam', 'wrongbook'],
    labels: { desktop: 'Overview', practice: 'Practice', exam: 'Exam mode', wrongbook: 'Wrong book', mobile: 'Mobile' },
    gallerySources: [
      'https://wat-sons.github.io/quiz/',
      'https://wat-sons.github.io/quiz/blockchain/',
      'https://wat-sons.github.io/quiz/blockchain/',
      'https://wat-sons.github.io/quiz/blockchain/',
      'https://wat-sons.github.io/quiz/',
    ],
    desc: {
      desktop: /Question bank index — the real two-bank catalogue/,
      practice: /Real practice — Blockchain final revision/,
      exam: /Exam mode — answers are held for one submit/,
      wrongbook: /Wrong-answer notebook — a real answered question/,
      mobile: /Mobile question-bank index — captured from the real responsive layout at 390×844/,
    },
    demo: STUDY_DEMO,
    source: STUDY_SOURCE,
    pager: ['Flightly', 'XCPC-VP-Tracker'],
  },
  {
    slug: 'xcpc-vp-tracker',
    title: 'XCPC-VP-Tracker',
    number: 'P.03',
    kind: 'tool',
    dir: 'xcpc-vp-tracker',
    coverIds: ['desktop', 'dashboard', 'archive', 'matrix'],
    labels: { desktop: 'Overview', dashboard: 'Player HUD', archive: 'Archive', matrix: 'Problem matrix', mobile: 'Mobile' },
    gallerySources: [
      'https://wat-sons.github.io/XCPC-VP-Tracker/',
      'https://wat-sons.github.io/XCPC-VP-Tracker/',
      'https://wat-sons.github.io/XCPC-VP-Tracker/#archive',
      'https://wat-sons.github.io/XCPC-VP-Tracker/',
      'https://wat-sons.github.io/XCPC-VP-Tracker/',
    ],
    desc: {
      desktop: /NEON ARENA — the real XCPC training-system hero/,
      dashboard: /Player HUD & achievements/,
      archive: /Contest archive — 160 real contest records/,
      matrix: /Problem-state matrix/,
      mobile: /Mobile NEON ARENA hero — captured from the real responsive layout at 390×844/,
    },
    demo: XCPC_DEMO,
    source: XCPC_SOURCE,
    pager: ['Study Archive', 'Food Price Radar'],
  },
  {
    slug: 'food-price-radar',
    title: 'Food Price Radar',
    number: 'P.04',
    kind: 'tool',
    dir: 'deal-radar',
    coverIds: ['desktop', 'deals', 'brands', 'archive', 'rules'],
    labels: {
      desktop: 'Overview',
      deals: 'Today’s deals',
      brands: 'Brand zone',
      archive: 'Archive',
      rules: 'Price rules',
      mobile: 'Mobile',
    },
    gallerySources: [
      'https://wat-sons.github.io/deal-radar/',
      'https://wat-sons.github.io/deal-radar/#deals',
      'https://wat-sons.github.io/deal-radar/#brands',
      'https://wat-sons.github.io/deal-radar/#archive',
      'https://wat-sons.github.io/deal-radar/#rules',
      'https://wat-sons.github.io/deal-radar/',
    ],
    desc: {
      desktop: /Deal Radar — the real report hero/,
      deals: /best deals — real 24h alerts/,
      brands: /Brand zone — McDonald/,
      archive: /Group-buy archive — the real SMZDM-sourced deal records/,
      rules: /Price rules — the real detection rules/,
      mobile: /Mobile report hero — captured from the real responsive layout at 390×844/,
    },
    demo: FOOD_DEMO,
    source: FOOD_SOURCE,
    pager: ['XCPC-VP-Tracker', 'Attention Atlas'],
  },
];

const FORMAL_SLUGS = CAPTURE_CASES.map((item) => item.slug);

function galleryIds(item: CaptureCase): string[] {
  return [...item.coverIds, 'mobile'];
}

function totalCaptures(item: CaptureCase): number {
  return item.coverIds.length + 1;
}

function prettyUrl(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
}

/** The live DOM ids are stable (`#work-<slug>`); unlike `[data-project="..."]` they never depend on CSS attribute filters. */
function workCard(page: Page, slug: string): Locator {
  return page.locator(`#work-${slug}`);
}

async function expectBlankTarget(link: Locator, href: string): Promise<void> {
  await expect(link).toHaveAttribute('href', href);
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', /noopener/);
  await expect(link).toHaveAttribute('rel', /noreferrer/);
}

/** Every *visible* element behind `locator` must be at least `minHeight` tall. */
async function expectTouchTargets(locator: Locator, minHeight: number): Promise<void> {
  const measurements = await locator.evaluateAll((elements) =>
    elements
      .filter((element) => {
        const rect = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden';
      })
      .map((element) => ({
        label: element.textContent?.replace(/\s+/g, ' ').trim().slice(0, 48) ?? '',
        height: element.getBoundingClientRect().height,
      })),
  );
  expect(measurements.length).toBeGreaterThan(0);
  expect(measurements.filter((item) => item.height < minHeight)).toEqual([]);
}

async function expectImageLoaded(locator: Locator, width: number, height: number): Promise<void> {
  await expect
    .poll(() =>
      locator.evaluate((node) => {
        const image = node as HTMLImageElement;
        return [image.complete, image.naturalWidth, image.naturalHeight];
      }),
    )
    .toEqual([true, width, height]);
}

/** Reads which buttons in a group are `aria-pressed="true"` and returns the named data attribute for each. */
async function pressedValues(locator: Locator, attribute: string): Promise<string[]> {
  return locator.evaluateAll(
    (elements, name) =>
      elements
        .filter((element) => element.getAttribute('aria-pressed') === 'true')
        .map((element) => element.getAttribute(name) ?? ''),
    attribute,
  );
}

test.describe('V2.5 register: eight files, four shipped and three lab experiments', () => {
  test.beforeEach(async ({ page }) => {
    await stubGitHub(page);
    await gotoHome(page);
  });

  test('home shows four shipped works in lead/reverse/split/band order and three lab experiments', async ({ page }) => {
    const workCards = page.locator('#work .work-card');
    await expect(workCards).toHaveCount(4);
    expect(await workCards.evaluateAll((cards) => cards.map((card) => card.getAttribute('data-project')))).toEqual([
      'flightly',
      'study-archive',
      'xcpc-vp-tracker',
      'food-price-radar',
    ]);
    expect(await workCards.evaluateAll((cards) => cards.map((card) => card.getAttribute('data-variant')))).toEqual([
      'lead',
      'reverse',
      'split',
      'band',
    ]);
    expect(await workCards.evaluateAll((cards) => cards.map((card) => card.getAttribute('data-preview-kind')))).toEqual([
      'real-capture',
      'real-capture',
      'real-capture',
      'real-capture',
    ]);
    await expect(page.locator('#work .work-card__num')).toHaveText(['P.01', 'P.02', 'P.03', 'P.04']);
    await expect(page.locator('#work .work-card__meta')).toContainText([
      'Product · P.01',
      'Product · P.02',
      'Tool · P.03',
      'Tool · P.04',
    ]);
    await expect(page.locator('.works__group-label')).toHaveCount(1);
    await expect(page.locator('.works__group-label')).toHaveText(['Shipped']);
    await expect(page.locator('#work [data-card-demo]')).toHaveCount(4);
    await expect(page.locator('#work [data-card-source]')).toHaveCount(4);

    // Shipped covers are real screenshots; the old generated plates and demo entries are gone.
    await expect(page.locator('#work .real-preview')).toHaveCount(4);
    await expect(page.locator('#work .art')).toHaveCount(0);
    await expect(page.locator('#work .preview-toggle')).toHaveCount(0);
    await expect(page.locator('#work [data-study-entry], #work [data-food-entry]')).toHaveCount(0);
    await expect(page.locator('#work .works__intro')).toContainText(
      'Every cover is a real capture from its live deployment',
    );
    await expect(page.locator('#work .works__intro')).toContainText(
      'The lab experiments below keep their operable plates.',
    );
    await expect(page.locator('#work .works__intro')).not.toContainText('Every plate is an operable miniature');
    await expect(page.locator('#work .works__hint')).toContainText('Switch the real captures');
    await expect(page.locator('#work .works__hint')).toContainText('lab plates stay operable below');

    const labCards = page.locator('#experiments .lab-bench .work-card');
    await expect(labCards).toHaveCount(3);
    expect(await labCards.evaluateAll((cards) => cards.map((card) => card.getAttribute('data-project')))).toEqual([
      'attention-atlas',
      'ledgerline',
      'typefield',
    ]);
    expect(await labCards.evaluateAll((cards) => cards.map((card) => card.getAttribute('data-variant')))).toEqual([
      'experiment',
      'experiment',
      'experiment',
    ]);
    expect(await labCards.evaluateAll((cards) => cards.map((card) => card.getAttribute('data-preview-kind')))).toEqual([
      'lab-interactive',
      'lab-interactive',
      'lab-interactive',
    ]);
    await expect(page.locator('#experiments .lab-bench .work-card__num')).toHaveText(['L.01', 'L.02', 'L.03']);
    await expect(page.locator('#experiments .lab-bench .work-card__meta')).toContainText([
      'Lab experiment · L.01',
      'Lab experiment · L.02',
      'Lab experiment · L.03',
    ]);
    await expect(page.locator('#experiments .lab-bench [data-card-demo]')).toHaveCount(3);
    await expect(page.locator('#experiments .lab-bench [data-card-source]')).toHaveCount(3);
    await expect(page.locator('.work-card')).toHaveCount(7);

    // The lab bench keeps its operable plates: no real-preview there, three generated arts and three toggles.
    await expect(page.locator('#experiments .lab-bench .real-preview')).toHaveCount(0);
    await expect(page.locator('#experiments .lab-bench .art')).toHaveCount(3);
    await expect(page.locator('#experiments .lab-bench .art--attn')).toHaveCount(1);
    await expect(page.locator('#experiments .lab-bench .art--ledger')).toHaveCount(1);
    await expect(page.locator('#experiments .lab-bench .art--type')).toHaveCount(1);
    await expect(page.locator('#experiments .lab-bench .preview-toggle')).toHaveCount(3);

    // The archive entry is deliberately not on either home shelf; it lives only in the index.
    await expect(page.locator('#work-data-driven-homepage')).toHaveCount(0);
    await expect(page.locator('#experiments #work-data-driven-homepage')).toHaveCount(0);

    const index = page.locator('#index');
    await expect(index.locator('.index-card')).toHaveCount(8);
    await expect(index.locator('.index-card__title')).toHaveText(REGISTER_TITLES);
    await expect(index.locator('.index-card__num')).toHaveText([
      'P.01',
      'P.02',
      'P.03',
      'P.04',
      'L.01',
      'L.02',
      'L.03',
      'A.01',
    ]);
    await expect(index.locator('.index-card .kind-tag')).toHaveText([
      'Product',
      'Product',
      'Tool',
      'Tool',
      'Lab experiment',
      'Lab experiment',
      'Lab experiment',
      'Archive',
    ]);
    await expect(index.locator('.index-card[data-type="archive"]')).toHaveCount(1);
    await expect(index.locator('.index-card[data-type="archive"] .index-card__title')).toHaveText([
      'Data-Driven Homepage',
    ]);

    const nav = page.locator('.primary-nav__link');
    await expect(nav).toHaveCount(4);
    await expect(nav).toContainText(['Work', 'Index', 'Lab', 'Notes']);
    await expect(page.locator('.primary-nav__num')).toHaveText(['02', '03', '04', '05']);
    expect(await nav.evaluateAll((links) => links.map((link) => link.getAttribute('href')))).toEqual([
      '#work',
      '#index',
      '#experiments',
      '#notes',
    ]);
    const sections = await page
      .locator('main section[id], footer[id]')
      .evaluateAll((nodes) => nodes.map((node) => node.id));
    expect(sections).toEqual(['top', 'work', 'index', 'experiments', 'notes', 'colophon']);
    await expect(page.locator('#experiments')).toBeVisible();
    await expect(page.locator('footer#colophon')).toBeVisible();
  });

  test('all four shipped cards keep real demo and source doors, point the cover at the case file and carry no old interactive preview', async ({
    page,
  }) => {
    for (const item of CAPTURE_CASES) {
      const card = workCard(page, item.slug);
      await expect(card).toHaveCount(1);
      await card.scrollIntoViewIfNeeded();

      await expect(card).toHaveAttribute('data-project', item.slug);
      await expect(card).toHaveAttribute('data-type', item.kind);
      await expect(card).toHaveAttribute('data-preview-kind', 'real-capture');
      await expect(card).toHaveAttribute('data-running', 'false');

      const demo = card.locator('[data-card-demo]');
      await expect(demo).toHaveCount(1);
      await expectBlankTarget(demo, item.demo);
      const source = card.locator('[data-card-source]');
      await expect(source).toHaveCount(1);
      await expectBlankTarget(source, item.source);

      const open = card.locator('.work-card__open');
      await expect(open).toHaveAttribute('href', `?project=${item.slug}`);
      await expect(open).toContainText('Open case file');

      // The cover itself is a real link into the same case file.
      const coverLink = card.locator('.real-preview__link');
      await expect(coverLink).toHaveAttribute('href', `?project=${item.slug}`);
      await expect(coverLink.locator('img')).toBeVisible();

      const preview = card.locator('.real-preview');
      await expect(preview).toHaveAttribute('data-preview', 'real-capture');
      await expect(preview).toHaveAttribute('data-preview-state', 'ready');
      await expect(preview).toHaveAttribute('data-capture', 'desktop');
      await expect(preview).toHaveAttribute('data-capture-count', String(totalCaptures(item)));
      await expect(preview.locator('.real-preview__tag')).toHaveText('REAL CAPTURE');
      await expect(preview.locator('.real-preview__id')).toHaveText(`WAT—SONS / PROJECT ${item.number}`);
      await expect(preview.locator('.real-preview__url')).toHaveText(prettyUrl(item.gallerySources[0]));
      await expect(preview.locator('[data-capture-switch]')).toHaveCount(item.coverIds.length);

      // None of the superseded interactive covers survived on a shipped card.
      await expect(
        card.locator(
          '.art, .preview-toggle, [data-study-entry], [data-food-entry], [data-route-id], [data-tile], [data-study-type], [data-food-brand]',
        ),
      ).toHaveCount(0);

      // Only the two real doors leave the site; both are safe new-tab links.
      const external = await card.locator('a[target="_blank"]').evaluateAll((anchors) =>
        anchors.map((anchor) => ({
          href: anchor.getAttribute('href'),
          target: anchor.getAttribute('target'),
          rel: anchor.getAttribute('rel'),
        })),
      );
      expect(external).toHaveLength(2);
      for (const link of external) {
        expect(link.target).toBe('_blank');
        expect(link.rel).toBe('noopener noreferrer');
        expect(link.href).toMatch(/^https:\/\//);
      }
    }

    // Shipped cards were never part of the old hover-driven plate animation.
    await expect(workCard(page, 'flightly')).toHaveAttribute('data-running', 'false');
  });
});

test.describe('V2.5 index: type, category and search over the eight-file register', () => {
  test.beforeEach(async ({ page }) => {
    await stubGitHub(page);
    await gotoHome(page);
  });

  test('type chips filter the register, refresh counts, and compose with the category chips', async ({ page }) => {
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
    expect(await index.locator('.kind-chip').evaluateAll((chips) => chips.map((chip) => chip.getAttribute('data-type-filter')))).toEqual([
      'all',
      'product',
      'tool',
      'experiment',
      'archive',
    ]);
    await expect(index.locator('.filter-chip')).toHaveCount(5);
    await expect(index.locator('.filter-chip')).toHaveText([
      'ALL08',
      'MONITORING & DATA02',
      'LEARNING & COMPETITION02',
      'LAB & INTERFACE03',
      'ARCHIVE01',
    ]);
    expect(await index.locator('.filter-chip').evaluateAll((chips) => chips.map((chip) => chip.getAttribute('data-category')))).toEqual([
      'all',
      'monitoring',
      'learning',
      'lab',
      'archive',
    ]);
    await expect(index.getByLabel('Search projects')).toBeVisible();
    await expect(index.locator('[data-type-filter="all"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(index.locator('[data-category="all"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#index-results-count')).toHaveText('Showing 08 of 08 files');
    await expect(index.locator('.index-card')).toHaveCount(8);

    await index.locator('[data-type-filter="product"]').click();
    await expect(index.locator('.index-card__title')).toHaveText(['Flightly', 'Study Archive']);
    await expect(page).toHaveURL(/[?&]type=product(?:&|$)/);
    await expect(index.locator('[data-type-filter="product"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(index.locator('[data-type-filter="all"]')).toHaveAttribute('aria-pressed', 'false');
    await expect(index.locator('.filter-chip[data-category="monitoring"]')).toContainText('01');
    await expect(index.locator('.filter-chip[data-category="learning"]')).toContainText('01');
    await expect(index.locator('.filter-chip[data-category="lab"]')).toContainText('00');
    await expect(index.locator('.filter-chip[data-category="archive"]')).toContainText('00');
    await expect(page.locator('#index-results-count')).toHaveText('Showing 02 of 08 files');

    await index.locator('[data-type-filter="tool"]').click();
    await expect(index.locator('.index-card__title')).toHaveText(['XCPC-VP-Tracker', 'Food Price Radar']);
    await expect(page).toHaveURL(/[?&]type=tool(?:&|$)/);
    await expect(index.locator('.index-card .kind-tag')).toHaveText(['Tool', 'Tool']);
    await expect(page.locator('#index-results-count')).toHaveText('Showing 02 of 08 files');

    await index.locator('[data-type-filter="archive"]').click();
    await expect(index.locator('.index-card')).toHaveCount(1);
    await expect(index.locator('.index-card__title')).toHaveText(['Data-Driven Homepage']);
    await expect(page).toHaveURL(/[?&]type=archive(?:&|$)/);
    await expect(index.locator('.index-card')).toHaveAttribute('data-type', 'archive');
    await expect(index.locator('.index-card .kind-tag')).toHaveText(['Archive']);
    await expect(page.locator('#index-results-count')).toHaveText('Showing 01 of 08 files');

    await index.locator('[data-type-filter="all"]').click();
    await expect(index.locator('.index-card')).toHaveCount(8);

    await index.locator('.filter-chip[data-category="monitoring"]').click();
    await expect(index.locator('.index-card__title')).toHaveText(['Flightly', 'Food Price Radar']);
    await expect(page).toHaveURL(/[?&]category=monitoring(?:&|$)/);
    await expect(index.locator('.filter-chip[data-category="monitoring"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#index-results-count')).toHaveText('Showing 02 of 08 files');

    await index.locator('[data-type-filter="product"]').click();
    await expect(index.locator('.index-card__title')).toHaveText(['Flightly']);
    await expect(page).toHaveURL(/[?&]type=product(?:&|$)/);
    await expect(page).toHaveURL(/[?&]category=monitoring(?:&|$)/);
    await expect(page.locator('#index-results-count')).toHaveText('Showing 01 of 08 files');
  });

  test('type, category and q URLs restore the same filtered view, and search finds the new projects', async ({ page }) => {
    // Seven full navigations + Chinese search on a cold dev server can exceed the
    // default 35s budget on a loaded Windows test machine; assertions are unchanged.
    test.setTimeout(120_000);
    await gotoHome(page, '/?type=product');
    await expect(page.locator('#index .index-card__title')).toHaveText(['Flightly', 'Study Archive']);
    await expect(page.locator('#index [data-type-filter="product"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#index-results-count')).toHaveText('Showing 02 of 08 files');

    await gotoHome(page, '/?type=tool');
    await expect(page.locator('#index .index-card__title')).toHaveText(['XCPC-VP-Tracker', 'Food Price Radar']);
    await expect(page.locator('#index [data-type-filter="tool"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#index-results-count')).toHaveText('Showing 02 of 08 files');

    await gotoHome(page, '/?type=archive');
    await expect(page.locator('#index .index-card')).toHaveCount(1);
    await expect(page.locator('#index .index-card__title')).toHaveText(['Data-Driven Homepage']);
    await expect(page.locator('#index [data-type-filter="archive"]')).toHaveAttribute('aria-pressed', 'true');

    await gotoHome(page, '/?category=monitoring');
    await expect(page.locator('#index .index-card__title')).toHaveText(['Flightly', 'Food Price Radar']);
    await expect(page.locator('#index [data-category="monitoring"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#index [data-type-filter="all"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#index-results-count')).toHaveText('Showing 02 of 08 files');

    await gotoHome(page, '/?type=product&category=learning');
    await expect(page.locator('#index .index-card__title')).toHaveText(['Study Archive']);
    await expect(page.locator('#index [data-type-filter="product"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#index [data-category="learning"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#index-results-count')).toHaveText('Showing 01 of 08 files');

    await gotoHome(page, '/?q=food');
    const index = page.locator('#index');
    const search = index.getByLabel('Search projects');
    await expect(search).toHaveValue('food');
    await expect(index.locator('.index-card__title')).toHaveText(['Food Price Radar']);

    await search.fill('刷题小站');
    await expect(page).toHaveURL(new RegExp('q=' + encodeURIComponent('刷题小站')));
    await expect(index.locator('.index-card__title')).toHaveText(['Study Archive']);
    await expect(page.locator('#index-results-count')).toHaveText('Showing 01 of 08 files');

    await search.fill('雷达');
    await expect(page).toHaveURL(new RegExp('q=' + encodeURIComponent('雷达')));
    await expect(index.locator('.index-card__title')).toHaveText(['Food Price Radar']);

    await index.locator('.search-field__clear').click();
    await expect(search).toHaveValue('');
    await expect(search).toBeFocused();
    await expect(index.locator('.index-card')).toHaveCount(8);
    await expect(page).not.toHaveURL(/[?&]q=/);
  });
});

test.describe('V2.5 real-capture covers: four shipped files switch between real screenshots', () => {
  test.beforeEach(async ({ page }) => {
    await stubGitHub(page);
    await gotoHome(page);
  });

  test('each shipped cover starts on the real desktop capture and every switcher chip changes capture, image, caption and corner count', async ({
    page,
  }) => {
    for (const item of CAPTURE_CASES) {
      const card = workCard(page, item.slug);
      await card.scrollIntoViewIfNeeded();
      const preview = card.locator('.real-preview');
      await expect(preview).not.toHaveClass(/is-compact/);
      await expect(preview).toHaveAttribute('data-preview', 'real-capture');
      await expect(preview).toHaveAttribute('data-preview-state', 'ready');
      await expect(preview).toHaveAttribute('data-project', item.slug);
      await expect(preview).toHaveAttribute('data-capture', 'desktop');
      await expect(preview).toHaveAttribute('data-capture-count', String(totalCaptures(item)));

      await expect(preview.locator('.real-preview__tag')).toHaveText('REAL CAPTURE');
      await expect(preview.locator('.real-preview__id')).toHaveText(`WAT—SONS / PROJECT ${item.number}`);
      await expect(preview.locator('.real-preview__url')).toHaveText(prettyUrl(item.gallerySources[0]));
      await expect(preview.locator('.real-preview__meta')).toHaveText(
      item.slug === 'flightly' ? 'CAPTURED 24.12.2026 · REAL CAPTURE' : 'CAPTURED 20.12.2026 · REAL CAPTURE',
      );
      await expect(preview.locator('.real-preview__desc')).toHaveText(item.desc.desktop);
      await expect(preview.locator('.real-preview__corner')).toHaveText(`CAPTURE 01 / 0${totalCaptures(item)}`);
      await expect(preview.locator('.sr-only')).toContainText(item.title);
      await expect(preview.locator('.real-preview__overlay')).toHaveText('VIEW PROJECT');

      const img = preview.locator('.real-preview__link img');
      await expect(img).toHaveAttribute('src', `/previews/${item.dir}/desktop.webp`);
      expect((await img.getAttribute('alt'))?.length ?? 0).toBeGreaterThan(20);
      await expectImageLoaded(img, 1440, 1000);

      const switcher = preview.locator('.real-preview__switcher');
      await expect(switcher).toHaveAttribute('role', 'group');
      await expect(switcher).toHaveAttribute('aria-label', 'Switch real screenshot');
      const chips = switcher.locator('[data-capture-switch]');
      await expect(chips).toHaveCount(item.coverIds.length);
      expect(await chips.evaluateAll((buttons) => buttons.map((button) => button.getAttribute('data-capture-switch')))).toEqual(
        item.coverIds,
      );
      expect(
        await chips.evaluateAll((buttons) => buttons.map((button) => button.tagName)),
      ).toEqual(item.coverIds.map(() => 'BUTTON'));
      expect(await chips.evaluateAll((buttons) => buttons.map((button) => button.textContent?.replace(/\s+/g, ' ').trim()))).toEqual(
        item.coverIds.map((id, index) => `0${index + 1}${item.labels[id]}`),
      );
      await expect(chips.nth(0)).toHaveAttribute('aria-pressed', 'true');

      for (let index = 0; index < item.coverIds.length; index += 1) {
        const id = item.coverIds[index];
        await chips.nth(index).click();
        await expect(preview).toHaveAttribute('data-capture', id);
        await expect(img).toHaveAttribute('src', `/previews/${item.dir}/${id}.webp`);
        await expect(preview.locator('.real-preview__desc')).toHaveText(item.desc[id]);
        await expect(preview.locator('.real-preview__corner')).toHaveText(
          `CAPTURE 0${index + 1} / 0${totalCaptures(item)}`,
        );
        await expect(chips.nth(index)).toHaveAttribute('aria-pressed', 'true');
        for (let other = 0; other < item.coverIds.length; other += 1) {
          if (other !== index) await expect(chips.nth(other)).toHaveAttribute('aria-pressed', 'false');
        }
        // Switching the cover is not a navigation: the case file stays closed.
        await expect(page.locator('.detail')).toHaveCount(0);
      }

      // Put the cover back on Overview before moving to the next shipped file.
      await chips.nth(0).click();
      await expect(preview).toHaveAttribute('data-capture', 'desktop');
      await expect(img).toHaveAttribute('src', `/previews/${item.dir}/desktop.webp`);
      await expect(preview.locator('.real-preview__desc')).toHaveText(item.desc.desktop);
    }

    await expect(page).not.toHaveURL(/project=/);
    await expect(page.locator('.detail')).toHaveCount(0);
  });

  test('hovering a real cover reveals VIEW PROJECT and the screenshot link opens its case file, restoring focus to that link on close', async ({
    page,
  }) => {
    const card = workCard(page, 'flightly');
    await card.scrollIntoViewIfNeeded();
    const overlay = card.locator('.real-preview__overlay');
    await expect(overlay).toHaveAttribute('aria-hidden', 'true');
    await expect(overlay).toHaveCSS('opacity', '0');

    await card.locator('.real-preview__link').hover();
    await expect(overlay).toHaveCSS('opacity', '1');
    await expect(overlay).toHaveText('VIEW PROJECT');
    // A shipped cover is a still capture, not a hover-woken lab plate.
    await expect(card).toHaveAttribute('data-running', 'false');

    await card.locator('.real-preview__link').click();
    const dialog = page.getByRole('dialog', { name: 'Flightly' });
    await expect(dialog).toBeVisible();
    await expect(page).toHaveURL(/[?&]project=flightly(?:&|$)/);
    await expect(page.locator('.detail__close')).toBeFocused();

    await page.keyboard.press('Escape');
    await waitForDetailClosed(page);
    await expect(page).not.toHaveURL(/project=/);

    // Focus returns to the cover link that opened the case file.
    await expect
      .poll(() =>
        page.evaluate(() => {
          const element = document.activeElement as HTMLElement | null;
          return element
            ? {
                className: element.className,
                previewOpen: element.hasAttribute('data-preview-open'),
                href: element.getAttribute('href'),
              }
            : null;
        }),
      )
      .toEqual({ className: 'real-preview__link', previewOpen: true, href: '?project=flightly' });
  });
});

test.describe('V2.5 lab bench: interactive experiments stay operable', () => {
  test.beforeEach(async ({ page }) => {
    await stubGitHub(page);
    await gotoHome(page);
  });

  test('three lab cards keep their generated plates and a working preview toggle while shipped cards no longer have one', async ({
    page,
  }) => {
    for (const [slug, artClass, labSource] of [
      [
        'attention-atlas',
        'art--attn',
        'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/AttentionDemo.tsx',
      ],
      ['ledgerline', 'art--ledger', 'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/LedgerDemo.tsx'],
      ['typefield', 'art--type', 'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/TypefieldDemo.tsx'],
    ] as const) {
      const card = workCard(page, slug);
      await card.scrollIntoViewIfNeeded();
      await expect(card).toHaveAttribute('data-preview-kind', 'lab-interactive');
      await expect(card.locator('.real-preview')).toHaveCount(0);
      await expect(card.locator(`.${artClass}`)).toBeVisible();
      await expect(card.locator('.preview-toggle')).toHaveCount(1);
      await expect(card.locator('.preview-toggle')).toContainText(/Play preview/i);
      await expect(card.locator('.preview-toggle')).toHaveAttribute('aria-label', /Play preview/);
      await expect(card.locator('[data-card-demo]')).toHaveAttribute('href', `/demo/${slug}`);
      await expect(card.locator('[data-card-demo]')).not.toHaveAttribute('target', '_blank');
      await expectBlankTarget(card.locator('[data-card-source]'), labSource);

      // Hover wakes the plate; leaving it puts the plate back to rest.
      await card.locator('.work-card__copy').hover();
      await expect(card).toHaveAttribute('data-running', 'true');
      await expect(card.locator('.preview-toggle')).toContainText(/Pause preview/i);
      await page.mouse.move(8, 8);
      await expect(card).toHaveAttribute('data-running', 'false');
      await expect(card.locator('.preview-toggle')).toContainText(/Play preview/i);
    }

    const attention = workCard(page, 'attention-atlas');
    await attention.scrollIntoViewIfNeeded();
    await attention.locator('.work-card__copy').hover();
    await expect(attention).toHaveAttribute('data-running', 'true');

    // The preview toggle pins pause and play even while the pointer stays on the card.
    const toggle = attention.locator('.preview-toggle');
    await toggle.click();
    await expect(attention).toHaveAttribute('data-running', 'false');
    await expect(toggle).toContainText(/Play preview/i);
    await toggle.click();
    await expect(attention).toHaveAttribute('data-running', 'true');
    await expect(toggle).toContainText(/Pause preview/i);
    await page.mouse.move(8, 8);

    // Scrolling the plate out of view stops playback.
    await page.locator('#index').scrollIntoViewIfNeeded();
    await expect(attention).toHaveAttribute('data-running', 'false');
  });

  test('the lab controls still drive the attention readout, the ledger total and the typefield mode', async ({ page }) => {
    // Attention Atlas: token + head chips change the readout and kicker.
    const attention = workCard(page, 'attention-atlas');
    await attention.scrollIntoViewIfNeeded();
    const tokenChips = attention.locator('[data-token-chip]');
    const headChips = attention.locator('[data-head-chip]');
    await expect(tokenChips).toHaveCount(6);
    await expect(headChips).toHaveCount(3);
    await expect(attention.locator('.art--attn')).toContainText('Attention Atlas / Head 03');
    expect(await pressedValues(tokenChips, 'data-token-chip')).toEqual(['light']);
    expect(await pressedValues(headChips, 'data-head-chip')).toEqual(['2']);

    await tokenChips.nth(3).click();
    await headChips.nth(0).click();
    expect(await pressedValues(tokenChips, 'data-token-chip')).toEqual(['the']);
    expect(await pressedValues(headChips, 'data-head-chip')).toEqual(['0']);
    await expect(attention.locator('.art--attn')).toContainText('Attention Atlas / Head 01');
    await expect(attention.locator('.attn__readout')).toContainText(/Source\s+the/);
    await expect(attention.locator('.attn__readout')).toContainText(/Top target\s+held/);

    // Ledgerline: a + stepper moves the week total, reset restores the seed week.
    const ledger = workCard(page, 'ledgerline');
    await ledger.scrollIntoViewIfNeeded();
    await expect(ledger.locator('.art--ledger')).toBeVisible();
    await expect(ledger.locator('.ledger__row')).toHaveCount(5);
    await expect(ledger.locator('[data-adjust]')).toHaveCount(10);
    const total = ledger.locator('.ledger__total');
    const initialTotal = (await total.innerText()).trim();
    await expect(ledger.locator('[data-preview-reset]')).toBeDisabled();
    await ledger.locator('[data-adjust]').nth(1).click();
    await expect(total).not.toHaveText(initialTotal);
    await expect(ledger.locator('[data-preview-reset]')).toBeEnabled();
    await ledger.locator('[data-preview-reset]').click();
    await expect(total).toHaveText(initialTotal);
    await expect(ledger.locator('[data-preview-reset]')).toBeDisabled();

    // Typefield: a mode chip switches the specimen mode and pressed state.
    const typefield = workCard(page, 'typefield');
    await typefield.scrollIntoViewIfNeeded();
    await expect(typefield.locator('.art--type')).toHaveAttribute('data-mode', 'still');
    await expect(typefield.locator('[data-mode-chip]')).toHaveCount(3);
    await expect(typefield.locator('[data-mode-chip]')).toHaveText(['Still', 'Echo', 'Tilt']);
    await typefield.locator('[data-mode-chip]').nth(1).click();
    await expect(typefield.locator('.art--type')).toHaveAttribute('data-mode', 'echo');
    expect(await pressedValues(typefield.locator('[data-mode-chip]'), 'data-mode-chip')).toEqual(['echo']);
  });
});

test.describe('V2.5 case files for the new real projects', () => {
  test.beforeEach(async ({ page }) => {
    await stubGitHub(page);
  });

  test('Study Archive deep link: product case file, verification, real demo, parent-repo source and a 5-capture real gallery', async ({
    page,
  }) => {
    await gotoHome(page, '/?project=study-archive');
    const dialog = page.getByRole('dialog', { name: 'Study Archive' });
    await expect(dialog).toBeVisible();
    await expect(page.locator('.detail')).toHaveAttribute('data-type', 'product');
    await expect(page.locator('.detail__close')).toBeFocused();
    await expect(dialog.locator('#detail-title')).toHaveText('Study Archive');
    await expect(dialog.locator('.detail__name-zh')).toContainText('刷题小站');
    await expect(dialog.locator('.detail__topline .kind-tag')).toHaveText('Product');

    const verification = dialog.locator('[data-detail-verification]');
    await expect(verification).toBeVisible();
    await expect(verification.locator('.detail__facts li')).toHaveCount(3);
    await expect(verification.locator('.detail__facts')).toContainText('446');
    await expect(verification.locator('.detail__verification-notes')).toContainText('Verified');

    const demo = dialog.locator('[data-detail-demo-link]');
    await expect(demo).toHaveCount(1);
    await expectBlankTarget(demo, STUDY_DEMO);
    await expect(demo).toContainText('Open real demo');
    const source = dialog.locator('[data-source-link]');
    await expect(source).toHaveCount(1);
    await expectBlankTarget(source, STUDY_SOURCE);
    await expect(source).toContainText('Source in parent repository');
    const sourceHint = dialog.locator('.detail__link-hint', { hasText: 'subdirectory' });
    await expect(sourceHint).toContainText('Wat-sons/Wat-sons.github.io');
    await expect(sourceHint).toContainText('quiz/');
    await expect(dialog.locator('[data-github-panel]')).toHaveAttribute('data-github-repo', 'Wat-sons/Wat-sons.github.io');
    await expect(dialog.locator('[data-github-panel]')).toHaveAttribute('data-github-source', 'live');
    await expect(dialog.locator('.detail__github-parent')).toContainText('parent repository');

    // No embedded sample desk, no in-page study door, no legacy art: the cover is a real gallery now.
    await expect(dialog.locator('[data-detail-study-link]')).toHaveCount(0);
    await expect(dialog.locator('a[href^="/demo/"]')).toHaveCount(0);
    await expect(dialog.locator('.detail__art, .art, [data-preview]')).toHaveCount(0);
    await expect(dialog.locator('[data-detail-figure]')).toHaveAttribute('data-detail-figure', 'real-capture');

    const gallery = dialog.locator('[data-project-gallery]');
    await expect(gallery).toHaveCount(1);
    await expect(gallery).toHaveAttribute('data-gallery-state', 'ready');
    await expect(gallery.locator('.detail-gallery__kicker')).toHaveText('REAL PROJECT CAPTURE');
    await expect(gallery.locator('.detail-gallery__count')).toHaveText('CAPTURE 01 / 05');
    await expect(gallery.locator('.detail-gallery__hint')).toContainText('Captured with Playwright from the live site');
    const thumbs = gallery.locator('[data-gallery-thumb]');
    await expect(thumbs).toHaveCount(5);
    expect(await thumbs.evaluateAll((buttons) => buttons.map((button) => button.getAttribute('data-gallery-thumb')))).toEqual([
      'desktop',
      'practice',
      'exam',
      'wrongbook',
      'mobile',
    ]);
    await expect(thumbs).toHaveText(['Overview', 'Practice', 'Exam mode', 'Wrong book', 'Mobile']);
    await expect(thumbs.nth(0)).toHaveAttribute('aria-pressed', 'true');
    await expect(gallery.locator('[data-gallery-open]')).toHaveAttribute('data-gallery-active', 'desktop');
    await expect(gallery.locator('.detail-gallery__stage img')).toHaveAttribute(
      'src',
      '/previews/study-archive/desktop.webp',
    );
    await expect(gallery.locator('[data-gallery-source]')).toHaveAttribute('href', STUDY_DEMO);

    // Thumbnails drive the stage: counter, real webp, caption and the live source page follow.
    await thumbs.nth(1).click();
    await expect(gallery.locator('.detail-gallery__count')).toHaveText('CAPTURE 02 / 05');
    await expect(thumbs.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expect(thumbs.nth(0)).toHaveAttribute('aria-pressed', 'false');
    await expect(gallery.locator('[data-gallery-open]')).toHaveAttribute('data-gallery-active', 'practice');
    await expect(gallery.locator('.detail-gallery__stage img')).toHaveAttribute(
      'src',
      '/previews/study-archive/practice.webp',
    );
    await expect(gallery.locator('[data-gallery-source]')).toHaveAttribute(
      'href',
      'https://wat-sons.github.io/quiz/blockchain/',
    );
    await expect(gallery.locator('.detail-gallery__caption')).toContainText(/Real practice — Blockchain final revision/);
    await expect(gallery.locator('.detail-gallery__caption')).toContainText(/CAPTURED 20\.12\.2026/);

    await thumbs.nth(4).click();
    await expect(gallery.locator('.detail-gallery__count')).toHaveText('CAPTURE 05 / 05');
    await expect(gallery.locator('.detail-gallery__stage img')).toHaveAttribute(
      'src',
      '/previews/study-archive/mobile.webp',
    );
    await expect(gallery.locator('[data-gallery-source]')).toHaveAttribute('href', STUDY_DEMO);
    await expect(gallery.locator('.detail-gallery__caption')).toContainText(/Mobile question-bank index/);
    await expect(page.locator('[data-preview-lightbox]')).toHaveCount(0);

    const pager = dialog.locator('.detail__pager-btn');
    await expect(pager).toHaveCount(2);
    await expect(pager.locator('strong')).toHaveText(['Flightly', 'XCPC-VP-Tracker']);

    await page.keyboard.press('Escape');
    await waitForDetailClosed(page);
    await expect(page).not.toHaveURL(/project=/);
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.getAttribute('data-project-trigger')))
      .toBe('study-archive');
  });

  test('Food Price Radar deep link: tool case file, verification, real demo, repo source and a 6-capture real gallery', async ({
    page,
  }) => {
    await gotoHome(page, '/?project=food-price-radar');
    const dialog = page.getByRole('dialog', { name: 'Food Price Radar' });
    await expect(dialog).toBeVisible();
    await expect(page.locator('.detail')).toHaveAttribute('data-type', 'tool');
    await expect(page.locator('.detail__close')).toBeFocused();
    await expect(dialog.locator('#detail-title')).toHaveText('Food Price Radar');
    await expect(dialog.locator('.detail__name-zh')).toContainText('团购雷达');
    await expect(dialog.locator('.detail__topline .kind-tag')).toHaveText('Tool');

    const verification = dialog.locator('[data-detail-verification]');
    await expect(verification).toBeVisible();
    await expect(verification.locator('.detail__facts li')).toHaveCount(3);
    await expect(verification.locator('.detail__facts')).toContainText('866');
    await expect(verification.locator('.detail__facts')).toContainText('335 / 275 / 256');
    await expect(verification.locator('.detail__verification-notes')).toContainText('Verified');

    const demo = dialog.locator('[data-detail-demo-link]');
    await expect(demo).toHaveCount(1);
    await expectBlankTarget(demo, FOOD_DEMO);
    await expect(demo).toContainText('Open real demo');
    const source = dialog.locator('[data-source-link]');
    await expect(source).toHaveCount(1);
    await expectBlankTarget(source, FOOD_SOURCE);
    await expect(source).toContainText('GitHub repository');
    const sourceHint = dialog.locator('.detail__link-hint', { hasText: 'Wat-sons/deal-radar' });
    await expect(sourceHint).toContainText('Wat-sons/deal-radar');
    await expect(dialog.locator('[data-github-panel]')).toHaveAttribute('data-github-repo', 'Wat-sons/deal-radar');
    await expect(dialog.locator('[data-github-panel]')).toHaveAttribute('data-github-source', 'live');

    // The illustrative DEMO DATA plate is gone; the gallery shows the real report pages.
    await expect(dialog.locator('[data-detail-study-link]')).toHaveCount(0);
    await expect(dialog.locator('a[href^="/demo/"]')).toHaveCount(0);
    await expect(dialog.locator('.detail__art, .art, [data-preview], [data-food-brand], [data-food-trend]')).toHaveCount(0);
    await expect(dialog.locator('[data-detail-figure]')).toHaveAttribute('data-detail-figure', 'real-capture');

    const gallery = dialog.locator('[data-project-gallery]');
    await expect(gallery).toHaveCount(1);
    await expect(gallery.locator('.detail-gallery__kicker')).toHaveText('REAL PROJECT CAPTURE');
    await expect(gallery.locator('.detail-gallery__count')).toHaveText('CAPTURE 01 / 06');
    const thumbs = gallery.locator('[data-gallery-thumb]');
    await expect(thumbs).toHaveCount(6);
    expect(await thumbs.evaluateAll((buttons) => buttons.map((button) => button.getAttribute('data-gallery-thumb')))).toEqual([
      'desktop',
      'deals',
      'brands',
      'archive',
      'rules',
      'mobile',
    ]);
    await expect(thumbs).toHaveText(['Overview', 'Today’s deals', 'Brand zone', 'Archive', 'Price rules', 'Mobile']);
    await expect(gallery.locator('[data-gallery-source]')).toHaveAttribute('href', FOOD_DEMO);

    await thumbs.nth(2).click();
    await expect(gallery.locator('.detail-gallery__count')).toHaveText('CAPTURE 03 / 06');
    await expect(thumbs.nth(2)).toHaveAttribute('aria-pressed', 'true');
    await expect(gallery.locator('[data-gallery-open]')).toHaveAttribute('data-gallery-active', 'brands');
    await expect(gallery.locator('.detail-gallery__stage img')).toHaveAttribute('src', '/previews/deal-radar/brands.webp');
    await expect(gallery.locator('[data-gallery-source]')).toHaveAttribute('href', 'https://wat-sons.github.io/deal-radar/#brands');
    await expect(gallery.locator('.detail-gallery__caption')).toContainText(/Brand zone — McDonald/);

    await thumbs.nth(4).click();
    await expect(gallery.locator('.detail-gallery__count')).toHaveText('CAPTURE 05 / 06');
    await expect(gallery.locator('.detail-gallery__stage img')).toHaveAttribute('src', '/previews/deal-radar/rules.webp');
    await expect(gallery.locator('[data-gallery-source]')).toHaveAttribute('href', 'https://wat-sons.github.io/deal-radar/#rules');
    await expect(gallery.locator('.detail-gallery__caption')).toContainText(/Price rules — the real detection rules/);

    await thumbs.nth(5).click();
    await expect(gallery.locator('.detail-gallery__count')).toHaveText('CAPTURE 06 / 06');
    await expect(gallery.locator('.detail-gallery__stage img')).toHaveAttribute('src', '/previews/deal-radar/mobile.webp');
    await expect(gallery.locator('[data-gallery-source]')).toHaveAttribute('href', FOOD_DEMO);

    const pager = dialog.locator('.detail__pager-btn');
    await expect(pager).toHaveCount(2);
    await expect(pager.locator('strong')).toHaveText(['XCPC-VP-Tracker', 'Attention Atlas']);

    await page.keyboard.press('Escape');
    await waitForDetailClosed(page);
    await expect(page).not.toHaveURL(/project=/);
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.getAttribute('data-project-trigger')))
      .toBe('food-price-radar');
  });

  test('XCPC-VP-Tracker deep link: tool case file, partial verification, real demo and repo source, and a 5-capture real gallery', async ({
    page,
  }) => {
    await gotoHome(page, '/?project=xcpc-vp-tracker');
    const dialog = page.getByRole('dialog', { name: 'XCPC-VP-Tracker' });
    await expect(dialog).toBeVisible();
    await expect(page.locator('.detail')).toHaveAttribute('data-type', 'tool');
    await expect(page.locator('.detail__close')).toBeFocused();
    await expect(dialog.locator('#detail-title')).toHaveText('XCPC-VP-Tracker');
    await expect(dialog.locator('.detail__topline .kind-tag')).toHaveText('Tool');

    const verification = dialog.locator('[data-detail-verification]');
    await expect(verification).toBeVisible();
    await expect(verification.locator('.detail__facts li')).toHaveCount(4);
    await expect(verification.locator('.detail__facts')).toContainText('160 cards');
    await expect(verification.locator('.detail__facts')).toContainText('1,344');
    await expect(verification.locator('.detail__verification-notes')).toContainText('Partial');

    const demo = dialog.locator('[data-detail-demo-link]');
    await expect(demo).toHaveCount(1);
    await expectBlankTarget(demo, XCPC_DEMO);
    await expect(demo).toContainText('Open real demo');
    const source = dialog.locator('[data-source-link]');
    await expect(source).toHaveCount(1);
    await expectBlankTarget(source, XCPC_SOURCE);
    await expect(source).toContainText('GitHub repository');
    await expect(dialog.locator('[data-github-panel]')).toHaveAttribute('data-github-repo', 'Wat-sons/XCPC-VP-Tracker');

    await expect(dialog.locator('[data-detail-study-link]')).toHaveCount(0);
    await expect(dialog.locator('a[href^="/demo/"]')).toHaveCount(0);
    await expect(dialog.locator('.detail__art, .art, [data-preview]')).toHaveCount(0);
    await expect(dialog.locator('[data-detail-figure]')).toHaveAttribute('data-detail-figure', 'real-capture');

    const gallery = dialog.locator('[data-project-gallery]');
    await expect(gallery).toHaveCount(1);
    await expect(gallery.locator('.detail-gallery__count')).toHaveText('CAPTURE 01 / 05');
    const thumbs = gallery.locator('[data-gallery-thumb]');
    await expect(thumbs).toHaveCount(5);
    expect(await thumbs.evaluateAll((buttons) => buttons.map((button) => button.getAttribute('data-gallery-thumb')))).toEqual([
      'desktop',
      'dashboard',
      'archive',
      'matrix',
      'mobile',
    ]);
    await expect(thumbs).toHaveText(['Overview', 'Player HUD', 'Archive', 'Problem matrix', 'Mobile']);
    await expect(gallery.locator('[data-gallery-source]')).toHaveAttribute('href', XCPC_DEMO);

    await thumbs.nth(1).click();
    await expect(gallery.locator('.detail-gallery__count')).toHaveText('CAPTURE 02 / 05');
    await expect(gallery.locator('.detail-gallery__stage img')).toHaveAttribute(
      'src',
      '/previews/xcpc-vp-tracker/dashboard.webp',
    );
    await expect(gallery.locator('[data-gallery-source]')).toHaveAttribute('href', XCPC_DEMO);
    await expect(gallery.locator('.detail-gallery__caption')).toContainText(/Player HUD & achievements/);

    await thumbs.nth(2).click();
    await expect(gallery.locator('.detail-gallery__count')).toHaveText('CAPTURE 03 / 05');
    await expect(gallery.locator('.detail-gallery__stage img')).toHaveAttribute(
      'src',
      '/previews/xcpc-vp-tracker/archive.webp',
    );
    await expect(gallery.locator('[data-gallery-source]')).toHaveAttribute(
      'href',
      'https://wat-sons.github.io/XCPC-VP-Tracker/#archive',
    );
    await expect(gallery.locator('.detail-gallery__caption')).toContainText(/Contest archive — 160 real contest records/);

    await thumbs.nth(3).click();
    await expect(gallery.locator('.detail-gallery__count')).toHaveText('CAPTURE 04 / 05');
    await expect(gallery.locator('.detail-gallery__stage img')).toHaveAttribute(
      'src',
      '/previews/xcpc-vp-tracker/matrix.webp',
    );
    await expect(gallery.locator('.detail-gallery__caption')).toContainText(/Problem-state matrix/);

    await thumbs.nth(4).click();
    await expect(gallery.locator('.detail-gallery__count')).toHaveText('CAPTURE 05 / 05');
    await expect(gallery.locator('.detail-gallery__stage img')).toHaveAttribute(
      'src',
      '/previews/xcpc-vp-tracker/mobile.webp',
    );
    await expect(gallery.locator('[data-gallery-source]')).toHaveAttribute('href', XCPC_DEMO);

    const pager = dialog.locator('.detail__pager-btn');
    await expect(pager).toHaveCount(2);
    await expect(pager.locator('strong')).toHaveText(['Study Archive', 'Food Price Radar']);

    await page.keyboard.press('Escape');
    await waitForDetailClosed(page);
    await expect(page).not.toHaveURL(/project=/);
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.getAttribute('data-project-trigger')))
      .toBe('xcpc-vp-tracker');
  });

  test('every shipped case file shows its real-capture gallery with the full capture set, live source page and no in-page study link', async ({
    page,
  }) => {
    test.setTimeout(150_000);
    for (const item of CAPTURE_CASES) {
      await gotoHome(page, `/?project=${item.slug}`);
      const dialog = page.getByRole('dialog', { name: item.title });
      await expect(dialog).toBeVisible();
      await expect(page.locator('.detail')).toHaveAttribute('data-type', item.kind);
      await expect(page.locator('.detail')).toHaveAttribute('data-project', item.slug);
      await expect(dialog.locator('[data-detail-figure]')).toHaveAttribute('data-detail-figure', 'real-capture');
      await expect(dialog.locator('.detail__art, .art, [data-preview]')).toHaveCount(0);
      await expect(dialog.locator('[data-detail-study-link]')).toHaveCount(0);
      await expect(dialog.locator('a[href^="/demo/"]')).toHaveCount(0);

      const gallery = dialog.locator('[data-project-gallery]');
      await expect(gallery).toHaveCount(1);
      await expect(gallery).toHaveAttribute('data-gallery-state', 'ready');
      const ids = galleryIds(item);
      const total = ids.length;
      await expect(gallery.locator('.detail-gallery__count')).toHaveText(`CAPTURE 01 / 0${total}`);
      const thumbs = gallery.locator('[data-gallery-thumb]');
      await expect(thumbs).toHaveCount(total);
      expect(await thumbs.evaluateAll((buttons) => buttons.map((button) => button.getAttribute('data-gallery-thumb')))).toEqual(
        ids,
      );
      expect(await thumbs.evaluateAll((buttons) => buttons.map((button) => button.textContent?.replace(/\s+/g, ' ').trim()))).toEqual(
        ids.map((id) => item.labels[id]),
      );

      for (let index = 0; index < total; index += 1) {
        const id = ids[index];
        await thumbs.nth(index).click();
        await expect(gallery.locator('.detail-gallery__count')).toHaveText(
          `CAPTURE 0${index + 1} / 0${total}`,
        );
        await expect(thumbs.nth(index)).toHaveAttribute('aria-pressed', 'true');
        await expect(gallery.locator('[data-gallery-open]')).toHaveAttribute('data-gallery-active', id);
        await expect(gallery.locator('.detail-gallery__stage img')).toHaveAttribute(
          'src',
          `/previews/${item.dir}/${id}.webp`,
        );
        await expect(gallery.locator('[data-gallery-source]')).toHaveAttribute('href', item.gallerySources[index]);
        await expect(gallery.locator('.detail-gallery__caption')).toContainText(item.desc[id]);
      }

      // Real demo and source doors survive next to the gallery.
      await expectBlankTarget(dialog.locator('[data-detail-demo-link]'), item.demo);
      await expectBlankTarget(dialog.locator('[data-source-link]'), item.source);
      await expect(dialog.locator('.detail__pager-btn')).toHaveCount(2);
      await expect(dialog.locator('.detail__pager-btn strong')).toHaveText(item.pager);

      await page.keyboard.press('Escape');
      await waitForDetailClosed(page);
      await expect(page).not.toHaveURL(/project=/);
    }
  });

  test('Data-Driven Homepage: archive-only entry, index → case file, previous-home door, no plate or in-page study, filter survives close', async ({
    page,
  }) => {
    await gotoHome(page);
    await expect(page.locator('#work .work-card')).toHaveCount(4);
    await expect(page.locator('#work-data-driven-homepage')).toHaveCount(0);
    await expect(page.locator('#experiments #work-data-driven-homepage')).toHaveCount(0);
    await expect(page.locator('#index .index-card[data-type="archive"]')).toHaveCount(1);
    await expect(page.locator('#index .index-card[data-type="archive"] .index-card__title')).toHaveText([
      'Data-Driven Homepage',
    ]);

    const index = page.locator('#index');
    await index.scrollIntoViewIfNeeded();
    await index.locator('[data-type-filter="archive"]').click();
    await expect(index.locator('.index-card')).toHaveCount(1);
    await expect(index.locator('.index-card__title')).toHaveText(['Data-Driven Homepage']);
    await expect(page).toHaveURL(/[?&]type=archive(?:&|$)/);

    await index.locator('.index-card__link').click();
    const dialog = page.getByRole('dialog', { name: 'Data-Driven Homepage' });
    await expect(dialog).toBeVisible();
    await expect(page).toHaveURL(/[?&]type=archive(?:&|$)/);
    await expect(page).toHaveURL(/[?&]project=data-driven-homepage(?:&|$)/);
    await expect(page.locator('.detail')).toHaveAttribute('data-type', 'archive');
    await expect(dialog.locator('#detail-title')).toHaveText('Data-Driven Homepage');
    await expect(dialog.locator('.detail__name-zh')).toContainText('数据驱动个人主页');
    await expect(dialog.locator('.detail__topline .kind-tag')).toHaveText('Archive');

    const verification = dialog.locator('[data-detail-verification]');
    await expect(verification).toBeVisible();
    await expect(verification.locator('.detail__facts li')).toHaveCount(3);
    await expect(verification.locator('.detail__verification-notes')).toContainText('Partial');

    const demo = dialog.locator('[data-detail-demo-link]');
    await expect(demo).toHaveCount(1);
    await expectBlankTarget(demo, ARCHIVE_DEMO);
    await expect(demo).toContainText('Open previous home');
    const source = dialog.locator('[data-source-link]');
    await expect(source).toHaveCount(1);
    await expectBlankTarget(source, ARCHIVE_SOURCE);
    await expect(dialog.locator('.detail__link-hint').first()).toContainText('wat-sons.github.io/');
    await expect(dialog.locator('[data-detail-study-link]')).toHaveCount(0);
    await expect(dialog.locator('[data-preview]')).toHaveCount(0);
    await expect(dialog.locator('[data-project-gallery]')).toHaveCount(0);
    await expect(dialog.locator('[data-detail-figure="real-capture"]')).toHaveCount(0);
    await expect(dialog.locator('.detail__art')).toBeVisible();
    await expect(dialog.locator('.art--archive')).toBeVisible();
    await expect(dialog.locator('.art--archive')).toContainText('Archive only');

    const pager = dialog.locator('.detail__pager-btn');
    await expect(pager).toHaveCount(2);
    await expect(pager.locator('strong')).toHaveText(['Typefield', 'Flightly']);

    await page.keyboard.press('Escape');
    await waitForDetailClosed(page);
    await expect(page).not.toHaveURL(/project=/);
    await expect(page).toHaveURL(/[?&]type=archive(?:&|$)/);
    await expect(index.locator('.index-card')).toHaveCount(1);
    await expect(index.locator('[data-type-filter="archive"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(index.locator('.index-card__link')).toBeFocused();
  });
});

test.describe('V2.5 screenshot lightbox', () => {
  test.beforeEach(async ({ page }) => {
    await stubGitHub(page);
    await gotoHome(page, '/?project=flightly');
  });

  test('gallery thumbnails switch the real stage image, counter, caption and live source page', async ({ page }) => {
    const dialog = page.getByRole('dialog', { name: 'Flightly' });
    await expect(dialog).toBeVisible();
    await expect(page.locator('.detail__close')).toBeFocused();

    const item = CAPTURE_CASES[0];
    const ids = galleryIds(item);
    const gallery = dialog.locator('[data-project-gallery]');
    const thumbs = gallery.locator('[data-gallery-thumb]');
    const count = gallery.locator('.detail-gallery__count');
    const stage = gallery.locator('[data-gallery-open]');
    const stageImg = gallery.locator('.detail-gallery__stage img');
    const source = gallery.locator('[data-gallery-source]');
    const caption = gallery.locator('.detail-gallery__caption');

    await expect(count).toHaveText('CAPTURE 01 / 04');
    await expect(thumbs).toHaveCount(4);
    await expect(thumbs).toHaveText(['Overview', 'Route studio', 'Price analysis', 'Mobile']);
    await expect(thumbs.nth(0)).toHaveAttribute('aria-pressed', 'true');
    await expect(stage).toHaveAttribute('data-gallery-active', 'desktop');
    await expect(stageImg).toHaveAttribute('src', '/previews/flighty/desktop.webp');
    await expect(source).toHaveAttribute('href', item.gallerySources[0]);
    await expectImageLoaded(stageImg, 1440, 1000);

    for (let index = 0; index < ids.length; index += 1) {
      const id = ids[index];
      await thumbs.nth(index).click();
      await expect(count).toHaveText(`CAPTURE 0${index + 1} / 04`);
      await expect(stage).toHaveAttribute('data-gallery-active', id);
      await expect(stageImg).toHaveAttribute('src', `/previews/flighty/${id}.webp`);
      await expect(source).toHaveAttribute('href', item.gallerySources[index]);
      await expect(caption).toContainText(item.desc[id]);
      await expect(caption).toContainText(/CAPTURED 24\.12\.2026/);
      await expect(thumbs.nth(index)).toHaveAttribute('aria-pressed', 'true');
      for (let other = 0; other < ids.length; other += 1) {
        if (other !== index) await expect(thumbs.nth(other)).toHaveAttribute('aria-pressed', 'false');
      }
      // Choosing a thumbnail must not pop the lightbox; only the stage opens it.
      await expect(page.locator('[data-preview-lightbox]')).toHaveCount(0);
    }
  });

  test('the stage opens a focused modal viewer: the detail goes inert and Arrow/Home/End keys plus thumbnails drive the capture', async ({
    page,
  }) => {
    const dialog = page.getByRole('dialog', { name: 'Flightly' });
    const gallery = dialog.locator('[data-project-gallery]');
    await gallery.locator('[data-gallery-thumb]').nth(1).click();
    await expect(gallery.locator('.detail-gallery__count')).toHaveText('CAPTURE 02 / 04');

    await gallery.locator('[data-gallery-open]').click();
    const lightbox = page.locator('[data-preview-lightbox]');
    await expect(lightbox).toBeVisible();
    await expect(lightbox).toHaveAttribute('role', 'dialog');
    await expect(lightbox).toHaveAttribute('aria-modal', 'true');
    await expect(lightbox).toHaveAttribute('aria-label', 'Flightly — real project screenshots');
    await expect(page.locator('[data-lightbox-close]')).toBeFocused();
    await expect(page.locator('.detail')).toHaveAttribute('inert', '');
    await expect(page).toHaveURL(/[?&]project=flightly(?:&|$)/);

    const counter = lightbox.locator('.preview-lightbox__counter');
    const image = lightbox.locator('[data-lightbox-image]');
    const lightboxThumbs = lightbox.locator('[data-lightbox-thumb]');
    await expect(counter).toBeVisible();
    await expect(counter).toHaveText('CAPTURE 02 / 04 · Route studio');
    await expect(image).toHaveAttribute('src', '/previews/flighty/routes.webp');
    await expectImageLoaded(image, 1440, 1000);
    await expect(lightboxThumbs).toHaveCount(4);
    // Thumbnails are image-only buttons; their capture label lives in the aria-label.
    await expect(lightboxThumbs.nth(0)).toHaveAttribute('aria-label', /Overview/);
    await expect(lightboxThumbs.nth(1)).toHaveAttribute('aria-label', /Route studio/);
    await expect(lightboxThumbs.nth(1)).toHaveAttribute('aria-pressed', 'true');
    expect(await pressedValues(lightboxThumbs, 'data-lightbox-thumb')).toEqual(['routes']);

    // ArrowRight walks forward; past the last capture it wraps to Overview.
    await page.keyboard.press('ArrowRight');
    await expect(counter).toHaveText('CAPTURE 03 / 04 · Price analysis');
    await expect(image).toHaveAttribute('src', '/previews/flighty/analytics.webp');
    await page.keyboard.press('ArrowRight');
    await expect(counter).toHaveText('CAPTURE 04 / 04 · Mobile');
    await expect(image).toHaveAttribute('src', '/previews/flighty/mobile.webp');
    await page.keyboard.press('ArrowRight');
    await expect(counter).toHaveText('CAPTURE 01 / 04 · Overview');
    await expect(image).toHaveAttribute('src', '/previews/flighty/desktop.webp');

    // ArrowLeft walks back and wraps the other way.
    await page.keyboard.press('ArrowLeft');
    await expect(counter).toHaveText('CAPTURE 04 / 04 · Mobile');
    await expect(image).toHaveAttribute('src', '/previews/flighty/mobile.webp');

    // Home and End jump to the first and last real captures.
    await page.keyboard.press('Home');
    await expect(counter).toHaveText('CAPTURE 01 / 04 · Overview');
    await expect(image).toHaveAttribute('src', '/previews/flighty/desktop.webp');
    await page.keyboard.press('End');
    await expect(counter).toHaveText('CAPTURE 04 / 04 · Mobile');
    await expect(image).toHaveAttribute('src', '/previews/flighty/mobile.webp');

    // The viewer's own thumbnails work too, and the detail underneath stays inert.
    await lightboxThumbs.nth(1).click();
    await expect(counter).toHaveText('CAPTURE 02 / 04 · Route studio');
    await expect(image).toHaveAttribute('src', '/previews/flighty/routes.webp');
    expect(await pressedValues(lightboxThumbs, 'data-lightbox-thumb')).toEqual(['routes']);
    await expect(page.locator('.detail')).toHaveAttribute('inert', '');
  });

  test('Esc closes only the viewer and returns focus to the gallery stage; backdrop and the close button do the same, then Esc closes the case file', async ({
    page,
  }) => {
    const dialog = page.getByRole('dialog', { name: 'Flightly' });
    const gallery = dialog.locator('[data-project-gallery]');
    const stage = gallery.locator('[data-gallery-open]');
    const lightbox = page.locator('[data-preview-lightbox]');
    const detail = page.locator('.detail');

    await expect(page.locator('.detail__close')).toBeFocused();
    await stage.click();
    await expect(lightbox).toBeVisible();
    await expect(page.locator('[data-lightbox-close]')).toBeFocused();
    await expect(detail).toHaveAttribute('inert', '');

    // ESC is owned by the lightbox: the case file stays open, its inert is lifted and the stage gets focus back.
    await page.keyboard.press('Escape');
    await expect(lightbox).toHaveCount(0);
    await expect(detail).toBeVisible();
    await expect(detail).not.toHaveAttribute('inert', '');
    await expect(page).toHaveURL(/[?&]project=flightly(?:&|$)/);
    await expect(stage).toBeFocused();
    await expect(page.locator('.detail__close')).not.toBeFocused();

    // Clicking the backdrop closes the viewer, not the case file.
    await stage.click();
    await expect(lightbox).toBeVisible();
    const backdrop = await lightbox.boundingBox();
    if (!backdrop) throw new Error('Lightbox has no bounding box');
    await page.mouse.click(backdrop.x + 4, backdrop.y + 4);
    await expect(lightbox).toHaveCount(0);
    await expect(detail).toBeVisible();
    await expect(detail).not.toHaveAttribute('inert', '');
    await expect(stage).toBeFocused();

    // The close button returns focus to the stage as well.
    await stage.click();
    await expect(lightbox).toBeVisible();
    await expect(page.locator('[data-lightbox-close]')).toBeFocused();
    await page.locator('[data-lightbox-close]').click();
    await expect(lightbox).toHaveCount(0);
    await expect(detail).toBeVisible();
    await expect(detail).not.toHaveAttribute('inert', '');
    await expect(stage).toBeFocused();

    // Now the case file's own Escape handler closes the detail.
    await page.keyboard.press('Escape');
    await waitForDetailClosed(page);
    await expect(page).not.toHaveURL(/project=/);
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.getAttribute('data-project-trigger')))
      .toBe('flightly');
  });

  test('all four shipped galleries open a viewer with their own capture set, labels and arrow order', async ({ page }) => {
    test.setTimeout(150_000);
    for (const item of CAPTURE_CASES) {
      await gotoHome(page, `/?project=${item.slug}`);
      const gallery = page.locator('[data-project-gallery]');
      await expect(gallery).toHaveCount(1);
      const ids = galleryIds(item);
      const total = ids.length;

      await gallery.locator('[data-gallery-open]').click();
      const lightbox = page.locator('[data-preview-lightbox]');
      await expect(lightbox).toBeVisible();
      await expect(page.locator('[data-lightbox-close]')).toBeFocused();
      await expect(page.locator('.detail')).toHaveAttribute('inert', '');
      await expect(lightbox.locator('.preview-lightbox__identity strong')).toHaveText(item.title);
      await expect(lightbox.locator('.preview-lightbox__counter')).toHaveText(`CAPTURE 01 / 0${total} · Overview`);
      await expect(lightbox.locator('[data-lightbox-image]')).toHaveAttribute(
        'src',
        `/previews/${item.dir}/desktop.webp`,
      );
      await expect(lightbox.locator('[data-lightbox-thumb]')).toHaveCount(total);

      // ArrowRight reaches this project's own second capture.
      await page.keyboard.press('ArrowRight');
      const secondId = ids[1];
      await expect(lightbox.locator('.preview-lightbox__counter')).toHaveText(
        `CAPTURE 02 / 0${total} · ${item.labels[secondId]}`,
      );
      await expect(lightbox.locator('[data-lightbox-image]')).toHaveAttribute(
        'src',
        `/previews/${item.dir}/${secondId}.webp`,
      );
      await expect(lightbox.locator('.preview-lightbox__caption p')).toContainText(item.desc[secondId]);
      expect(await pressedValues(lightbox.locator('[data-lightbox-thumb]'), 'data-lightbox-thumb')).toEqual([secondId]);

      // End reaches the real mobile capture, which is the last item in every gallery.
      await page.keyboard.press('End');
      await expect(lightbox.locator('.preview-lightbox__counter')).toHaveText(
        `CAPTURE 0${total} / 0${total} · Mobile`,
      );
      await expect(lightbox.locator('[data-lightbox-image]')).toHaveAttribute(
        'src',
        `/previews/${item.dir}/mobile.webp`,
      );
      await expect(lightbox.locator('.preview-lightbox__caption p')).toContainText(item.desc.mobile);

      await page.keyboard.press('Escape');
      await expect(lightbox).toHaveCount(0);
      await expect(page.locator('.detail')).toBeVisible();
      await expect(page.locator('.detail')).not.toHaveAttribute('inert', '');
    }
  });
});

test.describe('V2.5 case-file pager', () => {
  test('Next walks all eight files in register order and wraps from Data-Driven Homepage back to Flightly', async ({
    page,
  }) => {
    await stubGitHub(page);
    await gotoHome(page);
    await openProjectFromWork(page, 'flightly');

    const next = page.locator('.detail__pager-btn--next');
    await expect(next).toHaveCount(1);
    await expect(page.locator('[data-project-gallery]')).toHaveCount(1);

    for (let step = 1; step < REGISTER_TITLES.length; step += 1) {
      await next.click();
      await expect(page.locator('#detail-title')).toHaveText(REGISTER_TITLES[step]);
      await expect(page.getByRole('dialog', { name: REGISTER_TITLES[step] })).toBeVisible();
      await expect(page).toHaveURL(
        new RegExp('[?&]project=' + REGISTER_SLUGS[step] + '(?:&|$)'),
      );
      if (REGISTER_SLUGS[step] === 'study-archive') {
        await expect(page.locator('.detail__pager-btn strong')).toHaveText(['Flightly', 'XCPC-VP-Tracker']);
      }

      // Shipping files land on the real gallery; labs land on their interactive art; the archive keeps its own art.
      // Scope every probe to the open case file: the home page underneath still carries its own real-preview covers.
      const detail = page.locator('.detail');
      if (FORMAL_SLUGS.includes(REGISTER_SLUGS[step] as CaptureCase['slug'])) {
        await expect(detail.locator('[data-project-gallery]')).toHaveCount(1);
        await expect(detail.locator('.detail__art, .art, [data-preview]')).toHaveCount(0);
      } else if (REGISTER_SLUGS[step] === 'data-driven-homepage') {
        await expect(detail.locator('[data-project-gallery]')).toHaveCount(0);
        await expect(detail.locator('.art--archive')).toBeVisible();
      } else {
        await expect(detail.locator('[data-project-gallery]')).toHaveCount(0);
        await expect(detail.locator('.detail__art')).toBeVisible();
        await expect(detail.locator('.detail__art .art')).toHaveCount(1);
      }
    }

    // One more Next wraps the register back to the first file.
    await next.click();
    await expect(page.locator('#detail-title')).toHaveText('Flightly');
    await expect(page.getByRole('dialog', { name: 'Flightly' })).toBeVisible();
    await expect(page).toHaveURL(/[?&]project=flightly(?:&|$)/);
    await expect(page.locator('.detail__pager-btn strong')).toHaveText(['Data-Driven Homepage', 'Study Archive']);
    await expect(page.locator('[data-project-gallery]')).toHaveCount(1);

    await page.keyboard.press('Escape');
    await waitForDetailClosed(page);
    await expect(page).not.toHaveURL(/project=/);
  });
});

test.describe('V2.5 mobile and coarse-pointer ergonomics', () => {
  test.describe('390px touch', () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });

    test.beforeEach(async ({ page }) => {
      await stubGitHub(page);
    });

    test('shipped covers swap to the real 390×844 mobile capture with no switcher, while lab plates stay tappable and operable without page overflow', async ({
      page,
    }) => {
      await gotoHome(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

      // Each shipped card is a compact cover: the real mobile screenshot, no desktop switcher, no hover overlay.
      for (const item of CAPTURE_CASES) {
        const card = workCard(page, item.slug);
        await card.scrollIntoViewIfNeeded();
        const preview = card.locator('.real-preview');
        await expect(preview).toHaveClass(/is-compact/);
        await expect(preview).toHaveAttribute('data-capture', 'mobile');
        await expect(preview).toHaveAttribute('data-capture-count', String(totalCaptures(item)));
        await expect(preview.locator('[data-capture-switch]')).toHaveCount(0);
        await expect(preview.locator('.real-preview__switcher')).toHaveCount(0);

        const image = preview.locator('.real-preview__link img');
        await expect(image).toHaveAttribute('src', `/previews/${item.dir}/mobile.webp`);
        expect((await image.getAttribute('alt'))?.length ?? 0).toBeGreaterThan(20);
        await expectImageLoaded(image, 390, 844);

        const metrics = await image.evaluate((node) => {
          const rect = node.getBoundingClientRect();
          const root = node.closest('.real-preview') as HTMLElement;
          const overlay = root.querySelector('.real-preview__overlay') as HTMLElement;
          return {
            left: rect.left,
            right: rect.right,
            width: rect.width,
            height: rect.height,
            viewportWidth: document.documentElement.clientWidth,
            overlayDisplay: getComputedStyle(overlay).display,
          };
        });
        // A portrait crop of the real mobile capture, not the 1440×1000 desktop screenshot.
        expect(metrics.width).toBeGreaterThan(320);
        expect(metrics.width).toBeLessThanOrEqual(360);
        expect(metrics.height).toBeGreaterThan(700);
        expect(metrics.height).toBeLessThanOrEqual(800);
        expect(metrics.height / metrics.width).toBeCloseTo(844 / 390, 2);
        expect(metrics.left).toBeGreaterThanOrEqual(0);
        expect(metrics.right).toBeLessThanOrEqual(metrics.viewportWidth);
        expect(metrics.overlayDisplay).toBe('none');

        await expect(preview.locator('.real-preview__corner')).toHaveText('MOBILE CAPTURE');
        await expect(preview.locator('.real-preview__tag')).toHaveText('REAL CAPTURE');
        await expect(preview.locator('.real-preview__meta')).toHaveText(
          item.slug === 'flightly' ? 'CAPTURED 24.12.2026 · REAL CAPTURE' : 'CAPTURED 20.12.2026 · REAL CAPTURE',
        );
        await expect(preview.locator('.real-preview__desc')).toHaveText(item.desc.mobile);
        await expect(preview.locator('.real-preview__overlay')).toContainText('VIEW PROJECT');

        // The screenshot link still opens the file; both real doors remain tap size.
        const coverLink = preview.locator('.real-preview__link');
        await expect(coverLink).toHaveAttribute('href', `?project=${item.slug}`);
        await expect(coverLink).toBeVisible();
        expect((await coverLink.boundingBox())?.height ?? 0).toBeGreaterThan(700);
        const doors = card.locator('a[data-card-demo], a[data-card-source]');
        await expect(doors).toHaveCount(2);
        await expect(doors.nth(0)).toBeVisible();
        await expect(doors.nth(1)).toBeVisible();
        await expectTouchTargets(doors, 40);
      }

      // The lab bench keeps its three interactive plates, six doors and 44px preview toggles on touch.
      await expect(page.locator('#experiments .lab-bench .work-card')).toHaveCount(3);
      await expect(page.locator('#experiments .lab-bench .real-preview')).toHaveCount(0);
      await expect(page.locator('#experiments .lab-bench .art')).toHaveCount(3);
      const labLinks = page.locator(
        '#experiments .lab-bench a[data-card-demo], #experiments .lab-bench a[data-card-source]',
      );
      await expect(labLinks).toHaveCount(6);
      await page.locator('#experiments .lab-bench').scrollIntoViewIfNeeded();
      await expectTouchTargets(labLinks, 40);

      const attention = workCard(page, 'attention-atlas');
      await attention.scrollIntoViewIfNeeded();
      await expect(attention.locator('.art--attn')).toBeVisible();
      await expect.poll(() => attention.getAttribute('data-running')).toBe('true');
      await expect(attention.locator('.preview-toggle')).toContainText(/Pause preview/i);
      await expectTouchTargets(attention.locator('.preview-toggle'), 43.5);
      await attention.locator('.preview-toggle').tap();
      await expect(attention).toHaveAttribute('data-running', 'false');
      await expect(attention.locator('.preview-toggle')).toContainText(/Play preview/i);
      await attention.locator('.preview-toggle').tap();
      await expect(attention).toHaveAttribute('data-running', 'true');

      // The lab controls still respond to touch: typefield switches mode, ledger adjusts the total.
      const typefield = workCard(page, 'typefield');
      await typefield.scrollIntoViewIfNeeded();
      await typefield.locator('[data-mode-chip]').nth(1).tap();
      await expect(typefield.locator('.art--type')).toHaveAttribute('data-mode', 'echo');
      await expect(typefield.locator('[data-mode-chip]').nth(1)).toHaveAttribute('aria-pressed', 'true');

      const ledger = workCard(page, 'ledgerline');
      await ledger.scrollIntoViewIfNeeded();
      const total = ledger.locator('.ledger__total');
      const initialTotal = (await total.innerText()).trim();
      await ledger.locator('[data-adjust]').nth(1).tap();
      await expect(total).not.toHaveText(initialTotal);
      await ledger.locator('[data-preview-reset]').tap();
      await expect(total).toHaveText(initialTotal);

      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    });

    test('case files fit 390px: real-capture galleries, 48px thumbnails and the real mobile capture on the last thumb', async ({
      page,
    }) => {
      test.setTimeout(150_000);
      for (const item of CAPTURE_CASES) {
        await gotoHome(page, `/?project=${item.slug}`);
        const dialog = page.getByRole('dialog', { name: item.title });
        await expect(dialog).toBeVisible();
        const ids = galleryIds(item);
        const total = ids.length;

        const metrics = await dialog.evaluate((detail) => {
          const gallery = detail.querySelector<HTMLElement>('[data-project-gallery]') as HTMLElement;
          const stage = gallery.querySelector<HTMLElement>('[data-gallery-open]') as HTMLElement;
          const stageImg = stage.querySelector('img') as HTMLImageElement;
          const thumbs = [...gallery.querySelectorAll<HTMLElement>('[data-gallery-thumb]')];
          const fineprint = gallery.querySelector<HTMLElement>('.detail-gallery__fineprint') as HTMLElement;
          const stageRect = stage.getBoundingClientRect();
          const imageRect = stageImg.getBoundingClientRect();
          const galleryRect = gallery.getBoundingClientRect();
          const fineprintRect = fineprint.getBoundingClientRect();
          return {
            documentScrollWidth: document.documentElement.scrollWidth,
            viewportWidth: document.documentElement.clientWidth,
            detailScrollWidth: detail.scrollWidth,
            detailClientWidth: detail.clientWidth,
            galleryRight: galleryRect.right,
            stageLeft: stageRect.left,
            stageRight: stageRect.right,
            stageWidth: stageRect.width,
            imageWidth: imageRect.width,
            imageRight: imageRect.right,
            fineprintRight: fineprintRect.right,
            thumbWidths: thumbs.map((thumb) => thumb.getBoundingClientRect().width),
            thumbHeights: thumbs.map((thumb) => thumb.getBoundingClientRect().height),
            thumbCount: thumbs.length,
            count: gallery.querySelector('.detail-gallery__count')?.textContent?.trim(),
          };
        });

        expect(metrics.documentScrollWidth).toBeLessThanOrEqual(390);
        expect(metrics.detailScrollWidth).toBeLessThanOrEqual(metrics.detailClientWidth);
        expect(metrics.thumbCount).toBe(total);
        expect(metrics.count).toBe(`CAPTURE 01 / 0${total}`);
        expect(Math.min(...metrics.thumbHeights)).toBeGreaterThanOrEqual(48);
        expect(Math.min(...metrics.thumbWidths)).toBeGreaterThanOrEqual(58);
        expect(metrics.stageLeft).toBeGreaterThanOrEqual(0);
        expect(metrics.stageRight).toBeLessThanOrEqual(390);
        expect(metrics.stageWidth).toBeGreaterThan(300);
        expect(metrics.imageRight).toBeLessThanOrEqual(metrics.galleryRight + 1);
        expect(metrics.fineprintRight).toBeLessThanOrEqual(metrics.galleryRight + 1);

        // The last thumbnail is the real mobile capture (390×844), not a scaled desktop shot.
        const thumbs = dialog.locator('[data-gallery-thumb]');
        await thumbs.nth(total - 1).tap();
        await expect(dialog.locator('.detail-gallery__count')).toHaveText(`CAPTURE 0${total} / 0${total}`);
        await expect(thumbs.nth(total - 1)).toHaveAttribute('aria-pressed', 'true');
        await expect(dialog.locator('[data-gallery-open]')).toHaveAttribute('data-gallery-active', 'mobile');
        const stageImage = dialog.locator('.detail-gallery__stage img');
        await expect(stageImage).toHaveAttribute('src', `/previews/${item.dir}/mobile.webp`);
        // The mobile capture is a real 390×844 source image, not a scaled 1440×1000 desktop shot.
        await expectImageLoaded(stageImage, 390, 844);
        await expect(dialog.locator('[data-gallery-source]')).toHaveAttribute(
          'href',
          item.gallerySources[total - 1],
        );
        await expect(dialog.locator('.detail-gallery__caption')).toContainText(item.desc.mobile);

        // Tapping the real stage opens the full-screen viewer on the mobile capture.
        await dialog.locator('[data-gallery-open]').tap();
        const lightbox = page.locator('[data-preview-lightbox]');
        await expect(lightbox).toBeVisible();
        await expect(page.locator('[data-lightbox-close]')).toBeFocused();
        await expect(lightbox.locator('[data-lightbox-image]')).toHaveAttribute(
          'src',
          `/previews/${item.dir}/mobile.webp`,
        );
        await expect(lightbox.locator('.preview-lightbox__counter')).toContainText(`CAPTURE 0${total} / 0${total}`);
        await page.keyboard.press('Escape');
        await expect(lightbox).toHaveCount(0);
        await expect(dialog).toBeVisible();
        await expect(dialog.locator('[data-gallery-open]')).toBeFocused();
      }
    });

    test('the mobile lightbox fits 390px with 44px controls and 48px thumbs, swipes between real captures and closes back to the stage', async ({
      page,
    }) => {
      await gotoHome(page, '/?project=study-archive');
      const dialog = page.getByRole('dialog', { name: 'Study Archive' });
      await expect(dialog).toBeVisible();
      await dialog.locator('[data-gallery-open]').tap();

      const lightbox = page.locator('[data-preview-lightbox]');
      await expect(lightbox).toBeVisible();
      await expect(page.locator('[data-lightbox-close]')).toBeFocused();
      await expect(page.locator('.detail')).toHaveAttribute('inert', '');
      await expect(lightbox.locator('.preview-lightbox__counter')).toBeHidden();
      const image = lightbox.locator('[data-lightbox-image]');
      await expect(image).toHaveAttribute('src', '/previews/study-archive/desktop.webp');
      await expect(image).toBeVisible();

      const metrics = await lightbox.evaluate((root) => {
        const rectOf = (selector: string) => {
          const element = root.querySelector(selector) as HTMLElement | null;
          if (!element) return null;
          const rect = element.getBoundingClientRect();
          return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, width: rect.width, height: rect.height };
        };
        const source = root.querySelector('[data-lightbox-image]') as HTMLImageElement;
        return {
          root: { left: root.getBoundingClientRect().left, right: root.getBoundingClientRect().right, width: root.getBoundingClientRect().width, height: root.getBoundingClientRect().height },
          close: rectOf('[data-lightbox-close]'),
          prev: rectOf('[data-lightbox-prev]'),
          next: rectOf('[data-lightbox-next]'),
          image: rectOf('[data-lightbox-image]'),
          thumbs: [...root.querySelectorAll('[data-lightbox-thumb]')].map((thumb) => {
            const rect = thumb.getBoundingClientRect();
            return { width: rect.width, height: rect.height };
          }),
          naturalWidth: source.naturalWidth,
          naturalHeight: source.naturalHeight,
          documentScrollWidth: document.documentElement.scrollWidth,
        };
      });

      expect(metrics.documentScrollWidth).toBeLessThanOrEqual(390);
      expect(metrics.root.left).toBeGreaterThanOrEqual(0);
      expect(metrics.root.right).toBeLessThanOrEqual(390);
      expect(metrics.root.width).toBeLessThanOrEqual(390);
      expect(metrics.root.height).toBeLessThanOrEqual(844);
      for (const control of [metrics.close, metrics.prev, metrics.next]) {
        expect(control).not.toBeNull();
        expect(control!.width).toBeGreaterThanOrEqual(44);
        expect(control!.height).toBeGreaterThanOrEqual(44);
        expect(control!.left).toBeGreaterThanOrEqual(0);
        expect(control!.right).toBeLessThanOrEqual(390);
      }
      expect(metrics.thumbs).toHaveLength(5);
      for (const thumb of metrics.thumbs) {
        expect(thumb.width).toBeGreaterThanOrEqual(44);
        expect(thumb.height).toBeGreaterThanOrEqual(44);
      }
      expect(metrics.image).not.toBeNull();
      expect(metrics.image!.left).toBeGreaterThanOrEqual(0);
      expect(metrics.image!.right).toBeLessThanOrEqual(390);
      expect(metrics.naturalWidth).toBe(1440);

      // Left swipe advances to the next real capture, right swipe rewinds, and a tiny drag is ignored.
      const stage = lightbox.locator('[data-lightbox-stage]');
      const stageBox = await stage.boundingBox();
      if (!stageBox) throw new Error('Lightbox stage has no bounding box');
      const y = stageBox.y + stageBox.height / 2;
      const swipe = async (fromRatio: number, toRatio: number) => {
        await page.mouse.move(stageBox.x + stageBox.width * fromRatio, y);
        await page.mouse.down();
        await page.mouse.move(stageBox.x + stageBox.width * toRatio, y, { steps: 8 });
        await page.mouse.up();
      };
      const counter = lightbox.locator('.preview-lightbox__counter');
      const lightboxThumbs = lightbox.locator('[data-lightbox-thumb]');
      const pressedIds = async () => pressedValues(lightboxThumbs, 'data-lightbox-thumb');

      await swipe(0.75, 0.25);
      await expect(image).toHaveAttribute('src', '/previews/study-archive/practice.webp');
      await expect(counter).toContainText('CAPTURE 02 / 05');
      expect(await pressedIds()).toEqual(['practice']);

      await swipe(0.25, 0.75);
      await expect(image).toHaveAttribute('src', '/previews/study-archive/desktop.webp');
      await expect(counter).toContainText('CAPTURE 01 / 05');
      expect(await pressedIds()).toEqual(['desktop']);

      await swipe(0.54, 0.46);
      await expect(image).toHaveAttribute('src', '/previews/study-archive/desktop.webp');
      await expect(counter).toContainText('CAPTURE 01 / 05');

      // The 44px next button also works by tap.
      await lightbox.locator('[data-lightbox-next]').tap();
      await expect(image).toHaveAttribute('src', '/previews/study-archive/practice.webp');
      await expect(counter).toContainText('CAPTURE 02 / 05');

      // Escape closes the viewer only; the detail stays open, not inert, with focus back on the stage.
      await page.keyboard.press('Escape');
      await expect(lightbox).toHaveCount(0);
      await expect(dialog).toBeVisible();
      await expect(page.locator('.detail')).not.toHaveAttribute('inert', '');
      await expect(dialog.locator('[data-gallery-open]')).toBeFocused();
    });
  });

  test.describe('coarse pointer at tablet width', () => {
    test.use({ viewport: { width: 1024, height: 900 }, hasTouch: true });

    test.beforeEach(async ({ page }) => {
      await stubGitHub(page);
      await gotoHome(page);
    });

    test('shipped cards keep a tap-driven desktop switcher at 1024px and all card, switcher and lab links clear 40px', async ({
      page,
    }) => {
      for (const item of CAPTURE_CASES) {
        const card = workCard(page, item.slug);
        await card.scrollIntoViewIfNeeded();
        const preview = card.locator('.real-preview');
        await expect(preview).not.toHaveClass(/is-compact/);
        await expect(preview).toHaveAttribute('data-capture', 'desktop');

        const chips = preview.locator('[data-capture-switch]');
        await expect(chips).toHaveCount(item.coverIds.length);
        await expect(preview.locator('.real-preview__switcher')).toBeVisible();
        for (let index = 0; index < item.coverIds.length; index += 1) {
          await expect(chips.nth(index)).toBeVisible();
        }
        await expectTouchTargets(chips, 43.5);

        // Touch still drives the real capture switcher.
        const secondId = item.coverIds[1];
        await chips.nth(1).tap();
        await expect(preview).toHaveAttribute('data-capture', secondId);
        await expect(preview.locator('.real-preview__link img')).toHaveAttribute(
          'src',
          `/previews/${item.dir}/${secondId}.webp`,
        );
        await expect(preview.locator('.real-preview__desc')).toHaveText(item.desc[secondId]);

        await expect(card.locator('.work-card__open')).toBeVisible();
        await expectTouchTargets(card.locator('a[data-card-demo], a[data-card-source], .work-card__open'), 40);
      }

      await expect(page.locator('#experiments .lab-bench .work-card')).toHaveCount(3);
      await expect(page.locator('#experiments .lab-bench .work-card__open')).toHaveCount(3);
      await page.locator('#experiments .lab-bench').scrollIntoViewIfNeeded();
      await expectTouchTargets(
        page.locator(
          '#experiments .lab-bench a[data-card-demo], #experiments .lab-bench a[data-card-source], #experiments .lab-bench a.work-card__open',
        ),
        40,
      );
    });
  });
});
