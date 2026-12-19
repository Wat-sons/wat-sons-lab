import { describe, expect, it } from 'vitest';
import {
  formatGitHubDate,
  isCacheFresh,
  isValidRepoStats,
  parseGitHubRepo,
  GITHUB_CACHE_TTL,
} from '../../src/lib/github';

const valid = {
  stargazers_count: 12,
  forks_count: 3,
  language: 'TypeScript',
  pushed_at: '2026-12-19T12:31:29Z',
};

describe('GitHub signals parsing', () => {
  it('accepts only complete, finite, public repository fields', () => {
    expect(parseGitHubRepo(valid)).toEqual({
      stars: 12,
      forks: 3,
      language: 'TypeScript',
      pushedAt: '2026-12-19T12:31:29Z',
    });
    expect(parseGitHubRepo({ ...valid, stargazers_count: -1 })).toBeNull();
    expect(parseGitHubRepo({ ...valid, forks_count: '3' })).toBeNull();
    expect(parseGitHubRepo({ ...valid, pushed_at: 'not-a-date' })).toBeNull();
    expect(parseGitHubRepo(null)).toBeNull();
    expect(parseGitHubRepo({ stargazers_count: 0, forks_count: 0, language: null, pushed_at: valid.pushed_at })).toEqual({
      stars: 0,
      forks: 0,
      language: null,
      pushedAt: valid.pushed_at,
    });
  });

  it('validates cached entries and respects the 6-hour TTL', () => {
    const now = Date.parse('2026-12-19T12:00:00Z');
    const data = parseGitHubRepo(valid)!;
    expect(isValidRepoStats(data)).toBe(true);
    expect(isCacheFresh({ data, fetchedAt: now - 1000 }, now)).toBe(true);
    expect(isCacheFresh({ data, fetchedAt: now - GITHUB_CACHE_TTL - 1 }, now)).toBe(false);
    expect(isCacheFresh({ data, fetchedAt: now + 10000 }, now)).toBe(false);
    expect(isCacheFresh(null, now)).toBe(false);
  });

  it('formats push dates for both locales without inventing a time', () => {
    expect(formatGitHubDate('2026-12-19T12:31:29Z', 'en')).toBe('19 Dec 2026');
    expect(formatGitHubDate('2026-12-19T12:31:29Z', 'zh')).toContain('2026');
    expect(formatGitHubDate('not-a-date', 'en')).toBe('not-a-date');
  });
});
