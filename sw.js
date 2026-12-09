// 인터넷 없이도 열리게 파일을 휴대폰에 저장해 둠. 새 버전이 올라가면 이 이름이 바뀌어 새로 받음.
// 앱 버전 3.2.10. 새 버전은 받아 두고 기다렸다가, 화면의 '업데이트' 버튼을 누르면 적용.
const V="quote-3.2.10-8b29b8dcbe-r2",FILES=["./", "manifest.webmanifest", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "lib/xlsx.full.min.js", "lib/html2canvas.min.js"];
// Cloudflare 같은 곳은 index.html 을 / 로 옮겨 보냄(redirect). 옮겨진 응답을 그대로 저장하면 iPhone Safari 가 화면을 못 엶 → 새 응답으로 다시 감싸서 저장.
const clean=r=>r.redirected?r.blob().then(b=>new Response(b,{status:r.status,statusText:r.statusText,headers:r.headers})):Promise.resolve(r);
const grab=(c,f)=>fetch(new Request(f,{cache:"reload"})).then(r=>{if(!r.ok)throw new Error("fetch "+f);return clean(r)}).then(r=>c.put(f,r));
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(f=>grab(c,f)))).then(()=>self.skipWaiting()))});   // 열린 화면이 없으면 바로 새 버전 (고장 난 화면만 있을 때도 저절로 회복)
self.addEventListener("message",e=>{if(e.data==="skip")self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;   // 이 앱 주소의 파일만 다룸
  // 화면(html)은 인터넷이 되면 새 것, 안 되면 저장본. 나머지는 저장본 먼저.
  if(e.request.mode==="navigate"){e.respondWith(caches.match("./",{cacheName:V}).then(r=>r?clean(r):fetch(e.request)).catch(()=>fetch(e.request)));return}
  e.respondWith(caches.match(e.request,{cacheName:V}).then(r=>r?clean(r):fetch(e.request)))});
