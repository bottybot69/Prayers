const C='prayers-v1',F=['./','index.html','app.css','app.js','book.json','manifest.json','i192.png','i512.png'];
oninstall=e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting()));
onactivate=e=>e.waitUntil(clients.claim());
onfetch=e=>e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
