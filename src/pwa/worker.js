/* global VERSION, ASSETS */
const prefix = 'electrocore-app-';
const cacheName = prefix + VERSION;
const routes = new Set(['/', '/index.html', '/mobile', '/mobile/']);

self.addEventListener('message', event => {
  if (event.data === 'electrocore:version') {
    event.source?.postMessage({ type: 'electrocore:version', version: VERSION });
  }
});

// Keep the previous worker active until all of its windows close.
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(ASSETS.map(path => new Request(path, { cache: 'reload', redirect: 'error' })))
  ));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const navigation = request.mode === 'navigate' && routes.has(url.pathname);
  if (!navigation && !ASSETS.includes(url.pathname)) return;
  const key = navigation ? '/' : url.pathname;
  event.respondWith(caches.match(key, { cacheName }).then(response => response || fetch(request)));
});
