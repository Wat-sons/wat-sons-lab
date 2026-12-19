import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { useEffect } from 'react';
import { CommandPalette } from './components/CommandPalette';
import { Cursor } from './components/Cursor';
import { SiteProvider, useSite } from './context/SiteContext';
import { useRouteLifecycle } from './hooks/useRouteLifecycle';
import { LocaleProvider, useLocale, pickLocale } from './i18n/locale';
import { useUiCopy } from './i18n/copy';
import { ThemeProvider } from './lib/theme';
import { DemoPage } from './routes/DemoPage';
import { HomePage } from './routes/HomePage';
import { NotFoundPage } from './routes/NotFoundPage';

// BASE_URL is "/" locally and "/wat-sons-lab/" when built for GitHub Pages.
const ROUTER_BASENAME = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

function AppShell() {
  const { paletteOpen } = useSite();
  const { locale } = useLocale();
  const c = useUiCopy();
  useRouteLifecycle();

  useEffect(() => {
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', c.meta.description);
  }, [c]);

  return (
    <>
      <div id="page" inert={paletteOpen ? true : undefined}>
        <a className="skip-link" href="#main">
          {pickLocale(locale, 'Skip to content', '跳到正文')}
        </a>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/demo/:slug" element={<DemoPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
      <CommandPalette />
      <Cursor />
    </>
  );
}

export default function App() {
  return (
    <LocaleProvider>
      <ThemeProvider>
        <SiteProvider>
          <BrowserRouter basename={ROUTER_BASENAME}>
            <AppShell />
          </BrowserRouter>
        </SiteProvider>
      </ThemeProvider>
    </LocaleProvider>
  );
}
