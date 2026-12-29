const CACHE='pdfredact-v4-6e19a89c75507d12';
const scope=self.registration.scope;
self.addEventListener('install',event=>event.waitUntil((async()=>{
  // One request rather than hundreds of individual network fetches.
  const response=await fetch(new URL('offline.bundle',scope),{cache:'no-store'});
  if(!response.ok) throw Error('Missing offline bundle');
  const buffer=await response.arrayBuffer();
  if(buffer.byteLength<4)throw Error('Invalid offline bundle');
  const size=new DataView(buffer).getUint32(0,true),start=4+size;
  if(start>buffer.byteLength)throw Error('Invalid offline bundle header');
  const entries=JSON.parse(new TextDecoder().decode(buffer.slice(4,start)));
  const c=await caches.open(CACHE);
  try{
    for(const {url,offset,length,type} of entries){
      const target=new URL(url,scope);
      if(!target.href.startsWith(scope)||offset<0||length<0||start+offset+length>buffer.byteLength)throw Error('Invalid offline asset');
      await c.put(target.href,new Response(buffer.slice(start+offset,start+offset+length),{headers:{'Content-Type':type}}));
    }
  }catch(e){await caches.delete(CACHE);throw e;}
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
