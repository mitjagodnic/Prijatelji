import type { ActionType, AppState, LastContact, Person } from '../types';
import { ACTIONS, TIER_WEIGHT, levelOf } from './rules';
import { profileOf, type Profile } from './scoring';
import { DAY, addDays, dayDiff, dayKey, hash01, startOfDay } from './util';

const ESTIMATE_DAYS: Record<LastContact, number | null> = {
  week: 3,
  month: 15,
  quarter: 60,
  year: 200,
  older: 500,
  never: null,
};

function reviewedDate(p: Person): Date {
  return new Date(p.reviewedAt ?? p.createdAt);
}

/** Ocena zadnjega stika iz vprašalnika */
function estimatedLast(p: Person, prof: Profile): Date {
  const est = p.answers ? ESTIMATE_DAYS[p.answers.lastContact] : null;
  const base = reviewedDate(p);
  // "Še nikoli" -> naj pride na vrsto čez pol ritma, da te ne zasujejo vsi hkrati
  const days = est ?? prof.cadence * 0.5;
  return new Date(base.getTime() - days * DAY);
}

/** Zadnji stik, ki šteje (pri partnerju le skupen čas v živo) */
export function lastContact(p: Person, prof: Profile): Date {
  const minLevel = prof.partner ? 3 : 1;
  let last = estimatedLast(p, prof);
  for (const l of p.log) {
    if (levelOf(l.type) < minLevel) continue;
    const d = new Date(l.date);
    if (d > last) last = d;
  }
  return last;
}

/** Zadnje dejanje vsaj te stopnje (večerja šteje tudi kot kava) */
function lastAtLevel(p: Person, level: number): Date | null {
  let best: Date | null = null;
  for (const l of p.log) {
    if (levelOf(l.type) < level) continue;
    const d = new Date(l.date);
    if (!best || d > best) best = d;
  }
  return best;
}

export function suggestAction(p: Person, prof: Profile, now: Date, last?: Date): ActionType {
  const lastAny = last ?? lastContact(p, prof);
  const sorted = [...prof.actions].sort((a, b) => ACTIONS[b.type].level - ACTIONS[a.type].level || a.every - b.every);
  const lowest = prof.actions[0]?.type ?? 'message';
  let best: { type: ActionType; ratio: number; level: number } | null = null;
  for (const a of sorted) {
    const lvl = ACTIONS[a.type].level;
    let lastA = lastAtLevel(p, lvl);
    if (!lastA) {
      if (a.type === lowest) lastA = lastAny;
      else {
        // Dejanja, ki jih še ni bilo, razporedimo, da ne pridejo vsa hkrati
        const phase = 0.3 + 0.7 * hash01(p.id + a.type);
        lastA = new Date(lastAny.getTime() - a.every * phase * DAY);
      }
    }
    const ratio = (now.getTime() - lastA.getTime()) / DAY / a.every;
    if (ratio >= 1) {
      if (!best || lvl > best.level || (lvl === best.level && ratio > best.ratio)) best = { type: a.type, ratio, level: lvl };
    }
  }
  return best?.type ?? lowest;
}

export interface PersonStatus {
  last: Date;
  daysSince: number;
  nextDue: Date;
  dueIn: number;
  overdue: number;
  due: boolean;
  snoozed: boolean;
  priority: number;
}

const ENERGY_W = { charge: 1.15, neutral: 1, drain: 0.8 };
const DIR_W = { deepen: 1.25, keep: 1, reduce: 0.75 };

export function priorityOf(prof: Profile, overdue: number): number {
  return TIER_WEIGHT[prof.tier] * Math.min(overdue, 3) * ENERGY_W[prof.energy] * DIR_W[prof.direction];
}

export function statusOf(p: Person, prof: Profile, now: Date, lastOverride?: Date): PersonStatus {
  const last = lastOverride ?? lastContact(p, prof);
  const daysSince = Math.max(0, dayDiff(last, now));
  let nextDue = addDays(startOfDay(last), prof.cadence);
  let snoozed = false;
  if (p.snoozedUntil) {
    const s = startOfDay(new Date(p.snoozedUntil));
    if (s > nextDue) {
      nextDue = s;
      snoozed = s > startOfDay(now);
    }
  }
  const dueIn = dayDiff(now, nextDue);
  const overdue = daysSince / prof.cadence;
  return {
    last,
    daysSince,
    nextDue,
    dueIn,
    overdue,
    due: dueIn <= 0,
    snoozed,
    priority: priorityOf(prof, overdue),
  };
}

// ---------- rojstni dnevi ----------

export function parseBirthday(b?: string): { month: number; day: number; year?: number } | null {
  if (!b) return null;
  const m = b.match(/^(?:(\d{4})-)?(\d{2})-(\d{2})$/);
  if (!m) return null;
  return { year: m[1] ? Number(m[1]) : undefined, month: Number(m[2]), day: Number(m[3]) };
}

