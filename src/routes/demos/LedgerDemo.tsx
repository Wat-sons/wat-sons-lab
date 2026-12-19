import { useState, type FormEvent } from 'react';
import {
  LEDGER_ADJUST_STEP,
  EMPTY_LEDGER_DRAFT,
  LEDGER_CATEGORIES,
  LEDGER_SEED,
  LEDGER_STORAGE_KEY,
  adjustCategoryTotal,
  budgetState,
  categoryTotals,
  createEntryFromDraft,
  formatCny,
  getLedgerCategoryLabel,
  getLedgerWeekLabel,
  hasDraftErrors,
  isSeedLedger,
  ledgerTotal,
  localizeLedgerEntry,
  sanitizeLedgerEntries,
  validateLedgerDraft,
  type LedgerDraft,
  type LedgerEntry,
} from '../../lib/ledger';
import { usePersistentState } from '../../hooks/usePersistentState';
import { useLocale, useLocalized } from '../../i18n/locale';
import { PlusIcon, ResetIcon, TrashIcon } from '../../components/Icons';

const INITIAL_ENTRIES: LedgerEntry[] = LEDGER_SEED.map((entry) => ({ ...entry }));

const COPY = {
  en: {
    sectionLabel: 'Ledgerline weekly ledger demo',
    weekPrefix: 'Sample week',
    title: 'Where the week went.',
    lead: (budget: string) =>
      `A small local ledger. Add or remove an entry and the week’s shape recomputes. The sample entries and the ¥${budget} budget are demo data kept in your browser.`,
    reset: 'Reset demo',
    entriesHeading: 'Entries',
    localOnly: 'Local only',
    entriesLabel: 'Ledger entries',
    removeEntry: (description: string) => `Remove ${description}`,
    empty: {
      title: 'The week is empty.',
      text: 'Add an entry below or reset the sample week to see the ledger take shape again.',
    },
    formLabel: 'Add a ledger entry',
    formHeading: 'Add an entry',
    savedLocally: 'Saved in this browser',
    descriptionLabel: 'Description',
    descriptionPlaceholder: 'e.g. Coffee beans',
    amountLabel: 'Amount (CNY)',
    categoryLabel: 'Category',
    addEntry: 'Add entry',
    hintReady: 'Ready to add. Nothing leaves this browser.',
    hintInvalid:
      'Add a short description and an amount above ¥0 to enable Add entry. Invalid fields explain themselves once you leave them.',
    summaryLabel: 'Weekly summary',
    summaryEyebrow: 'Week at a glance',
    totalLabel: 'Total / CNY',
    entryCount: (count: number) => `${count} ${count === 1 ? 'entry' : 'entries'} · 5 categories available`,
    demoBudget: 'Demo budget',
    overBudget: (amount: string) => `Over by ${amount}`,
    remaining: (amount: string) => `${amount} left`,
    budgetProgressLabel: 'Spend against demo budget',
    budgetProgressValue: (spent: string, budget: string) => `${spent} spent of ${budget} demo budget`,
    budgetOverNote:
      'The sample week is over its demo budget. The bar shows a full spend; the figure above is exact.',
    budgetOkNote: 'Room remains in the sample budget. This is a demo threshold, not financial advice.',
    byCategory: 'By category',
    adjustHeading: 'Adjust a category',
    adjustNote: `±¥${LEDGER_ADJUST_STEP} per step · saved locally`,
    decreaseCategory: (category: string, amount: string) => `Decrease ${category} by ${amount}`,
    increaseCategory: (category: string, amount: string) => `Increase ${category} by ${amount}`,
    shareOfWeek: 'Share of week',
    barsEmpty: 'No entries yet — the category bars will appear as soon as you add one.',
    noteStrong: 'Sample week · local demo · CNY.',
    noteRest:
      'No bank, payment or analytics connection. Reset restores the six opening entries; your own additions live only in localStorage.',
    addedMessage: (description: string, amount: string) => `Added ${description} for ${amount}.`,
    removedMessage: (description: string) => `Removed ${description}.`,
    resetMessage: 'Sample week restored.',
    adjustedMessage: (category: string, direction: string, amount: string, total: string) =>
      `${category} ${direction} ${amount}. Week total ${total}.`,
  },
  zh: {
    sectionLabel: 'Ledgerline 周账本演示',
    weekPrefix: '示例周',
    title: '这一周花在了哪里。',
    lead: (budget: string) =>
      `一份小巧的本地账本。增删一笔账目，本周的开支结构就会重新计算。示例账目和 ¥${budget} 的预算都是保存在你浏览器里的演示数据。`,
    reset: '重置演示',
    entriesHeading: '账目',
    localOnly: '仅本地',
    entriesLabel: '账目列表',
    removeEntry: (description: string) => `删除 ${description}`,
    empty: {
      title: '这一周还是空的。',
      text: '在下方添加一笔账目，或重置示例周，让账本重新成形。',
    },
    formLabel: '添加账目',
    formHeading: '添加账目',
    savedLocally: '保存在此浏览器',
    descriptionLabel: '描述',
    descriptionPlaceholder: '例如：咖啡豆',
    amountLabel: '金额（CNY）',
    categoryLabel: '类别',
    addEntry: '添加账目',
    hintReady: '可以添加。所有数据都不会离开此浏览器。',
    hintInvalid: '填写简短描述和大于 ¥0 的金额即可添加账目。离开输入框后，无效字段会显示具体提示。',
    summaryLabel: '本周汇总',
    summaryEyebrow: '本周一览',
    totalLabel: '合计 / CNY',
    entryCount: (count: number) => `${count} 笔账目 · 5 个类别可用`,
    demoBudget: '演示预算',
    overBudget: (amount: string) => `超出 ${amount}`,
    remaining: (amount: string) => `剩余 ${amount}`,
    budgetProgressLabel: '演示预算支出进度',
    budgetProgressValue: (spent: string, budget: string) => `已支出 ${spent}，演示预算 ${budget}`,
    budgetOverNote: '示例周已超出演示预算。进度条按满额显示，具体金额以上方数字为准。',
    budgetOkNote: '示例预算仍有余额。这只是演示阈值，不构成财务建议。',
    byCategory: '按类别',
    adjustHeading: '调整分类金额',
    adjustNote: `每次 ±¥${LEDGER_ADJUST_STEP} · 保存在本地`,
    decreaseCategory: (category: string, amount: string) => `将${category}减少 ${amount}`,
    increaseCategory: (category: string, amount: string) => `将${category}增加 ${amount}`,
    shareOfWeek: '占本周比例',
    barsEmpty: '还没有账目。添加一笔后，类别占比条就会显示。',
    noteStrong: '示例周 · 本地演示 · CNY。',
    noteRest:
      '未连接任何银行、支付或分析服务。重置会恢复初始的六笔账目；你自己添加的账目仅保存在 localStorage 中。',
    addedMessage: (description: string, amount: string) => `已添加 ${description}，金额 ${amount}。`,
    removedMessage: (description: string) => `已删除 ${description}。`,
    resetMessage: '示例周已恢复。',
    adjustedMessage: (category: string, direction: string, amount: string, total: string) =>
      `${category} ${direction} ${amount}。本周合计 ${total}。`,
  },
} as const;

