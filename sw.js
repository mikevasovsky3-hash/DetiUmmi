const V='umma-v2';
const TILE_CACHE='tiles-v1';
const TILE_DOMAINS=['tile.openstreetmap.org','tile.openstreetmap.fr','tile.opentopomap.org','tile.openstreetmap.de','tile.openstreetmap.bzh'];
const SHELL=['./','manifest.json','icon-192.png',
'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js',
'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js',
'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.allSettled(SHELL.map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!==TILE_CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET')return;
 if(TILE_DOMAINS.some(d=>u.hostname.endsWith(d))){
  e.respondWith(caches.open(TILE_CACHE).then(async c=>{
   const hit=await c.match(r);
   if(hit)return hit;
   const net=fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res}).catch(()=>null);
   return (await net)||Response.error();
  }));
  return;
 }
 if(u.hostname.endsWith('supabase.co')&&!u.pathname.includes('/storage/v1/object/public/'))return;
 e.respondWith(caches.open(V).then(async c=>{
  const key=r.mode==='navigate'?u.origin+u.pathname:r;
  const hit=await c.match(key);
  const net=fetch(r).then(res=>{if(res&&res.ok)c.put(key,res.clone());return res}).catch(()=>null);
  return hit||(await net)||(r.mode==='navigate'?c.match(self.registration.scope):Response.error());
 }));
});
