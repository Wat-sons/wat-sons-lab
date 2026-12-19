import { useTheme } from '../lib/theme';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useUiCopy } from '../i18n/copy';
import { MoonIcon, SunIcon } from './Icons';

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  const c = useUiCopy();
  const reduced = useReducedMotion();
  return (
    <button
      type="button"
      className={`theme-toggle ${compact ? 'theme-toggle--compact' : ''}`.trim()}
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? c.chrome.theme.darkAria : c.chrome.theme.lightAria}
      title={theme === 'dark' ? c.chrome.theme.darkTitle : c.chrome.theme.lightTitle}
      data-cursor="link"
      data-reduced={reduced ? 'true' : 'false'}
    >
      <span className="theme-toggle__icon" aria-hidden="true">
        {theme === 'dark' ? <SunIcon size={17} /> : <MoonIcon size={17} />}
      </span>
      <span className="theme-toggle__text">{theme === 'dark' ? c.chrome.theme.dark : c.chrome.theme.light}</span>
    </button>
  );
}
