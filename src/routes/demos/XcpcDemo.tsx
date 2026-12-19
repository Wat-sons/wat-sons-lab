import { useState } from 'react';
import {
  XCPC_INITIAL_SOLVED,
  getXcpcDifficultyLabel,
  getXcpcProblems,
  getXcpcStats,
  isInitialXcpcState,
  sanitizeSolvedIds,
  toggleSolved,
  type XcpcProblem,
} from '../../lib/xcpc';
import { usePersistentState } from '../../hooks/usePersistentState';
import { useLocale, useLocalized } from '../../i18n/locale';
import { CheckIcon, ResetIcon } from '../../components/Icons';

type SessionFilter = 'all' | 'solved' | 'open';

const STORAGE_KEY = 'wat-xcpc-demo-v1';

const COPY = {
  en: {
    sectionLabel: 'XCPC-VP-Tracker practice session demo',
    eyebrow: 'Demo set 01 / virtual round',
    title: 'Make practice visible.',
    lead: 'Tick a problem when you finish it. The readout, points and progress update from your local checklist. Original placeholder titles, not a real contest.',
    reset: 'Reset demo',
    filterLabel: 'Filter practice problems',
    filters: {
      all: 'All',
      solved: 'Solved',
      open: 'Open',
    },
    toolbarNote: 'Saved in this browser · no judge connection',
    listLabel: 'Practice problems. Toggle a row as solved.',
    emptySolved: {
      title: 'No solves logged yet.',
      text: 'Tick a problem in the full list and it will appear here.',
    },
    emptyOpen: {
      title: 'Every problem is closed.',
      text: 'The demo set is clear. Reset restores the ten-problem sample, or switch back to All.',
    },
    showAll: 'Show all problems',
    readout: 'Session readout',
    solved: 'Solved',
    solvedSummary: (solved: number, total: number, percent: number) =>
      `${solved} of ${total} problems cleared · ${percent}%`,
    progressLabel: 'Problems solved',
    progressValue: (solved: number, total: number) => `${solved} of ${total} solved`,
    points: 'Points',
    nextUnsolved: 'Next unsolved',
    nextUnsolvedValue: (id: string, title: string) => `${id} — ${title}`,
    cleanSweep: 'Nothing left — clean sweep.',
    noteStrong: 'Demo set 01 · local only.',
    noteRest:
      'Ticks persist in localStorage. Reset restores the opening four-solve sample and clears the demo filter.',
    pointsUnit: 'pts',
  },
  zh: {
    sectionLabel: 'XCPC-VP-Tracker 练习赛演示',
    eyebrow: '演示题集 01 / 虚拟赛',
    title: '让练习看得见。',
    lead: '做完一题就勾选一题。读数、积分与进度会随你的本地清单即时更新。题目标题均为原创占位，并非真实比赛。',
    reset: '重置演示',
    filterLabel: '筛选练习题',
    filters: {
      all: '全部',
      solved: '已解决',
      open: '待解决',
    },
    toolbarNote: '保存在此浏览器 · 未连接评测机',
    listLabel: '练习题列表。点击一行可切换已解决状态。',
    emptySolved: {
      title: '还没有已解决的题目。',
      text: '在完整列表中勾选题目，就会显示在这里。',
    },
    emptyOpen: {
      title: '所有题目均已解决。',
      text: '演示题集已全部完成。重置可恢复十道题的示例，或切换回“全部”。',
    },
    showAll: '显示全部题目',
    readout: '练习读数',
    solved: '已解决',
    solvedSummary: (solved: number, total: number, percent: number) =>
      `已解决 ${solved} / ${total} 题 · ${percent}%`,
    progressLabel: '已解决题目',
    progressValue: (solved: number, total: number) => `已解决 ${solved} 题，共 ${total} 题`,
    points: '积分',
    nextUnsolved: '下一道待解决',
    nextUnsolvedValue: (id: string, title: string) => `${id} — ${title}`,
    cleanSweep: '没有剩余题目 — 完美收官。',
    noteStrong: '演示题集 01 · 仅本地。',
    noteRest:
      '勾选状态保存在 localStorage 中。重置会恢复初始四题已解决的示例，并清除演示筛选。',
    pointsUnit: '分',
  },
} as const;

