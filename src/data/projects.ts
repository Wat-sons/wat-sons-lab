import type { ProjectCategoryId } from './categories';

export interface Project {
  slug: 'flighty' | 'xcpc-vp-tracker' | 'attention-atlas' | 'ledgerline' | 'typefield';
  number: string;
  code: string;
  title: string;
  categoryId: ProjectCategoryId;
  tagline: string;
  summary: string;
  intro: [string, string];
  interaction: [string, string];
  stack: string[];
  status: string;
  statusDetail: string;
  updated: string;
  updatedISO: string;
  updatedSource: string;
  artAlt: string;
  demoTitle: string;
  demoBlurb: string;
  demoDataNote: string;
  paletteKeywords: string[];
  githubLabel: string;
  githubQuery: string;
  githubUrl: string;
  previewLabel: string;
  githubNote: string;
}

const GITHUB_NOTE =
  'No canonical repository was supplied for this prototype, so this opens a real GitHub search for the stack. Swap githubUrl in src/data/projects.ts when a public repo exists.';

export const PROJECTS: readonly Project[] = [
  {
    slug: 'flighty',
    number: '01',
    code: 'LAB—001',
    title: 'Flighty',
    categoryId: 'tools',
    tagline: 'A calmer way to read a fare.',
    summary: 'A fare board that turns the noisy question of when to book into one readable curve.',
    intro: [
      'Flighty is a decision surface for a very specific moment: you have found a route, and now you need to know whether the price in front of you is reasonable, early, or late. Instead of another wall of results, it reduces the decision to a fare history, a small set of comparable routes, and a plain-language reading of the curve.',
      'This study explores how a travel tool can feel calm without hiding its reasoning. Dates, ranges and the best observed fare stay in the same frame; the price curve carries the hierarchy. Every figure in this build is deterministic demo data, labelled wherever it appears — nothing on this site is a live quote.',
    ],
    interaction: [
      'Hover the plate to let the route settle: airport nodes wake, the dashed path begins to travel, and the fare curve traces itself toward the dip. On touch, the preview plays in view and can be paused from the plate control. The resting frame is complete on its own.',
      'In the live demo, switch between three routes and three booking windows. Move across the chart — or focus it and use the arrow keys — to read any day. The curve, best-fare marker, range and signal all recompute from the same demo set.',
    ],
    stack: ['React', 'TypeScript', 'SVG', 'Vite', 'CSS custom properties'],
    status: 'Prototype',
    statusDetail: 'Interactive lab build',
    updated: '19 Dec 2026',
    updatedISO: '2026-12-19',
    updatedSource: 'WAT—SONS / LAB project register · local build record',
    artAlt:
      'A paper-coloured fare plate with SHA, PVG, PEK and HND airport nodes joined by a dashed route, and a price curve dipping to a marked low. Demo data.',
    demoTitle: 'Fare field',
    demoBlurb:
      'A small fare-reading instrument. Choose a route and a booking window, then move along the curve to inspect any day.',
    demoDataNote: 'Preview · Demo data — no live fares',
    paletteKeywords: ['flights', 'travel', 'fares', 'prices', 'airports', 'routes', 'booking', 'fare board'],
    githubLabel: 'GitHub search',
    githubQuery: 'flight fare tracker react',
    githubUrl: 'https://github.com/search?q=flight+fare+tracker+react&type=repositories',
    previewLabel: 'Fare curve · route nodes · demo data',
    githubNote: GITHUB_NOTE,
  },
  {
    slug: 'xcpc-vp-tracker',
    number: '02',
    code: 'LAB—002',
    title: 'XCPC-VP-Tracker',
    categoryId: 'competitive-programming',
    tagline: 'Practice, made visible.',
    summary:
      'A training ledger for virtual contests: see what you have solved, where time went, and what to try next.',
    intro: [
      'XCPC-VP-Tracker is a practice companion for competitive programming. A virtual participation round can dissolve into scattered tabs and half-remembered attempts; this study gathers it into one tidy register of problems, progress and momentum.',
      'The demo below is a local, ten-problem sample session with original placeholder titles. Marking a problem solved writes to your browser only and recomputes the session readout. It is not connected to an online judge, and the problem set is not a real contest.',
    ],
    interaction: [
      'Hover the plate and the solve matrix runs its scan: cells tick over in sequence while the trajectory draws. On touch, the preview plays in view and can be paused from the plate control. The numbers and progress remain legible at rest.',
      'In the live demo, check problems off, filter by state, and watch the solved count, points and progress bar move. Reset restores the sample session and clears its local record.',
    ],
    stack: ['React', 'TypeScript', 'CSS Grid', 'SVG', 'localStorage'],
    status: 'Prototype',
    statusDetail: 'Interactive lab build',
    updated: '19 Dec 2026',
    updatedISO: '2026-12-19',
    updatedSource: 'WAT—SONS / LAB project register · local build record',
    artAlt:
      'A dark problem grid with lettered cells, highlighted solved squares, a solved progress reading and a rating trajectory. Demo data.',
    demoTitle: 'Practice session',
    demoBlurb:
      'A local virtual-contest ledger. Tick problems as you solve them and the session readout keeps pace. Nothing leaves this browser.',
    demoDataNote: 'Demo set 01 · local only — not a real contest',
    paletteKeywords: [
      'xcpc',
      'vp',
      'competitive programming',
      'codeforces',
      'icpc',
      'problems',
      'contest',
      'practice',
      'tracker',
    ],
    githubLabel: 'GitHub search',
    githubQuery: 'XCPC VP tracker competitive programming',
    githubUrl:
      'https://github.com/search?q=XCPC+VP+tracker+competitive+programming&type=repositories',
    previewLabel: 'Problem matrix · progress cells · rating trail',
    githubNote: GITHUB_NOTE,
  },
  {
    slug: 'attention-atlas',
    number: '03',
    code: 'LAB—003',
    title: 'Attention Atlas',
    categoryId: 'ai-research',
    tagline: 'A map of where a sentence looks.',
    summary:
      'An interpretive reading desk for attention weights: pick a token, change the head, and watch where the weight travels.',
    intro: [
      'Attention Atlas is an experiment in making model internals legible without turning them into decoration. It treats an attention matrix as an editorial object: a finite set of tokens, a head, and a row of weights that can be read in either direction.',
      'The figures in this demo are illustrative weights computed from small deterministic rules for each sample sentence. They are not the output of a trained language model and make no claim about any real model’s behaviour.',
    ],
    interaction: [
      'Hover the plate to route the connections: weights pass along the edges and the active row brightens. On touch, the preview plays in view and can be paused from the plate control. No glow, no drifting particles — just edges, rows and numbers.',
      'In the live demo, choose a sentence and a head, select any source token, and toggle the causal mask to see how future tokens are excluded. The outgoing bars and top target re-normalise from the same illustrative matrix.',
    ],
    stack: ['React', 'TypeScript', 'SVG', 'CSS Grid', 'deterministic sample data'],
    status: 'Prototype',
    statusDetail: 'Interactive lab build',
    updated: '19 Dec 2026',
    updatedISO: '2026-12-19',
    updatedSource: 'WAT—SONS / LAB project register · local build record',
    artAlt:
      'Two columns of token nodes joined by weighted curves, with an attention matrix strip and outgoing weight bars. Illustrative data.',
    demoTitle: 'Attention reader',
    demoBlurb:
      'An interpretive matrix for six-token sentences. Pick a source token, switch heads, and mask the future. All weights are illustrative.',
    demoDataNote: 'Illustrative weights — not a live model',
    paletteKeywords: [
      'ai',
      'research',
      'attention',
      'transformer',
      'tokens',
      'matrix',
      'language model',
      'interpretability',
    ],
    githubLabel: 'GitHub search',
    githubQuery: 'transformer attention visualization',
    githubUrl: 'https://github.com/search?q=transformer+attention+visualization&type=repositories',
    previewLabel: 'Token routing · attention matrix · illustrative weights',
    githubNote: GITHUB_NOTE,
  },
  {
    slug: 'ledgerline',
    number: '04',
    code: 'LAB—004',
    title: 'Ledgerline',
    categoryId: 'tools',
    tagline: 'Small money, made legible.',
    summary:
      'A weekly ledger that turns a handful of receipts into one honest picture of where the money went.',
    intro: [
      'Ledgerline is a quiet bookkeeping surface for people who do not want a finance dashboard. It keeps the week small: a short list of entries, a running total, and a few bars that make the shape of spending obvious at a glance.',
      'The sample week, its budget and its entries are demo data kept in your browser’s localStorage. Add or remove an entry and every figure recalculates; reset returns to the original sample.',
    ],
    interaction: [
      'Hover the plate and the ledger column fills: category bars rise in sequence, the total marker steps in, and a receipt rule sweeps down. On touch, the preview plays in view and can be paused from the plate control. The ledger remains readable in its resting state.',
      'In the live demo, add an entry with a description and amount, remove one, or reset the week. Empty and over-budget states are handled explicitly; nothing is sent anywhere.',
    ],
    stack: ['React', 'TypeScript', 'localStorage', 'SVG', 'CSS custom properties'],
    status: 'Prototype',
    statusDetail: 'Interactive lab build',
    updated: '19 Dec 2026',
    updatedISO: '2026-12-19',
    updatedSource: 'WAT—SONS / LAB project register · local build record',
    artAlt:
      'A receipt-like ledger with category bars for Studio, Food, Transit, Materials and Culture, a total and a demo budget marker. Demo data.',
    demoTitle: 'Weekly ledger',
    demoBlurb:
      'A six-entry sample week in CNY. Add a small expense, remove an entry, and watch the category bars and budget line recompute.',
    demoDataNote: 'Sample week · local demo · CNY',
    paletteKeywords: ['ledger', 'money', 'finance', 'budget', 'expenses', 'receipts', 'spending'],
    githubLabel: 'GitHub search',
    githubQuery: 'personal ledger finance react',
    githubUrl: 'https://github.com/search?q=personal+ledger+finance+react&type=repositories',
    previewLabel: 'Category bars · ledger total · demo budget',
    githubNote: GITHUB_NOTE,
  },
  {
    slug: 'typefield',
    number: '05',
    code: 'LAB—005',
    title: 'Typefield',
    categoryId: 'experiments',
    tagline: 'A type specimen that misbehaves on purpose.',
    summary:
      'A small stage for testing scale, weight, tracking and a little carefully rationed disorder.',
    intro: [
      'Typefield is a typographic instrument: one line of text, three measurable variables, and a composition control that refuses to sit still. It is part playground, part specimen sheet, and entirely rules-based — no generative model, no hidden layer.',
      'Change the word, turn the size, weight and tracking controls, then shuffle the composition to see the same line behave differently. Nothing is uploaded; the stage renders live in your browser.',
    ],
    interaction: [
      'Hover the plate and the glyph columns start to slide against their baseline. On touch, the preview plays in view and can be paused from the plate control. The specimen frame is fully composed at rest.',
      'In the live demo, type a new word, adjust the sliders, and press Shuffle composition. Reset returns every control to the opening specimen. All behaviour is local and rule-based.',
    ],
    stack: ['React', 'TypeScript', 'variable fonts', 'CSS custom properties', 'no uploads'],
    status: 'Prototype',
    statusDetail: 'Interactive lab build',
    updated: '19 Dec 2026',
    updatedISO: '2026-12-19',
    updatedSource: 'WAT—SONS / LAB project register · local build record',
    artAlt:
      'A signal-orange type stage with large letterforms, repeated glyph columns and registration marks that shift along the baseline. Rule-based demo.',
    demoTitle: 'Type stage',
    demoBlurb:
      'One line of type, a stage and four controls. Shapeshift the specimen and shuffle its composition. No model, no uploads.',
    demoDataNote: 'Local demo — rules, type & no uploads',
    paletteKeywords: ['type', 'typography', 'font', 'specimen', 'variable font', 'layout', 'experiment'],
    githubLabel: 'GitHub search',
    githubQuery: 'variable font playground react',
    githubUrl: 'https://github.com/search?q=variable+font+playground+react&type=repositories',
    previewLabel: 'Glyph columns · variable type · composition study',
    githubNote: GITHUB_NOTE,
  },
] as const;

export type ProjectSlug = Project['slug'];

export const PROJECT_BY_SLUG: Record<ProjectSlug, Project> = Object.fromEntries(
  PROJECTS.map((project) => [project.slug, project]),
) as Record<ProjectSlug, Project>;

export function getProject(slug: string | null | undefined): Project | undefined {
  if (!slug) return undefined;
  return (PROJECT_BY_SLUG as Record<string, Project | undefined>)[slug];
}

export function getCategoryCount(categoryId: ProjectCategoryId | 'all'): number {
  if (categoryId === 'all') return PROJECTS.length;
  return PROJECTS.filter((project) => project.categoryId === categoryId).length;
}
