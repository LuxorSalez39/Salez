/* SALEZ service worker */
const VERSION = 'salez-v2';
const STATIC_CACHE = `${VERSION}-static`;
const RUNTIME_CACHE = `${VERSION}-runtime`;
const API_CACHE = `${VERSION}-api`;

const BASE = new URL(self.registration.scope).pathname.replace(/\/$/, '');
const withBase = (path) => `${BASE}${path}`;

const APP_SHELL = [
  withBase('/'),
  withBase('/index.html'),
  withBase('/offline.html'),
  withBase('/manifest.webmanifest'),
  withBase('/favicon.png'),
  withBase('/icons/icon-192.png'),
  withBase('/icons/icon-512.png'),
  withBase('/icons/icon-maskable-512.png'),
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => ![STATIC_CACHE, RUNTIME_CACHE, API_CACHE].includes(k)).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

function isApiRequest(url) {
  return url.hostname.includes('supabase.co') && url.pathname.includes('/rest/v1/');
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Navigation: network-first, fallback to cached page then offline.html
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          return cached || caches.match(withBase('/offline.html'));
        })
    );
    return;
  }

  // Supabase API: stale-while-revalidate (snapshot caching)
  if (isApiRequest(url)) {
    event.respondWith(
      caches.open(API_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const network = fetch(request)
          .then((response) => {
            if (response && response.ok) cache.put(request, response.clone());
            return response;
          })
          .catch(() => null);
        return cached || network || new Response(JSON.stringify([]), { headers: { 'Content-Type': 'application/json' }, status: 200 });
      })
    );
    return;
  }

  // Static assets: cache-first
  if (['style', 'script', 'image', 'font'].includes(request.destination) || url.origin === self.location.origin) {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        try {
          const response = await fetch(request);
          if (response && (response.ok || response.type === 'opaque')) {
            cache.put(request, response.clone());
          }
          return response;
        } catch {
          if (request.destination === 'image') return caches.match(withBase('/icons/icon-192.png'));
          return caches.match(withBase('/offline.html'));
        }
      })
    );
  }
});

// Push notification infrastructure (for major deals)
self.addEventListener('push', (event) => {
  let payload;
  try { payload = event.data ? event.data.json() : {}; } catch { payload = { body: event.data?.text?.() || '' }; }
  const title = payload.title || 'SALEZ';
  const options = {
    body: payload.body || 'New deal available in Luxor.',
    icon: payload.icon || withBase('/icons/icon-192.png'),
    badge: payload.badge || withBase('/icons/icon-192.png'),
    data: { url: payload.url || withBase('/') },
    tag: payload.tag || 'salez-deal',
    renotify: true,
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = event.notification?.data?.url || withBase('/');
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ('focus' in client) {
          client.navigate(target);
          return client.focus();
        }
      }
      return self.clients.openWindow(target);
    })
  );
});
