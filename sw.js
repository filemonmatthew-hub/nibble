// Offline: ambil dari jaringan dulu supaya selalu versi terbaru, kalau gagal pakai simpanan.
const CACHE = 'nibble-v2';
const FILES = ['./', 'jatah.js', 'game.js', 'data.js', 'icon.svg', 'icon.png', 'manifest.webmanifest'];
const FONTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const mine = url.origin === location.origin && !url.pathname.endsWith('.apk');
  if (e.request.method !== 'GET' || !(mine || FONTS.includes(url.hostname))) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok || res.type === 'opaque') { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || Response.error())));
});
