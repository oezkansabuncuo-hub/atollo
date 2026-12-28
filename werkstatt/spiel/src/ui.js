/* =====================================================================
   SPIELABLAUF UND ANZEIGE
   S = echter Spielstand, Z = was gerade auf dem Tisch zu sehen ist.
   Jede Aktion kommt in eine Warteschlange und wird der Reihe nach
   vorgeführt. So bleibt jede Wertung nachvollziehbar.
   ===================================================================== */
let S=null;
const GM={mode:null,q:[],run:false,hand:null,ph:'',opts:[],bt:0,skip:null,end:false,auto:null,wait:0};
const el=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild},zz=ms=>new Promise(r=>setTimeout(r,ms));
const pn=(n,a,b)=>`${n} ${n===1?a:b}`,pts=n=>pn(n,'Punkt','Punkte'),colOf=p=>COL[cOf(S||Z,p)],inkOn=c=>{const q=new T.Color(c);return q.r*.3+q.g*.59+q.b*.11>.36?'#1a1410':'#fff'};
const nm=p=>esc((S||Z).pl[p].name),bot=p=>!!S.pl[p].bot,mine=p=>GM.mode==='local'?!bot(p):GM.mode==='online'&&S.pl[p].id===NET.id&&!bot(p);
const solo=()=>GM.mode==='local'?S.pl.filter(p=>!p.bot).length<2:S.pl.filter(p=>p.id===NET.id&&!p.bot).length<2;
// Für wen handelt dieses Gerät gerade? Reihum: wer dran ist. Gleichzeitig: immer die eigene Person (-1 = schaut zu)
const who=()=>S.sim?S.pl.findIndex((_,i)=>mine(i)):S.cur,cardOf=p=>S.sim?S.h[p]?.tile:S.tile,lastOf=p=>S.sim?S.h[p]?.last:S.last;
let toastT=0;function toast(m,ms=2600){const t=$('toast');t.innerHTML=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),ms)}

/* ---- Spieler am Rand ---- */
function drawRail(){const n=S.pl.length,o=S.pl.map((_,i)=>(S.first+i)%n),r=$('rail');r.innerHTML='';r.className=n>6?'voll viele':n>4?'voll':'';o.forEach((p,i)=>{const c=colOf(p),b=el(`<button class="pl" data-p="${p}" style="--c:${c};--ci:${inkOn(c)}"><span class="or num"><b>${i+1}</b>${ic('ok')}</span><span class="nm">${nm(p)}</span><span class="pt num">0</span><span class="fg"></span></button>`);b.onclick=()=>openPlayer(p);r.append(b)});rail()}
const plate=p=>$('rail').querySelector(`[data-p="${p}"]`);
function rail(){Z.pl.forEach((q,p)=>{const b=plate(p);if(!b)return;const sm_=S.sim&&!GM.end,hp=sm_&&S.h[p].ph,act=sm_?p===who():p===Z.cur&&!GM.end;b.classList.toggle('act',act);b.classList.toggle('rdy',hp==='done');const pt=b.querySelector('.pt');if(!pt._run)pt.textContent=q.score;const off=GM.mode==='online'&&!bot(p)&&!NET.isOn(S.pl[p].id);
    b.querySelector('.fg').innerHTML=((S.fl||FL)>7||S.pl.length>6?`<i class="${q.fl?'':'o'}"></i><b class="num">${q.fl}</b>`:Array.from({length:FL},(_,i)=>`<i class="${i<q.fl?'':'o'}"></i>`).join(''))+(RV.rs&&RV.rs.ch&&q.ch!=null?`<span class="ch num">${ic('C')}${q.ch}</span>`:'')+`<span class="st">${off?'getrennt':sm_?({draw:'zieht',place:'überlegt',flag:'setzt Figur',done:'fertig'}[hp]):act?(mine(p)?(solo()?'du bist dran':'ist dran'):bot(p)?'überlegt':'ist dran'):''}</span>`;b.setAttribute('aria-label',`${S.pl[p].name}, ${pts(q.score)}, ${pn(q.fl,'Figur','Figuren')} übrig${act?', am Zug':''}`)})}
function score(p,v,leise){const q=Z.pl[p],a=q.score,b=a+v;q.score=b;const pt=plate(p)?.querySelector('.pt');if(!pt)return;pt._run=1;pt.classList.add('up');let last=a;anim(clamp(v*55,350,900),t=>{const n=Math.round(lerp(a,b,sm(t)));if(n!==last){last=n;leise||AUD.fx('tick',n)}pt.textContent=n},()=>{pt._run=0;pt.textContent=Z.pl[p].score;pt.classList.remove('up')})}

