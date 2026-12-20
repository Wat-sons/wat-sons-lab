import type { ProjectSlug } from '../data/projects';

export function ProjectMark({ slug }: { slug: ProjectSlug }) {
  return (
    <svg className="project-mark" viewBox="0 0 72 44" aria-hidden="true" focusable="false">
      {slug === 'flightly' ? (
        <>
          <path d="M8 28C24 4 46 6 64 24" className="project-mark__line" />
          <path d="M8 28C30 34 44 22 64 24" className="project-mark__line project-mark__line--soft" />
          <circle cx="8" cy="28" r="3.5" className="project-mark__fill" />
          <circle cx="64" cy="24" r="3.5" className="project-mark__fill" />
          <rect x="33" y="12" width="7" height="7" className="project-mark__accent" />
          <path d="M8 39h18M46 39h18" className="project-mark__line project-mark__line--soft" />
        </>
      ) : null}
      {slug === 'xcpc-vp-tracker' ? (
        <>
          {Array.from({ length: 4 }, (_, col) =>
            Array.from({ length: 3 }, (_, row) => {
              const index = col * 3 + row;
              const filled = index === 1 || index === 4 || index === 9 || index === 10;
              return (
                <rect
                  key={index}
                  x={8 + col * 12}
                  y={6 + row * 11}
                  width="9"
                  height="8"
                  className={filled ? 'project-mark__fill' : 'project-mark__stroke'}
                />
              );
            }),
          )}
          <rect x="58" y="6" width="6" height="6" className="project-mark__accent" />
        </>
      ) : null}
      {slug === 'attention-atlas' ? (
        <>
          <circle cx="13" cy="10" r="4" className="project-mark__stroke" />
          <circle cx="13" cy="23" r="4" className="project-mark__fill" />
          <circle cx="13" cy="36" r="4" className="project-mark__stroke" />
          <circle cx="59" cy="12" r="4" className="project-mark__stroke" />
          <circle cx="59" cy="28" r="4" className="project-mark__fill" />
          <path d="M17 10C34 10 38 12 55 12M17 23C34 23 38 28 55 28M17 36C34 36 38 12 55 12" className="project-mark__line" />
          <path d="M13 23C33 23 39 28 55 28" className="project-mark__line project-mark__line--accent" />
        </>
      ) : null}
      {slug === 'ledgerline' ? (
        <>
          <path d="M8 6v32M64 6v32" className="project-mark__line project-mark__line--soft" />
          {[34, 22, 14, 10, 7].map((width, index) => (
            <rect
              key={index}
              x="15"
              y={8 + index * 6}
              width={width}
              height="3"
              className={index < 2 ? 'project-mark__accent' : 'project-mark__fill'}
            />
          ))}
        </>
      ) : null}
      {slug === 'typefield' ? (
        <>
          <text x="7" y="34" className="project-mark__type">
            Aa
          </text>
          <path d="M46 8v28M54 8v28M62 8v28" className="project-mark__line project-mark__line--soft" />
          <rect x="48" y="28" width="14" height="7" className="project-mark__accent" />
        </>
      ) : null}
      {slug === 'study-archive' ? (
        <>
          <rect x="8" y="8" width="34" height="26" className="project-mark__stroke" />
          <rect x="18" y="14" width="34" height="24" className="project-mark__fill" />
          <path d="M25 23h17M25 29h11" className="project-mark__line project-mark__line--soft" />
          <circle cx="55" cy="30" r="5" className="project-mark__accent" />
        </>
      ) : null}
      {slug === 'food-price-radar' ? (
        <>
          <path d="M8 36V14M28 36V8M48 36V20M64 36V26" className="project-mark__line" />
          <path d="M8 24L28 16L48 25L64 18" className="project-mark__line project-mark__line--accent" />
          <circle cx="28" cy="16" r="2.5" className="project-mark__fill" />
          <circle cx="64" cy="18" r="2.5" className="project-mark__fill" />
        </>
      ) : null}
      {slug === 'data-driven-homepage' ? (
        <>
          <path d="M8 16L36 6L64 16V38H8Z" className="project-mark__stroke" />
          <path d="M20 38V24h10v14M38 24h16v8H38z" className="project-mark__line" />
          <rect x="42" y="27" width="8" height="2" className="project-mark__accent" />
        </>
      ) : null}
    </svg>
  );
}
