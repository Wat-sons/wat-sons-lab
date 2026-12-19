import { useCallback, useEffect, useRef, useState } from 'react';

function readValue<T>(key: string, fallback: T, sanitize: (value: unknown, fallback: T) => T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return sanitize(JSON.parse(raw) as unknown, fallback);
  } catch {
    return fallback;
  }
}

export function usePersistentState<T>(
  key: string,
  fallback: T,
  sanitize: (value: unknown, fallback: T) => T,
): [T, (value: T | ((previous: T) => T)) => void, () => void] {
  const sanitizeRef = useRef(sanitize);
  sanitizeRef.current = sanitize;
  const fallbackRef = useRef(fallback);
  fallbackRef.current = fallback;

  const [state, setState] = useState<T>(() => readValue(key, fallback, sanitize));

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch {
      /* Private browsing / disabled storage: the demo still works for this visit. */
    }
  }, [key, state]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== key) return;
      if (event.newValue === null) {
        setState(fallbackRef.current);
        return;
      }
      try {
        setState(sanitizeRef.current(JSON.parse(event.newValue) as unknown, fallbackRef.current));
      } catch {
        /* Ignore malformed writes from other tabs. */
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key]);

  const set = useCallback(
    (value: T | ((previous: T) => T)) => {
      setState((previous) => (typeof value === 'function' ? (value as (p: T) => T)(previous) : value));
    },
    [],
  );

  const reset = useCallback(() => {
    setState(fallbackRef.current);
  }, []);

  return [state, set, reset];
}
