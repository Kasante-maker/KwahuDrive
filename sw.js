// keeps the game playable without internet; a new upload is picked up the next time you are online
const CACHE='kwahu-a38b0a48ea',FILES=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('kwahu-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url),own=u.origin===location.origin,lib=/(^|\.)(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname);
 if(r.method!=='GET'||r.headers.has('range')||!own&&!lib)return;
 // car models: fetched once, then kept across game updates (give a changed model a new file name)
 if(own&&u.pathname.endsWith('.glb'))return e.respondWith(caches.open('kdassets').then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)e.waitUntil(c.put(r,res.clone()));return res}))));
 const net=()=>fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r,copy)))}return res});
 const saved=()=>caches.match(r,{ignoreSearch:own}).then(m=>m||(r.mode==='navigate'?caches.match('./'):undefined));
 // the game itself: newest first; libraries and fonts: saved copy first
 e.respondWith(own?net().catch(()=>saved().then(m=>m||Response.error())):saved().then(m=>m||net()))});
