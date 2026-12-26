// Ekipa — offline-first service worker
const CACHE = 'ekipa-v2.3.0';
const FONTS = 'ekipa-fonts-v1';
const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.json',
  './assets/svg/brand.svg',
  './assets/svg/confetti.svg',
  './assets/svg/mascots.svg',
  './assets/svg/spots.svg',
  './assets/svg/sprite-icons.svg',
  './assets/svg/tajniacy-cards.svg',
  './assets/svg/tiles.svg',
  './css/animations.css',
  './css/fonts.css',
  './assets/fonts/bricolage-grotesque-latin-wght-normal.woff2',
  './assets/fonts/bricolage-grotesque-latin-ext-wght-normal.woff2',
  './assets/fonts/inter-latin-wght-normal.woff2',
  './assets/fonts/inter-latin-ext-wght-normal.woff2',
  './css/base.css',
  './css/components.css',
  './css/screens.css',
  './css/tokens.css',
  './data/czolko.js',
  './data/impostor-i18n.js',
  './data/impostor.js',
  './data/tabu.js',
  './data/tajniacy.js',
  './data/en/czolko.js',
  './data/en/impostor.js',
  './data/en/tabu.js',
  './data/en/tajniacy.js',
  './js/audio.js',
  './js/copy.js',
  './js/copy.en.js',
  './js/language.js',
  './js/data-loader.js',
  './js/games/czolko.js',
  './js/games/impostor.js',
  './js/games/tabu.js',
  './js/games/tajniacy.js',
  './js/haptics.js',
  './js/main.js',
  './js/router.js',
  './js/screens/home.js',
  './js/screens/pause.js',
  './js/screens/players.js',
  './js/screens/results.js',
  './js/screens/rules.js',
  './js/screens/settings.js',
  './js/screens/setup.js',
  './js/sensors.js',
  './js/state.js',
  './js/ui/components.js',
  './js/ui/confetti.js',
  './js/ui/timer.js',
  './js/wakelock.js',
  './assets/icons/icon.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-180.png',
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRECACHE_URLS.map(u => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== FONTS).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(caches.open(FONTS).then(async cache => {
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
      return res;
    }));
    return;
  }

  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    } catch (e) {
      if (req.mode === 'navigate') return (await cache.match('./index.html')) || Response.error();
      return Response.error();
    }
  })());
});
