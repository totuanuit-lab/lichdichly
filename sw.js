/* Lịch Dịch Lý — chạy offline. Chỉ lưu tệp của chính trang này; không đụng tới api.github.com */
const KHO="ldl-v1:"+self.registration.scope;
const VO=["./","./cau-hinh.json","./manifest.webmanifest","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(KHO).then(c=>c.addAll(VO.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||!e.request.url.startsWith(self.registration.scope)) return;
  const ten=u.pathname.split("/").pop();
  if(/^app-[0-9a-f]+\.enc$/.test(ten)){ // ten tep doi theo noi dung -> luu lau dai, xoa ban cu
    e.respondWith((async()=>{ const c=await caches.open(KHO), co=await c.match(u.pathname); if(co) return co;
      const r=await fetch(e.request); if(r.ok){ await c.put(u.pathname,r.clone()); for(const k of await c.keys()){ const p=new URL(k.url).pathname; if(/app-[0-9a-f]+\.enc$/.test(p)&&p!==u.pathname) await c.delete(k); } } return r; })());
    return;
  }
  const khoa=e.request.mode==="navigate"?"./":u.pathname;
  e.respondWith((async()=>{ const c=await caches.open(KHO);
    const mang=fetch(e.request.mode==="navigate"?new Request(e.request.url,{cache:"no-cache"}):e.request).then(async r=>{ if(r.ok&&!r.redirected) await c.put(khoa,r.clone()); return r; });
    const cu=await c.match(khoa); if(!cu) return mang;
    e.waitUntil(mang.catch(()=>{}));
    return Promise.race([mang.then(r=>r.ok?r:cu).catch(()=>cu), new Promise(k=>setTimeout(()=>k(cu),5000))]);
  })());
});
