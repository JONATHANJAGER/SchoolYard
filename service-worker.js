/* Optional offline PWA shell; caches are isolated to this registration scope. */
const CACHE_PREFIX='schoolyard-'+self.registration.scope+'-';
const CACHE=CACHE_PREFIX+'2026-12-16-progress-v2';
const PRECACHE=['./','./index.html','./styles.css','./layout-v4.css','./lab-upgrade.css','./mobile-school.css','./lab-upgrade.js','./progress-store.js','./app.js','./manifest.webmanifest','./assets/favicon.svg','./data/curriculum.js','./data/curriculum.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(PRECACHE))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(CACHE_PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);
 if(url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
 e.respondWith(caches.open(CACHE).then(async cache=>{
  const cached=await cache.match(e.request);
  if(cached)return cached;
  try{const res=await fetch(e.request);if(res.ok)await cache.put(e.request,res.clone());return res;}
  catch{if(e.request.mode==='navigate')return await cache.match('./index.html')||Response.error();return Response.error();}
 }));
});
