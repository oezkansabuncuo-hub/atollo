/* =====================================================================
   MITEINANDER — gleichzeitig spielen, die anderen sehen, Uhr
   Im gleichzeitigen Spiel hält nichts das eigene Spiel an: Züge der
   anderen und alle Wertungen laufen nebenher ab.
   ===================================================================== */
// bt/bm = Bedenkzeit und Plan der Computer, seen = wer hält seine Karte wohin, gh = schwebende Karten der anderen,
// fall = Karten, die gerade fallen, aw = Wertungen, die gerade noch gezeigt werden, sub = Leute, für die der Computer einspringt, off = seit wann jemand weg ist
const SIM={aw:new Set(),bt:{},bm:{},seen:{},gh:{},fall:{},sub:new Set(),off:{},wake:false,wt:null};
const auto=p=>bot(p)||SIM.sub.has(p),boss=()=>GM.mode==='local'||GM.mode==='online'&&NET.host,und=L=>L.length>1?L.slice(0,-1).join(', ')+' und '+L.at(-1):L[0]||'';
function simReset(){for(const p in SIM.bt)clearTimeout(SIM.bt[p]);SIM.bt={};SIM.bm={};SIM.seen={};for(const p in SIM.gh)ghostOff(p);watchOff();for(const k in SIM.fall)SIM.fall[k].stop();SIM.fall={};SIM.sub.clear();SIM.off={};clearMarks();$('feed').innerHTML=''}

/* ---- Einen Schritt zeigen, ohne die anderen aufzuhalten ---- */
function simShow({p,a,t,k0,rd,ev,we,rs}){const me=p===who(),still=document.hidden,id=GM.game,now=ev.filter(e=>!e.e&&'IRLW'.includes(e.k)),end=ev.filter(e=>e.e),over=S.ph==='end',next=!over&&S.rd!==rd;
  if(me){GM.pend=null;controlsOff();say();if(LATE[a.x])toast(LATE[a.x],2600)}if(a.t!=='draw')ghostOff(p);
  if(a.t==='draw'&&me)dealMe(t);
  if(a.t==='chip'){if(me){AUD.fx('chip');dealMe(S.h[p].tile)}}
  if(a.t==='swap'&&me&&S.h[p].tile&&!next){toast('Für deine Karte ist kein Platz mehr frei. Du bekommst eine neue.',2600);dealMe(S.h[p].tile)}
  if(a.t==='place'){const q={d:t.d,t:t.t,r:a.r},k=a.k,[x,y]=xy(k);
    if(me){let g=hold&&hold.k===k&&hold.t.r===a.r?hold.g:null,y0=HOV,ms=170;if(g){hold=null;g.scale.setScalar(1);y0=g.position.y;clearHold()}else{clearHold();g=loneTile(q,[x*100,y*100],surround(Z,k,q));scene.add(g);y0=130;ms=400}turnPreview(a.r);
      fallIn(k,q,g,y0,ms,()=>{setPreview(null);pvAl=0;Z.tile=null;deckVis(true);AUD.fx('place');bump(1.7);puff(x*100,y*100);if(S.h[p].ph==='flag')settleSim()})}
    else{const g=loneTile(q,[x*100,y*100],surround(Z,k,q));scene.add(g);fallIn(k,q,g,150,430,()=>{AUD.fx('place',0,1);puff(x*100,y*100,colOf(p));mark('n'+k,k,colOf(p),0,.85);const T_=nameTag(p,k,9);setTimeout(()=>T_.off(),1900)})}}
  if(a.t==='undo'){const f=SIM.fall[k0];if(f)f.stop();delete Z.tiles[k0];Z.last=null;syncTiles();unmark('n'+k0);if(me){Z.tile={...S.h[p].tile};setPreview(Z.tile);pvAl=1;pvSq=1;deckVis(false);AUD.fx('undo');settleSim()}}
  if(a.t==='flag'){landAll();if(a.s!=null&&Z.tiles[k0]){Z.tiles[k0].f={s:a.s,p};Z.pl[p].fl--;const f=addFig(k0,a.s,p),m=f.m;if(!still){f.busy=true;m.position.y=f.y+70;AUD.fx('lift',0,!me);anim(340,q=>{const e=q*q;m.position.y=f.y+70*(1-e);m.rotation.y=f.yaw+(1-q)*2.2;shadowDirty=true},()=>{f.busy=false;m.position.y=f.y;AUD.fx('figure',f.kd,!me);syncPins();anim(220,q=>{const w=Math.sin(q*Math.PI);const g=FSC*figK;m.scale.set(g*(1+w*.12),g*(1-w*.16),g*(1+w*.12));shadowDirty=true})})}else syncPins()}
    now.forEach((e,i)=>simAward(e,(a.s!=null?430:120)+i*480));if(me&&!next&&!over)settleSim()}
  if(rs)setTimeout(()=>{if(GM.game===id&&S)ruleShow(we,rs,ev.filter(e=>e.k==='S'),still)},still||a.t!=='flag'?0:a.s!=null?430:120);
  Z.tn=S.tn;Z.deck=S.deck.length;
  if(over)simEnd(end,still?0:now.length?now.length*480+2300:900);
  else if(next)newRound(now.length?620:260);
  else if(!me)simTouch(p,a);
  rail();leftN();simBots()}
