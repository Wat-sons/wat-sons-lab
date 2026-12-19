import { useEffect, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { getCategoryById } from '../data/categories';
import type { Project } from '../data/projects';
import { useUiCopy } from '../i18n/copy';
import { useLocale } from '../i18n/locale';
import { useInView } from '../hooks/useInView';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { usePageActivity } from '../hooks/usePageActivity';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { ArrowUpRight, PauseIcon, PlayIcon } from './Icons';
import { ProjectArt } from './previews/ProjectArt';

interface ProjectCardProps {
  project: Project;
  href: string;
  onOpen: (slug: Project['slug'], trigger: HTMLElement | null) => void;
}

export function ProjectCard({ project, href, onOpen }: ProjectCardProps) {
  const { ref, inView } = useInView<HTMLElement>({
    threshold: 0.25,
    rootMargin: '0px 0px -6% 0px',
  });
  const isCoarse = useMediaQuery('(hover: none), (pointer: coarse)');
  const { locale } = useLocale();
  const c = useUiCopy();
  const pageActive = usePageActivity();
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [manual, setManual] = useState<'play' | 'pause' | null>(null);
  const category = getCategoryById(project.categoryId, locale);

  useEffect(() => {
    if (!inView && !hovered && !focused) setManual(null);
  }, [inView, hovered, focused]);

  const running =
    pageActive &&
    !reduced &&
    inView &&
    (manual === 'play' || (manual !== 'pause' && (hovered || focused || isCoarse)));

  const onPointerEnter = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'touch') setHovered(true);
  };
  const onPointerLeave = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'touch') setHovered(false);
  };

  const onTogglePreview = () => {
    setManual(running ? 'pause' : 'play');
  };

  const onOpenClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    onOpen(project.slug, event.currentTarget);
  };

  const titleId = `work-title-${project.slug}`;
  const summaryId = `work-summary-${project.slug}`;
  const toggleLabel = reduced
    ? c.card.motionReduced
    : running
      ? c.card.pause
      : c.card.play;

  return (
    <article
      ref={ref}
      id={`work-${project.slug}`}
      className={`work-card work-card--${project.kind} ${running ? 'is-running' : ''}`}
      data-running={running ? 'true' : 'false'}
      data-project={project.slug}
      data-kind={project.kind}
      data-cursor="project"
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        const next = event.relatedTarget as Node | null;
        if (!event.currentTarget.contains(next)) setFocused(false);
      }}
    >
      <div className="work-card__index" aria-hidden="true">
        <span className="work-card__num">{project.number}</span>
        <span className="work-card__rule" />
        <span className="work-card__code">{project.code}</span>
      </div>

      <div className="work-card__copy">
        <div className="work-card__meta">
          <span className="work-card__category">{category.label}</span>
          <span className="work-card__meta-dot" aria-hidden="true" />
          <span>
            {c.kind[project.kind]} {project.number}
          </span>
          <span className={`work-card__status work-card__status--${project.kind}`}>
            <i aria-hidden="true" />
            {project.status}
          </span>
        </div>
        <h3 id={titleId} className="work-card__title">
          <a
            href={href}
            onClick={onOpenClick}
            aria-describedby={summaryId}
            data-cursor="project"
            data-project-trigger={project.slug}
          >
            <span>{project.title}</span>
            <ArrowUpRight className="work-card__title-arrow" size={34} />
          </a>
        </h3>
        <p id={summaryId} className="work-card__summary">
          {project.summary}
        </p>
        <div className="work-card__bottom">
          <ul className="work-card__tags" aria-label={c.card.stackAria(project.title)}>
            {project.stack.slice(0, 3).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <span className="work-card__open">
            <span>{c.card.openCase}</span>
            <span className="work-card__open-rule" aria-hidden="true" />
          </span>
        </div>
      </div>

      <div className="work-card__visual">
        <div className="work-card__art" role="group" aria-label={project.previewLabel}>
          <ProjectArt slug={project.slug} running={running} />
        </div>
        <div className="work-card__visual-bar">
            <span className="work-card__plate-label mono">
              <i aria-hidden="true" />
              {c.card.interactivePlate}
            </span>
          <button
            type="button"
            className="preview-toggle"
            onClick={onTogglePreview}
            disabled={reduced}
            aria-label={
              reduced
                ? c.card.reducedAria(project.title)
                : running
                  ? c.card.pauseAria(project.title)
                  : c.card.playAria(project.title)
            }
            data-cursor="link"
          >
            {running ? <PauseIcon size={11} /> : <PlayIcon size={11} />}
            <span>{toggleLabel}</span>
          </button>
        </div>
        <p className="sr-only">{project.artAlt}</p>
      </div>
    </article>
  );
}