/* ---- Am Brett befestigte Elemente ---- */
const att=new Set();
function attach(e,x,y,z,o={}){const a={e,x,y,z,...o};$('at').append(e);att.add(a);a.off=()=>{att.delete(a);e.remove()};pinAll(true);return a}
let pinK='';
function pinAll(force){const k=[V.x,V.z,V.d,V.yaw,V.p,W,H].map(v=>v.toFixed(2)).join();if(!force&&k===pinK&&!anims.length)return;pinK=k;for(const a of att){const s=screen3(a.x,a.y,a.z);if(a.edge){const w=a.e.firstElementChild.offsetWidth/2||50;if(s[2]>=1){s[0]=W-s[0];s[1]=H}s[0]=clamp(s[0],PAD.l+w+8,W-(PAD.r||58)-w-8);s[1]=clamp(s[1],PAD.t+44,H-PAD.b-12);s[2]=0}const vis=s[2]<1&&s[0]>-60&&s[0]<W+60&&s[1]>-60&&s[1]<H+80;let x=s[0],y=s[1]+(a.dy||0);if(a.clampX){const h=a.e.firstElementChild?.offsetWidth/2||60;x=clamp(x,h+6,W-h-6);y=clamp(y,PAD.t+30,H-PAD.b-10)}a.e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`+(a.sc?` scale(${clamp(620/V.d,.86,1.15).toFixed(2)})`:'');a.e.style.visibility=vis?'':'hidden'}}
// Markierung über jeder Figur, damit man sie auch hinter Häusern sieht
const pins={};
function syncPins(){for(const id in pins)if(!figs[id]||!CFG.owners){pins[id].off();delete pins[id]}if(!CFG.owners||GM.mode==null)return;for(const id in figs)if(!pins[id]){const f=figs[id],c=COL[cOf(Z,f.p)];pins[id]=attach(el(`<div class="pin"><svg viewBox="0 0 20 26"><path d="M10 25C10 25 18.500 15.500 18.500 9.500A8.500 8.500 0 0 0 1.500 9.500C1.500 15.500 10 25 10 25Z" fill="${c}" stroke="#fff" stroke-width="1.600" stroke-opacity=".9"/><g transform="translate(4.600,4.200) scale(.45)" fill="none" stroke="${inkOn(c)}" stroke-width="2.700" stroke-linecap="round" stroke-linejoin="round">${IC[f.kd]}</g></svg></div>`),f.x,pinY(f),f.z,{sc:1})}}
function floater(x,y,z,txt,cls=''){const a=attach(el(`<div class="fl ${cls}"><i>${txt}</i></div>`),x,y,z);setTimeout(()=>a.off(),1250)}

/* ---- Ablagebereich unten rechts ---- */
function pads(){document.documentElement.style.setProperty('--dh',$('dock').offsetHeight+'px');const n0=W<=760||(W/H<1&&W<=900);$('say').style.bottom=n0?($('dock').offsetHeight+16)+'px':'';const n=W<=760||(W/H<1&&W<=900),d=$('dock').getBoundingClientRect(),low=H<=520&&!n;PAD=n?{l:0,r:0,t:UB.an?$('ub').getBoundingClientRect().bottom+6:92,b:d.height+18}:{l:low?170:236,r:low?210:320,t:20,b:low?20:70};if(!n&&typeof sheets!=='undefined'&&sheets.some(q=>q.v.classList.contains('side')))PAD.r=Math.max(PAD.r,Math.min(488,W*.45));
  // Ansage und Abrechnung sitzen mittig im freien Platz neben dem Ablagebereich
  const Y=$('say').style,B=$('bill').style;if(n){Y.left=B.left='50%';Y.maxWidth='';B.width=''}else{const a=low?W-210-16:W-332-12,bw=Math.min(468,a-12);Y.left=(PAD.l+a)/2+'px';Y.maxWidth=Math.min(560,a-PAD.l-16)+'px';B.width=bw+'px';B.left=Math.min(W/2,a-bw/2)+'px'}
  const p=$('pv').getBoundingClientRect(),s=Math.min(p.width,p.height*1.25);pvRect={x:p.left+(p.width-s)/2,y:p.top,w:s,h:p.height,r:12};const q=$('dock').style,z=1.5;q.setProperty('--hx',(pvRect.x-d.left+z)+'px');q.setProperty('--hy',(pvRect.y-d.top+z)+'px');q.setProperty('--hw',(s-2*z)+'px');q.setProperty('--hh',(p.height-2*z)+'px');q.setProperty('--hole',svgU(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s-2*z} ${p.height-2*z}"><rect width="100%" height="100%" rx="11"/></svg>`))}
function leftN(){$('left').onclick=openStapel;const p=S.sim?who():-1,n=S.sim?S.rds-S.rd+(p>=0&&S.h[p].ph==='draw'?1:0):Z.deck;$('left').innerHTML=S.sim?`Runde <b class="num r">${S.rd}</b> von ${S.rds}`:`<b class="num">${n}</b>${n===1?'Karte übrig':'Karten übrig'}`;const c=$('deck').querySelectorAll('.cb');c[0].style.visibility=n>2?'':'hidden';c[1].style.visibility=n>1?'':'hidden';c[2].style.visibility=n>0?'':'hidden'}
function acts(...b){const a=$('acts');a.innerHTML='';b.filter(Boolean).forEach(([t,f,c='go',i,dis])=>{const q=el(`<button class="${c}" ${dis?'disabled':''}>${i?ic(i):''}<span>${t}</span></button>`);q.onclick=()=>{AUD.fx('ui');f()};a.append(q)});if(GM.mode)pads()}
const say=(b='',t='',fc='')=>{$('say').innerHTML=(b?`<b>${b}</b>`:'')+(t?`<span>${t}</span>`:'')+(fc?`<div>${fc}</div>`:'')};
const turnBtns=v=>{$('rl').disabled=$('rr').disabled=!v};
function deckVis(v){$('deck').style.visibility=v?'':'hidden';$('dock').classList.toggle('see',!v)}

/* ---- Karte ziehen, drehen, ablegen ---- */
async function flyCard(){const n=Z.deck>=0,b=$('deck').querySelector('button').getBoundingClientRect(),p=pvRect,f=el('<div class="fly"><i class="cb" style="position:static;display:block"></i></div>'),c=f.firstElementChild;if(!n||!CFG.motion){pvAl=1;pvSq=1;return}
  const s=b.width;c.style.width=c.style.height=s+'px';document.body.append(f);const x0=b.left,y0=b.top,x1=p.x+p.w/2-s/2,y1=p.y+p.h/2-s/2,k=Math.min(p.w,p.h)*.94/s;AUD.fx('draw');
  await new Promise(r=>anim(430,t=>{const e=sm(t),lift=Math.sin(t*Math.PI)*46;f.style.transform=`translate(${lerp(x0,x1,e)}px,${lerp(y0,y1,e)-lift}px)`;c.style.transform=`rotate(${lerp(0,-4,Math.sin(t*Math.PI))}deg) scale(${lerp(1,k,e)}) rotateY(${t>.62?(t-.62)/.38*90:0}deg)`},r));f.remove();AUD.fx('flip');pvAl=1;await new Promise(r=>anim(230,t=>{pvSq=Math.sin(t*Math.PI/2)},r));pvSq=1}
