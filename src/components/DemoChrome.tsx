import { Link } from 'react-router-dom';
import { getCategoryById } from '../data/categories';
import type { Project } from '../data/projects';
import { useUiCopy } from '../i18n/copy';
import { useLocale } from '../i18n/locale';
import { ArrowLeft, ArrowUpRight, ExternalIcon } from './Icons';

export function DemoIntro({ project }: { project: Project }) {
  const { locale } = useLocale();
  const c = useUiCopy();
  const category = getCategoryById(project.category, locale);
  const isReal = project.type === 'product' || project.type === 'tool';
  return (
    <header className="demo-hero container">
      <p className="eyebrow demo-hero__eyebrow">
        <span className="eyebrow__index">{project.number}</span>
        <span className="eyebrow__line" aria-hidden="true" />
        <span>{isReal ? c.demoChrome.inPageStudy : c.demoChrome.labExperiment}</span>
        <span className="demo-hero__sep" aria-hidden="true">
          /
        </span>
        <span>{category.label}</span>
      </p>
      <div className="demo-hero__grid">
        <div className="demo-hero__title-wrap">
          <h1 className="demo-hero__title">{project.name}</h1>
          <p className="demo-hero__tagline serif">{project.demoTitle} — {project.description}</p>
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
      <div className={`demo-context demo-context--${project.type}`} data-type={project.type}>
        <div className="demo-context__main">
          <span className={`kind-tag kind-tag--${project.type}`}>{c.type[project.type]}</span>
          <p>{isReal ? c.demoChrome.studyNoteProject : c.demoChrome.studyNoteLab}</p>
        </div>
        <div className="demo-context__links">
          {project.demoUrl && project.demoKind === 'external' ? (
            <a
              className="demo-context__link"
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="link"
              data-real-demo-link
            >
              {c.demoChrome.openRealDemo}
              <ExternalIcon size={13} />
            </a>
          ) : null}
          <a
            className="demo-context__link"
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="link"
            data-source-link
          >
            {isReal ? c.demoChrome.openRepo : c.demoChrome.openSource}
            <ExternalIcon size={13} />
          </a>
        </div>
      </div>
    </header>
  );
}

export function DemoFooter({ project }: { project: Project }) {
  const c = useUiCopy();
  const isReal = project.type === 'product' || project.type === 'tool';
  return (
    <footer className="demo-footer">
      <div className="container demo-footer__inner">
        <Link to={`/?project=${project.id}`} className="text-link" viewTransition data-cursor="link">
          <ArrowLeft size={14} />
          {c.demoChrome.backToCase}
        </Link>
        <p className="demo-footer__note mono">{c.demoChrome.footerNote}</p>
        <div className="demo-footer__links">
          {project.demoUrl && project.demoKind === 'external' ? (
            <a
              className="text-link"
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="link"
            >
              {c.demoChrome.openRealDemo}
              <ExternalIcon size={13} />
            </a>
          ) : null}
          <a
            className="text-link"
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="link"
          >
            {isReal ? 'GitHub' : c.demoChrome.openSource}
            <ExternalIcon size={13} />
          </a>
          <Link to="/" className="text-link" viewTransition data-cursor="link">
            {c.demoChrome.fullRegister}
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </footer>
  );
}
