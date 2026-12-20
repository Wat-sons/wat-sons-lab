import type { Project } from '../data/projects';
import { useGitHubRepo } from '../hooks/useGitHubRepo';
import { formatGitHubClock, formatGitHubDate } from '../lib/github';
import { useUiCopy } from '../i18n/copy';
import { useLocale } from '../i18n/locale';

/**
 * Live GitHub signals for real Projects only. The public REST API is called without a token,
 * cached for six hours in localStorage, and guarded by a verified register snapshot.
 * Labs (no standalone repo) never render this block.
 */
export function GitHubSignals({ project }: { project: Project }) {
  const c = useUiCopy();
  const { locale } = useLocale();
  const repo = project.githubRepo ?? project.github?.repo;
  const state = useGitHubRepo(repo, project.github);
  if (project.githubSignals === 'none' || !project.github || !state || !repo) return null;

  const badge =
    state.source === 'live'
      ? c.detail.github.live
      : state.source === 'cached'
        ? c.detail.github.cached
        : state.source === 'loading'
          ? c.detail.github.loading
          : c.detail.github.snapshot;

  const timeNote =
    state.source === 'live' && state.fetchedAt
      ? c.detail.github.liveAt(formatGitHubClock(state.fetchedAt, locale))
      : state.source === 'cached' && state.fetchedAt
        ? c.detail.github.cachedAt(formatGitHubClock(state.fetchedAt, locale))
        : null;

  return (
    <section
      className={`detail__github detail__github--${state.source}`}
      aria-labelledby="detail-github-title"
      data-github-panel
      data-github-source={state.source}
      data-github-repo={repo}
    >
      <div className="detail__github-head">
        <h3 id="detail-github-title" className="detail__side-title mono">
          {c.detail.github.title}
        </h3>
        <span className={`github-badge github-badge--${state.source}`} data-github-badge>
          <i aria-hidden="true" />
          {badge}
        </span>
      </div>
      <dl className="detail__github-stats">
        <div>
          <dt className="mono">{c.detail.github.stars}</dt>
          <dd data-github-stars>{state.data.stars}</dd>
        </div>
        <div>
          <dt className="mono">{c.detail.github.forks}</dt>
          <dd data-github-forks>{state.data.forks}</dd>
        </div>
        <div>
          <dt className="mono">{c.detail.github.language}</dt>
          <dd data-github-language>{state.data.language ?? c.detail.github.none}</dd>
        </div>
        <div>
          <dt className="mono">{c.detail.github.lastPush}</dt>
          <dd data-github-push>{formatGitHubDate(state.data.pushedAt, locale)}</dd>
        </div>
      </dl>
      {project.githubSignals === 'parent' ? (
        <p className="detail__github-parent mono">{c.detail.github.parentNote}</p>
      ) : null}
      {state.unavailable ? (
        <p className="detail__github-status detail__github-status--warn" role="status">
          {c.detail.github.unavailable}
        </p>
      ) : null}
      <p className="detail__github-note mono">
        {timeNote ? `${timeNote} · ` : ''}
        {state.source === 'snapshot' || state.source === 'loading'
          ? c.detail.github.snapshotAt
          : c.detail.github.note}
      </p>
    </section>
  );
}
