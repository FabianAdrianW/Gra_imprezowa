const V='ekipa-v2',F=['./','index.html','app.css','app.js','data/tabu.js','data/czolko.js','data/tajniacy.js','data/impostor.js','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const c=res.clone();if(res.ok&&new URL(e.request.url).origin===location.origin)caches.open(V).then(x=>x.put(e.request,c));return res}).catch(()=>caches.match('index.html'))))});
