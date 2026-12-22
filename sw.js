"use strict";
const PREFIX="duman-takip-demo-"+self.registration.scope;
const CACHE=PREFIX+"-v2-20261221";
const PATHS=["./index.html","./styles.css","./ayarlar.js","./bolge.js","./bildirim.js","./manifest.webmanifest","./icon-192.png","./icon-512.png","./apple-touch-icon.png","./qr.html","./qr.js","./qrcode.js"];
const ASSETS=new Set(PATHS.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(PATHS)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const u=new URL(e.request.url),base=new URL(self.registration.scope);
  const nav=e.request.mode==="navigate"&&u.origin===base.origin&&[base.pathname,base.pathname+"index.html",base.pathname+"qr.html"].includes(u.pathname);
  const key=nav?new URL(u.pathname.endsWith("qr.html")?"qr.html":"index.html",base).href:u.href;
  // No sensor API responses or external push-service requests are cached.
  if(!nav&&!ASSETS.has(key))return;
  e.respondWith(fetch(e.request).then(async r=>{if(r.ok){const c=await caches.open(CACHE);await c.put(key,r.clone());}return r;}).catch(async()=>{
    const c=await caches.open(CACHE);return await c.match(key)||new Response("Baglanti yok. Guncel durum bilinmiyor.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
  }));
});



