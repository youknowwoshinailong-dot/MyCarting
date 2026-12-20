// Only the branded entry is cached here. The game manages its own files and circuits.
const base = self.registration.scope;
const name = 'mycarting-entry-v2';
const files = ['index.html', 'manifest.webmanifest', 'mobile/index.html'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(name).then(cache => cache.addAll(files)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => event.waitUntil(Promise.all([self.clients.claim(), caches.delete('mycarting-entry-v1')])));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET') return;
  if (url.origin === self.location.origin && /^\/p1\/mobile\/pwa\/mc-(180|192|512)\.png$/.test(url.pathname)) {
    event.respondWith(caches.match(event.request).then(icon => icon || fetch(event.request)));
    return;
  }
  if (!url.href.startsWith(base)) return;
  const path = url.pathname.slice(new URL(base).pathname.length);
  const file = !path || path.endsWith('/') ? path + 'index.html' : path;
  if (!files.includes(file)) return;
  event.respondWith(fetch(event.request).catch(() =>
    caches.open(name).then(cache => cache.match(file))
  ));
});