function nextEntryId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `entry-${crypto.randomUUID()}`;
  }
  return `entry-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

export function LedgerDemo() {
  const c = useLocalized(COPY);
  const { locale } = useLocale();
  const [entries, setEntries, resetStored] = usePersistentState<LedgerEntry[]>(
    LEDGER_STORAGE_KEY,
    INITIAL_ENTRIES.map((entry) => ({ ...entry })),
    (value, fallback) => (Array.isArray(value) ? sanitizeLedgerEntries(value) : fallback),
  );
  const [draft, setDraft] = useState<LedgerDraft>({ ...EMPTY_LEDGER_DRAFT });
  const [touched, setTouched] = useState({ description: false, amount: false });
  const [message, setMessage] = useState('');

  const errors = validateLedgerDraft(draft, locale);
  const canAdd = !hasDraftErrors(errors);
  const totals = categoryTotals(entries);
  const nonEmptyTotals = totals.filter((item) => item.amount > 0);
  const total = totals.reduce((sum, item) => sum + item.amount, 0);
  const budget = budgetState(entries);
  const resetDisabled = isSeedLedger(entries);
  const shownDescriptionError = touched.description ? errors.description : undefined;
  const shownAmountError = touched.amount ? errors.amount : undefined;
  const displayEntries = entries.map((entry) => localizeLedgerEntry(entry, locale));
  const weekLabel = getLedgerWeekLabel(locale);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canAdd) {
      setTouched({ description: true, amount: true });
      return;
    }
    const entry = createEntryFromDraft(draft, nextEntryId(), locale);
    setEntries((previous) => [...previous, entry]);
    setDraft((previous) => ({ ...EMPTY_LEDGER_DRAFT, category: previous.category }));
    setTouched({ description: false, amount: false });
    setMessage(c.addedMessage(entry.description, formatCny(entry.amount)));
  };

  const onRemove = (entry: LedgerEntry) => {
    setEntries((previous) => previous.filter((item) => item.id !== entry.id));
    setMessage(c.removedMessage(entry.description));
  };

  const onAdjustCategory = (category: (typeof LEDGER_CATEGORIES)[number], delta: number) => {
    const current = totals.find((item) => item.category === category)?.amount ?? 0;
    if (delta < 0 && current <= 0) return;
    const next = adjustCategoryTotal(entries, category, delta);
    setEntries(next);
    setMessage(
      c.adjustedMessage(
        getLedgerCategoryLabel(category, locale),
        delta > 0 ? '+' : '−',
        formatCny(Math.abs(delta)),
        formatCny(ledgerTotal(next)),
      ),
    );
  };

  const onReset = () => {
    setEntries(INITIAL_ENTRIES.map((entry) => ({ ...entry })));
    setDraft({ ...EMPTY_LEDGER_DRAFT });
    setTouched({ description: false, amount: false });
    setMessage(c.resetMessage);
    resetStored();
  };

  return (
    <section className="demo-workspace container" aria-label={c.sectionLabel}>
      <div className="demo-panel ledger-demo__panel">
        <div className="ledger-demo__head">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__mark" aria-hidden="true" />
              <span>
                {c.weekPrefix} / {weekLabel} / CNY
              </span>
            </p>
            <h2 className="demo-panel-title">{c.title}</h2>
            <p className="demo-panel-text">{c.lead(budget.budget.toFixed(0))}</p>
          </div>
          <button
            type="button"
            className="btn btn--sm ledger-demo__reset"
            onClick={onReset}
            disabled={resetDisabled}
            data-cursor="link"
          >
            <ResetIcon size={14} />
            {c.reset}
          </button>
        </div>

        <div className="ledger-demo__layout">
          <div className="ledger-demo__entries">
            <div className="ledger-demo__entries-head">
              <h3 className="mono">
                {c.entriesHeading} / {String(entries.length).padStart(2, '0')}
              </h3>
              <span className="mono">{c.localOnly}</span>
            </div>
            {displayEntries.length > 0 ? (
              <ul className="entry-list" aria-label={c.entriesLabel}>
                {displayEntries.map((entry) => (
                  <li className="entry" key={entry.id} data-entry={entry.id}>
                    <span className="entry__mark" aria-hidden="true" />
                    <span className="entry__copy">
                      <strong className="entry__desc">{entry.description}</strong>
                      <span className="entry__cat mono">{getLedgerCategoryLabel(entry.category, locale)}</span>
                    </span>
                    <span className="entry__amount mono">{formatCny(entry.amount)}</span>
                    <button
                      type="button"
                      className="entry__remove"
                      onClick={() => onRemove(entry)}
                      aria-label={c.removeEntry(entry.description)}
                      data-cursor="link"
                    >
                      <TrashIcon size={15} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="ledger-empty">
                <span className="ledger-empty__num" aria-hidden="true">
                  00
                </span>
                <div>
                  <h3>{c.empty.title}</h3>
                  <p>{c.empty.text}</p>
                </div>
              </div>
            )}

            <form className="ledger-form" onSubmit={onSubmit} noValidate aria-label={c.formLabel}>
              <div className="ledger-form__head">
                <h3 className="mono">{c.formHeading}</h3>
                <span className="mono">{c.savedLocally}</span>
              </div>
              <div className="ledger-form__grid">
                <div className={`field field--desc ${shownDescriptionError ? 'has-error' : ''}`}>
                  <label htmlFor="ledger-description">{c.descriptionLabel}</label>
                  <input
                    id="ledger-description"
                    name="description"
                    type="text"
                    value={draft.description}
                    onChange={(event) => setDraft((previous) => ({ ...previous, description: event.target.value }))}
                    onBlur={() => setTouched((previous) => ({ ...previous, description: true }))}
                    placeholder={c.descriptionPlaceholder}
                    maxLength={42}
                    autoComplete="off"
                    aria-invalid={Boolean(shownDescriptionError)}
                    aria-describedby={shownDescriptionError ? 'ledger-description-error' : undefined}
                  />
                  {shownDescriptionError ? (
                    <p id="ledger-description-error" className="field__error" role="alert">
                      {shownDescriptionError}
                    </p>
                  ) : null}
                </div>
                <div className={`field field--amount ${shownAmountError ? 'has-error' : ''}`}>
                  <label htmlFor="ledger-amount">{c.amountLabel}</label>
                  <div className="money-input">
                    <span aria-hidden="true">¥</span>
                    <input
                      id="ledger-amount"
                      name="amount"
                      type="text"
                      inputMode="decimal"
                      value={draft.amount}
                      onChange={(event) => setDraft((previous) => ({ ...previous, amount: event.target.value }))}
                      onBlur={() => setTouched((previous) => ({ ...previous, amount: true }))}
                      placeholder="0.00"
                      maxLength={9}
                      autoComplete="off"
                      aria-invalid={Boolean(shownAmountError)}
                      aria-describedby={shownAmountError ? 'ledger-amount-error' : undefined}
                    />
                  </div>
                  {shownAmountError ? (
                    <p id="ledger-amount-error" className="field__error" role="alert">
                      {shownAmountError}
                    </p>
                  ) : null}
                </div>
                <div className="field field--category">
                  <label htmlFor="ledger-category">{c.categoryLabel}</label>
                  <select
                    id="ledger-category"
                    name="category"
                    value={draft.category}
                    onChange={(event) =>
                      setDraft((previous) => ({
                        ...previous,
                        category: event.target.value as LedgerDraft['category'],
                      }))
                    }
                  >
                    {LEDGER_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {getLedgerCategoryLabel(category, locale)}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="btn btn--primary ledger-form__submit"
                  disabled={!canAdd}
                  data-cursor="link"
                  data-add-entry
                >
                  {c.addEntry}
                  <PlusIcon size={15} />
                </button>
              </div>
              <p className="ledger-form__hint">{canAdd ? c.hintReady : c.hintInvalid}</p>
            </form>
          </div>

          <aside className="ledger-summary" aria-label={c.summaryLabel}>
            <p className="eyebrow">
              <span className="eyebrow__mark" aria-hidden="true" />
              <span>{c.summaryEyebrow}</span>
            </p>
            <div className="ledger-summary__total">
              <span className="mono">{c.totalLabel}</span>
              <strong aria-live="polite" aria-atomic="true" data-ledger-total>
                {formatCny(total)}
              </strong>
              <span className="ledger-summary__count mono">{c.entryCount(entries.length)}</span>
            </div>

            <div className={`ledger-budget ${budget.overBudget ? 'is-over' : ''}`}>
              <div className="ledger-budget__meta">
                <span className="mono">
                  {c.demoBudget} / {formatCny(budget.budget)}
                </span>
                <span className="mono">
                  {budget.overBudget
                    ? c.overBudget(formatCny(Math.abs(budget.remaining)))
                    : c.remaining(formatCny(budget.remaining))}
                </span>
              </div>
              <div
                className="ledger-budget__track"
                role="progressbar"
                aria-label={c.budgetProgressLabel}
                aria-valuemin={0}
                aria-valuemax={budget.budget}
                aria-valuenow={Math.min(total, budget.budget)}
                aria-valuetext={c.budgetProgressValue(formatCny(total), formatCny(budget.budget))}
              >
                <span style={{ '--ratio': budget.ratio } as React.CSSProperties} />
              </div>
              <p className="ledger-budget__status">
                {budget.overBudget ? c.budgetOverNote : c.budgetOkNote}
              </p>
            </div>

            <div className="ledger-adjust" role="group" aria-label={c.adjustHeading}>
              <div className="ledger-adjust__head">
                <h3 className="mono">{c.adjustHeading}</h3>
                <span className="mono">{c.adjustNote}</span>
              </div>
              <div className="ledger-adjust__grid">
                {LEDGER_CATEGORIES.map((category) => {
                  const amount = totals.find((item) => item.category === category)?.amount ?? 0;
                  const label = getLedgerCategoryLabel(category, locale);
                  return (
                    <div className="ledger-adjust__row" key={category} data-adjust-row={category}>
                      <span className="ledger-adjust__cat">{label}</span>
                      <span className="mono ledger-adjust__amount">{formatCny(amount)}</span>
                      <span className="ledger-adjust__btns">
                        <button
                          type="button"
                          className="ledger-adjust__btn"
                          onClick={() => onAdjustCategory(category, -LEDGER_ADJUST_STEP)}
                          disabled={amount <= 0}
                          aria-label={c.decreaseCategory(label, formatCny(LEDGER_ADJUST_STEP))}
                          data-adjust="decrease"
                          data-category={category}
                          data-cursor="link"
                        >
                          −
                        </button>
                        <button
                          type="button"
                          className="ledger-adjust__btn"
                          onClick={() => onAdjustCategory(category, LEDGER_ADJUST_STEP)}
                          aria-label={c.increaseCategory(label, formatCny(LEDGER_ADJUST_STEP))}
                          data-adjust="increase"
                          data-category={category}
                          data-cursor="link"
                        >
                          +
                        </button>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="ledger-bars">
              <div className="ledger-bars__head">
                <h3 className="mono">{c.byCategory}</h3>
                <span className="mono">{c.shareOfWeek}</span>
              </div>
              {nonEmptyTotals.length > 0 ? (
                nonEmptyTotals.map((item) => (
                  <div className="ledger-bar-row" key={item.category} data-category-row={item.category}>
                    <div className="ledger-bar-row__meta">
                      <span>{getLedgerCategoryLabel(item.category, locale)}</span>
                      <span className="mono">
                        {formatCny(item.amount)} · {Math.round(item.share * 100)}%
                      </span>
                    </div>
                    <div className="ledger-bar-row__track" aria-hidden="true">
                      <span
                        className="ledger-bar-row__fill"
                        style={{ '--share': item.share } as React.CSSProperties}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <p className="ledger-bars__empty">{c.barsEmpty}</p>
              )}
            </div>

            <div className="ledger-summary__note">
              <span className="ledger-summary__note-mark" aria-hidden="true" />
              <p>
                <strong>{c.noteStrong}</strong>{' '}
                {c.noteRest}
              </p>
            </div>
          </aside>
        </div>
        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {message}
        </p>
      </div>
    </section>
  );
}
