import type { Project, ProjectKind } from '../data/projects';
import { getProjects } from '../i18n/projectCopy';
import { useLocale } from '../i18n/locale';
import { useUiCopy } from '../i18n/copy';
import { buildHomeSearch, type FilterState } from '../lib/urlState';
import { ArrowDown } from './Icons';
import { ProjectCard } from './ProjectCard';
import { Reveal } from './Reveal';

interface SelectedWorksProps {
  filters: FilterState;
  onOpenProject: (slug: Project['slug'], trigger: HTMLElement | null) => void;
  onExploreIndex: () => void;
}

export function SelectedWorks({ filters, onOpenProject, onExploreIndex }: SelectedWorksProps) {
  const { locale } = useLocale();
  const c = useUiCopy();
  const projects = getProjects(locale);
  const groups: Array<{
    kind: ProjectKind;
    label: string;
    hint: string;
    meta: string;
  }> = [
    {
      kind: 'project',
      label: c.works.projectGroupLabel,
      hint: c.works.projectGroupHint,
      meta: c.works.projectGroupMeta,
    },
    {
      kind: 'lab',
      label: c.works.labGroupLabel,
      hint: c.works.labGroupHint,
      meta: c.works.labGroupMeta,
    },
  ];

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
          {groups.map((group) => {
            const groupProjects = projects.filter((project) => project.kind === group.kind);
            return (
              <div className={`works__group works__group--${group.kind}`} key={group.kind} data-kind={group.kind}>
                <Reveal className="works__group-head">
                  <div className="works__group-title">
                    <span className="works__group-label">{group.label}</span>
                    <span className="mono works__group-meta">{group.meta}</span>
                  </div>
                  <p className="works__group-hint mono">{group.hint}</p>
                </Reveal>
                {groupProjects.map((project) => {
                  const href = `?${buildHomeSearch({
                    category: filters.category,
                    kind: filters.kind,
                    query: filters.query,
                    project: project.slug,
                  })}`;
                  return (
                    <Reveal key={project.slug} delay={40}>
                      <ProjectCard project={project} href={href} onOpen={onOpenProject} />
                    </Reveal>
                  );
                })}
              </div>
            );
          })}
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
