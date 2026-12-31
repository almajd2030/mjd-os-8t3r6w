/* Al-Magd OS — offline shell + always-fresh data */
const V = 'mjd-v9';
const SHELL = ['./','./index.html','../app.js?v=9','../views.js?v=9','../ui.css?v=9','../styles.css?v=9','../supabase.js?v=9','./manifest.webmanifest','./icon-192.png','./icon-512.png','./offline.html'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    for (const u of SHELL) { try { await c.add(new Request(u, {cache:'reload'})); } catch (err) {} }
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // never cache data calls
  if (url.hostname.endsWith('supabase.co')) return;
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        const c = await caches.open(V); c.put('./index.html', fresh.clone());
        return fresh;
      } catch (err) {
        const c = await caches.open(V);
        return (await c.match('./index.html')) || (await c.match('./offline.html')) || Response.error();
      }
    })());
    return;
  }
  e.respondWith((async () => {
    const c = await caches.open(V);
    const hit = await c.match(req, {ignoreSearch:true});
    const net = fetch(req).then(r => { if (r && r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  })());
});
