/* =====================================================================
   REGELN — reine Spiellogik, ohne Oberfläche.
   Jeder Zug ist eine kleine Aktion. Alle Geräte rechnen dieselben
   Aktionen in derselben Reihenfolge und kommen so zum selben Stand.
   ===================================================================== */
// Kanten N,O,S,W: I=Insel, R=Brücke, W=Wasser. Halbkanten 0-7 im Uhrzeigersinn (Kante e hat 2e und 2e+1).
// i/r = verbundene Kanten, w = Gewässer [Halbkanten, angrenzende Inseln], l = Leuchtturm, n = Anzahl, t = davon mit Schatz
const D=[
{e:'IRWR',i:[[0]],r:[[1,3]],w:[[[2,7],[0]],[[3,4,5,6],[]]],n:2,k:47},
{e:'IIII',i:[[0,1,2,3]],r:[],w:[],n:8,t:2},
{e:'IIWI',i:[[0,1,3]],r:[],w:[[[4,5],[0]]],n:10,t:2},
{e:'IIRI',i:[[0,1,3]],r:[[2]],w:[[[4],[0]],[[5],[0]]],n:8,t:2},
{e:'IIWW',i:[[0,1]],r:[],w:[[[4,5,6,7],[0]]],n:6,t:2,m:-20},
{e:'IIRR',i:[[0,1]],r:[[2,3]],w:[[[5,6],[]],[[4,7],[0]]],n:4,t:2,m:-6},
{e:'IWIW',i:[[0,2]],r:[],w:[[[2,3],[0]],[[6,7],[0]]],n:3,t:1},
{e:'IWIW',i:[[0],[2]],r:[],w:[[[2,3,6,7],[0,1]]],n:4,k:58},
{e:'IIWW',i:[[0],[1]],r:[],w:[[[4,5,6,7],[0,1]]],n:1,k:40},
{e:'IWWW',i:[[0]],r:[],w:[[[2,3,4,5,6,7],[0]]],n:1,k:92},
{e:'IRRW',i:[[0]],r:[[1,2]],w:[[[3,4],[]],[[2,5,6,7],[0]]],n:1,k:47},
{e:'IWRR',i:[[0]],r:[[2,3]],w:[[[5,6],[]],[[2,3,4,7],[0]]],n:1,k:47},
{e:'IRRR',i:[[0]],r:[[1],[2],[3]],w:[[[2,7],[0]],[[3,4],[]],[[5,6],[]]],n:1,k:40},
{e:'WRWR',i:[],r:[[1,3]],w:[[[0,1,2,7],[]],[[3,4,5,6],[]]],n:1},
{e:'WWRR',i:[],r:[[2,3]],w:[[[5,6],[]],[[0,1,2,3,4,7],[]]],n:1},
{e:'WWWW',i:[],r:[],w:[[[0,1,2,3,4,5,6,7],[]]],l:1,n:1},
{e:'WWRW',i:[],r:[[2]],w:[[[0,1,2,3,4,5,6,7],[]]],l:1,n:1},
{e:'IIII',i:[[0,1],[2,3]],r:[],w:[],n:6,m:7},
{e:'IIWI',i:[[0,1],[3]],r:[],w:[[[4,5],[0,1]]],n:3,k:36,m:5},
// Offenes Meer und die Mischungen, ohne die manche Lücken nie zu schließen wären
{e:'WWWW',i:[],r:[],w:[[[0,1,2,3,4,5,6,7],[]]],n:3},
{e:'IIRW',i:[[0,1]],r:[[2]],w:[[[4],[0]],[[5,6,7],[0]]],n:1,m:-20},
{e:'IIWR',i:[[0,1]],r:[[3]],w:[[[4,5,6],[0]],[[7],[0]]],n:1,m:-20},
{e:'IWRW',i:[[0]],r:[[2]],w:[[[2,3,4],[0]],[[5,6,7],[0]]],n:1,k:100},
{e:'IRIW',i:[[0,2]],r:[[1]],w:[[[2],[0]],[[3],[0]],[[6,7],[0]]],n:1},
{e:'IRWW',i:[[0]],r:[[1]],w:[[[2],[0]],[[3,4,5,6,7],[0]]],n:1,k:85},
{e:'IWWR',i:[[0]],r:[[3]],w:[[[2,3,4,5,6],[0]],[[7],[0]]],n:1,k:85}];
const LIGHT=20;                       // Punkte für einen fertigen Leuchtturm
const DX=[0,1,0,-1],DY=[-1,0,1,0],FL=7,FLMAX=14,LEUTE=12; // Richtungen, Figuren je Person (üblich und höchstens), höchstens so viele spielen mit
const NAME={I:'Insel',R:'Brücke',L:'Leuchtturm',W:'Gewässer',S:'Tempelschatz',C:'Chips'};
const ROLE={I:'Siedler',R:'Brückenwächter',L:'Leuchtturmwärter',W:'Fischer'};

