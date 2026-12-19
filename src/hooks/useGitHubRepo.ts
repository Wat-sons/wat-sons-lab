import { useEffect, useMemo, useState } from 'react';
import type { GitHubSnapshot } from '../data/projects';
import {
  GITHUB_FETCH_TIMEOUT,
  parseGitHubRepo,
  readGitHubCache,
  writeGitHubCache,
  type GitHubRepoStats,
} from '../lib/github';

export type GitHubSignalSource = 'loading' | 'live' | 'cached' | 'snapshot';

export interface GitHubSignalState {
  data: GitHubRepoStats;
  source: GitHubSignalSource;
  fetchedAt: number | null;
  unavailable: boolean;
}

/**
 * Non-blocking, token-free GitHub metadata.
 *
 * - Renders immediately with the verified register snapshot.
 * - Uses a fresh localStorage cache (6 h TTL) instead of re-fetching.
 * - Otherwise asks the public GitHub REST API once (6 s timeout) and updates in place.
 * - Any failure keeps the snapshot and marks the signal as unavailable — the dialog never waits.
 */
export function useGitHubRepo(
  repo: string | undefined,
  snapshot: GitHubSnapshot | undefined,
): GitHubSignalState | null {
  const snapshotData = useMemo<GitHubRepoStats | null>(
    () =>
      snapshot
        ? {
            stars: snapshot.stars,
            forks: snapshot.forks,
            language: snapshot.language,
            pushedAt: snapshot.pushedAt,
          }
        : null,
    [snapshot],
  );
  const [state, setState] = useState<GitHubSignalState | null>(() => {
    if (!repo || !snapshotData) return null;
    const cached = readGitHubCache(repo);
    if (cached) {
      return { data: cached.data, source: 'cached', fetchedAt: cached.fetchedAt, unavailable: false };
    }
    return { data: snapshotData, source: 'loading', fetchedAt: null, unavailable: false };
  });

  useEffect(() => {
    if (!repo || !snapshotData) {
      setState(null);
      return undefined;
    }
    const cached = readGitHubCache(repo);
    if (cached) {
      setState({ data: cached.data, source: 'cached', fetchedAt: cached.fetchedAt, unavailable: false });
      return undefined;
    }
    setState({ data: snapshotData, source: 'loading', fetchedAt: null, unavailable: false });

    let cancelled = false;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), GITHUB_FETCH_TIMEOUT);
    const endpoint = `https://api.github.com/repos/${repo}`;

    fetch(endpoint, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller.signal,
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    })
      .then(async (response) => {
        if (!response.ok) throw new Error(`GitHub API ${response.status}`);
        return response.json();
      })
      .then((payload) => {
        if (cancelled) return;
        const data = parseGitHubRepo(payload);
        if (!data) throw new Error('Unexpected GitHub payload');
        const fetchedAt = Date.now();
        writeGitHubCache(repo, data, fetchedAt);
        setState({ data, source: 'live', fetchedAt, unavailable: false });
      })
      .catch(() => {
        if (cancelled) return;
        setState({ data: snapshotData, source: 'snapshot', fetchedAt: null, unavailable: true });
      })
      .finally(() => window.clearTimeout(timeout));

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [repo, snapshotData]);

  return state;
}
