const FILES=["alley.js","arcade.css","arsenal.js","art.js","feel.js","game.js","hiss.wav","index.html","install.js","instinct.js","kitty-180.png","kitty-192.png","kitty-512.png","manifest.webmanifest","mix.js","nest.js","power.js","routes.js","shaders.js","street.js","surfaces.png","three-LICENSE.txt","three.min.js","thump.wav","wild.js"],CACHE='hoodkitty-9e539e658aeabb';
const root=new URL('./',self.location.href);
self.addEventListener('install',ev=>ev.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(FILES.map(path=>new Request(new URL(path,root),{cache:'reload'})))
})()));
self.addEventListener('activate',ev=>ev.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('hoodkitty-')&&k!==CACHE)await caches.delete(k);
 await self.clients.claim()
})()));
self.addEventListener('fetch',ev=>{
 const u=new URL(ev.request.url);
 if(ev.request.method!=='GET'||u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return;
 const file=u.pathname.slice(root.pathname.length)||'index.html';
 if(!FILES.includes(file))return;
 ev.respondWith((async()=>{
  const c=await caches.open(CACHE);
  const res=await c.match(new URL(file,root));
  if(res)return res;
  const r=await fetch(ev.request);
  if(r.ok)await c.put(new URL(file,root),r.clone());
  return r
 })())
});
self.addEventListener('message',ev=>{
 if(ev.data==='verify')ev.waitUntil((async()=>{
  const cache=await caches.open(CACHE),keys=new Set((await cache.keys()).map(r=>r.url));
  ev.ports[0].postMessage(FILES.every(f=>keys.has(new URL(f,root).href)))
 })())
});
