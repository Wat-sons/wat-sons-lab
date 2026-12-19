import { useEffect, useRef, useState, type RefObject } from 'react';
import { usePageActivity } from './usePageActivity';
import { useReducedMotion } from './useReducedMotion';

export type CursorState = 'default' | 'link' | 'project' | 'hidden';

const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';
const COARSE_POINTER_QUERY = '(pointer: coarse)';

function stateFromTarget(target: EventTarget | null): CursorState {
  if (!(target instanceof Element)) return 'default';
  if (target.closest('button:disabled, input:disabled, select:disabled, textarea:disabled, [aria-disabled="true"]')) {
    // Let the native not-allowed cursor communicate the disabled state.
    return 'hidden';
  }
  if (target.closest('input, textarea, [contenteditable="true"]')) return 'hidden';
  const explicit = target.closest<HTMLElement>('[data-cursor]')?.dataset.cursor;
  if (explicit === 'project' || explicit === 'link' || explicit === 'hidden') return explicit;
  if (explicit === 'default') return 'default';
  if (target.closest('a, button, [role="button"], label, summary, select')) return 'link';
  return 'default';
}

export interface CustomCursorApi {
  enabled: boolean;
  cursorState: CursorState;
  pressed: boolean;
  reduced: boolean;
  positionRef: RefObject<HTMLDivElement | null>;
  labelRef: RefObject<HTMLSpanElement | null>;
}

/**
 * One unified cursor controller for the whole site.
 *
 * - Only detects `(hover: hover) and (pointer: fine)` when no coarse pointer is present;
 *   touch-first devices therefore never get a custom cursor or a hidden native cursor.
 * - Owns the pointer state machine (default / link / project / hidden) and the pressed state.
 * - One shared `.cursor__positioner` is moved via a single transform. The dot and ring
 *   are children of that same origin, so they are concentric by construction in every
 *   state (no trailing interpolation, no state-dependent translation drift).
 * - `prefers-reduced-motion` removes state scaling transitions as well.
 */
export function useCustomCursor(): CustomCursorApi {
  const [enabled, setEnabled] = useState(false);
  // Hidden until the first real pointer movement, so a ring never sits at the page corner.
  const [cursorState, setCursorState] = useState<CursorState>('hidden');
  const [pressed, setPressed] = useState(false);
  const positionRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const pageActive = usePageActivity();
  const pageActiveRef = useRef(pageActive);
  pageActiveRef.current = pageActive;
  const stateRef = useRef<CursorState>('hidden');
  stateRef.current = cursorState;

  useEffect(() => {
    if (!pageActive) {
      stateRef.current = 'hidden';
      setCursorState('hidden');
      setPressed(false);
    }
  }, [pageActive]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const fine = window.matchMedia(FINE_POINTER_QUERY);
    const coarse = window.matchMedia(COARSE_POINTER_QUERY);
    const update = () => setEnabled(fine.matches && !coarse.matches);
    update();
    fine.addEventListener('change', update);
    coarse.addEventListener('change', update);
    return () => {
      fine.removeEventListener('change', update);
      coarse.removeEventListener('change', update);
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('has-custom-cursor');
      return undefined;
    }
    document.documentElement.classList.add('has-custom-cursor');

    const positioner = positionRef.current;
    const label = labelRef.current;
    if (!positioner || !label) {
      return () => document.documentElement.classList.remove('has-custom-cursor');
    }

    const setPosition = (x: number, y: number) => {
      positioner.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const setState = (next: CursorState) => {
      if (stateRef.current === next) return;
      stateRef.current = next;
      setCursorState(next);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || !pageActiveRef.current) return;
      setPosition(event.clientX, event.clientY);
      setState(stateFromTarget(event.target));
    };

    const onPointerOver = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || !pageActiveRef.current) return;
      const next = stateFromTarget(event.target);
      if (next === 'project') label.textContent = 'OPEN';
      else if (next === 'link') label.textContent = 'GO';
      setState(next);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== 'touch' && pageActiveRef.current) setPressed(true);
    };
    const onPointerUp = () => setPressed(false);
    const onLeave = () => {
      setPressed(false);
      setState('hidden');
    };
    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || !pageActiveRef.current) return;
      setPosition(event.clientX, event.clientY);
      setState(stateFromTarget(event.target));
    };
    const onBlur = () => {
      setPressed(false);
      onLeave();
    };
    const onVisibility = () => {
      if (document.hidden) onLeave();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerover', onPointerOver, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    document.documentElement.addEventListener('pointerenter', onEnter);
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerover', onPointerOver);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.documentElement.removeEventListener('pointerenter', onEnter);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibility);
      document.documentElement.classList.remove('has-custom-cursor');
    };
  }, [enabled]);

  return { enabled, cursorState, pressed, reduced, positionRef, labelRef };
}
