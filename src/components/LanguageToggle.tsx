import { useLocale } from '../i18n/locale';

/**
 * Single-button language switch: shows both options, marks the active one and
 * toggles between English and Simplified Chinese. Choice is persisted by LocaleProvider.
 */
export function LanguageToggle() {
  const { locale, toggleLocale } = useLocale();
  return (
    <button
      type="button"
      className="lang-toggle"
      onClick={toggleLocale}
      title={locale === 'zh' ? 'Switch to English' : '切换到中文'}
      data-cursor="link"
      data-lang-toggle
    >
      <span className={locale === 'en' ? 'is-active' : undefined} lang="en">
        EN
      </span>
      <span className="lang-toggle__sep" aria-hidden="true">
        /
      </span>
      <span className={locale === 'zh' ? 'is-active' : undefined} lang="zh-CN">
        中
      </span>
      <span className="sr-only">{locale === 'zh' ? '切换到英文' : 'Switch to Chinese'}</span>
    </button>
  );
}
