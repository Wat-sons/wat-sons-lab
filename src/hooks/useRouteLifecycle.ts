import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Keeps cross-page navigation predictable inside the SPA:
 * - a pathname change without a hash resets scroll to the top of the new page;
 * - focus moves to the new page's <main> (labelled region) so keyboard and screen
 *   reader users do not lose their place when the old page unmounts;
 * - if a modal dialog is already taking focus (e.g. returning straight to a case file),
 *   its own focus management wins;
 * - hash destinations keep the page's own scroll target and are not forced to the top.
 *
 * Theme lives above the router and is never touched here, so it survives every route.
 */
export function useRouteLifecycle(): void {
  const location = useLocation();
  const previousPathname = useRef(location.pathname);
  const hasMounted = useRef(false);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      previousPathname.current = location.pathname;
      return undefined;
    }
    if (previousPathname.current === location.pathname) return undefined;
    previousPathname.current = location.pathname;

    const hasHash = Boolean(location.hash && location.hash !== '#');
    const frame = requestAnimationFrame(() => {
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      if (!hasHash) window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      const main = document.getElementById('main');
      main?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [location.pathname, location.hash]);
}
