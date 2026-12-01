import { useState } from 'react';
import { Archive, AtSign, Check, Clock, Mail, Merge, MessageCircle, Pencil, Phone, RotateCcw, Trash2 } from 'lucide-react';
import type { Person, Tier } from '../types';
import { useStore } from '../store';
import { useUI } from '../App';
import { profileOf } from '../logic/scoring';
import { statusOf, suggestAction, nextBirthday } from '../logic/schedule';
import { ACTIONS, RELATION_LABELS } from '../logic/rules';
import { contactLinks } from '../logic/templates';
import { addDays, agoText, inText, startOfDay, durText } from '../logic/util';
import { ActionIcon, Avatar, EnergyTag, Sheet, TierBadge } from '../components/bits';
import { Deserve } from '../components/Deserve';
import { BirthdayInput } from './Questionnaire';
import { MergePicker } from './Review';
import { mergeInto } from '../import/merge';

export function PersonSheet({ id }: { id: string }) {
  const { state, update, toast, now } = useStore();
  const ui = useUI();
  const p = state.people[id];
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(p?.name ?? '');
  const [merging, setMerging] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  if (!p) return null;

  const prof = profileOf(p, state.settings.rules);
  const st = prof ? statusOf(p, prof, now) : null;
  const sugg = prof && st ? suggestAction(p, prof, now, st.last) : null;
  const links = contactLinks(p);
  const nb = nextBirthday(p.birthday, now);

  const patch = (x: Partial<Person>) => update((s) => ({ ...s, people: { ...s.people, [id]: { ...s.people[id], ...x } } }));

  const sortedLog = [...p.log].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <Sheet onClose={ui.close} back>
      <div className="person-head">
        <Avatar person={p} tier={prof?.tier} size="lg" />
        <div>
          {editing ? (
            <form
              className="row"
              onSubmit={(e) => {
                e.preventDefault();
                if (name.trim()) patch({ name: name.trim() });
                setEditing(false);
              }}
            >
              <input className="input" autoFocus value={name} onChange={(e) => setName(e.target.value)} aria-label="Ime" />
              <button className="icon-btn" aria-label="Shrani ime">
                <Check size={18} />
              </button>
            </form>
          ) : (
            <h1>
              {p.name}{' '}
              <button className="icon-btn soft" style={{ width: 34, height: 34, verticalAlign: 'middle' }} aria-label="Uredi ime" onClick={() => { setName(p.name); setEditing(true); }}>
                <Pencil size={15} />
              </button>
            </h1>
          )}
          <div className="row wrap" style={{ gap: 8, marginTop: 6 }}>
            {prof ? (
              <>
                <TierBadge tier={prof.tier} label={`Krog ${prof.tier} · ${state.settings.rules[prof.tier].name}`} />
                <EnergyTag energy={prof.energy} />
                <span className="small muted">rang {prof.score}</span>
              </>
            ) : (
              <span className="small muted">{p.status === 'archived' ? 'Ne vzdržuješ' : 'Še ni ocenjeno'}</span>
            )}
          </div>
          {p.answers && <p className="small muted" style={{ marginTop: 4 }}>{RELATION_LABELS[p.answers.relation]}{p.org ? ` · ${p.org}` : ''}</p>}
        </div>
      </div>

      <div className="contact-row" style={{ marginTop: 16 }}>
        {links.tel && (
          <a className="btn btn-soft" href={links.tel}>
            <Phone size={16} /> Pokliči
          </a>
        )}
        <button className="btn btn-soft" onClick={() => ui.openCompose(id, sugg ?? 'message')}>
          <MessageCircle size={16} /> Sporočilo
        </button>
        {links.instagram && (
          <a className="btn btn-soft" href={links.instagram} target="_blank" rel="noreferrer">
            <AtSign size={16} /> {p.instagram}
          </a>
        )}
        {links.email && (
          <a className="btn btn-soft" href={links.email('')}>
            <Mail size={16} /> E-pošta
          </a>
        )}
      </div>

      {prof && st && sugg && p.status === 'active' && (
        <div className="card soft" style={{ marginTop: 16 }}>
          <div className="item-action" style={{ marginTop: 0 }}>
            <ActionIcon type={sugg} />
            {sugg === 'dinner' && prof.partner ? 'Organiziraj zmenek' : ACTIONS[sugg].verb}
          </div>
          <p className="item-why">
            {st.due ? (st.dueIn < 0 ? `Zamuja ${durText(-st.dueIn)}.` : 'Na vrsti danes.') : `Na vrsti ${inText(st.dueIn)}.`} Zadnji stik {agoText(st.daysSince)}.
            {nb && nb.days <= 30 ? ` Rojstni dan ${inText(nb.days)}.` : ''}
          </p>
          <div className="item-btns" style={{ marginTop: 12 }}>
            <button className="btn btn-primary" onClick={() => ui.openLog(id, sugg)}>
              <Check size={18} /> Zabeleži stik
            </button>
            <button
              className="btn btn-soft"
              onClick={() => {
                patch({ snoozedUntil: startOfDay(addDays(now, 7)).toISOString() });
                toast('Preloženo za teden');
              }}
            >
              <Clock size={16} /> Čez teden
            </button>
          </div>
        </div>
      )}

      {!prof && (
        <button className="btn btn-primary btn-block" style={{ marginTop: 16 }} onClick={() => ui.openQuiz(id)}>
          Oceni osebo
        </button>
      )}

      {prof && (
        <section className="section">
          <h3>Kaj si zasluži od tebe</h3>
          <Deserve person={p} prof={prof} settings={state.settings} />
        </section>
      )}

      {prof && (
        <section className="section">
          <h3>Zakaj krog {prof.tier}?</h3>
          <div className="parts">
            {prof.parts.map((part) => (
              <div className="part" key={part.label}>
                <span>{part.label}</span>
                <span className="bar">
                  <i className={part.points < 0 ? 'neg' : ''} style={{ width: `${(Math.abs(part.points) / 35) * 100}%` }} />
                </span>
                <b>{part.points > 0 ? `+${part.points}` : part.points}</b>
              </div>
            ))}
          </div>
          <p className="small muted" style={{ marginTop: 8 }}>
            Rang {prof.score} od 100. {p.tierOverride ? `Krog je izbran ročno, samodejno bi bil ${prof.autoTier}.` : 'Krog je določen samodejno.'}
          </p>
          <div className="fields" style={{ marginTop: 12 }}>
            <label className="field">
              Krog
              <select
                className="input"
                value={p.tierOverride ?? ''}
                onChange={(e) => patch({ tierOverride: e.target.value ? (Number(e.target.value) as Tier) : undefined })}
              >
                <option value="">Samodejno ({prof.autoTier})</option>
                {[1, 2, 3, 4, 5].map((t) => (
                  <option key={t} value={t}>
                    Krog {t}
                  </option>
                ))}
              </select>
            </label>
            <div className="field">
              &nbsp;
              <button className="btn btn-soft" onClick={() => ui.openQuiz(id)}>
                <RotateCcw size={16} /> Ponovno oceni
              </button>
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <h3>Rojstni dan</h3>
        <BirthdayInput value={p.birthday} onChange={(v) => patch({ birthday: v })} />
      </section>

      <section className="section">
        <h3>Opombe</h3>
        <textarea
          className="input"
          defaultValue={p.notes}
          placeholder="Kar želiš vedeti naslednjič: imena otrok, nova služba, najljubša pijača ..."
          onBlur={(e) => patch({ notes: e.target.value.trim() || undefined })}
        />
      </section>

      <section className="section">
        <h3>Zgodovina stikov</h3>
        {sortedLog.length === 0 && <p className="small muted">Še ni zabeleženih stikov.</p>}
        {sortedLog.map((l) => (
          <div className="log-row" key={l.id}>
            <ActionIcon type={l.type} />
            <div>
              {l.type === 'birthday' ? 'Čestitka' : ACTIONS[l.type].label}
              {l.note && <div className="small muted">{l.note}</div>}
            </div>
            <span className="small muted nowrap">
              {new Date(l.date).toLocaleDateString('sl-SI')}
              {l.rating === 1 ? ' · napolnjeno' : l.rating === -1 ? ' · izčrpano' : ''}
            </span>
            <button
              className="icon-btn"
              style={{ width: 36, height: 36, border: 0 }}
              aria-label="Izbriši vnos"
              onClick={() => patch({ log: p.log.filter((x) => x.id !== l.id) })}
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
        <button className="btn btn-soft btn-sm" style={{ marginTop: 10 }} onClick={() => ui.openLog(id)}>
          Dodaj stik
        </button>
      </section>

      <section className="section">
        <h3>Upravljanje</h3>
        <div className="row wrap">
          {p.status === 'archived' ? (
            <button className="btn btn-soft" onClick={() => patch({ status: p.answers ? 'active' : 'new' })}>
              <RotateCcw size={16} /> Obnovi
            </button>
          ) : (
            <button className="btn btn-soft" onClick={() => { patch({ status: 'archived' }); toast(`${p.name}: ne vzdržuješ več`); }}>
              <Archive size={16} /> Ne vzdržujem
            </button>
          )}
          <button className="btn btn-soft" onClick={() => setMerging(true)}>
            <Merge size={16} /> Združi z …
          </button>
          {confirmDel ? (
            <button
              className="btn btn-danger"
              onClick={() => {
                ui.close();
                update((s) => {
                  const people = { ...s.people };
                  delete people[id];
                  return { ...s, people };
                });
                toast('Oseba izbrisana');
              }}
            >
              <Trash2 size={16} /> Res izbriši
            </button>
          ) : (
            <button className="btn btn-ghost btn-danger" onClick={() => setConfirmDel(true)}>
              <Trash2 size={16} /> Izbriši
            </button>
          )}
        </div>
      </section>

      {merging && (
        <MergePicker
          from={p}
          onClose={() => setMerging(false)}
          onPick={(into) => {
            setMerging(false);
            ui.close();
            update((s) => ({ ...s, people: mergeInto(s.people, id, into) }));
            toast('Združeno');
          }}
        />
      )}
    </Sheet>
  );
}