const nearR=(L,r)=>[0,1,3,2].map(i=>(r+i)%4).find(q=>L.includes(q));
function slots(){const h=GM.hand;if(!h)return setSlots([]);setSlots(Object.keys(h.L).map(k=>[k,k===h.k?2:h.L[k].includes(h.r)?1:0]))}
let fcR=[],tb=[];
function clearHold(){dropHold();watchOff();tb.forEach(a=>a.off());tb=[];fcR.forEach(h=>h.kill(160));fcR=[]}
function choose(k,r,quiet){const h=GM.hand;if(!h||!h.L[k])return;const L=h.L[k],nr=r??nearR(L,h.r),turn=h.k===k&&nr!==h.r?nr-h.r:0;h.k=k;h.r=nr;clearHold();const c0=cardOf(who()),o=holdTile(k,{d:c0.d,t:c0.t,r:nr});see({k,r:nr});if(turn&&CFG.motion){const d=(((turn+1)%4+4)%4-1)*Math.PI/2;anim(170,t=>{o.g.rotation.y=d*(1-sm(t))})}else if(!quiet)anim(200,t=>{o.g.scale.setScalar(.86+.14*sm(t))});
  if(!quiet)AUD.fx(turn?'rot':'pick');turnPreview(nr);slots();const[x,y]=xy(k),n=L.length>1,c=Math.cos(V.yaw),s=Math.sin(V.yaw),at=(u,v)=>[x*100+u*c+v*s,y*100-u*s+v*c];
  const mk=(u,v,i,f,l,cl='')=>{const[X,Y]=at(u,v),e=el(`<div class="turn"><button class="${cl}" aria-label="${l}">${ic(i)}</button></div>`);e.firstElementChild.onclick=f;tb.push(attach(e,X,HOV+4,Y))};
  const u1=2*goal.d*Math.tan(cam.fov*Math.PI/360)/H*31,ou=Math.max(74,50+u1),ov=Math.max(74,50+u1/Math.max(.4,Math.cos(goal.p)));if(n){mk(-ou,8,'ccw',()=>turn_(-1),'Nach links drehen');mk(ou,8,'cw',()=>turn_(1),'Nach rechts drehen')}mk(0,ov,'ok',putDown,'Hier ablegen','y');turnBtns(n);
  acts(['Hier ablegen',putDown,'go'],['Anderer Platz',unchoose,'sub']);forecast();if(CFG.follow)bringIn(k)}
function unchoose(){const h=GM.hand;if(!h||h.k==null)return;h.k=null;clearHold();see(null);slots();turnBtns(true);placeActs();sayPlace();AUD.fx('lift')}
// Neonstadt: mit einem Chip die gezogene Karte tauschen
function placeActs(){const n=S.rule==='chips'?S.pl[who()].ch:0;acts(['Platz wählen',()=>{},'go',null,true],n?[`Tauschen (${pn(n,'Chip','Chips')})`,swapCard,'sub','C']:null)}
function swapCard(){if(!GM.hand||GM.run||GM.pend)return;clearHold();see(null);GM.hand=null;setSlots([]);turnBtns(false);acts();order({t:'chip'})}
function turn_(d){const h=GM.hand;if(!h)return;if(h.k!=null){const L=h.L[h.k];if(L.length<2){AUD.fx('no');toast('Hier passt die Karte nur so.',1500);return}let r=h.r;do r=(r+d+4)%4;while(!L.includes(r));choose(h.k,r)}else{h.r=(h.r+d+4)%4;turnPreview(h.r);AUD.fx('rot');slots();const n=Object.values(h.L).filter(L=>L.includes(h.r)).length;sayPlace(n)}}
function sayPlace(n){const h=GM.hand;const a=Object.keys(h.L).length;say(solo()?'Wohin damit?':`${nm(who())}: Wohin damit?`,n===0?'So gedreht passt sie nirgends. Dreh weiter oder tippe einen Platz an, dann dreht sie sich passend.':`Tippe einen leuchtenden Platz an. ${a===1?'Es gibt nur einen.':`Es gibt ${a} Möglichkeiten.`}`,bauHinweis(cardOf(who())))}
// Liegt ein Palast oder Rasthaus auf der gezogenen Karte, steht gleich dabei, was das heißt
const bauHinweis=c=>c&&c.t===3?`<span class="fc">${ic('P')}Palast: 3 Punkte je Karte, nur wenn die Insel fertig wird</span>`:c&&c.t===4?`<span class="fc">${ic('T')}Rasthaus: 2 Punkte je Karte, nur wenn die Brücke fertig wird</span>`:'';
// Vorschau auf die Wertung, bevor man ablegt
function forecast(){const h=GM.hand,me=who(),c0=cardOf(me),L=foresee(S,h.k,h.r,c0),tz=S.tz&&S.tz.find(z=>z.k===h.k),gold=tz?`<span class="fc">${ic('S')}Tempelschatz, ${pts(tz.v)} für ${solo()?'dich':nm(me)}</span>`:'';if(!L.length&&tz){say('Passt!','Hier liegt ein Schatz:',gold);return}if(!L.length){say('Passt!','Hier wird noch nichts fertig.');return}
  const T2={...S.tiles,[h.k]:{d:c0.d,t:c0.t,r:h.r,f:null}};L.forEach(f=>fcR.push(region(T2,f.F.ids,f.k,f.w.length?f.w.map(colOf):'#ffffff',{a:.8})));
  say('Passt!',`Damit wird fertig${mult(S)>1?', doppelt gezählt':''}:`,L.map(f=>f.w.length?`<span class="fc">${f.w.map(p=>`<i class="sw" style="--c:${colOf(p)}"></i>`).join('')}${NAME[f.k]}, ${pts(f.v)} für ${f.w.map(p=>p===me&&solo()?'dich':nm(p)).join(' und ')}</span>`:`<span class="fc">${NAME[f.k]}, bringt ${f.v}, wenn du eine Figur draufstellst</span>`).join('')+gold)}
function putDown(){const h=GM.hand;if(!h||h.k==null||GM.run)return;const a={t:'place',k:h.k,r:h.r};GM.hand=null;tb.forEach(q=>q.off());tb=[];fcR.forEach(q=>q.kill(160));fcR=[];setSlots([]);turnBtns(false);acts();order(a)}

