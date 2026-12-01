import type { ActionType, Answers, Direction, Energy, Person, Tier, TierRule } from '../types';
import {
  ACTIONS,
  ACTION_ORDER,
  BOUNDARIES,
  DIRECTION_INFO,
  DISTANCE_INFO,
  ENERGY_INFO,
  TOGETHER_PREFS,
} from './rules';
import { clamp } from './util';

export interface ScorePart {
  label: string;
  points: number;
  max: number;
}

const RELATION_PTS: Record<Answers['relation'], number> = {
  partner: 15,
  family: 8,
  mentor: 5,
  friend: 3,
  work: 0,
  acquaintance: -5,
};
const INITIATIVE_PTS: Record<Answers['initiative'], number> = { both: 10, them: 8, me: 3, none: 2 };
const DIRECTION_PTS: Record<Direction, number> = { deepen: 5, keep: 0, reduce: -10 };

export function scoreParts(a: Answers): ScorePart[] {
  return [
    { label: 'Bližina', points: ((a.closeness - 1) / 4) * 35, max: 35 },
    { label: 'Zaupanje', points: (a.trust / 2) * 20, max: 20 },
    { label: 'Energija', points: ((a.energy + 2) / 4) * 20, max: 20 },
    { label: 'Vzajemnost', points: INITIATIVE_PTS[a.initiative], max: 10 },
    { label: 'Rast', points: (a.growth / 2) * 10, max: 10 },
    { label: 'Vrsta odnosa', points: RELATION_PTS[a.relation], max: 15 },
    { label: 'Tvoja želja', points: DIRECTION_PTS[a.direction], max: 5 },
  ].map((p) => ({ ...p, points: Math.round(p.points) }));
}

/** Rang 0–100 */
export function scoreOf(a: Answers): number {
  return clamp(
    Math.round(scoreParts(a).reduce((s, p) => s + p.points, 0)),
    0,
    100,
  );
}

const THRESHOLDS: [number, Tier][] = [
  [80, 1],
  [62, 2],
  [45, 3],
  [28, 4],
];

export function autoTier(a: Answers): Tier {
  const s = scoreOf(a);
  let t: Tier = 5;
  for (const [min, tier] of THRESHOLDS) {
    if (s >= min) {
      t = tier;
      break;
    }
  }
  if (a.relation === 'partner') return 1;
  // Bližnja družina ne pade pod 3. krog
  if (a.relation === 'family' && a.closeness >= 3 && t > 3) t = 3;
  // Nekdo, ki ga pokličeš ob treh zjutraj in ti je blizu, je vsaj v 2. krogu
  if (a.trust === 2 && a.closeness >= 4 && t > 2) t = 2;
  // Komaj poznani ne morejo biti v notranjih krogih
  if (a.closeness <= 2 && t < 4) t = 4;
  if (a.closeness === 1) t = 5;
  return t;
}

/** Energija se s časom prilagaja ocenam srečanj */
export function effectiveEnergy(p: Person): number {
  const base = p.answers?.energy ?? 0;
  const rated = p.log.filter((l) => typeof l.rating === 'number').slice(-5);
  const avg = rated.length ? rated.reduce((s, l) => s + (l.rating ?? 0), 0) / rated.length : 0;
  // "Ne vem": sentiment določijo ocene srečanj, takoj od prve naprej
  if (p.answers?.unknown?.includes('energy')) return rated.length ? avg * 2 : 0;
  if (rated.length < 2) return base;
  return 0.6 * base + 0.4 * avg * 2;
}

export function energyClass(p: Person): Energy {
  const e = effectiveEnergy(p);
  if (e >= 0.5) return 'charge';
  if (e <= -0.5) return 'drain';
  return 'neutral';
}

export interface Allowed {
  type: ActionType;
  every: number;
  preferred: boolean;
}

export interface Profile {
  score: number;
  tier: Tier;
  autoTier: Tier;
  energy: Energy;
  direction: Direction;
  cadence: number;
  maxLevel: number;
  actions: Allowed[];
  blocked: ActionType[];
  parts: ScorePart[];
  boundaries: string[];
  partner: boolean;
}

export function profileOf(p: Person, rules: Record<Tier, TierRule>): Profile | null {
  const a = p.answers;
  if (!a) return null;
  const at = autoTier(a);
  const tier = p.tierOverride ?? at;
  const rule = rules[tier];
  const energy = energyClass(p);
  const e = ENERGY_INFO[energy];
  const d = DIRECTION_INFO[a.direction];
  const partner = a.relation === 'partner';

  // Skupni faktor omejimo, da opomniki ne postanejo vsiljivi (ne pogosteje kot ~5 dni)
  const factor = clamp(e.factor * d.factor, 0.7, 2.2);
  let cadence = Math.max(5, Math.round(rule.cadenceDays * factor));
  let maxLevel = clamp(rule.maxLevel + e.levelMod + d.levelMod, 1, 7);
  if (partner) {
    cadence = 14;
    maxLevel = 7;
  }

  const prefs = new Set<ActionType>(a.together.flatMap((t) => TOGETHER_PREFS[t] ?? []));
  const distF = DISTANCE_INFO[a.distance].inPersonFactor;

  const actions: Allowed[] = [];
  const blocked: ActionType[] = [];
  for (const type of ACTION_ORDER) {
    const def = ACTIONS[type];
    let ok = def.level <= maxLevel;
    if ((type === 'home' || type === 'trip') && energy === 'drain') ok = false;
    if ((type === 'home' || type === 'trip') && a.relation === 'work' && tier > 1) ok = false;
    if (partner && (type === 'message' || type === 'call' || type === 'coffee')) {
      // s partnerjem/-ko šteje skupen kakovosten čas, ne sporočila
      continue;
    }
    if (!ok) {
      blocked.push(type);
      continue;
    }
    let mult = def.every;
    if (partner) mult = type === 'dinner' ? 1 : type === 'trip' ? 8 : type === 'home' ? 3 : 2;
    // Razdalja redči srečanja v živo (izlet ostane izlet, ne glede na razdaljo)
    if (def.inPerson && !partner && type !== 'trip') mult *= distF;
    const preferred = prefs.has(type);
    if (prefs.size) {
      if (preferred) mult *= 0.75;
      else if (type === 'drink' || type === 'activity') mult *= 1.5;
    }
    actions.push({ type, every: Math.round(cadence * mult), preferred });
  }

  return {
    score: scoreOf(a),
    tier,
    autoTier: at,
    energy,
    direction: a.direction,
    cadence,
    maxLevel,
    actions,
    blocked,
    parts: scoreParts(a),
    boundaries: energy === 'drain' ? BOUNDARIES : [],
    partner,
  };
}
