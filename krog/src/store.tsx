import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { AppState, Settings, Tier } from './types';
import { DEFAULT_RULES, TIERS } from './logic/rules';
import { buildPlan } from './logic/schedule';
import { kvGet, kvSet } from './storage';
import { writeSchedule } from './notify';

export const DEFAULT_SETTINGS: Settings = {
  rules: DEFAULT_RULES,
  dailyLimit: 5,
  notifyHour: 9,
  notificationsOn: false,
  dailyCalendarReminder: true,
};

export function emptyState(): AppState {
  return { version: 1, people: {}, settings: { ...DEFAULT_SETTINGS, rules: { ...DEFAULT_RULES } } };
}

function migrate(s: AppState): AppState {
  const rules = { ...DEFAULT_RULES } as Record<Tier, (typeof DEFAULT_RULES)[Tier]>;
  for (const t of TIERS) rules[t] = { ...DEFAULT_RULES[t], ...(s.settings?.rules?.[t] ?? {}) };
  return {
    version: 1,
    people: s.people ?? {},
    demo: s.demo,
    settings: { ...DEFAULT_SETTINGS, ...(s.settings ?? {}), rules },
  };
}

export function parseBackup(text: string): AppState {
  const data = JSON.parse(text) as AppState;
  if (!data || data.version !== 1 || typeof data.people !== 'object') throw new Error('Neveljavna datoteka');
  return migrate(data);
}

interface Toast {
  id: number;
  text: string;
  undo?: () => void;
}

interface Store {
  state: AppState;
  ready: boolean;
  now: Date;
  update: (fn: (s: AppState) => AppState) => void;
  toast: (text: string, undo?: () => void) => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(emptyState);
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [toasts, setToasts] = useState<Toast[]>([]);
  const tid = useRef(0);

  useEffect(() => {
    kvGet<AppState>('state').then((s) => {
      if (s && s.version === 1) setState(migrate(s));
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      kvSet('state', state);
      writeSchedule(state, buildPlan(state, 14, new Date())).catch(() => undefined);
    }, 250);
    return () => clearTimeout(t);
  }, [state, ready]);

  // Osveži "danes", ko se aplikacija vrne v ospredje ali poteče dan
  useEffect(() => {
    const tick = () => setNow(new Date());
    const vis = () => document.visibilityState === 'visible' && tick();
    document.addEventListener('visibilitychange', vis);
    const iv = setInterval(tick, 10 * 60 * 1000);
    return () => {
      document.removeEventListener('visibilitychange', vis);
      clearInterval(iv);
    };
  }, []);

  const update = useCallback((fn: (s: AppState) => AppState) => setState((s) => fn(s)), []);

  const toast = useCallback((text: string, undo?: () => void) => {
    const id = ++tid.current;
    setToasts((ts) => [...ts.slice(-1), { id, text, undo }]);
    setTimeout(() => setToasts((ts) => ts.filter((t) => t.id !== id)), undo ? 6000 : 3200);
  }, []);

  return (
    <Ctx.Provider value={{ state, ready, now, update, toast }}>
      {children}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            <span>{t.text}</span>
            {t.undo && (
              <button
                className="toast-undo"
                onClick={() => {
                  t.undo?.();
                  setToasts((ts) => ts.filter((x) => x.id !== t.id));
                }}
              >
                Razveljavi
              </button>
            )}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider manjka');
  return s;
}
