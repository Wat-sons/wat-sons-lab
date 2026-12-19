import { useEffect, useRef } from 'react';

interface GlobalShortcutOptions {
  onTogglePalette: () => void;
}

/**
 * Global keyboard shortcuts owned in one place. Ctrl+K / Command+K is the only
 * global chord: it works from inputs and textareas (and calls preventDefault so
 * the browser/input never receives a stray "k"), ignores IME composition and
 * key repeat, and does not fire when another handler already claimed the event.
 *
 * Contextual shortcuts (e.g. "/" to focus the index search, arrows/Enter inside
 * the palette, Escape inside the top dialog) live with their owning component
 * and explicitly ignore inputs/dialogs. Nothing else binds document-wide keys.
 */
export function useGlobalShortcuts({ onTogglePalette }: GlobalShortcutOptions): void {
  const toggleRef = useRef(onTogglePalette);
  toggleRef.current = onTogglePalette;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.isComposing || event.keyCode === 229) return;
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      if (event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      if (event.repeat) return;
      toggleRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
