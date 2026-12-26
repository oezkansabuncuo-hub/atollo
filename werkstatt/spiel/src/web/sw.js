/* =====================================================================
   ATOLLO IM HINTERGRUND
   1. „Du bist dran“ als Mitteilung zeigen, auch wenn das Spiel zu ist
   2. Das Spiel auch dann öffnen, wenn gerade kein Netz da ist
   Neueste Fassung zuerst: Mit Netz kommt immer die aktuelle Seite.
   ===================================================================== */
const LAGER='atollo-spiel-1',RAEUME='atollo-raeume',HIER=new URL('./',self.location);
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('atollo-spiel-')&&k!==LAGER)await caches.delete(k);await self.clients.claim()})()));

self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  const eigen=u.origin===HIER.origin&&u.pathname.startsWith(HIER.pathname),fest=u.hostname==='cdn.jsdelivr.net'||eigen&&u.pathname.includes('/klang/');
  if(fest)e.respondWith(erstLager(q,u));else if(eigen)e.respondWith(erstNetz(q,u))});
// Dateien, die sich nie ändern: einmal laden, dann aus dem Lager
async function erstLager(q,u){const c=await caches.open(LAGER),k=u.origin+u.pathname+u.search,a=await c.match(k);if(a)return a;const r=await fetch(k,{mode:'cors',credentials:'omit'});if(r.ok)c.put(k,r.clone());return r}
// Alles andere: frisch aus dem Netz, und nur wenn das nicht geht, aus dem Lager
async function erstNetz(q,u){const c=await caches.open(LAGER),seite=q.mode==='navigate',k=seite?HIER.href:u.origin+u.pathname;
  try{const r=await Promise.race([fetch(k,{cache:'no-cache'}),new Promise((_,f)=>setTimeout(()=>f(new Error('zu langsam')),seite?7000:12000))]);if(r.ok)c.put(k,r.clone());return r}catch(x){const a=await c.match(k);if(a)return a;return fetch(q)}}

/* ---- Mitteilungen ---- */
self.addEventListener('push',e=>e.waitUntil((async()=>{let d={},x=null;try{d=e.data.json()}catch{}try{const a=await(await caches.open(RAEUME)).match(new URL('./raum/'+d.r,HIER).href);x=a&&await a.json()}catch{}
  const wer=x&&x.who&&x.who.length?(x.who.length>1?x.who.slice(0,-1).join(', ')+' und '+x.who.at(-1):x.who[0]):'';
  await self.registration.showNotification('Du bist dran!',{body:wer?`${wer} ${x.who.length>1?'warten':'wartet'} auf deinen Zug.`:'Deine Runde wartet auf deinen Zug.',tag:'atollo-'+(d.r||''),renotify:true,icon:'icon-192.png',badge:'badge-96.png',lang:'de',data:{code:x?x.code:''}})})()));
self.addEventListener('notificationclick',e=>{e.notification.close();const code=e.notification.data&&e.notification.data.code||'';e.waitUntil((async()=>{for(const w of await self.clients.matchAll({type:'window',includeUncontrolled:true})){try{await w.focus();w.postMessage({raum:code});return}catch{}}await self.clients.openWindow(new URL(code?'./#'+code:'./',HIER).href)})())});
