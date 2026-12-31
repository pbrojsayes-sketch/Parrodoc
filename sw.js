'use strict';
// Each release has its own immutable cache and exact static bytes. No skipWaiting:
// the browser activates an update only after clients of the previous worker close.
const RELEASE='1.0-local';
const PREFIX='parrodoc-shell-v3::'+encodeURIComponent(self.registration.scope)+'::';
const CACHE=PREFIX+RELEASE;
const ASSETS=Object.freeze({
 './':['20892121ed1dcf93dbe08d60f062f8723300ea34dae7aa43e9410190ac0a0617','text/html'],
 './index.html':['20892121ed1dcf93dbe08d60f062f8723300ea34dae7aa43e9410190ac0a0617','text/html'],
 './manifest.webmanifest':['8e98e04a56bd5842837f172fd6997ed25e6a5be4ecdbd9bd9e7ca4551ab30564','application/manifest+json'],
 './icon.svg':['490322634ebe60fbd0c20fa60124e5b339551de9920bf145321a5249eed38699','image/svg+xml']
});
const urls=new Map(Object.entries(ASSETS).map(([path,pin])=>[new URL(path,self.registration.scope).href,pin]));
async function digest(response){return [...new Uint8Array(await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer()))].map(n=>n.toString(16).padStart(2,'0')).join('')}
async function verified(response,url,pin){
 return !!response&&response.status===200&&response.url===url&&response.headers.get('content-type')?.split(';')[0].trim().toLowerCase()===pin[1]&&await digest(response)===pin[0];
}
async function verifyCache(cache){
 const keys=await cache.keys();if(keys.length!==urls.size||keys.some(r=>!urls.has(r.url)))throw Error('Invalid shell inventory');
 for(const [url,pin] of urls)if(!await verified(await cache.match(url),url,pin))throw Error('Invalid shell bytes');
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 // All network responses must verify before creating any new cache.
 // If a cache with the same identity already exists, never mutate it.
 if(await caches.has(CACHE)){await verifyCache(await caches.open(CACHE));return}
 const staged=[];
 for(const [url,pin] of urls){
  const response=await fetch(url,{cache:'no-store',credentials:'same-origin',redirect:'error'});
  if(!await verified(response,url,pin))throw Error('Unverified release resource');
  staged.push([url,response]);
 }
 let created=false;
 try{
  if(await caches.has(CACHE)){await verifyCache(await caches.open(CACHE));return}
  const cache=await caches.open(CACHE);created=true;
  for(const [url,response] of staged)await cache.put(url,response);
  await verifyCache(cache);
 }catch(error){if(created)await caches.delete(CACHE);throw error}
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 if(!await caches.has(CACHE))throw Error('Missing release cache');
 await verifyCache(await caches.open(CACHE));
 // Never delete the ambiguous old legacy cache or other installations' caches.
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{
 if(event.data==='PARRODOC_SHELL_VERSION'&&event.ports.length===1)event.ports[0].postMessage({build:RELEASE,scope:self.registration.scope});
});
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET'||!urls.has(req.url))return;
 // Exact release cache only. Do not combine a live response with an older controller.
 event.respondWith((async()=>{
  try{
   if(await caches.has(CACHE)){
    const item=await (await caches.open(CACHE)).match(req.url);
    if(await verified(item,req.url,urls.get(req.url)))return item;
   }
  }catch{}
  return new Response('Recursos de ParroDoc no verificados. Cierra la aplicación y vuelve a comprobar la instalación.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
 })());
});
