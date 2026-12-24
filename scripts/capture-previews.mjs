import { chromium } from 'playwright';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

/**
 * REAL PROJECT PREVIEW — real screenshot capture.
 *
 * Captures the four shipped projects from their live GitHub Pages URLs with
 * Playwright + system Chrome. Screenshots are written as WebP under
 * public/previews/<project>/ and recorded in src/data/preview-manifest.json.
 *
 * This script is intentionally NOT run by the normal build. Only run it when a
 * product has visibly changed:
 *   npm run capture:previews
 *   npm run capture:previews -- --project=flighty
 *   npm run capture:previews -- --project=study-archive
 *   npm run capture:previews -- --project=xcpc-vp-tracker
 *   npm run capture:previews -- --project=deal-radar
 *
 * A project is captured into temp files first; if any required shot fails the
 * previous valid images + manifest entry are left untouched and the failure is
 * appended to public/previews/capture-log.json.
 */

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST_FILE = path.join(ROOT, 'src/data/preview-manifest.json');
const LOG_FILE = path.join(ROOT, 'public/previews/capture-log.json');
const PREVIEW_ROOT = path.join(ROOT, 'public/previews');
const WEBP_QUALITY = 0.87;

const SITE = {
  flightly: 'https://wat-sons.github.io/flightly/',
  study: 'https://wat-sons.github.io/quiz/',
  xcpc: 'https://wat-sons.github.io/XCPC-VP-Tracker/',
  deal: 'https://wat-sons.github.io/deal-radar/',
};

const SOURCE = {
  flightly: { repo: 'Wat-sons/flightly', ref: 'main' },
  'study-archive': { repo: 'Wat-sons/Wat-sons.github.io', ref: 'main' },
  'xcpc-vp-tracker': { repo: 'Wat-sons/XCPC-VP-Tracker', ref: 'main' },
  'food-price-radar': { repo: 'Wat-sons/deal-radar', ref: 'gh-pages' },
};

const text = (en, zh) => ({ en, zh });

