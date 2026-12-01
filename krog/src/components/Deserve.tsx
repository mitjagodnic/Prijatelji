import { Lock } from 'lucide-react';
import type { Person, Settings } from '../types';
import { ACTIONS, ACTION_ORDER, BIRTHDAY_LABELS, DIRECTION_INFO, ENERGY_INFO, HELP_LABELS } from '../logic/rules';
import type { Profile } from '../logic/scoring';
import { everyText } from '../logic/util';
import { ActionIcon } from './bits';

/** "Kaj si oseba zasluži od tebe" glede na krog, energijo in tvojo željo */
export function Deserve({ person, prof, settings }: { person: Person; prof: Profile; settings: Settings }) {
  const rule = settings.rules[prof.tier];
  const allowed = new Map(prof.actions.map((a) => [a.type, a]));
  const e = ENERGY_INFO[prof.energy];
  const d = DIRECTION_INFO[prof.direction];
  const mods: string[] = [];
  if (prof.energy !== 'neutral') mods.push(`${e.label}: ${e.note.toLowerCase()}`);
  if (prof.direction !== 'keep') mods.push(`Želiš ${d.label.toLowerCase()}: ${prof.direction === 'deepen' ? 'pogosteje in stopnjo više.' : 'redkeje in stopnjo niže.'}`);
  if (person.answers?.unknown?.includes('energy'))
    mods.push('Sentiment še ni znan, zato velja nevtralno. Po srečanju ga določi tvoja ocena (izčrpano, v redu, napolnjeno).');
  if (person.answers?.distance === 'abroad') mods.push('Živi v tujini: srečanja v živo so redkejša, klici pogostejši.');

  return (
    <div className="deserve">
      <dl>
        <dt>Ritem stika</dt>
        <dd>{prof.partner ? 'Skupen kakovosten čas ' + everyText(prof.cadence) : everyText(prof.cadence)}</dd>
        <dt>Rojstni dan</dt>
        <dd>{BIRTHDAY_LABELS[rule.birthday]}</dd>
        <dt>Pomoč v stiski</dt>
        <dd>{HELP_LABELS[rule.help]}</dd>
        <dt>Tvoj čas</dt>
        <dd>{rule.time}</dd>
      </dl>
      <div className="acts" role="list">
        {ACTION_ORDER.map((t) => {
          const a = allowed.get(t);
          if (!a && prof.partner && (t === 'message' || t === 'call' || t === 'coffee')) return null;
          return (
            <div key={t} className={`act ${a ? '' : 'off'}`} role="listitem">
              {a ? <ActionIcon type={t} /> : <Lock size={16} aria-hidden />}
              <span>
                {t === 'dinner' && prof.partner ? 'Zmenek' : ACTIONS[t].label}
                {a?.preferred && <span className="pref">vama paše</span>}
              </span>
              <span className="freq">{a ? everyText(a.every) : 'ne'}</span>
            </div>
          );
        })}
      </div>
      {mods.length > 0 && (
        <ul className="small muted" style={{ margin: 0, paddingLeft: 18 }}>
          {mods.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      )}
      {prof.boundaries.length > 0 && (
        <div className="bounds">
          <b>Meje, ker te odnos izčrpava</b>
          <ul>
            {prof.boundaries.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
