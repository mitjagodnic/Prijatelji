import type { Answers, AppState, LogEntry, LogType, Person } from './types';
import { newPerson } from './import/merge';
import { addDays, dayKey, uid } from './logic/util';

type Spec = {
  name: string;
  a?: Partial<Answers>;
  logs?: [LogType, number, (-1 | 0 | 1)?][];
  bdayIn?: number;
  ig?: string;
  igMutual?: boolean;
  igClose?: boolean;
  source?: 'contacts' | 'instagram';
  phone?: boolean;
};

const base: Answers = {
  relation: 'friend',
  closeness: 3,
  energy: 0,
  trust: 0,
  initiative: 'both',
  growth: 0,
  direction: 'keep',
  lastContact: 'month',
  distance: 'local',
  together: [],
};

const RATED: Spec[] = [
  { name: 'Klara Debeljak', a: { closeness: 5, energy: 2, trust: 2, growth: 2, direction: 'deepen', lastContact: 'week', together: ['coffee', 'travel'] }, logs: [['dinner', 34, 1], ['coffee', 12, 1], ['message', 8]], phone: true },
  { name: 'Mama', a: { relation: 'family', closeness: 5, energy: 1, trust: 2, growth: 1, lastContact: 'week', distance: 'near', together: ['food'] }, logs: [['home', 30, 1], ['call', 9, 0]], phone: true },
  { name: 'Ana Kovač', a: { closeness: 5, energy: 2, trust: 2, growth: 1, together: ['coffee', 'food'] }, logs: [['coffee', 24, 1], ['message', 10]], bdayIn: 3, phone: true },
  { name: 'Rok Golob', a: { closeness: 4, energy: 2, trust: 2, growth: 1, lastContact: 'older', distance: 'abroad', together: ['travel', 'party'] }, logs: [['call', 70, 1]], ig: 'rok.golob.demo' },
  { name: 'Oče', a: { relation: 'family', closeness: 4, energy: 0, trust: 2, initiative: 'them', distance: 'near' }, logs: [['call', 19, 0]], phone: true },
  { name: 'Luka Novak', a: { closeness: 4, energy: 1, trust: 1, initiative: 'me', growth: 2, direction: 'deepen', lastContact: 'quarter', distance: 'near', together: ['sport'] }, logs: [['activity', 41, 1]], phone: true },
  { name: 'Maja Horvat', a: { closeness: 4, energy: 1, trust: 1, growth: 1, together: ['food', 'culture'] }, logs: [['lunch', 50, 1], ['message', 22]], bdayIn: 0, phone: true },
  { name: 'Eva Vidmar', a: { relation: 'mentor', closeness: 3, energy: 2, trust: 1, initiative: 'them', growth: 2, direction: 'deepen', lastContact: 'year', distance: 'country', together: ['business'] } },
  { name: 'Jure Krajnc', a: { relation: 'work', closeness: 3, energy: 1, growth: 2, direction: 'deepen', lastContact: 'quarter', together: ['business', 'coffee'] }, logs: [['coffee', 75, 1]], phone: true },
  { name: 'Žiga Bizjak', a: { closeness: 3, energy: 1, trust: 1, lastContact: 'year', together: ['sport', 'party'] }, ig: 'ziga.bizjak.demo' },
  { name: 'Tina Potočnik', a: { closeness: 3, energy: -2, trust: 1, initiative: 'me', direction: 'reduce', together: ['party'] }, logs: [['drink', 45, -1], ['message', 30, -1]], phone: true },
  { name: 'Petra Mlakar', a: { relation: 'work', closeness: 2, energy: -1, initiative: 'me', lastContact: 'quarter' } },
  { name: 'Marko Kos', a: { relation: 'acquaintance', closeness: 2, lastContact: 'year' } },
];

const NEW: Spec[] = [
  { name: '@urska.potuje', source: 'instagram', ig: 'urska.potuje', igClose: true, igMutual: true },
  { name: 'Gregor Mlinar', source: 'contacts', phone: true },
  { name: '@nejc.ski', source: 'instagram', ig: 'nejc.ski', igMutual: true },
  { name: 'Teja Rozman', source: 'contacts', phone: true, bdayIn: 40 },
  { name: 'Blaž Petek', source: 'contacts', phone: true },
  { name: '@studio.lumen', source: 'instagram', ig: 'studio.lumen' },
];

function bday(now: Date, inDays: number, year = 1992): string {
  const d = addDays(now, inDays);
  return `${year}-${dayKey(d).slice(5)}`;
}

let phoneN = 100;
function make(s: Spec, now: Date, rated: boolean): Person {
  const p = newPerson(s.name, s.source ?? 'contacts', {
    // Namerno neveljavne številke, da demo nikogar ne pokliče
    phones: s.phone ? [`+386 00 000 ${phoneN++}`] : [],
    instagram: s.ig,
    ig: s.ig ? { follower: !!s.igMutual, following: true, closeFriend: !!s.igClose } : undefined,
    birthday: s.bdayIn !== undefined ? bday(now, s.bdayIn) : undefined,
  });
  if (s.ig && !p.sources.includes('instagram')) p.sources.push('instagram');
  if (!rated) return p;
  const reviewed = addDays(now, -95);
  p.status = 'active';
  p.answers = { ...base, ...s.a };
  p.reviewedAt = reviewed.toISOString();
  p.createdAt = reviewed.toISOString();
  p.log = (s.logs ?? []).map(([type, ago, rating]): LogEntry => ({
    id: uid(),
    type,
    date: addDays(now, -ago).toISOString(),
    rating,
  }));
  return p;
}

export function demoState(prev: AppState, now = new Date()): AppState {
  phoneN = 100;
  const people: Record<string, Person> = {};
  for (const s of RATED) {
    const p = make(s, now, true);
    people[p.id] = p;
  }
  for (const s of NEW) {
    const p = make(s, now, false);
    people[p.id] = p;
  }
  return { ...prev, people, demo: true };
}