const xy=k=>k.split(',').map(Number),nb=(k,e)=>{const[x,y]=xy(k);return(x+DX[e])+','+(y+DY[e])};
const edge=(t,e)=>D[t.d].e[(e-t.r+4)%4];
const segC={};
// Alle Gebiete einer gelegten Karte: Inseln, Brücken, Leuchtturm, Gewässer (Reihenfolge ist fest)
const segs=t=>segC[t.d*4+t.r]||(segC[t.d*4+t.r]=(()=>{const d=D[t.d],f=k=>g=>({k,e:g.map(e=>(e+t.r)%4)});
  return[...d.i.map(f('I')),...d.r.map(f('R')),...(d.l?[{k:'L',e:[]}]:[]),...d.w.map(([h,c])=>({k:'W',e:h.map(h=>(h+2*t.r)%8),c}))]})());
const around=k=>{const[x,y]=xy(k),o=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(a||b)o.push((x+a)+','+(y+b));return o};
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---- Eigene Regel je Welt (abschaltbar), in der Reihenfolge der Welten ----
   schatz   Auf freien Plätzen liegen Schätze. Wer dort anlegt, bekommt ihren Wert.
   sturm    Unter dem Sandsturm wird nichts angelegt. Er zieht weiter und legt Truhen frei.
   polar    In jeder vierten Runde zählt alles doppelt, was fertig wird.
   chips    Jedes eigene fertige Gebiet bringt einen Chip. Ein Chip tauscht die Karte.
   express  Wer mit einem Gebiet Punkte macht, zieht sofort noch eine Karte.
   Im Drachenreich gelten nur die Grundregeln.
   Auch der Zufall steckt im Spielstand (sd), damit alle Geräte dasselbe würfeln.
   S.we sind die Ereignisse der letzten Aktion, für die Anzeige. */
const RULES=['schatz','sturm','polar',null,'chips','express'],CMAX=6;   // CMAX = höchster Wert eines Schatzes
const dice=(S,n)=>{S.sd=(Math.imul(S.sd,1664525)+1013904223)>>>0;return Math.floor((S.sd>>>8)/16777216*n)},pickOf=(S,L)=>L[dice(S,L.length)];
const stormy=(S,k)=>{if(!S.st)return false;const[x,y]=xy(k);return Math.abs(x-S.st.x)<2&&Math.abs(y-S.st.y)<2};
const polar=S=>S.rule==='polar'&&S.rn%4===0,mult=S=>polar(S)?2:1;
// Gibt es überhaupt eine Karte, die auf diesen Platz passt?
const canFit=(S,k)=>D.some((_,d)=>[0,1,2,3].some(r=>fits(S,k,{d,r})));
const rim=S=>{const o=new Set();for(const k in S.tiles)for(let e=0;e<4;e++){const c=nb(k,e);if(!S.tiles[c])o.add(c)}return[...o].sort()};
// Neuer Schatz: am liebsten dort, wo erst ein oder zwei Karten anliegen
function hide(S){const L=rim(S).filter(k=>!S.tz.some(z=>z.k===k)&&canFit(S,k)),n=k=>[0,1,2,3].filter(e=>S.tiles[nb(k,e)]).length,E=L.filter(k=>n(k)<3),k=pickOf(S,E.length?E:L);if(k){S.tz.push({k,v:2});S.we.push({t:'neu',k})}}
// Der Sturm sagt immer vorher, wohin er als Nächstes zieht
function aim(S){const P=Object.keys(S.tiles).map(xy),X=P.map(p=>p[0]),Y=P.map(p=>p[1]),b=[Math.min(...X)-1,Math.max(...X)+1,Math.min(...Y)-1,Math.max(...Y)+1],t=S.st,ok=d=>{const x=t.x+DX[d],y=t.y+DY[d];return x>=b[0]&&x<=b[1]&&y>=b[2]&&y<=b[3]};
  if(ok(t.d)&&dice(S,4))return;const L=[(t.d+1)%4,(t.d+3)%4].filter(ok);t.d=L.length?pickOf(S,L):ok(t.d)?t.d:(t.d+2)%4}
