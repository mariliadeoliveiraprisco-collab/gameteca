// Página: rede primeiro (pega versão nova), cópia salva se estiver sem internet. Capas: cópia salva primeiro.
const APP="gameteca-app-v1",CAPAS="gameteca-capas-v1";
const ARQUIVOS=["./","manifest.webmanifest","icone-180.png","icone-192.png","icone-512.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(APP).then(c=>c.addAll(ARQUIVOS)))});
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET")return;
  if(u.hostname==="store-images.s-microsoft.com"){
    e.respondWith(caches.open(CAPAS).then(async c=>{
      const salvo=await c.match(r);if(salvo)return salvo;
      const res=await fetch(r);
      if(res.ok||res.type==="opaque"){e.waitUntil(c.put(r,res.clone()).then(()=>c.keys()).then(k=>Promise.all(k.slice(0,-150).map(x=>c.delete(x)))).catch(()=>{}))}
      return res;
    }));return;
  }
  if(u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  const chave=r.mode==="navigate"?"./":r;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const copia=res.clone();e.waitUntil(caches.open(APP).then(c=>c.put(chave,copia)))}return res})
    .catch(async()=>await caches.match(chave)||Response.error()));
});
