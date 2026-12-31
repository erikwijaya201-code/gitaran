// Halaman tetap bisa dibuka tanpa internet; versi baru selalu diutamakan.
// Halaman diambil tanpa isi alamatnya, karena teks chord yang dibagikan bisa terlalu panjang untuk server.
const C='gitaran-10',F=['./','app.js','manifest.webmanifest','icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;const k=e.request.mode==='navigate'?u.origin+u.pathname:e.request;
 e.respondWith(fetch(k,{cache:'no-cache'}).then(r=>{if(r.ok&&(e.request.mode==='navigate'||!u.search)){const s=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(k,s)))}return r}).catch(()=>caches.match(k,{ignoreSearch:true})))});
