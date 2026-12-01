import { useRef, useState } from 'react';
import { ChevronLeft, X } from 'lucide-react';
import type { Answers, Person, Tier } from '../types';
import { QUESTIONS, EMPTY_ANSWERS, UNKNOWN_DEFAULTS } from '../logic/questions';
import { firstName } from '../logic/util';
import { profileOf } from '../logic/scoring';
import { useStore } from '../store';
import { useUI } from '../App';
import { Deserve } from '../components/Deserve';
import { EnergyTag, TierBadge, TIER_VAR, Sheet } from '../components/bits';
import { DIRECTION_INFO, RELATION_LABELS } from '../logic/rules';

const MONTHS = ['januar', 'februar', 'marec', 'april', 'maj', 'junij', 'julij', 'avgust', 'september', 'oktober', 'november', 'december'];

export function BirthdayInput({ value, onChange }: { value?: string; onChange: (v?: string) => void }) {
  const m = value?.match(/^(?:(\d{4})-)?(\d{2})-(\d{2})$/);
  const [y, setY] = useState(m?.[1] ?? '');
  const [mo, setMo] = useState(m ? String(Number(m[2])) : '');
  const [d, setD] = useState(m ? String(Number(m[3])) : '');
  const emit = (ny: string, nmo: string, nd: string) => {
    if (!nmo || !nd) return onChange(undefined);
    const mm = nmo.padStart(2, '0');
    const dd = nd.padStart(2, '0');
    onChange(/^\d{4}$/.test(ny) ? `${ny}-${mm}-${dd}` : `${mm}-${dd}`);
  };
  return (
    <div className="bday-row">
      <select className="input" aria-label="Dan" value={d} onChange={(e) => { setD(e.target.value); emit(y, mo, e.target.value); }}>
        <option value="">Dan</option>
        {Array.from({ length: 31 }, (_, i) => (
          <option key={i} value={i + 1}>{i + 1}.</option>
        ))}
      </select>
      <select className="input" aria-label="Mesec" value={mo} onChange={(e) => { setMo(e.target.value); emit(y, e.target.value, d); }}>
        <option value="">Mesec</option>
        {MONTHS.map((n, i) => (
          <option key={n} value={i + 1}>{n}</option>
        ))}
      </select>
      <input
        className="input"
        inputMode="numeric"
        placeholder="Leto"
        aria-label="Leto"
        maxLength={4}
        value={y}
        onChange={(e) => { const v = e.target.value.replace(/\D/g, ''); setY(v); emit(v, mo, d); }}
      />
    </div>
  );
}

