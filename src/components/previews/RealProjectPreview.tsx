import { useState, type MouseEvent } from 'react';
import type { Project } from '../../data/projects';
import {
  formatCaptureDate,
  getCaptureLabel,
  getDesktopCaptures,
  getMobileCover,
  getProjectPreview,
  previewImageUrl,
  type PreviewCapture,
} from '../../data/preview-manifest';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useLocale } from '../../i18n/locale';
import { usePreviewSurfaceCopy } from '../../i18n/previewSurfaceCopy';
import { ArrowUpRight } from '../Icons';

interface RealProjectPreviewProps {
  project: Project;
  href: string;
  onOpenClick: (event: MouseEvent<HTMLAnchorElement>) => void;
}

function prettyUrl(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
}

/**
 * REAL PROJECT PREVIEW — the cover of a shipped project is a real screenshot
 * captured from its live deployment. No generated interface, no fake data, no
 * iframe. Labs deliberately use their own interactive ProjectArt instead.
 */
export function RealProjectPreview({ project, href, onOpenClick }: RealProjectPreviewProps) {
  const { locale } = useLocale();
  const c = usePreviewSurfaceCopy();
  const compact = useMediaQuery('(max-width: 640px)');
  const record = getProjectPreview(project.id);
  const desktopCaptures = record ? getDesktopCaptures(record) : [];
  const mobileCover = record ? getMobileCover(record) : undefined;
  const [activeIndex, setActiveIndex] = useState(0);

  if (!record || desktopCaptures.length === 0) {
    return (
      <div
        className="real-preview real-preview--empty"
        data-preview="real-capture"
        data-preview-state="unavailable"
        data-project={project.id}
      >
        <div className="real-preview__bar">
          <span className="real-preview__dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="real-preview__id mono">{c.projectLabel(project.number)}</span>
          <span className="real-preview__tag mono">{c.realCapture}</span>
        </div>
        <div className="real-preview__empty-body">
          <span className="mono">{c.unavailableTitle}</span>
          <p>{c.unavailableBody}</p>
          {project.demoUrl ? (
            <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="work-card__link work-card__link--primary">
              {c.openLive}
              <ArrowUpRight size={14} />
            </a>
          ) : null}
        </div>
      </div>
    );
  }

  const safeIndex = Math.min(activeIndex, desktopCaptures.length - 1);
  const desktopActive: PreviewCapture = desktopCaptures[safeIndex] ?? desktopCaptures[0];
  const displayed: PreviewCapture = compact && mobileCover ? mobileCover : desktopActive;
  const total = desktopCaptures.length + (mobileCover ? 1 : 0);
  const position = compact && mobileCover ? total : safeIndex + 1;
  const date = formatCaptureDate(displayed.capturedAt);
  const url = prettyUrl(displayed.sourceUrl);

  return (
    <div
      className={`real-preview ${compact ? 'is-compact' : ''}`}
      data-preview="real-capture"
      data-preview-state="ready"
      data-project={project.id}
      data-capture={displayed.id}
      data-capture-role={displayed.role}
      data-capture-count={total}
    >
      <div className="real-preview__bar">
        <span className="real-preview__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="real-preview__id mono">{c.projectLabel(project.number)}</span>
        <span className="real-preview__tag mono">{c.realCapture}</span>
        <span className="real-preview__url mono" title={url}>
          {url}
        </span>
      </div>

      <a
        className="real-preview__link"
        href={href}
        onClick={onOpenClick}
        data-preview-open
      >
        <span className="real-preview__media">
          <img
            key={displayed.id}
            src={previewImageUrl(displayed.imagePath)}
            alt={displayed.alt[locale]}
            width={displayed.viewport.width}
            height={displayed.viewport.height}
            loading={safeIndex === 0 ? 'eager' : 'lazy'}
            decoding="async"
          />
        </span>
        <span className="real-preview__overlay" aria-hidden="true">
          <span className="real-preview__overlay-label mono">{c.viewProject}</span>
          <ArrowUpRight size={22} />
        </span>
        <span className="real-preview__corner mono" aria-hidden="true">
          {compact ? c.mobileCapture : c.captureOf(position, total)}
        </span>
        <span className="sr-only">
          {project.name} — {displayed.pageDescription[locale]} {c.openCase}.
        </span>
      </a>

      <div className="real-preview__foot">
        <div className="real-preview__caption">
          <span className="mono real-preview__meta">
            {c.capturedOn(date)} · {c.realCapture}
          </span>
          <span className="real-preview__desc">{displayed.pageDescription[locale]}</span>
        </div>
        {!compact && desktopCaptures.length > 1 ? (
          <div className="real-preview__switcher" role="group" aria-label={c.switchCapture}>
            {desktopCaptures.map((capture, index) => (
              <button
                key={capture.id}
                type="button"
                className={`real-preview__chip ${index === safeIndex ? 'is-active' : ''}`}
                aria-pressed={index === safeIndex}
                onClick={() => setActiveIndex(index)}
                data-capture-switch={capture.id}
                data-cursor="link"
              >
                <span className="mono">{String(index + 1).padStart(2, '0')}</span>
                {getCaptureLabel(capture, locale)}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
