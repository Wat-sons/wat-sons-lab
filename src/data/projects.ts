import type { ProjectCategoryId } from './categories';

export type ProjectKind = 'project' | 'lab';

export type ProjectSlug = 'flightly' | 'xcpc-vp-tracker' | 'attention-atlas' | 'ledgerline' | 'typefield';

/** Confirmed public metadata for a real GitHub repository (register snapshot, 19 Dec 2026). */
export interface GitHubSnapshot {
  repo: string;
  stars: number;
  forks: number;
  language: string | null;
  pushedAt: string;
}

export interface Project {
  slug: ProjectSlug;
  kind: ProjectKind;
  number: string;
  code: string;
  title: string;
  categoryId: ProjectCategoryId;
  tagline: string;
  summary: string;
  background: [string, string];
  problem: [string, string];
  /** First paragraph: the real product / full study. Second: the compact in-page study. */
  interaction: [string, string];
  stack: string[];
  status: string;
  statusDetail: string;
  /** The register check date — not a claim about the project's last code change. Live repo dates come from GitHub. */
  updated: string;
  updatedISO: string;
  updatedSource: string;
  artAlt: string;
  demoTitle: string;
  demoBlurb: string;
  demoDataNote: string;
  paletteKeywords: string[];
  /** Public deployed product, only for real Projects. Labs have no external demo. */
  demoUrl?: string;
  /** Real repository for Projects; source file in this register for Labs. */
  repoUrl: string;
  /** Present only when a real public repository exists. */
  github?: GitHubSnapshot;
  previewLabel: string;
  githubNote: string;
}

const REGISTER_SOURCE = 'WAT—SONS / LAB project register · verified 19 Dec 2026';

const PROJECT_GITHUB_NOTE =
  'Stars, forks, language and last push come from the public GitHub REST API when reachable, cached locally for six hours. If the request fails, the verified register snapshot is shown. No token is sent from this page.';

const LAB_GITHUB_NOTE =
  'No standalone repository is claimed for this study — it lives inside this register. The source link opens the demo component in this site’s public repository.';

