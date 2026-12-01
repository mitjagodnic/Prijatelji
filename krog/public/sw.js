/* Friends service worker: delovanje brez povezave + dnevna obvestila v ozadju. */
const CACHE = 'krog-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(SHELL))
      .catch(() => undefined)
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  const fonts = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!sameOrigin && !fonts) return;

  if (req.mode === 'navigate') {
    // Najprej omrežje, ob izpadu shranjena aplikacija
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./'))),
    );
    return;
  }

  // Ostalo: iz predpomnilnika, v ozadju osveži
  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req)
        .then((res) => {
          if (res && (res.ok || res.type === 'opaque')) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => hit);
      return hit || net;
    }),
  );
});

// ---------- obvestila ----------

function idbGet(key) {
  return new Promise((resolve) => {
    const open = indexedDB.open('krog', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('kv');
    open.onerror = () => resolve(undefined);
    open.onsuccess = () => {
      try {
        const r = open.result.transaction('kv', 'readonly').objectStore('kv').get(key);
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => resolve(undefined);
      } catch (err) {
        resolve(undefined);
      }
    };
  });
}

function idbSet(key, value) {
  return new Promise((resolve) => {
    const open = indexedDB.open('krog', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('kv');
    open.onerror = () => resolve();
    open.onsuccess = () => {
      try {
        const tx = open.result.transaction('kv', 'readwrite');
        tx.objectStore('kv').put(value, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch (err) {
        resolve();
      }
    };
  });
}

function todayKey() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

async function dailyCheck() {
  const sched = await idbGet('notify-schedule');
  if (!sched || !sched.enabled) return;
  const key = todayKey();
  if (new Date().getHours() < (sched.hour ?? 9)) return;
  const last = await idbGet('notify-last');
  if (last === key) return;
  const day = (sched.days || []).find((d) => d.key === key);
  if (!day || !day.title) return;
  await self.registration.showNotification(day.title, {
    body: day.body,
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: 'krog-daily',
    data: { url: './' },
  });
  await idbSet('notify-last', key);
}

self.addEventListener('periodicsync', (e) => {
  if (e.tag === 'krog-daily') e.waitUntil(dailyCheck());
});

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'krog-check') e.waitUntil(dailyCheck());
});

// Pripravljeno za strežniška push obvestila (npr. iPhone), če jih kdaj dodaš
self.addEventListener('push', (e) => {
  let data = {};
  try {
    data = e.data ? e.data.json() : {};
  } catch (err) {
    data = { title: 'Friends', body: e.data ? e.data.text() : '' };
  }
  e.waitUntil(
    self.registration.showNotification(data.title || 'Friends', {
      body: data.body || 'Poglej, kdo je danes na vrsti.',
      icon: './icon-192.png',
      tag: 'krog-push',
      data: { url: './' },
    }),
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) if ('focus' in c) return c.focus();
      return self.clients.openWindow((e.notification.data && e.notification.data.url) || './');
    }),
  );
});
