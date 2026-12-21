import { useEffect, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { getCategoryById } from '../data/categories';
import type { Project } from '../data/projects';
import { useUiCopy } from '../i18n/copy';
import { projectStatusLabel } from '../i18n/projectLabels';
import { useLocale } from '../i18n/locale';
import { useInView } from '../hooks/useInView';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { usePageActivity } from '../hooks/usePageActivity';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { ArrowUpRight, ExternalIcon, PauseIcon, PlayIcon } from './Icons';
import { RealProjectPreview } from './previews/RealProjectPreview';
import { ProjectArt } from './previews/ProjectArt';

export type WorkCardVariant = 'lead' | 'reverse' | 'split' | 'band' | 'experiment';

interface ProjectCardProps {
  project: Project;
  href: string;
  onOpen: (slug: Project['id'], trigger: HTMLElement | null) => void;
  variant?: WorkCardVariant;
}

export function ProjectCard({ project, href, onOpen, variant = 'split' }: ProjectCardProps) {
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
  const category = getCategoryById(project.category, locale);
  const isExperiment = project.type === 'experiment';
  const isArchive = project.type === 'archive';
  const isFormal = project.type === 'product' || project.type === 'tool';

  useEffect(() => {
    if (!inView && !hovered && !focused) setManual(null);
  }, [inView, hovered, focused]);

  const running =
    !isFormal &&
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
    onOpen(project.id, event.currentTarget);
  };

  const titleId = `work-title-${project.id}`;
  const summaryId = `work-summary-${project.id}`;
  const toggleLabel = reduced
    ? c.card.motionReduced
    : running
      ? c.card.pause
      : c.card.play;
  const statusLabel = projectStatusLabel(project.status, locale);
  const typeLabel = c.type[project.type];
  const verifiedLabel = c.verification[project.verified];

  return (
    <article
      ref={ref}
      id={`work-${project.id}`}
      className={`work-card work-card--${project.type} work-card--${variant} ${running ? 'is-running' : ''}`}
      data-running={running ? 'true' : 'false'}
      data-project={project.id}
      data-type={project.type}
      data-variant={variant}
      data-preview-kind={project.previewKind}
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
            {typeLabel} · {project.number}
          </span>
          <span className={`work-card__status work-card__status--${project.type}`}>
            <i aria-hidden="true" />
            {statusLabel}
          </span>
          {project.verified !== 'verified' ? (
            <span
              className={`work-card__verified work-card__verified--${project.verified}`}
              aria-label={c.card.verifiedAria(project.name, verifiedLabel)}
            >
              {verifiedLabel}
            </span>
          ) : null}
        </div>
        <h3 id={titleId} className="work-card__title">
          <a
            href={href}
            onClick={onOpenClick}
            aria-describedby={summaryId}
            data-cursor="project"
            data-project-trigger={project.id}
          >
            <span>{project.name}</span>
            <ArrowUpRight className="work-card__title-arrow" size={34} />
          </a>
        </h3>
        {project.nameZh && project.nameZh !== project.name ? (
          <p className="work-card__name-zh">{project.nameZh}</p>
        ) : null}
        <p className="work-card__tagline serif">{project.description}</p>
        <p id={summaryId} className="work-card__summary">
          {project.useCase}
        </p>
        <div className="work-card__bottom">
          <ul className="work-card__tags" aria-label={c.card.stackAria(project.name)}>
            {project.stack.slice(0, variant === 'experiment' ? 3 : 4).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="work-card__links">
            {isExperiment ? (
              <Link
                className="work-card__link work-card__link--primary"
                to={project.demoUrl ?? `/demo/${project.id}`}
                viewTransition
                data-card-demo
              >
                {c.card.runStudy}
                <ArrowUpRight size={14} />
              </Link>
            ) : project.demoUrl ? (
              <a
                className="work-card__link work-card__link--primary"
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-card-demo
              >
                {isArchive ? c.card.openArchive : c.card.openDemo}
                <ExternalIcon size={13} />
              </a>
            ) : null}
            <a
              className="work-card__link"
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-card-source
            >
              {c.card.openSource}
              <ExternalIcon size={13} />
            </a>
            <a className="work-card__open" href={href} onClick={onOpenClick} data-cursor="link">
              <span>{c.card.openCase}</span>
              <span className="work-card__open-rule" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <div className="work-card__visual">
        {isFormal ? (
          <RealProjectPreview project={project} href={href} onOpenClick={onOpenClick} />
        ) : (
          <>
            <div className="work-card__art" role="group" aria-label={project.previewLabel}>
              <ProjectArt slug={project.id} running={running} />
            </div>
            <div className="work-card__visual-bar">
              <span className="work-card__plate-label mono">
                <i aria-hidden="true" />
                {c.card.labInteractivePlate}
              </span>
              <button
                type="button"
                className="preview-toggle"
                onClick={onTogglePreview}
                disabled={reduced}
                aria-label={
                  reduced
                    ? c.card.reducedAria(project.name)
                    : running
                      ? c.card.pauseAria(project.name)
                      : c.card.playAria(project.name)
                }
                data-cursor="link"
              >
                {running ? <PauseIcon size={11} /> : <PlayIcon size={11} />}
                <span>{toggleLabel}</span>
              </button>
            </div>
            <p className="sr-only">{project.artAlt}</p>
          </>
        )}
      </div>
    </article>
  );
}