// Eigene Karte vom Stapel holen und aufdecken
async function dealMe(t){const id=GM.game,rd=S.rd;Z.tile={...t};pvAl=0;pvSq=0;deckVis(true);setPreview(t);turnPreview(0,true);if(!document.hidden)await flyCard();if(GM.game!==id||S.rd!==rd||Z.tile?.d!==t.d)return;pvAl=1;pvSq=1;deckVis(false);settleSim()}
// Eine Karte fällt auf ihren Platz. land() legt sie sofort hin, stop() nimmt sie weg
function fallIn(k,q,g,y0,ms,after){const[x,y]=xy(k),id=GM.game;let on=true;const off=()=>{on=false;delete SIM.fall[k];scene.remove(g);g.userData.free();shadowDirty=true},land=()=>{if(!on)return;off();if(GM.game!==id||!S||!S.tiles[k])return;Z.tiles[k]={...q,f:null};Z.last=k;syncTiles();after&&after()};
  g.position.set(x*100,y0,y*100);SIM.fall[k]={land,stop(){if(on)off()}};anim(ms,t=>{if(on){g.position.y=y0*(1-t*t);shadowDirty=true}},land)}
const landAll=()=>{for(const k of Object.keys(SIM.fall))SIM.fall[k]?.land()};
function newRound(ms){const id=GM.game,rd=S.rd;SIM.seen={};for(const p in SIM.gh)ghostOff(p);for(const m in marks)unmark(m,900);controlsOff();deckVis(true);roundClock();setTimeout(()=>{if(GM.game===id&&S.rd===rd&&S.ph!=='end'&&GM.ph==='')settleSim()},document.hidden?0:ms)}
async function simEnd(end,ms){const id=GM.game;controlsOff();clock(null);for(const p in SIM.gh)ghostOff(p);for(const m in marks)unmark(m,900);say('Alle Karten liegen');deckVis(true);await zz(ms);
  // Erst wenn alle laufenden Wertungen fertig gezeigt sind, kommt der Schluss. Sonst zählt die Anzeige doppelt
  await Promise.race([Promise.all(SIM.aw),zz(12000)]);if(GM.game!==id)return;landAll();await finale(end,document.hidden);if(GM.game===id)showEnd()}

