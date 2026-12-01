// Ulgowo – Service Worker
// 1) pozwala zainstalować stronę jak aplikację i działać przy słabym internecie,
// 2) jest przygotowany pod powiadomienia push (Firebase Cloud Messaging).
const CACHE = 'ulgowo-v5';
const ASSETS = ['./', './index.html', './manifest.json', './icon.svg', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Najpierw internet (zawsze najnowsza wersja), a gdy go brak – kopia z pamięci.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});

// ---- Powiadomienia push (na przyszłość) ----
self.addEventListener('push', e => {
  let d = { title: 'Ulgowo', body: 'Masz nowe powiadomienie', url: './' };
  try { d = Object.assign(d, e.data.json()); } catch (err) {}
  e.waitUntil(self.registration.showNotification(d.title, { body: d.body, icon: 'icon-192.png', badge: 'icon-192.png', data: d.url, vibrate: [200, 100, 200], tag: d.url, renotify: true, requireInteraction: /chce skorzystać/i.test(d.title) }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(list => {
    for (const c of list) if ('focus' in c) { c.navigate && c.navigate(e.notification.data || './'); return c.focus(); }
    return clients.openWindow(e.notification.data || './');
  }));
});
