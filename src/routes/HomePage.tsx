import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { FieldNotes } from '../components/FieldNotes';
import { Experiments } from '../components/Experiments';
import { Hero } from '../components/Hero';
import { ProjectDetailLayer } from '../components/ProjectDetailLayer';
import { ProjectIndex } from '../components/ProjectIndex';
import { SelectedWorks } from '../components/SelectedWorks';
import { SiteFooter } from '../components/SiteFooter';
import { SiteHeader } from '../components/SiteHeader';
import { useSite } from '../context/SiteContext';
import { useUiCopy } from '../i18n/copy';
import { useLocale } from '../i18n/locale';
import { getProjectBySlug } from '../i18n/projectCopy';
import {
  DEFAULT_FILTERS,
  buildHomeSearch,
  parseFilters,
  parseProjectSlug,
  type FilterState,
} from '../lib/urlState';
import { SECTIONS, type PageSection } from '../data/sections';
import type { Project } from '../data/projects';
import { useActiveSection } from '../hooks/useActiveSection';
import { prefersReducedMotion, scrollToSection, scrollToTop } from '../lib/scroll';

const SECTION_IDS = SECTIONS.map((section) => section.id);

export function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const { openPalette } = useSite();
  const c = useUiCopy();
  const { locale } = useLocale();
  // Local filter state is the immediate source of truth and is mirrored into the URL.
  // React Router updates can be transition-scheduled; reading the controlled input back
  // from a lagging URL update drops fast keystrokes. Only browser back/forward (popstate)
  // writes an external URL state back into local filters.
  const [filters, setFilters] = useState<FilterState>(() => parseFilters(searchParams));
  const project = useMemo(() => {
    const base = parseProjectSlug(searchParams);
    return base ? getProjectBySlug(base.id, locale) : undefined;
  }, [searchParams, locale]);
  const activeSection = useActiveSection(SECTION_IDS, !project);
  const mountedRef = useRef(false);
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    document.title = c.meta.homeTitle;
  }, [c.meta.homeTitle]);

  useEffect(() => {
    const onPopState = () => {
      const fromUrl = parseFilters(new URLSearchParams(window.location.search));
      setFilters((previous) =>
        previous.category === fromUrl.category &&
        previous.query === fromUrl.query &&
        previous.type === fromUrl.type &&
        previous.legacyKind === fromUrl.legacyKind
          ? previous
          : fromUrl,
      );
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Old bookmarks used ?project=flighty. Resolve the real project, then canonicalise the URL.
  useEffect(() => {
    const raw = searchParams.get('project');
    if (!project || !raw || raw === project.id) return;
    const search = buildHomeSearch({
      category: filters.category,
      type: filters.type,
      legacyKind: filters.legacyKind,
      query: filters.query,
      project: project.id,
    });
    setSearchParams(search, { replace: true });
  }, [project, searchParams, filters, setSearchParams]);

  useEffect(() => {
    const hash = location.hash.replace(/^#/, '');
    if (!hash || !SECTION_IDS.includes(hash as PageSection['id'])) {
      mountedRef.current = true;
      return undefined;
    }
    const behavior: ScrollBehavior =
      mountedRef.current && !prefersReducedMotion() ? 'smooth' : 'auto';
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior, block: 'start' });
      });
    });
    mountedRef.current = true;
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [location.hash]);

  const navigateSection = useCallback((id: PageSection['id']) => {
    scrollToSection(id);
  }, []);

  const backToTop = useCallback(() => {
    scrollToTop();
  }, []);

  const changeFilters = useCallback(
    (patch: Partial<FilterState>) => {
      const next: FilterState = { ...filters, ...patch };
      if ('type' in patch || 'legacyKind' in patch) {
        if ('type' in patch) next.legacyKind = undefined;
      }
      setFilters(next);
      const search = buildHomeSearch({
        category: next.category,
        type: next.type,
        legacyKind: next.legacyKind,
        query: next.query,
      });
      setSearchParams(search, { replace: true });
    },
    [filters, setSearchParams],
  );

  const clearFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setSearchParams('', { replace: true });
  }, [setSearchParams]);

  const openProject = useCallback(
    (slug: Project['id'], trigger: HTMLElement | null) => {
      triggerRef.current =
        trigger ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
      const search = buildHomeSearch({
        category: filters.category,
        type: filters.type,
        legacyKind: filters.legacyKind,
        query: filters.query,
        project: slug,
      });
      // Push a history entry: browser Back closes the case file, Forward reopens it.
      setSearchParams(search);
    },
    [filters, setSearchParams],
  );

  const closeProject = useCallback(() => {
    triggerRef.current = null;
    const search = buildHomeSearch({
      category: filters.category,
      type: filters.type,
      legacyKind: filters.legacyKind,
      query: filters.query,
    });
    setSearchParams(search, { replace: true });
  }, [filters, setSearchParams]);

  const selectProject = useCallback(
    (slug: Project['id']) => {
      const search = buildHomeSearch({
        category: filters.category,
        type: filters.type,
        legacyKind: filters.legacyKind,
        query: filters.query,
        project: slug,
      });
      setSearchParams(search);
    },
    [filters, setSearchParams],
  );

  const exploreIndex = useCallback(() => {
    scrollToSection('index');
  }, []);

  return (
    <>
      <div className="page-home" inert={project ? true : undefined}>
        <SiteHeader
          variant="home"
          activeSection={activeSection}
          onNavigateSection={navigateSection}
        />
        <main id="main" tabIndex={-1}>
          <Hero
            onExplore={() => scrollToSection('work')}
            onOpenPalette={(trigger) => openPalette(trigger)}
          />
          <SelectedWorks
            filters={filters}
            onOpenProject={openProject}
            onExploreIndex={exploreIndex}
          />
          <ProjectIndex
            filters={filters}
            onChangeFilters={changeFilters}
            onClearFilters={clearFilters}
            onOpenProject={openProject}
            onOpenPalette={(trigger) => openPalette(trigger)}
          />
          <Experiments filters={filters} onOpenProject={openProject} />
          <FieldNotes />
          <SiteFooter
            onBackToTop={backToTop}
            onNavigateSection={navigateSection}
            onOpenPalette={(trigger) => openPalette(trigger)}
          />
        </main>
      </div>
      <ProjectDetailLayer
        project={project}
        onClose={closeProject}
        onSelectProject={selectProject}
        returnFocus={triggerRef.current}
      />
    </>
  );
}
