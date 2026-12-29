// keeps the book on the phone, so it opens without internet. Raise the number with every change.
const V = 'deutsch-2', SOUND = 'deutsch-sound';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'data.json', 'times.json', 'manifest.webmanifest', 'icons/app-192.png', 'icons/app-512.png', 'icons/app-mask.png',
  'fonts/fira-sans-latin-400-normal.woff2', 'fonts/fira-sans-latin-500-normal.woff2', 'fonts/fira-sans-latin-700-normal.woff2',
  'fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2', 'fonts/ibm-plex-sans-arabic-arabic-500-normal.woff2', 'fonts/ibm-plex-sans-arabic-arabic-700-normal.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('deutsch-') && n !== V && n !== SOUND).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = e.request.url;
  if (e.request.method !== 'GET' || !u.startsWith(self.registration.scope)) return;
  if (u.endsWith('.ogg')) {                                  // a sound is kept the first time it is heard
    e.respondWith(caches.open(SOUND).then(c => c.match(u).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(u, r.clone()); return r; }))));
    return;
  }
  e.respondWith(caches.open(V).then(c => c.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request))));
});
