import { useState } from 'react';
import { AtSign, Bell, CalendarPlus, Download, FileUp, Info, ShieldCheck, Smartphone, Trash2, Upload } from 'lucide-react';
import { useStore, emptyState, parseBackup } from '../store';
import { useUI, EMBED } from '../App';
import { parseVCards, type RawContact } from '../import/vcard';
import { IgImportError, parseInstagramFiles, type IgAccount } from '../import/instagram';
import { filterIg, mergeContacts, mergeInstagram, type IgMode } from '../import/merge';
import { buildPlan } from '../logic/schedule';
import { buildIcs } from '../logic/ics';
import { OSEB, dayKey, plural } from '../logic/util';
import { enableNotifications, showNotification, summaryFor, support } from '../notify';
import { requestPersistence } from '../storage';
import { demoState } from '../demo';
import { Modal } from '../components/bits';

function download(name: string, text: string, type: string) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

interface ContactsApi {
  select: (props: string[], opts: { multiple: boolean }) => Promise<{ name?: string[]; tel?: string[]; email?: string[] }[]>;
}

export function More() {
  const { state, update, toast, now } = useStore();
  const ui = useUI();
  const [igData, setIgData] = useState<IgAccount[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const sup = support();
  const contactsApi = (navigator as unknown as { contacts?: ContactsApi }).contacts;
  const hasPicker = !!contactsApi && 'ContactsManager' in window;

  const afterImport = (added: number, merged: number, label: string) => {
    requestPersistence();
    toast(`${label}: +${plural(added, OSEB)}${merged ? `, dopolnjenih obstoječih: ${merged}` : ''}`);
    if (added) ui.go('review');
  };

  const importContacts = (raws: RawContact[]) => {
    if (!raws.length) {
      toast('V datoteki ni kontaktov');
      return;
    }
    const base = state.demo ? { ...emptyState(), settings: state.settings } : state;
    const r = mergeContacts(base, raws);
    update(() => ({ ...base, people: r.people, demo: undefined }));
    afterImport(r.added, r.merged, 'Imenik');
  };

  const pick = async () => {
    try {
      const list = await contactsApi!.select(['name', 'tel', 'email'], { multiple: true });
      importContacts(
        list
          .map((c) => ({ name: c.name?.[0] ?? c.tel?.[0] ?? '', phones: c.tel ?? [], emails: c.email ?? [] }))
          .filter((c) => c.name),
      );
    } catch {
      toast('Izbira kontaktov je bila preklicana');
    }
  };

  const onVcf = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try {
      const texts = await Promise.all([...files].map((f) => f.text()));
      importContacts(texts.flatMap(parseVCards));
    } catch {
      toast('Datoteke ni bilo mogoče prebrati');
    } finally {
      setBusy(false);
    }
  };

  const onIg = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try {
      const accs = await parseInstagramFiles([...files]);
      if (!accs.length) toast('V izvozu ni sledilcev');
      else setIgData(accs);
    } catch (e) {
      toast(e instanceof IgImportError ? e.message : 'ZIP datoteke ni bilo mogoče prebrati');
    } finally {
      setBusy(false);
    }
  };

  const importIg = (mode: IgMode) => {
    if (!igData) return;
    const chosen = filterIg(igData, mode);
    const base = state.demo ? { ...emptyState(), settings: state.settings } : state;
    const r = mergeInstagram(base, chosen);
    update(() => ({ ...base, people: r.people, demo: undefined }));
    setIgData(null);
    afterImport(r.added, r.merged, 'Instagram');
  };

  const exportIcs = () => {
    const plan = buildPlan(state, 30, now);
    const ics = buildIcs(state, plan, {
      plan: true,
      birthdays: true,
      daily: state.settings.dailyCalendarReminder,
      appUrl: location.href.split('#')[0],
    });
    download(`friends-opomniki-${dayKey(now)}.ics`, ics, 'text/calendar;charset=utf-8');
    toast('Datoteka za koledar je pripravljena');
  };

  const setSetting = <K extends keyof typeof state.settings>(k: K, v: (typeof state.settings)[K]) =>
    update((s) => ({ ...s, settings: { ...s.settings, [k]: v } }));

  const igCounts = igData
    ? {
        mutual: filterIg(igData, 'mutual').length,
        following: filterIg(igData, 'following').length,
        all: igData.length,
        close: igData.filter((a) => a.closeFriend).length,
      }
    : null;

  return (
    <>
      <header className="top">
        <div>
          <h1 className="title">Več</h1>
          <p className="kicker">Uvoz, obvestila, koledar in podatki.</p>
        </div>
      </header>

      {EMBED && (
        <div className="info" style={{ marginBottom: 8 }}>
          <Info size={18} />
          <div>
            To je predogled znotraj Claude. Uvoz in vprašalnik delujeta, podatki pa ostanejo le v tem brskalniku. Obvestila in
            izvoz v koledar delujejo, ko aplikacijo namestiš na svoj naslov (glej README).
          </div>
        </div>
      )}

      <section className="section" style={{ marginTop: 4 }}>
        <h3>Uvoz kontaktov iz telefona</h3>
        <div className="stack">
          {hasPicker && (
            <button className="btn btn-primary btn-block" onClick={pick}>
              <Smartphone size={18} /> Izberi iz imenika
            </button>
          )}
          <label className={`btn ${hasPicker ? 'btn-soft' : 'btn-primary'} btn-block file-btn`}>
            <FileUp size={18} /> {busy ? 'Berem …' : 'Naloži datoteko .vcf'}
            <input type="file" accept=".vcf,text/vcard,text/x-vcard" multiple onChange={(e) => onVcf(e.target.files)} />
          </label>
          <details className="more">
            <summary>Kako izvozim kontakte v .vcf?</summary>
            <ul className="steps">
              <li>
                <b>iPhone:</b> aplikacija Stiki → Seznami (levo zgoraj) → pridrži »Vsi stiki« → Izvozi → Shrani v Datoteke. Nato
                tukaj izberi to datoteko.
              </li>
              <li>
                <b>Android:</b> aplikacija Stiki → Popravi in upravljaj (ali Nastavitve) → Izvozi v datoteko.
                {hasPicker ? ' Ali pa preprosto uporabi gumb Izberi iz imenika.' : ''}
              </li>
              <li>
                <b>Google Stiki:</b> contacts.google.com → Izvozi → vCard.
              </li>
            </ul>
          </details>
        </div>
      </section>

      <section className="section">
        <h3>Ljudje z Instagrama</h3>
        <label className="btn btn-soft btn-block file-btn">
          <AtSign size={18} /> {busy ? 'Berem …' : 'Naloži Instagram ZIP ali JSON'}
          <input type="file" accept=".zip,.json,application/zip,application/json" multiple onChange={(e) => onIg(e.target.files)} />
        </label>
        <details className="more" style={{ marginTop: 6 }}>
          <summary>Kako dobim seznam sledilcev?</summary>
          <p className="small" style={{ marginTop: 6 }}>
            Instagram ne dovoli, da bi aplikacije brale tvoje sledilce, zato jih izvoziš sam. Traja nekaj minut.
          </p>
          <ol className="steps">
            <li>Instagram → profil → meni ☰ → Accounts Center (Center računov)</li>
            <li>Your information and permissions → Download your information</li>
            <li>Download or transfer information → izberi svoj profil → Some of your information</li>
            <li>Označi samo »Followers and following«</li>
            <li>Download to device → Format: <b>JSON</b>, obdobje: All time → Create files</li>
            <li>Ko prejmeš e-pošto, prenesi ZIP in ga naloži tukaj</li>
          </ol>
        </details>
      </section>

      <section className="section">
        <h3>Obvestila</h3>
        <div className="stack">
          <div className="fields">
            <label className="field">
              Ura opomnika
              <select className="input" value={state.settings.notifyHour} onChange={(e) => setSetting('notifyHour', Number(e.target.value))}>
                {Array.from({ length: 16 }, (_, i) => i + 6).map((h) => (
                  <option key={h} value={h}>
                    {h}:00
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Predlogov na dan
              <select className="input" value={state.settings.dailyLimit} onChange={(e) => setSetting('dailyLimit', Number(e.target.value))}>
                {[2, 3, 4, 5, 7, 10, 15].map((n) => (
                  <option key={n} value={n}>
                    {plural(n, OSEB)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {state.settings.notificationsOn && sup.permission === 'granted' ? (
            <div className="row wrap">
              <span className="small grow">
                <Bell size={14} style={{ verticalAlign: -2 }} /> Obvestila so vklopljena.
              </span>
              <button
                className="btn btn-sm btn-soft"
                onClick={async () => {
                  const s = summaryFor(buildPlan(state, 0, now)[0]) ?? { title: 'Friends', body: 'Danes ni nikogar na vrsti.' };
                  const ok = await showNotification(s.title, s.body);
                  if (!ok) toast('Obvestila ni bilo mogoče prikazati');
                }}
              >
                Preizkusi
              </button>
              <button className="btn btn-sm btn-ghost" onClick={() => setSetting('notificationsOn', false)}>
                Izklopi
              </button>
            </div>
          ) : (
            <button
              className="btn btn-dark btn-block"
              onClick={async () => {
                const r = await enableNotifications();
                if (r.ok) setSetting('notificationsOn', true);
                toast(r.message);
              }}
            >
              <Bell size={18} /> Vklopi obvestila
            </button>
          )}
          <div className="info">
            <Info size={18} />
            <div>
              {sup.ios
                ? 'Na iPhonu obvestila delujejo le, če Krog dodaš na začetni zaslon (Deli → Dodaj na začetni zaslon). Za opomnike ob točno določeni uri, tudi ko aplikacija ni odprta, dodaj opomnike v koledar spodaj.'
                : sup.periodicSync
                  ? 'Na Androidu aplikacija po namestitvi (meni ⋮ → Namesti aplikacijo) pošlje dnevno obvestilo tudi, ko ni odprta. Brskalnik sam izbere točen trenutek, zato je koledar najbolj natančen.'
                  : 'Ta brskalnik obvestila pokaže, ko je aplikacija odprta. Za zanesljive opomnike ob izbrani uri dodaj opomnike v koledar.'}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <h3>Opomniki v koledarju</h3>
        <p className="small muted" style={{ marginBottom: 10 }}>
          Najbolj zanesljiv način: načrt za 30 dni in rojstni dnevi postanejo dogodki z opomnikom ob {state.settings.notifyHour}:00. Koledar
          na telefonu te opomni, tudi ko je aplikacija zaprta. Izvozi znova enkrat na mesec.
        </p>
        <label className="row small" style={{ marginBottom: 10 }}>
          <input
            type="checkbox"
            checked={state.settings.dailyCalendarReminder}
            onChange={(e) => setSetting('dailyCalendarReminder', e.target.checked)}
            style={{ width: 20, height: 20 }}
          />
          Dodaj tudi dnevni opomnik »Kdo je danes na vrsti?«
        </label>
        <button className="btn btn-soft btn-block" onClick={exportIcs} disabled={EMBED}>
          <CalendarPlus size={18} /> Dodaj v koledar (.ics)
        </button>
      </section>

      <section className="section">
        <h3>Podatki</h3>
        <div className="info" style={{ marginBottom: 10 }}>
          <ShieldCheck size={18} />
          <div>
            Vse ocene in zapiski so shranjeni samo v tej napravi, v tem brskalniku. Nič ne gre na strežnik. Zato občasno naredi
            varnostno kopijo.
          </div>
        </div>
        <div className="stack">
          <button
            className="btn btn-soft btn-block"
            onClick={async () => {
              const json = JSON.stringify(state, null, 1);
              if (!EMBED) return download(`friends-kopija-${dayKey(now)}.json`, json, 'application/json');
              try {
                await navigator.clipboard.writeText(json);
                toast('Kopija je v odložišču. Prilepi jo v beležko.');
              } catch {
                toast('Kopiranje ni uspelo');
              }
            }}
          >
            <Download size={18} /> {EMBED ? 'Kopiraj varnostno kopijo' : 'Izvozi varnostno kopijo'}
          </button>
          <label className="btn btn-soft btn-block file-btn">
            <Upload size={18} /> Obnovi iz kopije
            <input
              type="file"
              accept=".json,application/json"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                try {
                  const s = parseBackup(await f.text());
                  update(() => s);
                  toast(`Obnovljeno: ${plural(Object.keys(s.people).length, OSEB)}`);
                } catch {
                  toast('To ni veljavna varnostna kopija aplikacije Friends');
                }
              }}
            />
          </label>
          {!Object.keys(state.people).length && (
            <button className="btn btn-ghost btn-block" onClick={() => update((s) => demoState(s))}>
              Naloži primere za ogled
            </button>
          )}
          {confirmWipe ? (
            <button
              className="btn btn-danger btn-block"
              onClick={() => {
                update(() => emptyState());
                setConfirmWipe(false);
                toast('Vsi podatki so izbrisani');
              }}
            >
              <Trash2 size={18} /> Res izbriši vse
            </button>
          ) : (
            <button className="btn btn-ghost btn-danger btn-block" onClick={() => setConfirmWipe(true)}>
              <Trash2 size={18} /> Izbriši vse podatke
            </button>
          )}
        </div>
      </section>

      {!sup.standalone && (
        <section className="section">
          <h3>Namesti kot aplikacijo</h3>
          <p className="small muted">
            {sup.ios
              ? 'V Safariju tapni Deli → Dodaj na začetni zaslon. Odpirala se bo kot prava aplikacija, brez naslovne vrstice.'
              : 'V meniju brskalnika izberi Namesti aplikacijo ali Dodaj na začetni zaslon.'}
          </p>
        </section>
      )}

      {igData && igCounts && (
        <Modal onClose={() => setIgData(null)} label="Uvoz z Instagrama">
          <h3>Koga uvozim?</h3>
          <p className="small muted">
            Najdenih računov: {igCounts.all}{igCounts.close ? `, od tega ${igCounts.close} na seznamu bližnjih prijateljev` : ''}. Bližnji
            prijatelji so vedno vključeni.
          </p>
          <button className="opt" onClick={() => importIg('mutual')}>
            <b>Samo vzajemni ({igCounts.mutual})</b>
            <small>Sledita drug drugemu. Priporočeno.</small>
          </button>
          <button className="opt" onClick={() => importIg('following')}>
            <b>Vsi, ki jim slediš ({igCounts.following})</b>
            <small>Vključno z znanimi osebami in podjetji</small>
          </button>
          <button className="opt" onClick={() => importIg('all')}>
            <b>Vsi ({igCounts.all})</b>
            <small>Tudi sledilci, ki jim ne slediš</small>
          </button>
          <button className="btn btn-ghost" onClick={() => setIgData(null)}>
            Prekliči
          </button>
        </Modal>
      )}
    </>
  );
}
