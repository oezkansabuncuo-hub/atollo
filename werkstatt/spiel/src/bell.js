/* =====================================================================
   PARTIEN ÜBER TAGE — meine laufenden Räume, „Du bist dran“ aufs Gerät
   und Atollo als App auf dem Startbildschirm.
   ===================================================================== */
const HTTP=MYSRV.replace(/^ws/,'http'),STAND=matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone===true,IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;

/* ---- Räume, in denen ich mitspiele. Partien über mehrere Tage bleiben 30 Tage in der Liste, andere drei Stunden ---- */
const RUNS={now:{},
  all(){const t=Date.now();return store.get('partien',[]).filter(x=>x&&x.code&&t-x.t<(x.wait?30*864e5:108e5))},
  save(L){store.set('partien',L.slice(0,8))},
  put(){const r=NET.room;if(!NET.on||!r||!r.seats.some(q=>q.id===NET.id))return;const x={code:NET.code,ort:NET.ort,id:NET.id,t:Date.now(),wait:r.wait?1:0,ph:r.ph,who:r.seats.filter(q=>q.id!==NET.id).map(q=>q.name)};
    RUNS.save([x,...RUNS.all().filter(q=>q.code!==x.code)]);if(self.caches)caches.open('atollo-raeume').then(c=>c.put('./raum/'+x.ort,new Response(JSON.stringify({code:x.code,who:x.who})))).catch(()=>{})},
  drop(code){RUNS.save(RUNS.all().filter(q=>q.code!==code));delete RUNS.now[code]},
  // Den Server fragen, wo ich dran bin
  async ask(){const L=RUNS.all();if(!L.length||!HTTP||!NET.able())return false;try{const a=await(await fetch(HTTP+'/partien?q='+L.map(x=>x.ort+'.'+x.id).join(','),{cache:'no-store'})).json();for(const q of a){const x=L.find(x=>x.ort===q.r);if(!x)continue;
      // Der Raum wurde geschlossen, der Server weiß nichts mehr davon
      if(x.wait&&!q.zeit&&!q.da&&Date.now()-x.t>6e4)RUNS.drop(x.code);else RUNS.now[x.code]=q}return true}catch{return false}},
  text(x){const q=RUNS.now[x.code],w=x.who.length?' mit '+und(x.who.map(esc)):'';if(q&&q.zeit){if(q.ende)return`Fertig gespielt${w}`;if(q.dran)return`<b>Du bist dran!</b> Runde${w}`}return x.ph==='lobby'?`Warteraum${w}`:`Runde${w} läuft`}};

/* ---- Bescheid aufs Gerät ---- */
const BELL={on:!!store.get('glocke'),sub:null,ack:null,
  // ja = geht hier, app = auf dem iPhone erst vom Startbildschirm aus, nein = geht hier nicht
  can(){if(!HTTP||!NET.able())return'nein';if('serviceWorker'in navigator&&'PushManager'in self&&'Notification'in self)return'ja';return IOS&&!STAND?'app':'nein'},
  async reg(){await navigator.serviceWorker.register('sw.js');return navigator.serviceWorker.ready},
  async subscribe(){const r=await BELL.reg(),{k}=await(await fetch(HTTP+'/glocke',{cache:'no-store'})).json(),key=Uint8Array.from(atob(k.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));let s=await r.pushManager.getSubscription();
    const o=s&&s.options&&s.options.applicationServerKey;if(o&&new Uint8Array(o).join()!==key.join()){await s.unsubscribe();s=null}return(s||await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key})).toJSON()},
  async set(v){if(!v){BELL.on=false;store.set('glocke',false);NET.srv?.word({t:'glocke',sub:null});try{(await(await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription())?.unsubscribe()}catch{}return true}
    let p='denied';try{p=await Notification.requestPermission()}catch{}if(p!=='granted'){toast(p==='denied'?'Dein Browser blockt Mitteilungen für diese Seite. Erlaube sie in den Einstellungen des Browsers.':'Ohne deine Erlaubnis geht es nicht.',4200);return false}
    try{BELL.sub=await BELL.subscribe()}catch(e){console.info('Bescheid',e.message);toast('Das hat gerade nicht geklappt. Versuch es später noch einmal.',3200);return false}
    BELL.on=true;store.set('glocke',true);return BELL.tell()},
  // Dem Server sagen, wohin der Bescheid gehen soll. Das gilt je Raum und nur für Partien über mehrere Tage
  async tell(){if(!BELL.on)return false;if(!NET.on||!NET.room?.wait||!NET.srv?.ok)return true;try{BELL.sub=BELL.sub||await BELL.subscribe()}catch{return false}return new Promise(r=>{BELL.ack=r;NET.srv.word({t:'glocke',sub:BELL.sub});setTimeout(()=>r(false),6000)})},
  got(j){if(j.t==='glocke'&&BELL.ack){BELL.ack(!!j.ok);BELL.ack=null}},
  // Schalter für Warteraum und Einstellungen
  row(){const c=BELL.can();if(c==='nein')return null;if(c==='app')return el(`<div class="row"><div class="l">Bescheid, wenn du dran bist<small>${APPTIPP} Von dort aus kannst du den Bescheid einschalten.</small></div></div>`);
    const r=toggle('Bescheid, wenn du dran bist','Eine Mitteilung auf dieses Gerät, auch wenn das Spiel zu ist',BELL.on,async v=>{const ok=await BELL.set(v);if(v&&ok)toast('Alles klar, du bekommst Bescheid.');if(v&&!ok){BELL.on=false;store.set('glocke',false);r.replaceWith(BELL.row())}});return r},
  // Einmal fragen, wenn eine Partie über mehrere Tage beginnt
  offer(){if(BELL.on||store.get('glocke-frage')||BELL.can()==='nein'||isOpen('glocke'))return;store.set('glocke-frage',1);const q=sheet('Bescheid, wenn du dran bist?',{id:'glocke',foot:1}),app=BELL.can()==='app';q.body.append(el(`<p>${app?`Du kannst Atollo jederzeit schließen, die Partie bleibt gespeichert. ${APPTIPP} Dann kann es dir auch Bescheid geben, sobald du dran bist.`:'Du kannst Atollo jederzeit schließen, die Partie bleibt gespeichert. Soll dieses Gerät dir eine Mitteilung schicken, sobald du dran bist?'}</p>`));
    if(app)q.foot.append(btn('Verstanden',()=>q.close()));else q.foot.append(btn('Nein danke',()=>q.close(),'sub'),btn('Ja, gib mir Bescheid',async()=>{q.close();if(await BELL.set(true))toast('Alles klar, du bekommst Bescheid.')}))}};

