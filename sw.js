// Service Worker: الشبكة أولًا للملفات، ولا يخزّن أبدًا ردود الخادم (بيانات المستخدم).
const V='fin-cache';
const CORE=['./','index.html','app.js','boot.js','manifest.webmanifest','config.js','icon-192.png','icon-512.png','apple-touch-icon.png'];
// المسموح تخزينه فقط: ملفات الموقع نفسه + الخطوط + مكتبة supabase-js من jsdelivr
const OK=u=>u.origin===location.origin||u.origin==='https://fonts.googleapis.com'||u.origin==='https://fonts.gstatic.com'||(u.origin==='https://cdn.jsdelivr.net'&&u.pathname.startsWith('/npm/@supabase/'));
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(!OK(u))return;            // طلبات *.supabase.co وغيرها تمر مباشرة بلا تخزين
  const same=u.origin===location.origin;
  e.respondWith(fetch(same?new Request(r.url,{cache:'no-cache'}):r).then(res=>{
    if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}
    return res;
  }).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(same?caches.match('index.html'):Response.error()))));
});