/* ---- Wertung nebenher: Gebiet leuchtet, Rechnung als kleine Karte ---- */
function simAward(e,ms){const p=showAward(e,ms).catch(console.error);SIM.aw.add(p);p.then(()=>SIM.aw.delete(p));return p}
async function showAward(e,ms){const id=GM.game,F=featAt(e),any=Object.keys(e.c).length,my=e.c[who()]!=null,ok=()=>GM.game===id&&S;
  if(!document.hidden)await zz(ms);if(!ok())return;if(!F||document.hidden){e.w.forEach(p=>score(p,e.v,1));flyHome(e,1);rail();return}
  const h=region(Z.tiles,F.ids,e.k,e.w.length?e.w.map(colOf):'#dfe6ee',{a:any?1:.5}),ks=[...F.tiles];feed(e);AUD.fx(!any||!e.v?'nopts':e.k==='L'?'light':'close',0,!my);
  // Jede Zeile der Rechnung kurz auf dem Brett vorzählen
  if(any&&e.v){let n=0;for(const[,je,w]of e.l){const P=w==='karten'?ks.map(k=>[xy(k)[0]*100,xy(k)[1]*100]):w==='truhen'?[...F.ids].map(q=>q.split('|')[0]).filter((k,j,a)=>Z.tiles[k]&&truhe(Z.tiles[k])&&a.indexOf(k)===j).map(k=>[xy(k)[0]*100+14,xy(k)[1]*100+14]):w==='inseln'?shoreAt(F):[];
      const gap=clamp(620/Math.max(1,P.length),24,90);for(const[x,z]of P){if(!ok())return;if(n++<26)floater(x,14,z,'+'+je,w==='truhen'?'g ':'');if(my)AUD.fx('tick',n);await zz(gap)}}}
  if(!ok())return;const[cx,cz]=centerOf(F);if(e.v&&e.w.length)floater(cx,20,cz,`${e.w.map(p=>`<b class="sw" style="--c:${colOf(p)}"></b>`).join('')}+${e.v}`,'big');e.w.forEach(p=>score(p,e.v,!e.w.includes(who())));
  await zz(any?1150:700);if(!ok())return;flyHome(e);rail();await zz(520);h.kill()}
const shoreAt=F=>{const seen=new Set(),o=[];for(const id of F.adj){if(seen.has(id))continue;const[k,s]=id.split('|');if(!Z.tiles[k])continue;const I=feat(Z,k,+s);I.ids.forEach(q=>seen.add(q));if(!I.open)o.push(centerOf(I))}return o};
function feed(e){const f=$('feed'),me=who(),n=W<=760||H<=520?2:3,c=el(`<div class="pan fcd ${e.w.includes(me)?'me':''}"></div>`);c.append(evRow(e,1));f.append(c);while(f.children.length>n)f.firstElementChild.remove();setTimeout(()=>{c.classList.add('off');setTimeout(()=>c.remove(),400)},{kurz:4500,lang:7500,warten:14000}[CFG.explain]||7000)}

/* ---- Was darf ich gerade tun? ---- */
function settleSim(){if(!S)return;const p=who();rail();leftN();roundClock();simBots();AUD.mood(.3+.7*S.rd/S.rds);if(S.ph==='end'){GM.end=true;return showEnd()}
  if(p<0){say('Du schaust zu',`Runde ${S.rd} von ${S.rds}`);acts(['Zuschauen',()=>{},'go',null,true]);deckVis(true);return}const h=S.h[p];
  if(h.ph==='draw'){const nt=GM.lastTurn!==S.rd;GM.lastTurn=S.rd;return askDraw(p,nt)}
  if(h.ph==='place')return Object.keys(legal(S,h.tile)).length?askPlace(p):order({t:'swap'});if(h.ph==='flag'){if(!SIM.fall[h.last]&&Z.tiles[h.last])askFlag(p);return}waiting();if(CFG.follow&&performance.now()-camFree>1500)frameBox(boardBox(),{min:560})}