function startRule(S){S.rule=RULES[S.map];S.rn=1;S.sd=Math.random()*4294967296>>>0;S.we=[];
  if(S.rule==='schatz'){S.tz=[];for(let i=S.pl.length>3?2:1;i--;)hide(S)}
  if(S.rule==='sturm'){S.st={x:pickOf(S,[-2,2]),y:pickOf(S,[-2,2]),d:0};S.st.d=dice(S,2)?(S.st.x>0?3:1):(S.st.y>0?0:2);}
  if(S.rule==='chips')S.pl.forEach(p=>p.ch=1);S.we=[]}
// Eine Runde ist vorbei: jede Person war einmal dran
function roundTick(S){if(!S.rule)return;S.we=S.we||[];const a=polar(S);S.rn++;
  if(S.rule==='schatz'){for(const z of S.tz.slice())if(!canFit(S,z.k)){S.tz.splice(S.tz.indexOf(z),1);hide(S)}else if(z.v<CMAX)z.v++;S.we.push({t:'wert'})}
  if(S.rule==='sturm'){const t=S.st,o=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)o.push((t.x+i)+','+(t.y+j));t.x+=DX[t.d];t.y+=DY[t.d];S.we.push({t:'sturm',x:t.x,y:t.y});
    // Was er freigibt, war im Sand verborgen: eine Truhe auf einer noch offenen Insel
    const L=o.filter(k=>{const q=S.tiles[k];if(!q||q.t||stormy(S,k))return false;const I=segs(q).map((g,i)=>g.k==='I'?i:-1).filter(i=>i>=0);return I.length===1&&feat(S,k,I[0]).open>0}).sort();if(L.length){const k=pickOf(S,L);S.tiles[k].t=2;S.we.push({t:'truhe',k})}aim(S)}
  if(polar(S)!==a)S.we.push({t:'polar',on:polar(S)})}
// Nach einem Zug: Schatz heben, Chips verteilen, Extrazug. Gibt zurück, ob p noch eine Karte bekommt
function afterTurn(S,p,k){if(!S.rule)return false;let again=false;const won=S.log.slice(S.ev).filter(e=>!e.e&&e.v&&'IRLW'.includes(e.k));
  if(S.rule==='schatz'){const i=S.tz.findIndex(z=>z.k===k);if(i>=0){const v=S.tz[i].v;S.tz.splice(i,1);gain(S,p,'S',k,[[1,v,'schatz']]);S.we.push({t:'schatz',k,p,v});hide(S)}}
  if(S.rule==='chips')for(const e of won)for(const w of e.w)if(S.pl[w].ch<9){S.pl[w].ch++;S.we.push({t:'chip',p:w})}
  if(S.rule==='express'&&won.some(e=>e.w.includes(p)))again=true;return again}
// Punkte ohne Gebiet: Schatz und übrige Chips
function gain(S,p,kind,at,l,end){const v=l.reduce((a,q)=>a+q[0]*q[1],0);S.log.push({id:S.log.length,k:kind,at:at||'',n:0,o:0,l,v,w:[p],c:{[p]:0},f:[],e:end?1:0,tn:S.tn,by:p});S.pl[p].score+=v}

/* ---- Zusätze nach dem Vorbild der Carcassonne-Erweiterungen, jeder für sich abschaltbar ----
   pal    Palast: Auf drei Landspitzen je 72 Karten steht ein Palast (t = 3). Die Insel zählt fertig 3 statt 2, unfertig nichts.
          Landspitzen, weil Inseln um große Landkarten herum fast nie fertig werden (unter 10 %, bei Spitzen über 25 %).
   gast   Rasthaus: An sechs Brückenkarten je 72 steht ein Rasthaus (t = 4). Die Brücke zählt fertig 2 statt 1, unfertig nichts. */
const EXTRA=['pal','gast'],truhe=t=>t.t===1||t.t===2,exOf=o=>{const e={};for(const k of EXTRA)if(o&&o[k])e[k]=1;return Object.keys(e).length?e:null};
// Aus dem fertig gemischten Stapel die ersten passenden Karten kennzeichnen
const mark_=(bag,n,t,ok)=>{for(const c of bag)if(n>0&&!c.t&&ok(D[c.d])){c.t=t;n--}};

