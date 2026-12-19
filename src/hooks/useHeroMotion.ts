import { useEffect, type RefObject } from 'react';
import { useReducedMotion } from './useReducedMotion';
import { usePageActivity } from './usePageActivity';

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Hero-only rAF motion. Pointer listeners exist only while the Hero intersects
 * the viewport, and nothing is attached at all when reduced motion is requested.
 * Outputs CSS custom properties consumed by transforms/opacity only.
 */
export function useHeroMotion(ref: RefObject<HTMLElement | null>): void {
  const reduced = useReducedMotion();
  const pageActive = usePageActivity();

  // Initialize once; deactivating for a background tab must never reset scroll progress.
  useEffect(() => {
    const hero = ref.current;
    if (!hero) return undefined;
    hero.style.setProperty('--hero-progress', '0');
    hero.style.setProperty('--mx', '0');
    hero.style.setProperty('--my', '0');
    return undefined;
  }, [ref]);

  useEffect(() => {
    const hero = ref.current;
    if (!hero || reduced || !pageActive || typeof IntersectionObserver === 'undefined') return undefined;

    let visible = false;
    let frame: number | null = null;
    let scrollFrame: number | null = null;
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };

    const renderPointer = () => {
      frame = null;
      current.x += (target.x - current.x) * 0.14;
      current.y += (target.y - current.y) * 0.14;
      hero.style.setProperty('--mx', current.x.toFixed(3));
      hero.style.setProperty('--my', current.y.toFixed(3));
      if (Math.abs(target.x - current.x) > 0.002 || Math.abs(target.y - current.y) > 0.002) {
        frame = requestAnimationFrame(renderPointer);
      }
    };

    const schedulePointer = () => {
      if (frame === null) frame = requestAnimationFrame(renderPointer);
    };

    const updateScroll = () => {
      scrollFrame = null;
      const rect = hero.getBoundingClientRect();
      const progress = clamp(-rect.top / Math.max(rect.height * 0.82, 1), 0, 1);
      hero.style.setProperty('--hero-progress', progress.toFixed(4));
    };

    const onScroll = () => {
      if (scrollFrame === null) scrollFrame = requestAnimationFrame(updateScroll);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = hero.getBoundingClientRect();
      target.x = clamp(((event.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1, -1, 1);
      target.y = clamp(((event.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1, -1, 1);
      schedulePointer();
    };

    const onPointerLeave = () => {
      target.x = 0;
      target.y = 0;
      schedulePointer();
    };

    const activate = () => {
      if (visible) return;
      visible = true;
      window.addEventListener('scroll', onScroll, { passive: true });
      hero.addEventListener('pointermove', onPointerMove, { passive: true });
      hero.addEventListener('pointerleave', onPointerLeave);
      updateScroll();
    };

    const deactivate = () => {
      if (!visible) return;
      visible = false;
      window.removeEventListener('scroll', onScroll);
      hero.removeEventListener('pointermove', onPointerMove);
      hero.removeEventListener('pointerleave', onPointerLeave);
      target.x = 0;
      target.y = 0;
      if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
      if (scrollFrame !== null) {
        cancelAnimationFrame(scrollFrame);
        scrollFrame = null;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) activate();
        else deactivate();
      },
      { threshold: 0.02 },
    );
    observer.observe(hero);

    return () => {
      observer.disconnect();
      deactivate();
      if (frame !== null) cancelAnimationFrame(frame);
      if (scrollFrame !== null) cancelAnimationFrame(scrollFrame);
    };
  }, [ref, reduced, pageActive]);
}
