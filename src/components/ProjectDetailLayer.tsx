import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCategoryById } from '../data/categories';
import type { Project } from '../data/projects';
import { useSite } from '../context/SiteContext';
import { useUiCopy } from '../i18n/copy';
import { useLocale } from '../i18n/locale';
import { projectStatusLabel } from '../i18n/projectLabels';
import { getProjects } from '../i18n/projectCopy';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useInView } from '../hooks/useInView';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useScrollLock } from '../hooks/useScrollLock';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CloseIcon,
  ExternalIcon,
} from './Icons';
import { ProjectArt } from './previews/ProjectArt';
import { ProjectGallery, PreviewLightbox } from './previews/ProjectGallery';
import { GitHubSignals } from './GitHubSignals';
import { getProjectPreview } from '../data/preview-manifest';

interface ProjectDetailLayerProps {
  project: Project | undefined;
  onClose: () => void;
  onSelectProject: (slug: Project['id']) => void;
  returnFocus?: HTMLElement | null;
}

function restoreTrigger(saved: HTMLElement | null, slug: string | null): void {
  window.requestAnimationFrame(() => {
    const isUsable = (element: HTMLElement | null): element is HTMLElement => {
      if (!element || !element.isConnected) return false;
      if (element.closest('[inert], [aria-hidden="true"]')) return false;
      return element.getClientRects().length > 0;
    };
    if (isUsable(saved)) {
      saved.focus({ preventScroll: true });
      return;
    }
    const matching = slug
      ? document.querySelector<HTMLElement>(`[data-project-trigger="${slug}"]`)
      : null;
    const first = matching ?? document.querySelector<HTMLElement>('[data-project-trigger]');
    const fallback = first ?? document.querySelector<HTMLElement>('.brand');
    fallback?.focus({ preventScroll: true });
  });
}