export function XcpcDemo() {
  const c = useLocalized(COPY);
  const { locale } = useLocale();
  const [solvedIds, setSolvedIds, resetStored] = usePersistentState<string[]>(
    STORAGE_KEY,
    [...XCPC_INITIAL_SOLVED],
    (value, fallback) => (Array.isArray(value) ? sanitizeSolvedIds(value) : fallback),
  );
  const [filter, setFilter] = useState<SessionFilter>('all');
  const problems = getXcpcProblems(locale);
  const stats = getXcpcStats(solvedIds, locale);
  const solvedSet = new Set(solvedIds);
  const counts = {
    all: problems.length,
    solved: stats.solvedCount,
    open: stats.totalCount - stats.solvedCount,
  };
  const visibleProblems = problems.filter((problem) => {
    if (filter === 'all') return true;
    if (filter === 'solved') return solvedSet.has(problem.id);
    return !solvedSet.has(problem.id);
  });
  const resetDisabled = isInitialXcpcState(solvedIds) && filter === 'all';
  const emptyCopy = filter === 'solved' ? c.emptySolved : c.emptyOpen;

  const onToggle = (problem: XcpcProblem) => {
    setSolvedIds((previous) => toggleSolved(previous, problem.id));
  };

  const onReset = () => {
    setSolvedIds([...XCPC_INITIAL_SOLVED]);
    setFilter('all');
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        /* The state reset still works; persistence may be unavailable. */
      }
    }
    resetStored();
  };

  return (
    <section className="demo-workspace container" aria-label={c.sectionLabel}>
      <div className="demo-panel xcpc-session">
        <div className="xcpc-session__head">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__mark" aria-hidden="true" />
              <span>{c.eyebrow}</span>
            </p>
            <h2 className="demo-panel-title">{c.title}</h2>
            <p className="demo-panel-text">{c.lead}</p>
          </div>
          <button
            type="button"
            className="btn btn--sm xcpc-reset"
            onClick={onReset}
            disabled={resetDisabled}
            data-cursor="link"
          >
            <ResetIcon size={14} />
            {c.reset}
          </button>
        </div>

        <div className="xcpc-session__toolbar">
          <div className="segmented segmented--pills" role="group" aria-label={c.filterLabel}>
            {(['all', 'solved', 'open'] as const).map((item) => (
              <button
                key={item}
                type="button"
                className={`segment segment--compact ${filter === item ? 'is-active' : ''}`}
                aria-pressed={filter === item}
                onClick={() => setFilter(item)}
                data-cursor="link"
              >
                {c.filters[item]}
                <span className="segment__count">{String(counts[item]).padStart(2, '0')}</span>
              </button>
            ))}
          </div>
          <span className="xcpc-session__toolbar-note mono">{c.toolbarNote}</span>
        </div>

        <div className="problem-list" role="group" aria-label={c.listLabel}>
          {visibleProblems.length > 0 ? (
            visibleProblems.map((problem) => {
              const solved = solvedSet.has(problem.id);
              return (
                <button
                  key={problem.id}
                  type="button"
                  role="checkbox"
                  aria-checked={solved}
                  className={`problem-row ${solved ? 'is-solved' : ''}`}
                  onClick={() => onToggle(problem)}
                  data-cursor="link"
                  data-problem={problem.id}
                >
                  <span className="problem-row__check" aria-hidden="true">
                    {solved ? <CheckIcon size={14} /> : null}
                  </span>
                  <span className="problem-row__id" aria-hidden="true">
                    {problem.id}
                  </span>
                  <span className="problem-row__main">
                    <span className="problem-row__title">{problem.title}</span>
                    <span className="problem-row__tags">{problem.tags.join(' · ')}</span>
                  </span>
                  <span className={`problem-row__difficulty problem-row__difficulty--${problem.difficulty.toLowerCase()}`}>
                    {getXcpcDifficultyLabel(problem.difficulty, locale)}
                  </span>
                  <span className="problem-row__points mono">
                    {problem.points} {c.pointsUnit}
                  </span>
                </button>
              );
            })
          ) : (
            <div className="xcpc-empty">
              <span className="xcpc-empty__mark" aria-hidden="true">
                {filter === 'solved' ? '00' : '✓'}
              </span>
              <div>
                <h3>{emptyCopy.title}</h3>
                <p>{emptyCopy.text}</p>
                <button
                  type="button"
                  className="btn btn--sm"
                  onClick={() => setFilter('all')}
                  data-cursor="link"
                >
                  {c.showAll}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <aside className="demo-panel xcpc-readout" aria-label={c.readout}>
        <p className="eyebrow">
          <span className="eyebrow__mark" aria-hidden="true" />
          <span>{c.readout}</span>
        </p>
        <div className="xcpc-readout__big" aria-live="polite" aria-atomic="true">
          <span className="mono">{c.solved}</span>
          <div>
            <strong>{String(stats.solvedCount).padStart(2, '0')}</strong>
            <span>/ {String(stats.totalCount).padStart(2, '0')}</span>
          </div>
          <p>{c.solvedSummary(stats.solvedCount, stats.totalCount, stats.percent)}</p>
        </div>
        <div
          className="xcpc-readout__meter"
          role="progressbar"
          aria-label={c.progressLabel}
          aria-valuemin={0}
          aria-valuemax={stats.totalCount}
          aria-valuenow={stats.solvedCount}
          aria-valuetext={c.progressValue(stats.solvedCount, stats.totalCount)}
        >
          <span style={{ '--fill': stats.percent / 100 } as React.CSSProperties} />
        </div>
        <div className="xcpc-readout__blocks" aria-hidden="true">
          {problems.map((problem) => (
            <span key={problem.id} className={solvedSet.has(problem.id) ? 'is-filled' : ''}>
              {problem.id}
            </span>
          ))}
        </div>
        <dl className="xcpc-readout__stats">
          <div>
            <dt className="mono">{c.points}</dt>
            <dd>
              {stats.points.toLocaleString('en-US')}
              <span> / {stats.totalPoints.toLocaleString('en-US')}</span>
            </dd>
          </div>
          <div>
            <dt className="mono">{c.nextUnsolved}</dt>
            <dd>
              {stats.nextUnsolved
                ? c.nextUnsolvedValue(stats.nextUnsolved.id, stats.nextUnsolved.title)
                : c.cleanSweep}
            </dd>
          </div>
        </dl>
        <div className="xcpc-readout__note">
          <span className="xcpc-readout__note-mark" aria-hidden="true" />
          <p>
            <strong>{c.noteStrong}</strong>{' '}
            {c.noteRest}
          </p>
        </div>
      </aside>
    </section>
  );
}
