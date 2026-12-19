import { useCallback, useEffect, useRef, type ReactNode } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface MagneticProps {
  children: ReactNode;
  strength?: number;
  className?: string;
}

/**
 * A deliberately restrained magnetic wrapper. The pointer moves the child by at
 * most 4px; coarse pointers and reduced-motion users get no displacement.
 */
export function Magnetic({ children, strength = 4, className = '' }: MagneticProps) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const frameRef = useRef<number | null>(null);
  const reduced = useReducedMotion();

  const reset = useCallback(() => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    const node = wrapRef.current;
    if (node) {
      node.style.setProperty('--magnet-x', '0px');
      node.style.setProperty('--magnet-y', '0px');
    }
  }, []);

  useEffect(() => {
    if (reduced) reset();
    return reset;
  }, [reduced, reset]);

  const onPointerMove = (event: React.PointerEvent<HTMLSpanElement>) => {
    if (reduced || event.pointerType === 'touch') return;
    const node = wrapRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const limit = Math.min(4, Math.max(0, strength));
    const x = Math.max(-limit, Math.min(limit, (dx / Math.max(rect.width, 1)) * limit * 2.2));
    const y = Math.max(-limit, Math.min(limit, (dy / Math.max(rect.height, 1)) * limit * 2.2));
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      node.style.setProperty('--magnet-x', `${x.toFixed(2)}px`);
      node.style.setProperty('--magnet-y', `${y.toFixed(2)}px`);
      frameRef.current = null;
    });
  };

  return (
    <span
      ref={wrapRef}
      className={`magnetic ${className}`.trim()}
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
      onBlur={reset}
    >
      {children}
    </span>
  );
}