export function ProjectDetailLayer({
  project,
  onClose,
  onSelectProject,
  returnFocus = null,
}: ProjectDetailLayerProps) {
  const [displayedProject, setDisplayedProject] = useState<Project | null>(null);
  const [isClosing, setIsClosing] = useState(false);
  const [readProgress, setReadProgress] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lightboxTriggerRef = useRef<HTMLElement | null>(null);
  const savedFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  const lastSlugRef = useRef<string | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(returnFocus);
  if (project) returnFocusRef.current = returnFocus;
  const didInitialFocusRef = useRef(false);
  const reduced = useReducedMotion();
  const { locale } = useLocale();
  const c = useUiCopy();
  const projects = getProjects(locale);
  const { paletteOpen } = useSite();
  const active = Boolean(project) && Boolean(displayedProject) && !isClosing && !paletteOpen;
  const galleryCaptures =
    displayedProject && (displayedProject.type === 'product' || displayedProject.type === 'tool')
      ? getProjectPreview(displayedProject.id)?.captures ?? []
      : [];
  const lightboxOpen = lightboxIndex !== null && galleryCaptures.length > 0;
  const { ref: artRef, inView: artInView } = useInView<HTMLDivElement>({
    threshold: 0.2,
    rootMargin: '0px',
  });

  const close = useCallback(() => onClose(), [onClose]);
  useFocusTrap(panelRef, active && !lightboxOpen, close);
  useScrollLock(Boolean(project) && Boolean(displayedProject));

  useEffect(() => {
    setLightboxIndex(null);
  }, [displayedProject?.id]);

  useEffect(() => {
    if (!project) setLightboxIndex(null);
  }, [project]);

  useEffect(() => {
    if (project) {
      const firstOpen = !wasOpenRef.current;
      const slugChanged = lastSlugRef.current !== project.id;
      setDisplayedProject(project);
      setIsClosing(false);
      lastSlugRef.current = project.id;
      if (firstOpen) {
        wasOpenRef.current = true;
        const activeElement = document.activeElement;
        const candidate = returnFocusRef.current ?? activeElement;
        savedFocusRef.current =
          candidate instanceof HTMLElement &&
          candidate !== document.body &&
          !candidate.closest('.detail')
            ? candidate
            : null;
        didInitialFocusRef.current = false;
        return undefined;
      }
      // A language switch re-renders localized copy for the same file; keep the reader's place.
      if (slugChanged) panelRef.current?.scrollTo({ top: 0, behavior: 'auto' });
      return undefined;
    }
    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      didInitialFocusRef.current = false;
      setIsClosing(true);
      const saved = savedFocusRef.current;
      const slug = lastSlugRef.current;
      savedFocusRef.current = null;
      restoreTrigger(saved, slug);
      const timeout = window.setTimeout(
        () => {
          setDisplayedProject(null);
          setIsClosing(false);
        },
        reduced ? 30 : 290,
      );
      return () => window.clearTimeout(timeout);
    }
    return undefined;
  }, [project, reduced]);

  useEffect(() => {
    if (!displayedProject || !project) {
      if (!displayedProject) didInitialFocusRef.current = false;
      return undefined;
    }
    // During an interrupted close the prop can change one render before the displayed
    // project catches up. Wait until both name the same file, otherwise this effect's
    // rAF is cancelled by the next render and the dialog never receives focus.
    if (displayedProject.id !== project.id || didInitialFocusRef.current) return undefined;
    didInitialFocusRef.current = true;
    const frame = requestAnimationFrame(() => {
      (closeRef.current ?? panelRef.current)?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [displayedProject, project]);

  useEffect(() => {
    if (displayedProject && project) {
      panelRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [displayedProject?.slug]); // eslint-disable-line react-hooks/exhaustive-deps

  // Lightweight reading progress for the case-file scroll surface.
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || !displayedProject) return undefined;
    let frame: number | null = null;
    const update = () => {
      frame = null;
      const max = Math.max(1, panel.scrollHeight - panel.clientHeight);
      setReadProgress(Math.min(1, Math.max(0, panel.scrollTop / max)));
    };
    const schedule = () => {
      if (frame === null) frame = requestAnimationFrame(update);
    };
    update();
    panel.addEventListener('scroll', schedule, { passive: true });
    let resizeObserver: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(schedule);
      resizeObserver.observe(panel);
    }
    return () => {
      panel.removeEventListener('scroll', schedule);
      resizeObserver?.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [displayedProject]);

  if (!displayedProject) return null;

  const category = getCategoryById(displayedProject.category, locale);
  const index = projects.findIndex((entry) => entry.id === displayedProject.id);
  const previousProject = projects[(index - 1 + projects.length) % projects.length];
  const nextProject = projects[(index + 1) % projects.length];
  const artRunning =
    Boolean(project) && !isClosing && !reduced && !paletteOpen && artInView;
  const isExperiment = displayedProject.type === 'experiment';
  const isArchive = displayedProject.type === 'archive';
  const isFormal = displayedProject.type === 'product' || displayedProject.type === 'tool';
  const statusLabel = projectStatusLabel(displayedProject.status, locale);
  const demoUrl = displayedProject.demoUrl;
  const sourceRepo = displayedProject.githubRepo ?? displayedProject.github?.repo ?? displayedProject.name;
  const displayUrl = (url: string | undefined) => (url ?? '').replace(/^https?:\/\//, '');
  const openLightbox = (index: number, trigger: HTMLElement) => {
    lightboxTriggerRef.current = trigger;
    setLightboxIndex(index);
  };
  const closeLightbox = () => {
    const trigger = lightboxTriggerRef.current;
    lightboxTriggerRef.current = null;
    setLightboxIndex(null);
    requestAnimationFrame(() => trigger?.focus({ preventScroll: true }));
  };

  return (
    <div
      className="detail-layer"
      data-state={isClosing ? 'closing' : 'open'}
      aria-hidden={isClosing ? true : undefined}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div
        ref={panelRef}
        className="detail"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-title"
        aria-describedby="detail-purpose"
        tabIndex={-1}
        data-state={isClosing ? 'closing' : 'open'}
        data-project={displayedProject.id}
        data-type={displayedProject.type}
        inert={lightboxOpen ? true : undefined}
      >
        <div className="detail__bar">
          <div className="detail__bar-left">
            <span className="detail__bar-title mono">{c.detail.caseFile}</span>
            <span className="detail__bar-code mono">
              {displayedProject.number} / {String(projects.length).padStart(2, '0')}
            </span>
            <span className="detail__bar-sep" aria-hidden="true" />
            <span className="detail__bar-file mono">{displayedProject.code}</span>
          </div>
          <div className="detail__bar-right">
            <span className="detail__esc mono" aria-hidden="true">
              <kbd className="kbd">Esc</kbd> {c.detail.escClose}
            </span>
            <button
              ref={closeRef}
              type="button"
              className="detail__close"
              onClick={close}
              aria-label={c.detail.closeAria(displayedProject.name)}
              data-detail-close
              data-cursor="link"
            >
              <CloseIcon size={20} />
            </button>
          </div>
          <div className="detail__reading" aria-hidden="true">
            <span style={{ '--reading': readProgress.toFixed(3) } as React.CSSProperties} />
          </div>
        </div>

        <div className="detail__content" key={displayedProject.id}>
          <header className="detail__hero">
            <div className="detail__topline">
              <span className={`kind-tag kind-tag--${displayedProject.type}`}>{c.type[displayedProject.type]}</span>
              <span className="detail__category">{category.label}</span>
              <span className="detail__code mono">{displayedProject.code}</span>
              <span className={`detail__status-pill detail__status-pill--${displayedProject.type}`}>
                <i aria-hidden="true" />
                {statusLabel}
              </span>
              <span className={`detail__verified detail__verified--${displayedProject.verified}`} data-detail-verified>
                {c.detail.verification} · {c.verification[displayedProject.verified]}
              </span>
            </div>
            <div className="detail__title-row">
              <h2 id="detail-title" className="detail__title">
                {displayedProject.name}
              </h2>
              <span className="detail__big-index mono" aria-hidden="true">
                /{displayedProject.number}
              </span>
            </div>
            <p className="detail__tagline serif">{displayedProject.description}</p>
            {displayedProject.nameZh && displayedProject.nameZh !== displayedProject.name ? (
              <p className="detail__name-zh mono">{displayedProject.nameZh}</p>
            ) : null}
            <p className="detail__purpose" id="detail-purpose">
              {displayedProject.summary}
            </p>

            <dl className="detail__meta">
              <div>
                <dt className="mono">{c.detail.discipline}</dt>
                <dd>{category.shortLabel}</dd>
              </div>
              <div>
                <dt className="mono">{c.detail.status}</dt>
                <dd>
                  {statusLabel} <span>— {displayedProject.statusDetail}</span>
                </dd>
              </div>
              <div>
                <dt className="mono">{c.detail.lastActivity}</dt>
                <dd>
                  <time dateTime={displayedProject.lastUpdated}>{displayedProject.lastUpdated}</time>
                  {displayedProject.lastCodeUpdate && displayedProject.lastCodeUpdate !== displayedProject.lastUpdated ? (
                    <span> · code {displayedProject.lastCodeUpdate}</span>
                  ) : null}
                </dd>
              </div>
              {displayedProject.snapshotAt ? (
                <div>
                  <dt className="mono">{c.detail.snapshot}</dt>
                  <dd>
                    <time dateTime={displayedProject.snapshotAt}>{displayedProject.snapshotAt.replace('T', ' ').replace('Z', ' UTC')}</time>
                  </dd>
                </div>
              ) : null}
              <div>
                <dt className="mono">{c.detail.verification}</dt>
                <dd>
                  {c.verification[displayedProject.verified]} <span>· {c.detail.verifiedOn} {displayedProject.verifiedAt}</span>
                </dd>
              </div>
              <div>
                <dt className="mono">{c.detail.registerUpdated}</dt>
                <dd>
                  <time dateTime={displayedProject.updatedISO}>{displayedProject.updated}</time>
                </dd>
              </div>
              <div>
                <dt className="mono">{c.detail.source}</dt>
                <dd>{displayedProject.updatedSource}</dd>
              </div>
            </dl>
            <p className="detail__meta-note mono">{c.detail.metaNote}</p>
          </header>

          {isFormal ? (
            <figure className="detail__figure detail__figure--gallery" ref={artRef} data-detail-figure="real-capture">
              <ProjectGallery project={displayedProject} onOpenLightbox={openLightbox} />
            </figure>
          ) : (
            <figure className="detail__figure" ref={artRef}>
              <div className="detail__art" role="group" aria-label={displayedProject.previewLabel}>
                <ProjectArt slug={displayedProject.id} running={artRunning} />
              </div>
              <figcaption className="detail__figcaption">
                <div className="detail__figcaption-main">
                  <span className="mono">{c.detail.figLabel(displayedProject.number)}</span>
                  <span>{displayedProject.artAlt}</span>
                </div>
                <span className="mono detail__figcaption-note">{c.detail.figCaptionNote}</span>
              </figcaption>
            </figure>
          )}

          <div className="detail__body">
            <section className="detail__copy" aria-labelledby="detail-brief-heading">
              <p className="eyebrow">
                <span className="eyebrow__mark" aria-hidden="true" />
                <span>{c.detail.brief}</span>
              </p>
              <h3 id="detail-brief-heading" className="detail__h3">
                {c.detail.backgroundHeading}
              </h3>
              {displayedProject.background.map((paragraph, paragraphIndex) => (
                <p key={paragraphIndex} className="detail__paragraph">
                  {paragraph}
                </p>
              ))}

              <h3 className="detail__h3 detail__h3--second">{c.detail.problemHeading}</h3>
              {displayedProject.problem.map((paragraph, paragraphIndex) => (
                <p key={paragraphIndex} className="detail__paragraph">
                  {paragraph}
                </p>
              ))}

              <h3 className="detail__h3 detail__h3--second">{c.detail.whatItDoes}</h3>
              <p className="detail__paragraph detail__use-case">{displayedProject.useCase}</p>

              <h3 className="detail__h3 detail__h3--second">{c.detail.theInteraction}</h3>
              {displayedProject.interaction.map((paragraph, paragraphIndex) => (
                <p key={paragraphIndex} className="detail__paragraph">
                  {paragraph}
                </p>
              ))}

              <div className="detail__data-label">
                <span className="mono">{c.detail.dataNote}</span>
                <p>{displayedProject.previewNote}</p>
              </div>

              <div className="detail__verification" data-detail-verification>
                <h3 className="detail__h3 detail__h3--second">{c.detail.howVerified}</h3>
                <p className="detail__verification-state mono">
                  <span className={`detail__verified-chip detail__verified-chip--${displayedProject.verified}`}>
                    {c.verification[displayedProject.verified]}
                  </span>
                  <span>{c.detail.verifiedOn} {displayedProject.verifiedAt}</span>
                </p>
                {displayedProject.facts && displayedProject.facts.length > 0 ? (
                  <ul className="detail__facts">
                    {displayedProject.facts.map((fact) => (
                      <li key={`${fact.label.en}-${fact.value}`}>
                        <span className="detail__fact-value">{fact.value}</span>
                        <span className="detail__fact-label">
                          {fact.label[locale]}
                          {fact.provisional ? ' · provisional' : ''}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <p className="detail__verification-notes">{displayedProject.verificationNotes}</p>
              </div>
            </section>

            <aside className="detail__side" aria-label={c.detail.asideAria}>
              <div className="detail__links">
                <h3 className="detail__side-title mono">{c.detail.takeItFurther}</h3>
                {demoUrl && displayedProject.demoKind === 'external' ? (
                  <div className="detail__door">
                    <a
                      className="btn btn--primary btn--block"
                      href={demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={c.detail.demoExternalAria(displayedProject.name)}
                      data-cursor="link"
                      data-detail-demo-link
                      data-external-demo
                    >
                      {isArchive ? c.card.openArchive : c.detail.openRealDemo}
                      <ExternalIcon size={16} />
                    </a>
                    <span className="detail__link-hint mono">
                      {c.detail.demoHintProject} · {displayUrl(demoUrl)}
                    </span>
                  </div>
                ) : demoUrl ? (
                  <div className="detail__door">
                    <Link
                      className="btn btn--primary btn--block"
                      to={demoUrl}
                      viewTransition
                      aria-label={c.detail.inPageAria(displayedProject.name)}
                      data-cursor="link"
                      data-detail-demo-link
                    >
                      {c.detail.openInPage}
                      <ArrowUpRight size={17} />
                    </Link>
                    <span className="detail__link-hint mono">{c.detail.inPageHint}</span>
                  </div>
                ) : null}

                <div className="detail__door">
                  <a
                    className="btn btn--block"
                    href={displayedProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={
                      isExperiment
                        ? c.detail.repoLabAria(displayedProject.name)
                        : c.detail.repoAria(sourceRepo)
                    }
                    data-cursor="link"
                    data-source-link
                  >
                    {isExperiment
                      ? c.detail.repoLab
                      : displayedProject.githubSignals === 'parent'
                        ? c.detail.repoParent
                        : c.detail.repoProject}
                    <ExternalIcon size={16} />
                  </a>
                  <span className="detail__link-hint mono">
                    {isExperiment
                      ? c.detail.repoHintLab
                      : displayedProject.githubSignals === 'parent'
                        ? c.detail.repoHintParent(sourceRepo, displayedProject.sourcePath)
                        : c.detail.repoHintProject(sourceRepo || displayUrl(displayedProject.githubUrl))}
                  </span>
                </div>

                {displayedProject.inPageStudy ? (
                  <div className="detail__in-page">
                    <Link
                      to={`/demo/${displayedProject.id}`}
                      viewTransition
                      className="text-link"
                      data-cursor="link"
                      data-detail-study-link
                    >
                      {c.detail.tryInPage}
                      <ArrowUpRight size={14} />
                    </Link>
                    <span className="detail__link-hint mono">{c.detail.inPageHint}</span>
                  </div>
                ) : isExperiment || isArchive ? (
                  <p className="detail__github-note">{displayedProject.githubNote}</p>
                ) : null}
              </div>

              <GitHubSignals key={displayedProject.id} project={displayedProject} />

              <div className="detail__stack">
                <h3 className="detail__side-title mono">{c.detail.stack}</h3>
                <ul>
                  {displayedProject.stack.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="detail__live-note">
                <span className="detail__live-dot" aria-hidden="true" />
                <p>
                  <strong>
                    {isExperiment
                      ? c.detail.liveStrongLab
                      : isArchive
                        ? c.detail.liveStrongArchive
                        : c.detail.liveStrongProject}
                  </strong>
                  {isExperiment
                    ? c.detail.liveTextLab
                    : isArchive
                      ? c.detail.liveTextArchive
                      : c.detail.liveTextProject}
                </p>
              </div>
            </aside>
          </div>

          <footer className="detail__foot">
            <div className="detail__pager" aria-label={c.detail.pagerAria}>
              <button
                type="button"
                className="detail__pager-btn"
                onClick={() => onSelectProject(previousProject.id)}
                data-cursor="link"
              >
                <ArrowLeft size={16} />
                <span>
                  <span className="mono">{c.detail.previousFile}</span>
                  <strong>{previousProject.name}</strong>
                </span>
              </button>
              <button
                type="button"
                className="detail__pager-btn detail__pager-btn--next"
                onClick={() => onSelectProject(nextProject.id)}
                data-cursor="link"
              >
                <span>
                  <span className="mono">{c.detail.nextFile}</span>
                  <strong>{nextProject.name}</strong>
                </span>
                <ArrowRight size={16} />
              </button>
            </div>
            <button type="button" className="text-link detail__back" onClick={close} data-cursor="link">
              {c.detail.backToIndex}
              <CloseIcon size={13} />
            </button>
          </footer>
        </div>
      </div>
      {lightboxOpen && lightboxIndex !== null ? (
        <PreviewLightbox
          project={displayedProject}
          captures={galleryCaptures}
          index={lightboxIndex}
          onIndexChange={(nextIndex) => setLightboxIndex(nextIndex)}
          onClose={closeLightbox}
        />
      ) : null}
    </div>
  );
}