/** Vprašalnik: eno vprašanje na zaslon, odgovor z enim dotikom */
export function Questionnaire({
  person,
  onDone,
  onCancel,
  onDrop,
}: {
  person: Person;
  onDone: (a: Answers, birthday?: string) => void;
  onCancel: () => void;
  /**
   * "Neznanec" ali "Prekiniti": vprašalnik se konča, oseba gre med "Ne vzdržujem".
   * Pri prekinitvi dobi doslej dane odgovore.
   */
  onDrop: (reason: 'stranger' | 'end', partial?: Answers) => void;
}) {
  const [step, setStep] = useState(0);
  const [ans, setAns] = useState<Answers>(person.answers ?? { ...EMPTY_ANSWERS, distance: 'local' });
  const [touched, setTouched] = useState<Set<string>>(() => new Set(person.answers ? Object.keys(person.answers) : []));
  const [bday, setBday] = useState<string | undefined>(person.birthday);
  const q = QUESTIONS[step];
  const name = person.name.startsWith('@') ? person.name : firstName(person.name);
  const last = step === QUESTIONS.length - 1;

  const next = () => (last ? onDone(ans, bday) : setStep((s) => s + 1));

  const lock = useRef(false);
  const pick = (v: string | number) => {
    if (lock.current) return;
    lock.current = true;
    if ((q.id === 'relation' && v === 'stranger') || (q.id === 'direction' && v === 'end')) {
      const reason = v === 'end' ? 'end' : 'stranger';
      setTimeout(() => {
        lock.current = false;
        onDrop(reason, reason === 'end' ? { ...ans, direction: 'reduce' } : undefined);
      }, 160);
      return;
    }
    setAns((a) => {
      const unknown = new Set(a.unknown ?? []);
      if (v === 'unknown') unknown.add(q.id);
      else unknown.delete(q.id);
      const value = v === 'unknown' ? UNKNOWN_DEFAULTS[q.id as keyof Answers] : v;
      return { ...a, [q.id]: value, unknown: unknown.size ? [...unknown] : undefined };
    });
    setTouched((t) => new Set(t).add(q.id));
    setTimeout(() => {
      lock.current = false;
      next();
    }, 160);
  };

  const toggle = (v: string) => {
    setAns((a) => {
      const has = a.together.includes(v);
      return { ...a, together: has ? a.together.filter((x) => x !== v) : [...a.together, v] };
    });
  };

  return (
    <div className="quiz">
      <div className="quiz-top">
        <button className="icon-btn soft" aria-label={step ? 'Prejšnje vprašanje' : 'Prekliči'} onClick={() => (step ? setStep(step - 1) : onCancel())}>
          {step ? <ChevronLeft size={22} /> : <X size={20} />}
        </button>
        <div>
          <div className="quiz-who">
            {person.name} · {step + 1} od {QUESTIONS.length}
          </div>
          <div className="progress" style={{ marginTop: 6 }}>
            <i style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }} />
          </div>
        </div>
        <span style={{ width: 44 }} />
      </div>

      <div>
        <h2 className="q-title">{q.title(name)}</h2>
        {q.hint && <p className="q-hint">{q.hint}</p>}
      </div>

      {q.kind === 'single' && (
        <div className="opts">
          {q.options!.map((o) => {
            const label = q.id === 'initiative' && o.value === 'them' ? `Večinoma ${name}` : o.label;
            const isUnknown = !!ans.unknown?.includes(q.id);
            const selected =
              touched.has(q.id) && (o.value === 'unknown' ? isUnknown : !isUnknown && ans[q.id as keyof Answers] === o.value);
            return (
              <button key={String(o.value)} className="opt" aria-pressed={selected} onClick={() => pick(o.value)}>
                <b>{label}</b>
                {o.sub && <small>{o.sub}</small>}
              </button>
            );
          })}
        </div>
      )}

      {q.kind === 'multi' && (
        <>
          <div className="opts multi">
            {q.options!.map((o) => (
              <button key={String(o.value)} className="opt" aria-pressed={ans.together.includes(String(o.value))} onClick={() => toggle(String(o.value))}>
                <b>{o.label}</b>
              </button>
            ))}
          </div>
          <button className="btn btn-primary btn-block" onClick={next}>
            {ans.together.length ? 'Naprej' : 'Preskoči'}
          </button>
        </>
      )}

      {q.kind === 'birthday' && (
        <>
          <BirthdayInput value={bday} onChange={setBday} />
          <button className="btn btn-primary btn-block" onClick={next}>
            {bday ? 'Končaj' : 'Ne vem, končaj'}
          </button>
        </>
      )}
    </div>
  );
}

