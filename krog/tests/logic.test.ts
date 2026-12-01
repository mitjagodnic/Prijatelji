import { describe, expect, it } from 'vitest';
import { parseVCards } from '../src/import/vcard';
import { parseInstagramDocs } from '../src/import/instagram';
import { mergeContacts, mergeInstagram, filterIg, mergeInto } from '../src/import/merge';
import { autoTier, profileOf, scoreOf } from '../src/logic/scoring';
import { buildPlan, statusOf, suggestAction, todayItems } from '../src/logic/schedule';
import { buildIcs } from '../src/logic/ics';
import { emptyState } from '../src/store';
import { demoState } from '../src/demo';
import { everyText, agoText, inText } from '../src/logic/util';
import type { Answers, Person } from '../src/types';

const A = (x: Partial<Answers>): Answers => ({
  relation: 'friend', closeness: 3, energy: 0, trust: 0, initiative: 'both', growth: 0,
  direction: 'keep', lastContact: 'month', distance: 'local', together: [], ...x,
});

describe('vCard', () => {
  it('bere iOS vCard 3.0 s prelomljenimi vrsticami in rojstnim dnem', () => {
    const v = [
      'BEGIN:VCARD', 'VERSION:3.0', 'N:Kovač;Ana;;;', 'FN:Ana Kovač', 'ORG:Studio;',
      'item1.TEL;type=CELL;type=pref:+386 41 234 56', ' 7', 'EMAIL;type=INTERNET:ana@primer.si',
      'BDAY:1992-03-14', 'X-SOCIALPROFILE;type=instagram:https://instagram.com/ana.k',
      'PHOTO;ENCODING=b;TYPE=JPEG:AAAA', 'END:VCARD',
    ].join('\r\n');
    const [c] = parseVCards(v);
    expect(c.name).toBe('Ana Kovač');
    expect(c.phones).toEqual(['+386 41 234 567']);
    expect(c.emails).toEqual(['ana@primer.si']);
    expect(c.birthday).toBe('1992-03-14');
    expect(c.org).toBe('Studio');
    expect(c.instagram).toBe('ana.k');
  });

  it('dekodira Android vCard 2.1 quoted-printable s šumniki', () => {
    const v = [
      'BEGIN:VCARD', 'VERSION:2.1',
      'N;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:=C5=BDupan;=C5=A0pela;;;',
      'FN;CHARSET=UTF-8;ENCODING=QUOTED-PRINTABLE:=C5=A0pela =C5=BDu=',
      'pan',
      'TEL;CELL:041123456', 'BDAY:--0512', 'END:VCARD',
      'BEGIN:VCARD', 'VERSION:2.1', 'N:;;;;', 'TEL;CELL:031000000', 'END:VCARD',
    ].join('\n');
    const out = parseVCards(v);
    expect(out[0].name).toBe('Špela Župan');
    expect(out[0].birthday).toBe('05-12');
    expect(out[1].name).toBe('031000000');
  });
});

describe('Instagram', () => {
  it('prepozna stari in novi format izvoza', () => {
    const followers = JSON.stringify([
      { title: '', string_list_data: [{ href: 'https://www.instagram.com/ana.k', value: 'ana.k', timestamp: 1 }] },
      { title: '', string_list_data: [{ href: 'https://www.instagram.com/fan123', value: 'fan123', timestamp: 1 }] },
    ]);
    const following = JSON.stringify({
      relationships_following: [
        { title: 'ana.k', string_list_data: [{ href: 'https://www.instagram.com/_u/ana.k', timestamp: 1 }] },
        { title: '', string_list_data: [{ href: 'https://www.instagram.com/_u/brand', timestamp: 1 }] },
      ],
    });
    const close = JSON.stringify({ relationships_close_friends: [{ string_list_data: [{ value: 'best.friend' }] }] });
    const accs = parseInstagramDocs([
      { name: 'connections/followers_and_following/followers_1.json', text: followers },
      { name: 'connections/followers_and_following/following.json', text: following },
      { name: 'connections/followers_and_following/close_friends.json', text: close },
    ]);
    const by = Object.fromEntries(accs.map((a) => [a.username, a]));
    expect(by['ana.k']).toMatchObject({ follower: true, following: true });
    expect(by['brand']).toMatchObject({ follower: false, following: true });
    expect(by['best.friend'].closeFriend).toBe(true);
    expect(filterIg(accs, 'mutual').map((a) => a.username).sort()).toEqual(['ana.k', 'best.friend']);
  });
});

