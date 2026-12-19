import type { Locale } from '../i18n/locale';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface XcpcProblem {
  id: string;
  title: string;
  tags: string[];
  difficulty: Difficulty;
  points: number;
  initialSolved: boolean;
}

export interface XcpcStats {
  solvedCount: number;
  totalCount: number;
  points: number;
  totalPoints: number;
  percent: number;
  nextUnsolved: XcpcProblem | undefined;
  solvedIds: string[];
}

export const XCPC_PROBLEMS: readonly XcpcProblem[] = [
  { id: 'A', title: 'Sliding Window', tags: ['two pointers', 'arrays'], difficulty: 'Easy', points: 300, initialSolved: true },
  { id: 'B', title: 'Modular Orchard', tags: ['number theory'], difficulty: 'Easy', points: 300, initialSolved: true },
  { id: 'C', title: 'Grid Fold', tags: ['implementation', 'grid'], difficulty: 'Easy', points: 300, initialSolved: false },
  { id: 'D', title: 'Interval Ledger', tags: ['greedy', 'sorting'], difficulty: 'Medium', points: 500, initialSolved: true },
  { id: 'E', title: 'Tree Correspondence', tags: ['trees', 'dfs'], difficulty: 'Medium', points: 500, initialSolved: false },
  { id: 'F', title: 'Shortest Detour', tags: ['graphs', 'dijkstra'], difficulty: 'Medium', points: 500, initialSolved: false },
  { id: 'G', title: 'Count the Inversions', tags: ['divide & conquer', 'fenwick'], difficulty: 'Hard', points: 700, initialSolved: true },
  { id: 'H', title: 'String Recompression', tags: ['strings', 'dp'], difficulty: 'Medium', points: 500, initialSolved: false },
  { id: 'I', title: 'Convex Harbour', tags: ['geometry', 'convex hull'], difficulty: 'Hard', points: 700, initialSolved: false },
  { id: 'J', title: 'Final Exam', tags: ['bitmask', 'dp'], difficulty: 'Hard', points: 700, initialSolved: false },
] as const;

export const XCPC_INITIAL_SOLVED: string[] = XCPC_PROBLEMS.filter((problem) => problem.initialSolved).map(
  (problem) => problem.id,
);

export const XCPC_TOTAL_POINTS = XCPC_PROBLEMS.reduce((sum, problem) => sum + problem.points, 0);

/**
 * Display-only translations for the placeholder problem set. Ids, difficulty
 * keys, points and initial progress stay untouched so stored checklists and the
 * demo rules remain identical in every locale.
 */
const XCPC_PROBLEM_ZH: Record<string, { title: string; tags: readonly string[] }> = {
  A: { title: '滑动窗口', tags: ['双指针', '数组'] },
  B: { title: '模数果园', tags: ['数论'] },
  C: { title: '网格折叠', tags: ['实现', '网格'] },
  D: { title: '区间账本', tags: ['贪心', '排序'] },
  E: { title: '树形对应', tags: ['树', 'DFS'] },
  F: { title: '最短绕行', tags: ['图', 'Dijkstra'] },
  G: { title: '逆序对计数', tags: ['分治', '树状数组'] },
  H: { title: '字符串重压缩', tags: ['字符串', 'DP'] },
  I: { title: '凸包海港', tags: ['几何', '凸包'] },
  J: { title: '期末考试', tags: ['位掩码', 'DP'] },
};

const XCPC_DIFFICULTY_ZH: Record<Difficulty, string> = {
  Easy: '简单',
  Medium: '中等',
  Hard: '困难',
};

/** English by default so existing callers and unit tests see the original copy. */
export function getXcpcDifficultyLabel(difficulty: Difficulty, locale: Locale = 'en'): string {
  return locale === 'zh' ? XCPC_DIFFICULTY_ZH[difficulty] : difficulty;
}

/** Returns a translated display copy; the original problem is never mutated. */
export function localizeXcpcProblem(problem: XcpcProblem, locale: Locale = 'en'): XcpcProblem {
  if (locale === 'en') return problem;
  const translated = XCPC_PROBLEM_ZH[problem.id];
  if (!translated) return problem;
  return { ...problem, title: translated.title, tags: [...translated.tags] };
}

/** Localized display list; ids, difficulty keys, points and order are unchanged. */
export function getXcpcProblems(locale: Locale = 'en'): readonly XcpcProblem[] {
  if (locale === 'en') return XCPC_PROBLEMS;
  return XCPC_PROBLEMS.map((problem) => localizeXcpcProblem(problem, locale));
}

export function getXcpcStats(solvedIds: readonly string[], locale: Locale = 'en'): XcpcStats {
  const solvedSet = new Set(solvedIds);
  const solvedProblems = XCPC_PROBLEMS.filter((problem) => solvedSet.has(problem.id));
  const points = solvedProblems.reduce((sum, problem) => sum + problem.points, 0);
  const nextUnsolved = XCPC_PROBLEMS.find((problem) => !solvedSet.has(problem.id));
  return {
    solvedCount: solvedProblems.length,
    totalCount: XCPC_PROBLEMS.length,
    points,
    totalPoints: XCPC_TOTAL_POINTS,
    percent: Math.round((solvedProblems.length / XCPC_PROBLEMS.length) * 100),
    nextUnsolved: nextUnsolved ? localizeXcpcProblem(nextUnsolved, locale) : undefined,
    solvedIds: solvedProblems.map((problem) => problem.id),
  };
}

export function toggleSolved(solvedIds: readonly string[], id: string): string[] {
  if (!XCPC_PROBLEMS.some((problem) => problem.id === id)) return [...solvedIds];
  const next = new Set(solvedIds);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return XCPC_PROBLEMS.filter((problem) => next.has(problem.id)).map((problem) => problem.id);
}

export function sanitizeSolvedIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [...XCPC_INITIAL_SOLVED];
  const valid = new Set(XCPC_PROBLEMS.map((problem) => problem.id));
  return [...new Set(value.filter((id): id is string => typeof id === 'string' && valid.has(id)))];
}

export function isInitialXcpcState(solvedIds: readonly string[]): boolean {
  if (solvedIds.length !== XCPC_INITIAL_SOLVED.length) return false;
  return XCPC_INITIAL_SOLVED.every((id) => solvedIds.includes(id));
}
