import { useSyncExternalStore } from 'react';

/**
 * One shared "is this page actively on screen?" signal for background animation.
 * Pauses autonomous motion when the tab is hidden or the browser window loses focus;
 * resumes on visibility/focus (and on the next pointerdown as a safety net).
 * Also mirrors the state to `html[data-page-active]` for CSS and QA assertions.
 */
let active = true;
let attached = false;
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) listener();
}

function setActive(next: boolean): void {
  if (active === next) return;
  active = next;
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.pageActive = next ? 'true' : 'false';
  }
  emit();
}

function attach(): void {
  if (attached || typeof window === 'undefined') return;
  attached = true;
  document.documentElement.dataset.pageActive = active ? 'true' : 'false';

  window.addEventListener('blur', () => setActive(false));
  window.addEventListener('focus', () => {
    if (document.visibilityState !== 'hidden') setActive(true);
  });
  document.addEventListener('visibilitychange', () => {
    setActive(document.visibilityState !== 'hidden');
  });
  // Some embedded/webview cases restore pointer input before a focus event arrives.
  window.addEventListener(
    'pointerdown',
    () => {
      if (document.visibilityState !== 'hidden') setActive(true);
    },
    { passive: true },
  );
}

function subscribe(listener: () => void): () => void {
  attach();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): boolean {
  return active;
}

function getServerSnapshot(): boolean {
  return true;
}

export function usePageActivity(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
