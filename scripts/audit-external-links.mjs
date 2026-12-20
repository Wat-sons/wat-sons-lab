import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Real Chrome audit for every external destination published by the site.
 * curl was unreliable against GitHub from this network; the installed Chrome
 * navigates each destination normally. Run: node scripts/audit-external-links.mjs
 */
const urls = [
  'https://wat-sons.github.io/flightly/',
  'https://wat-sons.github.io/XCPC-VP-Tracker/',
  'https://wat-sons.github.io/quiz/',
  'https://wat-sons.github.io/deal-radar/',
  'https://wat-sons.github.io/',
  'https://wat-sons.github.io/Re01-one/',
  'https://github.com/Wat-sons/flightly',
  'https://github.com/Wat-sons/XCPC-VP-Tracker',
  'https://github.com/Wat-sons/Wat-sons.github.io/tree/main/quiz',
  'https://github.com/Wat-sons/deal-radar',
  'https://github.com/Wat-sons/Wat-sons.github.io',
  'https://github.com/Wat-sons/XCPC-Solutions',
  'https://github.com/Yawn-Sean/Daily_CF_Problems',
  'https://github.com/Wat-sons/wat-sons-lab',
  'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/AttentionDemo.tsx',
  'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/LedgerDemo.tsx',
  'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/TypefieldDemo.tsx',
];

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const lines = [];
let failures = 0;

for (const url of urls) {
  let status = 'ERR';
  let title = '';
  let attempts = 0;
  // GitHub is occasionally slow/reset from this network; retry each destination up to 3 times.
  for (let attempt = 1; attempt <= 3 && status !== '200'; attempt += 1) {
    attempts = attempt;
    const page = await context.newPage();
    try {
      const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 35_000 });
      status = String(response?.status() ?? 'ERR');
      title = await page.title();
    } catch (error) {
      status = 'ERR';
      title = `navigation failed: ${String(error).split('\n')[0]}`;
    }
    await page.close();
    if (status !== '200') await new Promise((resolve) => setTimeout(resolve, 2000));
  }
  if (status !== '200') failures += 1;
  const line = `${status}\t${url}\t${title.slice(0, 110)}${attempts > 1 && status === '200' ? ` (attempt ${attempts})` : ''}`;
  lines.push(line);
  console.log(line);
  await new Promise((resolve) => setTimeout(resolve, 500));
}

await browser.close();
const report = [
  `External link audit — ${new Date().toISOString()}`,
  `Checked ${urls.length} URLs in real Google Chrome (Playwright, headless), following redirects.`,
  '',
  ...lines,
  '',
  failures === 0
    ? 'All external destinations responded HTTP 200 in Chrome.'
    : `${failures} URL(s) did not return 200.`,
].join('\n');
writeFileSync(path.resolve('docs/evidence/external-links-audit.txt'), report + '\n');
process.exitCode = failures === 0 ? 0 : 1;