/** Rezultat ocene: krog, rang in kaj si oseba zasluži */
export function ResultView({ person }: { person: Person }) {
  const { state, update } = useStore();
  const prof = profileOf(person, state.settings.rules);
  if (!prof) return null;
  const rule = state.settings.rules[prof.tier];
  const setTier = (v: string) =>
    update((s) => ({
      ...s,
      people: { ...s.people, [person.id]: { ...s.people[person.id], tierOverride: v ? (Number(v) as Tier) : undefined } },
    }));

  return (
    <div className="result">
      <div className="result-head">
        <div className="tier-medal" aria-hidden>
          <svg viewBox="0 0 92 92">
            {[5, 4, 3, 2, 1].map((k) => (
              <circle
                key={k}
                cx={46}
                cy={46}
                r={8 + k * 7.5}
                fill={k === prof.tier ? TIER_VAR[prof.tier] : 'none'}
                stroke={TIER_VAR[k as Tier]}
                strokeWidth={k === prof.tier ? 0 : 1.5}
                opacity={k === prof.tier ? 1 : 0.5}
              />
            ))}
            <circle cx={46} cy={46} r={8} fill="var(--ink)" />
          </svg>
        </div>
        <div>
          <div className="row wrap" style={{ gap: 8 }}>
            <TierBadge tier={prof.tier} label={`Krog ${prof.tier} · ${rule.name}`} />
            <EnergyTag energy={prof.energy} />
          </div>
          <div className="row" style={{ alignItems: 'baseline', gap: 8, marginTop: 8 }}>
            <span className="score-big">{prof.score}</span>
            <span className="muted small">rang od 100</span>
          </div>
          <p className="small muted" style={{ marginTop: 4 }}>
            {person.answers ? RELATION_LABELS[person.answers.relation] : ''} · {DIRECTION_INFO[prof.direction].label.toLowerCase()}
          </p>
        </div>
      </div>
      <p className="muted">{rule.blurb}</p>
      <Deserve person={person} prof={prof} settings={state.settings} />
      <label className="field">
        Krog izbran ročno
        <select className="input" value={person.tierOverride ?? ''} onChange={(e) => setTier(e.target.value)}>
          <option value="">Samodejno (krog {prof.autoTier})</option>
          {[1, 2, 3, 4, 5].map((t) => (
            <option key={t} value={t}>
              Krog {t}: {state.settings.rules[t as Tier].name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

export function saveAnswers(people: Record<string, Person>, id: string, a: Answers, birthday?: string): Record<string, Person> {
  const p = people[id];
  return {
    ...people,
    [id]: {
      ...p,
      answers: a,
      birthday: birthday ?? p.birthday,
      status: 'active',
      reviewedAt: new Date().toISOString(),
      snoozedUntil: undefined,
    },
  };
}

/** Oseba gre med "Ne vzdržujem"; pri prekinitvi ohrani doslej dane odgovore */
export function dropPerson(people: Record<string, Person>, id: string, partial?: Answers): Record<string, Person> {
  const p = people[id];
  return {
    ...people,
    [id]: {
      ...p,
      status: 'archived',
      ...(partial ? { answers: partial, reviewedAt: new Date().toISOString() } : {}),
      snoozedUntil: undefined,
    },
  };
}

export function dropMessage(name: string, reason: 'stranger' | 'end'): string {
  return reason === 'end' ? `${name}: odnos prekinjen, brez opomnikov` : `${name}: neznanec, brez opomnikov`;
}

/** Ponovna ocena iz kartice osebe */
export function QuizOverlay({ id }: { id: string }) {
  const { state, update, toast } = useStore();
  const ui = useUI();
  const [done, setDone] = useState(false);
  const person = state.people[id];
  if (!person) return null;
  if (done)
    return (
      <Sheet title="Rezultat" onClose={ui.close}>
        <ResultView person={person} />
        <button className="btn btn-primary btn-block" style={{ marginTop: 20 }} onClick={ui.close}>
          Končano
        </button>
      </Sheet>
    );
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label="Vprašalnik">
      <div className="sheet-in">
        <Questionnaire
          person={person}
          onCancel={ui.close}
          onDrop={(reason, partial) => {
            const prev = person;
            update((s) => ({ ...s, people: dropPerson(s.people, id, partial) }));
            ui.close();
            toast(dropMessage(person.name, reason), () => update((s) => ({ ...s, people: { ...s.people, [id]: prev } })));
          }}
          onDone={(a, b) => {
            update((s) => ({ ...s, people: saveAnswers(s.people, id, a, b) }));
            setDone(true);
          }}
        />
      </div>
    </div>
  );
}
