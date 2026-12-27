const CACHE='grade5-orbit-v4'
const files=['./','index.html','app.js','extras.js','lessons.js','math.js','data.js','style.css','manifest.json','192.png','512.png','icon.svg','sources/revision.pdf','sources/model-answer.pdf']
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(files.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key!==CACHE&&(key.startsWith('grade5-orbit-')||key==='grade5-v1'))await caches.delete(key)
 await clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))
 e.respondWith(caches.open(CACHE).then(async c=>await c.match(e.request)||fetch(e.request)))
})
