import { useMemo, useState } from 'react';
import { Search, UserPlus } from 'lucide-react';
import type { Person, Tier } from '../types';
import { useStore } from '../store';
import { useUI } from '../App';
import { profileOf, type Profile } from '../logic/scoring';
import { statusOf } from '../logic/schedule';
import { TIERS } from '../logic/rules';
import { durText, inText, normName } from '../logic/util';
import { Avatar, EnergyTag, Modal, TIER_VAR } from '../components/bits';
import { newPerson } from '../import/merge';

type F = 'all' | Tier | 'new' | 'archived';
type Sort = 'rank' | 'due' | 'name';

export function People() {
  const { state, now } = useStore();
  const ui = useUI();
  const [q, setQ] = useState('');
  const [f, setF] = useState<F>('all');
  const [sort, setSort] = useState<Sort>('rank');
  const [adding, setAdding] = useState(false);

  const rows = useMemo(() => {
    return Object.values(state.people).map((p) => {
      const prof = p.status === 'active' ? profileOf(p, state.settings.rules) : null;
      const st = prof ? statusOf(p, prof, now) : null;
      return { p, prof, st };
    });
  }, [state, now]);

  const nq = normName(q);
  const filtered = rows
    .filter(({ p }) => !nq || normName(p.name).includes(nq) || (p.instagram ?? '').includes(nq))
    .filter(({ p, prof }) => {
      if (f === 'all') return p.status === 'active';
      if (f === 'new') return p.status === 'new' || p.status === 'later';
      if (f === 'archived') return p.status === 'archived';
      return prof?.tier === f;
    })
    .sort((a, b) => {
      if (sort === 'name') return a.p.name.localeCompare(b.p.name, 'sl');
      if (sort === 'due') return (a.st?.dueIn ?? 1e9) - (b.st?.dueIn ?? 1e9);
      return (a.prof?.tier ?? 9) - (b.prof?.tier ?? 9) || (b.prof?.score ?? 0) - (a.prof?.score ?? 0);
    });

  const counts = TIERS.map((t) => rows.filter((r) => r.prof?.tier === t).length);
  const rank = new Map(
    rows
      .filter((r) => r.prof)
      .sort((a, b) => b.prof!.score - a.prof!.score)
      .map((r, i) => [r.p.id, i + 1]),
  );

  const groups: { title: string; tier?: Tier; items: typeof filtered }[] =
    sort === 'rank' && (f === 'all' || typeof f === 'number')
      ? TIERS.map((t) => ({ title: `Krog ${t} · ${state.settings.rules[t].name}`, tier: t, items: filtered.filter((r) => r.prof?.tier === t) })).filter((g) => g.items.length)
      : [{ title: '', items: filtered }];

  return (
    <>
      <header className="top">
        <div>
          <h1 className="title">Ljudje</h1>
          <p className="kicker">Razvrščeni po krogih in rangu.</p>
        </div>
        <button className="icon-btn" aria-label="Dodaj osebo" onClick={() => setAdding(true)}>
          <UserPlus size={20} />
        </button>
      </header>

      <section className="card soft dunbar" aria-label="Velikost krogov">
        {TIERS.map((t, i) => {
          const r = state.settings.rules[t];
          const over = counts[i] > r.dunbar;
          return (
            <div className="dunbar-row" key={t}>
              <span>
                <b>{t}</b> {r.name}
              </span>
              <span className="dunbar-bar">
                <i style={{ width: `${Math.min(100, (counts[i] / r.dunbar) * 100)}%`, background: TIER_VAR[t] }} />
              </span>
              <span className={`n ${over ? 'late' : ''}`}>
                {counts[i]} / {r.dunbar}
              </span>
            </div>
          );
        })}
        <p className="small muted">
          Številke na desni so Dunbarjeve meje: koliko odnosov na posamezni ravni bližine človek realno vzdržuje.
        </p>
      </section>

      <div className="search" style={{ marginTop: 16 }}>
        <Search size={18} />
        <input className="input" type="search" placeholder="Išči po imenu ali @računu" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="chips" style={{ marginTop: 10 }} role="group" aria-label="Filter">
        {(
          [
            ['all', 'Vsi'],
            [1, 'Krog 1'],
            [2, 'Krog 2'],
            [3, 'Krog 3'],
            [4, 'Krog 4'],
            [5, 'Krog 5'],
            ['new', 'Neocenjeni'],
            ['archived', 'Ne vzdržujem'],
          ] as [F, string][]
        ).map(([v, l]) => (
          <button key={String(v)} className="chip" aria-pressed={f === v} onClick={() => setF(v)}>
            {l}
          </button>
        ))}
      </div>
      <div className="row small" style={{ marginTop: 8, gap: 6 }}>
        <span className="muted">Razvrsti:</span>
        {(
          [
            ['rank', 'rang'],
            ['due', 'na vrsti'],
            ['name', 'ime'],
          ] as [Sort, string][]
        ).map(([v, l]) => (
          <button key={v} className="chip" style={{ minHeight: 30 }} aria-pressed={sort === v} onClick={() => setSort(v)}>
            {l}
          </button>
        ))}
      </div>

      {!filtered.length && (
        <div className="card soft empty" style={{ marginTop: 16 }}>
          <h3>Nikogar ni</h3>
          <p>{q ? 'Poskusi z drugim iskanjem.' : 'V tej skupini še ni oseb.'}</p>
        </div>
      )}

      {groups.map((g) => (
        <section key={g.title || 'all'}>
          {g.title && (
            <h2 className="group-h">
              <i style={{ width: 12, height: 12, borderRadius: 99, background: g.tier ? TIER_VAR[g.tier] : undefined, display: 'inline-block' }} />
              {g.title}
              <span className="muted small" style={{ fontWeight: 600 }}>{g.items.length}</span>
            </h2>
          )}
          {g.items.map(({ p, prof, st }) => (
            <Row key={p.id} p={p} prof={prof} due={st ? st.dueIn : null} rank={rank.get(p.id)} onOpen={() => ui.openPerson(p.id)} />
          ))}
        </section>
      ))}

      {adding && <AddPerson onClose={() => setAdding(false)} />}
    </>
  );
}

