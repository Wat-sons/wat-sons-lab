import { test, expect } from '@playwright/test';
import { gotoHome, waitForDetailClosed } from './helpers';

test.beforeEach(async ({ page }) => {
  await gotoHome(page);
});

const REGISTER_FILES = [
  'Flightly',
  'Study Archive',
  'XCPC-VP-Tracker',
  'Food Price Radar',
  'Attention Atlas',
  'Ledgerline',
  'Typefield',
  'Data-Driven Homepage',
];

const SHIPPED_CARDS = [
  {
    id: 'flightly',
    number: 'P.01',
    title: 'Flightly',
    type: 'product',
    category: 'MONITORING & DATA',
    typeMeta: 'Product · P.01',
    status: 'Live',
    variant: 'lead',
    demo: 'https://wat-sons.github.io/flightly/',
    source: 'https://github.com/Wat-sons/flightly',
  },
  {
    id: 'study-archive',
    number: 'P.02',
    title: 'Study Archive',
    type: 'product',
    category: 'LEARNING & COMPETITION',
    typeMeta: 'Product · P.02',
    status: 'Live',
    variant: 'reverse',
    demo: 'https://wat-sons.github.io/quiz/',
    source: 'https://github.com/Wat-sons/Wat-sons.github.io/tree/main/quiz',
  },
  {
    id: 'xcpc-vp-tracker',
    number: 'P.03',
    title: 'XCPC-VP-Tracker',
    type: 'tool',
    category: 'LEARNING & COMPETITION',
    typeMeta: 'Tool · P.03',
    status: 'Live snapshot',
    variant: 'split',
    demo: 'https://wat-sons.github.io/XCPC-VP-Tracker/',
    source: 'https://github.com/Wat-sons/XCPC-VP-Tracker',
  },
  {
    id: 'food-price-radar',
    number: 'P.04',
    title: 'Food Price Radar',
    type: 'tool',
    category: 'MONITORING & DATA',
    typeMeta: 'Tool · P.04',
    status: 'Live snapshot',
    variant: 'band',
    demo: 'https://wat-sons.github.io/deal-radar/',
    source: 'https://github.com/Wat-sons/deal-radar',
  },
];

const LAB_CARDS = [
  {
    id: 'attention-atlas',
    number: 'L.01',
    title: 'Attention Atlas',
    demo: '/demo/attention-atlas',
    source: 'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/AttentionDemo.tsx',
  },
  {
    id: 'ledgerline',
    number: 'L.02',
    title: 'Ledgerline',
    demo: '/demo/ledgerline',
    source: 'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/LedgerDemo.tsx',
  },
  {
    id: 'typefield',
    number: 'L.03',
    title: 'Typefield',
    demo: '/demo/typefield',
    source: 'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/TypefieldDemo.tsx',
  },
];

test('V2.5 home keeps five numbered sections, a four-item primary nav and the footer colophon', async ({ page }) => {
  await expect(page.locator('section[id]')).toHaveCount(5);
  await expect(page.locator('section[id]').first()).toHaveAttribute('id', 'top');
  await expect(page.locator('#top h1')).toBeVisible();

  for (const [position, id] of ['work', 'index', 'experiments', 'notes'].entries()) {
    const section = page.locator(`#${id}`);
    await expect(section).toBeVisible();
    await expect(section.locator('.eyebrow__index').first()).toHaveText(`0${position + 2}`);
  }
  await expect(page.locator('#work .eyebrow')).toContainText('Selected Works');
  await expect(page.locator('#index .eyebrow')).toContainText('Project Index');
  await expect(page.locator('#experiments .eyebrow')).toContainText('Experiments');
  await expect(page.locator('#notes .eyebrow')).toContainText('Field Notes');

  const nav = page.locator('.primary-nav__link');
  await expect(nav).toHaveCount(4);
  const expectedNav = [
    ['Work', '02', '#work'],
    ['Index', '03', '#index'],
    ['Lab', '04', '#experiments'],
    ['Notes', '05', '#notes'],
  ];
  for (const [position, [label, number, href]] of expectedNav.entries()) {
    const link = nav.nth(position);
    await expect(link).toContainText(label);
    await expect(link.locator('.primary-nav__num')).toHaveText(number);
    await expect(link).toHaveAttribute('href', href);
  }
  await expect(page.locator('.primary-nav__link', { hasText: 'Colophon' })).toHaveCount(0);
  await expect(page.locator('.primary-nav__link', { hasText: 'Intro' })).toHaveCount(0);

  const colophon = page.locator('#colophon');
  await expect(colophon).toBeVisible();
  await expect(colophon).toHaveJSProperty('tagName', 'FOOTER');
  await expect(colophon.locator('.eyebrow__index')).toHaveText('—');
  await expect(colophon.locator('.eyebrow')).toContainText('Colophon');
  await expect(page.locator('section[id="colophon"]')).toHaveCount(0);
});

