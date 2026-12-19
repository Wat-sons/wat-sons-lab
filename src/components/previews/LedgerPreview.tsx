import {
  LEDGER_BUDGET,
  LEDGER_SEED,
  categoryTotals,
  formatCny,
  ledgerTotal,
} from '../../lib/ledger';

interface PreviewProps {
  running: boolean;
}

const TOTAL = ledgerTotal(LEDGER_SEED);
const TOTALS = [...categoryTotals(LEDGER_SEED)].sort((a, b) => b.amount - a.amount);
const REMAINING = LEDGER_BUDGET - TOTAL;

export function LedgerPreview({ running }: PreviewProps) {
  return (
    <div className={`art art--ledger ${running ? 'is-running' : ''}`} data-running={running}>
      <div className="art__head">
        <span className="art__kicker">Ledgerline / Week 51</span>
        <span className="art__data">Preview · Demo data</span>
      </div>

      <div className="ledger__top">
        <div>
          <span className="art__label">Week total / CNY</span>
          <strong className="ledger__total">{formatCny(TOTAL)}</strong>
        </div>
        <div className="ledger__stamp" aria-hidden="true">
          <span>DEMO</span>
          <span>WEEK 51</span>
        </div>
      </div>

      <div className="ledger__rows">
        {TOTALS.map((item, index) => (
          <div
            className="ledger__row"
            key={item.category}
            style={{ '--share': item.share, '--i': index } as React.CSSProperties}
          >
            <span className="ledger__cat">{item.category}</span>
            <span className="ledger__track">
              <span className="ledger__bar" />
            </span>
            <span className="ledger__amount">{formatCny(item.amount)}</span>
          </div>
        ))}
        <span className="ledger__sweep" aria-hidden="true" />
      </div>

      <div className="ledger__budget">
        <div className="ledger__budget-meta">
          <span>Demo budget {formatCny(LEDGER_BUDGET)}</span>
          <span>{formatCny(REMAINING)} left</span>
        </div>
        <div className="ledger__budget-track">
          <span style={{ '--ratio': TOTAL / LEDGER_BUDGET } as React.CSSProperties} />
          <i style={{ left: `${(TOTAL / LEDGER_BUDGET) * 100}%` }} />
        </div>
      </div>

      <div className="art__foot">
        <span>14—20 Dec 2026 / sample week</span>
        <span>No bank connection</span>
      </div>
    </div>
  );
}
