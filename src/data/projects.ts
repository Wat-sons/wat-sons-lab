import type { ProjectCategoryId } from './categories';

export type ProjectType = 'product' | 'tool' | 'experiment' | 'archive';
export type ProjectStatus = 'live' | 'live-snapshot' | 'lab' | 'archive';
export type VerificationLevel = 'verified' | 'partial' | 'pending';
export type PreviewMode = 'capture' | 'snapshot' | 'sample' | 'illustrative';
/** V2.6 display rule: shipped projects are real captures; labs stay interactive. */
export type PreviewKind = 'real-capture' | 'lab-interactive' | 'archive';

export type PreviewType =
  | 'route-field'
  | 'quiz-index'
  | 'contest-matrix'
  | 'price-radar'
  | 'attention-matrix'
  | 'ledger-bars'
  | 'type-specimen'
  | 'homepage-archive'
  | 'real-capture';

export type ProjectSlug =
  | 'flightly'
  | 'study-archive'
  | 'xcpc-vp-tracker'
  | 'food-price-radar'
  | 'attention-atlas'
  | 'ledgerline'
  | 'typefield'
  | 'data-driven-homepage';

export interface LocalizedText {
  en: string;
  zh: string;
}

/** Confirmed public metadata for a real GitHub repository (register snapshot, 20 Dec 2026). */
export interface GitHubSnapshot {
  repo: string;
  stars: number;
  forks: number;
  language: string | null;
  pushedAt: string;
}

export interface ProjectFact {
  label: LocalizedText;
  value: string;
  source: 'repo' | 'snapshot' | 'report' | 'local' | 'audit';
  asOf?: string;
  provisional?: boolean;
}

export interface ProjectCover {
  kind: 'generated-plate' | 'real-capture';
  art?: PreviewType;
}

/** Canonical V2.5 project record. Add a project by adding a seed below + localized copy. */
export interface Project {
  id: ProjectSlug;
  /** Compatibility alias of id, used by existing links and helpers. */
  slug: ProjectSlug;
  number: string;
  code: string;
  name: string;
  nameZh: string;
  /** Compatibility alias of name. */
  title: string;
  description: string;
  useCase: string;
  summary: string;
  background: [string, string];
  problem: [string, string];
  interaction: [string, string];
  category: ProjectCategoryId;
  /** Compatibility alias of category. */
  categoryId: ProjectCategoryId;
  type: ProjectType;
  status: ProjectStatus;
  statusDetail: string;
  statusNote: string;
  featured: boolean;
  featuredRank: number | null;
  stack: string[];
  demoUrl?: string;
  demoKind: 'external' | 'in-page';
  githubUrl: string;
  sourcePath: string;
  githubRepo?: string;
  githubSignals: 'repo' | 'parent' | 'none';
  cover: ProjectCover;
  previewType: PreviewType;
  previewMode: PreviewMode;
  previewKind: PreviewKind;
  previewNote: string;
  lastUpdated: string;
  lastCodeUpdate?: string;
  snapshotAt?: string;
  /** Register check display (localized); not the project's own last-update claim. */
  updated: string;
  updatedISO: string;
  updatedSource: string;
  verified: VerificationLevel;
  verifiedAt: string;
  verificationNotes: string;
  fields: string[];
  facts?: ProjectFact[];
  artAlt: string;
  demoTitle: string;
  demoBlurb: string;
  demoDataNote: string;
  previewLabel: string;
  paletteKeywords: string[];
  github?: GitHubSnapshot;
  githubNote: string;
  /** True only for the two products that still ship a legacy in-page simulation. */
  inPageStudy?: boolean;
}

type ProjectSeed = Omit<Project, 'slug' | 'title' | 'categoryId'>;

const REGISTER_SOURCE = 'WAT—SONS / LAB project register · verified 24 Dec 2026';

const PROJECT_GITHUB_NOTE =
  'Stars, forks, language and last push come from the public GitHub REST API when reachable, cached locally for six hours. If the request fails, the verified register snapshot is shown. No token is sent from this page.';

const PARENT_GITHUB_NOTE =
  'The source lives in the quiz/ subdirectory of the Wat-sons.github.io repository. GitHub signals below describe that parent repository, not a standalone Study Archive repo.';

const LAB_GITHUB_NOTE =
  'No standalone repository is claimed for this study — it lives inside this register. The source link opens the demo component in this site’s public repository.';

const ARCHIVE_GITHUB_NOTE =
  'This archive entry points at the previous personal homepage repository. It is kept for provenance; the current register is WAT—SONS / LAB.';