/* ---- Aktionen auslösen ---- */
function order(a){const p=who(),n=S.sim?S.h[p].n:S.n;GM.ph='';if(GM.mode==='online'&&!NET.host){GM.wait=performance.now();GM.pend={p,a,n};NET.act(p,a,n);return}GM.want=a;if(!commit(p,a))refused()}
function commit(p,a){const n=S.n;if(!step(p,a))return false;if(GM.mode==='online'&&NET.host)NET.spread(p,a,n,stamp(S));keep();return true}
// Eine gültige Aktion ausführen und vorführen (reihum: der Reihe nach, gleichzeitig: sofort)
function step(p,a){const h=S.sim&&S.h[p],t=h?h.tile&&{...h.tile}:S.tile&&{...S.tile},k0=h?h.last:null,rd=S.rd,tn=S.tn;if(!act(S,p,a))return false;if(!S.sim&&S.tn!==tn)clock(null);if(S.sim)simShow({p,a,t,k0,rd,ev:S.log.slice(S.ev),we:S.we||[],rs:ruleState(S)});else enq(p,a,t);return true}
function enq(p,a,t){GM.q.push({p,a,t:t||null,ph:S.ph,cur:S.cur,tn:S.tn,tile:S.tile&&{...S.tile},deck:S.deck.length,msg:S.msg,ev:S.log.slice(S.ev),we:S.we||[],rs:ruleState(S)});pump()}
const keep=()=>{if(GM.mode==='local'){if(S.ph==='end')store.del('runde');else store.set('runde',{S,at:Date.now()})}else if(GM.mode==='online'&&NET.host)store.set('leitung',{code:NET.code,S,room:NET.room,q:NET._seq,at:Date.now()})};
async function pump(){if(GM.run)return;GM.run=true;const id=GM.game;controlsOff();while(GM.q.length&&GM.game===id){const s=GM.q.shift();try{await show(s,GM.q.length>2||document.hidden)}catch(e){console.error(e)}}if(GM.game!==id)return;GM.run=false;settle()}
function controlsOff(){GM.ph='';clearTimeout(GM.bt);GM.hand=null;GM.opts.forEach(a=>a.off());GM.opts=[];turnBtns(false);setSlots([]);acts();clearInfo()}

/* ---- Vorführen ---- */
async function show(s,fast){const{p,a}=s,me=mine(p);if(me&&LATE[a.x])toast(LATE[a.x],2600);
  if(a.t==='chip'){AUD.fx('chip');Z.pl[p].ch=s.rs.ch[p];rail();drawRule()}
  if(a.t==='draw'||a.t==='chip'){for(const m in marks)unmark(m,900);Z.deck=s.deck;leftN();if(s.msg==='skip')toast('Eine Karte passte nirgends mehr und kommt aus dem Spiel.');
    if(s.tile){Z.tile=s.tile;pvAl=0;pvSq=0;deckVis(true);setPreview(s.tile);turnPreview(0,true);if(!fast)await flyCard();pvAl=1;pvSq=1;deckVis(false)}
    if(s.ev.length||s.ph==='end')await finale(s.ev,fast);return}
  if(a.t==='place'){const t={d:s.t.d,t:s.t.t,r:a.r},k=a.k,[x,y]=xy(k);turnPreview(a.r);
    if(!fast){const own=hold&&hold.k===k&&hold.t.r===a.r;if(!own){clearHold();if(CFG.follow&&!inView(k,80)){goal.x=lerp(goal.x,x*100,.85);goal.z=lerp(goal.z,y*100,.85);clampCam()}const h=holdTile(k,t);h.busy=true;await new Promise(r=>anim(420,q=>{const e=1-Math.pow(1-q,3);h.g.position.y=lerp(120,HOV,e);h.g.scale.setScalar(lerp(.7,1,e))},r));await zz(120)}
      const h=hold;h.busy=true;const y0=h.g.position.y;await new Promise(r=>anim(190,q=>{h.g.position.y=y0*(1-q*q)},r))}
    Z.tiles[k]={...t,f:null};Z.last=k;Z.tile=null;syncTiles();clearHold();setPreview(null);pvAl=0;deckVis(true);if(!fast){AUD.fx('place');bump(2.2);puff(x*100,y*100,me?null:colOf(p));if(!me)mark('n'+k,k,colOf(p),0,.85);await zz(me?60:260)}return}
  if(a.t==='undo'){const k=Z.last;unmark('n'+k);delete SIM.seen[p];delete Z.tiles[k];Z.last=null;Z.tile=s.tile;syncTiles();setPreview(s.tile);pvAl=1;pvSq=1;deckVis(false);AUD.fx('undo');return}
  if(a.t==='flag'){const k=Z.last;
    if(a.s!=null&&k){Z.tiles[k].f={s:a.s,p};Z.pl[p].fl--;rail();const f=addFig(k,a.s,p);if(!fast){f.busy=true;AUD.fx('lift');await new Promise(r=>anim(360,q=>{const e=q*q;f.m.position.y=f.y+70*(1-e);f.m.rotation.y=f.yaw+(1-q)*2.2;shadowDirty=true},r));f.busy=false;f.m.position.y=f.y;AUD.fx('figure',f.kd);const m=f.m;anim(220,q=>{const w=Math.sin(q*Math.PI);const g=FSC*figK;m.scale.set(g*(1+w*.12),g*(1-w*.16),g*(1+w*.12));shadowDirty=true});syncPins();await zz(me?240:340)}else syncPins()}
    const now=s.ev.filter(e=>!e.e&&'IRLW'.includes(e.k)),end=s.ev.filter(e=>e.e);for(const e of now)await award_(e,fast);if(s.rs)await ruleShow(s.we,s.rs,s.ev.filter(e=>e.k==='S'),fast);
    Z.cur=s.cur;Z.tn=s.tn;if(s.ph==='end')await finale(end,fast);else{rail();if(!fast&&now.length)await zz(120)}}}
// Staubring beim Aufsetzen einer Karte
function puff(x,z,col,ms=520){const g=new T.PlaneGeometry(230,230).rotateX(-Math.PI/2),m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},c:{value:col?vivid(col).multiplyScalar(1.5):C3(Wd.id==='neon'?'#19d8ff':Wd.id==='ice'?'#e8f2ff':Wd.id==='tokyo'?'#ffd8e2':'#cdb48c',Wd.id==='neon'?2:.55)}},vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float t;uniform vec3 c;varying vec2 v;void main(){vec2 a=abs(v);float d=max(a.x,a.y)*.55+length(v)*.45,r=.42+.5*t;float k=smoothstep(.16*(1.2-t),0.,abs(d-r))*(1.-t)*(1.-t);gl_FragColor=vec4(c,k*.75);}'}));m.position.set(x,-9.5,z);m.renderOrder=4;if(ms>700){m.material.depthTest=false;m.renderOrder=9}ovG.add(m);anim(ms,t=>{m.material.uniforms.t.value=t},()=>{ovG.remove(m);g.dispose();m.material.dispose()})}

