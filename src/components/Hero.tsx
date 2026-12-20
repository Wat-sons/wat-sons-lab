import { useRef } from 'react';
import { useHeroMotion } from '../hooks/useHeroMotion';
import { useUiCopy } from '../i18n/copy';
import { Magnetic } from './Magnetic';
import { ArrowDown, ArrowRight } from './Icons';

interface HeroProps {
  onExplore: () => void;
  onOpenPalette: (trigger?: HTMLElement | null) => void;
}

export function Hero({ onExplore, onOpenPalette }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const c = useUiCopy();
  useHeroMotion(heroRef);

  return (
    <section id="top" ref={heroRef} className="hero" aria-labelledby="hero-title" tabIndex={-1}>
      <div className="hero__grid-plane" aria-hidden="true" />
      <div className="hero__ruler hero__ruler--top" aria-hidden="true">
        {c.hero.rulerTop.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <div className="hero__ruler hero__ruler--side" aria-hidden="true">
        {c.hero.rulerSide.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>

      <div className="hero__orbit" aria-hidden="true">
        <svg viewBox="0 0 700 700" fill="none">
          <circle cx="350" cy="350" r="286" stroke="currentColor" strokeOpacity="0.26" strokeDasharray="2 7" />
          <circle cx="350" cy="350" r="214" stroke="currentColor" strokeOpacity="0.32" />
          <path d="M350 64v572M64 350h572" stroke="currentColor" strokeOpacity="0.26" />
          <path d="M105 509A288 288 0 0 1 523 113" stroke="var(--accent)" strokeWidth="1.5" />
          <path d="M548 585A286 286 0 0 1 127 438" stroke="currentColor" strokeOpacity="0.55" strokeDasharray="4 6" />
          <rect x="338" y="338" width="24" height="24" fill="var(--accent)" />
          <rect x="330" y="330" width="40" height="40" stroke="currentColor" strokeOpacity="0.65" />
          <circle cx="523" cy="113" r="5" fill="var(--accent)" />
          <circle cx="127" cy="438" r="4" fill="currentColor" />
          <path d="M578 86h40M598 66v40" stroke="var(--accent)" />
          <path d="M88 604h32M104 588v32" stroke="currentColor" strokeOpacity="0.65" />
        </svg>
        <span className="hero__orbit-label mono">{c.hero.orbitLabel}</span>
      </div>

      <div className="hero__inner container">
        <div className="hero__topline">
          <p className="eyebrow">
            <span className="eyebrow__mark" aria-hidden="true" />
            <span>{c.hero.eyebrow}</span>
            <span className="eyebrow__index">{c.hero.volume}</span>
          </p>
          <p className="hero__topline-meta mono">{c.hero.toplineMeta}</p>
        </div>

        <div className="hero__stage">
          <h1 id="hero-title" className="hero__title" aria-label={c.hero.titleAria}>
            <span className="hero__line">
              <span className="hero__line-inner" style={{ '--line-i': 0 } as React.CSSProperties}>
                IDEAS
              </span>
            </span>
            {' '}
            <span className="hero__line hero__line--second">
              <span className="hero__line-inner" style={{ '--line-i': 1 } as React.CSSProperties}>
                <span className="hero__indent">INTO</span>
              </span>
            </span>
            {' '}
            <span className="hero__line">
              <span className="hero__line-inner" style={{ '--line-i': 2 } as React.CSSProperties}>
                SYSTEMS<span className="hero__dot">.</span>
              </span>
            </span>
          </h1>
          <p className="hero__annotation serif" aria-hidden="true">
            <span className="hero__annotation-arrow">↳</span> {c.hero.annotationTop}
            <br />
            {c.hero.annotationBottom}
          </p>
        </div>

        <div className="hero__bottom">
          <p className="hero__intro">
            {c.hero.introBefore}
            <em>{c.hero.introEm}</em>
            {c.hero.introAfter}
          </p>
          <div className="hero__actions">
            <Magnetic>
              <button
                type="button"
                className="btn btn--primary"
                onClick={onExplore}
                data-cursor="link"
              >
                {c.hero.explore}
                <ArrowDown size={16} />
              </button>
            </Magnetic>
            <Magnetic>
              <button
                type="button"
                className="btn btn--ghost hero__palette-btn"
                onClick={(event) => onOpenPalette(event.currentTarget)}
                data-cursor="link"
              >
                {c.hero.openPalette}
                <ArrowRight size={16} />
              </button>
            </Magnetic>
          </div>
          <div className="hero__register">
            <div className="hero__register-row">
              <span className="mono">{c.hero.registerLabel}</span>
              <span className="hero__register-count">{c.hero.registerCount}</span>
            </div>
            <div className="hero__register-row hero__register-row--sub">
              <span className="mono">{c.hero.registerProjects}</span>
              <span className="mono">{c.hero.registerLabs}</span>
              <span className="mono">{c.hero.registerArchive}</span>
            </div>
          </div>
        </div>

        <div className="hero__handoff" aria-hidden="true">
          <span className="mono">{c.hero.handoff}</span>
          <span className="hero__handoff-line" />
          <span className="hero__handoff-node" />
        </div>
      </div>
    </section>
  );
}
