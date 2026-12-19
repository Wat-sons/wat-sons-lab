import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useGlobalShortcuts } from '../hooks/useGlobalShortcuts';

interface SiteContextValue {
  paletteOpen: boolean;
  openPalette: (trigger?: HTMLElement | null) => void;
  closePalette: (restoreFocus?: boolean) => void;
  togglePalette: () => void;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);
  const openRef = useRef(paletteOpen);
  openRef.current = paletteOpen;

  const restoreFocus = useCallback(() => {
    window.requestAnimationFrame(() => {
      const trigger = triggerRef.current;
      if (trigger && trigger.isConnected && trigger.getClientRects().length > 0) {
        trigger.focus({ preventScroll: true });
        return;
      }
      const fallback = document.querySelector<HTMLElement>('[data-palette-trigger]');
      fallback?.focus({ preventScroll: true });
    });
  }, []);

  const openPalette = useCallback((trigger?: HTMLElement | null) => {
    const active = document.activeElement;
    triggerRef.current =
      trigger ?? (active instanceof HTMLElement && active !== document.body ? active : null);
    setPaletteOpen(true);
  }, []);

  const closePalette = useCallback(
    (restore = true) => {
      setPaletteOpen(false);
      if (restore) restoreFocus();
    },
    [restoreFocus],
  );

  const togglePalette = useCallback(() => {
    if (openRef.current) closePalette(true);
    else openPalette();
  }, [closePalette, openPalette]);

  useGlobalShortcuts({ onTogglePalette: togglePalette });

  const value = useMemo(
    () => ({ paletteOpen, openPalette, closePalette, togglePalette }),
    [paletteOpen, openPalette, closePalette, togglePalette],
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite(): SiteContextValue {
  const value = useContext(SiteContext);
  if (!value) throw new Error('useSite must be used inside SiteProvider');
  return value;
}
