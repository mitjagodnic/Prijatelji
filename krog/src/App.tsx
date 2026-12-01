import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ClipboardCheck, Scale, Settings2, Sun, Users } from 'lucide-react';
import type { ActionType, LogType } from './types';
import { useStore } from './store';
import { Today } from './screens/Today';
import { Review } from './screens/Review';
import { People } from './screens/People';
import { Rules } from './screens/Rules';
import { More } from './screens/More';
import { PersonSheet } from './screens/PersonSheet';
import { QuizOverlay } from './screens/Questionnaire';
import { LogModal, ComposeModal } from './screens/Actions';

export const EMBED = import.meta.env.VITE_EMBED === '1';

export type Tab = 'today' | 'review' | 'people' | 'rules' | 'more';

type Overlay =
  | { kind: 'person'; id: string }
  | { kind: 'quiz'; id: string }
  | { kind: 'log'; id: string; action?: LogType }
  | { kind: 'compose'; id: string; action: ActionType | 'birthday' | 'gift' };

interface UI {
  tab: Tab;
  go: (t: Tab) => void;
  openPerson: (id: string) => void;
  openQuiz: (id: string) => void;
  openLog: (id: string, action?: LogType) => void;
  openCompose: (id: string, action: ActionType | 'birthday' | 'gift') => void;
  /** Zamenja zgornji list z beleženjem stika (brez novega vnosa v zgodovino) */
  swapToLog: (id: string, action?: LogType) => void;
  close: () => void;
}

const UICtx = createContext<UI | null>(null);
export function useUI(): UI {
  const u = useContext(UICtx);
  if (!u) throw new Error('UI manjka');
  return u;
}

const TABS: { id: Tab; label: string; icon: typeof Sun }[] = [
  { id: 'today', label: 'Danes', icon: Sun },
  { id: 'review', label: 'Pregled', icon: ClipboardCheck },
  { id: 'people', label: 'Ljudje', icon: Users },
  { id: 'rules', label: 'Pravila', icon: Scale },
  { id: 'more', label: 'Več', icon: Settings2 },
];

export default function App() {
  const { state, ready } = useStore();
  const [tab, setTab] = useState<Tab>('today');
  const [stack, setStack] = useState<Overlay[]>([]);
  const depth = useRef(0);

  // Gumb "nazaj" na telefonu zapre zgornji list
  useEffect(() => {
    const onPop = () => {
      if (depth.current > 0) {
        depth.current--;
        setStack((s) => s.slice(0, -1));
      }
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // V vgrajenem predogledu (iframe) zgodovine brskalnika ne uporabljamo
  const useHistory = useRef(!EMBED);

  const push = useCallback((o: Overlay) => {
    setStack((s) => [...s, o]);
    if (!useHistory.current) return;
    try {
      history.pushState({ krog: depth.current + 1 }, '');
      depth.current++;
    } catch {
      useHistory.current = false;
    }
  }, []);

  const close = useCallback(() => {
    if (useHistory.current && depth.current > 0) {
      history.back();
      return;
    }
    setStack((s) => s.slice(0, -1));
  }, []);

  const go = useCallback((t: Tab) => {
    setTab(t);
    window.scrollTo({ top: 0 });
  }, []);

  const ui = useMemo<UI>(
    () => ({
      tab,
      go,
      close,
      openPerson: (id) => push({ kind: 'person', id }),
      openQuiz: (id) => push({ kind: 'quiz', id }),
      openLog: (id, action) => push({ kind: 'log', id, action }),
      openCompose: (id, action) => push({ kind: 'compose', id, action }),
      swapToLog: (id, action) => setStack((s) => [...s.slice(0, -1), { kind: 'log', id, action }]),
    }),
    [tab, go, close, push],
  );

  const pending = useMemo(
    () => Object.values(state.people).filter((p) => p.status === 'new').length,
    [state.people],
  );

  // Ko se zapre list, ki ga ni več (npr. izbrisana oseba), počisti
  const visible = stack.filter((o) => state.people[o.id]);

  useEffect(() => {
    document.body.style.overflow = visible.some((o) => o.kind === 'person' || o.kind === 'quiz') ? 'hidden' : '';
  }, [visible]);

  if (!ready) return null;

  return (
    <UICtx.Provider value={ui}>
      <main className="app">
        {tab === 'today' && <Today />}
        {tab === 'review' && <Review />}
        {tab === 'people' && <People />}
        {tab === 'rules' && <Rules />}
        {tab === 'more' && <More />}
      </main>
      <nav className="tabbar" aria-label="Glavni meni">
        {TABS.map((t) => (
          <button
            key={t.id}
            className="tab"
            aria-current={tab === t.id ? 'page' : undefined}
            onClick={() => go(t.id)}
          >
            <t.icon size={22} aria-hidden />
            {t.label}
            {t.id === 'review' && pending > 0 && <span className="badge">{pending > 99 ? '99+' : pending}</span>}
          </button>
        ))}
      </nav>
      {visible.map((o, i) => {
        const key = `${o.kind}-${o.id}-${i}`;
        if (o.kind === 'person') return <PersonSheet key={key} id={o.id} />;
        if (o.kind === 'quiz') return <QuizOverlay key={key} id={o.id} />;
        if (o.kind === 'log') return <LogModal key={key} id={o.id} action={o.action} />;
        return <ComposeModal key={key} id={o.id} action={o.action} />;
      })}
    </UICtx.Provider>
  );
}
