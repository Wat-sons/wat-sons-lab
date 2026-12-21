import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { Project } from '../../data/projects';
import {
  formatCaptureDate,
  getCaptureLabel,
  getProjectPreview,
  previewImageUrl,
  type PreviewCapture,
} from '../../data/preview-manifest';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useLocale } from '../../i18n/locale';
import { usePreviewSurfaceCopy } from '../../i18n/previewSurfaceCopy';
import { ArrowLeft, ArrowRight, ArrowUpRight, CloseIcon, ExternalIcon } from '../Icons';

interface ProjectGalleryProps {
  project: Project;
  onOpenLightbox: (index: number, trigger: HTMLElement) => void;
}

/**
 * Real screenshot gallery shown in a shipped project's case file. The cover
 * screenshot is the desktop capture; mobile is a real 390×844 capture, not a
 * scaled desktop image. Clicking the stage opens the full-screen viewer.
 */
export function ProjectGallery({ project, onOpenLightbox }: ProjectGalleryProps) {
  const { locale } = useLocale();
  const c = usePreviewSurfaceCopy();
  const record = getProjectPreview(project.id);
  const captures = record?.captures ?? [];
  const [activeIndex, setActiveIndex] = useState(0);

  if (!record || captures.length === 0) {
    return (
      <div className="detail-gallery detail-gallery--empty" data-project-gallery data-gallery-state="unavailable">
        <p className="mono">{c.gallery.kicker}</p>
        <p>{c.gallery.unavailable}</p>
      </div>
    );
  }

  const safeIndex = Math.min(activeIndex, captures.length - 1);
  const active: PreviewCapture = captures[safeIndex] ?? captures[0];
  const activeLabel = getCaptureLabel(active, locale);

  return (
    <section
      className="detail-gallery"
      data-project-gallery
      data-gallery-state="ready"
      aria-label={c.gallery.title}
    >
      <div className="detail-gallery__head">
        <span className="mono detail-gallery__kicker">{c.gallery.kicker}</span>
        <span className="mono detail-gallery__count">{c.captureOf(safeIndex + 1, captures.length)}</span>
      </div>

      <button
        type="button"
        className="detail-gallery__stage"
        onClick={(event) => onOpenLightbox(safeIndex, event.currentTarget)}
        aria-label={`${c.gallery.enlarge} — ${activeLabel}, ${c.captureOf(safeIndex + 1, captures.length)}`}
        data-gallery-open
        data-gallery-active={active.id}
      >
        <img
          key={active.id}
          src={previewImageUrl(active.imagePath)}
          alt={active.alt[locale]}
          width={active.viewport.width}
          height={active.viewport.height}
          decoding="async"
        />
        <span className="detail-gallery__enlarge mono" aria-hidden="true">
          {c.gallery.enlarge}
          <ArrowUpRight size={13} />
        </span>
      </button>

      <div className="detail-gallery__thumbs" role="group" aria-label={c.gallery.thumbnails}>
        {captures.map((capture, index) => {
          const label = getCaptureLabel(capture, locale);
          const position = c.captureOf(index + 1, captures.length);
          return (
            <button
              key={capture.id}
              type="button"
              className={`detail-gallery__thumb ${index === safeIndex ? 'is-active' : ''}`}
              aria-pressed={index === safeIndex}
              aria-label={c.gallery.showCapture(label, position)}
              onClick={() => setActiveIndex(index)}
              data-gallery-thumb={capture.id}
            >
              <img
                src={previewImageUrl(capture.imagePath)}
                alt=""
                width={capture.viewport.width}
                height={capture.viewport.height}
                loading="lazy"
                decoding="async"
              />
              <span className="mono">{label}</span>
            </button>
          );
        })}
      </div>

      <div className="detail-gallery__meta">
        <div className="detail-gallery__caption">
          <span className="mono">
            {c.captureOf(safeIndex + 1, captures.length)} · {c.capturedOn(formatCaptureDate(active.capturedAt))}
          </span>
          <p>{active.pageDescription[locale]}</p>
        </div>
        <a
          className="text-link detail-gallery__live"
          href={active.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-gallery-source
        >
          {c.gallery.openLive}
          <ExternalIcon size={13} />
        </a>
      </div>

      <p className="detail-gallery__fineprint mono">
        {c.gallery.viewport}: {active.viewport.width}×{active.viewport.height} · {c.gallery.version}:{' '}
        {active.sourceVersion ?? c.gallery.unknownVersion} · {c.gallery.sourcePage}: {active.sourceUrl}
      </p>
      <p className="detail-gallery__hint mono">{c.gallery.hint}</p>
    </section>
  );
}

interface PreviewLightboxProps {
  project: Project;
  captures: PreviewCapture[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}

/** Full-screen screenshot viewer. Owns focus trap + Esc while the detail under it is inert. */
export function PreviewLightbox({ project, captures, index, onIndexChange, onClose }: PreviewLightboxProps) {
  const { locale } = useLocale();
  const c = usePreviewSurfaceCopy();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const swipeRef = useRef<{ id: number; x: number; y: number } | null>(null);
  const count = captures.length;
  const safeIndex = count > 0 ? ((index % count) + count) % count : 0;
  const active = captures[safeIndex];
  const label = active ? getCaptureLabel(active, locale) : '';

  useFocusTrap(dialogRef, Boolean(active), onClose);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!active) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        event.stopPropagation();
        onIndexChange((safeIndex - 1 + count) % count);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        event.stopPropagation();
        onIndexChange((safeIndex + 1) % count);
      } else if (event.key === 'Home') {
        event.preventDefault();
        onIndexChange(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        onIndexChange(count - 1);
      }
    };
    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [active, count, onIndexChange, safeIndex]);

  if (!active) return null;

  const go = (delta: number) => onIndexChange((safeIndex + delta + count) % count);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    swipeRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = swipeRef.current;
    swipeRef.current = null;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy)) go(dx > 0 ? -1 : 1);
  };
  const onPointerCancel = () => {
    swipeRef.current = null;
  };

  return (
    <div
      className="preview-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={c.gallery.viewer(project.name)}
      data-preview-lightbox
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="preview-lightbox__panel" ref={dialogRef} tabIndex={-1}>
        <header className="preview-lightbox__bar">
          <div className="preview-lightbox__identity">
            <span className="mono">{c.gallery.kicker}</span>
            <strong>{project.name}</strong>
          </div>
          <span className="preview-lightbox__counter mono" aria-live="polite">
            {c.captureOf(safeIndex + 1, count)} · {label}
          </span>
          <button
            ref={closeRef}
            type="button"
            className="preview-lightbox__close"
            onClick={onClose}
            aria-label={c.gallery.close}
            data-lightbox-close
            data-cursor="link"
          >
            <CloseIcon size={20} />
          </button>
        </header>

        <div className="preview-lightbox__stage-wrap">
          <button
            type="button"
            className="preview-lightbox__nav preview-lightbox__nav--prev"
            onClick={() => go(-1)}
            aria-label={c.gallery.previous}
            data-lightbox-prev
            data-cursor="link"
          >
            <ArrowLeft size={20} />
          </button>
          <div
            className="preview-lightbox__stage"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerCancel}
            data-lightbox-stage
          >
            <img
              key={active.id}
              src={previewImageUrl(active.imagePath)}
              alt={active.alt[locale]}
              width={active.viewport.width}
              height={active.viewport.height}
              data-lightbox-image
            />
          </div>
          <button
            type="button"
            className="preview-lightbox__nav preview-lightbox__nav--next"
            onClick={() => go(1)}
            aria-label={c.gallery.next}
            data-lightbox-next
            data-cursor="link"
          >
            <ArrowRight size={20} />
          </button>
        </div>

        <div className="preview-lightbox__footer">
          <div className="preview-lightbox__caption">
            <p>{active.pageDescription[locale]}</p>
            <span className="mono">
              {c.capturedOn(formatCaptureDate(active.capturedAt))} · {active.viewport.width}×{active.viewport.height} ·{' '}
              {active.sourceVersion ?? c.gallery.unknownVersion}
            </span>
          </div>
          <div className="preview-lightbox__thumbs" role="group" aria-label={c.gallery.thumbnails}>
            {captures.map((capture, captureIndex) => {
              const captureLabel = getCaptureLabel(capture, locale);
              return (
                <button
                  key={capture.id}
                  type="button"
                  className={`preview-lightbox__thumb ${captureIndex === safeIndex ? 'is-active' : ''}`}
                  aria-pressed={captureIndex === safeIndex}
                  aria-label={c.gallery.showCapture(captureLabel, c.captureOf(captureIndex + 1, count))}
                  onClick={() => onIndexChange(captureIndex)}
                  data-lightbox-thumb={capture.id}
                >
                  <img
                    src={previewImageUrl(capture.imagePath)}
                    alt=""
                    width={capture.viewport.width}
                    height={capture.viewport.height}
                    loading="lazy"
                    decoding="async"
                  />
                </button>
              );
            })}
          </div>
          <div className="preview-lightbox__meta">
            <a
              className="text-link"
              href={active.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {c.gallery.sourcePage}
              <ExternalIcon size={13} />
            </a>
            <span className="mono">{c.gallery.swipeHint}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
