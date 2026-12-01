import type {
  ActionType,
  BirthdayRule,
  Direction,
  Distance,
  Energy,
  HelpRule,
  LogType,
  Relation,
  Tier,
  TierRule,
} from '../types';

export interface ActionDef {
  label: string;
  /** Kratko navodilo brez imena (imena v slovenščini ne moremo zanesljivo sklanjati) */
  verb: string;
  /** Stopnja vložka: 1 sporočilo … 7 dopust */
  level: number;
  /** Kolikokrat redkeje od osnovnega ritma kroga */
  every: number;
  inPerson: boolean;
}

export const ACTIONS: Record<ActionType, ActionDef> = {
  message: { label: 'Sporočilo', verb: 'Pošlji sporočilo', level: 1, every: 1, inPerson: false },
  call: { label: 'Klic', verb: 'Pokliči', level: 2, every: 2, inPerson: false },
  coffee: { label: 'Kava', verb: 'Povabi na kavo', level: 3, every: 3, inPerson: true },
  drink: { label: 'Pijača', verb: 'Povabi na pijačo', level: 3, every: 4, inPerson: true },
  activity: { label: 'Aktivnost', verb: 'Predlagaj skupno aktivnost', level: 3, every: 4, inPerson: true },
  lunch: { label: 'Kosilo', verb: 'Povabi na kosilo', level: 4, every: 4, inPerson: true },
  dinner: { label: 'Večerja', verb: 'Povabi na večerjo', level: 5, every: 6, inPerson: true },
  home: { label: 'Obisk doma', verb: 'Povabi k sebi domov', level: 6, every: 8, inPerson: true },
  trip: { label: 'Izlet, dopust', verb: 'Predlagaj skupen izlet ali dopust', level: 7, every: 26, inPerson: true },
};

export const ACTION_ORDER: ActionType[] = [
  'message',
  'call',
  'coffee',
  'drink',
  'activity',
  'lunch',
  'dinner',
  'home',
  'trip',
];

export function levelOf(t: LogType): number {
  return t === 'birthday' ? 1 : ACTIONS[t].level;
}

export const LEVEL_LABELS: Record<number, string> = {
  1: 'Sporočilo',
  2: 'Klic',
  3: 'Kava, pijača, aktivnost',
  4: 'Kosilo',
  5: 'Večerja',
  6: 'Obisk pri tebi doma',
  7: 'Izlet ali dopust',
};

export const BIRTHDAY_LABELS: Record<BirthdayRule, string> = {
  none: 'Nič posebnega',
  message: 'Čestitka s sporočilom',
  call: 'Klic na rojstni dan',
  gift: 'Klic in darilo',
  celebrate: 'Praznovanje skupaj in darilo',
};

export const HELP_LABELS: Record<HelpRule, string> = {
  always: 'Vedno, brezpogojno',
  mostly: 'Da, kadar le lahko',
  judgement: 'Po presoji, brez obveze',
  no: 'Vljudno zavrni',
};

export const DEFAULT_RULES: Record<Tier, TierRule> = {
  1: {
    name: 'Notranji krog',
    blurb: 'Ljudje, brez katerih si ne predstavljaš življenja.',
    dunbar: 5,
    cadenceDays: 7,
    maxLevel: 7,
    birthday: 'celebrate',
    help: 'always',
    time: 'Prednost pred vsem razen zdravja. Zanje si vzameš čas tudi, ko ga nimaš.',
  },
  2: {
    name: 'Bližnji',
    blurb: 'Pravi prijatelji in družina, ki jim zaupaš.',
    dunbar: 15,
    cadenceDays: 14,
    maxLevel: 6,
    birthday: 'gift',
    help: 'mostly',
    time: 'Vsaj en skupen večer na mesec ali dva.',
  },
  3: {
    name: 'Prijatelji',
    blurb: 'Dobri ljudje, ki te veselijo.',
    dunbar: 50,
    cadenceDays: 30,
    maxLevel: 4,
    birthday: 'call',
    help: 'judgement',
    time: 'Kava ali kosilo na nekaj mesecev, sicer sporočilo.',
  },
  4: {
    name: 'Znanci',
    blurb: 'Ljudje, ki jih ceniš, a vama ni treba biti blizu.',
    dunbar: 150,
    cadenceDays: 90,
    maxLevel: 3,
    birthday: 'message',
    help: 'judgement',
    time: 'Ob priložnosti, brez posebnega načrtovanja.',
  },
  5: {
    name: 'Širša mreža',
    blurb: 'Stiki, ki jih ohranjaš na toplem.',
    dunbar: 500,
    cadenceDays: 180,
    maxLevel: 1,
    birthday: 'message',
    help: 'no',
    time: 'Kratek odziv, ko se spomniš. Brez dogovarjanja srečanj.',
  },
};

export const TIERS: Tier[] = [1, 2, 3, 4, 5];

export const ENERGY_INFO: Record<Energy, { label: string; levelMod: number; factor: number; note: string }> = {
  charge: {
    label: 'Napolnjuje',
    levelMod: 1,
    factor: 0.85,
    note: 'Pogosteje in eno stopnjo več, kot jim pripada po krogu.',
  },
  neutral: { label: 'Nevtralno', levelMod: 0, factor: 1, note: 'Natanko po pravilih kroga.' },
  drain: {
    label: 'Izčrpava',
    levelMod: -2,
    factor: 1.4,
    note: 'Dve stopnji manj, redkeje in z jasnimi mejami.',
  },
};

export const DIRECTION_INFO: Record<Direction, { label: string; levelMod: number; factor: number }> = {
  deepen: { label: 'Poglobiti', levelMod: 1, factor: 0.75 },
  keep: { label: 'Ohraniti', levelMod: 0, factor: 1 },
  reduce: { label: 'Zmanjšati', levelMod: -1, factor: 1.5 },
};

export const DISTANCE_INFO: Record<Distance, { label: string; inPersonFactor: number }> = {
  local: { label: 'V istem kraju', inPersonFactor: 1 },
  near: { label: 'Do ene ure vožnje', inPersonFactor: 1.25 },
  country: { label: 'Drugje v državi', inPersonFactor: 2 },
  abroad: { label: 'V tujini', inPersonFactor: 4 },
};

export const RELATION_LABELS: Record<Relation, string> = {
  partner: 'Partner, partnerka',
  family: 'Družina',
  friend: 'Prijateljstvo',
  work: 'Posel',
  mentor: 'Mentor, vzornik',
  acquaintance: 'Poznanstvo',
};

export const BOUNDARIES = [
  'Srečanje omeji na eno uro.',
  'Javni prostor namesto tvojega doma.',
  'Brez skupnih dopustov in večdnevnih izletov.',
  'Na prošnje ne odgovori takoj. Najprej premisli.',
];

/** Kaj vas povezuje -> katera dejanja so bolj naravna */
export const TOGETHER_PREFS: Record<string, ActionType[]> = {
  coffee: ['coffee'],
  food: ['lunch', 'dinner'],
  party: ['drink'],
  sport: ['activity'],
  culture: ['activity'],
  travel: ['trip'],
  business: ['coffee', 'lunch'],
  games: ['home', 'activity'],
};

export const TIER_WEIGHT: Record<Tier, number> = { 1: 5, 2: 4, 3: 3, 4: 2, 5: 1 };