/* ---- Wertung: Rechnung Zeile für Zeile, dazu das Gebiet auf dem Brett ---- */
const WORT={karten:n=>pn(n,'Karte','Karten'),truhen:n=>pn(n,'Truhe','Truhen'),inseln:n=>pn(n,'fertige Insel','fertige Inseln')+' am Ufer',turm:()=>'Turm, ringsum alle 8 Felder belegt',schatz:n=>pn(n,'Tempelschatz','Tempelschätze'),chips:n=>pn(n,'Chip','Chips')+' übrig'};
const formel=e=>e.k==='S'?'genau dort angelegt':!e.v&&(e.pal||e.gast)?'nicht fertig geworden, deshalb keine Punkte':e.l.length?e.l.map(l=>l[2]==='turm'?'Turm ringsum zugebaut':`${WORT[l[2]](l[0])} × ${l[1]}`).join(' + ')+(e.x?` = ${e.v/e.x}, im Polarlicht doppelt = ${e.v}`:` = ${e.v}`):'0';
function warum(e){const c=Object.keys(e.c).length,n=e.k;let a='';if(n==='C')return'Jeder Chip, der am Schluss übrig ist, zählt 1 Punkt.';if(e.x)a='Im Polarlicht zählt alles doppelt. ';
  if(!c)return`Hier stand keine Figur, deshalb bekommt niemand die ${pts(e.v)}.`;
  if(!e.v&&e.pal)return'Auf dieser Insel steht ein Palast. Dann zählt sie nur, wenn sie fertig wird.';if(!e.v&&e.gast)return'An dieser Brücke steht ein Rasthaus. Dann zählt sie nur, wenn sie fertig wird.';
  if(!e.v)return n==='W'?'Fischer zählen am Schluss nur fertige Inseln am Ufer. Hier gab es keine.':'Dafür gibt es keine Punkte.';
  if(c>1)a+=e.w.length>1?'Gleich viele Figuren: '+(e.w.length===2?'Beide':'Alle')+' bekommen die vollen Punkte. ':`${nm(e.w[0])} hat hier die meisten Figuren und bekommt alles. `;
  if(e.pal)return a+'Mit Palast zählt eine fertige Insel 3 je Karte und 3 je Truhe.';if(e.gast)return a+'Mit Rasthaus zählt eine fertige Brücke 2 je Karte.';
  if(n==='I')return a+(e.e?'Unfertige Inseln zählen nur 1 je Karte und 1 je Truhe.':'Fertige Inseln zählen 2 je Karte und 2 je Truhe.');
  if(n==='R')return a+(e.e?'Auch unfertige Brücken zählen 1 je Karte.':'Brücken zählen 1 je Karte.');
  if(n==='L')return a+(e.e?'Der Turm war noch nicht ganz umbaut: 2 je belegter Karte.':`Ein fertiger Leuchtturm bringt ${LIGHT}.`);
  return a+(e.e?'Fischer zählen am Schluss 3 je fertiger Insel am Ufer.':'Fertige Gewässer zählen 1 je Karte und 3 je fertiger Insel am Ufer.')}
const mitB=e=>e.pal?' mit Palast':e.gast?' mit Rasthaus':'';
const titel=e=>e.k==='S'?'Tempelschatz':e.k==='C'?'Übrige Chips':e.e?({I:`Insel${mitB(e)}, nicht fertig`,R:`Brücke${mitB(e)}, nicht fertig`,L:'Leuchtturm, nicht fertig',W:'Fischer am Schluss'}[e.k]):({I:`Insel${mitB(e)} fertig`,R:`Brücke${mitB(e)} fertig`,L:'Leuchtturm fertig',W:'Gewässer fertig'}[e.k]);
function billHtml(e,why=true){const P=Object.keys(e.c).map(Number).sort((a,b)=>e.c[b]-e.c[a]);
  return`<header>${ic(e.k)}<h3>${titel(e)}</h3><span class="sum num">${e.v}</span></header><table class="num">${e.l.map(l=>`<tr class="w"><td>${WORT[l[2]](l[0])}</td><td>${l[2]==='turm'?'':'× '+l[1]}</td><td>${l[0]*l[1]}</td></tr>`).join('')}${e.x?`<tr class="w"><td>Polarlicht</td><td>× ${e.x}</td><td>${e.v}</td></tr>`:''}</table>
  <div class="who">${P.map(p=>`<div class="${e.w.includes(p)?'':'lo'}"><i class="sw" style="--c:${colOf(p)}"></i><span>${nm(p)}, ${pn(e.c[p],'Figur','Figuren')}</span><b>${e.w.includes(p)?'+'+pts(e.v):e.v?'geht leer aus':'0 Punkte'}</b></div>`).join('')||'<div class="lo"><span>Niemand stand hier</span><b>keine Punkte</b></div>'}</div>${why?`<p class="why">${warum(e)}</p>`:''}${CFG.explain==='warten'?'<p class="why nx">Tippen zum Weiterspielen</p>':''}`}
// Figuren kehren zu ihren Leuten zurück
function flyHome(e,fast,gap=70){if(e.e)return 0;const B=e.f.map(f=>figs[f.k+'|'+f.s]).filter(Boolean);for(const f of e.f){Z.pl[f.p].fl++;const t=Z.tiles[f.k];if(t)t.f=null}if(fast){syncFigs();syncPins();return 0}if(!B.length)return 0;AUD.fx('back');
  B.forEach((f,i)=>{f.busy=true;delete figs[f.id];const y0=f.y;setTimeout(()=>anim(560,t=>{f.m.position.y=y0+Math.pow(t,1.7)*150;f.m.rotation.y=f.yaw+t*5;f.m.scale.setScalar(FSC*figK*(1-Math.pow(t,3)));shadowDirty=true},()=>{figG.remove(f.m);shadowDirty=true}),i*gap)});syncPins();return B.length}