const SEEDS: ProjectSeed[] = [
  {
    id: 'flightly',
    number: 'P.01',
    code: 'PROD—001',
    name: 'Flightly',
    nameZh: 'Flightly 空中旅行手札',
    description: 'Aerial Journal — a personal flight-fare notebook with an original sky navigator.',
    useCase:
      'Follow five domestic one-way routes, read stored fare observations and keep a small monitored set inside an Aerial Journal. It is a personal observation notebook, not a booking engine.',
    summary:
      'A one-person flight-fare journal: a young original navigator AERO in her early twenties, an airport window over the runway, a bold FLIGHTLY masthead, a live route atlas and a real route strip.',
    background: [
      'Flightly — AERIAL JOURNAL — is a personal flight-fare observation notebook. It began with a narrow question: can a tracker feel like a travel journal you read rather than a dashboard you manage? In Vol. 02/02.1 (Dec 2026) the interface opens like an airline magazine: a huge FLIGHTLY masthead, a bold Chinese headline, and young original navigator AERO — early twenties, long chestnut hair, white headphones, white/navy aviation jacket — seated at an airport window above the control tower and runway. Below her, a white strip carries the real route, date, latest observed fare and AERO’s reading, with the local SVG world map and recorded price history following underneath. All five illustrated states (hero, searching, analyzing, loading, empty) are cropped from the same welcome master, so the Boot loader shows exactly the same character and art style as the hero.',
      'A scheduled collector writes fare observations from FlyAI (Fliggy’s official MCP/CLI) into JSON and JSONL files in the repository; the front end reads only what has been stored. There is no server, database or login. It is an instrument for one person, not a booking engine.',
    ],
    problem: [
      'Fare history usually arrives as a wall of search results: the price is there, but the shape of the decision is not. Flightly keeps the monitored set small and makes recorded fares legible together — latest observation, target price, lowest recorded fare and the collection log.',
      'When there is no observation yet, it shows an empty state instead of inventing a curve. FlyAI sometimes returns no direct fare; the collector then keeps the last real observation and marks the recent failure. In the latest recorded window about half of collection attempts succeeded, so “live” here means an actively running experiment, not a promise of constant uptime.',
    ],
    interaction: [
      'In the real Flightly app, click a route or fare label to open its route file, or use “View route” on the white strip; map highlight, charts and the all-routes comparison move together. AERO reads the stored notes beside Route Studio and Price Analysis. Target prices are edited in a local draft and exported as routes.json for the next scheduled collection. Settings switch English / 中文 and show data health. The browser never holds a GitHub token. The strip is not a search form: it reads from stored data and never books.',
      'The register now shows fresh real captures from the live Vol. 02.1 Aerial Journal — the airport-window hero with AERO, Route Studio and Price Analysis — captured 24 Dec 2026. The white strip inside the hero shows real data; AERO’s illustrated boarding pass is decorative and carries no real fare text. Switch between the real screens on the cover or open the full screenshot gallery in the case file. The screenshots are still, not live widgets; the real app opens from the live-project button.',
    ],
    category: 'monitoring',
    type: 'product',
    status: 'live',
    statusDetail: 'Public app · GitHub Pages',
    statusNote:
      'A live app with periodic collection. The register shows real captures of the live interface; the live app opens externally.',
    featured: true,
    featuredRank: 1,
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Recharts', 'SVG', 'Python', 'FlyAI'],
    demoUrl: 'https://wat-sons.github.io/flightly/',
    demoKind: 'external',
    githubUrl: 'https://github.com/Wat-sons/flightly',
    sourcePath: '',
    githubRepo: 'Wat-sons/flightly',
    githubSignals: 'repo',
    cover: { kind: 'real-capture' },
    previewType: 'real-capture',
    previewMode: 'capture',
    previewKind: 'real-capture',
    previewNote:
      'Fresh real captures of the live FLIGHTLY — AERIAL JOURNAL Vol. 02.1 (young AERO by the airport window, one master for all five states, a real route strip, Route Studio, Price Analysis), captured 24 Dec 2026. Screenshots are static; the live app opens externally.',
    lastUpdated: '2026-12-24',
    lastCodeUpdate: '2026-12-24',
    snapshotAt: '2026-12-24T11:31:00Z',
    updated: '24 Dec 2026',
    updatedISO: '2026-12-24',
    updatedSource: REGISTER_SOURCE,
    verified: 'verified',
    verifiedAt: '2026-12-24',
    verificationNotes:
      'Verified: live app, 5 configured routes, 364 recorded route observations at the 24 Dec 19:31 snapshot (228 on TYN → FOC), FlyAI source, 51 collector tests passing, and a fresh real-capture gallery of Vol. 02.1 from the live site — loading, hero, searching, analyzing and empty art all share one young AERO master. Gaps: collection attempts remain uneven (134 successful runs in the last 200), target-price alerts have not fired online, the front end has no automated E2E suite, and the legacy demo / repository About may lag the Aerial Journal edition.',
    fields: ['travel', 'prices', 'monitoring', 'maps'],
    facts: [
      { label: { en: 'Monitored routes', zh: '监测航线' }, value: '5', source: 'snapshot', asOf: '2026-12-24T11:31Z' },
      { label: { en: 'Recorded observations', zh: '已记录观测' }, value: '364', source: 'snapshot', asOf: '2026-12-24T11:31Z' },
      { label: { en: 'TYN → FOC observations', zh: 'TYN → FOC 观测' }, value: '228', source: 'snapshot', asOf: '2026-12-24T11:31Z' },
    ],
    artAlt:
      'Real capture of the FLIGHTLY — AERIAL JOURNAL overview: young AERO by the airport window with the bold FLIGHTLY wordmark and a real route strip.',
    demoTitle: 'In-page fare field',
    demoBlurb:
      'A compact simulated fare board. Switch routes at the airport nodes, click a day to read a generated fare, and compare the curve. The real project uses stored observations.',
    demoDataNote: 'In-page simulation · demo data — not Flightly’s recorded fares',
    previewLabel: 'Real capture · AERIAL JOURNAL · Airport-window hero · Route Studio · Price Analysis',
    paletteKeywords: [
      'flightly', 'flighty', 'aerial', 'aerial journal', 'anime', 'aero', 'illustration', 'journal', 'airport', 'window', 'young', 'early twenties', 'flight', 'flights', 'travel', 'fares', 'prices', 'airports', 'routes',
      'observation', 'monitor', '航班', '机票', '票价', '航空', '旅行', '观测', '航线', '二次元', '插画', '手札', '领航员', '空中旅行手札', '机场', '舷窗', '年轻',
    ],
    github: {
      repo: 'Wat-sons/flightly',
      stars: 0,
      forks: 0,
      language: 'TypeScript',
      pushedAt: '2026-12-20T05:16:16Z',
    },
    githubNote: PROJECT_GITHUB_NOTE,
    inPageStudy: false,
  },
  {
    id: 'study-archive',
    number: 'P.02',
    code: 'PROD—002',
    name: 'Study Archive',
    nameZh: '刷题小站',
    description: 'Two question banks. One quiet place to practise.',
    useCase:
      'Revise course question banks with single, multiple and true–false practice, submit-to-score self-tests, a wrong-answer notebook and local DOCX/XLSX imports. Progress stays in the browser.',
    summary:
      'A local-first study archive with two question banks — 446 questions — built as a static PWA with an importer, practice mode and a wrong-answer notebook.',
    background: [
      'Study Archive is a personal study space hidden in the quiz/ subdirectory of the Wat-sons.github.io repository. Two banks are included: 区块链期末刷题 (100 single-choice questions across seven modules) and 习思想自测题库 (346 questions: 198 single, 140 multiple and 8 true/false across 18 chapters).',
      'It is a static site with no account, server or framework: vanilla JavaScript, local fonts and icons, a service worker for offline use, and localStorage for progress. The banks are course revision material, not official exam papers; the app makes no claim to be an official question bank.',
    ],
    problem: [
      'Revision works best in short loops: see a question, answer it, read why, return to the ones you missed. Study Archive keeps that loop local and immediate: single-choice and true/false answers are checked at once, multiple-choice answers are confirmed before feedback, and wrong answers join a notebook you can filter or retry.',
      'The second problem is ownership. Importing a new DOCX or XLSX bank parses the file in the browser and stores it locally; nothing is uploaded. A reset clears answers and the wrong book while keeping imported questions, and a separate action removes only the imported set. The catch is that progress is per browser — there is no account or sync.',
    ],
    interaction: [
      'In the real app, choose a bank, filter by module, answer in practice mode or switch to exam-style self-test mode and submit for a score breakdown. A wrong-answer notebook records mistakes and supports a retry pass. DOCX/XLSX templates can be imported locally; the PWA opens offline after a first online visit. The full app is one click away.',
      'The register now shows real captures from the live Study Archive — the bank index, a Blockchain practice question after answering (with explanation and source), exam mode and the wrong-book view — captured 20 Dec 2026. Switch between the real screens on the cover or browse the full screenshot gallery in the case file; the live app opens from the live-project button.',
    ],
    category: 'learning',
    type: 'product',
    status: 'live',
    statusDetail: 'Static PWA · GitHub Pages',
    statusNote:
      'Live static app; progress and imports stay in each browser. The register shows real captures; the live app opens externally. No account, no server, no official exam claims.',
    featured: true,
    featuredRank: 2,
    stack: ['Vanilla JS', 'PWA / Service Worker', 'localStorage', 'SheetJS', 'Mammoth', 'Static HTML/CSS'],
    demoUrl: 'https://wat-sons.github.io/quiz/',
    demoKind: 'external',
    githubUrl: 'https://github.com/Wat-sons/Wat-sons.github.io/tree/main/quiz',
    sourcePath: 'quiz/',
    githubRepo: 'Wat-sons/Wat-sons.github.io',
    githubSignals: 'parent',
    cover: { kind: 'real-capture' },
    previewType: 'real-capture',
    previewMode: 'capture',
    previewKind: 'real-capture',
    previewNote:
      'Real captures of the live Study Archive (bank index, practice after answering, exam mode, wrong-book view), captured 20 Dec 2026. Questions shown are real bank content; the app itself opens externally.',
    lastUpdated: '2026-12-17',
    lastCodeUpdate: '2026-12-17',
    snapshotAt: '2026-12-17T04:00:12Z',
    updated: '20 Dec 2026',
    updatedISO: '2026-12-20',
    updatedSource: REGISTER_SOURCE,
    verified: 'verified',
    verifiedAt: '2026-12-20',
    verificationNotes:
      'Verified: live hub and both banks, 2 banks / 446 questions, practice, submit-to-score self-test, wrong-answer notebook, live XLSX import, offline reload and 9 smoke tests. Gaps: no exam timer; the hub first-load requests /sw.js and logs a 404; the xisi count label does not update after import; the Word pipe format imports columns wrongly; xisi has no explanations.',
    fields: ['study', 'exams', 'pwa', 'local-first', 'import'],
    facts: [
      { label: { en: 'Question banks', zh: '题库' }, value: '2', source: 'repo', asOf: '2026-12-17' },
      { label: { en: 'Questions', zh: '题目' }, value: '446', source: 'repo', asOf: '2026-12-17' },
      { label: { en: 'Offline', zh: '离线' }, value: 'PWA', source: 'audit', asOf: '2026-12-20' },
    ],
    artAlt:
      'Real capture of the Study Archive bank index: two question banks, Blockchain 100 questions and Xisi Thought 346 questions, with local study progress.',
    demoTitle: 'Study Archive captures',
    demoBlurb:
      'Real captures from the live Study Archive: the bank index, answered practice, exam mode and the wrong-book view. The live app has the full banks.',
    demoDataNote: 'Real captures · 20 Dec 2026 — the live app opens externally',
    previewLabel: 'Real capture · bank index · practice · exam · wrong book',
    paletteKeywords: [
      'study', 'archive', 'quiz', 'practice', 'exam', 'questions', 'wrong book', 'learning', 'pwa', 'offline',
      '刷题', '题库', '考试', '错题本', '学习', '自测', '导入', '离线',
    ],
    github: {
      repo: 'Wat-sons/Wat-sons.github.io',
      stars: 1,
      forks: 0,
      language: 'JavaScript',
      pushedAt: '2026-12-17T04:00:12Z',
    },
    githubNote: PARENT_GITHUB_NOTE,
    inPageStudy: false,
  },
  {
    id: 'xcpc-vp-tracker',
    number: 'P.03',
    code: 'TOOL—003',
    name: 'XCPC-VP-Tracker',
    nameZh: 'XCPC VP 打卡台',
    description: 'Practice, made visible.',
    useCase:
      'Track XCPC virtual-contest progress: one card per contest, problem tiles, Codeforces VP markers and a local progress record. A personal utility, not an online judge.',
    summary:
      'A personal visual dashboard for XCPC virtual contests, built on top of the XCPC-Solutions archive.',
    background: [
      'XCPC-VP-Tracker is a personal panel for XCPC virtual participation. It gathers contest and solution links that used to sit across folders in XCPC-Solutions, then adds a local progress layer: one card per contest, each problem as a tile, and a clear place to start the next virtual round.',
      'The displayed data is a 1 Oct 2026 snapshot: 160 cards, 1,344 tracked problem slots, 40 VP marks and 585 solved. The audit found one duplicate contest card and one example directory counted as a real contest, so those counts are marked provisional until the data is cleaned. Codeforces submissions with a VIRTUAL marker can tick a round; manual state lives in the browser.',
    ],
    problem: [
      'A solutions archive is not a training plan: scattered folders do not tell you which contests you have played, which problems are solved, or what to try next. The tracker turns that material into a filterable wall and adds a working progress model.',
      'The hard part was evidence. Codeforces does not return VP participants from contest standings, so the tracker reads participantType from each submission instead: VIRTUAL counts, PRACTICE does not. QOJ sync is a local script that is not wired into the page; progress stays in your browser unless you export it.',
    ],
    interaction: [
      'In the real tracker, click a contest card to expand it, click a problem tile to cycle 未做 → 已过 → 待复习, filter by contest family, year or status, and export or import local progress as JSON. Codeforces sync runs through scripts in the repository; the page is not connected to an online judge.',
      'The register now shows real captures of the live NEON ARENA page — the hero, player HUD and achievements, the 160-record contest archive, and an expanded contest card with its real solved matrix (#159, 9/9, CF auto-checked) — captured 20 Dec 2026. The data is still the 2026-10-01 snapshot and remains provisional; the live page opens from the live-project button.',
    ],
    category: 'learning',
    type: 'tool',
    status: 'live-snapshot',
    statusDetail: 'Snapshot page · GitHub Pages',
    statusNote:
      'The page is live, but its data is a 2026-10-01 snapshot and is pending cleanup. The register shows real captures of that snapshot page; it is not a live judge or CF sync.',
    featured: true,
    featuredRank: 3,
    stack: ['JavaScript', 'HTML/CSS', 'Python', 'Codeforces API', 'localStorage', 'GitHub Pages'],
    demoUrl: 'https://wat-sons.github.io/XCPC-VP-Tracker/',
    demoKind: 'external',
    githubUrl: 'https://github.com/Wat-sons/XCPC-VP-Tracker',
    sourcePath: '',
    githubRepo: 'Wat-sons/XCPC-VP-Tracker',
    githubSignals: 'repo',
    cover: { kind: 'real-capture' },
    previewType: 'real-capture',
    previewMode: 'capture',
    previewKind: 'real-capture',
    previewNote:
      'Real captures of the live NEON ARENA page (hero, player HUD, contest archive, expanded 9/9 solved matrix), captured 20 Dec 2026. Data remains the 2026-10-01 snapshot and provisional.',
    lastUpdated: '2026-10-01',
    lastCodeUpdate: '2026-10-01',
    snapshotAt: '2026-10-01T02:55:38Z',
    updated: '20 Dec 2026',
    updatedISO: '2026-12-20',
    updatedSource: REGISTER_SOURCE,
    verified: 'partial',
    verifiedAt: '2026-12-20',
    verificationNotes:
      'Partial: page and interactions work, but the audit found a duplicate contest card (160 cards → 159 distinct events), a fake example directory counted as a real contest, a manual-VP override that resets after reload, a reset that reseeds on reload, QOJ sync not wired into the page, and counters that mix official problem counts with personally attempted slots. Refresh the snapshot and fix these before promoting to the first two slots.',
    fields: ['algorithms', 'codeforces', 'practice', 'learning', 'local-first'],
    facts: [
      { label: { en: 'Contest cards', zh: '赛站卡片' }, value: '160 cards · provisional', source: 'snapshot', asOf: '2026-10-01T02:55:38Z', provisional: true },
      { label: { en: 'VP marked', zh: '已 VP' }, value: '40', source: 'snapshot', asOf: '2026-10-01T02:55:38Z' },
      { label: { en: 'Solved slots', zh: '已过题位' }, value: '585', source: 'snapshot', asOf: '2026-10-01T02:55:38Z' },
      { label: { en: 'Tracked slots', zh: '跟踪题位' }, value: '1,344 · provisional', source: 'snapshot', asOf: '2026-10-01T02:55:38Z', provisional: true },
    ],
    artAlt:
      'Real capture of the XCPC-VP-Tracker NEON ARENA dashboard: player HUD, 160 contests, 40 VP and 585 solved from the real snapshot.',
    demoTitle: 'In-page practice sample',
    demoBlurb:
      'A reduced problem set for the progress model: tick tiles, filter states, reset, and keep progress in this browser. Placeholder data — not the real tracker.',
    demoDataNote: 'In-page study · 10 placeholder problems — no judge connection',
    previewLabel: 'Real capture · NEON ARENA · HUD · contest archive · matrix',
    paletteKeywords: [
      'xcpc', 'vp', 'virtual participation', 'competitive programming', 'codeforces', 'icpc', 'ccpc', 'problems',
      'contest', 'practice', 'tracker', '算法竞赛', '虚拟赛', '刷题', '题目', '赛站', '练习', '训练', '打卡',
    ],
    github: {
      repo: 'Wat-sons/XCPC-VP-Tracker',
      stars: 0,
      forks: 0,
      language: 'JavaScript',
      pushedAt: '2026-10-01T02:55:38Z',
    },
    githubNote: PROJECT_GITHUB_NOTE,
    inPageStudy: false,
  },
  {
    id: 'food-price-radar',
    number: 'P.04',
    code: 'TOOL—004',
    name: 'Food Price Radar',
    nameZh: '团购雷达',
    description: 'Three brands. One self-set price floor.',
    useCase:
      'Watch McDonald’s, KFC and Tastin group-buy deals from SMZDM posts against personal price floors, then read a static snapshot report. It is not official menu pricing or a live feed.',
    summary:
      'A personal group-buy price radar for McDonald’s, KFC and Tastin — SMZDM deal posts, a SQLite price store and a static GitHub Pages report, refreshed by GitHub Actions.',
    background: [
      'Food Price Radar is a personal data tool for one specific question: are any McDonald’s, KFC or Tastin group-buy deals below the price I am willing to pay? It searches a keyword matrix through the SMZDM deal API, identifies brands from titles, and applies personal floors, focus-item ceilings, discount thresholds and a same-item low check.',
      'The project runs as a GitHub Actions workflow: it scans, stores prices in SQLite, renders a self-contained HTML report and publishes it to GitHub Pages. At the 20 Dec 2026 21:16 CST snapshot the report showed 5 alerts in the last 24 hours, 866 comparable deals in the library and 335 / 275 / 256 items for McDonald’s / Tastin / KFC. It is a static snapshot, not a real-time dashboard.',
    ],
    problem: [
      'The official apps are not open to personal scraping: Meituan and Douyin gates, login walls and anti-bot checks block direct menu collection. The project therefore uses SMZDM’s public deal feed, which aggregates group-buy tips across Meituan, Douyin, Taobao and JD. Prices are the tipster’s price at post time and may expire or vary by city and account.',
      'That choice sets honest limits: no official menu feed, no city or store dimension, no normalised cross-brand comparison and no price trend chart. The workflow runs less often than the README’s “hourly” line suggests (30 scheduled runs in 12.5 days, average gap 9.8 h). History lives in an Actions cache; if it is evicted, the same-item low resets. The actual UI is a read-only static report; threshold editing runs locally.',
    ],
    interaction: [
      'In the real tool, the online page is a static snapshot report: top hits, focus items, recent alerts and recent deals; each card links to the original SMZDM post. Locally, python serve.py exposes a settings page for thresholds and can commit the config back to GitHub. Notifications (webhook, mail, Windows toast) exist in code but were not triggered in the audit and the online report does not claim delivery.',
      'The register now shows real captures of the live report — the hero, today’s deals, the three-brand zone, the group-buy archive and the price-rules section — captured 20 Dec 2026. The report is a static snapshot with no trend chart, store filter or cross-brand price comparison; the live report opens from the live-project button.',
    ],
    category: 'monitoring',
    type: 'tool',
    status: 'live-snapshot',
    statusDetail: 'Static snapshot report · GitHub Pages',
    statusNote:
      'The live page is a static report snapshot, not a real-time watchdog. The register shows real captures of that snapshot report.',
    featured: true,
    featuredRank: 4,
    stack: ['Python 3.12', 'SQLite', 'GitHub Actions', 'gh-pages', 'SMZDM search feed'],
    demoUrl: 'https://wat-sons.github.io/deal-radar/',
    demoKind: 'external',
    githubUrl: 'https://github.com/Wat-sons/deal-radar',
    sourcePath: '',
    githubRepo: 'Wat-sons/deal-radar',
    githubSignals: 'repo',
    cover: { kind: 'real-capture' },
    previewType: 'real-capture',
    previewMode: 'capture',
    previewKind: 'real-capture',
    previewNote:
      'Real captures of the live Deal Radar static report (hero, deals, brands, archive, rules), captured 20 Dec 2026. The report has no trend chart, store filter or cross-brand price comparison.',
    lastUpdated: '2026-12-20',
    lastCodeUpdate: '2026-12-07',
    snapshotAt: '2026-12-20T13:16:00Z',
    updated: '20 Dec 2026',
    updatedISO: '2026-12-20',
    updatedSource: REGISTER_SOURCE,
    verified: 'verified',
    verifiedAt: '2026-12-20',
    verificationNotes:
      'Verified: live static report, real SMZDM group-buy data, three brands, 5 alerts in 24h / 866 comparable deals in library at the 20 Dec 21:16 CST snapshot, actual GitHub Actions runs. Gaps: not official menus; no city/store, trend chart or normalised cross-brand compare; 30 scheduled runs average a 9.8 h gap rather than hourly; no tests; README threshold defaults and “hourly” copy need correction; notification delivery was not tested; history depends on Actions cache.',
    fields: ['food', 'prices', 'monitoring', 'automation', 'smzdm'],
    facts: [
      { label: { en: '24h alerts', zh: '24 小时提醒' }, value: '5', source: 'report', asOf: '2026-12-20T13:16Z' },
      { label: { en: 'Comparable deals in library', zh: '在库可比较' }, value: '866', source: 'report', asOf: '2026-12-20T13:16Z' },
      { label: { en: 'Brand mix (M / T / K)', zh: '品牌数（麦 / 塔 / 肯）' }, value: '335 / 275 / 256', source: 'report', asOf: '2026-12-20T13:16Z' },
    ],
    artAlt:
      'Real capture of the Deal Radar report: today’s best group-buy deal, the three-brand navigation and real SMZDM-sourced prices.',
    demoTitle: 'Deal Radar captures',
    demoBlurb:
      'Real captures from the live static report: today’s deals, the brand zone, the group-buy archive and the price rules. The live report opens externally.',
    demoDataNote: 'Real captures · 20 Dec 2026 — a static snapshot report, not a live feed',
    previewLabel: 'Real capture · hero · deals · brands · archive · rules',
    paletteKeywords: [
      'food', 'deal', 'radar', 'mcdonalds', 'mcdonald', 'kfc', 'tastin', 'tastien', 'price', 'monitor', 'group buy',
      '团购', '快餐', '麦当劳', '肯德基', '塔斯汀', '白菜价', '价格', '优惠', '监测',
    ],
    github: {
      repo: 'Wat-sons/deal-radar',
      stars: 0,
      forks: 0,
      language: 'Python',
      pushedAt: '2026-12-20T00:54:33Z',
    },
    githubNote: PROJECT_GITHUB_NOTE,
    inPageStudy: false,
  },
  {
    id: 'attention-atlas',
    number: 'L.01',
    code: 'LAB—001',
    name: 'Attention Atlas',
    nameZh: 'Attention Atlas',
    description: 'A map of where a sentence looks.',
    useCase:
      'An exploratory reading desk for attention weights: pick a source token, change the head and watch where the illustrative weight travels.',
    summary:
      'An interpretive reading desk for attention weights: pick a token, change the head, and watch where the weight travels.',
    background: [
      'Attention Atlas is an independent study in making attention weights legible without turning them into decoration. It treats a tiny attention matrix as an editorial object: a fixed set of tokens, a chosen head, and a row of weights that can be read in either direction.',
      'The figures are illustrative weights computed from small deterministic rules for each sample sentence. They are not the output of a trained language model, and the study makes no claim about how any real model behaves.',
    ],
    problem: [
      'A heatmap shows that weights exist, but not how to read them. This study asks what one selected token is looking at, how that changes when the head changes, and what a causal mask removes before the row is re-normalised.',
      'The answer is intentionally small: three sample sentences, three illustrative heads and six tokens. Every number recomputes from the same local matrix, so the picture and the readout cannot disagree.',
    ],
    interaction: [
      'In the full study, choose a sentence and a head, select a source token, and toggle the causal mask. The outgoing bars and top target re-normalise from the same illustrative matrix; link wires follow the selected source.',
      'The plate on the home page is an operable miniature of the same model: pick a token or head there first, then open the full study for sentences and masking.',
    ],
    category: 'lab',
    type: 'experiment',
    status: 'lab',
    statusDetail: 'Self-initiated study',
    statusNote: 'Runs entirely in this page. Illustrative weights; not a trained model output.',
    featured: false,
    featuredRank: null,
    stack: ['React', 'TypeScript', 'SVG', 'CSS Grid', 'deterministic sample data'],
    demoUrl: '/demo/attention-atlas',
    demoKind: 'in-page',
    githubUrl: 'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/AttentionDemo.tsx',
    sourcePath: 'src/routes/demos/AttentionDemo.tsx',
    githubRepo: 'Wat-sons/wat-sons-lab',
    githubSignals: 'none',
    cover: { kind: 'generated-plate', art: 'attention-matrix' },
    previewType: 'attention-matrix',
    previewMode: 'illustrative',
    previewKind: 'lab-interactive',
    previewNote: 'Illustrative weights — not a trained model output.',
    lastUpdated: '2026-12-19',
    updated: '20 Dec 2026',
    updatedISO: '2026-12-20',
    updatedSource: REGISTER_SOURCE,
    verified: 'verified',
    verifiedAt: '2026-12-20',
    verificationNotes:
      'Verified in the V2 audit: source, online study, keyboard operation and illustrative-data labelling. Not a trained model; all weights are rule-based samples.',
    fields: ['ai', 'attention', 'visualization', 'research'],
    facts: [
      { label: { en: 'Sample sentences', zh: '示例句子' }, value: '3', source: 'repo' },
      { label: { en: 'Heads', zh: '注意力头' }, value: '3', source: 'repo' },
    ],
    artAlt:
      'Two columns of token nodes joined by weighted curves, with an attention matrix strip and outgoing weight bars. Illustrative data.',
    demoTitle: 'Attention reader',
    demoBlurb:
      'An interpretive matrix for six-token sentences. Pick a source token, switch heads, and mask the future. All weights are illustrative.',
    demoDataNote: 'Illustrative weights — not a trained model output',
    previewLabel: 'Token routing · attention matrix · illustrative weights',
    paletteKeywords: [
      'ai', 'research', 'attention', 'transformer', 'tokens', 'matrix', 'language model', 'interpretability',
      '注意力', '词元', '矩阵', '语言模型', '可解释性', '实验',
    ],
    githubNote: LAB_GITHUB_NOTE,
  },
  {
    id: 'ledgerline',
    number: 'L.02',
    code: 'LAB—002',
    name: 'Ledgerline',
    nameZh: 'Ledgerline',
    description: 'Small money, made legible.',
    useCase:
      'Explore a weekly ledger: add or remove entries, adjust categories by a fixed step and watch the total, budget and category bars recompute.',
    summary:
      'A weekly ledger that turns a handful of receipts into one honest picture of where the money went.',
    background: [
      'Ledgerline is a quiet bookkeeping study for people who do not want a finance dashboard. It keeps the week small: a short list of entries, a running total, and a few bars that make the shape of spending obvious at a glance.',
      'The sample week, its budget and its entries are demo data kept in your browser’s localStorage. Add, remove or adjust a category and every figure recalculates; reset returns to the original sample.',
    ],
    problem: [
      'Most budgeting tools ask you to maintain a system. Ledgerline asks a smaller question: what did this week look like? A short ledger and category bars are enough to see where the money went without connecting a bank or asking for an account.',
      'The study also explores the quiet states: an empty week, a week over its demo budget, and a category adjusted by hand. Each state explains itself in text rather than relying on colour alone.',
    ],
    interaction: [
      'In the full study, add an entry with a description and amount, remove one, or adjust any category total by a small fixed step. The total, budget line and category shares recompute together; reset restores the sample week.',
      'The plate on the home page offers the same core gesture in miniature: nudge a category up or down and watch the total and budget bar answer immediately.',
    ],
    category: 'lab',
    type: 'experiment',
    status: 'lab',
    statusDetail: 'Self-initiated study',
    statusNote: 'Runs entirely in this page. Sample week — no bank connection.',
    featured: false,
    featuredRank: null,
    stack: ['React', 'TypeScript', 'localStorage', 'SVG', 'CSS custom properties'],
    demoUrl: '/demo/ledgerline',
    demoKind: 'in-page',
    githubUrl: 'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/LedgerDemo.tsx',
    sourcePath: 'src/routes/demos/LedgerDemo.tsx',
    githubRepo: 'Wat-sons/wat-sons-lab',
    githubSignals: 'none',
    cover: { kind: 'generated-plate', art: 'ledger-bars' },
    previewType: 'ledger-bars',
    previewMode: 'illustrative',
    previewKind: 'lab-interactive',
    previewNote: 'Sample week · demo data · CNY — not connected to a bank.',
    lastUpdated: '2026-12-19',
    updated: '20 Dec 2026',
    updatedISO: '2026-12-20',
    updatedSource: REGISTER_SOURCE,
    verified: 'verified',
    verifiedAt: '2026-12-20',
    verificationNotes:
      'Verified in the V2 audit: source, online study, add/remove/step interactions, budget states and reduced-motion behaviour. Demo week only; no bank or account connection.',
    fields: ['money', 'ledger', 'local-first', 'visualization'],
    facts: [
      { label: { en: 'Sample entries', zh: '示例条目' }, value: '6', source: 'repo' },
      { label: { en: 'Budget', zh: '演示预算' }, value: '¥1,500', source: 'repo' },
    ],
    artAlt:
      'A receipt-like ledger with category bars for Studio, Food, Transit, Materials and Culture, a total and a demo budget marker. Demo data.',
    demoTitle: 'Weekly ledger',
    demoBlurb:
      'A six-entry sample week in CNY. Add an expense, remove an entry or adjust a category, and watch the bars and budget line recompute.',
    demoDataNote: 'Sample week · local demo · CNY — not connected to a bank',
    previewLabel: 'Category bars · ledger total · demo budget',
    paletteKeywords: [
      'ledger', 'money', 'finance', 'budget', 'expenses', 'receipts', 'spending',
      '账本', '记账', '小钱', '预算', '开销', '消费', '支出', '实验',
    ],
    githubNote: LAB_GITHUB_NOTE,
  },
  {
    id: 'typefield',
    number: 'L.03',
    code: 'LAB—003',
    name: 'Typefield',
    nameZh: 'Typefield',
    description: 'A type specimen that misbehaves on purpose.',
    useCase:
      'A small type stage: change size, weight and tracking, switch Still / Echo / Tilt compositions, and reset or copy a specimen recipe.',
    summary:
      'A small stage for testing scale, weight, tracking and a little carefully rationed disorder.',
    background: [
      'Typefield is a typographic study: one line of text, three measurable variables, and a composition control that refuses to sit still. It is part specimen sheet, part playground, and entirely rules-based — no generative model, no hidden layer.',
      'Archivo Variable does the heavy lifting on the Latin side; the Chinese sample falls back to the system’s CJK serif and sans faces. The stage is deliberately a small, bounded instrument rather than a full editor.',
    ],
    problem: [
      'Type specimens are usually static posters. Typefield asks what happens when the specimen is a control surface: how far can size, weight and tracking move before a line stops being readable, and what does a deliberate tilt or echo add to the reading?',
      'The answer is not more controls. Three sliders, three compositions and a reset are enough to make the relationship between a line and its frame visible; copying the settings turns the play into a record.',
    ],
    interaction: [
      'In the full study, type a new word, move the Font Size, Font Weight and Letter Spacing sliders, and switch between Still / Echo / Tilt compositions. Shuffle changes the composition and its seed; Copy settings writes the current specimen recipe to the clipboard; Reset returns to the opening sample.',
      'The plate on the home page carries the same three dials and compositions in miniature, so the effect of a setting can be read before opening the full stage.',
    ],
    category: 'lab',
    type: 'experiment',
    status: 'lab',
    statusDetail: 'Self-initiated study',
    statusNote: 'Runs entirely in this page. Rule-based type; no uploads or model calls.',
    featured: false,
    featuredRank: null,
    stack: ['React', 'TypeScript', 'variable fonts', 'CSS custom properties', 'no uploads'],
    demoUrl: '/demo/typefield',
    demoKind: 'in-page',
    githubUrl: 'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/TypefieldDemo.tsx',
    sourcePath: 'src/routes/demos/TypefieldDemo.tsx',
    githubRepo: 'Wat-sons/wat-sons-lab',
    githubSignals: 'none',
    cover: { kind: 'generated-plate', art: 'type-specimen' },
    previewType: 'type-specimen',
    previewMode: 'illustrative',
    previewKind: 'lab-interactive',
    previewNote: 'Rule-based demo — fonts, type and no uploads.',
    lastUpdated: '2026-12-19',
    updated: '20 Dec 2026',
    updatedISO: '2026-12-20',
    updatedSource: REGISTER_SOURCE,
    verified: 'verified',
    verifiedAt: '2026-12-20',
    verificationNotes:
      'Verified in the V2 audit: source, online study, sliders/compositions, shuffle, copy settings and reset. Rule-based layout only; no uploads or model.',
    fields: ['typography', 'generative', 'interface', 'experiment'],
    facts: [
      { label: { en: 'Compositions', zh: '构图模式' }, value: '3', source: 'repo' },
      { label: { en: 'Controls', zh: '滑块' }, value: '3', source: 'repo' },
    ],
    artAlt:
      'A signal-orange type stage with large letterforms, repeated glyph columns and registration marks that shift along the baseline. Rule-based demo.',
    demoTitle: 'Type stage',
    demoBlurb:
      'One line of type, a stage and four controls. Shape the specimen, switch composition and reset. No model, no uploads.',
    demoDataNote: 'Local demo — rules, type & no uploads',
    previewLabel: 'Glyph columns · variable type · composition study',
    paletteKeywords: [
      'type', 'typography', 'font', 'specimen', 'variable font', 'layout', 'experiment',
      '字体', '排印', '排版', '字号', '字重', '字距', '样本', '可变字体', '构图', '实验',
    ],
    githubNote: LAB_GITHUB_NOTE,
  },
  {
    id: 'data-driven-homepage',
    number: 'A.01',
    code: 'ARCH—001',
    name: 'Data-Driven Homepage',
    nameZh: '数据驱动个人主页',
    description: 'The previous home, kept as a reference.',
    useCase:
      'A legacy personal homepage: projects, Codeforces rating history, awards and a timeline generated from JSON with zero runtime dependencies. Kept for provenance, not as the current home.',
    summary:
      'The first data-driven personal homepage — projects, Codeforces ratings, awards and a timeline built from structured data with zero runtime dependencies.',
    background: [
      'The data-driven homepage at wat-sons.github.io is the previous/parallel personal site. It renders projects, a Codeforces rating history, competition awards and a timeline from structured JSON through a small Node build; the published page has no runtime framework or CDN dependencies.',
      'It introduced the command palette, single-HTML offline export and a publication-time privacy check. The current register (wat-sons-lab) is a separate repository at /wat-sons-lab/; the old site stays online at the root for continuity.',
    ],
    problem: [
      'A static site does not have to be a pile of hand-edited HTML. The homepage asks how far a small data model plus a deterministic build can go: profiles, awards, ratings, a timeline, search and accessible static pages, with a check that stops private material before publication.',
      'The trade-off is maintenance: project data is now split between the old homepage and the current register. This archive entry keeps the old work discoverable while making clear which site is the current one.',
    ],
    interaction: [
      'In the old home, you can read projects, open a Codeforces rating chart, query awards by year, jump through the timeline and use a command palette; the single-file export offers an offline copy. The audit verified structure, data and deployment, while the full browser interaction was not rerun here.',
      'This index entry links to the live root and its repository. It is a static archive — no interactive plate is claimed, and it is not part of Selected Works.',
    ],
    category: 'archive',
    type: 'archive',
    status: 'archive',
    statusDetail: 'Preserved previous home · live at root',
    statusNote:
      'A legacy entry. The current register is WAT—SONS / LAB at /wat-sons-lab/.',
    featured: false,
    featuredRank: null,
    stack: ['Node.js', 'Static HTML/CSS', 'Vanilla JS', 'Codeforces API'],
    demoUrl: 'https://wat-sons.github.io/',
    demoKind: 'external',
    githubUrl: 'https://github.com/Wat-sons/Wat-sons.github.io',
    sourcePath: '',
    githubRepo: 'Wat-sons/Wat-sons.github.io',
    githubSignals: 'repo',
    cover: { kind: 'generated-plate', art: 'homepage-archive' },
    previewType: 'homepage-archive',
    previewMode: 'sample',
    previewKind: 'archive',
    previewNote: 'Archive card — static facts from the old homepage check; no live plate.',
    lastUpdated: '2026-12-17',
    lastCodeUpdate: '2026-12-17',
    snapshotAt: '2026-12-17T04:00:12Z',
    updated: '20 Dec 2026',
    updatedISO: '2026-12-20',
    updatedSource: REGISTER_SOURCE,
    verified: 'partial',
    verifiedAt: '2026-12-20',
    verificationNotes:
      'Partial: structure, data, build check and deployment verified; the full browser interaction suite was not rerun in this audit. It is a previous home, not the current register.',
    fields: ['archive', 'static-site', 'portfolio', 'legacy'],
    facts: [
      { label: { en: 'Projects shown', zh: '展示项目' }, value: '3', source: 'repo', asOf: '2026-12-20' },
      { label: { en: 'Awards indexed', zh: '收录奖项' }, value: '23', source: 'repo', asOf: '2026-12-20' },
      { label: { en: 'Runtime deps', zh: '运行时依赖' }, value: '0', source: 'repo', asOf: '2026-12-20' },
    ],
    artAlt:
      'A muted archive card for the previous personal homepage: three projects, twenty-three awards and zero runtime dependencies.',
    demoTitle: 'Previous home',
    demoBlurb:
      'The old personal homepage at the root of wat-sons.github.io — projects, ratings, awards and a timeline.',
    demoDataNote: 'Legacy static archive — not the current register',
    previewLabel: 'Previous home · archive card · static facts',
    paletteKeywords: [
      'homepage', 'old home', 'legacy', 'archive', 'portfolio', 'data-driven', 'zero dependency', '个人主页', '旧站', '归档', '档案',
    ],
    github: {
      repo: 'Wat-sons/Wat-sons.github.io',
      stars: 1,
      forks: 0,
      language: 'JavaScript',
      pushedAt: '2026-12-17T04:00:12Z',
    },
    githubNote: ARCHIVE_GITHUB_NOTE,
    inPageStudy: false,
  },
];

