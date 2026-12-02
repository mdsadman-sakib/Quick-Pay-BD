// public/sw.js
// QUICK PAY BD — Service Worker (Web Push)

/* eslint-disable no-restricted-globals */

// ─────────────────────────────────────────────────────────────
// Lifecycle
// ─────────────────────────────────────────────────────────────
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', () => {});

// ─────────────────────────────────────────────────────────────
// Push receive — sound + vibrate
// ─────────────────────────────────────────────────────────────
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { title: 'QUICK PAY BD', body: event.data?.text() || '' };
  }

  const title = data.title || 'QUICK PAY BD';
  const options = {
    body: data.body || 'নতুন notification এসেছে',
    icon: data.icon || '/icons/icon-192.png',
    badge: data.badge || '/icons/icon-192.png',
    tag: data.tag || `qp-${Date.now()}`,
    renotify: true,
    requireInteraction: false,
    // ✅ SOUND + VIBRATION
    silent: false,
    vibrate: [300, 150, 300, 150, 400],
    data: data.data || {},
    actions: data.actions || [],
  };

  event.waitUntil(
    Promise.all([
      self.registration.showNotification(title, options),
      self.clients
        .matchAll({ type: 'window', includeUncontrolled: true })
        .then((clients) => {
          clients.forEach((client) => {
            client.postMessage({ type: 'PUSH_NOTIFICATION', ...data });
          });
        }),
    ]),
  );
});

// ─────────────────────────────────────────────────────────────
// Notification click → focus / open
// ─────────────────────────────────────────────────────────────
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const url = event.notification.data?.url || '/notifications';
  const action = event.action;

  if (action === 'mark_read') return;

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clients) => {
        for (const client of clients) {
          if ('focus' in client && client.url.includes(url)) {
            return client.focus();
          }
        }
        for (const client of clients) {
          if (
            'navigate' in client &&
            new URL(client.url).origin === self.location.origin
          ) {
            return client.navigate(url).then((c) => c?.focus());
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(url);
        }
      }),
  );
});

self.addEventListener('notificationclose', () => {});

self.addEventListener('pushsubscriptionchange', (event) => {
  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clients) => {
        clients.forEach((client) => {
          client.postMessage({ type: 'PUSH_SUBSCRIPTION_CHANGED' });
        });
      }),
  );
});