importScripts('./notify-core.js');
const cacheName='bottwartal-shell-v3';
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>Promise.allSettled(['./','./manifest.webmanifest','./icon-192.png','./icon-512.png'].map(u=>c.add(u)))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('bottwartal-shell-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.mode==='navigate'&&new URL(e.request.url).origin===location.origin)e.respondWith(fetch(e.request).catch(()=>caches.match('./')))});
self.addEventListener('periodicsync',e=>{if(e.tag==='advent-evening')e.waitUntil(adventEvening((t,o)=>self.registration.showNotification(t,o)))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if('focus' in c)return c.focus()}return clients.openWindow('./')}))});
