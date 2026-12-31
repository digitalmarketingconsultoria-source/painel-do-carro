const C='painel-do-carro-v18';
const APP=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
const BASE=new URL('./',self.location).pathname;
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(APP)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('painel-do-carro-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// tenta a rede por no máximo 3 s; sem sinal (ou sinal fraco), abre a cópia guardada no aparelho
const comPrazo=(p,ms)=>new Promise((ok,no)=>{const h=setTimeout(()=>no(new Error('prazo')),ms);p.then(r=>{clearTimeout(h);ok(r)},e=>{clearTimeout(h);no(e)})});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(BASE))return;
  if(e.request.mode==='navigate'||u.pathname===BASE||u.pathname.endsWith('index.html')){
    const rede=fetch(u.origin+BASE+'index.html',{cache:'no-cache'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put('index.html',cp))}return r});
    e.respondWith(comPrazo(rede,3000).catch(()=>caches.match('index.html').then(m=>m||rede)));return}
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(m=>m||fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r})));
});
