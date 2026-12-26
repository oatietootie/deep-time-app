// Stores the whole app on the phone so it works offline.
// After changing any file, raise VERSION so phones fetch the new copy.
const VERSION = 'deep-time-8';
// Pictures live in their own store, so a new version doesn't download them all again.
const PICTURES = 'paleo-art';
const FILES = ['./', 'index.html', 'style.css', 'data.js', 'art.js', 'paleo.js', 'fx.js', 'games.js', 'chess.js', 'puzzles.js', 'more.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('deep-time-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (new URL(e.request.url).pathname.includes('/paleo/')) {
    e.respondWith(caches.open(PICTURES).then(async c => {
      const kept = await c.match(e.request, { ignoreSearch: true }); if (kept) return kept;
      const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r;
    }));
    return;
  }
  e.respondWith(caches.open(VERSION).then(async c => {
    const page = e.request.mode === 'navigate';
    return (await c.match(page ? 'index.html' : e.request, { ignoreSearch: true })) || fetch(e.request);
  }));
});