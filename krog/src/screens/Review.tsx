import { useMemo, useState } from 'react';
import { AtSign, Smartphone, Merge, Search, Sparkles, Cake } from 'lucide-react';
import type { Person } from '../types';
import { useStore } from '../store';
import { useUI } from '../App';
import { QUICK_ACQUAINTANCE } from '../logic/questions';
import { needsReview } from '../logic/schedule';
import { OSEB, normName, plural } from '../logic/util';
import { mergeInto } from '../import/merge';
import { Avatar, Modal } from '../components/bits';
import { Questionnaire, ResultView, saveAnswers } from './Questionnaire';

type Filter = 'all' | 'contacts' | 'instagram';

/** Najprej tisti, ki so najverjetneje pomembni */
function relevance(p: Person): number {
  let r = 0;
  if (p.ig?.closeFriend) r += 50;
  if (p.sources.length > 1) r += 20;
  if (p.ig?.follower && p.ig?.following) r += 10;
  if (p.birthday) r += 8;
  if (p.phones.length) r += 5;
  if (p.name.startsWith('@')) r -= 5;
  if (p.status === 'later') r -= 1000;
  return r;
}

export function Review() {
  const { state, update, toast, now } = useStore();
  const ui = useUI();
  const [filter, setFilter] = useState<Filter>('all');
  const [mode, setMode] = useState<{ kind: 'triage' } | { kind: 'quiz'; id: string } | { kind: 'result'; id: string }>({ kind: 'triage' });
  const [mergeFor, setMergeFor] = useState<string | null>(null);

  const all = Object.values(state.people);
  const queue = useMemo(
    () =>
      all
        .filter((p) => p.status === 'new' || p.status === 'later')
        .filter((p) => filter === 'all' || p.sources.includes(filter))
        .sort((a, b) => relevance(b) - relevance(a) || a.name.localeCompare(b.name, 'sl')),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.people, filter],
  );
  const reviewed = all.filter((p) => p.status === 'active' || p.status === 'archived').length;
  const stale = all.filter((p) => needsReview(p, now));

  if (mode.kind === 'quiz') {
    const person = state.people[mode.id];
    if (!person) return null;
    return (
      <Questionnaire
        person={person}
        onCancel={() => setMode({ kind: 'triage' })}
        onStranger={() => {
          const prev = person;
          update((s) => ({ ...s, people: { ...s.people, [person.id]: { ...s.people[person.id], status: 'archived' } } }));
          toast(`${person.name}: neznanec, brez opomnikov`, () => update((s) => ({ ...s, people: { ...s.people, [person.id]: prev } })));
          setMode({ kind: 'triage' });
          window.scrollTo({ top: 0 });
        }}
        onDone={(a, b) => {
          update((s) => ({ ...s, people: saveAnswers(s.people, mode.id, a, b) }));
          setMode({ kind: 'result', id: mode.id });
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  if (mode.kind === 'result') {
    const person = state.people[mode.id];
    if (!person) return null;
    return (
      <>
        <header className="top">
          <div>
            <h1 className="title">{person.name}</h1>
            <p className="kicker">Rezultat ocene</p>
          </div>
        </header>
        <ResultView person={person} />
        <div className="row" style={{ marginTop: 20 }}>
          <button className="btn btn-soft" onClick={() => setMode({ kind: 'quiz', id: person.id })}>
            Popravi odgovore
          </button>
          <button
            className="btn btn-primary grow"
            onClick={() => {
              setMode({ kind: 'triage' });
              window.scrollTo({ top: 0 });
            }}
          >
            {queue.length ? 'Naslednja oseba' : 'Končano'}
          </button>
        </div>
      </>
    );
  }

  const cur = queue[0];
  const total = reviewed + queue.length;

  const setStatus = (p: Person, patch: Partial<Person>, msg: string) => {
    const prev = state.people[p.id];
    update((s) => ({ ...s, people: { ...s.people, [p.id]: { ...s.people[p.id], ...patch } } }));
    toast(msg, () => update((s) => ({ ...s, people: { ...s.people, [p.id]: prev } })));
  };

  return (
    <>
      <header className="top">
        <div>
          <h1 className="title">Pregled</h1>
          <p className="kicker">
            {queue.length ? `Še ${plural(queue.length, OSEB)}. Ocena traja približno 20 sekund.` : 'Vsi so pregledani.'}
          </p>
        </div>
      </header>

      {total > 0 && (
        <div className="progress" style={{ marginBottom: 14 }} aria-label={`Pregledanih ${reviewed} od ${total}`}>
          <i style={{ width: `${(reviewed / Math.max(1, total)) * 100}%` }} />
        </div>
      )}

      <div className="chips" role="group" aria-label="Vir" style={{ marginBottom: 14 }}>
        {(
          [
            ['all', 'Vsi'],
            ['contacts', 'Imenik'],
            ['instagram', 'Instagram'],
          ] as [Filter, string][]
        ).map(([v, l]) => (
          <button key={v} className="chip" aria-pressed={filter === v} onClick={() => setFilter(v)}>
            {l}
          </button>
        ))}
      </div>

      {cur ? (
        <div className="triage">
          <TriageCard person={cur} key={cur.id} />
          <div className="triage-actions">
            <button className="btn btn-primary" onClick={() => setMode({ kind: 'quiz', id: cur.id })}>
              Oceni
            </button>
            <button
              className="btn btn-soft"
              onClick={() =>
                setStatus(
                  cur,
                  { answers: QUICK_ACQUAINTANCE, status: 'active', reviewedAt: new Date().toISOString() },
                  `${cur.name}: znanec, krog 5`,
                )
              }
            >
              Samo znanec
            </button>
            <button className="btn btn-soft" onClick={() => setStatus(cur, { status: 'archived' }, `${cur.name}: ne vzdržujem`)}>
              Ne vzdržujem
            </button>
            <button className="btn btn-ghost" onClick={() => setStatus(cur, { status: 'later' }, 'Prestavljeno na konec')}>
              Kasneje
            </button>
            {cur.name.startsWith('@') || cur.sources.length === 1 ? (
              <button className="btn btn-ghost" onClick={() => setMergeFor(cur.id)}>
                <Merge size={16} /> To je že …
              </button>
            ) : (
              <span />
            )}
          </div>
          <p className="small muted" style={{ textAlign: 'center' }}>
            Ne vzdržujem pomeni, da te Krog ne bo opominjal. Osebo lahko kadarkoli obnoviš v zavihku Ljudje.
          </p>
        </div>
      ) : (
        <div className="card soft empty">
          <h3>{all.length ? 'Vse osebe so pregledane' : 'Ni koga pregledati'}</h3>
          <p>{all.length ? 'Ko uvoziš nove kontakte, se pojavijo tukaj.' : 'Najprej uvozi kontakte ali ljudi z Instagrama.'}</p>
          <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={() => ui.go('more')}>
            Uvozi
          </button>
        </div>
      )}

      {stale.length > 0 && (
        <section className="section">
          <h3>
            <Sparkles size={16} style={{ verticalAlign: -2 }} /> Čas za ponovno oceno
          </h3>
          <p className="small muted" style={{ marginBottom: 8 }}>Ocena je starejša od pol leta. Odnosi se spreminjajo.</p>
          {stale.slice(0, 20).map((p) => (
            <button key={p.id} className="prow" onClick={() => setMode({ kind: 'quiz', id: p.id })}>
              <Avatar person={p} />
              <div className="nm">{p.name}</div>
              <span className="small muted">Oceni</span>
            </button>
          ))}
        </section>
      )}

      {mergeFor && state.people[mergeFor] && (
        <MergePicker
          from={state.people[mergeFor]}
          onClose={() => setMergeFor(null)}
          onPick={(into) => {
            const from = state.people[mergeFor];
            const before = state.people;
            update((s) => ({ ...s, people: mergeInto(s.people, mergeFor, into) }));
            toast(`Združeno: ${from.name} → ${state.people[into]?.name ?? ''}`, () => update((s) => ({ ...s, people: before })));
            setMergeFor(null);
          }}
        />
      )}
    </>
  );
}

function TriageCard({ person }: { person: Person }) {
  const { update } = useStore();
  const [name, setName] = useState(person.name);
  const commit = () => {
    const n = name.trim();
    if (n && n !== person.name) update((s) => ({ ...s, people: { ...s.people, [person.id]: { ...s.people[person.id], name: n } } }));
  };
  return (
    <div className="triage-card">
      <Avatar person={{ ...person, name }} size="lg" />
      <input
        className="name-input"
        value={name}
        aria-label="Ime"
        onChange={(e) => setName(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
      />
      <div className="src">
        {person.sources.includes('contacts') && (
          <span>
            <Smartphone size={13} /> Imenik
          </span>
        )}
        {person.instagram && (
          <span>
            <AtSign size={13} /> {person.instagram}
          </span>
        )}
        {person.ig?.closeFriend && <span>Bližnji prijatelji na IG</span>}
        {person.ig?.follower && person.ig?.following && <span>Sledita drug drugemu</span>}
        {person.birthday && (
          <span>
            <Cake size={13} /> rojstni dan znan
          </span>
        )}
      </div>
      {(person.phones[0] || person.org) && (
        <p className="small muted">{[person.phones[0], person.org].filter(Boolean).join(' · ')}</p>
      )}
      {person.name.startsWith('@') && <p className="small muted">Namig: tapni ime in vpiši pravo ime.</p>}
    </div>
  );
}

export function MergePicker({ from, onClose, onPick }: { from: Person; onClose: () => void; onPick: (id: string) => void }) {
  const { state } = useStore();
  const [q, setQ] = useState('');
  const nq = normName(q);
  const options = Object.values(state.people)
    .filter((p) => p.id !== from.id && (!nq || normName(p.name).includes(nq) || (p.instagram ?? '').includes(nq)))
    .sort((a, b) => Number(b.status === 'active') - Number(a.status === 'active') || a.name.localeCompare(b.name, 'sl'))
    .slice(0, 50);
  return (
    <Modal onClose={onClose} label="Združi osebo">
      <h3>Kdo je {from.name}?</h3>
      <p className="small muted">Izberi obstoječo osebo. Podatki se združijo v eno.</p>
      <div className="search">
        <Search size={18} />
        <input className="input" autoFocus placeholder="Išči po imenu" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="pick-list">
        {options.map((p) => (
          <button key={p.id} onClick={() => onPick(p.id)}>
            {p.name}
            {p.instagram && !p.name.startsWith('@') ? <span className="muted small"> · @{p.instagram}</span> : null}
          </button>
        ))}
        {!options.length && <p className="small muted" style={{ padding: 14 }}>Ni zadetkov.</p>}
      </div>
      <button className="btn btn-soft" onClick={onClose}>
        Prekliči
      </button>
    </Modal>
  );
}