async function settle(page, ms = 900) {
  await page.waitForLoadState('domcontentloaded').catch(() => {});
  await page.waitForLoadState('networkidle', { timeout: 25_000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready).catch(() => {});
  await page.waitForTimeout(ms);
}

async function pauseMotion(page) {
  // Freeze infinite/looping motion at the current frame so the capture is crisp.
  await page
    .addStyleTag({
      content:
        '*,*::before,*::after{animation-play-state:paused !important; transition:none !important; caret-color:transparent !important}',
    })
    .catch(() => {});
  await page.waitForTimeout(140);
}

async function scrollTo(page, y) {
  await page.evaluate((value) => window.scrollTo(0, Math.max(0, Math.round(value))), y);
  await page.waitForTimeout(260);
}

async function scrollToElement(page, selector, offset = 86, block = 'start') {
  await page.evaluate(
    ({ selector, offset, block }) => {
      const element = document.querySelector(selector);
      if (!element) throw new Error(`Missing scroll target: ${selector}`);
      if (block === 'center') {
        const rect = element.getBoundingClientRect();
        window.scrollTo(0, Math.max(0, rect.top + window.scrollY - (window.innerHeight - rect.height) / 2));
      } else {
        const top = element.getBoundingClientRect().top + window.scrollY;
        window.scrollTo(0, Math.max(0, top - offset));
      }
    },
    { selector, offset, block },
  );
  await page.waitForTimeout(300);
}

async function waitFlightlyReady(page) {
  await settle(page, 1200);
  await page.waitForFunction(
    () => {
      const boot = document.querySelector('#boot-splash');
      const hidden = !boot || boot.classList.contains('boot-hidden') || boot.getBoundingClientRect().height === 0;
      const body = document.body.innerText;
      return hidden && (body.includes('航线图集') || body.includes('价格分析') || body.includes('航线工作室'));
    },
    { timeout: 25_000 },
  );
  await page.waitForTimeout(1000);
}

async function waitStudyReady(page) {
  await settle(page, 900);
  await page.waitForFunction(() => document.body.innerText.trim().length > 80, { timeout: 20_000 });
  await page.waitForTimeout(500);
}

async function waitXcpcReady(page) {
  await settle(page, 1400);
  await page.waitForFunction(() => document.querySelectorAll('.card').length >= 100, { timeout: 25_000 });
  await page.waitForTimeout(1000);
}

async function waitDealReady(page) {
  await settle(page, 1200);
  await page.waitForFunction(
    () => {
      const loader = document.querySelector('#loader');
      const hidden = !loader || loader.getBoundingClientRect().height === 0 || getComputedStyle(loader).opacity === '0';
      return hidden && document.body.innerText.includes('今日白菜价');
    },
    { timeout: 25_000 },
  );
  await page.waitForTimeout(900);
}

const PROJECTS = {
  flightly: {
    projectId: 'flightly',
    name: 'Flightly',
    directory: 'flighty',
    captures: [
      {
        id: 'desktop',
        role: 'cover-desktop',
        file: 'desktop.webp',
        url: `${SITE.flightly}#/overview`,
        viewport: { width: 1440, height: 1000 },
        prepare: async (page) => {
          await page.goto(`${SITE.flightly}#/overview`, { waitUntil: 'domcontentloaded' });
          await waitFlightlyReady(page);
          await scrollTo(page, 0);
        },
        assert: async (page) => {
          const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
          if (!body.includes('航线图集') || !body.includes('TYN')) throw new Error('Flightly overview did not render');
        },
        description: text(
          'Overview — the AERIAL JOURNAL Vol. 02.1 hero with young AERO by the airport window, the bold FLIGHTLY wordmark, a real route strip and the live atlas below.',
          '总览 —— AERIAL JOURNAL Vol. 02.1 首屏：年轻 AERO 机场舷窗、超大 FLIGHTLY 字标、真实航线信息条与下方实时航线图集。',
        ),
        alt: text(
          'Screenshot of FLIGHTLY — AERIAL JOURNAL overview: young AERO in the airport window with the big FLIGHTLY wordmark, a real route strip and the route atlas.',
          'FLIGHTLY — AERIAL JOURNAL 总览真实截图：年轻 AERO 机场舷窗主视觉、超大 FLIGHTLY 字标、真实航线信息条与航线图集。',
        ),
      },
      {
        id: 'routes',
        role: 'detail',
        file: 'routes.webp',
        url: `${SITE.flightly}#/routes`,
        viewport: { width: 1440, height: 1000 },
        prepare: async (page) => {
          await page.goto(`${SITE.flightly}#/routes`, { waitUntil: 'domcontentloaded' });
          await waitFlightlyReady(page);
          await scrollTo(page, 0);
        },
        assert: async (page) => {
          const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
          if (!body.includes('航线工作室') || !body.includes('关注的航线')) throw new Error('Flightly route studio did not render');
        },
        description: text(
          'Route studio — the five-route journal with city stamps, young AERO searching and the real monitoring list.',
          '航线工作室 —— 五条航线手账、城市印章、年轻 AERO 与真实监测列表。',
        ),
        alt: text(
          'Screenshot of the FLIGHTLY — AERIAL JOURNAL route studio with young AERO searching, city stamps and real monitored routes.',
          'FLIGHTLY — AERIAL JOURNAL 航线工作室真实截图：年轻 AERO、城市印章与真实监测航线。',
        ),
      },
      {
        id: 'analytics',
        role: 'detail',
        file: 'analytics.webp',
        url: `${SITE.flightly}#/analytics`,
        viewport: { width: 1440, height: 1000 },
        prepare: async (page) => {
          await page.goto(`${SITE.flightly}#/analytics`, { waitUntil: 'domcontentloaded' });
          await waitFlightlyReady(page);
          await scrollTo(page, 0);
        },
        assert: async (page) => {
          const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
          if (!body.includes('价格分析') || !body.includes('价格轨迹') || !body.includes('观测')) {
            throw new Error('Flightly analytics did not render');
          }
        },
        description: text(
          'Price analysis — young AERO reading the fare notes beside the real recorded curve, route comparison and observation log.',
          '价格分析 —— 年轻 AERO 读价助手、真实已存票价曲线、航线对比与观测日志。',
        ),
        alt: text(
          'Screenshot of FLIGHTLY — AERIAL JOURNAL price analysis with young AERO and a real recorded fare curve.',
          'FLIGHTLY — AERIAL JOURNAL 价格分析真实截图：年轻 AERO 与真实已存票价曲线。',
        ),
      },
      {
        id: 'mobile',
        role: 'cover-mobile',
        file: 'mobile.webp',
        url: `${SITE.flightly}#/overview`,
        viewport: { width: 390, height: 844 },
        mobile: true,
        prepare: async (page) => {
          await page.goto(`${SITE.flightly}#/overview`, { waitUntil: 'domcontentloaded' });
          await waitFlightlyReady(page);
          await scrollTo(page, 0);
        },
        assert: async (page) => {
          const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
          if (!body.includes('航线图集')) throw new Error('Flightly mobile overview did not render');
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
          if (overflow > 1) throw new Error(`Flightly mobile has horizontal overflow: ${overflow}px`);
        },
        description: text('Mobile overview — young AERO in the airport window and the journal hero, captured from the real responsive layout at 390×844.', '移动端总览 —— 390×844 真实响应式布局下的年轻 AERO 机场舷窗与手札首屏。'),
        alt: text('Screenshot of FLIGHTLY — AERIAL JOURNAL mobile overview with young AERO in the airplane window.', 'FLIGHTLY — AERIAL JOURNAL 移动端总览真实截图：年轻 AERO 舷窗与手札首屏。'),
      },
    ],
  },

  'study-archive': {
    projectId: 'study-archive',
    name: 'Study Archive',
    directory: 'study-archive',
    captures: [
      {
        id: 'desktop',
        role: 'cover-desktop',
        file: 'desktop.webp',
        url: SITE.study,
        viewport: { width: 1440, height: 1000 },
        prepare: async (page) => {
          await page.goto(SITE.study, { waitUntil: 'domcontentloaded' });
          await waitStudyReady(page);
          await scrollTo(page, 0);
        },
        assert: async (page) => {
          const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
          if (!body.includes('题库目录') || !body.includes('区块链期末刷题') || !body.includes('习思想自测题库')) {
            throw new Error('Study Archive home did not render');
          }
        },
        description: text(
          'Question bank index — the real two-bank catalogue (100 + 346 questions) and local progress.',
          '题库目录 —— 真实双题库索引（100 + 346 题）与本地学习进度。',
        ),
        alt: text(
          'Screenshot of the Study Archive homepage with its two real question banks.',
          'Study Archive 题库首页真实截图：两个真实题库。',
        ),
      },
      {
        id: 'practice',
        role: 'detail',
        file: 'practice.webp',
        url: `${SITE.study}blockchain/`,
        viewport: { width: 1440, height: 1000 },
        prepare: async (page) => {
          await page.goto(`${SITE.study}blockchain/`, { waitUntil: 'domcontentloaded' });
          await waitStudyReady(page);
          // Commit a real (wrong) answer to show the actual feedback + source line.
          await page.locator('.option').nth(1).click();
          await page.waitForFunction(() => document.body.innerText.includes('回答错误'), { timeout: 8000 });
          await page.waitForTimeout(350);
          await scrollTo(page, 0);
        },
        assert: async (page) => {
          const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
          if (!body.includes('区块链期末刷题') || !body.includes('回答错误') || !body.includes('已在错题本')) {
            throw new Error('Study Archive practice state did not render');
          }
        },
        description: text(
          'Real practice — Blockchain final revision, question 01 after answering, with explanation and source.',
          '真实练习 —— 区块链期末刷题第 01 题作答后：解析与来源。',
        ),
        alt: text(
          'Screenshot of real Study Archive practice after answering a Blockchain question, showing the explanation.',
          'Study Archive 真实练习截图：区块链题目作答后的解析与来源。',
        ),
      },
      {
        id: 'exam',
        role: 'detail',
        file: 'exam.webp',
        url: `${SITE.study}blockchain/`,
        viewport: { width: 1440, height: 1000 },
        prepare: async (page) => {
          await page.goto(`${SITE.study}blockchain/`, { waitUntil: 'domcontentloaded' });
          await waitStudyReady(page);
          await page.locator('#modeSelect').selectOption('exam');
          await page.waitForFunction(() => document.body.innerText.includes('提交后统一评分'), { timeout: 8000 });
          await page.waitForTimeout(350);
          await scrollTo(page, 0);
        },
        assert: async (page) => {
          const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
          if (!body.includes('提交后统一评分') || !body.includes('提交试卷')) throw new Error('Study Archive exam mode did not render');
        },
        description: text(
          'Exam mode — answers are held for one submit, with the real “提交试卷” control (no timer).',
          '考试模式 —— 提交后统一评分，真实「提交试卷」按钮（无计时）。',
        ),
        alt: text('Screenshot of the Study Archive exam mode with the submit-paper flow.', 'Study Archive 考试模式真实截图：提交后统一评分。'),
      },
      {
        id: 'wrongbook',
        role: 'detail',
        file: 'wrongbook.webp',
        url: `${SITE.study}blockchain/`,
        viewport: { width: 1440, height: 1000 },
        prepare: async (page) => {
          await page.goto(`${SITE.study}blockchain/`, { waitUntil: 'domcontentloaded' });
          await waitStudyReady(page);
          await page.locator('.option').nth(1).click();
          await page.waitForFunction(() => document.body.innerText.includes('回答错误'), { timeout: 8000 });
          await page.locator('#wrongBookBtn').click();
          await page.waitForFunction(() => /错题本\s*[·(]?\s*1/.test(document.body.innerText), { timeout: 8000 });
          await page.waitForTimeout(350);
          await scrollTo(page, 0);
        },
        assert: async (page) => {
          const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
          if (!body.includes('错题本') || !body.includes('1 题') && !body.includes('(1)')) throw new Error('Study Archive wrong-book view did not render');
        },
        description: text(
          'Wrong-answer notebook — a real answered question enters the notebook and the notebook view is active.',
          '错题本 —— 真实答错后自动收录，并进入错题本视图。',
        ),
        alt: text('Screenshot of Study Archive wrong-answer notebook after one real mistake.', 'Study Archive 错题本真实截图：答错一题后收录。'),
      },
      {
        id: 'mobile',
        role: 'cover-mobile',
        file: 'mobile.webp',
        url: SITE.study,
        viewport: { width: 390, height: 844 },
        mobile: true,
        prepare: async (page) => {
          await page.goto(SITE.study, { waitUntil: 'domcontentloaded' });
          await waitStudyReady(page);
          await scrollTo(page, 0);
        },
        assert: async (page) => {
          const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
          if (!body.includes('题库目录')) throw new Error('Study Archive mobile home did not render');
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
          if (overflow > 1) throw new Error(`Study Archive mobile has horizontal overflow: ${overflow}px`);
        },
        description: text('Mobile question-bank index — captured from the real responsive layout at 390×844.', '移动端题库目录 —— 由 390×844 真实响应式布局截取。'),
        alt: text('Screenshot of the Study Archive question-bank index on mobile.', 'Study Archive 移动端题库目录真实截图。'),
      },
    ],
  },

  'xcpc-vp-tracker': {
    projectId: 'xcpc-vp-tracker',
    name: 'XCPC-VP-Tracker',
    directory: 'xcpc-vp-tracker',
    captures: [
      {
        id: 'desktop',
        role: 'cover-desktop',
        file: 'desktop.webp',
        url: SITE.xcpc,
        viewport: { width: 1440, height: 1000 },
        prepare: async (page) => {
          await page.goto(SITE.xcpc, { waitUntil: 'domcontentloaded' });
          await waitXcpcReady(page);
          await scrollTo(page, 0);
        },
        assert: async (page) => {
          const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
          if (!body.includes('NEXT CHALLENGE') || !body.includes('160')) {
            throw new Error('XCPC-VP-Tracker hero did not render');
          }
        },
        description: text(
          'NEON ARENA — the real XCPC training-system hero and player dashboard.',
          'NEON ARENA —— 真实的 XCPC 训练系统首页与玩家面板。',
        ),
        alt: text(
          'Screenshot of the real XCPC-VP-Tracker NEON ARENA dashboard with player progress.',
          'XCPC-VP-Tracker 真实 NEON ARENA 首页截图：玩家进度。',
        ),
      },
      {
        id: 'dashboard',
        role: 'detail',
        file: 'dashboard.webp',
        url: SITE.xcpc,
        viewport: { width: 1440, height: 1000 },
        prepare: async (page) => {
          await page.goto(SITE.xcpc, { waitUntil: 'domcontentloaded' });
          await waitXcpcReady(page);
          await scrollToElement(page, '.hud-player', 82);
        },
        assert: async (page) => {
          const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
          if (!body.includes('QUCHEN_') || !body.includes('160') || !body.includes('40')) {
            throw new Error('XCPC dashboard did not render');
          }
        },
        description: text(
          'Player HUD & achievements — LV.06, 160 contests, 40 VP, 1,344 tracked problems, 585 solved.',
          '玩家面板与成就 —— LV.06、160 场、40 场已 VP、1,344 个跟踪题位、585 已过。',
        ),
        alt: text(
          'Screenshot of the XCPC player HUD and achievement panel with real snapshot counts.',
          'XCPC 玩家面板与成就真实截图：真实快照计数。',
        ),
      },
      {
        id: 'archive',
        role: 'detail',
        file: 'archive.webp',
        url: `${SITE.xcpc}#archive`,
        viewport: { width: 1440, height: 1000 },
        prepare: async (page) => {
          await page.goto(SITE.xcpc, { waitUntil: 'domcontentloaded' });
          await waitXcpcReady(page);
          await scrollToElement(page, '#archive', 74);
        },
        assert: async (page) => {
          const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
          if (!body.includes('CONTEST ARCHIVE') || !body.includes('2025 National Invitational')) {
            throw new Error('XCPC contest archive did not render');
          }
        },
        description: text(
          'Contest archive — 160 real contest records with year groups, filters and solved/VPs.',
          '比赛档案 —— 160 条真实比赛记录，含年份分组、筛选与已过/已 VP。',
        ),
        alt: text(
          'Screenshot of the XCPC contest archive with real contest cards, filters and progress.',
          'XCPC 比赛档案真实截图：真实赛站卡片、筛选与进度。',
        ),
      },
      {
        id: 'matrix',
        role: 'detail',
        file: 'matrix.webp',
        url: SITE.xcpc,
        viewport: { width: 1440, height: 1000 },
        prepare: async (page) => {
          await page.goto(SITE.xcpc, { waitUntil: 'domcontentloaded' });
          await waitXcpcReady(page);
          const card = page.locator('.card').filter({ hasText: '2025 National Invitational of CCPC (Fujian)' }).first();
          await card.scrollIntoViewIfNeeded();
          await page.waitForTimeout(350);
          await card.locator('.card__chevron').click();
          await page.waitForFunction(
            () => [...document.querySelectorAll('.card')].some((el) => el.textContent?.includes('2025 National Invitational of CCPC (Fujian)') && el.classList.contains('open')),
            { timeout: 8000 },
          );
          await page.waitForTimeout(450);
          await scrollToElement(page, '.card.open', 430, 'center');
        },
        assert: async (page) => {
          const card = page.locator('.card.open').filter({ hasText: '2025 National Invitational of CCPC (Fujian)' }).first();
          if (!(await card.count())) throw new Error('XCPC expanded contest card missing');
          const body = (await card.innerText()).replace(/\s+/g, ' ');
          if (!body.includes('题目地图') || !body.includes('100%') || !body.includes('9/9')) {
            throw new Error('XCPC problem matrix state did not render');
          }
        },
        description: text(
          'Problem-state matrix — real contest card expanded: 9/9 solved, 100% VP, CF auto-checked tiles.',
          '题目状态矩阵 —— 真实赛站卡片展开：9/9 已过、100% VP、CF 自动勾选。',
        ),
        alt: text(
          'Screenshot of an expanded XCPC contest card with a real solved problem matrix.',
          'XCPC 赛站卡片展开真实截图：真实已过题目矩阵。',
        ),
      },
      {
        id: 'mobile',
        role: 'cover-mobile',
        file: 'mobile.webp',
        url: SITE.xcpc,
        viewport: { width: 390, height: 844 },
        mobile: true,
        prepare: async (page) => {
          await page.goto(SITE.xcpc, { waitUntil: 'domcontentloaded' });
          await waitXcpcReady(page);
          await scrollTo(page, 0);
        },
        assert: async (page) => {
          const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
          if (!body.includes('NEXT CHALLENGE')) throw new Error('XCPC mobile hero did not render');
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
          if (overflow > 1) throw new Error(`XCPC mobile has horizontal overflow: ${overflow}px`);
        },
        description: text('Mobile NEON ARENA hero — captured from the real responsive layout at 390×844.', '移动端 NEON ARENA 首页 —— 由 390×844 真实响应式布局截取。'),
        alt: text('Screenshot of the real XCPC-VP-Tracker page on mobile.', 'XCPC-VP-Tracker 移动端真实截图。'),
      },
    ],
  },

  'food-price-radar': {
    projectId: 'food-price-radar',
    name: 'Deal Radar',
    directory: 'deal-radar',
    captures: [
      {
        id: 'desktop',
        role: 'cover-desktop',
        file: 'desktop.webp',
        url: SITE.deal,
        viewport: { width: 1440, height: 1000 },
        prepare: async (page) => {
          await page.goto(SITE.deal, { waitUntil: 'domcontentloaded' });
          await waitDealReady(page);
          await scrollTo(page, 0);
        },
        assert: async (page) => {
          const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
          if (!body.includes('哪家最划算') || !body.includes('今日白菜价')) throw new Error('Deal Radar hero did not render');
        },
        description: text(
          'Deal Radar — the real report hero: today’s best three-brand group-buy deal and 24h ledger.',
          '团购雷达 —— 真实报告首屏：今日三品牌团购好价与 24h 数据。',
        ),
        alt: text(
          'Screenshot of the real Deal Radar report hero and today’s best group-buy deal.',
          'Deal Radar 真实报告首屏截图：今日白菜价。',
        ),
      },
      {
        id: 'deals',
        role: 'detail',
        file: 'deals.webp',
        url: `${SITE.deal}#deals`,
        viewport: { width: 1440, height: 1000 },
        prepare: async (page) => {
          await page.goto(SITE.deal, { waitUntil: 'domcontentloaded' });
          await waitDealReady(page);
          await scrollToElement(page, '#deals', 78);
        },
        assert: async (page) => {
          const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
          if (!body.includes('今日白菜价') || !body.includes('最近 24 小时') || !body.includes('来源爆料价')) {
            throw new Error('Deal Radar deals section did not render');
          }
        },
        description: text(
          'Today’s best deals — real 24h alerts, SMZDM source prices and original deal links.',
          '今日白菜价 —— 真实 24h 提醒、SMZDM 来源爆料价与原帖链接。',
        ),
        alt: text(
          'Screenshot of Deal Radar’s real today-deals section with source prices and links.',
          'Deal Radar 今日白菜价真实截图：来源爆料价与链接。',
        ),
      },
      {
        id: 'brands',
        role: 'detail',
        file: 'brands.webp',
        url: `${SITE.deal}#brands`,
        viewport: { width: 1440, height: 1000 },
        prepare: async (page) => {
          await page.goto(SITE.deal, { waitUntil: 'domcontentloaded' });
          await waitDealReady(page);
          await scrollToElement(page, '#brands', 78);
        },
        assert: async (page) => {
          const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
          if (!body.includes('今天想翻谁的牌') || !body.includes('麦当劳') || !body.includes('肯德基') || !body.includes('塔斯汀')) {
            throw new Error('Deal Radar brand section did not render');
          }
        },
        description: text(
          'Brand zone — McDonald’s, KFC and Tastin cards with real in-library counts and price floors.',
          '品牌专区 —— 麦当劳 / 肯德基 / 塔斯汀贴纸：真实在库数量与白菜线。',
        ),
        alt: text(
          'Screenshot of Deal Radar’s three-brand zone with real counts and brand-switching controls.',
          'Deal Radar 品牌专区真实截图：三品牌与真实在库数量。',
        ),
      },
      {
        id: 'archive',
        role: 'detail',
        file: 'archive.webp',
        url: `${SITE.deal}#archive`,
        viewport: { width: 1440, height: 1000 },
        prepare: async (page) => {
          await page.goto(SITE.deal, { waitUntil: 'domcontentloaded' });
          await waitDealReady(page);
          await scrollToElement(page, '#archive', 78);
        },
        assert: async (page) => {
          const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
          if (!body.includes('团购档案') || !body.includes('肯德基') || !body.includes('塔斯汀')) {
            throw new Error('Deal Radar archive did not render');
          }
        },
        description: text(
          'Group-buy archive — the real SMZDM-sourced deal records with title, price, platform and date.',
          '团购档案 —— 真实 SMZDM 来源团购记录：标题、价格、平台与日期。',
        ),
        alt: text(
          'Screenshot of Deal Radar’s real group-buy archive list sourced from SMZDM posts.',
          'Deal Radar 团购档案真实截图：来源 SMZDM 的团购记录。',
        ),
      },
      {
        id: 'rules',
        role: 'detail',
        file: 'rules.webp',
        url: `${SITE.deal}#rules`,
        viewport: { width: 1440, height: 1000 },
        prepare: async (page) => {
          await page.goto(SITE.deal, { waitUntil: 'domcontentloaded' });
          await waitDealReady(page);
          await scrollToElement(page, '#rules', 78);
        },
        assert: async (page) => {
          const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
          if (!body.includes('雷达是怎么判的') || !body.includes('五种触发')) throw new Error('Deal Radar rules did not render');
        },
        description: text(
          'Price rules — the real detection rules, threshold list and data-honesty statement.',
          '价格规则 —— 真实判断规则、门槛清单与数据诚实说明。',
        ),
        alt: text(
          'Screenshot of Deal Radar’s price rule section and threshold list.',
          'Deal Radar 价格规则真实截图：判断规则与门槛清单。',
        ),
      },
      {
        id: 'mobile',
        role: 'cover-mobile',
        file: 'mobile.webp',
        url: SITE.deal,
        viewport: { width: 390, height: 844 },
        mobile: true,
        prepare: async (page) => {
          await page.goto(SITE.deal, { waitUntil: 'domcontentloaded' });
          await waitDealReady(page);
          await scrollTo(page, 0);
        },
        assert: async (page) => {
          const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
          if (!body.includes('哪家最划算')) throw new Error('Deal Radar mobile hero did not render');
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
          if (overflow > 1) throw new Error(`Deal Radar mobile has horizontal overflow: ${overflow}px`);
        },
        description: text('Mobile report hero — captured from the real responsive layout at 390×844.', '移动端报告首屏 —— 由 390×844 真实响应式布局截取。'),
        alt: text('Screenshot of the real Deal Radar report on mobile.', 'Deal Radar 移动端真实报告截图。'),
      },
    ],
  },
};

const ALIASES = {
  'flightly': 'flightly',
  'flighty': 'flightly',
  study: 'study-archive',
  'study-archive': 'study-archive',
  xcpc: 'xcpc-vp-tracker',
  'xcpc-vp-tracker': 'xcpc-vp-tracker',
  deal: 'food-price-radar',
  'deal-radar': 'food-price-radar',
  'food-price-radar': 'food-price-radar',
};

function parseArgs(argv) {
  let projectArg = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') return { help: true };
    if (arg.startsWith('--project=')) projectArg = arg.slice('--project='.length);
    else if (arg === '--project') projectArg = argv[i + 1] ?? '';
    else if (!arg.startsWith('--')) projectArg = arg;
  }
  // Windows PowerShell 5 strips the npm `--` separator; npm then exposes
  // `--project=...` as npm_config_project. Supporting that fallback keeps
  // `npm run capture:previews -- --project=flighty` working in both shells.
  if (!projectArg) {
    projectArg =
      process.env.npm_config_project ||
      process.env.npm_config_projects ||
      process.env.npm_config_project_id ||
      null;
  }
  if (!projectArg || projectArg === 'all') return { projects: Object.keys(PROJECTS) };
  const selected = projectArg
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => ALIASES[item] ?? item);
  const unknown = selected.filter((item) => !PROJECTS[item]);
  if (unknown.length) throw new Error(`Unknown project(s): ${unknown.join(', ')}. Valid: ${Object.keys(PROJECTS).join(', ')}`);
  return { projects: [...new Set(selected)] };
}

