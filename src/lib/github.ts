import type { Locale } from '../i18n/locale';

/** The subset of public GitHub repository data this register is allowed to show. */
export interface GitHubRepoStats {
  stars: number;
  forks: number;
  language: string | null;
  pushedAt: string;
}

export interface GitHubCacheEntry {
  data: GitHubRepoStats;
  fetchedAt: number;
}

interface GitHubCacheFile {
  v: 1;
  repos: Record<string, GitHubCacheEntry>;
}

export const GITHUB_CACHE_KEY = 'wat-github-cache-v1';
export const GITHUB_CACHE_TTL = 6 * 60 * 60 * 1000;
export const GITHUB_FETCH_TIMEOUT = 6000;

const isNonNegativeNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0;

/** Accept only the fields we can verify; anything malformed becomes null and uses the snapshot fallback. */
export function parseGitHubRepo(payload: unknown): GitHubRepoStats | null {
  if (!payload || typeof payload !== 'object') return null;
  const raw = payload as Record<string, unknown>;
  if (!isNonNegativeNumber(raw.stargazers_count) || !isNonNegativeNumber(raw.forks_count)) return null;
  if (typeof raw.pushed_at !== 'string' || Number.isNaN(Date.parse(raw.pushed_at))) return null;
  const language =
    typeof raw.language === 'string' && raw.language.trim().length > 0 ? raw.language.trim() : null;
  return {
    stars: Math.round(raw.stargazers_count),
    forks: Math.round(raw.forks_count),
    language,
    pushedAt: raw.pushed_at,
  };
}

export function isValidRepoStats(value: unknown): value is GitHubRepoStats {
  if (!value || typeof value !== 'object') return false;
  const raw = value as Record<string, unknown>;
  return (
    isNonNegativeNumber(raw.stars) &&
    isNonNegativeNumber(raw.forks) &&
    (raw.language === null || typeof raw.language === 'string') &&
    typeof raw.pushedAt === 'string' &&
    !Number.isNaN(Date.parse(raw.pushedAt))
  );
}

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function readCacheFile(): GitHubCacheFile {
  const storage = getStorage();
  if (!storage) return { v: 1, repos: {} };
  try {
    const raw = storage.getItem(GITHUB_CACHE_KEY);
    if (!raw) return { v: 1, repos: {} };
    const parsed = JSON.parse(raw) as Partial<GitHubCacheFile>;
    if (parsed.v !== 1 || !parsed.repos || typeof parsed.repos !== 'object') return { v: 1, repos: {} };
    return { v: 1, repos: parsed.repos };
  } catch {
    return { v: 1, repos: {} };
  }
}

export function isCacheFresh(entry: GitHubCacheEntry | null | undefined, now: number = Date.now()): boolean {
  if (!entry || !isValidRepoStats(entry.data)) return false;
  return Number.isFinite(entry.fetchedAt) && now - entry.fetchedAt >= 0 && now - entry.fetchedAt < GITHUB_CACHE_TTL;
}

export function readGitHubCache(repo: string, now: number = Date.now()): GitHubCacheEntry | null {
  if (!repo) return null;
  const entry = readCacheFile().repos[repo];
  return isCacheFresh(entry, now) ? entry : null;
}

export function writeGitHubCache(repo: string, data: GitHubRepoStats, now: number = Date.now()): void {
  const storage = getStorage();
  if (!storage || !repo) return;
  try {
    const file = readCacheFile();
    file.repos[repo] = { data, fetchedAt: now };
    // Keep the cache small: drop entries older than a week before writing.
    for (const [key, entry] of Object.entries(file.repos)) {
      if (!entry || !Number.isFinite(entry.fetchedAt) || now - entry.fetchedAt > 7 * 24 * 60 * 60 * 1000) {
        delete file.repos[key];
      }
    }
    storage.setItem(GITHUB_CACHE_KEY, JSON.stringify(file));
  } catch {
    // Quota or private-mode failure: the hook keeps the live value in memory and falls back next time.
  }
}

export function formatGitHubDate(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  try {
    return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(date);
  } catch {
    return iso.slice(0, 10);
  }
}

export function formatGitHubClock(timestamp: number, locale: Locale): string {
  try {
    return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toISOString().slice(11, 16);
  }
}