export function nextBirthday(b: string | undefined, now: Date): { date: Date; days: number; age?: number } | null {
  const pb = parseBirthday(b);
  if (!pb) return null;
  const today = startOfDay(now);
  let d = new Date(today.getFullYear(), pb.month - 1, pb.day);
  if (d < today) d = new Date(today.getFullYear() + 1, pb.month - 1, pb.day);
  return { date: d, days: dayDiff(today, d), age: pb.year ? d.getFullYear() - pb.year : undefined };
}

// ---------- današnji seznam ----------

export type ItemKind = 'contact' | 'birthday' | 'gift';

export interface Item {
  key: string;
  person: Person;
  prof: Profile;
  kind: ItemKind;
  action: ActionType;
  status: PersonStatus;
  priority: number;
  birthdayIn?: number;
  age?: number;
}

export function rated(state: AppState): { person: Person; prof: Profile }[] {
  const out: { person: Person; prof: Profile }[] = [];
  for (const p of Object.values(state.people)) {
    if (p.status !== 'active') continue;
    const prof = profileOf(p, state.settings.rules);
    if (prof) out.push({ person: p, prof });
  }
  return out;
}

function contactedOn(p: Person, day: Date): boolean {
  const k = dayKey(day);
  return p.log.some((l) => dayKey(new Date(l.date)) === k);
}

export function todayItems(state: AppState, now: Date) {
  const main: Item[] = [];
  const birthdays: Item[] = [];
  let doneToday = 0;
  for (const { person, prof } of rated(state)) {
    const st = statusOf(person, prof, now);
    const done = contactedOn(person, now);
    if (done) doneToday++;
    const rule = state.settings.rules[prof.tier];
    const nb = nextBirthday(person.birthday, now);
    if (nb && rule.birthday !== 'none') {
      if (nb.days === 0) {
        birthdays.push({
          key: person.id + ':bday',
          person,
          prof,
          kind: 'birthday',
          action: rule.birthday === 'message' ? 'message' : 'call',
          status: st,
          priority: 100 + TIER_WEIGHT[prof.tier],
          birthdayIn: 0,
          age: nb.age,
        });
      } else if (nb.days <= 7 && (rule.birthday === 'gift' || rule.birthday === 'celebrate')) {
        birthdays.push({
          key: person.id + ':gift',
          person,
          prof,
          kind: 'gift',
          action: 'message',
          status: st,
          priority: 50 + TIER_WEIGHT[prof.tier] - nb.days,
          birthdayIn: nb.days,
          age: nb.age,
        });
      }
    }
    if (st.due && !done) {
      main.push({
        key: person.id,
        person,
        prof,
        kind: 'contact',
        action: suggestAction(person, prof, now, st.last),
        status: st,
        priority: st.priority,
      });
    }
  }
  main.sort((a, b) => b.priority - a.priority);
  birthdays.sort((a, b) => (a.birthdayIn ?? 0) - (b.birthdayIn ?? 0) || b.priority - a.priority);
  const limit = state.settings.dailyLimit;
  return { main: main.slice(0, limit), more: main.slice(limit), birthdays, doneToday };
}

// ---------- načrt za prihodnje dni ----------

export interface PlanEntry {
  personId: string;
  name: string;
  action: ActionType | 'birthday';
  tier: number;
}
export interface PlanDay {
  date: Date;
  key: string;
  items: PlanEntry[];
}

/**
 * Simulira naslednjih `days` dni ob predpostavki, da vsak dan opraviš predlagano.
 * Uporablja se za predogled, obvestila in izvoz v koledar.
 */
export function buildPlan(state: AppState, days: number, now: Date, includeToday = true): PlanDay[] {
  const people = rated(state);
  const simLast = new Map<string, Date>();
  const today = startOfDay(now);
  const out: PlanDay[] = [];
  const limit = state.settings.dailyLimit;

  for (let d = includeToday ? 0 : 1; d <= days; d++) {
    const date = addDays(today, d);
    const at = new Date(date.getTime() + 12 * 3600 * 1000);
    const cands: { e: PlanEntry; pr: number; id: string }[] = [];
    const items: PlanEntry[] = [];
    for (const { person, prof } of people) {
      const rule = state.settings.rules[prof.tier];
      const nb = nextBirthday(person.birthday, date);
      if (nb && nb.days === 0 && rule.birthday !== 'none') {
        items.push({ personId: person.id, name: person.name, action: 'birthday', tier: prof.tier });
      }
      if (d === 0 && contactedOn(person, now)) continue;
      const st = statusOf(person, prof, at, simLast.get(person.id));
      if (!st.due) continue;
      cands.push({
        id: person.id,
        pr: st.priority,
        e: {
          personId: person.id,
          name: person.name,
          action: suggestAction(person, prof, at, st.last),
          tier: prof.tier,
        },
      });
    }
    cands.sort((a, b) => b.pr - a.pr);
    for (const c of cands.slice(0, limit)) {
      items.push(c.e);
      simLast.set(c.id, at);
    }
    out.push({ date, key: dayKey(date), items });
  }
  return out;
}

export function needsReview(p: Person, now: Date): boolean {
  if (p.status !== 'active' || !p.reviewedAt) return false;
  return now.getTime() - new Date(p.reviewedAt).getTime() > 180 * DAY;
}
