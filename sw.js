// 인터넷 없이도 열리게 파일을 휴대폰에 저장해 둠. 새 버전이 올라가면 이 이름이 바뀌어 새로 받음.
// 앱 버전 3.2.19. 새 버전은 받아 두고 기다렸다가, 화면의 '업데이트' 버튼을 누르면 적용.
const SC=new URL(self.registration.scope).pathname,V="quote-"+SC+"|3.2.19-95a67af64b-r3",FILES=["./", "manifest.webmanifest", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "lib/xlsx.full.min.js", "lib/html2canvas.min.js"];
// Cloudflare 같은 곳은 index.html 을 / 로 옮겨 보냄(redirect). 옮겨진 응답을 그대로 저장하면 iPhone Safari 가 화면을 못 엶 → 새 응답으로 다시 감싸서 저장.
const clean=r=>r.redirected?r.blob().then(b=>new Response(b,{status:r.status,statusText:r.statusText,headers:r.headers})):Promise.resolve(r);
const grab=(c,f)=>fetch(new Request(f,{cache:"reload"})).then(r=>{if(!r.ok)throw new Error("fetch "+f);return clean(r)}).then(r=>f!=="./"?r:r.clone().text().then(t=>{if(t.indexOf('APP_VER="3.2.19"')<0)throw new Error("old page");return r})).then(r=>c.put(f,r));   // 서버가 아직 옛 화면을 주면 설치 실패 → 다음 확인 때 다시
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(f=>grab(c,f)))).then(()=>self.skipWaiting()))});   // 열린 화면이 없으면 바로 새 버전 (고장 난 화면만 있을 때도 저절로 회복)
self.addEventListener("message",e=>{if(e.data==="skip")self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&(k.indexOf("quote-"+SC+"|")===0||/^quote-\d/.test(k))).map(k=>k.indexOf("quote-"+SC+"|")===0?caches.delete(k):caches.open(k).then(c=>c.match(self.registration.scope)).then(r=>r?caches.delete(k):0)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;   // 이 앱 주소의 파일만 다룸
  // 화면(html)도 나머지도 저장본 먼저 (새 버전은 이름이 바뀐 새 저장본으로 받음).
  if(e.request.mode==="navigate"){const u=new URL(e.request.url),sc=new URL(self.registration.scope);if(u.pathname.startsWith(sc.pathname+"api/"))return;   // 서버 주소(/api/…, 카카오 연결 등)는 앱이 가로채지 않음
  if(u.pathname!==sc.pathname&&u.pathname!==sc.pathname+"index.html"){e.respondWith(Response.redirect(sc.href,302));return}   // 엉뚱한 하위 주소로 열리면 앱 첫 화면으로
    e.respondWith(caches.match("./",{cacheName:V}).then(r=>r?clean(r):fetch(e.request)).catch(()=>fetch(e.request)));return}
  e.respondWith(caches.match(e.request,{cacheName:V}).then(r=>r?clean(r):fetch(e.request)))});
