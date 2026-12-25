// Only the branded entry is cached here. The game manages its own files and circuits.
const base = self.registration.scope;
const name = 'mycarting-entry-moved';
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
    for (const cacheName of [name, 'mycarting-entry-v17', 'mycarting-entry-v16', 'mycarting-entry-v15', 'mycarting-entry-v14', 'mycarting-entry-v13', 'mycarting-entry-v12', 'mycarting-entry-v11', 'mycarting-entry-v10', 'mycarting-entry-v9', 'mycarting-entry-v8', 'mycarting-entry-v7', 'mycarting-entry-v6', 'mycarting-entry-v5', 'mycarting-entry-v4', 'mycarting-entry-v3', 'mycarting-entry-v2', 'mycarting-entry-v1']) {
      const hit = await caches.match(canonical, {cacheName, ignoreVary: true}).catch(() => null);
      if (hit && hit.ok) return hit;
    }
    if (!file.endsWith('.html')) return new Response('', {status:503});
    // The independent /p1/mobile/ worker can still own a complete game.
    // Preserve the home URL, origin and sensor permissions; no redirect.
    return new Response(offlineShell, {headers:{
      'Content-Type':'text/html; charset=utf-8', 'Cache-Control':'no-store'
    }});
  }));
});
const offlineShell = `<!doctype html><html lang="zh-CN">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>MyCarting</title>
<style>
body{margin:0;position:fixed;inset:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);overflow:hidden;background:#0c1418;color:white;font:16px/1.6 system-ui}
iframe{width:100%;height:100%;border:0;display:block}
section{position:absolute;inset:0;background:#0c1418;padding:5vmin;overflow:auto}
a{color:#d0ff40;display:inline-block;padding:10px 12px 10px 0}
</style>
<body>
<iframe title="MyCarting" allow="accelerometer; gyroscope; fullscreen; autoplay"></iframe>
<section hidden><h2>MyCarting</h2>暂时无法打开离线游戏。请联网重新加载，进入赛道库确认已缓存到本机。<br><a href="/MyCarting/">重新加载</a><a href="/p1/mobile/">直接打开游戏</a></section>
<script>
const frame=document.querySelector('iframe'),hint=document.querySelector('section');
function check(){
  const child=frame.contentDocument?.querySelector('iframe');
  hint.hidden=!!child?.contentDocument?.getElementById('menu');
  if(child)child.addEventListener('load',check);
}
frame.onload=check;
frame.src='/p1/mobile/';
setTimeout(check,8000);
</script></body></html>`;
