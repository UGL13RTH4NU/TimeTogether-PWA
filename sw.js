// Change the version every time any cached file changes.
const VERSION='1.7.0', ROOT=self.registration.scope;
const PREFIX='timetogether:'+ROOT+':', CACHE=PREFIX+VERSION;
const files=['index.html','style.css','manifest.webmanifest','icons/app.svg','icons/icon-192.png','icons/icon-512.png','icons/mask.png','icons/ridge.svg','js/time.js','js/icons.js','js/languages.js','js/qr.js','js/app.js'];
const urls=files.map(f=>new URL(f,ROOT).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})));
})()));
self.addEventListener('message',event=>{if(event.data==='activate')event.waitUntil(self.skipWaiting())});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(ROOT))return;
 const url=new URL(req.url);
 url.hash='';url.search='';
 const key=url.href===ROOT?urls[0]:url.href;
 if(!urls.includes(key))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  return (await cache.match(key))||fetch(req);
 })());
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil(clients.openWindow(new URL('?open=events',ROOT).href));
});