function waiting(){const O=S.pl.map((_,i)=>i).filter(i=>S.h[i].ph!=='done'),L=O.map(nm);GM.ph='';say('Fertig',L.length?`Warte auf ${und(L)}.${away(O)}`:'');acts(['Bitte warten',()=>{},'go',null,true]);turnBtns(false);deckVis(true)}
// Partie über mehrere Tage: niemand muss hier sitzen bleiben
const away=O=>S.wait&&GM.mode==='online'&&O.every(p=>!bot(p)&&!NET.isOn(S.pl[p].id))?' Du kannst Atollo schließen, die Partie bleibt gespeichert.':'';
function absence(){if(!S||!S.wait||GM.end||GM.run||GM.ph)return;if(S.sim){const p=who();if(p>=0&&S.h[p].ph==='done')waiting()}else if(!mine(S.cur)&&!SIM.seen[S.cur])waitFor(S.cur)}
// Jemand anderes hat etwas getan: passt meine eigene Wahl noch?
function simTouch(p,a){const me=who();if(me<0)return;const h=S.h[me],P=GM.pend;
  if(P){const x=P.a;if(x.t==='place'&&!legal(S,h.tile)[x.k]?.includes(x.r)||x.t==='flag'&&x.s!=null&&!flagOpts(S,me).includes(x.s)||x.t==='undo'&&!canUndo(S,me))refused(p);return}
  if(h.ph==='place'&&GM.hand){const H_=GM.hand,L=legal(S,h.tile),k=H_.k,o=k!=null&&H_.L[k];H_.L=L;
    if(!Object.keys(L).length){clearHold();return order({t:'swap'})}if(k==null){slots();return sayPlace()}
    if(!L[k]){H_.k=null;clearHold();see(null);AUD.fx('no');toast(gone(k,p));slots();turnBtns(true);acts(['Platz wählen',()=>{},'go',null,true]);return sayPlace()}
    if(!L[k].includes(H_.r)){choose(k,nearR(L[k],H_.r),true);return toast('Daneben liegt jetzt eine neue Karte. Deine ist passend gedreht.',2300)}
    if(o.length!==L[k].length)return choose(k,H_.r,true);slots();if(a.t==='flag'||a.t==='undo'){fcR.forEach(q=>q.kill(160));fcR=[];forecast()}return}
  if(h.ph==='flag'&&GM.ph==='flag'){if(flagOpts(S,me).join()+canUndo(S,me)!==GM.fo)askFlag(me,true);return}if(h.ph==='done')waiting()}
const gone=(k,p)=>S.tiles[k]?`${p!=null?nm(p):'Da'} war ${p!=null?'':'jemand '}schneller. Such dir einen anderen Platz.`:'Hier passt deine Karte nicht mehr, daneben liegt jetzt eine andere.';
// Mein Wunsch ging nicht mehr
function refused(p){const x=GM.pend?.a||GM.want;GM.pend=null;clearHold();if(x?.t==='place'){AUD.fx('no');toast(gone(x.k,p))}else if(x?.t==='flag'&&x.s!=null){AUD.fx('no');toast('Da steht inzwischen schon jemand.')}settle()}

/* ---- Computer: jeder überlegt für sich ---- */
function simBots(){if(!S||!S.sim||!boss()||S.ph==='end')return;const idle=S.pl.every((_,p)=>auto(p)||S.h[p].ph==='done');if(idle&&!SIM.idle){for(const p in SIM.bt)clearTimeout(SIM.bt[p]);SIM.bt={}}SIM.idle=idle;let i=0;const id=GM.game;
  S.h.forEach((h,p)=>{if(h.ph==='done'||!auto(p))return;i++;if(SIM.bt[p])return;const R_=Math.random(),ms=idle?{draw:120,place:420,flag:330}[h.ph]+i*130:{draw:450+R_*1100,place:2600+R_*4800,flag:650+R_*700}[h.ph];SIM.bt[p]=setTimeout(()=>{delete SIM.bt[p];if(GM.game===id&&S&&S.ph!=='end'&&auto(p)&&boss())simBot(p)},ms)})}
