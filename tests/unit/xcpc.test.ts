import { describe, expect, it } from 'vitest';
import {
  XCPC_INITIAL_SOLVED,
  XCPC_PROBLEMS,
  XCPC_TOTAL_POINTS,
  getXcpcStats,
  isInitialXcpcState,
  sanitizeSolvedIds,
  toggleSolved,
} from '../../src/lib/xcpc';

describe('xcpc demo session', () => {
  it('defines ten unique local demo problems', () => {
    expect(XCPC_PROBLEMS).toHaveLength(10);
    expect(new Set(XCPC_PROBLEMS.map((problem) => problem.id)).size).toBe(10);
    expect(XCPC_TOTAL_POINTS).toBe(5000);
  });

  it('calculates initial solved count, points and percent', () => {
    const stats = getXcpcStats(XCPC_INITIAL_SOLVED);
    expect(stats.solvedCount).toBe(4);
    expect(stats.totalCount).toBe(10);
    expect(stats.points).toBe(1800);
    expect(stats.percent).toBe(40);
    expect(stats.nextUnsolved?.id).toBe('C');
  });

  it('toggles a problem and keeps canonical problem order', () => {
    const next = toggleSolved(XCPC_INITIAL_SOLVED, 'C');
    expect(next).toContain('C');
    expect(getXcpcStats(next).solvedCount).toBe(5);
    expect(getXcpcStats(next).points).toBe(2100);
    expect(getXcpcStats(next).percent).toBe(50);
    expect(toggleSolved(next, 'C')).toEqual(XCPC_INITIAL_SOLVED);
  });

  it('ignores unknown problem ids without mutating input', () => {
    const before = [...XCPC_INITIAL_SOLVED];
    const next = toggleSolved(XCPC_INITIAL_SOLVED, 'Z');
    expect(next).toEqual(before);
    expect(next).not.toBe(XCPC_INITIAL_SOLVED);
  });

  it('sanitises stored state and detects the initial session', () => {
    expect(sanitizeSolvedIds(null)).toEqual(XCPC_INITIAL_SOLVED);
    expect(sanitizeSolvedIds(['C', 'C', 'nope', 12])).toEqual(['C']);
    expect(sanitizeSolvedIds('bad')).toEqual(XCPC_INITIAL_SOLVED);
    expect(isInitialXcpcState(XCPC_INITIAL_SOLVED)).toBe(true);
    expect(isInitialXcpcState(['A'])).toBe(false);
  });
});