// Passt ein aufgehobener Stand zu dieser Fassung? Version 2.4 (v 7) kannte nur sieben Figuren, sonst ist alles gleich: Solche Runden laufen weiter
const SV=8,passt=S=>{if(S&&S.v===7){S.v=SV;S.fl=FL}return!!S&&S.v===SV};

// o.fl = Figuren je Person, o.rule = mit der Regel der Welt, o.sim = alle legen gleichzeitig, o.lim = Sekunden je Zug oder Runde (0 = ohne Uhr), o.wait = Partie über mehrere Tage
const clamp_=(x,a,b)=>Math.max(a,Math.min(b,x));
function newGame(pl,len,map=0,o={}){
  let bag=[];
  while(bag.length<len){const b=[];D.forEach((d,i)=>{for(let j=i||bag.length?0:1;j<d.n;j++)b.push({d:i,t:j<(d.t||0)?1:0})});bag=bag.concat(shuf(b))}
  bag=shuf(bag.slice(0,len-1));const ex=exOf(o.ex);
  if(ex){if(ex.pal)mark_(bag,Math.round(len/24),3,d=>d.i.length===1&&d.i[0].length===1);if(ex.gast)mark_(bag,Math.round(len/12),4,d=>d.r.length===1)}
  const first=Math.random()*pl.length|0;
  const fl=clamp_(o.fl|0||FL,FL,FLMAX),S={v:SV,map,len,first,fl,lim:o.lim||0,ph:'draw',pl:pl.map(p=>({...p,score:0,fl})),cur:first,tn:1,...(ex?{ex}:{}),
    tiles:{'0,0':{d:0,r:0,t:0,f:null}},deck:bag,tile:null,last:null,msg:'start',n:0,log:[],ev:0};
  if(o.wait){S.wait=1;S.lim=0}
  if(o.sim){S.sim=1;S.ph='sim';S.cur=null;S.rd=0;S.rds=Math.floor((len-1)/pl.length);S.dn={};S.h=pl.map(()=>({ph:'done',tile:null,last:null,n:0,lg:0}))}
  if(o.rule&&RULES[map])startRule(S);if(o.sim)deal(S);return S}

const fits=(S,k,t)=>{let any=0;for(let e=0;e<4;e++){const o=S.tiles[nb(k,e)];if(o){any=1;if(edge(o,(e+2)%4)!==edge(t,e))return false}}return!!any};
function legal(S,tile=S.tile){const out={},seen={};
  for(const k in S.tiles)for(let e=0;e<4;e++){const c=nb(k,e);if(S.tiles[c]||seen[c])continue;seen[c]=1;
    const r=[0,1,2,3].filter(r=>fits(S,c,{d:tile.d,r}));if(r.length)out[c]=r}
  // Unter dem Sandsturm geht nichts, es sei denn, es gäbe sonst gar keinen Platz
  if(S.st){const K=Object.keys(out);if(K.some(k=>!stormy(S,k)))for(const k of K)if(stormy(S,k))delete out[k]}
  return out}
const okPlace=(S,k,t)=>!S.tiles[k]&&fits(S,k,t)&&(!stormy(S,k)||!!legal(S,t)[k]);

// Ganzes Gebiet abwandern: Karten, Figuren, Truhen, offene Stellen, angrenzende Inseln
function feat(S,k,s){
  const k0=segs(S.tiles[k])[s].k,F={k:k0,at:k+'|'+s,tiles:new Set(),ids:new Set(),flags:[],open:0,gaps:[],tr:0,adj:new Set()};
  if(k0==='L'){F.tiles.add(k);F.ids.add(k+'|'+s);for(const a of around(k))if(S.tiles[a])F.tiles.add(a);else{F.open++;F.gaps.push({k:a})}
    const f=S.tiles[k].f;if(f&&f.s===s)F.flags.push({p:f.p,k,s});return F}
  const st=[[k,s]];                       // pal, gast: ein Palast oder Rasthaus gehört dazu
  while(st.length){const[c,i]=st.pop(),id=c+'|'+i;if(F.ids.has(id))continue;F.ids.add(id);F.tiles.add(c);const t=S.tiles[c],g=segs(t)[i];
    if(k0==='I'&&t.t){if(truhe(t))F.tr++;else if(t.t===3)F.pal=1}if(k0==='R'&&t.t===4)F.gast=1;if(t.f&&t.f.s===i)F.flags.push({p:t.f.p,k:c,s:i});
    if(k0==='W'){g.c.forEach(j=>F.adj.add(c+'|'+j));
      for(const h of g.e){const e=h>>1,n=nb(c,e),o=S.tiles[n];
        if(!o){F.open++;F.gaps.push({k:c,h})}else{const m=((e+2)%4)*2+1-(h&1);st.push([n,segs(o).findIndex(q=>q.k==='W'&&q.e.includes(m))])}}}
    else for(const e of g.e){const n=nb(c,e),o=S.tiles[n];if(!o){F.open++;F.gaps.push({k:c,e})}else st.push([n,segs(o).findIndex(q=>q.k===k0&&q.e.includes((e+2)%4))])}}
  return F}