const featAt=e=>{const[k,s]=e.at.split('|');return s!=null&&Z.tiles[k]?feat(Z,k,+s):null};
const centerOf=F=>{let x=0,z=0,n=0;for(const k of F.tiles){const p=xy(k);x+=p[0]*100;z+=p[1]*100;n++}return[x/n,z/n]};
async function award_(e,fast){const F=featAt(e),any=Object.keys(e.c).length;
  const give=()=>{for(const p of e.w)score(p,e.v)};
  if(e.k==='C'&&!fast){say('Übrige Chips',`${nm(e.w[0])}: ${pts(e.v)}`);give();await zz(650);return}
  if(fast||!F){give();flyHome(e,1);rail();return}
  if(!any&&CFG.explain==='kurz'){const h=region(Z.tiles,F.ids,e.k,'#ffffff',{a:.6});toast(`${titel(e)}, aber niemand stand dort.`,1700);AUD.fx('nopts');await zz(900);h.kill();return}
  const col=e.w.length?e.w.map(colOf):'#dfe6ee',ks=[...F.tiles];
  const b=$('bill');b.innerHTML=billHtml(e,CFG.explain!=='kurz')+(CFG.explain==='warten'?'':'<i class="tm"></i>');b.classList.add('on');say();const pb=PAD.b;PAD.b=Math.max(pb,b.offsetHeight+34);if(CFG.follow)focusTiles(ks);PAD.b=pb;dimTo(.42);AUD.duck(.5,2);let skip=false,wake=null;const go=()=>{skip=true;wake&&wake()};b.onclick=go;GM.skip=go;
  const sp=e.e?.55:1,nap=ms=>skip?Promise.resolve():new Promise(r=>{const t=setTimeout(r,ms*sp);wake=()=>{clearTimeout(t);r()}});
  const H1=[region(Z.tiles,F.ids,e.k,col,{a:1})];AUD.fx(!any||!e.v?'nopts':e.k==='L'&&!e.e?'light':'close');await nap(420);
  // Jede Zeile der Rechnung wird auf dem Brett vorgezählt
  const rows=[...b.querySelectorAll('table tr')];for(let i=0;i<e.l.length;i++){const[n,je,w]=e.l[i];rows[i]?.classList.remove('w');let P=[];
    if(w==='karten')P=ks.map(k=>[xy(k)[0]*100,xy(k)[1]*100]);if(w==='truhen')P=[...F.ids].map(q=>q.split('|')[0]).filter((k,j,a)=>truhe(Z.tiles[k])&&a.indexOf(k)===j).map(k=>[xy(k)[0]*100+14,xy(k)[1]*100+14]);if(w==='turm'){const[x,y]=xy(F.at.split('|')[0]);P=[[x*100,y*100]]}
    if(w==='inseln'){const seen=new Set();for(const id of F.adj){if(seen.has(id))continue;const[k,s]=id.split('|'),I=feat(Z,k,+s);I.ids.forEach(q=>seen.add(q));if(!I.open){P.push(centerOf(I));H1.push(region(Z.tiles,I.ids,'I','#ffe2a0',{a:.55}))}}}
    const gap=clamp(1100/Math.max(1,P.length),45,190);for(const[x,z]of P){if(skip)break;floater(x,14,z,'+'+je,(w==='truhen'||w==='turm'?'g ':'')+(w==='turm'?'big':''));AUD.fx('tick',P.length);await nap(gap)}await nap(170)}
  rows.forEach(r=>r.classList.remove('w'));give();
  if(flyHome(e,0,skip?0:70))await nap(420);
  rail();const ms=CFG.explain==='kurz'?900:any?clamp(1500+e.l.length*350+(Object.keys(e.c).length>1?900:0),1700,3400):2100;
  if(CFG.explain==='warten'){if(!skip)await new Promise(r=>{wake=r;if(skip)r()})}else{const tm=b.querySelector('.tm');if(tm&&!skip){tm.style.transition=`transform ${ms*sp}ms linear`;requestAnimationFrame(()=>tm.style.transform='scaleX(0)')}await nap(ms)}
  H1.forEach(h=>h.kill());dimTo(0);b.classList.remove('on');b.onclick=null;GM.skip=null;await zz(skip?90:190)}
async function finale(ev,fast){GM.end=true;Z.ph='end';controlsOff();say();rail();if(!fast&&ev.length){say('Schlusswertung','Jetzt zählen noch alle Figuren, die auf dem Brett stehen.');AUD.mood(.2);frameBox(boardBox());await zz(1500);say()}GM.rush=false;if(!fast&&ev.length>1)acts(['Schlusswertung überspringen',()=>{GM.rush=true;acts();GM.skip&&GM.skip()},'go']);for(const e of ev)await award_(e,fast||GM.rush);acts();S.pl.forEach((q,i)=>{Z.pl[i].score=q.score});rail();if(!fast)await zz(300)}

/* ---- Wer ist jetzt dran? ---- */
const waitFor=p=>say(bot(p)?`${nm(p)} überlegt`:`${nm(p)} ist dran`,away([p]).trim());
function settle(){if(!S)return;if(S.sim)return settleSim();rail();if(S.ph==='end'){GM.end=true;return showEnd()}const p=S.cur,left=S.deck.length/S.len;AUD.mood(1-left*.7);
  roundClock();
  if(!mine(p)){const h=auto(p);waitFor(p);acts([bot(p)?'Computer ist am Zug':'Bitte warten',()=>{},'go',null,true]);deckVis(S.ph!=='place');
    if(S.ph==='place'&&SIM.seen[p]&&!bot(p))watch(p);if(h&&boss())GM.bt=setTimeout(()=>auto(p)&&botAct(p),(S.ph==='draw'?340:S.ph==='place'?460:260)*clamp(2/S.pl.filter(q=>q.bot).length,.5,1));return}
  if(S.ph==='draw'){const nt=GM.lastTurn!==S.tn;GM.lastTurn=S.tn;askDraw(p,nt)}if(S.ph==='place')askPlace(p);if(S.ph==='flag')askFlag(p)}
/* Die drei Fragen an eine Person. Beide Spielweisen benutzen sie. */
function askDraw(p,nt){GM.ph='draw';if(nt){AUD.fx('turn');nudge();if(CFG.follow&&performance.now()-camFree>1500)frameBox(boardBox(),{min:560})}
    say(S.sim?`Runde ${S.rd} von ${S.rds}`:solo()?'Du bist dran':`${nm(p)} ist dran`,'Zieh eine Karte vom Stapel.');acts(['Karte ziehen',drawCard,'go']);deckVis(true)}
