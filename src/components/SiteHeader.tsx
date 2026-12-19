import { useLocation, useNavigate, Link } from 'react-router-dom';
import type { Project } from '../data/projects';
import { getSections, type PageSection } from '../data/sections';
import { useSite } from '../context/SiteContext';
import { useUiCopy } from '../i18n/copy';
import { getProjectBySlug } from '../i18n/projectCopy';
import { useLocale } from '../i18n/locale';
import { paletteShortcutLabel } from '../lib/platform';
import { scrollToTop } from '../lib/scroll';
import { ArrowLeft, SearchIcon } from './Icons';
import { LanguageToggle } from './LanguageToggle';
import { ScrollProgress } from './ScrollProgress';
import { ThemeToggle } from './ThemeToggle';

interface SiteHeaderProps {
  variant?: 'home' | 'demo';
  activeSection?: string;
  onNavigateSection?: (id: PageSection['id']) => void;
  projectSlug?: string;
}

export function SiteHeader({
  variant = 'home',
  activeSection = 'top',
  onNavigateSection,
  projectSlug,
}: SiteHeaderProps) {
  const { openPalette } = useSite();
  const { locale } = useLocale();
  const c = useUiCopy();
  const sections = getSections(locale);
  const navigate = useNavigate();
  const location = useLocation();
  const shortcut = paletteShortcutLabel();
  const homeHref = import.meta.env.BASE_URL || '/';
  const project: Project | undefined =
    variant === 'demo' ? getProjectBySlug(projectSlug ?? location.pathname.split('/').pop(), locale) : undefined;

  const onBrandClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (variant === 'home') scrollToTop();
    else navigate('/');
  };

  const onNavClick = (event: React.MouseEvent<HTMLAnchorElement>, id: PageSection['id']) => {
    event.preventDefault();
    onNavigateSection?.(id);
  };

  return (
    <header className={`site-header site-header--${variant}`}>
      <div className="site-header__inner container">
        <a
          className={`brand ${variant === 'home' && activeSection === 'top' ? 'is-active' : ''}`}
          href={homeHref}
          onClick={onBrandClick}
          aria-label={variant === 'home' ? c.chrome.brandTopAria : c.chrome.brandHomeAria}
          aria-current={variant === 'home' && activeSection === 'top' ? 'location' : undefined}
          data-cursor="link"
        >
          <span className="brand__mark" aria-hidden="true" />
          <span className="brand__word">
            WAT—SONS <span className="brand__slash">/</span> LAB
          </span>
        </a>

        {variant === 'home' ? (
          <nav className="primary-nav" aria-label={c.chrome.navAria}>
            {sections.filter((section) => section.id !== 'top').map((section) => {
              const isActive = activeSection === section.id;
              return (
                <a
                  key={section.id}
                  className={`primary-nav__link ${isActive ? 'is-active' : ''}`}
                  href={`#${section.id}`}
                  onClick={(event) => onNavClick(event, section.id)}
                  aria-current={isActive ? 'location' : undefined}
                  data-cursor="link"
                >
                  <span className="primary-nav__dot" aria-hidden="true" />
                  <span>{section.navLabel}</span>
                  <span className="primary-nav__num" aria-hidden="true">
                    {section.number}
                  </span>
                </a>
              );
            })}
          </nav>
        ) : (
          <div className="demo-crumb">
            <Link
              to={project ? `/?project=${project.slug}` : '/'}
              className="demo-crumb__link"
              viewTransition
              data-cursor="link"
            >
              <ArrowLeft size={14} />
              <span className="demo-crumb__long">{c.chrome.backToCaseLong}</span>
              <span className="demo-crumb__short">{c.chrome.backToCaseShort}</span>
            </Link>
            {project ? (
              <span className="demo-crumb__meta mono">
                {project.code} · {project.title}
              </span>
            ) : null}
          </div>
        )}

        <div className="site-header__tools">
          <LanguageToggle />
          <ThemeToggle />
          <button
            type="button"
            className="palette-trigger"
            onClick={(event) => openPalette(event.currentTarget)}
            aria-haspopup="dialog"
            aria-keyshortcuts="Control+K Meta+K"
            data-palette-trigger
            data-cursor="link"
          >
            <SearchIcon size={15} />
            <span className="palette-trigger__label">{c.chrome.search}</span>
            <span className="palette-trigger__keys" aria-hidden="true">
              {shortcut}
            </span>
            <span className="sr-only">{c.chrome.openCommandMenuSr}</span>
          </button>
        </div>
      </div>
      <ScrollProgress />
    </header>
  );
}
