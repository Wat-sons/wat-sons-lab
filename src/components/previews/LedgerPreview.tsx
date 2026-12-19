import { useState, type CSSProperties } from 'react';
import { useLocale } from '../../i18n/locale';
import { usePreviewCopy } from '../../i18n/previewCopy';
import { ResetIcon } from '../Icons';
import {
  LEDGER_ADJUST_STEP,
  LEDGER_BUDGET,
  LEDGER_CATEGORIES,
  LEDGER_SEED,
  adjustCategoryTotal,
  budgetState,
  categoryTotals,
  formatCny,
  getLedgerCategoryLabel,
  isSeedLedger,
  ledgerTotal,
  type LedgerEntry,
} from '../../lib/ledger';

interface PreviewProps {
  running: boolean;
}

const INITIAL_ENTRIES = LEDGER_SEED.map((entry) => ({ ...entry }));

/**
 * Operable miniature of the weekly ledger. The category bars are real controls:
 * each +/- stepper adjusts that category total (and the week total) immediately.
 * It is a local sample week; no bank or payment connection exists.
 */
export function LedgerPreview({ running }: PreviewProps) {
  const { locale } = useLocale();
  const c = usePreviewCopy();
  const [entries, setEntries] = useState<LedgerEntry[]>(() => INITIAL_ENTRIES.map((entry) => ({ ...entry })));
  const totals = categoryTotals(entries);
  const total = ledgerTotal(entries);
  const budget = budgetState(entries);
  const isInitial = isSeedLedger(entries);

  const adjust = (category: (typeof LEDGER_CATEGORIES)[number], delta: number) => {
    setEntries((previous) => adjustCategoryTotal(previous, category, delta));
  };

  return (
    <div className={`art art--ledger art--interactive ${running ? 'is-running' : ''}`} data-running={running}>
      <div className="art__head">
        <span className="art__kicker">{c.ledger.kicker}</span>
        <span className="art__data">{c.ledger.data}</span>
      </div>

      <div className="ledger__top">
        <div>
          <span className="art__label">{c.ledger.total}</span>
          <strong className="ledger__total">{formatCny(total)}</strong>
        </div>
        <div className="ledger__stamp" aria-hidden="true">
          <span>DEMO</span>
          <span>WEEK 51</span>
        </div>
      </div>

      <div className="ledger__rows">
        {LEDGER_CATEGORIES.map((category, index) => {
          const item = totals.find((entry) => entry.category === category);
          const amount = item?.amount ?? 0;
          const share = item?.share ?? 0;
          const label = getLedgerCategoryLabel(category, locale);
          return (
            <div
              className="ledger__row ledger__row--interactive"
              key={category}
              data-category={category}
              style={{ '--share': share, '--i': index } as CSSProperties}
            >
              <span className="ledger__cat">{label}</span>
              <span className="ledger__track" aria-hidden="true">
                <span className="ledger__bar" />
              </span>
              <span className="ledger__amount">{formatCny(amount)}</span>
              <span className="ledger__adjust">
                <button
                  type="button"
                  className="art__stepper"
                  onClick={() => adjust(category, -LEDGER_ADJUST_STEP)}
                  disabled={amount <= 0}
                  aria-label={c.ledger.decrease(label, formatCny(LEDGER_ADJUST_STEP))}
                  data-adjust="decrease"
                  data-category={category}
                >
                  −
                </button>
                <button
                  type="button"
                  className="art__stepper"
                  onClick={() => adjust(category, LEDGER_ADJUST_STEP)}
                  aria-label={c.ledger.increase(label, formatCny(LEDGER_ADJUST_STEP))}
                  data-adjust="increase"
                  data-category={category}
                >
                  +
                </button>
              </span>
            </div>
          );
        })}
        <span className="ledger__sweep" aria-hidden="true" />
      </div>

      <div className="ledger__budget">
        <div className="ledger__budget-meta">
          <span>{c.ledger.budget(formatCny(LEDGER_BUDGET))}</span>
          <span>{budget.overBudget ? c.ledger.over(formatCny(Math.abs(budget.remaining))) : c.ledger.left(formatCny(budget.remaining))}</span>
        </div>
        <div
          className="ledger__budget-track"
          role="progressbar"
          aria-label={c.ledger.total}
          aria-valuemin={0}
          aria-valuemax={LEDGER_BUDGET}
          aria-valuenow={Math.min(total, LEDGER_BUDGET)}
        >
          <span style={{ '--ratio': budget.ratio } as CSSProperties} />
          <i style={{ left: `${Math.min(1, budget.ratio) * 100}%` }} />
        </div>
      </div>

      <div className="art__foot">
        <span>{c.ledger.foot}</span>
        <button
          type="button"
          className="art__reset art__reset--inline"
          onClick={() => setEntries(INITIAL_ENTRIES.map((entry) => ({ ...entry })))}
          disabled={isInitial}
          aria-label={`${c.reset} — ${c.ledger.kicker}`}
          data-preview-reset
        >
          <ResetIcon size={11} />
          {c.reset}
        </button>
      </div>
    </div>
  );
}
