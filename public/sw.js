// Keeps the game's files on the device once they have been loaded, so an installed
// game starts fast and plays offline. The page itself is checked online first.
const CACHE = 'pokemon-legend-v2';
const SHELL = ['/', '/manifest.webmanifest', '/icons/icon-192.png', '/sprites/manifest.json'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  // The save file and the "game is open" signal always go to the launcher.
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/__game')
    || /^\/(src|@|node_modules)/.test(url.pathname)) return;

  if (request.mode === 'navigate' || url.pathname.endsWith('.json')) {
    // newest when online, the kept copy when not
    event.respondWith(fetch(request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(request, copy));
        return response;
      })
      .catch(() => caches.match(request).then((hit) => hit ?? caches.match('/'))));
    return;
  }
  // Pictures and built files never change under the same name: keep the first copy.
  event.respondWith(caches.match(request).then((hit) => hit ?? fetch(request).then((response) => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE).then((cache) => cache.put(request, copy));
    }
    return response;
  })));
});
