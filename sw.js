// Меняй номер версии при каждом обновлении приложения
const V="schoolflow-v22.3";
const FILES=["./","index.html","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","icons/apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("schoolflow-")&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  // version.json всегда берём прямо из сети, без кэша: по нему приложение узнаёт о новой версии
  if(new URL(e.request.url).pathname.endsWith("/version.json")){e.respondWith(fetch(e.request,{cache:"no-store"}));return}
  if(e.request.mode==="navigate"){
    // страница: сначала сеть (чтобы обновления приходили сразу), при плохой сети или без интернета - копия из памяти
    e.respondWith(new Promise(res=>{
      const t=setTimeout(()=>caches.match("index.html").then(h=>h&&res(h)),2500);
      fetch(e.request,{cache:"no-cache"}).then(r=>{clearTimeout(t);if(r&&r.ok){const c=r.clone();caches.open(V).then(x=>x.put("index.html",c))}res(r)}).catch(()=>{clearTimeout(t);caches.match("index.html").then(h=>res(h||Response.error()))});
    }));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit=>{
    const net=fetch(e.request).then(r=>{if(r&&r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r}).catch(()=>hit);
    return hit||net;
  }));
});
