import { expect, test } from '@playwright/test';
import { gotoHome } from './helpers';

test.beforeEach(async ({ page }) => {
  await gotoHome(page);
});

test('mouse tracking: cursor follows the pointer, shows distinct states and hides on blur', async ({ page }) => {
  await expect(page.locator('.cursor')).toHaveAttribute('data-cursor-state', 'hidden');
  await page.mouse.move(360, 430);
  await page.waitForTimeout(650);
  await expect(page.locator('.cursor')).toHaveAttribute('data-cursor-state', 'default');

  const dot = await page.locator('.cursor__dot').boundingBox();
  const ring = await page.locator('.cursor__ring-visual').boundingBox();
  if (!dot || !ring) throw new Error('Cursor layers are not rendered');
  expect(Math.abs(dot.x + dot.width / 2 - 360)).toBeLessThan(2);
  expect(Math.abs(dot.y + dot.height / 2 - 430)).toBeLessThan(2);
  expect(Math.abs(ring.x + ring.width / 2 - 360)).toBeLessThan(3);
  expect(Math.abs(ring.y + ring.height / 2 - 430)).toBeLessThan(3);
  const defaultScale = Number(await page.locator('.cursor__ring-visual').evaluate((node) => getComputedStyle(node).scale));

  await page.locator('.primary-nav__link', { hasText: 'Index' }).hover();
  await page.waitForTimeout(280);
  await expect(page.locator('.cursor')).toHaveAttribute('data-cursor-state', 'link');
  // Link state applies scale to the dot/ring visuals: their centres must still sit on the pointer.
  const linkBox = await page.locator('.primary-nav__link', { hasText: 'Index' }).boundingBox();
  if (!linkBox) throw new Error('Nav link missing');
  const linkTarget = { x: linkBox.x + linkBox.width / 2, y: linkBox.y + linkBox.height / 2 };
  const linkCentres = await page.evaluate(() => {
    const centre = (selector: string) => {
      const rect = document.querySelector(selector)!.getBoundingClientRect();
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
    };
    return { dot: centre('.cursor__dot'), ring: centre('.cursor__ring-visual') };
  });
  expect(Math.abs(linkCentres.dot.x - linkTarget.x)).toBeLessThan(2);
  expect(Math.abs(linkCentres.dot.y - linkTarget.y)).toBeLessThan(2);
  expect(Math.abs(linkCentres.ring.x - linkCentres.dot.x)).toBeLessThan(2);
  expect(Math.abs(linkCentres.ring.y - linkCentres.dot.y)).toBeLessThan(2);
  const linkScale = Number(await page.locator('.cursor__ring-visual').evaluate((node) => getComputedStyle(node).scale));
  expect(linkScale).toBeGreaterThan(defaultScale);

  const card = page.locator('#work-flightly');
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(350);
  const copyBox = await card.locator('.work-card__copy').boundingBox();
  if (!copyBox) throw new Error('Project copy missing');
  const projectTarget = { x: copyBox.x + copyBox.width / 2, y: copyBox.y + copyBox.height / 2 };
  await page.mouse.move(projectTarget.x, projectTarget.y);
  await page.waitForTimeout(280);
  await expect(page.locator('.cursor')).toHaveAttribute('data-cursor-state', 'project');
  await expect(page.locator('.cursor__label')).toHaveText('OPEN');
  const projectCentres = await page.evaluate(() => {
    const centre = (selector: string) => {
      const rect = document.querySelector(selector)!.getBoundingClientRect();
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
    };
    return { dot: centre('.cursor__dot'), ring: centre('.cursor__ring-visual') };
  });
  // Even though the dot is visually hidden in project state, both centres sit on the pointer.
  expect(Math.abs(projectCentres.ring.x - projectTarget.x)).toBeLessThan(2);
  expect(Math.abs(projectCentres.ring.y - projectTarget.y)).toBeLessThan(2);
  expect(Math.abs(projectCentres.dot.x - projectTarget.x)).toBeLessThan(2);
  expect(Math.abs(projectCentres.dot.y - projectTarget.y)).toBeLessThan(2);
  const projectScale = Number(await page.locator('.cursor__ring-visual').evaluate((node) => getComputedStyle(node).scale));
  expect(projectScale).toBeGreaterThan(linkScale);

  // Press feedback: hold on the card, move off before releasing so no navigation fires.
  await page.mouse.down();
  await expect(page.locator('.cursor')).toHaveAttribute('data-cursor-pressed', 'true');
  await page.waitForTimeout(220);
  const pressedScale = Number(await page.locator('.cursor__ring-visual').evaluate((node) => getComputedStyle(node).scale));
  expect(pressedScale).toBeLessThan(projectScale);
  await page.mouse.move(24, 520);
  await page.mouse.up();
  await expect(page.locator('.cursor')).toHaveAttribute('data-cursor-pressed', 'false');

  const search = page.locator('#index-search');
  await search.scrollIntoViewIfNeeded();
  await search.hover();
  await expect(page.locator('.cursor')).toHaveAttribute('data-cursor-state', 'hidden');
  expect(await search.evaluate((node) => getComputedStyle(node).cursor)).toBe('text');

  // Losing window focus hides the custom ring; moving back over the page restores it.
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect(page.locator('.cursor')).toHaveAttribute('data-cursor-state', 'hidden');
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(page.locator('html')).toHaveAttribute('data-page-active', 'true');
  await page.waitForTimeout(120);
  await page.locator('.primary-nav__link', { hasText: 'Index' }).hover();
  await expect(page.locator('.cursor')).toHaveAttribute('data-cursor-state', 'link');
});

