import { Link } from 'react-router-dom';
import { getCategoryById } from '../data/categories';
import type { Project } from '../data/projects';
import { useUiCopy } from '../i18n/copy';
import { useLocale } from '../i18n/locale';
import { ArrowLeft, ArrowUpRight } from './Icons';

export function DemoIntro({ project }: { project: Project }) {
  const { locale } = useLocale();
  const c = useUiCopy();
  const category = getCategoryById(project.categoryId, locale);
  return (
    <header className="demo-hero container">
      <p className="eyebrow demo-hero__eyebrow">
        <span className="eyebrow__index">{project.number}</span>
        <span className="eyebrow__line" aria-hidden="true" />
        <span>{c.demoChrome.liveDemo}</span>
        <span className="demo-hero__sep" aria-hidden="true">
          /
        </span>
        <span>{category.label}</span>
      </p>
      <div className="demo-hero__grid">
        <div className="demo-hero__title-wrap">
          <h1 className="demo-hero__title">{project.title}</h1>
          <p className="demo-hero__tagline serif">{project.demoTitle} — {project.tagline}</p>
        </div>
        <div className="demo-hero__meta">
          <span className="demo-data-badge">
            <i aria-hidden="true" />
            {project.demoDataNote}
          </span>
          <p className="demo-hero__blurb">{project.demoBlurb}</p>
          <span className="demo-hero__case mono">{c.demoChrome.caseLine(project.number, project.code)}</span>
        </div>
      </div>
    </header>
  );
}

export function DemoFooter({ project }: { project: Project }) {
  const c = useUiCopy();
  return (
    <footer className="demo-footer">
      <div className="container demo-footer__inner">
        <Link to={`/?project=${project.slug}`} className="text-link" viewTransition data-cursor="link">
          <ArrowLeft size={14} />
          {c.demoChrome.backToCase}
        </Link>
        <p className="demo-footer__note mono">
          {c.demoChrome.footerNote}
        </p>
        <Link to="/" className="text-link" viewTransition data-cursor="link">
          {c.demoChrome.fullRegister}
          <ArrowUpRight size={14} />
        </Link>
      </div>
    </footer>
  );
}