describe('združevanje', () => {
  it('združi isti telefon v različnih zapisih in IG račun s kontaktom', () => {
    let s = emptyState();
    const r1 = mergeContacts(s, [{ name: 'Ana Kovač', phones: ['041 234 567'], emails: [], instagram: 'ana.k' }]);
    s = { ...s, people: r1.people };
    const r2 = mergeContacts(s, [{ name: 'Ana K.', phones: ['+386 41 234 567'], emails: ['a@b.si'] }]);
    expect(r2.added).toBe(0);
    expect(r2.merged).toBe(1);
    s = { ...s, people: r2.people };
    const r3 = mergeInstagram(s, [{ username: 'ana.k', follower: true, following: true, closeFriend: false }]);
    expect(r3.added).toBe(0);
    const p = Object.values(r3.people)[0];
    expect(p.sources.sort()).toEqual(['contacts', 'instagram']);
    expect(p.emails).toEqual(['a@b.si']);
  });

  it('mergeInto prenese IG podatke v kontakt in obdrži pravo ime', () => {
    const s = emptyState();
    const a = mergeContacts(s, [{ name: 'Nejc Kos', phones: ['040111222'], emails: [] }]).people;
    const b = mergeInstagram({ ...s, people: a }, [{ username: 'nejc.ski', follower: true, following: true, closeFriend: false }]).people;
    const ids = Object.values(b);
    const ig = ids.find((p) => p.name === '@nejc.ski')!;
    const ct = ids.find((p) => p.name === 'Nejc Kos')!;
    const m = mergeInto(b, ig.id, ct.id);
    expect(Object.keys(m)).toHaveLength(1);
    expect(m[ct.id].instagram).toBe('nejc.ski');
    expect(m[ct.id].name).toBe('Nejc Kos');
  });
});

describe('krogi in rang', () => {
  it('najboljši prijatelj je v krogu 1, znanec v krogu 5', () => {
    expect(autoTier(A({ closeness: 5, trust: 2, energy: 2, growth: 1 }))).toBe(1);
    expect(autoTier(A({ relation: 'acquaintance', closeness: 2, initiative: 'me' }))).toBe(5);
    expect(scoreOf(A({ closeness: 5, trust: 2, energy: 2, growth: 2, relation: 'partner', direction: 'deepen' }))).toBe(100);
  });
  it('izčrpavajoča družina ostane vsaj v krogu 3, a brez obiskov doma', () => {
    const p: Person = {
      id: 'x', name: 'Teta', phones: [], emails: [], sources: ['manual'], status: 'active', log: [], createdAt: new Date().toISOString(),
      answers: A({ relation: 'family', closeness: 3, energy: -2, trust: 1, initiative: 'me' }), reviewedAt: new Date().toISOString(),
    };
    const prof = profileOf(p, emptyState().settings.rules)!;
    expect(prof.tier).toBe(3);
    expect(prof.energy).toBe('drain');
    expect(prof.blocked).toContain('home');
    expect(prof.boundaries.length).toBeGreaterThan(0);
    expect(prof.cadence).toBeGreaterThan(30);
  });
  it('partner dobi zmenke, ne opomnikov za sporočila', () => {
    const p: Person = {
      id: 'y', name: 'Partner', phones: [], emails: [], sources: ['manual'], status: 'active', log: [], createdAt: new Date().toISOString(),
      answers: A({ relation: 'partner', closeness: 5, trust: 2, energy: 2, lastContact: 'week' }), reviewedAt: new Date().toISOString(),
    };
    const prof = profileOf(p, emptyState().settings.rules)!;
    expect(prof.actions.map((a) => a.type)).not.toContain('message');
    expect(prof.actions[0].type === 'activity' || prof.actions.some((a) => a.type === 'dinner')).toBe(true);
  });
});

