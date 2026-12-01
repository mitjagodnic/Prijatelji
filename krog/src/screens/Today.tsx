import { Fragment, useMemo, useState } from 'react';
import { Check, Clock, MessageCircle, Phone, AtSign, ArrowRight, Sparkles } from 'lucide-react';
import { useStore, emptyState } from '../store';
import { useUI } from '../App';
import { ACTIONS } from '../logic/rules';
import { buildPlan, nextBirthday, rated, todayItems, needsReview, type Item } from '../logic/schedule';
import { contactLinks } from '../logic/templates';
import { OSEB, addDays, agoText, durText, everyText, longDate, plural, shortDate, startOfDay } from '../logic/util';
import { ActionIcon, Avatar, EnergyTag, TierBadge } from '../components/bits';
import { Rings } from '../components/Rings';
import { demoState } from '../demo';

export function Today() {
  const { state, now } = useStore();
  const ui = useUI();
  const people = Object.values(state.people);

  const { main, more, birthdays, doneToday } = useMemo(() => todayItems(state, now), [state, now]);
  const list = useMemo(() => rated(state), [state]);
  const plan = useMemo(() => buildPlan(state, 7, now, false), [state, now]);
  const [showMore, setShowMore] = useState(false);

  if (!people.length) return <Welcome />;

  const dueIds = new Set([...main, ...more].map((i) => i.person.id));
  const dots = list.map(({ person, prof }) => ({ id: person.id, tier: prof.tier, due: dueIds.has(person.id), name: person.name }));
  const counts = [1, 2, 3, 4, 5].map((t) => list.filter((x) => x.prof.tier === t).length);
  const pending = people.filter((p) => p.status === 'new').length;
  const toReReview = people.filter((p) => needsReview(p, now)).length;
  const todayBdays = birthdays.filter((b) => b.kind === 'birthday');
  const soonBdays = birthdays.filter((b) => b.kind === 'gift');
  const total = main.length + more.length;

  return (
    <>
      <header className="top">
        <div>
          <h1 className="title">Danes</h1>
          <p className="kicker">{cap(longDate(now))}</p>
        </div>
      </header>
      {state.demo && <DemoBar />}

      <div className="today-grid">
        <section className="rings-col" aria-label="Tvoji krogi">
          {list.length > 0 ? (
            <>
              <Rings dots={dots} onPick={ui.openPerson} />
              <div className="legend">
                {counts.map((n, i) => (
                  <div key={i}>
                    <b>{n}</b>
                    <i style={{ background: `var(--t${i + 1})` }} />
                    krog {i + 1}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="card soft empty">
              <h3>Krogi so še prazni</h3>
              <p>Ko oceniš prve ljudi, se bodo pojavili tukaj.</p>
            </div>
          )}
        </section>

        <section aria-label="Predlogi za danes">
          <div className="statline" style={{ marginTop: 8 }}>
            <div className="stat">
              <b>{total}</b>
              <span>na vrsti</span>
            </div>
            <div className="stat">
              <b>{doneToday}</b>
              <span>opravljeno danes</span>
            </div>
            <div className="stat">
              <b>{list.length}</b>
              <span>v krogih</span>
            </div>
          </div>

          {pending > 0 && (
            <button className="btn btn-dark btn-block" style={{ marginTop: 12, justifyContent: 'space-between' }} onClick={() => ui.go('review')}>
              <span>V pregledu čaka {plural(pending, OSEB)}</span>
              <ArrowRight size={18} />
            </button>
          )}

          {todayBdays.length > 0 && (
            <>
              <h2 className="h2">Rojstni dan</h2>
              {todayBdays.map((it) => (
                <ItemCard key={it.key} it={it} />
              ))}
            </>
          )}

          <h2 className="h2">
            Na vrsti
            {total > 0 && <small>razvrščeno po pomembnosti</small>}
          </h2>
          {main.length === 0 && (
            <div className="card soft empty">
              <h3>{list.length ? 'Za danes je vse urejeno' : 'Še nič na vrsti'}</h3>
              <p>{list.length ? 'Nihče ne čaka. Lep dan.' : 'Oceni nekaj ljudi v zavihku Pregled.'}</p>
            </div>
          )}
          {main.map((it) => (
            <ItemCard key={it.key} it={it} />
          ))}
          {more.length > 0 && (
            <div style={{ marginTop: 12 }}>
              {showMore ? (
                more.map((it) => <ItemCard key={it.key} it={it} />)
              ) : (
                <button className="btn btn-soft btn-block" onClick={() => setShowMore(true)}>
                  Pokaži še {plural(more.length, OSEB)}
                </button>
              )}
              {!showMore && (
                <p className="small muted" style={{ marginTop: 8 }}>
                  Dnevno omejeno na {plural(state.settings.dailyLimit, OSEB)}, da ostane izvedljivo. Spremeniš v zavihku Več.
                </p>
              )}
            </div>
          )}

          {soonBdays.length > 0 && (
            <>
              <h2 className="h2">Kmalu rojstni dan</h2>
              {soonBdays.map((it) => (
                <button key={it.key} className="prow" onClick={() => ui.openPerson(it.person.id)}>
                  <Avatar person={it.person} tier={it.prof.tier} />
                  <div>
                    <div className="nm">{it.person.name}</div>
                    <div className="meta">
                      <span>
                        {it.birthdayIn === 1 ? 'jutri' : `čez ${durText(it.birthdayIn ?? 0)}`}
                        {it.age ? `, ${it.age} let` : ''}
                      </span>
                      <span>Pripravi darilo</span>
                    </div>
                  </div>
                  <ActionIcon type="gift" />
                </button>
              ))}
            </>
          )}

          {plan.some((d) => d.items.length) && (
            <>
              <h2 className="h2">Naslednji dnevi</h2>
              {plan
                .filter((d) => d.items.length)
                .map((d) => (
                  <div className="plan-day" key={d.key}>
                    <div className="d">{shortDate(d.date)}</div>
                    <div className="names">
                      {d.items.map((i, k) => (
                        <Fragment key={i.personId + k}>
                          <span>{i.action === 'birthday' ? `${i.name} (rojstni dan)` : i.name}</span>
                          {k < d.items.length - 1 ? ', ' : ''}
                        </Fragment>
                      ))}
                    </div>
                  </div>
                ))}
            </>
          )}

          {toReReview > 0 && (
            <div className="info" style={{ marginTop: 20 }}>
              <Sparkles size={18} />
              <div>
                Odnosi se spreminjajo. Ocen, starejših od pol leta: {toReReview}.{' '}
                <button className="btn btn-sm btn-soft" style={{ marginTop: 8 }} onClick={() => ui.go('review')}>
                  Ponovno oceni
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  );
}

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

function ItemCard({ it }: { it: Item }) {
  const { update, toast, now } = useStore();
  const ui = useUI();
  const [snoozing, setSnoozing] = useState(false);
  const p = it.person;
  const links = contactLinks(p);
  const isBday = it.kind === 'birthday';
  const bd = nextBirthday(p.birthday, now);

  const snooze = (days: number) => {
    const prev = p.snoozedUntil;
    const until = startOfDay(addDays(now, days)).toISOString();
    update((s) => ({ ...s, people: { ...s.people, [p.id]: { ...s.people[p.id], snoozedUntil: until } } }));
    setSnoozing(false);
    toast(`Preloženo za ${durText(days)}`, () =>
      update((s) => ({ ...s, people: { ...s.people, [p.id]: { ...s.people[p.id], snoozedUntil: prev } } })),
    );
  };

  const why = isBday
    ? bd?.age
      ? `Danes ima ${bd.age} let.`
      : 'Danes praznuje.'
    : `Zadnji stik ${agoText(it.status.daysSince)}. Ritem: ${everyText(it.prof.cadence)}.`;

  return (
    <article className={`card item ${isBday ? 'birthday' : ''}`}>
      <div className="item-head">
        <Avatar person={p} tier={it.prof.tier} />
        <div className="grow">
          <button className="item-name" onClick={() => ui.openPerson(p.id)}>
            {p.name}
          </button>
          <div className="row wrap" style={{ gap: 8, marginTop: 4 }}>
            <TierBadge tier={it.prof.tier} />
            <EnergyTag energy={it.prof.energy} />
          </div>
          <div className="item-action">
            <ActionIcon type={isBday ? 'birthday' : it.action} />
            {isBday ? 'Čestitaj za rojstni dan' : it.action === 'dinner' && it.prof.partner ? 'Organiziraj zmenek' : ACTIONS[it.action].verb}
          </div>
          <p className="item-why">{why}</p>
        </div>
      </div>
      {snoozing ? (
        <div className="item-btns">
          <button className="btn btn-soft" onClick={() => snooze(1)}>Jutri</button>
          <button className="btn btn-soft" onClick={() => snooze(3)}>Čez 3 dni</button>
          <button className="btn btn-soft" onClick={() => snooze(7)}>Čez teden</button>
          <button className="btn btn-ghost" onClick={() => setSnoozing(false)}>Prekliči</button>
        </div>
      ) : (
        <div className="item-btns">
          <button className="btn btn-primary" onClick={() => ui.openLog(p.id, isBday ? 'birthday' : it.action)}>
            <Check size={18} /> Opravljeno
          </button>
          {!isBday && (
            <button className="icon-btn" aria-label="Preloži" onClick={() => setSnoozing(true)}>
              <Clock size={18} />
            </button>
          )}
          {links.tel && (
            <a className="icon-btn" href={links.tel} aria-label={`Pokliči ${p.name}`}>
              <Phone size={18} />
            </a>
          )}
          <button className="icon-btn" aria-label="Napiši sporočilo" onClick={() => ui.openCompose(p.id, isBday ? 'birthday' : it.action)}>
            <MessageCircle size={18} />
          </button>
          {links.instagram && (
            <a className="icon-btn" href={links.instagram} target="_blank" rel="noreferrer" aria-label="Instagram profil">
              <AtSign size={18} />
            </a>
          )}
        </div>
      )}
    </article>
  );
}

function DemoBar() {
  const { update, toast } = useStore();
  return (
    <div className="demo-bar">
      <span>To so primeri. Tvoji podatki še niso uvoženi.</span>
      <button
        onClick={() => {
          update((s) => ({ ...emptyState(), settings: s.settings }));
          toast('Primeri so odstranjeni');
        }}
      >
        Počisti
      </button>
    </div>
  );
}

function Welcome() {
  const { update } = useStore();
  const ui = useUI();
  const sample = [
    { id: 'a', tier: 1 as const, due: true, name: '' },
    { id: 'b', tier: 1 as const, due: false, name: '' },
    { id: 'c', tier: 2 as const, due: false, name: '' },
    { id: 'd', tier: 2 as const, due: true, name: '' },
    { id: 'e', tier: 2 as const, due: false, name: '' },
    ...Array.from({ length: 9 }, (_, i) => ({ id: 'f' + i, tier: 3 as const, due: i === 4, name: '' })),
    ...Array.from({ length: 18 }, (_, i) => ({ id: 'g' + i, tier: 4 as const, due: false, name: '' })),
    ...Array.from({ length: 30 }, (_, i) => ({ id: 'h' + i, tier: 5 as const, due: false, name: '' })),
  ];
  return (
    <>
      <header className="top">
        <div>
          <h1 className="title">Friends</h1>
          <p className="kicker">Ljudje v tvojem življenju, po pomembnosti.</p>
        </div>
      </header>
      <section className="hero">
        <Rings dots={sample} label="Primer krogov" />
        <div className="stack">
          <p>
            Uvozi kontakte iz telefona in ljudi z Instagrama. Za vsako osebo odgovoriš na nekaj hitrih vprašanj, aplikacija jo
            uvrsti v enega od petih krogov in ti pove, kdaj ji pošlji sporočilo, jo pokliči ali povabi na kavo, kosilo,
            k sebi ali na dopust.
          </p>
          <p className="small muted">Vse ostane na tej napravi. Ničesar ne pošiljamo na strežnik.</p>
          <div className="hero-btns">
            <button className="btn btn-primary" onClick={() => ui.go('more')}>
              Uvozi kontakte
            </button>
            <button
              className="btn btn-soft"
              onClick={() => {
                update((s) => demoState(s));
                window.scrollTo({ top: 0 });
              }}
            >
              Poglej s primeri
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
