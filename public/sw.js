// Red primero; la copia guardada solo se usa sin internet
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('fetch',e=>{const r=e.request
 if(r.method!=='GET'||!r.url.startsWith(location.origin))return
 e.respondWith(caches.open('v1').then(async c=>{try{const n=await fetch(r);if(n.ok)c.put(r,n.clone());return n}
 catch{return (await c.match(r))||(await c.match('/'))||Response.error()}}))})
