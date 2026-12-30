// Fresh copy when online, saved copy when not. Data files are saved as they're used.
const C = 'run-hq-v1', FILES = ['./', 'index.html', 'commander.html', 'racer.html', 'private.html', 'strength.html', 'heart.html', 'brain.html', 'theme.css', 'nav.js', 'static-api.js', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('run-hq-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, copy)).catch(() => {})); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
