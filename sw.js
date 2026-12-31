/* kill every stale cache and never serve from cache */
self.addEventListener('install', function(e){ self.skipWaiting(); });
self.addEventListener('activate', function(e){
  e.waitUntil((async function(){
    try{ var ks = await caches.keys(); await Promise.all(ks.map(function(k){ return caches.delete(k); })); }catch(err){}
    try{ await self.clients.claim(); }catch(err){}
  })());
});
self.addEventListener('fetch', function(e){ /* network only, no cache */ });
