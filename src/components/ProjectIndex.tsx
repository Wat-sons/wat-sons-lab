import { useEffect, useMemo, useRef } from 'react';
import {
  getCategories,
  getCategoryById,
  type CategoryId,
} from '../data/categories';
import { type Project } from '../data/projects';
import { useUiCopy } from '../i18n/copy';
import { getProjects } from '../i18n/projectCopy';
import { projectStatusLabel } from '../i18n/projectLabels';
import { useLocale } from '../i18n/locale';
import {
  describeEmptyResult,
  filterProjects,
} from '../lib/filterProjects';
import type { FilterState } from '../lib/urlState';
import { buildHomeSearch, hasActiveFilters } from '../lib/urlState';
import { ArrowUpRight, CloseIcon, SearchIcon } from './Icons';
import { ProjectMark } from './ProjectMark';
import { Reveal } from './Reveal';

interface ProjectIndexProps {
  filters: FilterState;
  onChangeFilters: (patch: Partial<FilterState>) => void;
  onClearFilters: () => void;
  onOpenProject: (slug: Project['id'], trigger: HTMLElement | null) => void;
  onOpenPalette: (trigger?: HTMLElement | null) => void;
}

export function ProjectIndex({
  filters,
  onChangeFilters,
  onClearFilters,
  onOpenProject,
  onOpenPalette,
}: ProjectIndexProps) {
  const searchRef = useRef<HTMLInputElement>(null);
  const { locale } = useLocale();
  const c = useUiCopy();
  const projects = getProjects(locale);
  const categories = getCategories(locale);
  const kinds = [
    { id: 'all' as const, label: c.type.allPlural },
    { id: 'product' as const, label: c.type.productPlural },
    { id: 'tool' as const, label: c.type.toolPlural },
    { id: 'experiment' as const, label: c.type.experimentPlural },
    { id: 'archive' as const, label: c.type.archivePlural },
  ];
  const typePool = projects.filter((project) => {
    if (filters.type !== 'all') return project.type === filters.type;
    if (filters.legacyKind === 'project') return project.type === 'product' || project.type === 'tool';
    if (filters.legacyKind === 'lab') return project.type === 'experiment';
    return true;
  });
  const countForCategory = (category: CategoryId) =>
    category === 'all'
      ? typePool.length
      : typePool.filter((project) => project.category === category).length;
  const results = useMemo(() => filterProjects(projects, filters, locale), [projects, filters, locale]);
  const active = hasActiveFilters(filters);
  const categoryLabel = getCategoryById(filters.category, locale).label;
  const countText = c.index.count(results.length, projects.length);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"], [role="dialog"]')) return;
      if (document.getElementById('page')?.hasAttribute('inert')) return;
      event.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const onCategoryChange = (category: CategoryId) => {
    if (category !== filters.category) onChangeFilters({ category });
  };

  return (
    <section id="index" className="index section" aria-labelledby="index-title" tabIndex={-1}>
      <div className="container">
        <Reveal className="section__head">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__index">03</span>
              <span className="eyebrow__line" aria-hidden="true" />
              <span>{c.index.eyebrow}</span>
            </p>
            <h2 id="index-title" className="section__title">
              {c.index.titleLead}
              <span className="serif section__title-italic">{c.index.titleEm}</span>
              {c.index.titleTail}
            </h2>
          </div>
          <p className="section__lede">{c.index.lede}</p>
        </Reveal>

        <Reveal className="index__controls" delay={60}>
          <div className="index__kinds" role="group" aria-label={c.index.kindFiltersAria}>
            <span className="index__kinds-label mono">{c.index.kindLabel}</span>
            <div className="index__kinds-group">
              {kinds.map((item) => {
                const selected =
                  item.id === 'all'
                    ? filters.type === 'all' && !filters.legacyKind
                    : filters.type === item.id;
                const count =
                  item.id === 'all'
                    ? projects.length
                    : projects.filter((project) => project.type === item.id).length;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`kind-chip kind-chip--${item.id} ${selected ? 'is-active' : ''}`}
                    aria-pressed={selected}
                    onClick={() => onChangeFilters({ type: item.id })}
                    data-cursor="link"
                    data-type-filter={item.id}
                  >
                    <span>{item.label}</span>
                    <span className="kind-chip__count">{String(count).padStart(2, '0')}</span>
                  </button>
                );
              })}
            </div>
            <span className="index__kinds-note mono">
              {filters.type === 'product'
                ? c.type.productLegend
                : filters.type === 'tool'
                  ? c.type.toolLegend
                  : filters.type === 'experiment'
                    ? c.type.experimentLegend
                    : filters.type === 'archive'
                      ? c.type.archiveLegend
                      : c.index.kindsNote}
            </span>
          </div>
          <div className="index__filters" role="group" aria-label={c.index.filtersAria}>
            {categories.map((category) => {
              const selected = filters.category === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  className={`filter-chip ${selected ? 'is-active' : ''}`}
                  aria-pressed={selected}
                  onClick={() => onCategoryChange(category.id)}
                  data-cursor="link"
                  data-category={category.id}
                >
                  <span>{category.label}</span>
                  <span className="filter-chip__count">{String(countForCategory(category.id)).padStart(2, '0')}</span>
                </button>
              );
            })}
          </div>

          <div className="index__search-row">
            <div className="search-field">
              <SearchIcon size={18} className="search-field__icon" />
              <label htmlFor="index-search" className="search-field__label">
                {c.index.searchLabel}
              </label>
              <input
                ref={searchRef}
                id="index-search"
                className="search-field__input"
                type="search"
                name="q"
                value={filters.query}
                onChange={(event) => onChangeFilters({ query: event.target.value.slice(0, 80) })}
                placeholder={c.index.searchPlaceholder}
                autoComplete="off"
                spellCheck={false}
                maxLength={80}
                aria-keyshortcuts="/"
                aria-controls="index-results"
                aria-describedby="index-results-count"
              />
              {filters.query ? (
                <button
                  type="button"
                  className="search-field__clear"
                  onClick={() => {
                    onChangeFilters({ query: '' });
                    searchRef.current?.focus();
                  }}
                  aria-label={c.index.clearSearchAria}
                  data-cursor="link"
                >
                  <CloseIcon size={15} />
                </button>
              ) : (
                <span className="search-field__shortcut" aria-hidden="true">
                  <kbd className="kbd">/</kbd>
                </span>
              )}
            </div>

            <div className="index__result-meta">
              <p id="index-results-count" className="index__count" role="status" aria-live="polite" aria-atomic="true">
                {countText}
              </p>
              <button
                type="button"
                className={`index__clear ${active ? 'is-visible' : ''}`}
                onClick={onClearFilters}
                disabled={!active}
                data-cursor="link"
              >
                {c.index.clearFilters}
                <CloseIcon size={12} />
              </button>
            </div>
          </div>
        </Reveal>

        <div id="index-results" className="index__results" aria-live="polite" aria-atomic="false">
          {results.length > 0 ? (
            <div className="index__grid" key={`${filters.type}-${filters.legacyKind ?? ''}-${filters.category}`}>
              {results.map((project, index) => {
                const href = `?${buildHomeSearch({
                  category: filters.category,
                  type: filters.type,
                  legacyKind: filters.legacyKind,
                  query: filters.query,
                  project: project.id,
                })}`;
                const category = getCategoryById(project.category, locale);
                return (
                  <article
                    key={project.id}
                    className={`index-card index-card--${project.type}`}
                    data-type={project.type}
                    style={{ '--i': index } as React.CSSProperties}
                  >
                    <a
                      className="index-card__link"
                      href={href}
                      onClick={(event) => {
                        if (
                          event.metaKey ||
                          event.ctrlKey ||
                          event.shiftKey ||
                          event.altKey ||
                          event.button !== 0
                        ) {
                          return;
                        }
                        event.preventDefault();
                        onOpenProject(project.id, event.currentTarget);
                      }}
                      data-cursor="project"
                      data-project-trigger={project.id}
                    >
                      <div className="index-card__top">
                        <span className="index-card__num">{project.number}</span>
                        <span className={`kind-tag kind-tag--${project.type}`}>{c.type[project.type]}</span>
                        <span className="index-card__category">{category.label}</span>
                        <ProjectMark slug={project.id} />
                      </div>
                      <h3 className="index-card__title">{project.name}</h3>
                      {project.nameZh !== project.name ? (
                        <span className="index-card__name-zh">{project.nameZh}</span>
                      ) : null}
                      <p className="index-card__summary">{project.summary}</p>
                      <ul className="index-card__tags" aria-label={c.index.stackAria(project.name)}>
                        {project.stack.slice(0, 4).map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                      <div className="index-card__foot">
                        <span className="index-card__status">
                          <i aria-hidden="true" />
                          {projectStatusLabel(project.status, locale)} <span className="index-card__sep">/</span> {c.index.register}
                        </span>
                        {project.verified !== 'verified' ? (
                          <span className={`index-card__verified index-card__verified--${project.verified}`}>
                            {c.verification[project.verified]}
                          </span>
                        ) : null}
                        <span className="index-card__open">
                          {c.index.openFile}
                          <ArrowUpRight size={16} />
                        </span>
                      </div>
                    </a>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="index-empty" role="group" aria-labelledby="index-empty-title">
              <div className="index-empty__figure" aria-hidden="true">
                <span className="index-empty__zero">00</span>
                <span className="index-empty__cross">+</span>
                <span className="index-empty__label">{c.index.emptyFigure}</span>
              </div>
              <div className="index-empty__copy">
                <p className="eyebrow">
                  <span className="eyebrow__mark" aria-hidden="true" />
                  <span>{c.index.emptyEyebrow}</span>
                </p>
                <h3 id="index-empty-title" className="index-empty__title">
                  {c.index.emptyTitle}
                </h3>
                <p className="index-empty__text">
                  {describeEmptyResult(filters, categoryLabel, locale)}
                  {locale === 'zh' ? '' : ' '}
                  {c.index.emptyTry}
                </p>
                <div className="index-empty__actions">
                  <button type="button" className="btn btn--primary" onClick={onClearFilters} data-cursor="link">
                    {c.index.clearFilters}
                    <CloseIcon size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={(event) => onOpenPalette(event.currentTarget)}
                    data-cursor="link"
                  >
                    {c.index.openPalette}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
