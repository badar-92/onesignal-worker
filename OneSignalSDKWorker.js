// sw.js – Self-hosted push worker
const CACHE_NAME = 'mes-v2';

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll([
        '/mes-society/',
        '/mes-society/public/offline.html',
        '/mes-society/assets/css/custom.css',
        '/mes-society/assets/js/custom.js'
      ]);
    })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      return response || fetch(event.request).catch(() => {
        if (event.request.mode === 'navigate') {
          return caches.match('/mes-society/public/offline.html');
        }
      });
    })
  );
});

self.addEventListener('push', event => {
  const data = event.data?.json() || { title: 'MES UOL', body: 'New update' };
  const options = {
    body: data.body,
    icon: '/mes-society/assets/images/android-chrome-192x192.png',
    badge: '/mes-society/assets/images/favicon-32x32.png',
    data: { url: data.url || '/mes-society/public/' },
    vibrate: [200, 100, 200],
    sound: '/mes-society/assets/audio/notification.mp3',
    requireInteraction: false
  };
  event.waitUntil(self.registration.showNotification(data.title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = event.notification.data.url;
  event.waitUntil(clients.openWindow(url));
});
