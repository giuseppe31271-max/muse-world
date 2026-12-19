const C='orvathia-gate-v151';
const CORE=['./','./index.html','./three.min.js','./manifest.webmanifest','./icon-512.png',
 './assets/GLTFLoader.js','./assets/hero-ranger.glb','./assets/orvathia-village-zone-v12.glb','./assets/paving-stones.jpg','./assets/hero-mage.glb','./assets/anim-general.glb','./assets/anim-move.glb','./assets/spellbook_open.gltf','./assets/spellbook_open.bin'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{
 const copy=res.clone();caches.open(C).then(c=>c.put(e.request,copy));return res}).catch(()=>caches.match('./index.html'))))});
