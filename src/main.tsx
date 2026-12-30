import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import './styles/tokens.css';
import './styles/app.css';
import App from './App';
import { applyTheme, readStoredTheme } from './theme';
import { registerSW } from 'virtual:pwa-register';

registerSW({ immediate: true });

const stored = readStoredTheme();
applyTheme(stored.mode, stored.accent);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
