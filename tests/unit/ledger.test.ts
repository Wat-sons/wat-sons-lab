import { describe, expect, it } from 'vitest';
import {
  EMPTY_LEDGER_DRAFT,
  LEDGER_ADJUST_STEP,
  LEDGER_BUDGET,
  LEDGER_SEED,
  adjustCategoryTotal,
  budgetState,
  categoryTotals,
  createEntryFromDraft,
  formatCny,
  hasDraftErrors,
  isSeedLedger,
  ledgerTotal,
  sanitizeLedgerEntries,
  validateLedgerDraft,
} from '../../src/lib/ledger';

describe('ledgerline demo logic', () => {
  it('totals the seed week and splits it across categories', () => {
    expect(ledgerTotal(LEDGER_SEED)).toBe(992.4);
    const totals = categoryTotals(LEDGER_SEED);
    expect(totals.find((item) => item.category === 'Studio')?.amount).toBe(520);
    expect(totals.find((item) => item.category === 'Food')?.amount).toBe(228.4);
    expect(totals.reduce((sum, item) => sum + item.amount, 0)).toBeCloseTo(992.4, 2);
    expect(totals.reduce((sum, item) => sum + item.share, 0)).toBeCloseTo(1, 10);
  });

  it('reports budget ratio and over-budget state honestly', () => {
    const seed = budgetState(LEDGER_SEED);
    expect(seed.total).toBe(992.4);
    expect(seed.budget).toBe(LEDGER_BUDGET);
    expect(seed.remaining).toBe(507.6);
    expect(seed.overBudget).toBe(false);
    const over = budgetState([{ id: 'x', description: 'Desk', amount: 2000, category: 'Studio' }]);
    expect(over.overBudget).toBe(true);
    expect(over.remaining).toBe(-500);
    expect(over.ratio).toBe(1);
  });

  it('validates required description, positive amount and two-decimal limit', () => {
    expect(hasDraftErrors(validateLedgerDraft(EMPTY_LEDGER_DRAFT))).toBe(true);
    const bad = validateLedgerDraft({ description: 'x', amount: 'abc', category: 'Food' });
    expect(bad.description).toBeDefined();
    expect(bad.amount).toBeDefined();
    expect(validateLedgerDraft({ description: 'Coffee', amount: '0', category: 'Food' }).amount).toBeDefined();
    expect(
      validateLedgerDraft({ description: 'Coffee', amount: '12.345', category: 'Food' }).amount,
    ).toBeDefined();
    expect(
      hasDraftErrors(validateLedgerDraft({ description: 'Coffee', amount: '18.50', category: 'Food' })),
    ).toBe(false);
  });

  it('creates a trimmed, rounded entry from a valid draft', () => {
    const entry = createEntryFromDraft(
      { description: '  Coffee beans  ', amount: ' 68.5 ', category: 'Food' },
      'new-1',
    );
    expect(entry).toEqual({ id: 'new-1', description: 'Coffee beans', amount: 68.5, category: 'Food' });
    expect(() => createEntryFromDraft(EMPTY_LEDGER_DRAFT, 'x')).toThrow(/invalid ledger/i);
  });

  it('formats CNY with two decimals and handles non-finite input', () => {
    expect(formatCny(992.4)).toBe('¥992.40');
    expect(formatCny(0)).toBe('¥0.00');
    expect(formatCny(Number.NaN)).toBe('¥0.00');
  });

  it('sanitises stored entries and recognises the untouched seed week', () => {
    const seedCopy = LEDGER_SEED.map((entry) => ({ ...entry }));
    expect(isSeedLedger(seedCopy)).toBe(true);
    expect(isSeedLedger([...seedCopy, { id: 'x', description: 'Tea', amount: 12, category: 'Food' }])).toBe(false);
    expect(sanitizeLedgerEntries(null)).toHaveLength(LEDGER_SEED.length);
    const cleaned = sanitizeLedgerEntries([
      { id: 'ok', description: 'Tea', amount: 12.5, category: 'Food' },
      { id: 'bad', description: 'Negative', amount: -2, category: 'Food' },
      { id: 'bad2', description: '', amount: 4, category: 'Food' },
      { id: 'bad3', description: 'Unknown cat', amount: 4, category: 'Pets' },
    ]);
    expect(cleaned).toHaveLength(1);
    expect(sanitizeLedgerEntries([])).toEqual([]);
  });

  it('adjusts category totals by a fixed step and keeps the ledger sum consistent', () => {
    const plus = adjustCategoryTotal(LEDGER_SEED, 'Studio', LEDGER_ADJUST_STEP);
    expect(ledgerTotal(plus)).toBe(1002.4);
    expect(categoryTotals(plus).find((item) => item.category === 'Studio')?.amount).toBe(530);
    expect(isSeedLedger(plus)).toBe(false);

    const back = adjustCategoryTotal(plus, 'Studio', -LEDGER_ADJUST_STEP);
    expect(ledgerTotal(back)).toBe(992.4);
    expect(back.find((entry) => entry.id === 'seed-rent')?.amount).toBe(520);

    // Trimming clamps at zero rather than creating negative entries.
    const zeroFood = adjustCategoryTotal(LEDGER_SEED, 'Food', -1000);
    expect(zeroFood.some((entry) => entry.category === 'Food')).toBe(false);
    expect(categoryTotals(zeroFood).find((item) => item.category === 'Food')?.amount).toBe(0);
    expect(ledgerTotal(zeroFood)).toBeLessThan(992.4);

    // Adding to an empty category creates a clearly labelled manual adjustment.
    const added = adjustCategoryTotal(zeroFood, 'Food', 25);
    expect(added.find((entry) => entry.category === 'Food')).toMatchObject({
      description: 'Manual adjustment',
      amount: 25,
      category: 'Food',
    });
    expect(ledgerTotal(added)).toBeCloseTo(ledgerTotal(zeroFood) + 25, 2);
  });
});
