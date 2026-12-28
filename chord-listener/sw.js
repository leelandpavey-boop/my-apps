// Fresh copy when online, saved copy when not.
const C = 'chord-listener-v1', FILES = ['./', 'index.html', 'app.js', 'chords.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('chord-listener-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, copy)).catch(() => {})); return r; })
    .catch(() => caches.match(e.request).then(r => r || Response.error())));
});