async function fetchSourceVersion(projectId) {
  const source = SOURCE[projectId];
  if (!source) return null;
  try {
    const headers = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'wat-sons-lab-preview-capture',
    };
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const response = await fetch(
      `https://api.github.com/repos/${source.repo}/commits?sha=${encodeURIComponent(source.ref)}&per_page=1`,
      { headers, signal: AbortSignal.timeout(15_000) },
    );
    if (!response.ok) return null;
    const commits = await response.json();
    const sha = Array.isArray(commits) && commits[0]?.sha ? String(commits[0].sha) : null;
    return sha ? `${source.ref}@${sha.slice(0, 10)}` : null;
  } catch {
    return null;
  }
}

async function makeWebpConverter(browser) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.setContent('<!doctype html><html><body></body></html>');
  return {
    async convert(pngBuffer) {
      const b64 = pngBuffer.toString('base64');
      const webpB64 = await page.evaluate(
        async ({ b64, quality }) => {
          const img = new Image();
          img.src = `data:image/png;base64,${b64}`;
          await img.decode();
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          canvas.getContext('2d').drawImage(img, 0, 0);
          const url = canvas.toDataURL('image/webp', quality);
          if (!url.startsWith('data:image/webp')) throw new Error('Browser did not produce WebP');
          return url.split(',')[1];
        },
        { b64, quality: WEBP_QUALITY },
      );
      return Buffer.from(webpB64, 'base64');
    },
    async close() {
      await context.close();
    },
  };
}

