// Only the branded entry is cached here. The game manages its own files and circuits.
const base = self.registration.scope;
const name = 'mycarting-entry-v3';
const files = ['index.html', 'manifest.webmanifest', 'mobile/index.html'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(name).then(cache => cache.addAll(files)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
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
  event.respondWith(fetch(event.request).catch(async () => {
    // Only these static shell files are independent of the transport encoding.
    const canonical = new URL(file, base).href;
    for (const cacheName of [name, 'mycarting-entry-v2', 'mycarting-entry-v1']) {
      const hit = await caches.match(canonical, {cacheName, ignoreVary: true}).catch(() => null);
      if (hit && hit.ok) return hit;
    }
    // respondWith must resolve to a Response even after storage eviction.
    const page = file.endsWith('.html');
    const hint = '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MyCarting</title><body style="background:#0c1418;color:white;padding:6vw;font:16px/1.7 system-ui"><h2>MyCarting</h2><p>未找到离线入口。若已缓存游戏，可尝试直接进入；否则请联网后重试。</p><a style="color:#d0ff40" href="/p1/mobile/">直接进入游戏</a>　<a style="color:white" href="/MyCarting/">重新加载</a>';
    return new Response(page ? hint : '', {status:503, headers:{
      'Content-Type':page ? 'text/html; charset=utf-8' : 'text/plain',
      'Cache-Control':'no-store'
    }});
  }));
});
