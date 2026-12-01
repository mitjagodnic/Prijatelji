import type { AppState } from '../types';
import { ACTIONS } from './rules';
import { nextBirthday, rated, type PlanDay } from './schedule';
import { messageFor } from './templates';

function esc(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

/** Prelom vrstic po RFC 5545 (75 oktetov) */
function fold(line: string): string {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 74) return line;
  const out: string[] = [];
  let cur = '';
  for (const ch of line) {
    if (enc.encode(cur + ch).length > 73) {
      out.push(cur);
      cur = ' ' + ch;
    } else cur += ch;
  }
  out.push(cur);
  return out.join('\r\n');
}

const pad = (n: number) => String(n).padStart(2, '0');
const dt = (d: Date, hour: number) =>
  `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(hour)}0000`;
const dOnly = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
const stamp = () => new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');

export interface IcsOptions {
  plan: boolean;
  birthdays: boolean;
  daily: boolean;
  appUrl: string;
}

export function buildIcs(state: AppState, plan: PlanDay[], opt: IcsOptions): string {
  const hour = state.settings.notifyHour;
  const L: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Friends//SL',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Friends',
  ];
  const ds = stamp();

  if (opt.daily) {
    const start = plan[0]?.date ?? new Date();
    L.push(
      'BEGIN:VEVENT',
      `UID:krog-daily@krog.app`,
      `DTSTAMP:${ds}`,
      `DTSTART:${dt(start, hour)}`,
      `DTEND:${dt(start, hour)}`.replace(/0000$/, '1500'),
      'RRULE:FREQ=DAILY',
      `SUMMARY:${esc('Friends: kdo je danes na vrsti?')}`,
      `DESCRIPTION:${esc('Odpri Friends in poglej današnje predloge.\n' + opt.appUrl)}`,
      `URL:${opt.appUrl}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${esc('Friends: kdo je danes na vrsti?')}`,
      'TRIGGER:PT0M',
      'END:VALARM',
      'END:VEVENT',
    );
  }

  if (opt.plan) {
    for (const day of plan) {
      for (const it of day.items) {
        if (it.action === 'birthday') continue;
        const p = state.people[it.personId];
        if (!p) continue;
        const a = ACTIONS[it.action];
        const msg = messageFor(it.action, p);
        L.push(
          'BEGIN:VEVENT',
          `UID:krog-${it.personId}-${day.key}@krog.app`,
          `DTSTAMP:${ds}`,
          `DTSTART:${dt(day.date, hour)}`,
          `DTEND:${dt(day.date, hour)}`.replace(/0000$/, '1500'),
          `SUMMARY:${esc(`${a.label}: ${p.name}`)}`,
          `DESCRIPTION:${esc(`${a.verb}. Krog ${it.tier}.\nPredlog sporočila: ${msg}\n${opt.appUrl}`)}`,
          'BEGIN:VALARM',
          'ACTION:DISPLAY',
          `DESCRIPTION:${esc(`${a.verb}: ${p.name}`)}`,
          'TRIGGER:PT0M',
          'END:VALARM',
          'END:VEVENT',
        );
      }
    }
  }

  if (opt.birthdays) {
    const now = new Date();
    for (const { person, prof } of rated(state)) {
      const rule = state.settings.rules[prof.tier].birthday;
      if (rule === 'none') continue;
      const nb = nextBirthday(person.birthday, now);
      if (!nb) continue;
      const end = new Date(nb.date);
      end.setDate(end.getDate() + 1);
      L.push(
        'BEGIN:VEVENT',
        `UID:krog-bday-${person.id}@krog.app`,
        `DTSTAMP:${ds}`,
        `DTSTART;VALUE=DATE:${dOnly(nb.date)}`,
        `DTEND;VALUE=DATE:${dOnly(end)}`,
        'RRULE:FREQ=YEARLY',
        `SUMMARY:${esc(`Rojstni dan: ${person.name}`)}`,
        `DESCRIPTION:${esc(`Krog ${prof.tier}. ${messageFor('birthday', person)}`)}`,
        'TRANSP:TRANSPARENT',
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:${esc(`Danes ima rojstni dan ${person.name}`)}`,
        `TRIGGER:PT${hour}H`,
        'END:VALARM',
      );
      if (rule === 'gift' || rule === 'celebrate') {
        L.push(
          'BEGIN:VALARM',
          'ACTION:DISPLAY',
          `DESCRIPTION:${esc(`Čez 5 dni ima rojstni dan ${person.name}. Pripravi darilo.`)}`,
          `TRIGGER:-P4DT${24 - hour}H`,
          'END:VALARM',
        );
      }
      L.push('END:VEVENT');
    }
  }

  L.push('END:VCALENDAR');
  return L.map(fold).join('\r\n') + '\r\n';
}
