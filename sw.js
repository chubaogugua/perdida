const CACHE = 'perdida-v42';
const FILES = ['./', './index.html', './i18n-core.js', './manifest.webmanifest', './privacy.html', './support.html', './stories.json', './videos.json',
  './fonts/fraunces-latin-opsz-normal.woff2', './fonts/fraunces-latin-ext-opsz-normal.woff2', './fonts/manrope-latin-wght-normal.woff2', './fonts/manrope-latin-ext-wght-normal.woff2',
  './rest.webp', './fonts/great-vibes-latin-400-normal.woff2', './fonts/great-vibes-latin-ext-400-normal.woff2', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const fresh = /\.json$/.test(new URL(e.request.url).pathname);
  e.respondWith(fresh
    ? fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request))
    : caches.match(e.request).then(r => r || fetch(e.request).then(r2 => { const c = r2.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r2; })));
});
