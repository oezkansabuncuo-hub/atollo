// Eigene Regel je Welt: jede für sich nachrechnen, dann viele ganze Partien in beiden Spielweisen im Gleichlauf auf zwei „Geräten“
const fs=require('fs');const src=['core','engine'].map(f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')).join('\n');
const X=new Function('document','localStorage','matchMedia',src+';return{newGame,act,legal,botMove,flagOpts,feat,segs,stamp,foresee,canUndo,calc,owners,FL,RULES,roundTick,stormy,polar,xy,nb,D,around,canFit,figWorth}')({getElementById(){}},{getItem(){return null}},()=>({matches:false}));
const{newGame,act,legal,botMove,flagOpts,feat,segs,stamp,foresee,canUndo,FL,RULES,roundTick,stormy,polar,xy,D,canFit,figWorth}=X;
let ok=0;const fail=m=>{console.log('FEHLER',m);process.exit(1)},is=(n,v,x)=>{if(!v)fail(n+(x!==undefined?' '+JSON.stringify(x):''));ok++},P=n=>Array.from({length:n},(_,i)=>({name:'P'+i,c:i})),clone=o=>JSON.parse(JSON.stringify(o));
is('Regeln in der Reihenfolge der Welten, das Drachenreich hat keine',RULES.join()==='schatz,sturm,polar,,chips,express');
is('ohne Weltregel bleibt alles beim Alten',(()=>{for(let m=0;m<6;m++){const S=newGame(P(2),72,m);if(S.rule||S.tz||S.st||S.dr||S.pl[0].ch!=null)return false}return true})());
const mk=(m,n=2,o={})=>newGame(P(n),72,m,{rule:1,...o});
// Einen ganzen Zug mit vorgegebener Karte machen
const turn=(S,d,k,r,s=null)=>{const p=S.cur;S.deck.push({d,t:0});if(!act(S,p,{t:'draw'}))fail('ziehen');if(!act(S,p,{t:'place',k,r}))return false;return act(S,p,{t:'flag',s})};

/* Dschungel */
{const S=mk(0);is('ein Schatz bei zwei Leuten',S.tz.length===1&&S.tz[0].v===2);is('zwei Schätze ab vier Leuten',mk(0,4).tz.length===2);is('Schatz liegt auf einem freien Platz am Brett',!S.tiles[S.tz[0].k]&&canFit(S,S.tz[0].k));
  // Irgendeine passende Karte auf den Schatz legen
  const k=S.tz[0].k,p=S.cur;let done=false;for(let d=0;d<19&&!done;d++)for(let r=0;r<4&&!done;r++){const Q=clone(S);if(!turn(Q,d,k,r))continue;done=true;const e=Q.log.find(e=>e.k==='S');is('Schatz bringt seinen Wert',e&&e.v===2&&e.w.join()===String(p)&&Q.pl[p].score>=2);is('Rechnung im Protokoll',e.l.length===1&&e.l[0][2]==='schatz'&&e.l[0][0]*e.l[0][1]===2);is('sofort liegt ein neuer da',Q.tz.length===1&&!Q.tiles[Q.tz[0].k]&&Q.tz[0].k!==k&&Q.tz[0].v===2);is('Ereignis für die Anzeige',Q.we.some(e=>e.t==='schatz'&&e.k===k&&e.p===p&&e.v===2)&&Q.we.some(e=>e.t==='neu'))}
  is('Schatz erreichbar',done);const v0=S.tz[0].v;roundTick(S);is('liegt er länger, ist er mehr wert',S.tz[0].v===v0+1);for(let i=0;i<9;i++)roundTick(S);is('aber höchstens 6',S.tz[0].v===6)}
/* Sahara */
{const S=mk(1);is('Sturm lässt am Anfang Platz',Object.keys(legal(S,{d:0,t:0})).length>0&&!stormy(S,'0,0'));const[x,y]=[S.st.x,S.st.y];is('Sturm ist drei mal drei Felder groß',stormy(S,`${x},${y}`)&&stormy(S,`${x+1},${y-1}`)&&!stormy(S,`${x+2},${y}`));
  const d=S.st.d;roundTick(S);is('zieht ein Feld in die angekündigte Richtung',S.st.x===x+[0,1,0,-1][d]&&S.st.y===y+[-1,0,1,0][d]);
  // Unter dem Sturm geht nichts, außer es gäbe sonst gar keinen Platz
  S.st.x=1;S.st.y=0;const L=legal(S,{d:13,t:0});is('unter dem Sturm wird nichts angelegt',Object.keys(L).join()==='-1,0',L);const T=mk(1);T.st={x:0,y:0,d:0};const M=legal(T,{d:1,t:0});is('gibt es nur dort Platz, darf man doch',Object.keys(M).length>0&&Object.keys(M).every(k=>stormy(T,k)));
  const Q=mk(1);Q.st={x:1,y:-1,d:1};Q.deck.push({d:13,t:0});act(Q,Q.cur,{t:'draw'});is('Zug unter den Sturm wird abgelehnt',!act(Q,Q.cur,{t:'place',k:'1,0',r:0})&&act(Q,Q.cur,{t:'place',k:'-1,0',r:0}));
  // Truhe freilegen: der Sturm steht auf der Startkarte (offene Insel) und zieht weg
  const Z=mk(1);Z.st={x:-1,y:0,d:3};roundTick(Z);is('der Sturm legt eine Truhe frei',Z.tiles['0,0'].t===2&&Z.we.some(e=>e.t==='truhe'&&e.k==='0,0'));is('die Truhe zählt',feat(Z,'0,0',0).tr===1)}
/* Eiswelt */
{const S=mk(2);is('kein Polarlicht am Anfang',!polar(S));roundTick(S);roundTick(S);is('Runde 3 noch nicht',!polar(S));roundTick(S);is('Runde 4 leuchtet',polar(S)&&S.we.some(e=>e.t==='polar'&&e.on));
  const run=(rn)=>{const S=mk(2);S.rn=rn;S.first=S.cur;S.tiles={'0,0':{d:9,r:0,t:0,f:null}};const p=S.cur;S.deck.push({d:9,t:0});act(S,p,{t:'draw'});act(S,p,{t:'place',k:'0,-1',r:2});const w=figWorth(S,0),f=0;act(S,p,{t:'flag',s:0});return[S,p,w]};
  const[A,p,wa]=run(1),[B,q,wb]=run(4);is('fertige Insel ohne Polarlicht: 4',A.pl[p].score===4&&wa.v===4,A.pl);is('mit Polarlicht doppelt: 8',B.pl[q].score===8&&wb.v===8,B.pl);is('Protokoll nennt die Verdopplung',B.log[0].x===2&&B.log[0].v===8&&!A.log[0].x);roundTick(S);is('danach ist es vorbei',!polar(S)&&S.we.some(e=>e.t==='polar'&&!e.on))}
/* Drachenreich: hier gelten nur die Grundregeln */
{for(const sim of[0,1]){const S=newGame(P(2),72,3,{rule:1,sim});is('Drachenreich ohne eigene Regel',!S.rule&&S.dr===undefined&&S.we===undefined)}}
/* Neonstadt */
{const S=mk(4),p=S.cur;is('jede Person startet mit einem Chip',S.pl.every(q=>q.ch===1));is('ohne gezogene Karte kein Tausch',!act(S,p,{t:'chip'}));act(S,p,{t:'draw'});const a=S.tile,n=S.deck.length;is('Karte tauschen kostet einen Chip',act(S,p,{t:'chip'})&&S.pl[p].ch===0&&S.ph==='place'&&S.deck.length===n&&S.deck[0]===a);is('ohne Chip geht es nicht',!act(S,p,{t:'chip'}));
  const T=mk(4),q=T.cur;T.tiles={'0,0':{d:9,r:0,t:0,f:null}};T.deck.push({d:9,t:0});act(T,q,{t:'draw'});act(T,q,{t:'place',k:'0,-1',r:2});act(T,q,{t:'flag',s:0});is('eigenes fertiges Gebiet bringt einen Chip',T.pl[q].ch===2&&T.we.some(e=>e.t==='chip'&&e.p===q))}
/* Tokio */
{const S=mk(5),p=S.cur;S.tiles={'0,0':{d:9,r:0,t:0,f:null}};S.deck.push({d:9,t:0});act(S,p,{t:'draw'});act(S,p,{t:'place',k:'0,-1',r:2});act(S,p,{t:'flag',s:0});is('Punkte gemacht: noch eine Karte',S.cur===p&&S.ph==='draw'&&S.we.some(e=>e.t==='zug'&&e.p===p));
  S.tiles={'0,0':{d:9,r:0,t:0,f:null}};S.deck.push({d:9,t:0});act(S,p,{t:'draw'});act(S,p,{t:'place',k:'0,-1',r:2});act(S,p,{t:'flag',s:0});is('aber nur einmal',S.cur!==p);
  const T=mk(5),q=T.cur;T.tiles={'0,0':{d:9,r:0,t:0,f:null}};T.deck.push({d:9,t:0});act(T,q,{t:'draw'});act(T,q,{t:'place',k:'0,-1',r:2});act(T,q,{t:'flag',s:null});is('ohne eigene Punkte kein Extrazug',T.cur!==q)}
/* Zufall steckt im Spielstand: zwei Geräte würfeln dasselbe, und Abweichungen fallen auf */
{const S=mk(0),R=clone(S);R.tz[0].v++;is('Abgleich bemerkt andere Schätze',stamp(S)!==stamp(R));const A=mk(4),B=clone(A);B.pl[0].ch=5;is('Abgleich bemerkt andere Chips',stamp(A)!==stamp(B))}

/* Ganze Partien */
const st={};let games=0;
for(let g=0;g<360;g++){const m=[0,1,2,4,5][g%5],n=2+(g/5|0)%5,sim=(g/30|0)%2,len=g%17===0?200:72,S=newGame(P(n),len,m,{rule:1,sim:sim?1:0}),R=clone(S),w=st[RULES[m]]=st[RULES[m]]||{n:0,regel:0,punkte:0,tauschen:0,extra:0,truhen:0,karten:0};let guard=0;const plan={};
  while(S.ph!=='end'){if(++guard>30000)fail('hängt '+RULES[m]);let p,a,ph,tile;if(sim){const o=[...Array(n).keys()].filter(p=>S.h[p].ph!=='done');if(!o.length)fail('Runde ohne Handelnde');p=o[Math.random()*o.length|0];ph=S.h[p].ph;tile=S.h[p].tile}else{p=S.cur;ph=S.ph;tile=S.tile}
    if(ph==='draw')a={t:'draw'};else if(ph==='place'){if(!Object.keys(legal(S,tile)).length){if(!sim)fail('keine Plätze');a={t:'swap'}}else if(S.pl[p].ch>0&&Math.random()<.12)a={t:'chip'};else{const b=botMove(S,p);plan[p]=b;if(!legal(S,tile)[b.k]?.includes(b.r))fail('Computer legt ungültig '+RULES[m]);a={t:'place',k:b.k,r:b.r}}}
    else{if(Math.random()<.06&&canUndo(S,p))a={t:'undo'};else{const O=flagOpts(S,p),s=plan[p]?.s;a={t:'flag',s:s!=null&&O.includes(s)?s:null}}}
    const fine=act(S,p,a);if(!fine&&!(a.t==='chip'))fail('abgelehnt '+JSON.stringify(a)+RULES[m]+sim);if(!fine)continue;if(a.t==='chip')w.tauschen++;if(!act(R,p,a)||stamp(S)!==stamp(R))fail('Gleichlauf '+RULES[m]);for(const e of S.we){if(e.t==='zug')w.extra++;if(e.t==='truhe')w.truhen++}
    for(const t of Object.values(S.tiles))if(t.f&&feat(S,Object.keys(S.tiles).find(k=>S.tiles[k]===t),t.f.s).open===0&&ph==='flag'&&!sim)fail('Figur auf fertigem Gebiet');}
  const sum=Array(n).fill(0);for(const e of S.log){for(const p of e.w)sum[p]+=e.v;const s=e.l.reduce((a,l)=>a+l[0]*l[1],0)*(e.x||1);if(s!==e.v)fail('Rechnung '+JSON.stringify(e));if('SC'.includes(e.k)){w.regel++;w.punkte+=e.v*e.w.length}if(e.x)w.punkte+=e.v/2*e.w.length}
  if(sum.join()!==S.pl.map(p=>p.score).join())fail('Summe '+sum+' '+S.pl.map(p=>p.score));S.pl.forEach((p,i)=>{const on=Object.values(S.tiles).filter(t=>t.f&&t.f.p===i).length;if(on+p.fl!==FL)fail('Figuren '+RULES[m]+' '+on+'+'+p.fl)});w.n++;w.karten+=Object.keys(S.tiles).length/len;games++}
for(const k in st){const w=st[k];console.log(k.padEnd(8),'je Partie:',Object.entries(w).filter(([q,v])=>q!=='n'&&v).map(([q,v])=>q+' '+(v/w.n).toFixed(1)).join(', '))}
console.log(ok,'Prüfungen ok,',games,'ganze Partien ok');
