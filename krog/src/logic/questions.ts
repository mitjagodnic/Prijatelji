import type { Answers } from '../types';

export interface Option {
  value: string | number;
  label: string;
  sub?: string;
}

export interface Question {
  id: keyof Answers | 'birthday';
  title: (name: string) => string;
  hint?: string;
  kind: 'single' | 'multi' | 'birthday';
  options?: Option[];
  optional?: boolean;
}

/**
 * Vprašalnik: 9 hitrih vprašanj z enim dotikom + 2 neobvezni.
 * Formulacije so namenoma spolno nevtralne.
 */
export const QUESTIONS: Question[] = [
  {
    id: 'relation',
    kind: 'single',
    title: (n) => `Kdo je ${n} zate?`,
    options: [
      { value: 'friend', label: 'Prijatelj ali prijateljica' },
      { value: 'family', label: 'Družina' },
      { value: 'partner', label: 'Partner ali partnerka' },
      { value: 'work', label: 'Posel ali sodelavec' },
      { value: 'mentor', label: 'Mentor ali vzornik' },
      { value: 'acquaintance', label: 'Znanec ali znanka' },
      { value: 'stranger', label: 'Neznanec ali neznanka', sub: 'Ne poznam te osebe. Aplikacija je ne bo predlagala.' },
    ],
  },
  {
    id: 'closeness',
    kind: 'single',
    title: (n) => `Kako blizu ti je ${n} danes?`,
    hint: 'Ne kako blizu ste si bili nekoč, ampak zdaj.',
    options: [
      { value: 5, label: 'Eden najbližjih ljudi' },
      { value: 4, label: 'Blizu, veliko si deliva' },
      { value: 3, label: 'Dobro se razumeva' },
      { value: 2, label: 'Poznava se površno' },
      { value: 1, label: 'Komaj se poznava' },
    ],
  },
  {
    id: 'energy',
    kind: 'single',
    title: () => 'Kako se počutiš po druženju s to osebo?',
    hint: 'To je sentiment odnosa. Bodi iskren, nihče drug tega ne vidi.',
    options: [
      { value: 2, label: 'Napolnjeno', sub: 'Odideš z več energije kot prej' },
      { value: 1, label: 'Dobro' },
      { value: 0, label: 'Nevtralno' },
      { value: -1, label: 'Malo utrujeno' },
      { value: -2, label: 'Izčrpano', sub: 'Potrebuješ čas, da si opomoreš' },
      { value: 'unknown', label: 'Ne vem', sub: 'Že dolgo ni bilo stika. Določi se po prvem srečanju.' },
    ],
  },
  {
    id: 'trust',
    kind: 'single',
    title: (n) => `Ob treh zjutraj si v stiski. Je ${n} nekdo, ki ga pokličeš?`,
    options: [
      { value: 2, label: 'Da, brez pomisleka' },
      { value: 1, label: 'Morda' },
      { value: 0, label: 'Ne' },
    ],
  },
  {
    id: 'initiative',
    kind: 'single',
    title: () => 'Kdo se navadno javi prvi?',
    options: [
      { value: 'both', label: 'Približno enako' },
      { value: 'me', label: 'Večinoma jaz' },
      { value: 'them', label: 'Večinoma druga stran' },
      { value: 'none', label: 'Nihče', sub: 'Že dolgo ni stika' },
    ],
  },
  {
    id: 'growth',
    kind: 'single',
    title: (n) => `Te ${n} navdihuje ali ti pomaga rasti?`,
    hint: 'Osebno, poklicno ali ustvarjalno.',
    options: [
      { value: 2, label: 'Zelo' },
      { value: 1, label: 'Deloma' },
      { value: 0, label: 'Ne posebej' },
      { value: 'unknown', label: 'Ne vem' },
    ],
  },
  {
    id: 'direction',
    kind: 'single',
    title: () => 'Kaj si želiš s tem odnosom?',
    options: [
      { value: 'deepen', label: 'Poglobiti', sub: 'Več stika in več skupnega časa' },
      { value: 'keep', label: 'Ohraniti, kot je' },
      { value: 'reduce', label: 'Zmanjšati', sub: 'Manj časa in energije' },
      { value: 'end', label: 'Prekiniti', sub: 'Ne želiš več stika. Aplikacija te ne bo več opominjala.' },
    ],
  },
  {
    id: 'lastContact',
    kind: 'single',
    title: () => 'Kdaj je bil vajin zadnji pravi stik?',
    hint: 'Pogovor ali srečanje, ne všeček.',
    options: [
      { value: 'week', label: 'Ta teden' },
      { value: 'month', label: 'Ta mesec' },
      { value: 'quarter', label: 'Pred 1 do 3 meseci' },
      { value: 'year', label: 'Pred 3 do 12 meseci' },
      { value: 'older', label: 'Pred več kot letom' },
      { value: 'never', label: 'Še nikoli' },
    ],
  },
  {
    id: 'distance',
    kind: 'single',
    title: () => 'Kako daleč živi?',
    options: [
      { value: 'local', label: 'V istem kraju' },
      { value: 'near', label: 'Do ene ure vožnje' },
      { value: 'country', label: 'Drugje v državi' },
      { value: 'abroad', label: 'V tujini' },
      { value: 'unknown', label: 'Ne vem' },
    ],
  },
  {
    id: 'together',
    kind: 'multi',
    optional: true,
    title: () => 'Kaj vaju povezuje?',
    hint: 'Izberi poljubno. Aplikacija bo predlagala dejanja, ki vama ustrezajo.',
    options: [
      { value: 'coffee', label: 'Kava in pogovor' },
      { value: 'food', label: 'Dobra hrana' },
      { value: 'party', label: 'Izhodi in pijača' },
      { value: 'sport', label: 'Šport in narava' },
      { value: 'culture', label: 'Kultura in dogodki' },
      { value: 'travel', label: 'Potovanja' },
      { value: 'business', label: 'Posel in ideje' },
      { value: 'games', label: 'Igre in hobiji' },
    ],
  },
  {
    id: 'birthday',
    kind: 'birthday',
    optional: true,
    title: (n) => `Kdaj ima ${n} rojstni dan?`,
    hint: 'Neobvezno. Leto lahko izpustiš.',
  },
];

/** Vrednost, ki se uporabi pri odgovoru "Ne vem" */
export const UNKNOWN_DEFAULTS: Partial<Record<keyof Answers, string | number>> = {
  energy: 0,
  growth: 0,
  distance: 'near',
};

export const EMPTY_ANSWERS: Answers = {
  relation: 'friend',
  closeness: 3,
  energy: 0,
  trust: 0,
  initiative: 'both',
  growth: 0,
  direction: 'keep',
  lastContact: 'year',
  distance: 'local',
  together: [],
};

/** Hitra razvrstitev "samo znanec" brez vprašalnika */
export const QUICK_ACQUAINTANCE: Answers = {
  relation: 'acquaintance',
  closeness: 2,
  energy: 0,
  trust: 0,
  initiative: 'both',
  growth: 0,
  direction: 'keep',
  lastContact: 'year',
  distance: 'local',
  together: [],
};
