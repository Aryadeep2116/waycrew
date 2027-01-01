const CACHE='waycrew-shell-v3';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim();})()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin||url.pathname.startsWith('/api/'))return;
 const cacheable=!url.searchParams.has('join')&&(event.request.mode!=='navigate'||(url.pathname==='/'&&!url.search));
 event.respondWith(fetch(event.request).then(response=>{
  if(response.ok&&cacheable){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}
  return response;
 }).catch(async()=>{
  const cached=await caches.match(event.request);if(cached)return cached;
  if(event.request.mode==='navigate'){const home=await caches.match('/');if(home)return home;}
  return Response.error();
 }));
});
