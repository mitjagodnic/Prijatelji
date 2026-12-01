import type { AppState } from './types';
import { ACTIONS } from './logic/rules';
import type { PlanDay } from './logic/schedule';
import { OSEB, plural } from './logic/util';
import { kvSet } from './storage';

export interface Support {
  notifications: boolean;
  serviceWorker: boolean;
  periodicSync: boolean;
  standalone: boolean;
  ios: boolean;
  permission: NotificationPermission | 'unsupported';
}

export function support(): Support {
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) || (ua.includes('Mac') && 'ontouchend' in document);
  const standalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true;
  const notifications = 'Notification' in window;
  return {
    notifications,
    serviceWorker: 'serviceWorker' in navigator,
    periodicSync: 'serviceWorker' in navigator && 'periodicSync' in ServiceWorkerRegistration.prototype,
    standalone,
    ios,
    permission: notifications ? Notification.permission : 'unsupported',
  };
}

export async function registerSW(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) return null;
  try {
    return await navigator.serviceWorker.register('./sw.js', { scope: './' });
  } catch {
    return null;
  }
}

async function readyReg(): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) return null;
  try {
    const reg = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise<null>((r) => setTimeout(() => r(null), 3000)),
    ]);
    return reg;
  } catch {
    return null;
  }
}

export async function enableNotifications(): Promise<{ ok: boolean; periodic: boolean; message: string }> {
  if (!('Notification' in window)) {
    return {
      ok: false,
      periodic: false,
      message: support().ios
        ? 'Na iPhonu dodaj aplikacijo Friends na začetni zaslon (Deli → Dodaj na začetni zaslon) in jo odpri od tam.'
        : 'Ta brskalnik ne podpira obvestil.',
    };
  }
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') return { ok: false, periodic: false, message: 'Obvestila niso dovoljena v nastavitvah brskalnika.' };
  let periodic = false;
  const reg = await readyReg();
  try {
    const ps = (reg as unknown as { periodicSync?: { register: (t: string, o: object) => Promise<void> } })?.periodicSync;
    if (ps) {
      await ps.register('krog-daily', { minInterval: 4 * 60 * 60 * 1000 });
      periodic = true;
    }
  } catch {
    periodic = false;
  }
  return {
    ok: true,
    periodic,
    message: periodic
      ? 'Obvestila so vklopljena. Aplikacija te bo opomnila tudi, ko ni odprta.'
      : 'Obvestila so vklopljena, ko je aplikacija odprta. Za zanesljive opomnike dodaj opomnike v koledar.',
  };
}

export async function showNotification(title: string, body: string): Promise<boolean> {
  if (!('Notification' in window) || Notification.permission !== 'granted') return false;
  const reg = await readyReg();
  const opts: NotificationOptions = { body, icon: './icon-192.png', badge: './icon-192.png', tag: 'krog-daily' };
  try {
    if (reg) await reg.showNotification(title, opts);
    else new Notification(title, opts);
    return true;
  } catch {
    return false;
  }
}

export function summaryFor(day: PlanDay): { title: string; body: string } | null {
  const contacts = day.items.filter((i) => i.action !== 'birthday');
  const bdays = day.items.filter((i) => i.action === 'birthday');
  if (!contacts.length && !bdays.length) return null;
  const parts: string[] = [];
  if (bdays.length) parts.push(`Rojstni dan: ${bdays.map((b) => b.name).join(', ')}.`);
  for (const c of contacts.slice(0, 3)) {
    if (c.action === 'birthday') continue;
    parts.push(`${ACTIONS[c.action].label}: ${c.name}`);
  }
  if (contacts.length > 3) parts.push(`in še ${contacts.length - 3}`);
  const title = contacts.length
    ? `Danes na vrsti: ${plural(contacts.length, OSEB)}`
    : 'Danes je rojstni dan';
  return { title, body: parts.join(' · ') };
}

/** Shrani urnik, ki ga service worker uporabi za obvestila v ozadju */
export async function writeSchedule(state: AppState, plan: PlanDay[]): Promise<void> {
  const days = plan.map((d) => ({ key: d.key, ...(summaryFor(d) ?? { title: '', body: '' }) }));
  await kvSet('notify-schedule', {
    hour: state.settings.notifyHour,
    enabled: state.settings.notificationsOn,
    days,
  });
}
