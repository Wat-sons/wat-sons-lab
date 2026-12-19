import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type Locale = 'en' | 'zh';

export const LOCALE_STORAGE_KEY = 'wat-locale';
export const LOCALE_META: Record<Locale, { htmlLang: string; label: string; switchLabel: string; title: string }> = {
  en: {
    htmlLang: 'en',
    label: 'EN',
    switchLabel: 'Switch to Chinese',
    title: 'WAT—SONS / LAB — Ideas into systems',
  },
  zh: {
    htmlLang: 'zh-CN',
    label: '中',
    switchLabel: '切换到英文',
    title: 'WAT—SONS / LAB — 把想法做成系统',
  },
};

export function isLocale(value: unknown): value is Locale {
  return value === 'en' || value === 'zh';
}

export function readSavedLocale(): Locale | null {
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return isLocale(saved) ? saved : null;
  } catch {
    return null;
  }
}

/** Saved choice wins; otherwise a Chinese browser starts in Chinese, everyone else in English. */
export function detectLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  const saved = readSavedLocale();
  if (saved) return saved;
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  return languages.some((language) => /^zh(?:-|$)/i.test(language ?? '')) ? 'zh' : 'en';
}

interface LocaleContextValue {
  locale: Locale;
  isZh: boolean;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

function writeLocale(locale: Locale): void {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Storage can be unavailable in private modes; the in-memory choice still works.
  }
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    if (typeof document !== 'undefined' && isLocale(document.documentElement.dataset.locale)) {
      return document.documentElement.dataset.locale;
    }
    return detectLocale();
  });

  useEffect(() => {
    const meta = LOCALE_META[locale];
    document.documentElement.lang = meta.htmlLang;
    document.documentElement.dataset.locale = locale;
    document.documentElement.style.setProperty('--locale-font', locale === 'zh' ? '1' : '0');
  }, [locale]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== LOCALE_STORAGE_KEY || !isLocale(event.newValue)) return;
      setLocaleState(event.newValue);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    writeLocale(next);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((previous) => {
      const next: Locale = previous === 'zh' ? 'en' : 'zh';
      writeLocale(next);
      return next;
    });
  }, []);

  const value = useMemo<LocaleContextValue>(
    () => ({ locale, isZh: locale === 'zh', setLocale, toggleLocale }),
    [locale, setLocale, toggleLocale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const value = useContext(LocaleContext);
  if (!value) throw new Error('useLocale must be used inside LocaleProvider');
  return value;
}

type Widen<T> = T extends string
  ? string
  : T extends number
    ? number
    : T extends boolean
      ? boolean
      : T extends readonly (infer U)[]
        ? Widen<U>[]
        : T extends (...args: infer A) => infer R
          ? (...args: A) => Widen<R>
          : T extends object
            ? { -readonly [K in keyof T]: Widen<T[K]> }
            : T;

/**
 * Pick the matching copy tree for the active locale. The return type is a widened
 * view of the English tree, so `as const` copy objects with translated literals
 * remain assignable and mutable local state (e.g. setWord) accepts either locale.
 */
export function useLocalized<C extends { en: unknown; zh: unknown }>(copy: C): Widen<C['en']> {
  const { locale } = useLocale();
  return copy[locale] as Widen<C['en']>;
}

/** Pure helpers can pick strings without React. */
export function pickLocale<T>(locale: Locale, en: T, zh: T): T {
  return locale === 'zh' ? zh : en;
}