export const PROJECTS: readonly Project[] = SEEDS.map((seed) => ({
  ...seed,
  slug: seed.id,
  title: seed.name,
  categoryId: seed.category,
}));

export const PROJECT_BY_SLUG: Record<ProjectSlug, Project> = Object.fromEntries(
  PROJECTS.map((project) => [project.id, project]),
) as Record<ProjectSlug, Project>;

/** The shorter old spelling still resolves to the canonical 8-letter Flightly id. */
export const LEGACY_PROJECT_SLUGS: Record<string, ProjectSlug> = {
  flighty: 'flightly',
};

export function resolveProjectSlug(slug: string | null | undefined): ProjectSlug | undefined {
  if (!slug) return undefined;
  if (slug in PROJECT_BY_SLUG) return slug as ProjectSlug;
  return LEGACY_PROJECT_SLUGS[slug];
}

export function getProject(slug: string | null | undefined): Project | undefined {
  const resolved = resolveProjectSlug(slug);
  return resolved ? PROJECT_BY_SLUG[resolved] : undefined;
}

export function isProjectType(value: unknown): value is ProjectType {
  return value === 'product' || value === 'tool' || value === 'experiment' || value === 'archive';
}

export function getFeaturedProjects(): readonly Project[] {
  return [...PROJECTS]
    .filter((project) => project.featured)
    .sort((a, b) => (a.featuredRank ?? 99) - (b.featuredRank ?? 99));
}

export function getExperiments(): readonly Project[] {
  return PROJECTS.filter((project) => project.type === 'experiment');
}

export function getCategoryCount(
  categoryId: ProjectCategoryId | 'all',
  type: ProjectType | 'all' = 'all',
): number {
  return PROJECTS.filter(
    (project) =>
      (type === 'all' || project.type === type) &&
      (categoryId === 'all' || project.category === categoryId),
  ).length;
}

export function getTypeCount(type: ProjectType): number {
  return PROJECTS.filter((project) => project.type === type).length;
}