test('Selected Works holds only the four shipped cards; the lab bench holds three experiments with real links', async ({ page }) => {
  const work = page.locator('#work .work-card');
  const lab = page.locator('#experiments .lab-bench .work-card');
  await expect(work).toHaveCount(4);
  await expect(lab).toHaveCount(3);
  await expect(page.locator('.work-card')).toHaveCount(7);

  expect(await work.evaluateAll((els) => els.map((el) => el.getAttribute('data-project')))).toEqual(
    SHIPPED_CARDS.map((card) => card.id),
  );
  expect(await work.evaluateAll((els) => els.map((el) => el.getAttribute('data-type')))).toEqual([
    'product',
    'product',
    'tool',
    'tool',
  ]);
  expect(await work.locator('.work-card__title').allTextContents()).toEqual(SHIPPED_CARDS.map((card) => card.title));

  for (const card of SHIPPED_CARDS) {
    const workCard = page.locator(`#work .work-card[data-project="${card.id}"]`);
    await expect(workCard).toHaveCount(1);
    await expect(workCard).toHaveAttribute('data-type', card.type);
    await expect(workCard).toHaveAttribute('data-variant', card.variant);
    await expect(workCard.locator('.work-card__title')).toHaveText(card.title);
    await expect(workCard.locator('.work-card__meta')).toContainText(card.category);
    await expect(workCard.locator('.work-card__meta')).toContainText(card.typeMeta);
    await expect(workCard.locator('.work-card__status')).toHaveText(card.status);
    const demo = workCard.locator('[data-card-demo]');
    await expect(demo).toHaveAttribute('href', card.demo);
    await expect(demo).toHaveAttribute('target', '_blank');
    await expect(demo).toHaveAttribute('rel', 'noopener noreferrer');
    const source = workCard.locator('[data-card-source]');
    await expect(source).toHaveAttribute('href', card.source);
    await expect(source).toHaveAttribute('target', '_blank');
    await expect(source).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(workCard.locator('.work-card__open')).toHaveAttribute('href', `?project=${card.id}`);
  }

  expect(await lab.evaluateAll((els) => els.map((el) => el.getAttribute('data-project')))).toEqual(
    LAB_CARDS.map((card) => card.id),
  );
  expect(await lab.evaluateAll((els) => els.map((el) => el.getAttribute('data-type')))).toEqual([
    'experiment',
    'experiment',
    'experiment',
  ]);
  expect(await lab.locator('.work-card__title').allTextContents()).toEqual(LAB_CARDS.map((card) => card.title));

  for (const card of LAB_CARDS) {
    const labCard = page.locator(`#experiments .lab-bench .work-card[data-project="${card.id}"]`);
    await expect(labCard).toHaveCount(1);
    await expect(labCard).toHaveAttribute('data-type', 'experiment');
    await expect(labCard).toHaveAttribute('data-variant', 'experiment');
    await expect(labCard.locator('.work-card__meta')).toContainText('LAB & INTERFACE');
    await expect(labCard.locator('.work-card__meta')).toContainText(`Lab experiment · ${card.number}`);
    await expect(labCard.locator('.work-card__status')).toHaveText('Lab experiment');
    const demo = labCard.locator('[data-card-demo]');
    await expect(demo).toHaveAttribute('href', card.demo);
    expect(await demo.getAttribute('target')).toBeNull();
    const source = labCard.locator('[data-card-source]');
    await expect(source).toHaveAttribute('href', card.source);
    await expect(source).toHaveAttribute('target', '_blank');
    await expect(labCard.locator('.work-card__open')).toHaveAttribute('href', `?project=${card.id}`);
  }

  // The archive is a register-only file: it must not be presented as a shipped work.
  await expect(page.locator('#work [data-project="data-driven-homepage"]')).toHaveCount(0);
  expect(await page.locator('#work .work-card__title').allTextContents()).not.toContain('Data-Driven Homepage');
  await expect(page.locator('#index .index-card[data-type="archive"]')).toHaveCount(1);
});

