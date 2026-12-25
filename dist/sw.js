'use strict';
const cacheName='caderno-shell-v2-16';
const assets=['./','./index.html','./core.js','./storage.js','./app.js','./health.js','./health.css','./style.css','./design.css','./v2.css','./glass.css','./mark.svg','./touch.png','./manifest.webmanifest'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 const responses=await Promise.all(assets.map(async path=>{
  const req=new Request(new URL(path,self.registration.scope),{cache:'reload',credentials:'same-origin'});
  const res=await fetch(req);
  if(!res.ok||res.redirected||(path.endsWith('.js')&&!/javascript/.test(res.headers.get('content-type')||'')))throw Error('Shell incompleto');
  return [req,res];
 }));
 await Promise.all(responses.map(([req,res])=>cache.put(req,res)));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('caderno-shell-')&&key!==cacheName)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 const match=assets.find(p=>new URL(p,self.registration.scope).pathname===url.pathname);
 if(!match)return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  if(req.mode==='navigate'){
   try{return await fetch(req)}catch{return (await cache.match(new URL('./',self.registration.scope)))??Response.error()}
  }
  try{const res=await fetch(req);if(res.ok||res.redirected||res.status===401||res.status===403)return res;return (await cache.match(new URL(match,self.registration.scope)))??res}catch{return (await cache.match(new URL(match,self.registration.scope)))??Response.error()}
 })());
});
