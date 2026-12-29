const CACHE='pdfredact-v4-e703268ba1aca051';
const scope=self.registration.scope;
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const response=await fetch(new URL('assets.json',scope),{cache:'no-store'});
  if(!response.ok) throw Error('Missing asset list');
  const assets=await response.json();
  const c=await caches.open(CACHE);
  const requests=assets.map(p=>new Request(new URL(p,scope),{cache:'reload'}));
  await c.addAll(requests);
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const k of await caches.keys()) if(k.startsWith('pdfredact-v4-')&&k!==CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!event.request.url.startsWith(scope))return;
  event.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const match=await c.match(event.request);
    if(match)return match;
    if(event.request.mode==='navigate')return (await c.match(new URL('./',scope)))||Response.error();
    // No runtime caching of user files, requests, or generated content.
    return fetch(event.request);
  })());
});
