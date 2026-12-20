import { getSections, type PageSection } from '../data/sections';
import { useUiCopy } from '../i18n/copy';
import { useLocale } from '../i18n/locale';
import { paletteShortcutLabel } from '../lib/platform';
import { Magnetic } from './Magnetic';
import { ArrowUp, ArrowUpRight, ExternalIcon } from './Icons';

interface SiteFooterProps {
  onBackToTop: () => void;
  onNavigateSection: (id: PageSection['id']) => void;
  onOpenPalette: (trigger?: HTMLElement | null) => void;
}

export function SiteFooter({ onBackToTop, onNavigateSection, onOpenPalette }: SiteFooterProps) {
  const shortcut = paletteShortcutLabel();
  const { locale } = useLocale();
  const c = useUiCopy();
  const sections = getSections(locale);
  return (
    <footer id="colophon" className="site-footer section" aria-labelledby="colophon-title" tabIndex={-1}>
      <div className="container">
        <div className="site-footer__head">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__index" aria-hidden="true">—</span>
              <span className="eyebrow__line" aria-hidden="true" />
              <span>{c.footer.eyebrow}</span>
            </p>
            <h2 id="colophon-title" className="site-footer__title">
              {c.footer.titleLead}
              <span className="serif site-footer__title-italic">{c.footer.titleEm}</span>
              {c.footer.titleTail}
            </h2>
          </div>
          <div className="site-footer__intro">
            <p>
              {c.footer.introBefore}
              <span className="serif">{c.footer.introEm}</span>
              {c.footer.introAfter}
            </p>
            <p className="mono site-footer__edition">{c.footer.edition}</p>
          </div>
        </div>

        <div className="site-footer__grid">
          <div className="site-footer__col">
            <h3 className="site-footer__col-title mono">{c.footer.thisBuild}</h3>
            <ul className="site-footer__specs">
              <li>
                <span>{c.footer.engineLabel}</span>
                <span>React 19 · TypeScript · Vite</span>
              </li>
              <li>
                <span>{c.footer.surfaceLabel}</span>
                <span>{c.footer.surfaceValue}</span>
              </li>
              <li>
                <span>{c.footer.typeLabel}</span>
                <span>Archivo · Instrument Serif · JetBrains Mono</span>
              </li>
              <li>
                <span>{c.footer.payloadLabel}</span>
                <span>{c.footer.payloadValue}</span>
              </li>
            </ul>
          </div>

          <div className="site-footer__col">
            <h3 className="site-footer__col-title mono">{c.footer.sections}</h3>
            <ul className="site-footer__links">
              {sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    onClick={(event) => {
                      event.preventDefault();
                      onNavigateSection(section.id);
                    }}
                    data-cursor="link"
                  >
                    <span className="site-footer__link-num mono">{section.number}</span>
                    <span>{section.label}</span>
                    <ArrowUpRight size={15} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="site-footer__col">
            <h3 className="site-footer__col-title mono">{c.footer.elsewhere}</h3>
            <p className="site-footer__elsewhere-copy">{c.footer.elsewhereCopy}</p>
            <a
              className="text-link"
              href="https://github.com/Wat-sons/wat-sons-lab"
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="link"
            >
              {c.footer.siteRepo}
              <ExternalIcon size={14} />
              <span className="sr-only"> — {c.footer.githubAria}</span>
            </a>
            <p className="site-footer__data-note mono">{c.footer.dataNote}</p>
          </div>
        </div>

        <div className="site-footer__actions">
          <Magnetic>
            <button type="button" className="btn btn--primary" onClick={onBackToTop} data-cursor="link">
              {c.footer.backToTop}
              <ArrowUp size={16} />
            </button>
          </Magnetic>
          <Magnetic>
            <button
              type="button"
              className="btn"
              onClick={(event) => onOpenPalette(event.currentTarget)}
              data-cursor="link"
            >
              {c.footer.openPalette}
              <span className="kbd site-footer__kbd">{shortcut}</span>
            </button>
          </Magnetic>
        </div>

        <div className="site-footer__wordmark" aria-hidden="true">
          <span className="site-footer__wordmark-mark" />
          <span>WAT—SONS</span>
          <span className="site-footer__wordmark-slash">/</span>
          <span>LAB</span>
        </div>

        <div className="site-footer__base">
          <span>© 2026 WAT—SONS / LAB</span>
          <span>{c.footer.baseEdition}</span>
          <span>{c.footer.baseNote}</span>
        </div>
      </div>
    </footer>
  );
}
