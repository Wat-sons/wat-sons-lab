import { useId, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { usePersistentState } from '../../hooks/usePersistentState';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { usePreviewCopy } from '../../i18n/previewCopy';
import { ResetIcon } from '../Icons';

interface PreviewProps {
  running: boolean;
}

const COLS = 8;
const ROWS = 4;
const TOTAL = COLS * ROWS;
const COL_LABELS = 'ABCDEFGH'.split('');
const STORAGE_KEY = 'wat-xcpc-preview-v1';

function initialSolvedIndexes(): number[] {
  return Array.from({ length: TOTAL }, (_, index) => index).filter(
    (index) => (index * 7 + 2) % 11 === 0 || index % 9 === 4,
  );
}

const INITIAL_SOLVED = initialSolvedIndexes();

function sanitizeSolved(value: unknown, fallback: number[]): number[] {
  if (!Array.isArray(value)) return fallback;
  return Array.from(
    new Set(
      value.filter(
        (item): item is number => Number.isInteger(item) && item >= 0 && item < TOTAL,
      ),
    ),
  ).sort((a, b) => a - b);
}

/**
 * Operable miniature of the practice matrix. These 32 tiles are placeholders for the
 * in-page study — not the 160-contest / 1,344-problem dataset of the real tracker.
 * Clicks and keyboard toggles are real and localStorage keeps the sample state locally.
 */
export function XcpcPreview({ running }: PreviewProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const c = usePreviewCopy();
  const [solved, setSolved, resetStored] = usePersistentState<number[]>(
    STORAGE_KEY,
    INITIAL_SOLVED,
    sanitizeSolved,
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const compact = useMediaQuery('(max-width: 640px)');
  const cols = compact ? 4 : COLS;
  const colLabels = COL_LABELS.slice(0, cols);
  const solvedSet = new Set(solved);
  const solvedCount = solved.length;
  const isInitial =
    solved.length === INITIAL_SOLVED.length && solved.every((value, index) => value === INITIAL_SOLVED[index]);

  const toggle = (index: number) => {
    setSolved((previous) =>
      previous.includes(index) ? previous.filter((item) => item !== index) : [...previous, index].sort((a, b) => a - b),
    );
  };

  const onGridKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    let next = activeIndex;
    if (event.key === 'ArrowRight') next = (activeIndex + 1) % TOTAL;
    else if (event.key === 'ArrowLeft') next = (activeIndex - 1 + TOTAL) % TOTAL;
    else if (event.key === 'ArrowDown') next = (activeIndex + cols) % TOTAL;
    else if (event.key === 'ArrowUp') next = (activeIndex - cols + TOTAL) % TOTAL;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = TOTAL - 1;
    else return;
    event.preventDefault();
    setActiveIndex(next);
    const nextCell = document.getElementById(`xcpc-preview-${uid}-cell-${next}`);
    nextCell?.focus({ preventScroll: true });
  };

  const reset = () => {
    setSolved(INITIAL_SOLVED);
    resetStored();
  };

  return (
    <div className={`art art--xcpc art--interactive ${running ? 'is-running' : ''}`} data-running={running}>
      <div className="art__head">
        <span className="art__kicker">{c.xcpc.kicker}</span>
        <span className="art__data">{c.xcpc.data}</span>
      </div>

      <div className="xcpc__body">
        <div className="xcpc__matrix-wrap">
          <div
            className="xcpc__col-labels"
            aria-hidden="true"
            style={{ '--cols': cols } as CSSProperties}
          >
            {colLabels.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>
          <div
            className="xcpc__matrix xcpc__matrix--interactive"
            style={{ '--cols': cols } as CSSProperties}
            role="group"
            aria-label={c.xcpc.gridAria}
            onKeyDown={onGridKeyDown}
          >
            {Array.from({ length: TOTAL }, (_, index) => {
              const label = String(index + 1).padStart(2, '0');
              const isSolved = solvedSet.has(index);
              return (
                <button
                  key={index}
                  type="button"
                  id={`xcpc-preview-${uid}-cell-${index}`}
                  aria-label={c.xcpc.cellAria(label, isSolved)}
                  aria-pressed={isSolved}
                  tabIndex={index === activeIndex ? 0 : -1}
                  className={`xcpc__cell xcpc__cell--interactive ${isSolved ? 'is-solved' : ''} ${
                    index === activeIndex ? 'is-focus' : ''
                  }`}
                  data-solved={isSolved ? 'true' : 'false'}
                  data-tile={index + 1}
                  style={{ '--i': index } as CSSProperties}
                  onFocus={() => setActiveIndex(index)}
                  onClick={() => {
                    setActiveIndex(index);
                    toggle(index);
                  }}
                >
                  {label}
                </button>
              );
            })}
            <span className="xcpc__scan" aria-hidden="true" />
          </div>
        </div>

        <div className="xcpc__readout">
          <span className="art__label">{c.xcpc.progress}</span>
          <div className="xcpc__fraction">
            <strong>{String(solvedCount).padStart(2, '0')}</strong>
            <span>/ {TOTAL}</span>
          </div>
          <div
            className="xcpc__progress"
            role="progressbar"
            aria-label={c.xcpc.progress}
            aria-valuemin={0}
            aria-valuemax={TOTAL}
            aria-valuenow={solvedCount}
            aria-valuetext={c.xcpc.fraction(solvedCount, TOTAL)}
          >
            <span style={{ '--fill': solvedCount / TOTAL } as CSSProperties} />
          </div>
          <dl className="xcpc__stats">
            <div>
              <dt>{c.xcpc.stats.tiles}</dt>
              <dd>{TOTAL}</dd>
            </div>
            <div>
              <dt>{c.xcpc.stats.solved}</dt>
              <dd>{String(solvedCount).padStart(2, '0')}</dd>
            </div>
            <div>
              <dt>{c.xcpc.stats.open}</dt>
              <dd>{String(TOTAL - solvedCount).padStart(2, '0')}</dd>
            </div>
          </dl>
          <button
            type="button"
            className="art__reset"
            onClick={reset}
            disabled={isInitial}
            aria-label={`${c.reset} — ${c.xcpc.kicker}`}
            data-preview-reset
          >
            <ResetIcon size={11} />
            {c.reset}
          </button>
        </div>
      </div>

      <svg
        className="xcpc__trail"
        viewBox="0 0 420 42"
        preserveAspectRatio="none"
        role="presentation"
        aria-hidden="true"
        focusable="false"
      >
        <line x1="0" x2="420" y1="35" y2="35" className="xcpc__trail-base" vectorEffect="non-scaling-stroke" />
        <path
          d="M0 32 C38 32 52 24 86 27 S138 33 170 20 S226 27 262 15 S318 20 354 8 S397 9 420 4"
          className="xcpc__trail-line"
          vectorEffect="non-scaling-stroke"
        />
        <circle cx="354" cy="8" r="4" className="xcpc__trail-dot" />
        <circle cx="354" cy="8" r="9" className="xcpc__trail-ring" />
        <text x="0" y="11" className="xcpc__trail-label">
          {c.xcpc.trail}
        </text>
        <text x="420" y="11" textAnchor="end" className="xcpc__trail-label">
          DEMO
        </text>
      </svg>

      <div className="art__foot">
        <span>{c.xcpc.foot(TOTAL)}</span>
        <span>{c.xcpc.data}</span>
      </div>
    </div>
  );
}
