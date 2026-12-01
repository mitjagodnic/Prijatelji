export const DAY = 86_400_000;

export function uid(): string {
  try {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  } catch {
    /* ignore */
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

/** Razlika v koledarskih dneh (b - a) */
export function dayDiff(a: Date, b: Date): number {
  return Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / DAY);
}

export function dayKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/** Deterministično število 0..1 iz niza (za razporejanje) */
export function hash01(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

export function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

// ---------- slovenske množinske oblike ----------

/** 0: ednina, 1: dvojina, 2: 3–4, 3: 5+ */
export function form(n: number): 0 | 1 | 2 | 3 {
  const m = Math.abs(n) % 100;
  if (m === 1) return 0;
  if (m === 2) return 1;
  if (m === 3 || m === 4) return 2;
  return 3;
}

export function plural(n: number, forms: [string, string, string, string]): string {
  return `${n} ${forms[form(n)]}`;
}

export const OSEB: [string, string, string, string] = ['oseba', 'osebi', 'osebe', 'oseb'];

type Unit = 'day' | 'week' | 'month' | 'year';
const ACC: Record<Unit, [string, string, string, string]> = {
  day: ['dan', 'dneva', 'dni', 'dni'],
  week: ['teden', 'tedna', 'tedne', 'tednov'],
  month: ['mesec', 'meseca', 'mesece', 'mesecev'],
  year: ['leto', 'leti', 'leta', 'let'],
};
const INSTR: Record<Unit, [string, string, string, string]> = {
  day: ['dnem', 'dnevoma', 'dnevi', 'dnevi'],
  week: ['tednom', 'tednoma', 'tedni', 'tedni'],
  month: ['mesecem', 'mesecema', 'meseci', 'meseci'],
  year: ['letom', 'letoma', 'leti', 'leti'],
};

function unitize(days: number): [number, Unit] {
  if (days < 12) return [days, 'day'];
  if (days < 60) return [Math.round(days / 7), 'week'];
  if (days < 330) return [Math.round(days / 30), 'month'];
  return [Math.max(1, Math.round(days / 365)), 'year'];
}

/** "vsak teden", "vsake 3 tedne", "vsakih 6 mesecev" */
export function everyText(days: number): string {
  let [n, u] = unitize(Math.max(1, Math.round(days)));
  if (u === 'day' && n === 7) [n, u] = [1, 'week'];
  const f = form(n);
  const every = ['vsak', 'vsaka', 'vsake', 'vsakih'][f];
  if (u === 'year') return n === 1 ? 'enkrat na leto' : `vsakih ${n} let`;
  return n === 1 ? `${every} ${ACC[u][0]}` : `${every} ${n} ${ACC[u][f]}`;
}

/** "pred 3 dnevi", "pred 2 mesecema" */
export function agoText(days: number): string {
  if (days <= 0) return 'danes';
  if (days === 1) return 'včeraj';
  const [n, u] = unitize(days);
  return `pred ${n} ${INSTR[u][form(n)]}`;
}

/** "čez 3 dni", "jutri" */
export function inText(days: number): string {
  if (days <= 0) return 'danes';
  if (days === 1) return 'jutri';
  const [n, u] = unitize(days);
  return `čez ${n} ${ACC[u][form(n)]}`;
}

/** "3 dni", "2 tedna" (tožilnik, npr. "zamuja 3 dni") */
export function durText(days: number): string {
  const [n, u] = unitize(Math.max(1, days));
  return `${n} ${ACC[u][form(n)]}`;
}

const dateFmt = (() => {
  try {
    return new Intl.DateTimeFormat('sl-SI', { weekday: 'long', day: 'numeric', month: 'long' });
  } catch {
    return null;
  }
})();
const shortFmt = (() => {
  try {
    return new Intl.DateTimeFormat('sl-SI', { weekday: 'short', day: 'numeric', month: 'numeric' });
  } catch {
    return null;
  }
})();

export function longDate(d: Date): string {
  return dateFmt ? dateFmt.format(d) : d.toDateString();
}
export function shortDate(d: Date): string {
  return shortFmt ? shortFmt.format(d) : d.toDateString();
}

export function firstName(name: string): string {
  const n = name.replace(/^@/, '').trim();
  return n.split(/\s+/)[0] || n;
}

export function initials(name: string): string {
  const clean = name.replace(/^@/, '').replace(/[^\p{L}\p{N}\s._-]/gu, '').trim();
  const parts = clean.split(/[\s._-]+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function normName(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Telefon v mednarodni obliki brez + (privzeto Slovenija 386) */
export function normPhone(raw: string, cc = '386'): string {
  let d = raw.replace(/[^\d+]/g, '');
  if (d.startsWith('+')) d = d.slice(1);
  else if (d.startsWith('00')) d = d.slice(2);
  else if (d.startsWith('0')) d = cc + d.slice(1);
  return d.replace(/\D/g, '');
}
