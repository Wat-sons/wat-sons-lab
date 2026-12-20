import type { Project } from '../data/projects';
import { getFeaturedProjects } from '../data/projects';
import { getProjects } from '../i18n/projectCopy';
import { useLocale } from '../i18n/locale';
import { useUiCopy } from '../i18n/copy';
import { buildHomeSearch, type FilterState } from '../lib/urlState';
import { ArrowDown } from './Icons';
import { ProjectCard, type WorkCardVariant } from './ProjectCard';
import { Reveal } from './Reveal';

interface SelectedWorksProps {
  filters: FilterState;
  onOpenProject: (slug: Project['id'], trigger: HTMLElement | null) => void;
  onExploreIndex: () => void;
}

const VARIANTS: WorkCardVariant[] = ['lead', 'reverse', 'split', 'band'];

export function SelectedWorks({ filters, onOpenProject, onExploreIndex }: SelectedWorksProps) {
  const { locale } = useLocale();
  const c = useUiCopy();
  const localized = getProjects(locale);
  const featuredIds = new Set(getFeaturedProjects().map((project) => project.id));
  const featured = localized.filter((project) => featuredIds.has(project.id));

  return (
    <section id="work" className="works section" aria-labelledby="work-title" tabIndex={-1}>
      <div className="works__bridge container" aria-hidden="true">
        <div className="works__bridge-inner">
          <span className="works__bridge-line" />
          <span className="works__bridge-node" />
          <span className="mono">{c.works.bridge}</span>
        </div>
      </div>
      <div className="container">
        <Reveal className="works__head">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__index">02</span>
              <span className="eyebrow__line" aria-hidden="true" />
              <span>{c.works.eyebrow}</span>
            </p>
            <h2 id="work-title" className="works__title">
              {c.works.titleLead}
              <span className="serif works__title-italic">{c.works.titleEm}</span>
              {c.works.titleTail}
            </h2>
          </div>
          <div className="works__intro">
            <p>{c.works.intro}</p>
            <p className="works__hint mono">
              <span className="works__hint-desktop">{c.works.hintDesktop}</span>
              <span className="works__hint-touch">{c.works.hintTouch}</span>
            </p>
          </div>
        </Reveal>

        <div className="works__list">
          <div className="works__group works__group--featured" data-group="featured">
            <Reveal className="works__group-head">
              <div className="works__group-title">
                <span className="works__group-label">{c.works.groupLabel}</span>
                <span className="mono works__group-meta">{c.works.groupMeta}</span>
              </div>
              <p className="works__group-hint mono">{c.works.groupHint}</p>
            </Reveal>
            {featured.map((project) => {
              const rank = project.featuredRank ?? 1;
              const variant = VARIANTS[Math.max(0, Math.min(VARIANTS.length - 1, rank - 1))] ?? 'split';
              const href = `?${buildHomeSearch({
                category: filters.category,
                type: filters.type,
                legacyKind: filters.legacyKind,
                query: filters.query,
                project: project.id,
              })}`;
              return (
                <Reveal key={project.id} delay={40}>
                  <ProjectCard project={project} href={href} onOpen={onOpenProject} variant={variant} />
                </Reveal>
              );
            })}
          </div>
        </div>

        <Reveal className="works__outro">
          <div className="works__outro-copy">
            <span className="mono">{c.works.outroLabel}</span>
            <p>
              {c.works.outroBefore}
              <span className="serif">{c.works.outroEm}</span>
              {c.works.outroAfter}
            </p>
          </div>
          <button type="button" className="btn btn--ghost" onClick={onExploreIndex} data-cursor="link">
            {c.works.jumpToIndex}
            <ArrowDown size={16} />
          </button>
        </Reveal>
      </div>
    </section>
  );
}
