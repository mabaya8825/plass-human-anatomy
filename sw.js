const CACHE='plass-anatomy-shell-6';
const PREFIX='plass-anatomy-shell-';
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','./index.html','./manifest.webmanifest','./icon.svg','./qr-anatomy.svg','./qr-app-manager.svg'].map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
  if(e.request.destination==='video'||e.request.headers.has('range')||new URL(e.request.url).pathname.endsWith('.mp4'))return;
  const navigation=e.request.mode==='navigate';
  e.respondWith(fetch(e.request,navigation?{cache:'no-store'}:{}).then(async r=>{
    if(r.ok){const copy=r.clone();try{const c=await caches.open(CACHE);await c.put(e.request,copy);if(navigation)await c.put('./index.html',r.clone())}catch{}}
    return r;
  }).catch(async()=>{const c=await caches.open(CACHE);return await c.match(e.request)||(navigation?await c.match('./index.html'):null)||Response.error()}));
});
