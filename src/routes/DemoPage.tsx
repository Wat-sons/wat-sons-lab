import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { DemoFooter, DemoIntro } from '../components/DemoChrome';
import { SiteHeader } from '../components/SiteHeader';
import { useUiCopy } from '../i18n/copy';
import { useLocale } from '../i18n/locale';
import { getProjectBySlug } from '../i18n/projectCopy';
import { AttentionDemo } from './demos/AttentionDemo';
import { FlightyDemo } from './demos/FlightyDemo';
import { LedgerDemo } from './demos/LedgerDemo';
import { TypefieldDemo } from './demos/TypefieldDemo';
import { XcpcDemo } from './demos/XcpcDemo';
import { NotFoundPage } from './NotFoundPage';

export function DemoPage() {
  const { slug } = useParams<{ slug: string }>();
  const { locale } = useLocale();
  const c = useUiCopy();
  const project = getProjectBySlug(slug, locale);

  useEffect(() => {
    if (project) document.title = c.meta.demoTitle(project.title);
  }, [project, c.meta]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [slug]);

  if (!project) return <NotFoundPage />;

  return (
    <div className="demo-page">
      <SiteHeader variant="demo" projectSlug={project.slug} />
      <main id="main" tabIndex={-1} className={`demo demo--${project.slug}`}>
        <DemoIntro project={project} />
        {project.slug === 'flighty' ? <FlightyDemo /> : null}
        {project.slug === 'xcpc-vp-tracker' ? <XcpcDemo /> : null}
        {project.slug === 'attention-atlas' ? <AttentionDemo /> : null}
        {project.slug === 'ledgerline' ? <LedgerDemo /> : null}
        {project.slug === 'typefield' ? <TypefieldDemo /> : null}
        <DemoFooter project={project} />
      </main>
    </div>
  );
}