describe('urnik', () => {
  it('predlaga večje dejanje, ko je dolgo zapadlo, in večerja šteje kot kava', () => {
    const now = new Date('2026-12-01T10:00:00');
    const p: Person = {
      id: 'z', name: 'Luka', phones: [], emails: [], sources: ['manual'], status: 'active', createdAt: '2026-01-01T00:00:00Z',
      reviewedAt: '2026-06-01T00:00:00Z', answers: A({ closeness: 4, trust: 1, energy: 1, lastContact: 'older' }),
      log: [{ id: '1', type: 'message', date: '2026-10-01T10:00:00' }],
    };
    const prof = profileOf(p, emptyState().settings.rules)!;
    const st = statusOf(p, prof, now);
    expect(st.due).toBe(true);
    const a = suggestAction(p, prof, now);
    expect(['coffee', 'drink', 'activity', 'lunch', 'dinner', 'home']).toContain(a);
    const p2 = { ...p, log: [...p.log, { id: '2', type: 'dinner' as const, date: '2026-11-28T20:00:00' }] };
    expect(statusOf(p2, prof, now).due).toBe(false);
  });

  it('demo: današnji seznam, načrt in koledar delujejo', () => {
    const now = new Date();
    const s = demoState(emptyState(), now);
    const t = todayItems(s, now);
    expect(t.main.length).toBeGreaterThan(0);
    expect(t.main.length).toBeLessThanOrEqual(s.settings.dailyLimit);
    expect(t.birthdays.some((b) => b.kind === 'birthday')).toBe(true);
    const plan = buildPlan(s, 30, now);
    expect(plan).toHaveLength(31);
    const ics = buildIcs(s, plan, { plan: true, birthdays: true, daily: true, appUrl: 'https://primer.si/krog/' });
    expect(ics).toMatch(/^BEGIN:VCALENDAR/);
    expect(ics).toContain('RRULE:FREQ=YEARLY');
    expect(ics.split('\r\n').every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
  });
});

describe('slovenščina', () => {
  it('pravilne množinske oblike', () => {
    expect(everyText(7)).toBe('vsak teden');
    expect(everyText(14)).toBe('vsaka 2 tedna');
    expect(everyText(21)).toBe('vsake 3 tedne');
    expect(everyText(90)).toBe('vsake 3 mesece');
    expect(everyText(180)).toBe('vsakih 6 mesecev');
    expect(everyText(365)).toBe('enkrat na leto');
    expect(agoText(5)).toBe('pred 5 dnevi');
    expect(agoText(2)).toBe('pred 2 dnevoma');
    expect(inText(3)).toBe('čez 3 dni');
  });
});

describe('odgovor "Ne vem"', () => {
  const base = (extra: Partial<Person>): Person => ({
    id: 'u', name: 'Alen', phones: [], emails: [], sources: ['contacts'], status: 'active', log: [],
    createdAt: new Date().toISOString(), reviewedAt: new Date().toISOString(),
    answers: A({ closeness: 4, trust: 1, energy: 0, unknown: ['energy'], initiative: 'none' }), ...extra,
  });
  it('neznan sentiment je nevtralen, prva ocena srečanja ga takoj določi', () => {
    const rules = emptyState().settings.rules;
    expect(profileOf(base({}), rules)!.energy).toBe('neutral');
    const drained = base({ log: [{ id: '1', type: 'coffee', date: new Date().toISOString(), rating: -1 }] });
    expect(profileOf(drained, rules)!.energy).toBe('drain');
    const charged = base({ log: [{ id: '1', type: 'coffee', date: new Date().toISOString(), rating: 1 }] });
    expect(profileOf(charged, rules)!.energy).toBe('charge');
  });
  it('"Nihče se ne javlja" da manj točk vzajemnosti kot "enako"', () => {
    expect(scoreOf(A({ initiative: 'none' }))).toBeLessThan(scoreOf(A({ initiative: 'both' })));
  });
});

describe('prekinitev odnosa', () => {
  it('oseba gre med "Ne vzdržujem" in obdrži doslej dane odgovore', async () => {
    const { dropPerson } = await import('../src/screens/Questionnaire');
    const s = demoState(emptyState());
    const p = Object.values(s.people).find((x) => x.status === 'active')!;
    const partial = A({ relation: 'friend', closeness: 2, direction: 'reduce' });
    const out = dropPerson(s.people, p.id, partial)[p.id];
    expect(out.status).toBe('archived');
    expect(out.answers?.closeness).toBe(2);
    const stranger = dropPerson(s.people, p.id)[p.id];
    expect(stranger.status).toBe('archived');
    expect(stranger.answers).toEqual(p.answers);
  });
});