// Inseln am Ufer eines Gewässers: [fertige, unfertige]
function shores(S,F){const seen=new Set(),o=[0,0];
  for(const id of F.adj){if(seen.has(id))continue;const[k,s]=id.split('|'),G=feat(S,k,+s);G.ids.forEach(x=>seen.add(x));o[G.open?1:0]++}
  return o}

/* ---- Wertung ----
   calc liefert die Rechnung in Zeilen: [Anzahl, Punkte je Stück, Sache]. So kann jede Stelle
   im Spiel dieselbe Erklärung zeigen. end = Schlusswertung oder »wenn jetzt Schluss wäre«. */
function calc(S,F,end){
  const n=F.tiles.size,open=F.open>0;let L=[];
  if(F.k==='I'){const m=F.pal?open?0:3:end||open?1:2;L=[[n,m,'karten']];if(F.tr)L.push([F.tr,m,'truhen'])}
  if(F.k==='R')L=[[n,F.gast?open?0:2:1,'karten']];
  if(F.k==='L')L=open?[[n,2,'karten']]:[[1,LIGHT,'turm']];
  if(F.k==='W'){const fin=shores(S,F)[0];L=open?[]:[[n,1,'karten']];if(fin||open)L.push([fin,3,'inseln'])}
  return{lines:L,v:L.reduce((a,l)=>a+l[0]*l[1],0)}}
const count=F=>{const c={};F.flags.forEach(f=>c[f.p]=(c[f.p]||0)+1);return c};
const owners=F=>{const c=count(F),v=Object.values(c);if(!v.length)return[];const m=Math.max(...v);return Object.keys(c).filter(p=>c[p]===m).map(Number)};

// Ein Gebiet abrechnen und ins Protokoll schreiben
function award(S,F,end,by=S.cur){
  const q=calc(S,F,end),m=end?1:mult(S),lines=q.lines,v=q.v*m,w=owners(F);
  S.log.push({id:S.log.length,k:F.k,at:F.at,n:F.tiles.size,o:F.open,l:lines,v,w:v?w:[],c:count(F),f:F.flags.map(f=>({p:f.p,k:f.k,s:f.s})),e:end?1:0,tn:S.tn,by,...(m>1?{x:m}:{}),...(F.pal?{pal:1}:{}),...(F.gast?{gast:1}:{})});
  if(v)for(const p of w)S.pl[p].score+=v;
  if(!end)for(const f of F.flags){S.pl[f.p].fl++;S.tiles[f.k].f=null}}
// Welche Gebiete sind durch die Karte auf k gerade fertig geworden?
function closedAt(S,k){const out=[],seen=new Set();
  segs(S.tiles[k]).forEach((q,i)=>{if(seen.has(k+'|'+i))return;const F=feat(S,k,i);F.ids.forEach(x=>seen.add(x));if(!F.open)out.push(F)});
  for(const c of around(k)){const t=S.tiles[c];if(!t||!D[t.d].l)continue;const i=segs(t).findIndex(q=>q.k==='L'),F=feat(S,c,i);if(!F.open)out.push(F)}
  // Inseln zuerst, damit ein gleichzeitig fertiges Gewässer sie schon mitzählt
  return out.sort((a,b)=>'IRLW'.indexOf(a.k)-'IRLW'.indexOf(b.k))}
