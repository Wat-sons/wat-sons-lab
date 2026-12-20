import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource/instrument-serif/400-italic.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/chrome.css';
import './styles/hero.css';
import './styles/home.css';
import './styles/previews.css';
import './styles/overlays.css';
import './styles/demos.css';
import './styles/i18n.css';
import './styles/v2.css';
import './styles/food-radar-preview.css';
import './styles/study-preview.css';
import './styles/v25.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
