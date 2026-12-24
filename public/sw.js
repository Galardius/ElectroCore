// Retire the previous MECHANIX offline shell without touching user data.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.clients.claim();
  await self.registration.unregister();
  const keys = await caches.keys();
  await Promise.all(keys.filter(key => key.startsWith('electrocore-app-')).map(key => caches.delete(key)));
})()));
