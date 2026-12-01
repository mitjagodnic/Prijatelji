import type { AppState, Person, Source } from '../types';
import type { RawContact } from './vcard';
import type { IgAccount } from './instagram';
import { normName, normPhone, uid } from '../logic/util';

export function newPerson(name: string, source: Source, extra: Partial<Person> = {}): Person {
  return {
    id: uid(),
    name,
    phones: [],
    emails: [],
    sources: [source],
    status: 'new',
    log: [],
    createdAt: new Date().toISOString(),
    ...extra,
  };
}

function phoneKey(p: string): string {
  const n = normPhone(p);
  return n.slice(-8);
}

function buildIndex(people: Record<string, Person>) {
  const byPhone = new Map<string, string>();
  const byName = new Map<string, string>();
  const byIg = new Map<string, string>();
  for (const p of Object.values(people)) {
    for (const ph of p.phones) {
      const k = phoneKey(ph);
      if (k.length >= 6) byPhone.set(k, p.id);
    }
    if (!p.name.startsWith('@')) byName.set(normName(p.name), p.id);
    if (p.instagram) byIg.set(p.instagram.toLowerCase(), p.id);
  }
  return { byPhone, byName, byIg };
}

export interface MergeResult {
  people: Record<string, Person>;
  added: number;
  merged: number;
}

export function mergeContacts(state: AppState, raws: RawContact[]): MergeResult {
  const people = { ...state.people };
  const idx = buildIndex(people);
  let added = 0;
  let merged = 0;
  for (const r of raws) {
    let id: string | undefined;
    for (const ph of r.phones) {
      const k = phoneKey(ph);
      if (k.length >= 6 && idx.byPhone.has(k)) {
        id = idx.byPhone.get(k);
        break;
      }
    }
    if (!id && r.instagram) id = idx.byIg.get(r.instagram);
    if (!id) id = idx.byName.get(normName(r.name));

    if (id && people[id]) {
      const p = people[id];
      const next: Person = {
        ...p,
        name: p.name.startsWith('@') ? r.name : p.name,
        phones: [...new Set([...p.phones, ...r.phones])],
        emails: [...new Set([...p.emails, ...r.emails])],
        sources: p.sources.includes('contacts') ? p.sources : [...p.sources, 'contacts'],
        birthday: p.birthday ?? r.birthday,
        org: p.org ?? r.org,
        instagram: p.instagram ?? r.instagram,
      };
      people[id] = next;
      merged++;
    } else {
      const p = newPerson(r.name, 'contacts', {
        phones: r.phones,
        emails: r.emails,
        birthday: r.birthday,
        org: r.org,
        instagram: r.instagram,
      });
      people[p.id] = p;
      added++;
      for (const ph of r.phones) idx.byPhone.set(phoneKey(ph), p.id);
      idx.byName.set(normName(r.name), p.id);
      if (r.instagram) idx.byIg.set(r.instagram, p.id);
    }
  }
  return { people, added, merged };
}

export type IgMode = 'mutual' | 'following' | 'all';

export function filterIg(accounts: IgAccount[], mode: IgMode): IgAccount[] {
  return accounts.filter((a) => {
    if (a.closeFriend) return true;
    if (mode === 'mutual') return a.follower && a.following;
    if (mode === 'following') return a.following;
    return true;
  });
}

export function mergeInstagram(state: AppState, accounts: IgAccount[]): MergeResult {
  const people = { ...state.people };
  const idx = buildIndex(people);
  let added = 0;
  let merged = 0;
  for (const a of accounts) {
    const id = idx.byIg.get(a.username);
    const ig = { follower: a.follower, following: a.following, closeFriend: a.closeFriend };
    if (id && people[id]) {
      const p = people[id];
      people[id] = {
        ...p,
        ig: {
          follower: p.ig?.follower || ig.follower,
          following: p.ig?.following || ig.following,
          closeFriend: p.ig?.closeFriend || ig.closeFriend,
        },
        sources: p.sources.includes('instagram') ? p.sources : [...p.sources, 'instagram'],
      };
      merged++;
    } else {
      const p = newPerson('@' + a.username, 'instagram', { instagram: a.username, ig });
      people[p.id] = p;
      idx.byIg.set(a.username, p.id);
      added++;
    }
  }
  return { people, added, merged };
}

/** Združi osebo `fromId` v `intoId` (npr. IG račun v kontakt iz imenika) */
export function mergeInto(people: Record<string, Person>, fromId: string, intoId: string): Record<string, Person> {
  const from = people[fromId];
  const into = people[intoId];
  if (!from || !into || fromId === intoId) return people;
  const next = { ...people };
  delete next[fromId];
  next[intoId] = {
    ...into,
    name: into.name.startsWith('@') && !from.name.startsWith('@') ? from.name : into.name,
    phones: [...new Set([...into.phones, ...from.phones])],
    emails: [...new Set([...into.emails, ...from.emails])],
    sources: [...new Set([...into.sources, ...from.sources])],
    instagram: into.instagram ?? from.instagram,
    ig: into.ig || from.ig ? { ...from.ig, ...into.ig } : undefined,
    birthday: into.birthday ?? from.birthday,
    org: into.org ?? from.org,
    answers: into.answers ?? from.answers,
    reviewedAt: into.reviewedAt ?? from.reviewedAt,
    status: into.status === 'active' || from.status !== 'active' ? into.status : from.status,
    log: [...into.log, ...from.log].sort((a, b) => a.date.localeCompare(b.date)),
    notes: [into.notes, from.notes].filter(Boolean).join('\n') || undefined,
  };
  return next;
}