function simBot(p){const h=S.h[p];if(h.ph==='draw')commit(p,{t:'draw'});else if(h.ph==='place'){if(!Object.keys(legal(S,h.tile)).length)return commit(p,{t:'swap'});const m=SIM.bm[p]=botMove(S,p,lookedAt());commit(p,{t:'place',k:m.k,r:m.r})}
  else if(h.ph==='flag'){const m=SIM.bm[p];let s=m&&m.k===h.last?m.s:null;if(s!=null&&!flagOpts(S,p).includes(s))s=null;commit(p,{t:'flag',s})}}
// Plätze, über denen gerade ein Mensch seine Karte hält
const lookedAt=()=>{const o=new Set();if(GM.hand?.k)o.add(GM.hand.k);for(const p in SIM.seen)if(!auto(+p)&&SIM.seen[p]?.k)o.add(SIM.seen[p].k);return o};

/* ---- Uhr ---- */
function clock(s){const q=$('clk');if(!s||s<=0){GM.tl=null;q.classList.remove('on');return}GM.tl={t1:performance.now()+s*1000,dur:Math.max(s,S.lim||1)*1000,s:-1};q.classList.add('on');tickClock()}
function roundClock(){if(S.ph==='end'||GM.ct===S.tn)return;GM.ct=S.tn;clock(S.lim?S.lim+(S.tn===1?3:0):0)}
const busy=()=>{const p=who();return p>=0&&(S.sim?S.h[p].ph!=='done':mine(S.cur))};
function tickClock(){const c=GM.tl;if(!c||!S)return;const q=$('clk'),l=Math.max(0,c.t1-performance.now()),s=Math.ceil(l/1000);q.querySelector('circle:last-of-type').style.strokeDashoffset=(1-clamp(l/c.dur))*100;if(s!==c.s){c.s=s;q.querySelector('b').textContent=s;q.classList.toggle('hot',s<=10);if(s<=5&&s>0&&busy())AUD.fx('tock')}}
// Zeit um: Was schon über einem Platz schwebt, gilt. Sonst legt der Computer die Karte
// Wer seine Karte über einen Platz hält, kommt zuerst dran. Sonst könnte der Computer mit der Karte einer anderen Person den Platz verbauen
const haelt=p=>{const w=mine(p)?GM.hand:SIM.seen[p];return S.h[p].ph==='place'&&!!(w&&w.k&&legal(S,S.h[p].tile)[w.k]?.includes(w.r))};
function timeUp(){GM.tl=null;if(S.sim){const rd=S.rd,H=S.pl.map((_,p)=>haelt(p));for(const p of[...H.keys()].sort((a,b)=>H[b]-H[a]||a-b)){if(S.rd!==rd||S.ph==='end')break;if(S.h[p].ph!=='done')force(p)}}else force(S.cur)}
async function force(p){const id=GM.game,tn=S.tn,on=()=>GM.game===id&&S&&S.ph!=='end'&&S.tn===tn&&(S.sim||S.cur===p),ph=()=>S.sim?S.h[p].ph:S.ph;
  for(let n=0;n<5&&on();n++){const q=ph();if(q==='draw'){commit(p,{t:'draw'});await zz(document.hidden?0:650)}else if(q==='flag'){commit(p,{t:'flag',s:null,x:n?0:3});return}else if(q!=='place')return;
    else{const L=legal(S,cardOf(p));if(!Object.keys(L).length){commit(p,{t:'swap'});continue}const w=mine(p)?GM.hand:SIM.seen[p],held=w&&w.k&&L[w.k]?.includes(w.r),m=held?w:botMove(S,p,lookedAt());commit(p,{t:'place',k:m.k,r:m.r,x:held?1:2});await zz(document.hidden?0:700)}}}
