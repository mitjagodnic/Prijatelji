import { useState } from 'react';
import { Copy, Frown, Meh, Smile, Send, AtSign, Mail } from 'lucide-react';
import type { ActionType, LogType } from '../types';
import { useStore } from '../store';
import { useUI } from '../App';
import { ACTIONS, ACTION_ORDER } from '../logic/rules';
import { contactLinks, messageFor } from '../logic/templates';
import { dayKey, uid } from '../logic/util';
import { ActionIcon, Modal } from '../components/bits';

/** Zabeleži stik: kaj je bilo in kako je bilo */
export function LogModal({ id, action }: { id: string; action?: LogType }) {
  const { state, update, toast } = useStore();
  const ui = useUI();
  const p = state.people[id];
  const [type, setType] = useState<LogType>(action ?? 'message');
  const [date, setDate] = useState(dayKey(new Date()));
  const [rating, setRating] = useState<-1 | 0 | 1 | undefined>(undefined);
  const [note, setNote] = useState('');
  if (!p) return null;
  const inPerson = type !== 'message' && type !== 'call' && type !== 'birthday';
  const types: LogType[] = [...ACTION_ORDER, ...(action === 'birthday' ? (['birthday'] as LogType[]) : [])];

  const save = () => {
    const [y, m, d] = date.split('-').map(Number);
    const when = new Date(y, m - 1, d, new Date().getHours(), new Date().getMinutes());
    const entry = { id: uid(), date: when.toISOString(), type, rating, note: note.trim() || undefined };
    const prev = p;
    update((s) => ({
      ...s,
      people: {
        ...s.people,
        [id]: { ...s.people[id], log: [...s.people[id].log, entry], snoozedUntil: undefined },
      },
    }));
    ui.close();
    toast('Zabeleženo', () => update((s) => ({ ...s, people: { ...s.people, [id]: prev } })));
  };

  return (
    <Modal onClose={ui.close} label="Zabeleži stik">
      <div>
        <h3>Zabeleži stik</h3>
        <p className="muted">{p.name}</p>
      </div>
      <div>
        <p className="small muted" style={{ marginBottom: 8 }}>Kaj je bilo?</p>
        <div className="chips wrap">
          {types.map((t) => (
            <button key={t} className="chip" aria-pressed={type === t} onClick={() => setType(t)}>
              <ActionIcon type={t} size={15} />
              {t === 'birthday' ? 'Čestitka' : ACTIONS[t].label}
            </button>
          ))}
        </div>
      </div>
      <label className="field">
        Kdaj
        <input className="input" type="date" value={date} max={dayKey(new Date())} onChange={(e) => setDate(e.target.value || dayKey(new Date()))} />
      </label>
      <div>
        <p className="small muted" style={{ marginBottom: 8 }}>
          {inPerson ? 'Kako se počutiš po srečanju?' : 'Kako je bilo? (neobvezno)'}
        </p>
        <div className="rating">
          {(
            [
              [-1, 'Izčrpano', Frown],
              [0, 'V redu', Meh],
              [1, 'Napolnjeno', Smile],
            ] as const
          ).map(([v, l, Icon]) => (
            <button key={v} className="opt" aria-pressed={rating === v} onClick={() => setRating(rating === v ? undefined : v)}>
              <Icon size={22} aria-hidden />
              <small style={{ color: 'inherit', fontWeight: 600 }}>{l}</small>
            </button>
          ))}
        </div>
        <p className="small muted" style={{ marginTop: 6 }}>Ocene sčasoma popravijo energijo odnosa in s tem pravila.</p>
      </div>
      <label className="field">
        Opomba
        <input className="input" value={note} placeholder="Npr. ima novo službo" onChange={(e) => setNote(e.target.value)} />
      </label>
      <div className="row">
        <button className="btn btn-soft" onClick={ui.close}>
          Prekliči
        </button>
        <button className="btn btn-primary grow" onClick={save}>
          Shrani
        </button>
      </div>
    </Modal>
  );
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

/** Pripravi sporočilo s predlogo in ga pošlji po SMS, WhatsAppu, Instagramu ali e-pošti */
export function ComposeModal({ id, action }: { id: string; action: ActionType | 'birthday' | 'gift' }) {
  const { state, toast } = useStore();
  const ui = useUI();
  const p = state.people[id];
  const [text, setText] = useState(() => (p ? messageFor(action, p) : ''));
  if (!p) return null;
  const links = contactLinks(p);
  const logType: LogType = action === 'gift' ? 'message' : action;

  const copy = async () => {
    const ok = await copyText(text);
    toast(ok ? 'Besedilo kopirano' : 'Kopiranje ni uspelo. Označi besedilo ročno.');
  };

  return (
    <Modal onClose={ui.close} label="Sporočilo">
      <h3>Sporočilo za {p.name}</h3>
      <textarea className="input" value={text} onChange={(e) => setText(e.target.value)} aria-label="Besedilo sporočila" />
      <div className="row wrap">
        {links.sms && (
          <a className="btn btn-soft" href={links.sms(text)}>
            <Send size={16} /> SMS
          </a>
        )}
        {links.whatsapp && (
          <a className="btn btn-soft" href={links.whatsapp(text)} target="_blank" rel="noreferrer">
            <Send size={16} /> WhatsApp
          </a>
        )}
        {links.instagramDm && (
          <a
            className="btn btn-soft"
            href={links.instagramDm}
            target="_blank"
            rel="noreferrer"
            onClick={() => {
              copyText(text);
              toast('Besedilo kopirano. Prilepi ga v klepet.');
            }}
          >
            <AtSign size={16} /> Instagram
          </a>
        )}
        {links.email && (
          <a className="btn btn-soft" href={links.email(text)}>
            <Mail size={16} /> E-pošta
          </a>
        )}
        <button className="btn btn-soft" onClick={copy}>
          <Copy size={16} /> Kopiraj
        </button>
      </div>
      {p.phones[0] && <p className="small muted">Telefon: {p.phones[0]}</p>}
      <button
        className="btn btn-primary btn-block"
        onClick={() => ui.swapToLog(id, logType)}
      >
        Poslano, zabeleži stik
      </button>
    </Modal>
  );
}