async function captureProject(browser, converter, projectKey, runAt) {
  const project = PROJECTS[projectKey];
  const startedAt = Date.now();
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), `wat-preview-${projectKey}-`));
  const sourceVersion = await fetchSourceVersion(projectKey);
  const captures = [];
  const capturedAt = runAt;
  try {
    for (const shot of project.captures) {
      const mobile = Boolean(shot.mobile);
      const context = await browser.newContext({
        viewport: shot.viewport,
        deviceScaleFactor: 1,
        locale: 'zh-CN',
        timezoneId: 'Asia/Shanghai',
        colorScheme: 'light',
        reducedMotion: 'no-preference',
        isMobile: mobile,
        hasTouch: mobile,
      });
      const page = await context.newPage();
      try {
        await shot.prepare(page);
        await page.evaluate(() => document.fonts.ready).catch(() => {});
        await shot.assert(page);
        await pauseMotion(page);
        const png = await page.screenshot({ type: 'png', fullPage: false, animations: 'disabled' });
        const webp = await converter.convert(png);
        if (webp.length < 1000 || webp.subarray(0, 4).toString('ascii') !== 'RIFF') {
          throw new Error(`WebP output looks invalid (${webp.length} bytes)`);
        }
        const file = path.join(tempDir, shot.file);
        await fs.writeFile(file, webp);
        captures.push({
          id: shot.id,
          projectId: project.projectId,
          role: shot.role,
          imagePath: `previews/${project.directory}/${shot.file}`,
          sourceUrl: shot.url,
          pageDescription: shot.description,
          alt: shot.alt,
          viewport: { ...shot.viewport, dpr: 1 },
          capturedAt,
          sourceVersion,
          bytes: webp.length,
        });
        console.log(`  ✓ ${project.projectId} / ${shot.id} (${shot.viewport.width}×${shot.viewport.height}, ${Math.round(webp.length / 1024)} KB)`);
      } finally {
        await context.close();
      }
    }

    // Every shot succeeded: only now replace the live files.
    const targetDir = path.join(PREVIEW_ROOT, project.directory);
    await fs.mkdir(targetDir, { recursive: true });
    for (const capture of captures) {
      await fs.copyFile(path.join(tempDir, `${capture.id}.webp`), path.join(targetDir, `${capture.id}.webp`));
    }

    const existing = await readJson(MANIFEST_FILE, { schemaVersion: 1, projects: {} });
    existing.schemaVersion = 1;
    existing.generatedAt = new Date().toISOString();
    existing.projects = existing.projects || {};
    existing.projects[project.projectId] = {
      projectId: project.projectId,
      name: project.name,
      directory: project.directory,
      capturedAt,
      sourceVersion,
      captures: captures.map(({ bytes: _bytes, ...capture }) => capture),
    };
    await writeJson(MANIFEST_FILE, existing);

    return {
      projectId: project.projectId,
      name: project.name,
      status: 'captured',
      capturedAt,
      sourceVersion,
      durationMs: Date.now() - startedAt,
      captures: captures.map((capture) => ({
        id: capture.id,
        role: capture.role,
        imagePath: capture.imagePath,
        sourceUrl: capture.sourceUrl,
        viewport: capture.viewport,
        bytes: capture.bytes,
      })),
    };
  } catch (error) {
    return {
      projectId: project.projectId,
      name: project.name,
      status: 'failed',
      capturedAt,
      sourceVersion,
      durationMs: Date.now() - startedAt,
      retainedPrevious: true,
      error: String(error?.message ?? error).slice(0, 700),
      captures: [],
    };
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
  }
}

