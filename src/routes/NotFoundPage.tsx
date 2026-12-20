import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { useUiCopy } from '../i18n/copy';
import { paletteShortcutLabel } from '../lib/platform';
import { ArrowLeft, ArrowUpRight, SearchIcon } from '../components/Icons';
import { LanguageToggle } from '../components/LanguageToggle';
import { ThemeToggle } from '../components/ThemeToggle';

export function NotFoundPage() {
  const { openPalette } = useSite();
  const c = useUiCopy();
  const shortcut = paletteShortcutLabel();

  useEffect(() => {
    document.title = c.meta.notFoundTitle;
  }, [c.meta.notFoundTitle]);

  return (
    <div className="notfound-page">
      <header className="notfound__bar container">
        <Link to="/" className="brand" aria-label={c.notFound.brandAria} data-cursor="link">
          <span className="brand__mark" aria-hidden="true" />
          <span className="brand__word">
            WAT—SONS <span className="brand__slash">/</span> LAB
          </span>
        </Link>
        <div className="site-header__tools">
          <LanguageToggle />
          <ThemeToggle />
          <button
            type="button"
            className="palette-trigger"
            onClick={(event) => openPalette(event.currentTarget)}
            data-palette-trigger
            data-cursor="link"
          >
            <SearchIcon size={15} />
            <span className="palette-trigger__label">{c.notFound.search}</span>
            <span className="palette-trigger__keys" aria-hidden="true">
              {shortcut}
            </span>
            <span className="sr-only">{c.notFound.openCommandMenuSr}</span>
          </button>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="notfound container">
        <div className="notfound__figure" aria-hidden="true">
          <span className="notfound__code">404</span>
          <span className="notfound__cross">+</span>
          <span className="notfound__fig mono">{c.notFound.figLabel}</span>
        </div>
        <div className="notfound__copy">
          <p className="eyebrow">
            <span className="eyebrow__mark" aria-hidden="true" />
            <span>{c.notFound.eyebrow}</span>
          </p>
          <h1 className="notfound__title">
            {c.notFound.titleLead}
            <span className="serif">{c.notFound.titleEm}</span>
            {c.notFound.titleTail}
          </h1>
          <p className="notfound__text">
            {c.notFound.text}
          </p>
          <div className="notfound__actions">
            <Link to="/" className="btn btn--primary" viewTransition data-cursor="link">
              <ArrowLeft size={16} />
              {c.notFound.backToRegister}
            </Link>
            <button
              type="button"
              className="btn"
              onClick={(event) => openPalette(event.currentTarget)}
              data-cursor="link"
            >
              {c.notFound.openPalette}
              <ArrowUpRight size={16} />
            </button>
          </div>
        </div>
      </main>
      <footer className="notfound__foot container">
            <span className="mono">WAT—SONS / LAB · Vol. 02</span>
        <span className="mono">{c.notFound.footError}</span>
      </footer>
    </div>
  );
}
