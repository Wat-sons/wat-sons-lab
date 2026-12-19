import { useEffect } from 'react';

let lockCount = 0;

export function useScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked) return undefined;
    lockCount += 1;
    document.documentElement.classList.add('is-scroll-locked');
    return () => {
      lockCount = Math.max(0, lockCount - 1);
      if (lockCount === 0) document.documentElement.classList.remove('is-scroll-locked');
    };
  }, [locked]);
}