test('interactive elements expose accurate hover, active, focus-visible and disabled feedback', async ({ page }) => {
  // Skip link is the first focus stop and shows the shared focus-visible ring.
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toBeFocused();
  expect(await page.locator('.skip-link').evaluate((node) => getComputedStyle(node).outlineStyle)).not.toBe('none');

  const chip = page.locator('#index .filter-chip', { hasText: 'LEARNING' });
  await chip.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const base = await chip.evaluate((node) => {
    const style = getComputedStyle(node);
    return { background: style.backgroundColor, border: style.borderColor };
  });
  await chip.hover();
  await page.waitForTimeout(220);
  const hover = await chip.evaluate((node) => {
    const style = getComputedStyle(node);
    return { background: style.backgroundColor, border: style.borderColor };
  });
  expect(hover.background).not.toBe(base.background);
  expect(hover.border).not.toBe(base.border);

  const box = await chip.boundingBox();
  if (!box) throw new Error('Filter chip missing');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(140);
  const activeTransform = await chip.evaluate((node) => getComputedStyle(node).transform);
  expect(activeTransform).not.toBe('none');
  await page.mouse.up();
  await expect(chip).toHaveAttribute('aria-pressed', 'true');
  await expect(chip).toHaveClass(/is-active/);
  await expect(page).toHaveURL(/category=learning/);

  // Disabled state is native + visibly different on a real reset control.
  await page.goto('/demo/xcpc-vp-tracker', { waitUntil: 'networkidle' });
  const reset = page.locator('.xcpc-reset');
  await expect(reset).toBeDisabled();
  const disabledStyle = await reset.evaluate((node) => {
    const style = getComputedStyle(node);
    return { opacity: Number(style.opacity), cursor: style.cursor };
  });
  expect(disabledStyle.opacity).toBeLessThan(0.6);
  expect(disabledStyle.cursor).toBe('not-allowed');
});

