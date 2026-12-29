// Guarda la app en el celular. Cambia v1 a v2 cada vez que la actualices.
const C='gastos-v2', A=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x))))));
self.addEventListener('fetch',e=>e.request.method==='GET'&&e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))));
