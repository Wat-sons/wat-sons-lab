import type { Project } from '../data/projects';
import { getProjects } from '../i18n/projectCopy';
import { useLocale } from '../i18n/locale';
import { useUiCopy } from '../i18n/copy';
import { buildHomeSearch, type FilterState } from '../lib/urlState';
import { ProjectCard } from './ProjectCard';
import { Reveal } from './Reveal';

interface ExperimentsProps {
  filters: FilterState;
  onOpenProject: (slug: Project['id'], trigger: HTMLElement | null) => void;
}

export function Experiments({ filters, onOpenProject }: ExperimentsProps) {
  const { locale } = useLocale();
  const c = useUiCopy();
  const experiments = getProjects(locale).filter((project) => project.type === 'experiment');

  return (
    <section id="experiments" className="experiments section" aria-labelledby="experiments-title" tabIndex={-1}>
      <div className="container">
        <Reveal className="section__head experiments__head">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__index">04</span>
              <span className="eyebrow__line" aria-hidden="true" />
              <span>{c.experiments.eyebrow}</span>
            </p>
            <h2 id="experiments-title" className="section__title">
              {c.experiments.titleLead}
              <span className="serif section__title-italic">{c.experiments.titleEm}</span>
              {c.experiments.titleTail}
            </h2>
          </div>
          <p className="section__lede">{c.experiments.lede}</p>
        </Reveal>

        <div className="lab-bench" data-lab-bench>
          {experiments.map((project, index) => {
            const href = `?${buildHomeSearch({
              category: filters.category,
              type: filters.type,
              legacyKind: filters.legacyKind,
              query: filters.query,
              project: project.id,
            })}`;
            return (
              <Reveal key={project.id} delay={index * 70}>
                <ProjectCard
                  project={project}
                  href={href}
                  onOpen={onOpenProject}
                  variant="experiment"
                />
              </Reveal>
            );
          })}
        </div>

        <Reveal className="experiments__outro">
          <p className="mono">{c.experiments.hint}</p>
        </Reveal>
      </div>
    </section>
  );
}