test('scroll-linked hero exit stays monotonic and does not shift layout or flicker', async ({ page }) => {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1100);
  const readState = () =>
    page.evaluate(() => {
      const ids = ['work', 'index', 'notes', 'colophon'];
      const positions = Object.fromEntries(
        ids.map((id) => {
          const node = document.getElementById(id);
          return [id, node ? node.getBoundingClientRect().top + window.scrollY : -1];
        }),
      );
      const hero = document.querySelector('.hero') as HTMLElement;
      const title = document.querySelector('.hero__title')!;
      const bar = document.querySelector('.scroll-progress__bar') as HTMLElement;
      return {
        scrollY: window.scrollY,
        height: document.documentElement.scrollHeight,
        positions,
        progress: Number(hero.style.getPropertyValue('--hero-progress')),
        titleOpacity: Number(getComputedStyle(title).opacity),
        titleTransform: getComputedStyle(title).transform,
        barProgress: Number(bar.dataset.progress),
      };
    });

  const initial = await readState();
  expect(initial.scrollY).toBe(0);
  expect(initial.progress).toBe(0);
  const samples = [initial];
  for (const delta of [160, 180, 200, 220, 240]) {
    await page.mouse.wheel(0, delta);
    await page.waitForTimeout(260);
    samples.push(await readState());
  }
  for (let i = 1; i < samples.length; i += 1) {
    expect(samples[i].scrollY).toBeGreaterThan(samples[i - 1].scrollY);
    expect(samples[i].progress).toBeGreaterThanOrEqual(samples[i - 1].progress - 0.002);
    expect(samples[i].titleOpacity).toBeLessThanOrEqual(samples[i - 1].titleOpacity + 0.002);
    expect(samples[i].titleOpacity).toBeGreaterThan(0.05);
    expect(Math.abs(samples[i].height - initial.height)).toBeLessThanOrEqual(1);
    for (const id of Object.keys(initial.positions) as Array<keyof typeof initial.positions>) {
      expect(Math.abs(samples[i].positions[id] - initial.positions[id])).toBeLessThanOrEqual(0.6);
    }
    const expectedBar = samples[i].scrollY / Math.max(1, samples[i].height - (await page.evaluate(() => window.innerHeight)));
    expect(Math.abs(samples[i].barProgress - expectedBar)).toBeLessThan(0.025);
  }
  expect(samples[samples.length - 1].progress).toBeGreaterThan(0.45);
  expect(samples[samples.length - 1].titleTransform).not.toBe('none');
  expect(samples[samples.length - 1].titleOpacity).toBeLessThan(0.8);
});

test('background motion pauses when the window loses focus or the tab is hidden, then resumes', async ({ page }) => {
  await page.mouse.move(360, 430);
  await page.waitForTimeout(500);
  // Let the pointer easing settle before taking the paused baseline; otherwise
  // a residual rAF from the pre-blur move can land one last smoothing frame.
  await expect
    .poll(
      async () => {
        const before = await page.locator('.hero').evaluate((node) => (node as HTMLElement).style.getPropertyValue('--mx'));
        await page.waitForTimeout(90);
        const after = await page.locator('.hero').evaluate((node) => (node as HTMLElement).style.getPropertyValue('--mx'));
        return before === after;
      },
      { timeout: 4_000 },
    )
    .toBe(true);
  const mxBefore = await page.locator('.hero').evaluate((node) => (node as HTMLElement).style.getPropertyValue('--mx'));

  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect(page.locator('html')).toHaveAttribute('data-page-active', 'false');
  await page.mouse.move(1100, 520);
  await page.waitForTimeout(500);
  const mxWhileBlurred = await page.locator('.hero').evaluate((node) => (node as HTMLElement).style.getPropertyValue('--mx'));
  expect(mxWhileBlurred).toBe(mxBefore);
  await expect(page.locator('.cursor')).toHaveAttribute('data-cursor-state', 'hidden');

  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(page.locator('html')).toHaveAttribute('data-page-active', 'true');
  await page.waitForTimeout(180);
  await page.mouse.move(300, 380);
  await page.waitForTimeout(500);
  const mxAfterFocus = await page.locator('.hero').evaluate((node) => (node as HTMLElement).style.getPropertyValue('--mx'));
  expect(mxAfterFocus).not.toBe(mxBefore);

  // Shipped covers are real screenshots now; background-motion pausing is
  // verified on a still-interactive lab plate.
  const card = page.locator('#work-attention-atlas');
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(450);
  await card.locator('.work-card__copy').hover();
  await expect(card).toHaveAttribute('data-running', 'true');
  const wire = card.locator('.attn__wire').first();
  expect(await wire.evaluate((node) => getComputedStyle(node).animationName)).toContain('art-dash-flow');

  // Window blur pauses preview animations and CSS-side fallback for inactive pages.
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect(page.locator('html')).toHaveAttribute('data-page-active', 'false');
  await expect(card).toHaveAttribute('data-running', 'false');
  expect(await wire.evaluate((node) => getComputedStyle(node).animationName)).toBe('none');

  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(card).toHaveAttribute('data-running', 'true');
  await expect.poll(() => wire.evaluate((node) => getComputedStyle(node).animationName)).toContain('art-dash-flow');

  // Tab switch: hidden visibility pauses; becoming visible again resumes.
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(page.locator('html')).toHaveAttribute('data-page-active', 'false');
  await expect(card).toHaveAttribute('data-running', 'false');

  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' });
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('focus'));
  });
  await expect(page.locator('html')).toHaveAttribute('data-page-active', 'true');
  await expect(card).toHaveAttribute('data-running', 'true');
});

