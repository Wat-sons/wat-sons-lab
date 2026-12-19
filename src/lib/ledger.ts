import type { Locale } from '../i18n/locale';

export type LedgerCategory = 'Food' | 'Transit' | 'Studio' | 'Materials' | 'Culture';

export interface LedgerEntry {
  id: string;
  description: string;
  amount: number;
  category: LedgerCategory;
  seed?: boolean;
}

export interface LedgerDraft {
  description: string;
  amount: string;
  category: LedgerCategory;
}

export interface LedgerDraftErrors {
  description?: string;
  amount?: string;
  category?: string;
}

export interface CategoryTotal {
  category: LedgerCategory;
  amount: number;
  share: number;
  count: number;
}

export const LEDGER_CATEGORIES: readonly LedgerCategory[] = [
  'Food',
  'Transit',
  'Studio',
  'Materials',
  'Culture',
] as const;

/**
 * Display labels only. The category ids above (which double as stored values)
 * never change, so existing localStorage data and select option values stay
 * compatible in both locales.
 */
export const LEDGER_CATEGORY_LABELS: Record<Locale, Record<LedgerCategory, string>> = {
  en: {
    Food: 'Food',
    Transit: 'Transit',
    Studio: 'Studio',
    Materials: 'Materials',
    Culture: 'Culture',
  },
  zh: {
    Food: '餐饮',
    Transit: '交通',
    Studio: '工作室',
    Materials: '材料',
    Culture: '文化',
  },
};

export function getLedgerCategoryLabel(category: LedgerCategory, locale: Locale = 'en'): string {
  return LEDGER_CATEGORY_LABELS[locale][category] ?? category;
}

export const LEDGER_BUDGET = 1500;
export const LEDGER_ADJUST_STEP = 10;
export const LEDGER_WEEK_LABEL = '14—20 Dec 2026';
export const LEDGER_STORAGE_KEY = 'wat-ledger-demo-v1';

/** Localized display label for the sample week; the stored data has no date. */
export const LEDGER_WEEK_LABELS: Record<Locale, string> = {
  en: LEDGER_WEEK_LABEL,
  zh: '2026年12月14—20日',
};

export function getLedgerWeekLabel(locale: Locale = 'en'): string {
  return LEDGER_WEEK_LABELS[locale];
}

export const LEDGER_SEED: readonly LedgerEntry[] = [
  { id: 'seed-rent', description: 'Studio rent', amount: 520, category: 'Studio', seed: true },
  { id: 'seed-market', description: 'Market run', amount: 186.4, category: 'Food', seed: true },
  { id: 'seed-metro', description: 'Metro card', amount: 100, category: 'Transit', seed: true },
  { id: 'seed-paper', description: 'Paper & ink', amount: 84, category: 'Materials', seed: true },
  { id: 'seed-lunch', description: 'Lunch, Tuesday', amount: 42, category: 'Food', seed: true },
  { id: 'seed-film', description: 'Film screening', amount: 60, category: 'Culture', seed: true },
] as const;

/** Chinese display descriptions for the untouched sample entries, keyed by seed id. */
const LEDGER_SEED_ZH: Record<string, string> = {
  'seed-rent': '工作室房租',
  'seed-market': '食材采购',
  'seed-metro': '地铁卡',
  'seed-paper': '纸张与墨水',
  'seed-lunch': '周二午餐',
  'seed-film': '电影放映',
};

/**
 * Display-only translation. Stored entries (and the seed baseline used by
 * `isSeedLedger`, totals and localStorage) keep their original descriptions;
 * only entries that still match an untouched sample row are shown translated.
 * Anything the visitor typed is returned exactly as written.
 */
export function localizeLedgerEntry(entry: LedgerEntry, locale: Locale = 'en'): LedgerEntry {
  if (locale === 'en') return entry;
  if (entry.description === 'Manual adjustment') {
    return { ...entry, description: '手动调整' };
  }
  const seed = LEDGER_SEED.find((item) => item.id === entry.id && item.description === entry.description);
  const description = seed ? LEDGER_SEED_ZH[seed.id] : undefined;
  return description === undefined ? entry : { ...entry, description };
}

/**
 * Adjust a category total by a fixed amount without creating a separate budget entity.
 * Positive deltas extend the last entry in the category (or add a labelled adjustment when
 * the category has none); negative deltas trim from the last entry backwards and clamp at ¥0.
 * The caller persists the returned list, so reset / localStorage keep working unchanged.
 */