const flagOpts=(S,p,k=S.sim?S.h[p].last:S.last)=>S.pl[p].fl<1?[]:segs(S.tiles[k]).map((q,i)=>i).filter(i=>{const F=feat(S,k,i);return!F.flags.length&&!done(S,F)});
// Im gleichzeitigen Spiel merkt sich der Stand, welche fertigen Gebiete schon abgerechnet sind
const cid=F=>F.k+[...F.ids].sort()[0],done=(S,F)=>!!S.sim&&!F.open&&!!S.dn[cid(F)];
function finish(S){
  S.ev=S.log.length;const seen=new Set(),L=[];
  for(const k in S.tiles){const f=S.tiles[k].f;if(!f||seen.has(k+'|'+f.s))continue;const F=feat(S,k,f.s);F.ids.forEach(x=>seen.add(x));L.push(F)}
  L.sort((a,b)=>'RLIW'.indexOf(a.k)-'RLIW'.indexOf(b.k)).forEach(F=>award(S,F,true));
  if(S.rule==='chips')S.pl.forEach((p,i)=>{if(p.ch)gain(S,i,'C','',[[p.ch,1,'chips']],true)});
  S.ph='end';S.tile=null;if(S.sim)S.h.forEach(h=>{h.ph='done';h.tile=null})}

/* ---- Gleichzeitig spielen ----
   In jeder Runde bekommt jede Person eine Karte. Alle legen, wann sie wollen: Wer zuerst
   ablegt, hat den Platz. Sind alle fertig, werden die nächsten Karten verteilt. */
const takeFit=S=>{for(let i=S.deck.length-1;i>=0;i--)if(Object.keys(legal(S,S.deck[i])).length)return S.deck.splice(i,1)[0];return null};
function deal(S){if(S.deck.length<S.pl.length||S.rd>=S.rds)return false;S.rd++;S.tn=S.rd;if(S.rd>1)roundTick(S);S.h.forEach(h=>{h.tile=takeFit(S);h.ph=h.tile?'draw':'done';h.last=null;delete h.x});return S.h.some(h=>h.tile)}
const roundOver=S=>{if(S.h.every(h=>h.ph==='done')&&!deal(S)){const ev=S.ev;finish(S);S.ev=ev}};
const canUndo=(S,p)=>!S.sim||S.h[p].ph==='flag'&&S.last===S.h[p].last&&S.log.length===S.h[p].lg;
function actSim(S,p,a){const h=S.h[p];if(!h||S.ph==='end')return false;if(S.rule)S.we=[];const ok=m=>{h.n++;S.n++;S.msg=m;return true};
  if(a.t==='draw'&&h.ph==='draw'){S.ev=S.log.length;h.ph='place';return ok('drew')}
  // Haben die anderen alle passenden Plätze belegt, wird die Karte getauscht
  if(a.t==='swap'&&h.ph==='place'){if(Object.keys(legal(S,h.tile)).length)return false;S.ev=S.log.length;const o=h.tile;h.tile=takeFit(S);S.deck.unshift(o);if(!h.tile){h.ph='done';ok('swap');roundOver(S);return true}return ok('swap')}
  if(a.t==='chip'&&h.ph==='place'){const t=swapChip(S,p,h.tile);if(!t)return false;h.tile=t;return ok('chip')}
  if(a.t==='place'&&h.ph==='place'){const r=a.r|0,k=String(a.k);if(r<0||r>3||!/^-?\d+,-?\d+$/.test(k)||!okPlace(S,k,{d:h.tile.d,r}))return false;
    S.tiles[k]={d:h.tile.d,t:h.tile.t,r,f:null};h.last=S.last=k;h.ph='flag';h.lg=S.ev=S.log.length;return ok('placed')}
  if(a.t==='undo'&&h.ph==='flag'){if(!canUndo(S,p))return false;S.ev=S.log.length;delete S.tiles[h.last];h.last=S.last=null;h.ph='place';return ok('undo')}
  if(a.t==='flag'&&h.ph==='flag'){if(a.s!=null&&!flagOpts(S,p).includes(a.s))return false;const k=h.last;S.ev=S.log.length;if(a.s!=null){S.tiles[k].f={s:a.s,p};S.pl[p].fl--}S.lastBy=p;
    closedAt(S,k).forEach(F=>{if(done(S,F))return;S.dn[cid(F)]=1;award(S,F,false,p)});const more=afterTurn(S,p,k)&&!h.x;h.ph='done';h.tile=null;ok(a.s!=null?segs(S.tiles[k])[a.s].k:'none');
    // Expresszug: sofort noch eine Karte, dafür endet das Spiel entsprechend früher
    if(more){const t=takeFit(S);if(t){h.tile=t;h.ph='draw';h.x=1;S.rds=S.rd+Math.floor(S.deck.length/S.pl.length);S.we.push({t:'zug',p})}}roundOver(S);return true}
  return false}

