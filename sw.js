// Offline: ambil dari jaringan dulu supaya selalu versi terbaru, kalau gagal pakai simpanan.
const CACHE = 'nibble-v7';
const FILES = ['./', 'jatah.js', 'game.js', 'gabung.js', 'data.js', 'akun.js', 'ui.js', 'favicon.png', 'icon.png', 'icon-512.png', 'manifest.webmanifest',
  ...['bowl', 'ham-bad', 'ham-full', 'ham-low', 'ham-mid', 'ham-shut', 'ham-warn', 'hoodie-bad', 'hoodie-full', 'hoodie-low', 'hoodie-mid', 'hoodie-warn', 'jar-0', 'jar-1', 'jar-2', 'jar-3', 'jar-4', 'jersey-bad', 'jersey-full', 'jersey-low', 'jersey-mid', 'jersey-warn', 'lamp', 'plant', 'poster', 'room', 'rug-biru', 'rug-hijau', 'rug-ungu', 'shadow', 'sprite-bag', 'sprite-seed', 'wear-headphone', 'wear-hitam', 'wear-kacamata', 'wear-mahkota', 'wear-pesta', 'wear-pita', 'wear-toga', 'wear-topi', 'wheel', 'word'].map(n => `img/${n}.webp`)];
const FONTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const mine = url.origin === location.origin && !url.pathname.endsWith('.apk');
  if (e.request.method !== 'GET' || url.searchParams.has('code') || !(mine || FONTS.includes(url.hostname))) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok || res.type === 'opaque') { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || Response.error())));
});
