/* Viaje JP · service worker: lo guarda todo para usarlo sin internet */
var V='jp-96c2d075';
var FRESH=['data.enc','files.json'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(V).then(function(c){
    return fetch('files.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(m){
      return Promise.all(m.files.map(function(f){ return fetch(f,{cache:'no-cache'}).then(function(r){ if(r.ok) return c.put(f,r); }).catch(function(){}); }));
    });
  }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){return k!==V}).map(function(k){return caches.delete(k)})); }).then(function(){ return self.clients.claim(); }));
});
function rel(url){ var base=self.registration.scope; return url.indexOf(base)===0?url.slice(base.length).split('?')[0]||'./':null; }
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET') return;
  var p=rel(e.request.url); if(p===null) return;
  if(p==='') p='./';
  if(FRESH.indexOf(p)>=0){
    e.respondWith(fetch(e.request).then(function(r){ if(r.ok){ var cl=r.clone(); caches.open(V).then(function(c){c.put(p,cl)}); } return r; }).catch(function(){ return caches.match(p); }));
    return;
  }
  e.respondWith(caches.match(p).then(function(hit){ return hit || caches.match(e.request).then(function(h2){ return h2 || fetch(e.request).then(function(r){ if(r.ok){ var cl=r.clone(); caches.open(V).then(function(c){c.put(p,cl)}); } return r; }); }); }).catch(function(){ return caches.match('./'); }));
});
