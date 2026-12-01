import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { StoreProvider } from './store';
import { registerSW } from './notify';
import { kvGet, kvSet } from './storage';
import { dayKey } from './logic/util';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <App />
    </StoreProvider>
  </StrictMode>,
);

if (import.meta.env.PROD && import.meta.env.VITE_EMBED !== '1') registerSW();

// Če današnji seznam vidiš v aplikaciji, ti ga obvestilo ne ponovi
kvGet<{ hour?: number }>('notify-schedule').then((s) => {
  if (new Date().getHours() >= (s?.hour ?? 9)) kvSet('notify-last', dayKey(new Date()));
});