function askPlace(p){GM.ph='place';GM.hand={r:0,k:null,L:legal(S,cardOf(p))};turnPreview(0);deckVis(false);slots();turnBtns(true);placeActs();sayPlace();if(CFG.follow){const ks=Object.keys(GM.hand.L);if(!ks.every(k=>inView(k,46)))frameBox(boardBox(ks),{min:560})}if(Object.keys(GM.hand.L).length===1&&GM.hand.L[Object.keys(GM.hand.L)[0]].length===1)choose(Object.keys(GM.hand.L)[0],null,true)}
function askFlag(p,again){GM.ph='flag';const O=flagOpts(S,p),lk=lastOf(p),back=canUndo(S,p)?['Zurück',undo,'sub','undo']:null;GM.fo=O.join()+!!back;deckVis(true);GM.opts.forEach(a=>a.off());GM.opts=[];clearTimeout(GM.bt);
    if(!O.length){say(S.pl[p].fl<1?'Keine Figur mehr übrig':'Alles schon besetzt',S.pl[p].fl<1?'Sobald ein Gebiet fertig wird, kommen Figuren zurück.':'Auf jedem Gebiet dieser Karte steht schon jemand.');acts([S.sim?'Fertig':'Zug beenden',()=>order({t:'flag',s:null}),'go'],back);GM.bt=setTimeout(()=>{if(GM.ph==='flag')order({t:'flag',s:null})},2300);return}
    say(solo()?'Figur aufstellen?':`${nm(p)}: Figur aufstellen?`,`Du hast noch ${pn(S.pl[p].fl,'Figur','Figuren')}.`);acts(['Ohne Figur weiter',()=>order({t:'flag',s:null}),'go'],back);if(CFG.follow&&!again){const[x,y]=xy(lk),q=W/H<1,m=O.length>4?.86:1;frameBox([x*100-50,x*100+50,y*100-50,y*100+50],{min:(q?330:440)*m,max:(q?370:Math.min(560,Math.max(440,goal.d)))*m,keepYaw:1})}
    O.forEach((s,i)=>{const f=figPos(lk,s),w=figWorth(S,s,lk),e=el(`<div class="op"><button class="${w.open?'':'now'}" style="animation-delay:${i*50}ms">${ic(w.k)}<span>${NAME[w.k]}<small>${w.open?(w.now?`bisher ${pts(w.now)} wert`:'noch nichts wert'):`gibt sofort ${pts(w.v)}`}</small></span></button></div>`),b=e.firstElementChild;let h=null;
      const on=()=>{if(!h)h=region(Z.tiles,feat(Z,lk,s).ids,w.k,colOf(p),{a:.9,in:160})},off=()=>{if(h){h.kill(180);h=null}};b.onpointerenter=on;b.onfocus=on;b.onpointerleave=off;b.onblur=off;b.onclick=()=>{off();if(GM.ph!=='flag')return;order({t:'flag',s})};const a=attach(e,f.x,f.y+16,f.z,{clampX:1,key:i}),o0=a.off;a.off=()=>{off();o0()};GM.opts.push(a)});spread()}
// Figurenknöpfe auseinanderschieben, falls sie sich überdecken
function spread(){const A=GM.opts.filter(a=>att.has(a));A.forEach(a=>a.dy=0);for(let n=0;n<8;n++){let hit=false;const B=A.map(a=>{const s=screen3(a.x,a.y,a.z),w=(a.e.firstElementChild.offsetWidth||150)/2;return{a,x:clamp(s[0],w+6,W-w-6),y:s[1]+a.dy,w}});for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const p=B[i],q=B[j],ox=p.w+q.w+6-Math.abs(p.x-q.x),oy=60-Math.abs(p.y-q.y);if(ox>0&&oy>0){hit=true;const d=p.y<=q.y?1:-1;p.a.dy-=d*oy/2;q.a.dy+=d*oy/2;p.y-=d*oy/2;q.y+=d*oy/2}}if(!hit)break}pinAll(true)}
function drawCard(){if(GM.ph!=='draw'||GM.run)return;order({t:'draw'})}
function undo(){if(GM.ph!=='flag'||GM.run||!canUndo(S,who()))return;clearTimeout(GM.bt);order({t:'undo'})}
function botAct(p){if(!S||S.sim||S.cur!==p||GM.run||S.ph==='end')return;if(S.ph==='draw')return commit(p,{t:'draw'});if(S.ph==='place'){const m=botMove(S,p);GM.bm=m;return commit(p,{t:'place',k:m.k,r:m.r})}let s=GM.bm&&GM.bm.k===S.last?GM.bm.s:null;GM.bm=null;if(s!=null&&!flagOpts(S,p).includes(s))s=null;commit(p,{t:'flag',s})}

/* ---- Gebiet antippen und nachsehen ---- */
let info=null;
function clearInfo(){if(!info)return;info.h.kill();info.e.remove();setGaps(null);info=null}
function look_(px,py){const q=regAt(px,py);if(info&&q&&info.F.ids.has(q.k+'|'+q.s)||!q){clearInfo();return}clearInfo();const I=inspect(Z,q.k,q.s),F=I.F,w=I.w,own=w.length?w.map(nm).join(' und '):'niemandem';AUD.fx('ui');
  const h=region(Z.tiles,F.ids,I.k,w.length?w.map(colOf):'#ffffff',{a:.95});setGaps(F);const D_=[];
  if(I.k==='I'){D_.push(['Karten',I.n]);if(I.tr)D_.push(['Truhen',I.tr])}if(I.k==='R')D_.push(['Karten',I.n]);if(I.k==='L')D_.push(['Felder ringsum belegt',`${I.n-1} von 8`]);if(I.k==='W'){D_.push(['Karten',I.n]);D_.push(['Fertige Inseln am Ufer',I.sh[0]]);if(I.sh[1])D_.push(['Unfertige Inseln am Ufer',I.sh[1]])}
  if(F.pal)D_.push(['Palast','3 je Karte, nur fertig']);if(F.gast)D_.push(['Rasthaus','2 je Karte, nur fertig']);
  if(I.k!=='L')D_.push(['Offene Stellen',I.open]);D_.push(['Gehört',own]);if(I.open){D_.push(['Bei Spielende wert',I.now.v]);D_.push([I.k==='L'?'Fertig wert':'Jetzt fertig wert',I.goal])}
  const c=Object.keys(I.c).length>1?Object.keys(I.c).map(p=>`${nm(+p)} ${I.c[p]}`).join(', '):'';
  const e=el(`<div id="info" class="pan hit"><h3>${ic(I.k)}${NAME[I.k]}${I.open?'':', fertig'}</h3><dl class="num">${D_.map(d=>`<dt>${d[0]}</dt><dd>${d[1]}</dd>`).join('')}</dl>${c?`<p>Figuren: ${c}. Wer die meisten hat, bekommt alles.</p>`:!w.length&&I.open?'<p>Hier steht noch niemand. Nur wer eine Figur hat, bekommt Punkte.</p>':''}</div>`);$('hud').append(e);const r=e.getBoundingClientRect();let x=px+18,y=py-r.height/2;if(x+r.width>W-PAD.r-8)x=px-r.width-18;e.style.left=clamp(x,8,W-r.width-8)+'px';e.style.top=clamp(y,PAD.t+4,Math.max(PAD.t+4,H-PAD.b-r.height-4))+'px';info={e,h,F}}