test('the register exposes all eight files with type, discipline, status and verification labels', async ({ page }) => {
  const index = page.locator('#index');
  await expect(index.locator('.index-card')).toHaveCount(8);
  await expect(page.locator('#index-results-count')).toHaveText('Showing 08 of 08 files');
  await expect(index.locator('.index-card__title')).toHaveText(REGISTER_FILES);
  expect(await index.locator('.index-card').evaluateAll((els) => els.map((el) => el.getAttribute('data-type')))).toEqual([
    'product',
    'product',
    'tool',
    'tool',
    'experiment',
    'experiment',
    'experiment',
    'archive',
  ]);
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

  const kindChips = index.locator('.kind-chip');
  await expect(kindChips).toHaveCount(5);
  expect(await kindChips.evaluateAll((els) => els.map((el) => el.getAttribute('data-type-filter')))).toEqual([
    'all',
    'product',
    'tool',
    'experiment',
    'archive',
  ]);
  for (const [type, label, count] of [
    ['all', 'All files', '08'],
    ['product', 'Products', '02'],
    ['tool', 'Tools', '02'],
    ['experiment', 'Lab Experiments', '03'],
    ['archive', 'Archive', '01'],
  ] as const) {
    const chip = index.locator(`.kind-chip[data-type-filter="${type}"]`);
    await expect(chip).toContainText(label);
    await expect(chip.locator('.kind-chip__count')).toHaveText(count);
  }
  await expect(index.locator('.kind-chip[data-type-filter="all"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(index.locator('.kind-chip[data-type-filter="product"]')).toHaveAttribute('aria-pressed', 'false');
  await expect(index.locator('.index__kinds')).toHaveAttribute('aria-label', 'Filter by project type');
  await expect(index.locator('.index__kinds-note')).toHaveText('04 shipped · 03 lab experiments · 01 archive');

  const categoryChips = index.locator('.filter-chip');
  await expect(categoryChips).toHaveCount(5);
  expect(await categoryChips.evaluateAll((els) => els.map((el) => el.getAttribute('data-category')))).toEqual([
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
    const chip = index.locator(`.filter-chip[data-category="${category}"]`);
    await expect(chip).toContainText(label);
    await expect(chip.locator('.filter-chip__count')).toHaveText(count);
  }
  await expect(index.locator('.filter-chip[data-category="all"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(index.locator('.index__filters')).toHaveAttribute('aria-label', 'Filter projects by discipline');

  const search = index.getByLabel('Search projects');
  await expect(search).toHaveAttribute('placeholder', 'Name, stack, problem…');
  await expect(search).toHaveAttribute('aria-describedby', 'index-results-count');
  await expect(index.locator('.index__clear')).toBeDisabled();

  await expect(index.locator('.kind-tag')).toHaveText([
    'Product',
    'Product',
    'Tool',
    'Tool',
    'Lab experiment',
    'Lab experiment',
    'Lab experiment',
    'Archive',
  ]);
  await expect(index.locator('.index-card__status')).toHaveText([
    'Live / Verified 20.12.26',
    'Live / Verified 20.12.26',
    'Live snapshot / Verified 20.12.26',
    'Live snapshot / Verified 20.12.26',
    'Lab experiment / Verified 20.12.26',
    'Lab experiment / Verified 20.12.26',
    'Lab experiment / Verified 20.12.26',
    'Archive / Verified 20.12.26',
  ]);
  await expect(index.locator('.index-card__name-zh')).toHaveText([
    'Flightly 空中旅行手札',
    '刷题小站',
    'XCPC VP 打卡台',
    '团购雷达',
    '数据驱动个人主页',
  ]);
  await expect(index.locator('.index-card__verified')).toHaveText(['Partial', 'Partial']);
  await expect(index.locator('.index-card[data-type="experiment"] .index-card__verified')).toHaveCount(0);
  await expect(index.locator('.index-card__open')).toHaveText(Array(8).fill('Open file'));
  expect(await index.locator('.index-card__link').evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual(
    REGISTER_FILES.map((_, position) => {
      const id = [
        'flightly',
        'study-archive',
        'xcpc-vp-tracker',
        'food-price-radar',
        'attention-atlas',
        'ledgerline',
        'typefield',
        'data-driven-homepage',
      ][position];
      return `?project=${id}`;
    }),
  );
});

test('type, discipline and search filters combine, recompute counts and reset with Clear filters', async ({ page }) => {
  const index = page.locator('#index');
  const search = index.getByLabel('Search projects');
  const tools = index.locator('.kind-chip[data-type-filter="tool"]');

  await tools.click();
  await expect(page).toHaveURL(/[?&]type=tool/);
  await expect(page).not.toHaveURL(/kind=/);
  await expect(index.locator('.index-card')).toHaveCount(2);
  await expect(index.locator('.index-card__title')).toHaveText(['XCPC-VP-Tracker', 'Food Price Radar']);
  expect(await index.locator('.index-card').evaluateAll((els) => els.map((el) => el.getAttribute('data-type')))).toEqual([
    'tool',
    'tool',
  ]);
  await expect(page.locator('#index-results-count')).toHaveText('Showing 02 of 08 files');
  await expect(tools).toHaveAttribute('aria-pressed', 'true');
  await expect(index.locator('.kind-chip[data-type-filter="all"]')).toHaveAttribute('aria-pressed', 'false');
  await expect(index.locator('.kind-chip[data-type-filter="product"]')).toHaveAttribute('aria-pressed', 'false');
  for (const [category, count] of [
    ['all', '02'],
    ['monitoring', '01'],
    ['learning', '01'],
    ['lab', '00'],
    ['archive', '00'],
  ] as const) {
    await expect(index.locator(`.filter-chip[data-category="${category}"] .filter-chip__count`)).toHaveText(count);
  }
  await expect(index.locator('.index__kinds-note')).toContainText('Shipped tools');
  await expect(index.locator('.index__clear')).toBeEnabled();
  await expect(index.locator('.index__clear')).toHaveClass(/is-visible/);

  const monitoring = index.locator('.filter-chip[data-category="monitoring"]');
  await monitoring.click();
  await expect(page).toHaveURL(/type=tool/);
  await expect(page).toHaveURL(/category=monitoring/);
  await expect(index.locator('.index-card__title')).toHaveText(['Food Price Radar']);
  await expect(page.locator('#index-results-count')).toHaveText('Showing 01 of 08 files');
  await expect(monitoring).toHaveAttribute('aria-pressed', 'true');
  await expect(tools).toHaveAttribute('aria-pressed', 'true');

  await search.fill('ledger');
  await expect(page).toHaveURL(/q=ledger/);
  await expect(index.locator('.index-card')).toHaveCount(0);
  await expect(page.locator('#index-results-count')).toHaveText('Showing 00 of 08 files');
  await expect(index.locator('.index-empty')).toBeVisible();
  await expect(index.locator('.index-empty__title')).toHaveText('No files match that brief.');
  await expect(index.locator('.index-empty__text')).toContainText('ledger');
  await expect(index.locator('.index-empty__text')).toContainText('MONITORING & DATA');
  await expect(index.locator('.index-empty__text')).toContainText('tools');
  await expect(index.locator('.index__clear')).toBeEnabled();
  await expect(index.locator('.index-empty').getByRole('button', { name: 'Clear filters' })).toBeVisible();
  await expect(index.locator('.index-empty').getByRole('button', { name: 'Open command menu' })).toBeVisible();

  await index.locator('.index-empty').getByRole('button', { name: /Clear filters/i }).click();
  await expect(index.locator('.index-card')).toHaveCount(8);
  await expect(page.locator('#index-results-count')).toHaveText('Showing 08 of 08 files');
  await expect(search).toHaveValue('');
  await expect(page).not.toHaveURL(/type=|category=|q=|kind=/);
  await expect(index.locator('.kind-chip[data-type-filter="all"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(index.locator('.filter-chip[data-category="all"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(index.locator('.index__clear')).toBeDisabled();

  // Canonical product + monitoring + query combination.
  await index.locator('.kind-chip[data-type-filter="product"]').click();
  await index.locator('.filter-chip[data-category="monitoring"]').click();
  await expect(index.locator('.index-card__title')).toHaveText(['Flightly']);
  await expect(page.locator('#index-results-count')).toHaveText('Showing 01 of 08 files');
  await search.fill('fare');
  await expect(page).toHaveURL(/type=product/);
  await expect(page).toHaveURL(/category=monitoring/);
  await expect(page).toHaveURL(/q=fare/);
  await expect(index.locator('.index-card__title')).toHaveText(['Flightly']);
  await index.locator('.index__clear').click();
  await expect(index.locator('.index-card')).toHaveCount(8);
  await expect(search).toHaveValue('');
});

test('search matches stack and category keywords, clears from the field and shows a useful empty state', async ({ page }) => {
  const index = page.locator('#index');
  const search = index.getByLabel('Search projects');

  await search.fill('localstorage');
  await expect(page.locator('#index-results-count')).toHaveText('Showing 03 of 08 files');
  await expect(index.locator('.index-card__title')).toHaveText(['Study Archive', 'XCPC-VP-Tracker', 'Ledgerline']);
  await expect(page).toHaveURL(/q=localstorage/);
  await expect(index.locator('.index__clear')).toBeEnabled();
  const clearSearch = index.getByRole('button', { name: 'Clear search' });
  await expect(clearSearch).toBeVisible();

  await search.fill('zzzz-no-file');
  await expect(index.locator('.index-card')).toHaveCount(0);
  await expect(index.locator('.index-empty__title')).toHaveText('No files match that brief.');
  await expect(index.locator('.index-empty__text')).toContainText('zzzz-no-file');
  await expect(index.locator('.index-empty__figure')).toContainText('NO FILES');
  await expect(page.locator('#index-results-count')).toHaveText('Showing 00 of 08 files');
  await expect(index.locator('.index__clear')).toBeVisible();

  await clearSearch.click();
  await expect(search).toHaveValue('');
  await expect(search).toBeFocused();
  await expect(index.locator('.index-card')).toHaveCount(8);
  await expect(page).not.toHaveURL(/q=/);
  await expect(clearSearch).toHaveCount(0);

  await search.fill('atlas');
  await expect(index.locator('.index-card__title')).toHaveText(['Flightly', 'Attention Atlas']);
  await expect(page.locator('#index-results-count')).toHaveText('Showing 02 of 08 files');
  await clearSearch.click();
  await expect(index.locator('.index-card')).toHaveCount(8);
});

test('canonical URL parameters restore type, discipline and search after a reload', async ({ page }) => {
  await gotoHome(page, '/?type=experiment&category=lab&q=ledger');
  const index = page.locator('#index');
  await expect(index.locator('.index-card')).toHaveCount(1);
  await expect(index.locator('.index-card__title')).toHaveText(['Ledgerline']);
  await expect(index.locator('.kind-chip[data-type-filter="experiment"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(index.locator('.filter-chip[data-category="lab"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(index.getByLabel('Search projects')).toHaveValue('ledger');
  await expect(page.locator('#index-results-count')).toHaveText('Showing 01 of 08 files');

  await page.reload({ waitUntil: 'networkidle' });
  await expect(index.locator('.index-card__title')).toHaveText(['Ledgerline']);
  await expect(index.locator('.kind-chip[data-type-filter="experiment"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(index.locator('.filter-chip[data-category="lab"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(index.getByLabel('Search projects')).toHaveValue('ledger');
  await expect(page).toHaveURL(/type=experiment/);
  await expect(page).toHaveURL(/category=lab/);
  await expect(page).toHaveURL(/q=ledger/);

  await gotoHome(page, '/?category=archive');
  await expect(index.locator('.index-card')).toHaveCount(1);
  await expect(index.locator('.index-card')).toHaveAttribute('data-type', 'archive');
  await expect(index.locator('.index-card__title')).toHaveText(['Data-Driven Homepage']);
  await expect(index.locator('.filter-chip[data-category="archive"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(index.locator('.kind-chip[data-type-filter="all"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#index-results-count')).toHaveText('Showing 01 of 08 files');

  await gotoHome(page, '/?category=not-real&q=fare');
  await expect(index.locator('.kind-chip[data-type-filter="all"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(index.locator('.filter-chip[data-category="all"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(index.locator('.index-card')).toHaveCount(1);
  await expect(index.locator('.index-card__title')).toHaveText(['Flightly']);
  await expect(index.getByLabel('Search projects')).toHaveValue('fare');
});

test('legacy kind and category links still filter the register without selecting a type chip', async ({ page }) => {
  const index = page.locator('#index');
  // A legacy kind is not one of the four canonical types, so none of the type chips is active.
  // ("All files" is a separate compatibility state; see the note in the hand-off about its aria-pressed state.)
  const pressedTypeChips = () =>
    index
      .locator('.kind-chip:not([data-type-filter="all"])')
      .evaluateAll((els) => els.map((el) => el.getAttribute('aria-pressed')));

  await gotoHome(page, '/?kind=project&category=tools');
  await expect(index.locator('.index-card__title')).toHaveText([
    'Flightly',
    'Study Archive',
    'XCPC-VP-Tracker',
    'Food Price Radar',
  ]);
  expect(await pressedTypeChips()).toEqual(['false', 'false', 'false', 'false']);
  await expect(index.locator('.filter-chip[data-category="all"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#index-results-count')).toHaveText('Showing 04 of 08 files');
  await expect(index.locator('.index__clear')).toBeEnabled();

  await gotoHome(page, '/?kind=lab&category=tools');
  await expect(index.locator('.index-card__title')).toHaveText(['Attention Atlas', 'Ledgerline', 'Typefield']);
  expect(await pressedTypeChips()).toEqual(['false', 'false', 'false', 'false']);
  await expect(index.locator('.filter-chip[data-category="all"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#index-results-count')).toHaveText('Showing 03 of 08 files');

  // An explicit type wins over a legacy kind.
  await gotoHome(page, '/?kind=lab&type=tool');
  await expect(index.locator('.index-card__title')).toHaveText(['XCPC-VP-Tracker', 'Food Price Radar']);
  await expect(index.locator('.kind-chip[data-type-filter="tool"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(index.locator('.kind-chip[data-type-filter="all"]')).toHaveAttribute('aria-pressed', 'false');

  // Legacy category slugs map onto the new desks: experiments → lab.
  await gotoHome(page, '/?category=experiments&q=type');
  await expect(index.locator('.filter-chip[data-category="lab"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(index.locator('.kind-chip[data-type-filter="all"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(index.locator('.index-card__title')).toHaveText(['Attention Atlas', 'Ledgerline', 'Typefield']);
  await expect(index.getByLabel('Search projects')).toHaveValue('type');
});

test('opening a project from a filtered card preserves the filters and returns focus to the card', async ({ page }) => {
  await gotoHome(page, '/?type=experiment&category=lab&q=ledger');
  const card = page.locator('#index .index-card__link').first();
  await expect(card).toHaveAttribute('href', /type=experiment/);
  await expect(card).toHaveAttribute('href', /category=lab/);
  await expect(card).toHaveAttribute('href', /q=ledger/);
  await expect(card).toHaveAttribute('href', /project=ledgerline/);
  await card.scrollIntoViewIfNeeded();
  await card.click();
  await expect(page.locator('.detail')).toBeVisible();
  await expect(page.locator('#detail-title')).toHaveText('Ledgerline');
  await expect(page).toHaveURL(/type=experiment/);
  await expect(page).toHaveURL(/category=lab/);
  await expect(page).toHaveURL(/q=ledger/);
  await expect(page).toHaveURL(/project=ledgerline/);

  await page.keyboard.press('Escape');
  await waitForDetailClosed(page);
  await expect(page).toHaveURL(/type=experiment/);
  await expect(page).toHaveURL(/category=lab/);
  await expect(page).toHaveURL(/q=ledger/);
  await expect(page).not.toHaveURL(/project=/);
  await expect(page.locator('#index .index-card')).toHaveCount(1);
  await expect(card).toBeFocused();
});

test('the "/" shortcut focuses the index search when nothing is being edited', async ({ page }) => {
  const search = page.locator('#index-search');
  await expect(search).not.toBeFocused();
  await page.keyboard.press('/');
  await expect(search).toBeFocused();
  await page.keyboard.type('flight');
  await expect(search).toHaveValue('flight');
  await expect(page.locator('#index .index-card')).toHaveCount(1);
  await expect(page.locator('#index .index-card__title')).toHaveText(['Flightly']);
  await expect(page).toHaveURL(/q=flight/);
  // Once the field is being edited, a literal slash belongs to the query, not the shortcut.
  await page.keyboard.type('/');
  await expect(search).toHaveValue('flight/');
  await expect(page.locator('#index .index-card')).toHaveCount(0);
  await page.locator('.search-field__clear').click();
  await expect(search).toHaveValue('');
  await expect(search).toBeFocused();
  await expect(page.locator('#index .index-card')).toHaveCount(8);
});

test.describe('Chinese interface', () => {
  test.use({ locale: 'zh-CN' });

  test('the Chinese register keeps translated types, desks, counts, empty state and palette in sync', async ({ page }) => {
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    await expect(page.locator('html')).toHaveAttribute('data-locale', 'zh');

    const index = page.locator('#index');
    await expect(index.locator('.index-card')).toHaveCount(8);
    await expect(page.locator('#index-results-count')).toHaveText('显示 08 / 08 个文件');
    await expect(index.locator('.index-card__title')).toHaveText(REGISTER_FILES);
    await expect(index.locator('.index-card__name-zh')).toHaveText([
      'Flightly 空中旅行手札',
      '刷题小站',
      'XCPC VP 打卡台',
      '团购雷达',
      '数据驱动个人主页',
    ]);

    for (const [type, label, count] of [
      ['all', '全部文件', '08'],
      ['product', '产品', '02'],
      ['tool', '工具', '02'],
      ['experiment', '实验室实验', '03'],
      ['archive', '档案', '01'],
    ] as const) {
      const chip = index.locator(`.kind-chip[data-type-filter="${type}"]`);
      await expect(chip).toContainText(label);
      await expect(chip.locator('.kind-chip__count')).toHaveText(count);
    }
    for (const [category, label, count] of [
      ['all', '全部', '08'],
      ['monitoring', '监测与数据', '02'],
      ['learning', '学习与竞赛', '02'],
      ['lab', '实验与界面', '03'],
      ['archive', '档案', '01'],
    ] as const) {
      const chip = index.locator(`.filter-chip[data-category="${category}"]`);
      await expect(chip).toContainText(label);
      await expect(chip.locator('.filter-chip__count')).toHaveText(count);
    }

    const search = index.getByLabel('搜索项目');
    await expect(search).toHaveAttribute('placeholder', '名称、技术栈、问题…');
    await index.locator('.kind-chip[data-type-filter="tool"]').click();
    await expect(page).toHaveURL(/type=tool/);
    await expect(index.locator('.index-card__title')).toHaveText(['XCPC-VP-Tracker', 'Food Price Radar']);
    await expect(page.locator('#index-results-count')).toHaveText('显示 02 / 08 个文件');
    await expect(index.locator('.index__kinds-note')).toHaveText('已上线工具——真实运行，并标明边界。');
    await expect(index.locator('.filter-chip[data-category="all"]')).toHaveAttribute('aria-pressed', 'true');

    await search.fill('zzzz-no-file');
    await expect(page.locator('#index-results-count')).toHaveText('显示 00 / 08 个文件');
    await expect(index.locator('.index-empty__title')).toHaveText('没有符合这份要求的文件。');
    await expect(index.locator('.index-empty__text')).toContainText('zzzz-no-file');
    await expect(index.locator('.index-empty__text')).toContainText('工具');
    await expect(index.locator('.index-empty__text')).toContainText('换个词试试');
    await index.locator('.index-empty').getByRole('button', { name: '清除筛选' }).click();
    await expect(index.locator('.index-card')).toHaveCount(8);
    await expect(search).toHaveValue('');
    await expect(page.locator('#index-results-count')).toHaveText('显示 08 / 08 个文件');

    await page.keyboard.press('Control+K');
    await expect(page.locator('.palette')).toBeVisible();
    await expect(page.locator('#palette-input')).toBeFocused();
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
    await page.locator('#palette-input').fill('主题');
    await expect(page.locator('.palette__option')).toHaveCount(1);
    await expect(page.locator('.palette__option-title')).toHaveText('切换到深色主题');
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('.palette__option-title')).toHaveText('切换到浅色主题');
    await page.locator('#palette-input').fill('zzzz');
    await expect(page.locator('.palette__meta [role="status"]')).toHaveText('没有找到命令');
    await expect(page.locator('.palette__empty-title')).toHaveText('没有找到与「zzzz」匹配的命令。');
    await page.getByRole('button', { name: '重置菜单' }).click();
    await expect(page.locator('#palette-input')).toHaveValue('');
    await expect(page.locator('[data-palette-category="all"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.palette__option')).toHaveCount(23);
  });
});

test.describe('narrow viewport', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('index and command palette stay inside a 390px viewport without horizontal overflow', async ({ page }) => {
    const viewportWidth = await page.evaluate(() => window.innerWidth);
    expect(viewportWidth).toBeLessThanOrEqual(390);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewportWidth);

    const index = page.locator('#index');
    await index.scrollIntoViewIfNeeded();
    await index.locator('.kind-chip[data-type-filter="tool"]').tap();
    await expect(index.locator('.index-card')).toHaveCount(2);
    await expect(page.locator('#index-results-count')).toHaveText('Showing 02 of 08 files');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewportWidth);

    await page.locator('.site-header .palette-trigger').tap();
    await expect(page.locator('.palette')).toBeVisible();
    await expect(page.locator('#palette-input')).toBeFocused();
    await expect(page.locator('.palette__option')).toHaveCount(23);
    const palette = await page
      .locator('.palette')
      .evaluate((el) => ({ scrollWidth: el.scrollWidth, clientWidth: el.clientWidth }));
    expect(palette.scrollWidth).toBeLessThanOrEqual(palette.clientWidth + 1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewportWidth);
  });
});
