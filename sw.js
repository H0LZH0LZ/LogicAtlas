// LogicAtlas+ – Offline-Nutzung: die Seite (index.html) wird bei jedem Aufruf zuerst aus dem Netz geholt und für später gespeichert;
// ohne Netz kommt die gespeicherte Fassung. version.json geht immer ans Netz (automatisches Nachladen), Google Fonts aus dem Speicher.
const C="logicatlas-v1";
self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET")return;
  if(u.pathname.endsWith("version.json"))return;
  if(e.request.mode==="navigate"||u.pathname.endsWith("/")||u.pathname.endsWith("index.html")){
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put("index.html",c));return r}).catch(()=>caches.match("index.html")));return}
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))
    e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r})))});
