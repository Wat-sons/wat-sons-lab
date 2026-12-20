import { test, expect, type Locator, type Page } from '@playwright/test';
import { gotoHome, openProjectFromWork, stubGitHub, waitForDetailClosed } from './helpers';

const STUDY_DEMO = 'https://wat-sons.github.io/quiz/';
const STUDY_SOURCE = 'https://github.com/Wat-sons/Wat-sons.github.io/tree/main/quiz';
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

function studyPlate(page: Page): Locator {
  return page.locator('#work .work-card[data-project="study-archive"] [data-preview="study"]');
}

function foodPlate(page: Page): Locator {
  return page.locator('#work .work-card[data-project="food-price-radar"] [data-preview="food-radar"]');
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
    await expect(page.locator('#experiments .lab-bench .work-card__num')).toHaveText(['L.01', 'L.02', 'L.03']);
    await expect(page.locator('#experiments .lab-bench .work-card__meta')).toContainText([
      'Lab experiment · L.01',
      'Lab experiment · L.02',
      'Lab experiment · L.03',
    ]);
    await expect(page.locator('#experiments .lab-bench [data-card-demo]')).toHaveCount(3);
    await expect(page.locator('#experiments .lab-bench [data-card-source]')).toHaveCount(3);
    await expect(page.locator('.work-card')).toHaveCount(7);

    // The archive entry is deliberately not on either home shelf; it lives only in the index.
    await expect(page.locator('#work [data-project="data-driven-homepage"]')).toHaveCount(0);
    await expect(page.locator('#experiments [data-project="data-driven-homepage"]')).toHaveCount(0);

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

  test('Study Archive and Food Price Radar cards ship real demo and source doors with safe new-tab attributes', async ({
    page,
  }) => {
    const expectations = [
      { slug: 'study-archive', demo: STUDY_DEMO, source: STUDY_SOURCE },
      { slug: 'food-price-radar', demo: FOOD_DEMO, source: FOOD_SOURCE },
    ] as const;

    for (const item of expectations) {
      const card = page.locator(`#work .work-card[data-project="${item.slug}"]`);
      await card.scrollIntoViewIfNeeded();
      const demo = card.locator('[data-card-demo]');
      await expect(demo).toHaveCount(1);
      await expectBlankTarget(demo, item.demo);
      const source = card.locator('[data-card-source]');
      await expect(source).toHaveCount(1);
      await expectBlankTarget(source, item.source);
      await expect(card.locator('.work-card__open')).toHaveAttribute('href', `?project=${item.slug}`);
      await expect(card.locator('.work-card__open')).toContainText('Open case file');

      if (item.slug === 'study-archive') {
        await expectBlankTarget(card.locator('[data-study-entry]'), STUDY_DEMO);
        await expectBlankTarget(card.locator('.study-foot a'), STUDY_SOURCE);
      } else {
        await expectBlankTarget(card.locator('[data-food-entry]'), FOOD_DEMO);
      }

      const external = await card.locator('a[target="_blank"]').evaluateAll((anchors) =>
        anchors.map((anchor) => ({
          href: anchor.getAttribute('href'),
          target: anchor.getAttribute('target'),
          rel: anchor.getAttribute('rel'),
        })),
      );
      expect(external.length).toBeGreaterThanOrEqual(3);
      for (const link of external) {
        expect(link.target).toBe('_blank');
        expect(link.rel).toBe('noopener noreferrer');
        expect(link.href).toMatch(/^https:\/\//);
      }
    }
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
    test.setTimeout(60_000);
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

test.describe('V2.5 Study Archive sample desk', () => {
  test.beforeEach(async ({ page }) => {
    await stubGitHub(page);
    await gotoHome(page);
  });

  test('single → multi confirm → judge drives progress and the wrong book, then reset clears everything', async ({
    page,
  }) => {
    const study = studyPlate(page);
    await expect(study).toHaveCount(1);
    await study.scrollIntoViewIfNeeded();

    await expect(study).toHaveAttribute('data-study-type', 'single');
    await expect(study).toHaveAttribute('data-study-answered', '0');
    await expect(study).toHaveAttribute('data-study-correct', '0');
    await expect(study).toHaveAttribute('data-study-wrong', '0');
    await expect(study.locator('[data-study-type-tab]')).toHaveCount(3);
    await expect(study.locator('[data-study-type-tab]')).toHaveText(['Single', 'Multiple', 'True / False']);
    await expect(study.locator('[data-study-option]')).toHaveCount(4);
    await expect(study.locator('.art__data')).toContainText('SAMPLE QUESTIONS');
    await expect(study.locator('[data-study-bank="blockchain"]')).toContainText('100');
    await expect(study.locator('[data-study-bank="xisi"]')).toContainText('346');
    await expect(study.locator('.art__foot')).toContainText('446');
    await expect(study.locator('[data-study-reset]')).toBeDisabled();
    await expect(study.locator('[data-study-entry]')).toHaveAttribute('href', STUDY_DEMO);
    const progress = study.getByRole('progressbar', { name: 'Sample progress' });
    await expect(progress).toHaveAttribute('aria-valuenow', '0');
    const feedback = study.locator('.study-feedback');
    await expect(feedback).toHaveText('');
    const verdict = feedback.locator('.study-feedback__verdict');

    // Single choice is settled immediately; the correct pick lands in the right column.
    await study.locator('[data-study-option="1"]').click();
    await expect(study).toHaveAttribute('data-study-type', 'single');
    await expect(study).toHaveAttribute('data-study-answered', '1');
    await expect(study).toHaveAttribute('data-study-correct', '1');
    await expect(study).toHaveAttribute('data-study-wrong', '0');
    await expect(study.locator('[data-study-option="1"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(study.locator('[data-study-option="1"]')).toBeDisabled();
    await expect(verdict).toContainText('Correct');
    await expect(verdict).toHaveClass(/study-feedback__verdict--correct/);
    await expect(feedback).toContainText('Correct answer: B');
    await expect(progress).toHaveAttribute('aria-valuenow', '1');
    await expect(study.locator('.study-stats')).toContainText('1 Answered');
    await expect(study.locator('.study-stats')).toContainText('1 Correct');
    await expect(study.locator('[data-study-reset]')).toBeEnabled();

    // Multiple choice only settles after "Check answer"; choosing alone changes nothing.
    await study.locator('[data-study-type-tab="multi"]').click();
    await expect(study).toHaveAttribute('data-study-type', 'multi');
    await expect(study).toHaveAttribute('data-study-answered', '1');
    await expect(study.locator('[data-study-option]')).toHaveCount(4);
    const confirm = study.locator('[data-study-confirm]');
    await expect(confirm).toBeVisible();
    await expect(confirm).toBeDisabled();
    await study.locator('[data-study-option="0"]').click();
    await study.locator('[data-study-option="1"]').click();
    await expect(study.locator('[data-study-option="0"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(study.locator('[data-study-option="1"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(confirm).toBeEnabled();
    await expect(study).toHaveAttribute('data-study-answered', '1');
    await expect(feedback).toHaveText('');
    await confirm.click();
    await expect(study).toHaveAttribute('data-study-answered', '2');
    await expect(study).toHaveAttribute('data-study-correct', '1');
    await expect(study).toHaveAttribute('data-study-wrong', '1');
    await expect(verdict).toContainText('Not quite');
    await expect(verdict).toHaveClass(/study-feedback__verdict--wrong/);
    await expect(feedback).toContainText('Correct answer: A / C');
    await expect(study.locator('.study-stats .has-wrong')).toContainText('1 Wrong book');
    await expect(progress).toHaveAttribute('aria-valuenow', '2');
    await expect(confirm).toHaveCount(0);

    // True / false: one more correct answer, wrong book stays at one.
    await study.locator('[data-study-type-tab="judge"]').click();
    await expect(study).toHaveAttribute('data-study-type', 'judge');
    await expect(study.locator('[data-study-option]')).toHaveCount(2);
    await study.locator('[data-study-option="0"]').click();
    await expect(study).toHaveAttribute('data-study-answered', '3');
    await expect(study).toHaveAttribute('data-study-correct', '2');
    await expect(study).toHaveAttribute('data-study-wrong', '1');
    await expect(verdict).toContainText('Correct');
    await expect(verdict).toHaveClass(/study-feedback__verdict--correct/);
    await expect(feedback).toContainText('Correct answer: A');
    await expect(progress).toHaveAttribute('aria-valuenow', '3');
    await expect(study.locator('.study-stats')).toContainText('3 Answered');
    await expect(study.locator('.study-stats')).toContainText('2 Correct');
    await expect(study.locator('.study-stats .has-wrong')).toContainText('1 Wrong book');

    // Reset returns to the opening single question with a clean sheet and disabled reset.
    await study.locator('[data-study-reset]').click();
    await expect(study).toHaveAttribute('data-study-type', 'single');
    await expect(study).toHaveAttribute('data-study-answered', '0');
    await expect(study).toHaveAttribute('data-study-correct', '0');
    await expect(study).toHaveAttribute('data-study-wrong', '0');
    await expect(feedback).toHaveText('');
    await expect(progress).toHaveAttribute('aria-valuenow', '0');
    await expect(study.locator('[data-study-option][aria-pressed="true"]')).toHaveCount(0);
    await expect(study.locator('.study-stats .has-wrong')).toHaveCount(0);
    await expect(study.locator('[data-study-reset]')).toBeDisabled();
  });
});

test.describe('V2.5 Food Price Radar demo plate', () => {
  test.beforeEach(async ({ page }) => {
    await stubGitHub(page);
    await gotoHome(page);
  });

  test('brand, product and range switches move the readout and trend; reset restores the default sample', async ({
    page,
  }) => {
    const food = foodPlate(page);
    await expect(food).toHaveCount(1);
    await food.scrollIntoViewIfNeeded();

    await expect(food).toHaveAttribute('data-food-brand', 'mcdonald');
    await expect(food).toHaveAttribute('data-food-product', 'mcd-grilled-combo');
    await expect(food).toHaveAttribute('data-food-range', '7d');
    await expect(food).toHaveAttribute('data-food-price', '9.9');
    await expect(food).toHaveAttribute('data-food-hit', 'true');
    await expect(food.locator('.art__data')).toBeVisible();
    await expect(food.locator('.art__data')).toContainText('DEMO DATA');
    await expect(food.locator('.food__price')).toContainText('9.9');
    await expect(food.locator('.food__verdict-tag')).toContainText('Sample hit');
    await expect(food.locator('button[data-food-brand]')).toHaveCount(3);
    await expect(food.locator('button[data-food-product]')).toHaveCount(3);
    await expect(food.locator('button[data-food-range]')).toHaveCount(2);
    await expect(food.locator('button[data-food-brand="mcdonald"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(food.locator('button[data-food-range="7d"]')).toHaveAttribute('aria-pressed', 'true');

    const trend = food.locator('[data-food-trend]');
    await expect(trend).toBeVisible();
    await expect(trend).toHaveCount(1);
    await expect(trend).toHaveAttribute('aria-label', /7-day price trend for Grilled Chicken Combo/);
    await expect(trend).toHaveAttribute('aria-label', /Demo data only/);
    const table = food.locator('[data-food-trend-table]');
    await expect(table).toHaveCount(1);
    await expect(table.locator('tbody tr')).toHaveCount(7);
    await expect(table.locator('caption')).toContainText('Demo data only');
    await expect(table.locator('caption')).toContainText('7-day');

    const note = food.locator('.food__note');
    await expect(note).toBeVisible();
    await expect(note).toContainText(/static snapshot report/);
    await expect(note).toContainText(/no trend charts/);
    await expect(note).toContainText(/no store filters/);
    await expect(note).toContainText(/no cross-brand price comparison/);

    await expectBlankTarget(food.locator('[data-food-entry]'), FOOD_DEMO);
    await expect(food.locator('[data-food-reset]')).toBeEnabled();

    // A brand switch selects that brand's first sample product and keeps the range.
    await food.locator('button[data-food-brand="kfc"]').click();
    await expect(food).toHaveAttribute('data-food-brand', 'kfc');
    await expect(food).toHaveAttribute('data-food-product', 'kfc-zinger-combo');
    await expect(food).toHaveAttribute('data-food-range', '7d');
    await expect(food).toHaveAttribute('data-food-price', '11.9');
    await expect(food.locator('button[data-food-brand="kfc"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(food.locator('button[data-food-brand="mcdonald"]')).toHaveAttribute('aria-pressed', 'false');
    await expect(food.locator('button[data-food-product]')).toHaveCount(3);
    expect(
      await food
        .locator('button[data-food-product]')
        .evaluateAll((buttons) => buttons.map((button) => button.getAttribute('data-food-product'))),
    ).toEqual(['kfc-zinger-combo', 'kfc-beijing-wrap', 'kfc-egg-tart']);
    await expect(food.locator('button[data-food-product="kfc-zinger-combo"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(food.locator('.food__price')).toContainText('11.9');
    await expect(trend).toHaveAttribute('aria-label', /7-day price trend for Zinger Combo/);

    // The range chip re-windows both the sparkline and its accessible data table.
    await food.locator('button[data-food-range="30d"]').click();
    await expect(food).toHaveAttribute('data-food-range', '30d');
    await expect(food.locator('button[data-food-range="30d"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(trend).toHaveAttribute('aria-label', /30-day price trend for Zinger Combo/);
    await expect(table.locator('tbody tr')).toHaveCount(30);
    await expect(table.locator('caption')).toContainText('30-day');

    // The second product changes the price, the hit verdict and the trend labels.
    await food.locator('button[data-food-product="kfc-beijing-wrap"]').click();
    await expect(food).toHaveAttribute('data-food-product', 'kfc-beijing-wrap');
    await expect(food).toHaveAttribute('data-food-price', '14.9');
    await expect(food).toHaveAttribute('data-food-range', '30d');
    await expect(food).toHaveAttribute('data-food-hit', 'false');
    await expect(food.locator('button[data-food-product="kfc-beijing-wrap"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(food.locator('.food__price')).toContainText('14.9');
    await expect(food.locator('.food__verdict-tag')).toContainText('No hit');
    await expect(trend).toHaveAttribute('aria-label', /30-day price trend for Beijing Wrap Combo/);

    // Reset restores brand, product, window, readout and table to the default demo.
    await food.locator('[data-food-reset]').click();
    await expect(food).toHaveAttribute('data-food-brand', 'mcdonald');
    await expect(food).toHaveAttribute('data-food-product', 'mcd-grilled-combo');
    await expect(food).toHaveAttribute('data-food-range', '7d');
    await expect(food).toHaveAttribute('data-food-price', '9.9');
    await expect(food).toHaveAttribute('data-food-hit', 'true');
    await expect(food.locator('button[data-food-brand="mcdonald"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(food.locator('button[data-food-range="7d"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(food.locator('button[data-food-product="mcd-grilled-combo"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(food.locator('.food__price')).toContainText('9.9');
    await expect(trend).toHaveAttribute('aria-label', /7-day price trend for Grilled Chicken Combo/);
    await expect(table.locator('tbody tr')).toHaveCount(7);
  });
});

test.describe('V2.5 case files for the new real projects', () => {
  test.beforeEach(async ({ page }) => {
    await stubGitHub(page);
  });

  test('Study Archive deep link: product case file, verification, real demo, parent-repo source and an embedded sample desk', async ({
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
    await expect(dialog.locator('[data-detail-study-link]')).toHaveCount(0);
    await expect(dialog.locator('[data-github-panel]')).toHaveAttribute('data-github-repo', 'Wat-sons/Wat-sons.github.io');
    await expect(dialog.locator('[data-github-panel]')).toHaveAttribute('data-github-source', 'live');
    await expect(dialog.locator('.detail__github-parent')).toContainText('parent repository');

    // The Study cover inside the case file is the same operable sample desk.
    const embedded = dialog.locator('[data-preview="study"]');
    await expect(embedded).toHaveCount(1);
    await embedded.locator('[data-study-option="1"]').click();
    await expect(embedded).toHaveAttribute('data-study-answered', '1');
    await expect(embedded).toHaveAttribute('data-study-correct', '1');
    await expect(embedded.locator('.study-feedback')).toContainText('Correct answer: B');

    const pager = dialog.locator('.detail__pager-btn');
    await expect(pager).toHaveCount(2);
    await expect(pager.locator('strong')).toHaveText(['Flightly', 'XCPC-VP-Tracker']);

    await page.keyboard.press('Escape');
    await waitForDetailClosed(page);
    await expect(page).not.toHaveURL(/project=/);
    await expect(page.locator('[data-project-trigger="study-archive"]').first()).toBeFocused();
  });

  test('Food Price Radar deep link: tool case file, verification, real radar, repo source and an embedded demo plate', async ({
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
    await expect(verification.locator('.detail__facts li')).toHaveCount(4);
    await expect(verification.locator('.detail__facts')).toContainText('866');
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
    await expect(dialog.locator('[data-detail-study-link]')).toHaveCount(0);
    await expect(dialog.locator('[data-github-panel]')).toHaveAttribute('data-github-repo', 'Wat-sons/deal-radar');
    await expect(dialog.locator('[data-github-panel]')).toHaveAttribute('data-github-source', 'live');

    const embedded = dialog.locator('[data-preview="food-radar"]');
    await expect(embedded).toHaveCount(1);
    await expect(embedded.locator('.art__data')).toContainText('DEMO DATA');
    await expect(embedded).toHaveAttribute('data-food-brand', 'mcdonald');
    await embedded.locator('button[data-food-brand="tastin"]').click();
    await expect(embedded).toHaveAttribute('data-food-brand', 'tastin');
    await expect(embedded).toHaveAttribute('data-food-product', 'tastin-spicy-burger');
    await expect(embedded).toHaveAttribute('data-food-price', '10.9');

    const pager = dialog.locator('.detail__pager-btn');
    await expect(pager).toHaveCount(2);
    await expect(pager.locator('strong')).toHaveText(['XCPC-VP-Tracker', 'Attention Atlas']);

    await page.keyboard.press('Escape');
    await waitForDetailClosed(page);
    await expect(page).not.toHaveURL(/project=/);
    await expect(page.locator('[data-project-trigger="food-price-radar"]').first()).toBeFocused();
  });

  test('Data-Driven Homepage: archive-only entry, index → case file, previous-home door, no plate or in-page study, filter survives close', async ({
    page,
  }) => {
    await gotoHome(page);
    await expect(page.locator('#work .work-card')).toHaveCount(4);
    await expect(page.locator('#work .work-card[data-project="data-driven-homepage"]')).toHaveCount(0);
    await expect(page.locator('#experiments .work-card[data-project="data-driven-homepage"]')).toHaveCount(0);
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

test.describe('V2.5 case-file pager', () => {
  test('Next walks all eight files in register order and wraps from Data-Driven Homepage back to Flightly', async ({
    page,
  }) => {
    await stubGitHub(page);
    await gotoHome(page);
    await openProjectFromWork(page, 'flightly');

    const next = page.locator('.detail__pager-btn--next');
    await expect(next).toHaveCount(1);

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
    }

    // One more Next wraps the register back to the first file.
    await next.click();
    await expect(page.locator('#detail-title')).toHaveText('Flightly');
    await expect(page.getByRole('dialog', { name: 'Flightly' })).toBeVisible();
    await expect(page).toHaveURL(/[?&]project=flightly(?:&|$)/);
    await expect(page.locator('.detail__pager-btn strong')).toHaveText(['Data-Driven Homepage', 'Study Archive']);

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

    test('new cards, the lab bench and both demo plates stay tappable and operable without page overflow', async ({
      page,
    }) => {
      await gotoHome(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

      // The two new shipped cards keep both real doors at tap size.
      for (const slug of ['study-archive', 'food-price-radar']) {
        const card = page.locator(`#work .work-card[data-project="${slug}"]`);
        await card.scrollIntoViewIfNeeded();
        await expect(card.locator('a[data-card-demo]')).toBeVisible();
        await expect(card.locator('a[data-card-source]')).toBeVisible();
        await expectTouchTargets(card.locator('a[data-card-demo], a[data-card-source]'), 40);
      }

      // The lab bench keeps its in-page study and source links at tap size too.
      const labLinks = page.locator(
        '#experiments .lab-bench a[data-card-demo], #experiments .lab-bench a[data-card-source]',
      );
      await expect(labLinks).toHaveCount(6);
      await page.locator('#experiments .lab-bench').scrollIntoViewIfNeeded();
      await expectTouchTargets(labLinks, 40);

      // Study desk: tabs, options, reset, entry and the multi-choice confirm stay ≥44px and work by tap.
      const study = studyPlate(page);
      await study.scrollIntoViewIfNeeded();
      await expectTouchTargets(
        study.locator('[data-study-type-tab], [data-study-option], [data-study-reset], [data-study-entry]'),
        43.5,
      );
      await study.locator('[data-study-type-tab="multi"]').tap();
      await expect(study).toHaveAttribute('data-study-type', 'multi');
      await expectTouchTargets(
        study.locator('[data-study-confirm], [data-study-option], [data-study-type-tab]'),
        43.5,
      );
      await study.locator('[data-study-option="0"]').tap();
      await study.locator('[data-study-option="1"]').tap();
      await study.locator('[data-study-confirm]').tap();
      await expect(study).toHaveAttribute('data-study-answered', '1');
      await expect(study).toHaveAttribute('data-study-wrong', '1');
      await expect(study.locator('.study-feedback')).toContainText('Not quite');
      await study.locator('[data-study-reset]').tap();
      await expect(study).toHaveAttribute('data-study-type', 'single');
      await expect(study).toHaveAttribute('data-study-answered', '0');
      await expect(study).toHaveAttribute('data-study-correct', '0');
      await expect(study).toHaveAttribute('data-study-wrong', '0');

      // Food plate: chips, demo entry and reset meet the coarse-pointer target and switch by tap.
      const food = foodPlate(page);
      await food.scrollIntoViewIfNeeded();
      await expectTouchTargets(
        food.locator(
          'button[data-food-brand], button[data-food-product], button[data-food-range], [data-food-entry], [data-food-reset]',
        ),
        40,
      );
      await food.locator('button[data-food-brand="kfc"]').tap();
      await expect(food).toHaveAttribute('data-food-brand', 'kfc');
      await expect(food).toHaveAttribute('data-food-product', 'kfc-zinger-combo');
      await food.locator('button[data-food-range="30d"]').tap();
      await expect(food).toHaveAttribute('data-food-range', '30d');
      await food.locator('[data-food-reset]').tap();
      await expect(food).toHaveAttribute('data-food-brand', 'mcdonald');
      await expect(food).toHaveAttribute('data-food-product', 'mcd-grilled-combo');
      await expect(food).toHaveAttribute('data-food-range', '7d');
      await expect(food).toHaveAttribute('data-food-price', '9.9');

      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    });

    test('Study and Food case files fit a 390px viewport and the Study figcaption note wraps inside its column', async ({
      page,
    }) => {
      await gotoHome(page, '/?project=study-archive');
      const studyDialog = page.getByRole('dialog', { name: 'Study Archive' });
      await expect(studyDialog).toBeVisible();
      await studyDialog.locator('[data-preview="study"]').scrollIntoViewIfNeeded();

      const studyMetrics = await studyDialog.evaluate((detail) => {
        const note = detail.querySelector<HTMLElement>('.detail__figcaption-note');
        const figure = detail.querySelector<HTMLElement>('.detail__figcaption');
        if (!note || !figure) throw new Error('Study figcaption missing');
        const noteRect = note.getBoundingClientRect();
        const figureRect = figure.getBoundingClientRect();
        return {
          scrollWidth: detail.scrollWidth,
          clientWidth: detail.clientWidth,
          noteRight: noteRect.right,
          figureRight: figureRect.right,
          noteHeight: noteRect.height,
          noteLineHeight: parseFloat(getComputedStyle(note).lineHeight),
        };
      });
      expect(studyMetrics.scrollWidth).toBeLessThanOrEqual(studyMetrics.clientWidth);
      expect(studyMetrics.noteRight).toBeLessThanOrEqual(studyMetrics.figureRight + 1);
      expect(studyMetrics.noteHeight).toBeGreaterThan(studyMetrics.noteLineHeight * 1.8);
      await expect(studyDialog.locator('.detail__figcaption-note')).toContainText('not a screenshot');

      await gotoHome(page, '/?project=food-price-radar');
      const foodDialog = page.getByRole('dialog', { name: 'Food Price Radar' });
      await expect(foodDialog).toBeVisible();
      const foodMetrics = await foodDialog.evaluate((detail) => ({
        scrollWidth: detail.scrollWidth,
        clientWidth: detail.clientWidth,
      }));
      expect(foodMetrics.scrollWidth).toBeLessThanOrEqual(foodMetrics.clientWidth);
    });
  });

  test.describe('coarse pointer at tablet width', () => {
    test.use({ viewport: { width: 1024, height: 900 }, hasTouch: true });

    test.beforeEach(async ({ page }) => {
      await stubGitHub(page);
      await gotoHome(page);
    });

    test('new cards, their Open case file links and the lab bench links all clear 40px', async ({ page }) => {
      for (const slug of ['study-archive', 'food-price-radar']) {
        const card = page.locator(`#work .work-card[data-project="${slug}"]`);
        await card.scrollIntoViewIfNeeded();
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