// Vermerk an einem Zug, den die Uhr ausgelöst hat. So erfährt es auch, wer gar nicht die Leitung hat
const LATE={1:'Die Zeit ist um. Deine Karte liegt da, wo du sie zuletzt gehalten hast.',2:'Die Zeit ist um. Der Computer hat deine Karte gelegt.',3:'Die Zeit ist um, weiter ohne Figur.'};
setInterval(()=>{const n=performance.now(),d=n-(SIM.t0||n);SIM.t0=n;if(!S||GM.mode==null||S.ph==='end')return;
  // An einem Gerät hält die Uhr an, solange ein Menü offen ist
  if(GM.tl&&GM.mode==='local'&&(document.hidden||sheets.length))GM.tl.t1+=d;
  if(boss()&&GM.tl&&n>GM.tl.t1+(GM.mode==='online'?S.sim?900:2500:0))timeUp();if(GM.mode==='online'&&NET.host)absent(n)},400);
// Ist jemand länger weg, spielt solange der Computer mit. In einer Partie über mehrere Tage wird gewartet
function absent(n){if(S.wait)return;let ch=false;S.pl.forEach((q,p)=>{if(q.bot)return;if(NET.isOn(q.id)){delete SIM.off[p];if(SIM.sub.delete(p)){ch=true;toast(`${nm(p)} ist wieder da.`,1800)}return}SIM.off[p]??=n;if(n-SIM.off[p]>8000&&!SIM.sub.has(p)){SIM.sub.add(p);ch=true;toast(`${nm(p)} ist nicht verbunden. Solange spielt der Computer mit.`,3200)}});if(ch){if(S.sim)simBots();else if(!GM.run)settle()}}

/* ---- Sehen, was die anderen vorhaben ---- */
let seeT=0,seeL=0,seeO=null;
function see(o){if(GM.mode!=='online'||!S)return;seeO=o||{};clearTimeout(seeT);const tn=S.tn,go=()=>{if(!S||S.tn!==tn)return;seeL=performance.now();NET.send({k:'see',w:seeO,tn})},d=110-(performance.now()-seeL);d<=0?go():seeT=setTimeout(go,d)}
function onSee(p,w,tn){if(!S||!S.pl[p]||tn!==S.tn||!w)return;const k=typeof w.k==='string'&&/^-?\d{1,3},-?\d{1,3}$/.test(w.k)?w.k:null,r=w.r&3;SIM.seen[p]={k,r};
  if(S.sim){if(S.h[p].ph==='place'&&k&&legal(S,S.h[p].tile)[k]?.includes(r))ghost(p,k,r);else ghostOff(p)}else if(S.cur===p&&S.ph==='place'&&!GM.run&&!mine(p))watch(p)}
const nameTag=(p,k,h,o=52)=>{const[x,y]=xy(k),c=colOf(p);return attach(el(`<div class="tag"><span style="--c:${c};--ci:${inkOn(c)}">${nm(p)}</span></div>`),x*100-Math.sin(goal.yaw)*o,h,y*100-Math.cos(goal.yaw)*o,{clampX:1})};
// Gleichzeitig: Die Karte der anderen schwebt verkleinert über dem Platz, den sie gerade ansehen
function ghost(p,k,r){const c=S.h[p].tile,key=c.d+'/'+c.t,[x,y]=xy(k);let g=SIM.gh[p];if(g&&g.key!==key){ghostOff(p);g=null}
  if(!g){const m=loneTile({d:c.d,t:c.t,r:0},[x*100,y*100]);m.scale.setScalar(.01);scene.add(m);m.position.set(x*100,GHH,y*100);m.rotation.y=-r*Math.PI/2;g=SIM.gh[p]={key,m,k:null,r,x:x*100,z:y*100,off(){}};anim(200,t=>{m.scale.setScalar(.01+.76*sm(t));shadowDirty=true})}
  if(g.k!==k){const x0=g.m.position.x,z0=g.m.position.z;g.k=k;anim(220,t=>{const q=sm(t);if(g.k===k){g.m.position.x=lerp(x0,x*100,q);g.m.position.z=lerp(z0,y*100,q);shadowDirty=true}});g.tag&&g.tag.off();g.tag=nameTag(p,k,12,44);mark('g'+p,k,colOf(p),1)}
  if(g.r!==r){let d=-r*Math.PI/2-g.m.rotation.y;while(d>Math.PI+.01)d-=TAU;while(d<-Math.PI-.01)d+=TAU;const r0=g.m.rotation.y;g.r=r;anim(180,t=>{if(g.r===r){g.m.rotation.y=r0+d*sm(t);shadowDirty=true}})}kick()}