export function adjustCategoryTotal(
  entries: readonly LedgerEntry[],
  category: LedgerCategory,
  delta: number,
): LedgerEntry[] {
  if (!Number.isFinite(delta) || delta === 0) return entries.map((entry) => ({ ...entry }));
  const next: LedgerEntry[] = entries.map((entry) => ({ ...entry }));
  let remaining = roundMoney(delta);

  if (remaining > 0) {
    const target = [...next].reverse().find((entry) => entry.category === category);
    if (target) {
      target.amount = roundMoney(target.amount + remaining);
    } else {
      next.push({
        id: `entry-adjust-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        description: 'Manual adjustment',
        amount: remaining,
        category,
      });
    }
    return next;
  }

  for (let index = next.length - 1; index >= 0 && remaining < 0; index -= 1) {
    const entry = next[index];
    if (entry.category !== category) continue;
    const take = Math.min(entry.amount, -remaining);
    entry.amount = roundMoney(entry.amount - take);
    remaining = roundMoney(remaining + take);
  }
  return next.filter((entry) => entry.amount > 0);
}

export const EMPTY_LEDGER_DRAFT: LedgerDraft = {
  description: '',
  amount: '',
  category: 'Food',
};

const LEDGER_MESSAGES = {
  en: {
    descriptionRequired: 'Add a short description.',
    descriptionTooShort: 'Use at least two characters.',
    descriptionTooLong: 'Keep the description under 42 characters.',
    amountRequired: 'Enter an amount.',
    amountFormat: 'Use a positive number with up to two decimals.',
    amountMin: 'Amount must be above ¥0.',
    amountMax: 'Keep a single demo entry under ¥100,000.',
    categoryInvalid: 'Choose a category from the list.',
    invalidEntry: 'Cannot create an invalid ledger entry.',
  },
  zh: {
    descriptionRequired: '请填写简短描述。',
    descriptionTooShort: '至少输入两个字符。',
    descriptionTooLong: '描述请控制在 42 个字符以内。',
    amountRequired: '请输入金额。',
    amountFormat: '请输入正数，最多保留两位小数。',
    amountMin: '金额必须大于 ¥0。',
    amountMax: '单笔演示账目请控制在 ¥100,000 以内。',
    categoryInvalid: '请从列表中选择类别。',
    invalidEntry: '无法创建无效的账目。',
  },
} as const;

export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatCny(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return `¥${safe.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function ledgerTotal(entries: readonly { amount: number }[]): number {
  return roundMoney(entries.reduce((sum, entry) => sum + (Number.isFinite(entry.amount) ? entry.amount : 0), 0));
}

export function categoryTotals(entries: readonly LedgerEntry[]): CategoryTotal[] {
  const total = ledgerTotal(entries);
  return LEDGER_CATEGORIES.map((category) => {
    const matching = entries.filter((entry) => entry.category === category);
    const amount = ledgerTotal(matching);
    return {
      category,
      amount,
      share: total > 0 ? amount / total : 0,
      count: matching.length,
    };
  });
}

export function validateLedgerDraft(draft: LedgerDraft, locale: Locale = 'en'): LedgerDraftErrors {
  const messages = LEDGER_MESSAGES[locale];
  const errors: LedgerDraftErrors = {};
  const description = draft.description.trim();
  if (!description) errors.description = messages.descriptionRequired;
  else if (description.length < 2) errors.description = messages.descriptionTooShort;
  else if (description.length > 42) errors.description = messages.descriptionTooLong;

  const amountText = draft.amount.trim();
  if (!amountText) {
    errors.amount = messages.amountRequired;
  } else if (!/^\d+(\.\d{1,2})?$/.test(amountText)) {
    errors.amount = messages.amountFormat;
  } else {
    const amount = Number(amountText);
    if (!Number.isFinite(amount) || amount <= 0) errors.amount = messages.amountMin;
    else if (amount > 100000) errors.amount = messages.amountMax;
  }

  if (!LEDGER_CATEGORIES.includes(draft.category)) {
    errors.category = messages.categoryInvalid;
  }
  return errors;
}

export function hasDraftErrors(errors: LedgerDraftErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function createEntryFromDraft(draft: LedgerDraft, id: string, locale: Locale = 'en'): LedgerEntry {
  const errors = validateLedgerDraft(draft, locale);
  if (hasDraftErrors(errors)) {
    throw new Error(LEDGER_MESSAGES[locale].invalidEntry);
  }
  return {
    id,
    description: draft.description.trim(),
    amount: roundMoney(Number(draft.amount.trim())),
    category: draft.category,
  };
}

export function budgetState(entries: readonly LedgerEntry[]): {
  total: number;
  budget: number;
  remaining: number;
  ratio: number;
  overBudget: boolean;
} {
  const total = ledgerTotal(entries);
  const remaining = roundMoney(LEDGER_BUDGET - total);
  return {
    total,
    budget: LEDGER_BUDGET,
    remaining,
    ratio: Math.min(1, total / LEDGER_BUDGET),
    overBudget: total > LEDGER_BUDGET,
  };
}

export function sanitizeLedgerEntries(value: unknown): LedgerEntry[] {
  if (!Array.isArray(value)) return LEDGER_SEED.map((entry) => ({ ...entry }));
  const cleaned: LedgerEntry[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== 'object') continue;
    const item = raw as Partial<LedgerEntry>;
    if (
      typeof item.id === 'string' &&
      typeof item.description === 'string' &&
      item.description.trim().length > 0 &&
      typeof item.amount === 'number' &&
      Number.isFinite(item.amount) &&
      item.amount > 0 &&
      typeof item.category === 'string' &&
      LEDGER_CATEGORIES.includes(item.category as LedgerCategory)
    ) {
      cleaned.push({
        id: item.id,
        description: item.description.trim().slice(0, 42),
        amount: roundMoney(item.amount),
        category: item.category as LedgerCategory,
      });
    }
  }
  return cleaned;
}

export function isSeedLedger(entries: readonly LedgerEntry[]): boolean {
  if (entries.length !== LEDGER_SEED.length) return false;
  return LEDGER_SEED.every((seed) => {
    const found = entries.find((entry) => entry.id === seed.id);
    return found && found.amount === seed.amount && found.description === seed.description && found.category === seed.category;
  });
}
