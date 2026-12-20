import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { getCategories, getCategoryById, type CategoryId } from '../data/categories';
import { getSections } from '../data/sections';
import { useUiCopy } from '../i18n/copy';
import { useLocale } from '../i18n/locale';
import { getProjects } from '../i18n/projectCopy';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useScrollLock } from '../hooks/useScrollLock';
import { paletteShortcutLabel } from '../lib/platform';
import {
  buildPalette,
  paletteSummary,
  type PaletteItem,
} from '../lib/palette';
import { scrollToSection, scrollToTop } from '../lib/scroll';
import { buildHomeSearch, parseFilters, parseProjectSlug } from '../lib/urlState';
import { useTheme } from '../lib/theme';
import {
  ArrowUpRight,
  CloseIcon,
  ExternalIcon,
  ResetIcon,
  SearchIcon,
} from './Icons';

export function CommandPalette() {
  const { paletteOpen, closePalette } = useSite();
  const { theme, toggleTheme } = useTheme();
  const { locale, toggleLocale } = useLocale();
  const c = useUiCopy();
  const projects = getProjects(locale);
  const sections = getSections(locale);
  const categories = getCategories(locale);
  const location = useLocation();
  const navigate = useNavigate();
  const [rendered, setRendered] = useState(paletteOpen);
  const [closing, setClosing] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryId>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(closePalette);
  closeRef.current = closePalette;

  useScrollLock(paletteOpen);
  useFocusTrap(dialogRef, paletteOpen && rendered, () => closeRef.current());

  const model = useMemo(
    () =>
      buildPalette({
        projects,
        sections,
        filters: { category, query, type: 'all' },
        theme,
        locale,
      }),
    [category, query, theme, locale, projects, sections],
  );

  const safeActive = model.items.length > 0 ? Math.min(activeIndex, model.items.length - 1) : -1;
  const activeId = safeActive >= 0 ? `palette-option-${safeActive}` : undefined;

  useEffect(() => {
    if (paletteOpen) {
      setRendered(true);
      setClosing(false);
      setQuery('');
      setCategory('all');
      setActiveIndex(0);
      return undefined;
    }
    if (!rendered) return undefined;
    setClosing(true);
    const timeout = window.setTimeout(() => {
      setRendered(false);
      setClosing(false);
    }, 170);
    return () => window.clearTimeout(timeout);
    // `rendered` is intentionally read at close time; adding it would restart the close timer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paletteOpen]);

  useEffect(() => {
    if (!paletteOpen || !rendered) return undefined;
    const frame = requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [paletteOpen, rendered]);

  useEffect(() => {
    if (!rendered || safeActive < 0) return;
    const node = document.getElementById(`palette-option-${safeActive}`);
    const list = listRef.current;
    if (!node || !list) return;
    const nodeTop = node.offsetTop;
    const nodeBottom = nodeTop + node.offsetHeight;
    const viewTop = list.scrollTop;
    const viewBottom = viewTop + list.clientHeight;
    if (nodeTop < viewTop) list.scrollTop = Math.max(0, nodeTop - 44);
    else if (nodeBottom > viewBottom) list.scrollTop = nodeBottom - list.clientHeight + 18;
  }, [safeActive, rendered, model.items.length]);

  const focusInput = () => {
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  };

  const resetMenu = () => {
    setQuery('');
    setCategory('all');
    setActiveIndex(0);
    focusInput();
  };

  const execute = useCallback(
    (item: PaletteItem) => {
      const action = item.action;
      if (action.kind === 'toggle-theme') {
        toggleTheme();
        return;
      }
      if (action.kind === 'toggle-locale') {
        toggleLocale();
        return;
      }
      if (action.kind === 'open-source') {
        window.open(action.url, '_blank', 'noopener,noreferrer');
        closePalette(true);
        return;
      }
      if (action.kind === 'jump-section') {
        if (location.pathname === '/') {
          const current = parseFilters(location.search);
          const search = buildHomeSearch({
            category: current.category,
            type: current.type,
            legacyKind: current.legacyKind,
            query: current.query,
          });
          const hadProject = Boolean(parseProjectSlug(location.search));
          closePalette(false);
          if (hadProject) {
            navigate({ pathname: '/', search: search ? `?${search}` : '' }, { replace: true });
          }
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              if (action.sectionId === 'top') scrollToTop({ smooth: true });
              else scrollToSection(action.sectionId, { smooth: true });
              document.getElementById(action.sectionId)?.focus({ preventScroll: true });
            });
          });
        } else {
          closePalette(false);
          navigate({ pathname: '/', hash: `#${action.sectionId}` });
        }
        return;
      }
      const hadOpenDetail = location.pathname === '/' && Boolean(parseProjectSlug(location.search));
      closePalette(false);
      if (location.pathname === '/') {
        const current = parseFilters(location.search);
        const search = buildHomeSearch({
          category: current.category,
          type: current.type,
          legacyKind: current.legacyKind,
          query: current.query,
          project: action.slug,
        });
        // Opening from the register pushes a history entry so Back closes the case file;
        // switching from an already-open file replaces that entry.
        navigate({ pathname: '/', search: search ? `?${search}` : '' }, { replace: hadOpenDetail });
        if (hadOpenDetail) {
          requestAnimationFrame(() => {
            document.querySelector<HTMLElement>('[data-detail-close]')?.focus({ preventScroll: true });
          });
        }
      } else {
        navigate({ pathname: '/', search: `?project=${action.slug}` });
      }
    },
    [closePalette, location.pathname, location.search, navigate, toggleTheme],
  );

  const moveActive = (delta: number) => {
    if (model.items.length === 0) return;
    setActiveIndex((previous) => {
      const current = Math.min(previous, model.items.length - 1);
      return (current + delta + model.items.length) % model.items.length;
    });
  };

  const onInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      moveActive(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      moveActive(-1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setActiveIndex(Math.max(0, model.items.length - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const item = model.items[safeActive];
      if (item) execute(item);
    }
  };

  const applyCategory = (next: CategoryId) => {
    setCategory(next);
    setActiveIndex(0);
    focusInput();
  };

  if (!rendered) return null;

  const categoryLabel = getCategoryById(category, locale).label;
  const shortcut = paletteShortcutLabel();
  const groupsWithIndex: Array<{
    meta: (typeof model.groups)[number]['meta'];
    items: Array<{ item: PaletteItem; index: number }>;
  }> = [];
  let flatIndex = 0;
  for (const group of model.groups) {
    groupsWithIndex.push({
      meta: group.meta,
      items: group.items.map((item) => ({ item, index: flatIndex++ })),
    });
  }

  return (
    <div
      className="palette-layer"
      data-state={closing ? 'closing' : 'open'}
      aria-hidden={closing ? true : undefined}
      onClick={(event) => {
        if (event.target === event.currentTarget) closePalette();
      }}
    >
      <div
        ref={dialogRef}
        className="palette"
        role="dialog"
        aria-modal="true"
        aria-labelledby="palette-title"
        tabIndex={-1}
      >
        <span className="palette__reg palette__reg--tl" aria-hidden="true">
          +
        </span>
        <span className="palette__reg palette__reg--tr" aria-hidden="true">
          +
        </span>

        <div className="palette__top">
          <div className="palette__brand">
            <span className="palette__mark" aria-hidden="true" />
            <span id="palette-title" className="palette__title">
              {c.palette.title}
            </span>
            <span className="palette__code mono">/ 00</span>
          </div>
          <div className="palette__top-tools">
            <span className="palette__esc mono" aria-hidden="true">
              <kbd className="kbd">Esc</kbd> {c.palette.escClose}
            </span>
            <button
              type="button"
              className="icon-btn palette__close"
              onClick={() => closePalette()}
              aria-label={c.palette.closeAria}
              data-cursor="link"
            >
              <CloseIcon size={18} />
            </button>
          </div>
        </div>

        <div className="palette__search">
          <SearchIcon size={24} className="palette__search-icon" />
          <input
            ref={inputRef}
            id="palette-input"
            className="palette__input"
            type="text"
            role="combobox"
            aria-expanded={rendered}
            aria-controls="palette-listbox"
            aria-autocomplete="list"
            aria-activedescendant={activeId}
            aria-label={c.palette.inputAria}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder={c.palette.placeholder}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={onInputKeyDown}
          />
          {query ? (
            <button
              type="button"
              className="palette__clear"
              onClick={() => {
                setQuery('');
                setActiveIndex(0);
                focusInput();
              }}
              aria-label={c.palette.clearSearchAria}
              data-cursor="link"
            >
              <CloseIcon size={16} />
            </button>
          ) : (
            <span className="palette__shortcut-hint" aria-hidden="true">
              <kbd className="kbd">{shortcut}</kbd>
            </span>
          )}
        </div>

        <div className="palette__filters" role="group" aria-label={c.palette.filtersAria}>
          {categories.map((item) => {
            const selected = category === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`palette-chip ${selected ? 'is-active' : ''}`}
                aria-pressed={selected}
                onClick={() => applyCategory(item.id)}
                data-cursor="link"
                data-palette-category={item.id}
              >
                {item.label}
                {item.id !== 'all' ? (
                  <span className="palette-chip__count">
          {String(projects.filter((project) => project.category === item.id).length).padStart(2, '0')}
                  </span>
                ) : (
                  <span className="palette-chip__count">{String(projects.length).padStart(2, '0')}</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="palette__meta">
          <span className="palette__meta-left">
            <span className="palette__meta-label mono">{c.palette.results}</span>
            <span role="status" aria-live="polite" aria-atomic="true">
              {paletteSummary(model)}
            </span>
          </span>
          <span className="palette__meta-right mono" aria-hidden="true">
            {query ? c.palette.queryMarker(query) : c.palette.allFiles(categoryLabel)}
          </span>
        </div>

        <div
          ref={listRef}
          id="palette-listbox"
          className="palette__body"
          role={model.isEmpty ? undefined : 'listbox'}
          aria-label={model.isEmpty ? undefined : c.palette.commandsAria}
        >
          {model.isEmpty ? (
            <div className="palette__empty">
              <div className="palette__empty-figure" aria-hidden="true">
                <span className="palette__empty-x">×</span>
                <span className="palette__empty-word">{c.palette.noMatchWord}</span>
              </div>
              <h3 className="palette__empty-title">
                {query.trim()
                  ? c.palette.emptyQuery(query.trim())
                  : c.palette.emptyCategory(categoryLabel)}
              </h3>
              <p className="palette__empty-text">
                {category !== 'all' && query.trim()
                  ? c.palette.emptyTextBoth(categoryLabel)
                  : c.palette.emptyTextTry}
              </p>
              <button type="button" className="btn btn--primary btn--sm" onClick={resetMenu} data-cursor="link">
                {c.palette.resetMenu}
                <ResetIcon size={14} />
              </button>
            </div>
          ) : (
            groupsWithIndex.map((group) => (
              <div
                key={group.meta.id}
                className="palette__group"
                role="group"
                aria-labelledby={`palette-group-${group.meta.id}`}
              >
                <div className="palette__group-head" id={`palette-group-${group.meta.id}`}>
                  <span className="palette__group-letter mono">{group.meta.number}</span>
                  <span className="palette__group-label mono">{group.meta.label}</span>
                  <span className="palette__group-rule" aria-hidden="true" />
                  <span className="palette__group-count mono">{String(group.items.length).padStart(2, '0')}</span>
                </div>
                {group.items.map(({ item, index }) => {
                  const selected = index === safeActive;
                  return (
                    <div
                      key={item.id}
                      id={`palette-option-${index}`}
                      role="option"
                      aria-selected={selected}
                      className={`palette__option ${selected ? 'is-active' : ''}`}
                      onPointerMove={() => {
                        if (activeIndex !== index) setActiveIndex(index);
                      }}
                      onPointerDown={(event) => {
                        if (event.pointerType === 'mouse') event.preventDefault();
                      }}
                      onClick={() => execute(item)}
                      data-cursor="link"
                      data-palette-option={item.id}
                    >
                      <span className="palette__option-index mono" aria-hidden="true">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="palette__option-copy">
                        <span className="palette__option-title">{item.title}</span>
                        <span className="palette__option-sub">{item.subtitle}</span>
                      </span>
                      <span className="palette__option-tail" aria-hidden="true">
                        <span className="palette__option-trailing mono">
                          {item.group === 'github' ? (
                            <ExternalIcon size={12} />
                          ) : item.group === 'jump' ? (
                            <ArrowUpRight size={12} />
                          ) : null}
                          {item.trailing}
                        </span>
                        <span className="palette__option-arrow">
                          <ArrowUpRight size={17} />
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="palette__foot">
          <div className="palette__legends" aria-hidden="true">
            <span>
              <kbd className="kbd">↑</kbd>
              <kbd className="kbd">↓</kbd> {c.palette.legendSelect}
            </span>
            <span>
              <kbd className="kbd">↵</kbd> {c.palette.legendOpen}
            </span>
            <span className="palette__legend-extra">
              <kbd className="kbd">Tab</kbd> {c.palette.legendFilters}
            </span>
          </div>
          <div className="palette__foot-right" aria-hidden="true">
            <span className="palette__foot-note">WAT—SONS / LAB</span>
            <span>
              <kbd className="kbd">Esc</kbd> {c.palette.legendClose}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