// Neonstadt: Karte unter den Stapel legen und die nächste passende nehmen
function swapChip(S,p,o){if(S.rule!=='chips'||!(S.pl[p].ch>0))return null;const t=takeFit(S);if(!t)return null;S.pl[p].ch--;S.deck.unshift(o);S.ev=S.log.length;S.we.push({t:'tausch',p});return t}

// Eine Aktion ausführen. true = gültiger Zug
function act(S,p,a){
  if(a&&S.sim)return actSim(S,p,a);
  if(!a||p!==S.cur||S.ph==='end')return false;if(S.rule)S.we=[];
  if(a.t==='draw'&&S.ph==='draw'){let no=0;S.n++;S.ev=S.log.length;
    while(S.deck.length){const t=S.deck.pop();if(Object.keys(legal(S,t)).length){S.tile=t;S.ph='place';S.msg=no?'skip':'drew';return true}no++}
    finish(S);return true}
  if(a.t==='chip'&&S.ph==='place'){const t=swapChip(S,p,S.tile);if(!t)return false;S.tile=t;S.msg='chip';S.n++;return true}
  if(a.t==='place'&&S.ph==='place'){
    const r=a.r|0,k=String(a.k);if(r<0||r>3||!/^-?\d+,-?\d+$/.test(k)||!okPlace(S,k,{d:S.tile.d,r}))return false;
    S.tiles[k]={d:S.tile.d,t:S.tile.t,r,f:null};S.last=k;S.ph='flag';S.ev=S.log.length;S.msg='placed';S.n++;return true}
  if(a.t==='undo'&&S.ph==='flag'){delete S.tiles[S.last];S.last=null;S.ph='place';S.msg='drew';S.n++;return true}
  if(a.t==='flag'&&S.ph==='flag'){
    if(a.s!=null&&!flagOpts(S,p).includes(a.s))return false;
    S.ev=S.log.length;S.msg='none';
    if(a.s!=null){S.tiles[S.last].f={s:a.s,p};S.pl[p].fl--;S.msg=segs(S.tiles[S.last])[a.s].k}
    S.lastBy=p;closedAt(S,S.last).forEach(F=>award(S,F));const more=afterTurn(S,p,S.last)&&!S.xt;
    S.n++;S.tile=null;
    if(!S.deck.length){const ev=S.ev;finish(S);S.ev=ev;return true}
    S.tn++;S.ph='draw';if(more){S.xt=1;S.we.push({t:'zug',p});return true}
    if(S.xt)S.xt=0;S.cur=(S.cur+1)%S.pl.length;if(S.cur===S.first)roundTick(S);return true}
  return false}

/* ---- Auskunft für die Oberfläche ---- */
// Was passiert, wenn die Karte auf k mit Drehung r liegt? Liste der Gebiete, die dadurch fertig werden
function foresee(S,k,r,tile=S.tile){const Q={...S,tiles:{...S.tiles,[k]:{d:tile.d,t:tile.t,r,f:null}}};
  return closedAt(Q,k).filter(F=>!done(S,F)).map(F=>{const q=calc(Q,F);return{k:F.k,F,lines:q.lines,v:q.v*mult(S),w:owners(F),c:count(F)}})}
// Was bringt eine Figur auf Gebiet s der gerade gelegten Karte?
function figWorth(S,s,k=S.last){const F=feat(S,k,s);return{k:F.k,open:F.open,now:calc(S,F,true).v,v:F.open?0:calc(S,F).v*mult(S)}}
// Alles Wissenswerte über ein Gebiet
function inspect(S,k,s){const F=feat(S,k,s),now=calc(S,F,true),c=count(F);
  let goal=null;if(F.k==='I')goal=(F.tiles.size+F.tr)*(F.pal?3:2);if(F.k==='R')goal=F.tiles.size*(F.gast?2:1);if(F.k==='L')goal=LIGHT;if(F.k==='W')goal=F.tiles.size+shores(S,F)[0]*3;
  return{F,k:F.k,open:F.open,gaps:F.gaps,n:F.tiles.size,tr:F.tr,sh:F.k==='W'?shores(S,F):null,c,w:owners(F),now,goal}}
