import { useLocale } from '../../i18n/locale';

/**
 * Static archive card for the previous personal homepage. Not an operational data plate:
 * it only records the old home's name, date and three checked facts.
 */
export function ArchivePreview({ running }: { running: boolean }) {
  const { locale } = useLocale();
  const zh = locale === 'zh';
  return (
    <div className={`art art--archive ${running ? 'is-running' : ''}`} data-running={running}>
      <div className="art__head">
        <span className="art__kicker">{zh ? '旧版主页 / 档案' : 'Previous home / archive'}</span>
        <span className="art__data">{zh ? '旧档案 · 静态事实' : 'LEGACY · STATIC FACTS'}</span>
      </div>
      <div className="archive-card" aria-hidden="true">
        <span className="archive-card__stamp mono">{zh ? '旧版 / 2026.10' : 'OLD HOME / 2026.10'}</span>
        <p className="archive-card__line serif">quchen — AI / Algorithms / Building</p>
        <div className="archive-card__rows">
          <div>
            <strong>03</strong>
            <span>{zh ? '项目' : 'projects'}</span>
          </div>
          <div>
            <strong>23</strong>
            <span>{zh ? '奖项' : 'awards'}</span>
          </div>
          <div>
            <strong>00</strong>
            <span>{zh ? '运行时依赖' : 'runtime deps'}</span>
          </div>
        </div>
        <div className="archive-card__rule" />
        <p className="archive-card__note mono">
          {zh ? '保留来路 · 不是当前主站' : 'kept for provenance · not the current register'}
        </p>
      </div>
      <div className="art__foot">
        <span>{zh ? '旧版个人主页' : 'Previous personal homepage'}</span>
        <span>{zh ? '仅档案' : 'Archive only'}</span>
      </div>
    </div>
  );
}
