// Keeps the page opening when the phone is offline. Weather data is always tried live first.
const CACHE = 'areaskyplans-v13';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg', 'quiz.js', 'games.html', 'quiz.html'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const isApi = url.pathname.includes('/api/');
  e.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        if (res.status === 200) caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || (isApi ? new Response('{}', { status: 503 }) : (req.mode === 'navigate' && url.pathname.endsWith('/games.html') ? caches.match('games.html') : (req.mode === 'navigate' && url.pathname.endsWith('/quiz.html') ? caches.match('quiz.html') : caches.match('index.html'))))))
  );
});