export const PROJECTS: readonly Project[] = [
  {
    slug: 'flightly',
    kind: 'project',
    number: '01',
    code: 'PROJ—001',
    title: 'Flightly',
    categoryId: 'tools',
    tagline: 'A personal flight price atlas.',
    summary:
      'A one-person flight-price observation atlas: monitored routes, airport nodes and stored fares on one map.',
    background: [
      'Flightly — AERIAL — is a personal flight-price observation atlas. It began with a narrow question: can a tracker feel like a map you read rather than a dashboard you manage? Routes, airport nodes, observed fares and price history sit in one frame, built around a local SVG world map and one selected route.',
      'A scheduled collector writes fare observations to JSON and JSONL files in the repository; the front end reads only what has been stored. There is no server, database or login. It is an instrument for one person, not a booking engine.',
    ],
    problem: [
      'Fare history usually arrives as a wall of search results: the price is there, but the shape of the decision is not. Flightly keeps the monitored set small and makes recorded fares legible together — latest observation, target price, lowest recorded fare and the collection log.',
      'When there is no observation yet, it shows an empty state instead of inventing a curve. Map, analytics and route studio all read the same stored records, so a quiet empty state is part of the product rather than an error.',
    ],
    interaction: [
      'In the real Flightly app, click a route or fare label to open its route file; map highlight, charts and the all-routes comparison move together. Target prices are edited in a local draft and exported as routes.json for the next scheduled collection. Settings switch English / 中文 and show data health. The browser never holds a GitHub token.',
      'The in-page study on this register is a smaller, self-contained fare field: pick a simulated route through its airport nodes, then click a day on the curve to read that day’s simulated fare. Those numbers are generated for this study and are not Flightly’s recorded observations.',
    ],
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Recharts', 'SVG', 'Python', 'GitHub Actions'],
    status: 'Live',
    statusDetail: 'Public build · GitHub Pages',
    updated: '19 Dec 2026',
    updatedISO: '2026-12-19',
    updatedSource: REGISTER_SOURCE,
    artAlt:
      'A paper-coloured fare plate with airport nodes, a dashed route and a price curve dipping to a marked low. Interpretive in-page study, not live fares.',
    demoTitle: 'In-page fare field',
    demoBlurb:
      'A compact simulated fare board. Switch routes at the airport nodes, click a day to read a generated fare, and compare the curve. The real project uses stored observations.',
    demoDataNote: 'In-page simulation · demo data — not Flightly’s recorded fares',
    paletteKeywords: [
      'flightly',
      'flighty',
      'flighty',
      'aerial',
      'flight',
      'flights',
      'travel',
      'fares',
      'prices',
      'airports',
      'routes',
      'observation',
      'monitor',
      '航班',
      '机票',
      '票价',
      '航空',
      '旅行',
      '观测',
      '航线',
    ],
    demoUrl: 'https://wat-sons.github.io/flightly/',
    repoUrl: 'https://github.com/Wat-sons/flightly',
    github: {
      repo: 'Wat-sons/flightly',
      stars: 0,
      forks: 0,
      language: 'TypeScript',
      pushedAt: '2026-12-19T13:46:22Z',
    },
    previewLabel: 'Fare field · airport nodes · simulated curve',
    githubNote: PROJECT_GITHUB_NOTE,
  },
  {
    slug: 'xcpc-vp-tracker',
    kind: 'project',
    number: '02',
    code: 'PROJ—002',
    title: 'XCPC-VP-Tracker',
    categoryId: 'competitive-programming',
    tagline: 'Practice, made visible.',
    summary:
      'A personal visual dashboard for XCPC virtual contests, built on top of the XCPC-Solutions archive.',
    background: [
      'XCPC-VP-Tracker is a personal panel for XCPC virtual participation. It gathers the contest and solution links that used to sit across folders in XCPC-Solutions, then adds a local progress layer: one card per contest, each problem as a tile, and a clear place to start the next virtual round.',
      'At the register check on 19 Dec 2026 the tracker covered 160 contests and 1,344 problems, including CF rounds absent from the original link list. Codeforces submissions carrying a VIRTUAL marker can tick a round automatically; manual marks always take priority.',
    ],
    problem: [
      'A solutions archive is not a training plan: scattered folders do not tell you which contests you have played, which problems are solved, or what to try next. The tracker turns that material into a filterable wall and adds a working progress model.',
      'The hard part was evidence. Codeforces does not return VP participants from contest standings, so the tracker reads participantType from each submission instead: VIRTUAL counts, PRACTICE does not. QOJ sync is optional and runs locally with your own credentials; progress stays in your browser unless you export it.',
    ],
    interaction: [
      'In the real tracker, click a contest card to expand it, click a problem tile to cycle 未做 → 已过 → 待复习, filter by contest family, year or status, and export or import local progress as JSON. Codeforces sync runs through scripts in the repository; the page is not connected to an online judge.',
      'The in-page practice study on this register is a reduced ten-problem sample. Ticking rows, filtering, resetting and localStorage persistence are real; the titles are original placeholders, not the tracker’s 160-contest dataset.',
    ],
    stack: ['JavaScript', 'HTML/CSS', 'Python', 'Codeforces API', 'localStorage', 'GitHub Pages'],
    status: 'Live',
    statusDetail: 'Public build · GitHub Pages',
    updated: '19 Dec 2026',
    updatedISO: '2026-12-19',
    updatedSource: REGISTER_SOURCE,
    artAlt:
      'A dark problem grid with lettered tiles, highlighted solved cells, a solved count and a rating trajectory. Interpretive in-page study with placeholder data.',
    demoTitle: 'In-page practice study',
    demoBlurb:
      'A ten-problem sample of the progress model: tick tiles, filter states, reset, and keep progress in this browser. Placeholder data — not the real tracker.',
    demoDataNote: 'In-page study · 10 placeholder problems — no judge connection',
    paletteKeywords: [
      'xcpc',
      'vp',
      'virtual participation',
      'competitive programming',
      'codeforces',
      'icpc',
      'ccpc',
      'problems',
      'contest',
      'practice',
      'tracker',
      '算法竞赛',
      '虚拟赛',
      '刷题',
      '题目',
      '赛站',
      '练习',
      '训练',
      '打卡',
    ],
    demoUrl: 'https://wat-sons.github.io/XCPC-VP-Tracker/',
    repoUrl: 'https://github.com/Wat-sons/XCPC-VP-Tracker',
    github: {
      repo: 'Wat-sons/XCPC-VP-Tracker',
      stars: 0,
      forks: 0,
      language: 'JavaScript',
      pushedAt: '2026-10-01T02:55:38Z',
    },
    previewLabel: 'Problem matrix · progress count · placeholder set',
    githubNote: PROJECT_GITHUB_NOTE,
  },
  {
    slug: 'attention-atlas',
    kind: 'lab',
    number: '03',
    code: 'LAB—003',
    title: 'Attention Atlas',
    categoryId: 'ai-research',
    tagline: 'A map of where a sentence looks.',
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
    stack: ['React', 'TypeScript', 'SVG', 'CSS Grid', 'deterministic sample data'],
    status: 'Lab experiment',
    statusDetail: 'Self-initiated study',
    updated: '19 Dec 2026',
    updatedISO: '2026-12-19',
    updatedSource: REGISTER_SOURCE,
    artAlt:
      'Two columns of token nodes joined by weighted curves, with an attention matrix strip and outgoing weight bars. Illustrative data.',
    demoTitle: 'Attention reader',
    demoBlurb:
      'An interpretive matrix for six-token sentences. Pick a source token, switch heads, and mask the future. All weights are illustrative.',
    demoDataNote: 'Illustrative weights — not a trained model output',
    paletteKeywords: [
      'ai',
      'research',
      'attention',
      'transformer',
      'tokens',
      'matrix',
      'language model',
      'interpretability',
      '注意力',
      '词元',
      '矩阵',
      '语言模型',
      '可解释性',
      '实验',
    ],
    repoUrl: 'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/AttentionDemo.tsx',
    previewLabel: 'Token routing · attention matrix · illustrative weights',
    githubNote: LAB_GITHUB_NOTE,
  },
  {
    slug: 'ledgerline',
    kind: 'lab',
    number: '04',
    code: 'LAB—004',
    title: 'Ledgerline',
    categoryId: 'tools',
    tagline: 'Small money, made legible.',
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
    stack: ['React', 'TypeScript', 'localStorage', 'SVG', 'CSS custom properties'],
    status: 'Lab experiment',
    statusDetail: 'Self-initiated study',
    updated: '19 Dec 2026',
    updatedISO: '2026-12-19',
    updatedSource: REGISTER_SOURCE,
    artAlt:
      'A receipt-like ledger with category bars for Studio, Food, Transit, Materials and Culture, a total and a demo budget marker. Demo data.',
    demoTitle: 'Weekly ledger',
    demoBlurb:
      'A six-entry sample week in CNY. Add an expense, remove an entry or adjust a category, and watch the bars and budget line recompute.',
    demoDataNote: 'Sample week · local demo · CNY — not connected to a bank',
    paletteKeywords: [
      'ledger',
      'money',
      'finance',
      'budget',
      'expenses',
      'receipts',
      'spending',
      '账本',
      '记账',
      '小钱',
      '预算',
      '开销',
      '消费',
      '支出',
      '实验',
    ],
    repoUrl: 'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/LedgerDemo.tsx',
    previewLabel: 'Category bars · ledger total · demo budget',
    githubNote: LAB_GITHUB_NOTE,
  },
  {
    slug: 'typefield',
    kind: 'lab',
    number: '05',
    code: 'LAB—005',
    title: 'Typefield',
    categoryId: 'experiments',
    tagline: 'A type specimen that misbehaves on purpose.',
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
    stack: ['React', 'TypeScript', 'variable fonts', 'CSS custom properties', 'no uploads'],
    status: 'Lab experiment',
    statusDetail: 'Self-initiated study',
    updated: '19 Dec 2026',
    updatedISO: '2026-12-19',
    updatedSource: REGISTER_SOURCE,
    artAlt:
      'A signal-orange type stage with large letterforms, repeated glyph columns and registration marks that shift along the baseline. Rule-based demo.',
    demoTitle: 'Type stage',
    demoBlurb:
      'One line of type, a stage and four controls. Shape the specimen, switch composition and reset. No model, no uploads.',
    demoDataNote: 'Local demo — rules, type & no uploads',
    paletteKeywords: [
      'type',
      'typography',
      'font',
      'specimen',
      'variable font',
      'layout',
      'experiment',
      '字体',
      '排印',
      '排版',
      '字号',
      '字重',
      '字距',
      '样本',
      '可变字体',
      '构图',
      '实验',
    ],
    repoUrl: 'https://github.com/Wat-sons/wat-sons-lab/blob/main/src/routes/demos/TypefieldDemo.tsx',
    previewLabel: 'Glyph columns · variable type · composition study',
    githubNote: LAB_GITHUB_NOTE,
  },
] as const;

export const PROJECT_BY_SLUG: Record<ProjectSlug, Project> = Object.fromEntries(
  PROJECTS.map((project) => [project.slug, project]),
) as Record<ProjectSlug, Project>;

/** Old links used the shorter "flighty" spelling; keep them working and canonicalise to "flighty". */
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

export function isProjectKind(value: unknown): value is ProjectKind {
  return value === 'project' || value === 'lab';
}

export function getCategoryCount(categoryId: ProjectCategoryId | 'all', kind: ProjectKind | 'all' = 'all'): number {
  return PROJECTS.filter(
    (project) =>
      (kind === 'all' || project.kind === kind) &&
      (categoryId === 'all' || project.categoryId === categoryId),
  ).length;
}

export function getKindCount(kind: ProjectKind): number {
  return PROJECTS.filter((project) => project.kind === kind).length;
}