// Was ist noch im Stapel? Je Kartenart die Anzahl, davon mit Truhe, Palast oder Rasthaus. Die Reihenfolge verrät es nicht
const rest=S=>D.map((_,d)=>{const L=S.deck.filter(c=>c.d===d),n=t=>L.filter(c=>c.t===t).length;return{d,n:L.length,truhe:n(1),pal:n(3),gast:n(4)}});
// Karten, die gerade jemand in der Hand hat. Liegt eine schon auf dem Tisch Z und es geht nur noch um die Figur, gehört sie nicht mehr dazu
const inHand=(S,Z=S)=>(S.sim?S.h:[{tile:S.tile,ph:S.ph,last:S.last}]).filter(h=>h.tile&&!(h.ph==='flag'&&Z.tiles[h.last])).map(h=>h.tile);
// Freie Plätze auf dem Tisch Z, auf die keine der übrigen Karten mehr passt
function luecken(S,Z=S){const L=[...new Set([...S.deck,...inHand(S,Z)].map(c=>c.d))];return rim(Z).filter(k=>!L.some(d=>[0,1,2,3].some(r=>fits(Z,k,{d,r}))))}
// Punkte einer Person nach Herkunft
function byKind(S,p,upto=1e9){const o={I:0,R:0,L:0,W:0,X:0,E:0};for(const e of S.log)if(e.id<upto&&e.w.includes(p))o['SC'.includes(e.k)?'X':e.e?'E':e.k]+=e.v;return o}

/* ---- Computergegner ---- */
// skip = Plätze, über denen gerade ein Mensch seine Karte hält: die lässt der Computer möglichst frei
function botMove(S,p,skip){
  let best=null,bv=-1e9;const tile=S.sim?S.h[p].tile:S.tile,L=legal(S,tile);if(skip&&Object.keys(L).some(k=>!skip.has(k)))for(const k of skip)delete L[k];const keep=S.last,late=S.deck.length/Math.max(71,S.len*.8);
  const val=(F,mine)=>{const fl=mine?[...F.flags,{p}]:F.flags;if(!fl.length)return 0;const o=owners({flags:fl}),me=o.includes(p);let v;
    if(F.k==='W'&&F.open){const[a,b]=shores(S,F);v=a*3+b*1.1-(mine?late*5:0)}
    else v=F.open?F.pal?(F.tiles.size+F.tr)*1.8*Math.min(1,late)+.5-F.open*.8:F.gast?F.tiles.size*1.4*Math.min(1,late)-F.open*.6:calc(S,F,true).v+(F.k==='L'?2:F.k==='I'?F.tiles.size*.5:0)-F.open*.6:calc(S,F).v*mult(S)+1+(me&&S.rule==='express'?4:0);
    return me?(o.length>1?v*.6:v):-v*.7};
  // Schätze locken
  const tz=k=>S.tz&&S.tz.find(z=>z.k===k)?.v||0;
  for(const k in L)for(const r of L[k]){S.tiles[k]={d:tile.d,t:tile.t,r,f:null};S.last=k;
    const F=segs(S.tiles[k]).map((_,i)=>feat(S,k,i)),sum=F.reduce((a,f)=>a+val(f),0)+tz(k)+Math.random()*.4;
    const o=S.pl[p].fl<1?[]:F.map((_,i)=>i).filter(i=>!F[i].flags.length);
    for(const s of[null,...o]){let v=sum;if(s!=null){v+=val(F[s],true);if(F[s].open)v-=S.pl[p].fl<3?4:1.2}if(v>bv){bv=v;best={k,r,s,v}}}
    delete S.tiles[k]}
  S.last=keep;return best}
// Kurzer Fingerabdruck des Spielstands, zum Abgleich zwischen Geräten
function stamp(S){let h=2166136261;const f=s=>{for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)};
  f(S.n+'|'+S.ph+'|'+S.cur+'|'+S.deck.length);if(S.sim)f(S.rd+S.h.map(h=>h.ph+(h.tile?h.tile.d:'')+h.last).join());for(const k in S.tiles){const t=S.tiles[k];f(k+t.d+t.r+(t.f?t.f.p+'/'+t.f.s:''))}for(const p of S.pl)f(p.score+','+p.fl);if(S.rule)f(JSON.stringify([S.rule,S.rn,S.sd,S.tz,S.st,S.xt,S.pl.map(p=>p.ch)]));return h>>>0}
