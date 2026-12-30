importScripts('./release.js');
const CACHE = `kidjournal-${KJ_RELEASE.build}`;
const ASSETS = [
  './',
  'index.html',
  'style.css',
  'release.js',
  'app.js',
  'feeding.js',
  'feeding-stats.js',
  'manifest.json',
  'config/skins.js',
  'skins/chamomile.js',
  'skins/chamomile-art.js',
  'config/types.js',
  'config/categories.js',
  'v3-migrate.js',
  'https://unpkg.com/dexie@4.0.8/dist/dexie.min.js',
];

self.addEventListener('install', (e) => {
  const assets = ASSETS.map(path => new Request(path, { cache: 'reload' }));
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(assets)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('kidjournal-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match('index.html')))
  );
});