/* ---- Als App auf den Startbildschirm ---- */
const APPTIPP='Auf dem iPhone geht das so: unten auf das Teilen-Zeichen tippen, dann „Zum Home-Bildschirm“, und Atollo dort öffnen.';
let inst=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();inst=e});addEventListener('appinstalled',()=>{inst=null;toast('Atollo liegt jetzt bei deinen Apps.')});
function appRow(){if(STAND||!NET.able())return null;if(inst){const r=el('<div class="row"><div class="l">Atollo als App<small>Eigenes Symbol, ganzer Bildschirm, startet schneller</small></div></div>');r.append(btn('Hinzufügen',async()=>{const p=inst;inst=null;if(!p)return;p.prompt();const c=await p.userChoice;if(c.outcome==='accepted')r.remove();else inst=p},'sub','plus'));return r}return IOS?el(`<div class="row"><div class="l">Atollo als App<small>${APPTIPP}</small></div></div>`):null}
function initApp(){if(!NET.able()||location.protocol!=='https:'||!('serviceWorker'in navigator))return;navigator.serviceWorker.register('sw.js').catch(()=>{});
  // Auf die Mitteilung getippt, während das Spiel offen ist
  navigator.serviceWorker.addEventListener('message',e=>{const c=cleanCode(e.data&&e.data.raum);if(c.length!==6||c===NET.code&&NET.on)return;if(GM.mode==null)openOnline(c);else toast(`In Raum ${c} bist du dran.`,4000)})}

/* ---- Einsteigen: Das Spiel läuft schon, und ich habe noch keinen Platz ---- */
const freeSeats=()=>S?S.pl.filter(p=>p.bot||!NET.isOn(p.id)):[];
function openSeats(){if(!S||GM.mode!=='online'||isOpen('platz')||S.ph==='end'||who()>=0&&S.pl.some(p=>p.id===NET.id&&!p.bot))return;const L=freeSeats();if(!L.length){toast('Das Spiel läuft schon. Du schaust zu.');return}
  const q=sheet('Das Spiel läuft schon',{id:'platz',foot:1});q.body.append(el('<p style="margin-bottom:12px">Hast du schon mitgespielt, zum Beispiel an einem anderen Gerät? Dann tippe auf deinen Namen.</p>'));
  L.forEach(p=>{const b=el(`<button class="ev" style="grid-template-columns:34px 1fr auto;align-items:center"><i class="sw" style="--c:${COL[p.c]}"></i><span><b>${esc(p.name)}</b><small>${p.bot?'Computer. Du kannst für ihn einsteigen.':'gerade nicht verbunden'}</small></span><span class="p">${pts(p.score)}</span></button>`);b.onclick=()=>{AUD.fx('ui');q.close(true);sitDown(p.id)};q.body.append(b)});
  q.foot.append(btn('Nur zuschauen',()=>q.close(),'sub'))}
// Ist eine Leitung da, entscheidet sie. Sonst setze ich mich selbst und übernehme die Leitung
function sitDown(id){if(!S||!NET.room)return;const n=myName()||'Gast';if(!NET.host&&NET.isOn(NET.room.host))return void NET.send({k:'sit',id,name:n},NET.room.host);const host=NET.host;if(!seatTo(id,NET.id,n))return;NET.ghost=false;if(host)spreadSeat();else NET.takeOver();openGame(S,'online',{soft:true}).then(netLine);RUNS.put();BELL.tell()}
function seatTo(id,neu,name){const p=S.pl.find(q=>q.id===id),s=NET.room.seats.find(q=>q.id===id);if(!p||!p.bot&&NET.isOn(id)||S.pl.some(q=>q.id===neu&&!q.bot))return false;if(p.bot){let n=String(name||'Gast').slice(0,14),i=2;while(S.pl.some(q=>q!==p&&q.name===n))n=String(name||'Gast').slice(0,12)+' '+i++;p.name=n;p.bot=0;if(s){s.name=n;delete s.bot}}p.id=neu;if(s)s.id=neu;return true}
function spreadSeat(){NET._seq++;NET._log=[];NET.push();NET.snap();keep()}
