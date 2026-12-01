import { Fragment } from 'react';
import type { BirthdayRule, HelpRule, Tier, TierRule } from '../types';
import { useStore } from '../store';
import {
  ACTIONS,
  ACTION_ORDER,
  BIRTHDAY_LABELS,
  BOUNDARIES,
  DEFAULT_RULES,
  DIRECTION_INFO,
  DISTANCE_INFO,
  ENERGY_INFO,
  HELP_LABELS,
  LEVEL_LABELS,
  TIERS,
} from '../logic/rules';
import { everyText } from '../logic/util';
import { TIER_VAR } from '../components/bits';

const CADENCES = [7, 10, 14, 21, 30, 45, 60, 90, 120, 180, 270, 365];

export function Rules() {
  const { state, update, toast } = useStore();
  const rules = state.settings.rules;

  const set = (t: Tier, patch: Partial<TierRule>) =>
    update((s) => ({
      ...s,
      settings: { ...s.settings, rules: { ...s.settings.rules, [t]: { ...s.settings.rules[t], ...patch } } },
    }));

  return (
    <>
      <header className="top">
        <div>
          <h1 className="title">Pravila</h1>
          <p className="kicker">Kaj si kdo zasluži od tebe. Krog določi osnovo, sentiment in tvoja želja jo premakneta.</p>
        </div>
      </header>

      <div className="stack">
        {TIERS.map((t) => {
          const r = rules[t];
          const acts = ACTION_ORDER.filter((a) => ACTIONS[a].level <= r.maxLevel);
          return (
            <section key={t} className="card rule" style={{ ['--tc' as string]: TIER_VAR[t] }}>
              <div className="rule-head">
                <h3>
                  Krog {t} · {r.name}
                </h3>
                <span className="small muted">do {r.dunbar} ljudi</span>
              </div>
              <p className="small muted">{r.blurb}</p>
              <p className="small">
                {acts.map((a, i) => (
                  <Fragment key={a}>
                    <span className="nowrap">
                      {ACTIONS[a].label} {everyText(r.cadenceDays * ACTIONS[a].every)}
                    </span>
                    {i < acts.length - 1 ? ', ' : ''}
                  </Fragment>
                ))}
              </p>
              <div className="fields">
                <label className="field">
                  Ritem stika
                  <select className="input" value={r.cadenceDays} onChange={(e) => set(t, { cadenceDays: Number(e.target.value) })}>
                    {CADENCES.map((c) => (
                      <option key={c} value={c}>
                        {everyText(c)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  Največ
                  <select className="input" value={r.maxLevel} onChange={(e) => set(t, { maxLevel: Number(e.target.value) })}>
                    {[1, 2, 3, 4, 5, 6, 7].map((l) => (
                      <option key={l} value={l}>
                        {LEVEL_LABELS[l]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  Rojstni dan
                  <select className="input" value={r.birthday} onChange={(e) => set(t, { birthday: e.target.value as BirthdayRule })}>
                    {(Object.keys(BIRTHDAY_LABELS) as BirthdayRule[]).map((k) => (
                      <option key={k} value={k}>
                        {BIRTHDAY_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  Pomoč v stiski
                  <select className="input" value={r.help} onChange={(e) => set(t, { help: e.target.value as HelpRule })}>
                    {(Object.keys(HELP_LABELS) as HelpRule[]).map((k) => (
                      <option key={k} value={k}>
                        {HELP_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field full">
                  Tvoj čas
                  <input className="input" value={r.time} onChange={(e) => set(t, { time: e.target.value })} />
                </label>
              </div>
            </section>
          );
        })}
      </div>

      <section className="section">
        <h3>Kako sentiment in želja premakneta pravila</h3>
        <div className="scroll">
          <table className="mods">
            <thead>
              <tr>
                <th>Ko</th>
                <th>Stopnja</th>
                <th>Pogostost</th>
              </tr>
            </thead>
            <tbody>
              {(['charge', 'neutral', 'drain'] as const).map((e) => (
                <tr key={e}>
                  <td>
                    <b>{ENERGY_INFO[e].label}</b>
                    <div className="small muted">{ENERGY_INFO[e].note}</div>
                  </td>
                  <td className="nowrap">{fmtLevel(ENERGY_INFO[e].levelMod)}</td>
                  <td className="nowrap">{fmtFactor(ENERGY_INFO[e].factor)}</td>
                </tr>
              ))}
              {(['deepen', 'keep', 'reduce'] as const).map((d) => (
                <tr key={d}>
                  <td>
                    <b>Želiš {DIRECTION_INFO[d].label.toLowerCase()}</b>
                  </td>
                  <td className="nowrap">{fmtLevel(DIRECTION_INFO[d].levelMod)}</td>
                  <td className="nowrap">{fmtFactor(DIRECTION_INFO[d].factor)}</td>
                </tr>
              ))}
              {(['near', 'country', 'abroad'] as const).map((d) => (
                <tr key={d}>
                  <td>
                    <b>{DISTANCE_INFO[d].label}</b>
                    <div className="small muted">Velja za srečanja v živo</div>
                  </td>
                  <td className="nowrap">enako</td>
                  <td className="nowrap">{fmtFactor(DISTANCE_INFO[d].inPersonFactor)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="bounds" style={{ marginTop: 14 }}>
          <b>Meje za odnose, ki te izčrpavajo</b>
          <ul>
            {BOUNDARIES.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
        <p className="small muted" style={{ marginTop: 12 }}>
          Stopnje vložka od najmanjše do največje: sporočilo, klic, kava ali pijača ali aktivnost, kosilo, večerja, obisk pri
          tebi doma, izlet ali dopust. Večje dejanje šteje tudi kot manjše: po večerji te aplikacija ne bo opominjala za kavo.
        </p>
      </section>

      <button
        className="btn btn-soft btn-block"
        style={{ marginTop: 20 }}
        onClick={() => {
          const prev = state.settings.rules;
          update((s) => ({ ...s, settings: { ...s.settings, rules: { ...DEFAULT_RULES } } }));
          toast('Pravila ponastavljena', () => update((s) => ({ ...s, settings: { ...s.settings, rules: prev } })));
        }}
      >
        Ponastavi privzeta pravila
      </button>
    </>
  );
}

function fmtLevel(n: number): string {
  if (n === 0) return 'enako';
  return n > 0 ? `+${n} stopnja` : `${n} ${n === -1 ? 'stopnja' : 'stopnji'}`;
}

function fmtFactor(f: number): string {
  if (f === 1) return 'enako';
  if (f < 1) return `${Math.round((1 / f - 1) * 100)} % pogosteje`;
  return `${f.toLocaleString('sl-SI')}-krat redkeje`;
}
