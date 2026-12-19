interface PreviewProps {
  running: boolean;
}

const COLS = 12;
const ROWS = 5;
const COL_LABELS = 'ABCDEFGHIJKL'.split('');

function isSolved(index: number): boolean {
  return (index * 7 + 2) % 11 === 0 || (index > 8 && index % 13 === 4);
}

const CELLS = Array.from({ length: COLS * ROWS }, (_, index) => {
  const solved = isSolved(index);
  const focus = index === 39 || index === 46;
  return {
    index,
    label: String(index + 1).padStart(2, '0'),
    solved,
    focus,
  };
});
const SOLVED_COUNT = CELLS.filter((cell) => cell.solved).length;

export function XcpcPreview({ running }: PreviewProps) {
  return (
    <div className={`art art--xcpc ${running ? 'is-running' : ''}`} data-running={running}>
      <div className="art__head">
        <span className="art__kicker">XCPC-VP / Session 012</span>
        <span className="art__data">Preview · Demo data</span>
      </div>

      <div className="xcpc__body">
        <div className="xcpc__matrix-wrap">
          <div className="xcpc__col-labels" aria-hidden="true">
            {COL_LABELS.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>
          <div className="xcpc__matrix" aria-hidden="true">
            {CELLS.map((cell) => (
              <span
                key={cell.index}
                className={`xcpc__cell ${cell.solved ? 'is-solved' : ''} ${cell.focus ? 'is-focus' : ''}`}
                style={{ '--i': cell.index } as React.CSSProperties}
              >
                {cell.label}
              </span>
            ))}
            <span className="xcpc__scan" />
          </div>
        </div>

        <div className="xcpc__readout">
          <span className="art__label">Progress</span>
          <div className="xcpc__fraction">
            <strong>{String(SOLVED_COUNT).padStart(2, '0')}</strong>
            <span>/ 60</span>
          </div>
          <div className="xcpc__progress">
            <span style={{ '--fill': SOLVED_COUNT / 60 } as React.CSSProperties} />
          </div>
          <dl className="xcpc__stats">
            <div>
              <dt>VP</dt>
              <dd>012</dd>
            </div>
            <div>
              <dt>Time</dt>
              <dd>3h 20</dd>
            </div>
            <div>
              <dt>Unsolved</dt>
              <dd>{String(60 - SOLVED_COUNT).padStart(2, '0')}</dd>
            </div>
          </dl>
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
          RATING TRAIL · +184
        </text>
        <text x="420" y="11" textAnchor="end" className="xcpc__trail-label">
          DEMO
        </text>
      </svg>

      <div className="art__foot">
        <span>Demo set / 60 tiles</span>
        <span>Local state · no judge</span>
      </div>
    </div>
  );
}