/* ---- Eingaben auf dem Brett ---- */
tapHook=(x,y)=>{if(!S||GM.mode==null)return;if(GM.skip){GM.skip();return}if(GM.ph==='place'&&GM.hand){const h=GM.hand;for(const hh of[HOV,-11,0]){const k=cellAt(x,y,hh);if(k&&h.L[k]){if(h.k===k){putDown();return}choose(k);return}}if(h.k!=null){unchoose();return}}look_(x,y)};
hovHook=(x,y)=>{if(!S||GM.ph!=='place'||!GM.hand){return}const h=GM.hand;const k=cellAt(x,y,-11);$('c').style.cursor=k&&h.L[k]?'pointer':'';if(h.k!=null||!slotK.length)return;if(k!==h.hv){h.hv=k;const a=slotM.geometry.attributes.o;slotK.forEach((q,i)=>a.setW(i,q===k?2:h.L[q].includes(h.r)?1:0));a.needsUpdate=true}};
handHook=()=>{if(info)clearInfo()};
function mainKey(){if(GM.skip)return GM.skip();if(GM.ph==='draw')return drawCard();if(GM.ph==='place'&&GM.hand){if(GM.hand.k!=null)return putDown();return}if(GM.ph==='flag')return order({t:'flag',s:null})}
addEventListener('keydown',e=>{if(e.target.matches?.('input')||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
  if(k==='escape'){if(closeTop())return;if(info)return clearInfo();if(UB.an&&GM.hand?.k==null)return ueberblick(false);if(GM.hand?.k!=null)return unchoose();if(GM.ph==='flag')return undo();return}
  if(document.querySelector('.veil.on')||GM.mode==null)return;const s=(f)=>{e.preventDefault();f()};
  if(k===' '||k==='enter'){if(e.target.closest?.('button')&&e.target.closest('#acts,#at'))return;return s(mainKey)}
  if(k==='r'||k==='e')return s(()=>turn_(1));if(k==='q')return s(()=>turn_(-1));if(k==='tab'&&GM.ph==='place'&&GM.hand){const L=Object.keys(GM.hand.L),i=L.indexOf(GM.hand.k);return s(()=>choose(L[(i+(e.shiftKey?-1:1)+L.length)%L.length]))}
  if(GM.ph==='flag'&&k>='1'&&k<='9'&&GM.opts[+k-1])return s(()=>GM.opts[+k-1].e.firstElementChild.click());
  const m={arrowleft:[60,0],arrowright:[-60,0],arrowup:[0,60],arrowdown:[0,-60]}[k];if(m)return s(()=>panBy(...m));if(k==='+'||k==='=')return s(()=>zoomBy(.86));if(k==='-')return s(()=>zoomBy(1.16));if(k==='f')return s(()=>frameBox(boardBox()));if(k==='m')return s(()=>{setCfg('master',CFG.master>0?0:.9);toast(CFG.master?'Ton an':'Ton aus',1100)});if(k==='v')return s(openLog);if(k==='u')return s(()=>ueberblick());if(k==='h')return s(openRules)});

/* ---- Runde öffnen und schließen ---- */
const clone=s=>({map:s.map,len:s.len,first:s.first,cur:s.cur,tn:s.tn,last:s.last,ph:s.ph,deck:s.deck.length,tile:s.tile&&{...s.tile},pl:s.pl.map(p=>({...p})),tiles:Object.fromEntries(Object.entries(s.tiles).map(([k,t])=>[k,{...t,f:t.f&&{...t.f}}]))});
async function openGame(s,mode,o={}){GM.game=(GM.game||0)+1;controlsOff();GM.q=[];GM.run=false;GM.end=false;GM.skip=null;GM.lastTurn=null;GM.ct=null;GM.pend=null;simReset();$('bill').classList.remove('on');clearHold();
  const same=o.soft&&GM.mode===mode&&Wd===WORLDS[s.map];S=s;if(!same)await dark(true);GM.mode=mode;if(mode==='local')keep();orbit=null;for(const id in pins){pins[id].off();delete pins[id]}clearFigs();if(!same)clearBoard();setPreview(null);
  if(!same)freshPace();Z=clone(s);if(s.sim){const h=s.h[who()];Z.tile=h&&h.ph==='place'?{...h.tile}:null}if(!same){setWorld(s.map);applyTheme(Wd);AUD.world(Wd.id);lifeWorld()}syncTiles.all=true;syncTiles();syncTiles.all=false;syncFigs();lifeTiles();syncPins();$('title').classList.remove('on');$('shade').classList.remove('on');$('hud').classList.add('on');buildTools();drawRail();leftN();resizeAll();pads();
  if(!same){const b=boardBox();goal.yaw=0;frameBox(b,{min:560,p:.74});Object.assign(V,goal,{d:goal.d*1.7,p:.35,yaw:goal.yaw+.5});gather();await dark(false)}
  if(Z.tile){setPreview(Z.tile);pvAl=1;pvSq=1;deckVis(false)}else{pvAl=0;deckVis(true)}if(!same)ruleClear();ruleSync(ruleState(S),true);if(!same&&S.rule&&!S.n)ruleCard();if(!same)AUD.fx('start');awake(!S.wait);if(o.tl!=null&&S.lim){GM.ct=S.tn;clock(o.tl/1000)}settle()}
const dark=v=>new Promise(r=>{const a=POST.fade;let d=0;const f=()=>{if(!d){d=1;r()}};anim(v?260:620,t=>{POST.fade=lerp(a,v?1:0,sm(t))},f);setTimeout(f,v?420:900)});
function leaveGame(){ueberblick(false);GM.game=(GM.game||0)+1;controlsOff();GM.q=[];GM.run=false;GM.mode=null;GM.skip=null;GM.pend=null;simReset();clock(null);awake(false);calm();dimTo(0,1);$('bill').classList.remove('on');clearHold();for(const id in pins){pins[id].off();delete pins[id]}setPreview(null);pvAl=0;killRegs();ruleClear();S=null;$('hud').classList.remove('on')}
onFrame=(dt,mv)=>{if(mv&&GM.opts.length)spread();else pinAll();if(UB.an&&!(fcount%12))ubZeig();tickClock();if(GM.pend&&performance.now()-GM.wait>1500&&NET.on){GM.wait=performance.now();NET.act(GM.pend.p,GM.pend.a,GM.pend.n)}};