async function readJson(file, fallback) {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'));
  } catch {
    return fallback;
  }
}

async function writeJson(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log('Usage: npm run capture:previews [-- --project=flighty|study-archive|xcpc-vp-tracker|deal-radar|all]');
    return;
  }
  if (process.argv.includes('--list') || process.env.npm_config_list === 'true') {
    console.log(`Selected projects: ${args.projects.join(', ')}`);
    return;
  }

  const runAt = new Date().toISOString();
  console.log(`REAL PROJECT PREVIEW capture — ${runAt}`);
  console.log(`Projects: ${args.projects.join(', ')}`);

  await fs.mkdir(PREVIEW_ROOT, { recursive: true });
  const log = await readJson(LOG_FILE, { schemaVersion: 1, runs: [] });
  if (!Array.isArray(log.runs)) log.runs = [];

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const converter = await makeWebpConverter(browser);
  const results = [];
  try {
    for (const projectKey of args.projects) {
      console.log(`\n→ ${projectKey}`);
      const result = await captureProject(browser, converter, projectKey, runAt);
      results.push(result);
      if (result.status === 'failed') {
        console.error(`  ✗ ${projectKey}: ${result.error} — previous assets retained`);
      }
    }
  } finally {
    await converter.close();
    await browser.close();
  }

  log.schemaVersion = 1;
  log.lastRunAt = runAt;
  log.runs.push({ runAt, requested: args.projects, results });
  log.runs = log.runs.slice(-20);
  await writeJson(LOG_FILE, log);

  console.log('\nSummary');
  for (const result of results) console.log(`  ${result.status === 'captured' ? '✓' : '✗'} ${result.projectId} — ${result.status}${result.error ? ` (${result.error})` : ''}`);
  const failed = results.filter((result) => result.status !== 'captured');
  if (failed.length) {
    console.error(`\n${failed.length} project(s) failed; old screenshots/manifest entries were retained. Log: public/previews/capture-log.json`);
    process.exitCode = 1;
  } else {
    console.log('Manifest: src/data/preview-manifest.json\nLog: public/previews/capture-log.json');
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
