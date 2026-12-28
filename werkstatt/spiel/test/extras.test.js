// Zusätze nach Carcassonne-Vorbild, beide abschaltbar: Palast und Rasthaus.
// Erst jeden für sich nachrechnen, dann viele ganze Partien in beiden Spielweisen im Gleichlauf auf zwei „Geräten“
const fs=require('fs');const src=['core','engine'].map(f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')).join('\n');
const X=new Function('document','localStorage','matchMedia',src+';return{newGame,act,legal,botMove,flagOpts,feat,segs,stamp,calc,inspect,figWorth,finish,luecken,rest,fits,rim,D,EXTRA}')({getElementById(){}},{getItem(){return null}},()=>({matches:false}));
const{newGame,act,botMove,feat,segs,stamp,calc,inspect,figWorth,finish,luecken,rest,fits,rim,D,EXTRA}=X;
let ok=0;const is=(n,v,x)=>{if(!v){console.log('FEHLER',n,x!==undefined?JSON.stringify(x):'');process.exit(1)}ok++},P=n=>Array.from({length:n},(_,i)=>({name:'P'+i,c:i})),clone=o=>JSON.parse(JSON.stringify(o));

/* Ohne Zusätze bleibt alles, wie es war */
{for(let i=0;i<20;i++){const S=newGame(P(3),72,i%6);is('ohne Zusatz keine Spur davon',!S.ex&&S.deck.every(c=>c.t<2))}
 is('zwei Zusätze zur Wahl',EXTRA.join()==='pal,gast');is('Unbekanntes und Ausgeschaltetes zählt nicht',!newGame(P(2),72,0,{ex:{pal:0,quatsch:1}}).ex)}
/* Kartensatz */
{for(const[len,a,b]of[[72,3,6],[200,8,17],[500,21,42]]){const S=newGame(P(2),len,0,{ex:{pal:1,gast:1}}),Q=S.deck.filter(c=>c.t===3),G=S.deck.filter(c=>c.t===4);
  is(`${len} Karten: ${a} Paläste`,Q.length===a&&Q.every(c=>D[c.d].i.length===1&&D[c.d].i[0].length===1),Q.length);is(`${len} Karten: ${b} Rasthäuser`,G.length===b&&G.every(c=>D[c.d].r.length===1),G.length);is('gleich viele Karten wie sonst',S.deck.length===len-1)}
 const T=newGame(P(2),72,0,{ex:{pal:1}});is('jeder Zusatz einzeln',T.deck.some(c=>c.t===3)&&!T.deck.some(c=>c.t===4))}
const mk=(tiles,x={},ex={})=>({pl:[{name:'a',score:0,fl:7},{name:'b',score:0,fl:7}],tiles,cur:0,first:0,deck:[{d:1,t:0},{d:1,t:0},{d:1,t:0}],n:0,log:[],tn:1,len:72,fl:7,ex,ph:'flag',...x});
const T=(d,r=0,t=0,f=null)=>({d,r,t,f});
/* Palast: volle Insel aus fünf Karten. d1 = ganz Land, d9 = Landspitze (Land im Norden) */
{const B=(t,f)=>({'0,0':T(1,0,t,f),'0,-1':T(9,2),'1,0':T(9,3),'0,1':T(9,0),'-1,0':T(9,1)});
 let S=mk(B(0,{s:0,p:0}),{last:'0,1'});S.pl[0].fl=6;act(S,0,{t:'flag',s:null});is('fertige Insel ohne Palast: 5 × 2',S.pl[0].score===10,S.pl[0].score);
 S=mk(B(3,{s:0,p:0}),{last:'0,1'},{pal:1});S.pl[0].fl=6;is('Vorschau kennt den Palast',figWorth(S,0,'0,0').v===15);act(S,0,{t:'flag',s:null});is('fertige Insel mit Palast: 5 × 3',S.pl[0].score===15&&S.pl[0].fl===7,S.pl[0].score);
 S=mk({'0,0':T(1,0,3,{s:0,p:0}),'0,-1':T(9,2)},{ph:'draw',deck:[]},{pal:1});const I=inspect(S,'0,0',0);is('unfertig ist sie nichts wert, fertig 3 je Karte',I.now.v===0&&I.goal===6,I);finish(S);is('bleibt sie offen, gibt es nichts',S.pl[0].score===0&&S.log[0].w.length===0,S.log)
 S=mk({'0,0':T(1,0,3,{s:0,p:0}),'1,0':T(1,0,1)},{ph:'draw',deck:[]},{pal:1});is('Truhen zählen mit Palast auch 3, der Palast selbst ist keine Truhe',inspect(S,'0,0',0).goal===9&&inspect(S,'0,0',0).tr===1)}
/* Rasthaus: zwei Leuchtturmkarten mit Steg, die sich treffen (d16: Brücke im Süden) */
{const B=(t,f)=>({'0,0':T(16,0,t,f),'0,1':T(16,2)}),R=segs(T(16)).findIndex(q=>q.k==='R');
 let S=mk(B(0,{s:R,p:0}),{last:'0,1'});S.pl[0].fl=6;act(S,0,{t:'flag',s:null});is('Brücke ohne Rasthaus: 2 × 1',S.pl[0].score===2,S.pl[0].score);
 S=mk(B(4,{s:R,p:0}),{last:'0,1'},{gast:1});S.pl[0].fl=6;act(S,0,{t:'flag',s:null});is('Brücke mit Rasthaus: 2 × 2',S.pl[0].score===4,S.pl[0].score);
 S=mk({'0,0':T(16,0,4,{s:R,p:0})},{ph:'draw',deck:[]},{gast:1});finish(S);is('offene Brücke mit Rasthaus: nichts',S.pl[0].score===0);
 S=mk({'0,0':T(0,0,4,{s:0,p:0})},{ph:'draw',deck:[]},{gast:1});is('das Rasthaus zählt nur für die Brücke, nicht für die Insel daneben',feat(S,'0,0',0).tr===0&&calc(S,feat(S,'0,0',0),true).v===1)}
/* Überblick: Restkarten und Lücken, die offen bleiben */
{const S=mk({'0,0':T(1),'1,1':T(15),'0,2':T(1),'-1,1':T(15)},{ph:'draw',deck:[{d:1,t:0},{d:15,t:0}]});
 is('Land oben und unten, Wasser an den Seiten: mit den Restkarten nicht zu füllen',luecken(S).includes('0,1'),luecken(S));is('normale Plätze gehören nicht dazu',!luecken(S).includes('0,-1')&&!luecken(S).includes('2,1'));
 S.deck.push({d:7,t:0});is('mit einer passenden Karte im Stapel ist der Platz wieder offen',!luecken(S).includes('0,1'));S.deck.pop();S.tile={d:7,t:0};is('auch die Karte in der Hand zählt',!luecken(S).includes('0,1'));S.ph='flag';S.last='1,1';is('liegt sie schon auf dem Tisch, zählt sie nicht mehr',luecken(S).includes('0,1'));{const Z=clone(S);delete Z.tiles['1,1'];is('… erst wenn man sie dort auch sieht',!luecken(S,Z).includes('0,1'))}
 let beiFigur=0;const nach=S=>{const da=[...S.deck,...(S.sim?S.h.filter(h=>h.ph!=='flag').map(h=>h.tile).filter(Boolean):S.tile&&S.ph!=='flag'?[S.tile]:[])],soll=rim(S).filter(k=>!da.some(c=>[0,1,2,3].some(r=>fits(S,k,{d:c.d,r}))));is('Lücken stimmen mit dem Nachrechnen überein',luecken(S).join()===soll.join(),[luecken(S),soll]);if(S.sim?S.h.some(h=>h.ph==='flag'):S.ph==='flag')beiFigur++};
 for(let g=0;g<24;g++){const S=newGame(P(3),72,g%6,{sim:g%2,ex:{pal:1,gast:1}});for(let z=0;z<90&&S.ph!=='end';z++){const p=S.sim?S.h.findIndex(h=>h.ph!=='done'):S.cur,h=S.sim?S.h[p]:S;if(h.ph==='draw')act(S,p,{t:'draw'});else if(h.ph==='place'){const m=botMove(S,p);if(!m||!act(S,p,{t:'place',k:m.k,r:m.r}))act(S,p,{t:'swap'})}else act(S,p,{t:'flag',s:null});if(z>30&&z%3===g%3&&S.ph!=='end')nach(S)}
  if(S.ph==='end')continue;nach(S);
  const R=rest(S);is('Restkarten: Summe = Stapel',R.reduce((a,q)=>a+q.n,0)===S.deck.length);is('Truhen, Paläste und Rasthäuser sind darin ausgewiesen',R.reduce((a,q)=>a+q.truhe,0)===S.deck.filter(c=>c.t===1).length&&R.reduce((a,q)=>a+q.pal,0)===S.deck.filter(c=>c.t===3).length&&R.reduce((a,q)=>a+q.gast,0)===S.deck.filter(c=>c.t===4).length);is('jede Kartenart kommt vor, auch wenn keine mehr da ist',R.length===D.length)}
 is('auch mitten im Zug nachgerechnet',beiFigur>50,beiFigur)}
/* Ganze Partien: zwei Geräte im Gleichlauf, jede Mischung, mit und ohne Weltregel, reihum und gleichzeitig */
let spiele=0,pal=0,gast=0;
for(let g=0;g<240;g++){const n=2+g%11,ex={pal:g&1,gast:g>>1&1},sim=g%3===2?1:0,S=newGame(P(n),g%16===15?200:72,g%6,{ex,sim,rule:g>>4&1,fl:[7,10,14][g%3]}),Z=clone(S);let z=0;
 const tu=(p,a)=>{const v=act(S,p,a);if(v&&!act(Z,p,a)){console.log('FEHLER Gleichlauf',g,a);process.exit(1)}if(v&&stamp(S)!==stamp(Z)){console.log('FEHLER Abdruck',g,a);process.exit(1)}return v};
 while(S.ph!=='end'&&z++<9000){const L=sim?S.h.map((h,i)=>h.ph!=='done'?i:-1).filter(i=>i>=0):[S.cur],p=L[Math.random()*L.length|0],h=sim?S.h[p]:S;
  if(h.ph==='draw')tu(p,{t:'draw'});else if(h.ph==='place'){const m=botMove(S,p);S._m=m;if(m){if(!tu(p,{t:'place',k:m.k,r:m.r}))tu(p,{t:'swap'});h._m=m}else tu(p,{t:'swap'})}
  else if(h.ph==='flag'){const m=h._m||{},a={t:'flag',s:m.s??null};if(!tu(p,a))tu(p,{t:'flag',s:null});delete h._m}}
 if(S.ph!=='end'){console.log('FEHLER hängt',g);process.exit(1)}spiele++;
 S.pl.forEach((q,i)=>{is('Figuren gehen nicht verloren',Object.values(S.tiles).filter(t=>t.f&&t.f.p===i).length+q.fl===S.fl,q);is('Protokoll = Punktestand',S.log.reduce((a,e)=>a+(e.w.includes(i)?e.v:0),0)===q.score)});
 for(const e of S.log){is('Rechnung stimmt',e.l.reduce((a,l)=>a+l[0]*l[1],0)*(e.x||1)===e.v);if(e.l[0]&&e.l[0][1]===3&&e.k==='I')pal++;if(e.l[0]&&e.l[0][1]===2&&e.k==='R')gast++}}
is('beides kam wirklich vor',pal>60&&gast>100,{pal,gast});
console.log(ok,'Prüfungen ok,',spiele,'ganze Partien ok. Gewertete Paläste',pal,'Rasthäuser',gast);
