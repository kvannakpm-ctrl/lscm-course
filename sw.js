// keeps a copy of the course on the device; a new build gets a new name, and the old copy is removed
const C = 'lscm-3254007053', FILES = ['./', 'manifest.webmanifest', 'fonts/manrope.woff2', 'fonts/khmer.woff2', 'icons/icon-192.png'];
addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('lscm-') && x !== C).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {   // open at once from the saved copy; fetch the newest page for the next visit
    const net = fetch(e.request).then(async r => { if (r.ok) await (await caches.open(C)).put('./', r.clone()); return r; });
    e.waitUntil(net.catch(() => {}));
    e.respondWith(caches.match('./').then(r => r || net));
  } else e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
