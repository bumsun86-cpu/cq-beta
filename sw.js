// 인터넷 없이도 열리게 파일을 휴대폰에 저장해 둠. 새 버전이 올라가면 이 이름이 바뀌어 새로 받음.
// 앱 버전 3.2.6. 새 버전은 받아 두고 기다렸다가, 화면의 '업데이트' 버튼을 누르면 적용.
const V="quote-3.2.6-133932fddc",FILES=["./", "index.html", "manifest.webmanifest", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "lib/xlsx.full.min.js", "lib/html2canvas.min.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting()))});
self.addEventListener("message",e=>{if(e.data==="skip")self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;   // 이 앱 주소의 파일만 다룸
  // 화면(html)은 인터넷이 되면 새 것, 안 되면 저장본. 나머지는 저장본 먼저.
  if(e.request.mode==="navigate"){e.respondWith(caches.match("index.html",{cacheName:V}).then(r=>r||fetch(e.request)));return}
  e.respondWith(caches.match(e.request,{cacheName:V}).then(r=>r||fetch(e.request)))});