function Row({ p, prof, due, rank, onOpen }: { p: Person; prof: Profile | null; due: number | null; rank?: number; onOpen: () => void }) {
  return (
    <button className="prow" onClick={onOpen}>
      <Avatar person={p} tier={prof?.tier} />
      <div>
        <div className="nm">{p.name}</div>
        <div className="meta">
          {prof && <EnergyTag energy={prof.energy} />}
          {due !== null &&
            (due < 0 ? <span className="late">zamuja {durText(-due)}</span> : due === 0 ? <span className="late">danes</span> : <span>{inText(due)}</span>)}
          {!prof && <span>{p.status === 'archived' ? 'ne vzdržuješ' : 'neocenjeno'}</span>}
        </div>
      </div>
      {prof && (
        <div className="score">
          {prof.score}
          <small>#{rank}</small>
        </div>
      )}
    </button>
  );
}

function AddPerson({ onClose }: { onClose: () => void }) {
  const { update } = useStore();
  const ui = useUI();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [ig, setIg] = useState('');
  return (
    <Modal onClose={onClose} label="Dodaj osebo">
      <h3>Dodaj osebo</h3>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          const p = newPerson(name.trim(), 'manual', {
            phones: phone.trim() ? [phone.trim()] : [],
            instagram: ig.trim().replace(/^@/, '').toLowerCase() || undefined,
          });
          update((s) => ({ ...s, people: { ...s.people, [p.id]: p } }));
          onClose();
          ui.openQuiz(p.id);
        }}
      >
        <label className="field">
          Ime
          <input className="input" autoFocus required value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="field">
          Telefon (neobvezno)
          <input className="input" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <label className="field">
          Instagram (neobvezno)
          <input className="input" value={ig} placeholder="@uporabnik" onChange={(e) => setIg(e.target.value)} />
        </label>
        <button className="btn btn-primary btn-block">Dodaj in oceni</button>
      </form>
    </Modal>
  );
}