const GHH=2;
function ghostOff(p){const g=SIM.gh[p];if(!g)return;delete SIM.gh[p];g.tag&&g.tag.off();unmark('g'+p);const m=g.m,s=m.scale.x;anim(140,t=>{m.scale.setScalar(Math.max(.01,s*(1-t)))},()=>{scene.remove(m);m.userData.free();shadowDirty=true;kick()})}
// Reihum: Die Karte der Person am Zug schwebt in voller Größe, wie bei ihr selbst
function watch(p){const w=SIM.seen[p];if(!w||!S.tile)return;turnPreview(w.r);if(!w.k||!legal(S)[w.k]?.includes(w.r)){watchOff();dropHold();return}if(hold&&hold.k===w.k&&hold.t.r===w.r)return;const mv=SIM.wt?.k!==w.k,o=holdTile(w.k,{d:S.tile.d,t:S.tile.t,r:w.r});if(mv){watchOff();anim(180,t=>o.g.scale.setScalar(.86+.14*sm(t)));SIM.wt={k:w.k,tag:nameTag(p,w.k,HOV+6)};mark('w',w.k,colOf(p),1)}}
function watchOff(){if(!SIM.wt)return;SIM.wt.tag.off();SIM.wt=null;unmark('w',120)}

/* ---- Den anderen eine Stelle zeigen: lange drücken oder Rechtsklick ---- */
let pgL=0;
pingHook=(px,py)=>{if(GM.mode!=='online'||!S)return false;const g=ground(px,py,3);if(!g)return false;pingAt(g[0],g[1]);return true};
function pingAt(x,z){const n=performance.now();if(n-pgL<500||GM.mode!=='online')return;pgL=n;x=Math.round(x);z=Math.round(z);NET.send({k:'ping',x,z});onPing(S.pl.findIndex(q=>q.id===NET.id),x,z)}
function onPing(p,x,z){if(!S||!S.pl[p]||!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>1e5||Math.abs(z)>1e5)return;const o=SIM.pg||(SIM.pg={}),n=performance.now();if(n-(o[p]||0)<400)return;o[p]=n;const c=colOf(p);AUD.fx('ping');puff(x,z,c,1100);setTimeout(()=>S&&puff(x,z,c,1100),420);const a=attach(el(`<div class="tag ping"><span style="--c:${c};--ci:${inkOn(c)}">${ic('eye')}${nm(p)}</span></div>`),x,16,z,{edge:1});setTimeout(()=>a.off(),2600)}

/* ---- Bildschirm wach halten, Bescheid geben ---- */
let wl=null;async function awake(v){SIM.wake=v;try{if(v&&!wl&&!document.hidden&&navigator.wakeLock){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null});if(!SIM.wake)wl.release()}else if(!v&&wl)await wl.release()}catch{}}
const TITLE=document.title;let blT=0;
const meinZug=()=>{const p=S&&GM.mode==='online'&&S.ph!=='end'?who():-1;return p>=0&&mine(p)&&(!S.sim||S.h[p].ph!=='done')};
function calm(){clearInterval(blT);blT=0;if(document.title!==TITLE)document.title=TITLE}
function nudge(){if(GM.mode!=='online')return;try{navigator.vibrate?.(50)}catch{}if(document.hasFocus()&&!document.hidden||blT)return;let i=0;blT=setInterval(()=>{if(!meinZug())return calm();document.title=++i%2?(S.sim?'Neue Runde!':'Du bist dran!'):TITLE},1100)}
addEventListener('focus',calm);addEventListener('pointerdown',()=>blT&&calm(),true);document.addEventListener('visibilitychange',()=>{if(!document.hidden){calm();if(SIM.wake)awake(true)}});