test('all internal links, section anchors and external GitHub destinations are real and valid', async ({ page, context }) => {
  test.setTimeout(90_000);
  const base = 'http://127.0.0.1:4321';
  const external = new Set<string>();
  const internal = new Set<string>();
  const anchors = new Set<string>();
  const pages = [
    '/',
    '/?category=tools&q=fare',
    '/demo/flightly',
    '/demo/xcpc-vp-tracker',
    '/demo/attention-atlas',
    '/demo/ledgerline',
    '/demo/typefield',
    '/demo/missing',
    '/missing/path',
  ];
  const collect = async () => {
    const links = await page.locator('a').evaluateAll((nodes) =>
      nodes.map((node) => ({
        href: node.getAttribute('href'),
        target: node.getAttribute('target'),
        rel: node.getAttribute('rel'),
      })),
    );
    for (const link of links) {
      expect(link.href, 'anchor missing href').toBeTruthy();
      expect(link.href).not.toBe('#');
      expect(link.href).not.toBe('');
      expect(link.href).not.toMatch(/^javascript:/i);
      if (link.target === '_blank') expect(link.rel ?? '').toContain('noopener');
      if (link.href!.startsWith('http')) {
        external.add(link.href!);
        continue;
      }
      const resolved = new URL(link.href!, page.url());
      if (resolved.origin === base) internal.add(resolved.pathname + resolved.search);
      if (resolved.hash.length > 1) anchors.add(resolved.hash.slice(1));
    }
  };

  for (const path of pages) {
    await page.goto(base + path, { waitUntil: 'domcontentloaded' });
    await page.locator('main').waitFor();
    await page.evaluate(() => document.fonts.ready);
    await collect();
  }
  // Every case file: the real demo/repo or in-register doors, including the archive and parent-repo entries.
  for (const slug of [
    'flighty',
    'study-archive',
    'xcpc-vp-tracker',
    'food-price-radar',
    'attention-atlas',
    'ledgerline',
    'typefield',
    'data-driven-homepage',
  ]) {
    await page.goto(`${base}/?project=${slug}`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.detail')).toBeVisible();
    await collect();
  }
  // Home anchors exist in the document.
  await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
  await page.locator('main').waitFor();
  for (const id of anchors) await expect(page.locator(`#${id}`), `missing anchor #${id}`).toHaveCount(1);

  // Internal routes and filtered/project deep links respond in the real browser/server.
  expect(internal.size).toBeGreaterThan(8);
  await Promise.all(
    [...internal].map(async (path) => {
      const response = await context.request.get(base + path);
      expect(response.status(), `${path} should resolve`).toBe(200);
    }),
  );

  // External destinations: real repositories and public builds for the four shipped
  // projects, the archive's previous home, three in-register lab sources, the site's
  // own repository and the earlier traces. No search fallbacks.
  expect(external.size).toBeGreaterThanOrEqual(17);
  for (const url of external) {
    expect(url, url).toMatch(/^https:\/\/(?:github\.com\/(?:Wat-sons|Yawn-Sean)\/|wat-sons\.github\.io\/)/);
    expect(url, url).not.toContain('github.com/search');
  }
  for (const expected of [
    'https://wat-sons.github.io/flightly/',
    'https://wat-sons.github.io/quiz/',
    'https://wat-sons.github.io/XCPC-VP-Tracker/',
    'https://wat-sons.github.io/deal-radar/',
    'https://wat-sons.github.io/',
    'https://wat-sons.github.io/Re01-one/',
    'https://github.com/Wat-sons/flightly',
    'https://github.com/Wat-sons/Wat-sons.github.io/tree/main/quiz',
    'https://github.com/Wat-sons/Wat-sons.github.io',
    'https://github.com/Wat-sons/XCPC-VP-Tracker',
    'https://github.com/Wat-sons/deal-radar',
    'https://github.com/Wat-sons/XCPC-Solutions',
    'https://github.com/Wat-sons/wat-sons-lab',
    'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/AttentionDemo.tsx',
    'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/LedgerDemo.tsx',
    'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/TypefieldDemo.tsx',
    'https://github.com/Yawn-Sean/Daily_CF_Problems',
  ]) {
    expect([...external], expected).toContain(expected);
  }
});
