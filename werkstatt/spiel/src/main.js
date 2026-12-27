/* =====================================================================
   START
   ===================================================================== */
async function boot(){const bar=v=>$('bar').firstElementChild.style.transform=`scaleX(${v})`,msg=t=>$('bmsg').innerHTML=t,tick=()=>new Promise(r=>setTimeout(r,16));$('blogo').innerHTML=LOGO;
  if(!T){msg('Die 3D-Bibliothek konnte nicht geladen werden. Prüf die Internetverbindung und lade die Seite neu.');return}
  try{bar(.25);await tick();W=innerWidth;H=innerHeight;bildStart();initGfx($('c'))}catch(e){console.error(e);msg('Dieses Gerät zeigt kein WebGL. Versuch es mit einem aktuellen Browser oder schalte die Hardwarebeschleunigung ein.');return}
  $('c').addEventListener('webglcontextlost',e=>{e.preventDefault();toast('Die Grafik wurde unterbrochen. Lade die Seite neu, dein Stand ist gespeichert.',9000)});
  tilesG=new T.Group();tableG=new T.Group();figG=new T.Group();scene.add(tilesG,tableG,figG);bar(.45);await tick();
  const w0=clamp(store.get('welt',0)|0,0,WORLDS.length-1);W=innerWidth;H=innerHeight;Z=JSON.parse(JSON.stringify(DEMO));Z.map=w0;initStage();setWorld(w0);applyTheme(Wd);bar(.6);await tick();initLife();buildTitle();$('rl').innerHTML=ic('ccw');$('rr').innerHTML=ic('cw');$('rl').onclick=()=>turn_(-1);$('rr').onclick=()=>turn_(1);$('deck').querySelector('button').onclick=drawCard;turnBtns(false);buildTools();initInput($('c'));
  resizeAll();await demo(w0,true);tStrip.set(w0);bar(.85);await tick();POST.fade=1;frame(performance.now());bench();bar(1);await tick();
  const code=cleanCode(location.hash.slice(1)),b=$('boot'),g=b.querySelector('button');msg(code.length===6?`Einladung in Raum ${code}`:'');g.hidden=false;g.className='sub';g.textContent=code.length===6?'Tippen zum Beitreten':'Tippen zum Starten';b.classList.add('rdy');if(code.length!==6)AUD.vorab(Wd.id);
  let once=false;const go=()=>{if(once)return;once=true;AUD.unlock();AUD.world(Wd.id);b.classList.add('off');setTimeout(()=>b.remove(),800);$('title').classList.add('on');$('shade').classList.add('on');dark(false);initApp();if(code.length===6)openOnline(code);else freshMenu()};b.addEventListener('click',go);const key=e=>{if(once)return removeEventListener('keydown',key);if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopImmediatePropagation();go()}};addEventListener('keydown',key,true)}
let rsT=0;addEventListener('resize',()=>{if(!R)return;resizeAll();clearTimeout(rsT);rsT=setTimeout(()=>{if(GM.mode){pads();if(GM.ph==='flag')spread()}},60)});
// Nach Anruf, Sperrbildschirm oder Tabwechsel weckt das nächste Tippen den Ton. Am iPhone zählt erst das Loslassen des Fingers
for(const e of['pointerdown','pointerup','touchend','click','keydown'])addEventListener(e,()=>{if(AUD.ctx&&AUD.ctx.state!=='running')AUD.unlock()},true);
addEventListener('hashchange',()=>{const c=cleanCode(location.hash.slice(1));if(c.length===6&&c!==NET.code&&GM.mode==null){if(isOpen('raum'))joinRoom(c);else openOnline(c)}});
document.addEventListener('visibilitychange',()=>AUD.sicht());
addEventListener('pagehide',()=>{if(NET.on&&!NET.host)NET.send({k:'bye'})});document.addEventListener('visibilitychange',()=>{if(document.hidden&&NET._kt)NET.keepNow()});
addEventListener('online',()=>NET.wake());addEventListener('pageshow',()=>NET.wake());document.addEventListener('visibilitychange',()=>{if(!document.hidden)NET.wake()});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
