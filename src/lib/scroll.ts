export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function scrollToSection(id: string, options: { smooth?: boolean } = {}): boolean {
  const target = document.getElementById(id);
  if (!target) return false;
  const smooth = options.smooth ?? !prefersReducedMotion();
  target.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  const next = `${window.location.pathname}${window.location.search}#${id}`;
  window.history.replaceState(window.history.state, '', next);
  return true;
}

export function scrollToTop(options: { smooth?: boolean } = {}): void {
  const smooth = options.smooth ?? !prefersReducedMotion();
  window.scrollTo({ top: 0, left: 0, behavior: smooth ? 'smooth' : 'auto' });
  window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}`);
}
