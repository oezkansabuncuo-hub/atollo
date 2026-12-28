// Kartensatz, Zahl der Figuren und große Runden: reine Regeln, ohne Oberfläche
const fs=require('fs');const src=fs.readFileSync(__dirname+'/../src/engine.js','utf8');let schlecht=0;
new Function('console','pruef',src+`
const P=n=>Array.from({length:n},(_,i)=>({name:'P'+i}));
/* Welche Ränder gibt es? Jede Folge aus Insel, Brücke, Wasser zählt unabhängig von der Drehung */
const dreh=e=>[0,1,2,3].map(r=>e.slice(r)+e.slice(0,r)).sort()[0],da=new Set(D.map(d=>dreh(d.e))),alle=new Set();for(const a of'IRW')for(const b of'IRW')for(const c of'IRW')for(const d of'IRW')alle.add(dreh(a+b+c+d));
const fehlt=[...alle].filter(e=>!da.has(e)).sort();
pruef('Nur Brückenkreuzungen ohne Insel und das reine Brückenkreuz fehlen im Kartensatz',fehlt.join()==='IRIR,RRRR,RRRW',fehlt.join());
const wasser=D.filter(d=>d.e==='WWWW'&&!d.l);pruef('Es gibt Karten, die nur Wasser zeigen',wasser.length===1&&wasser[0].n>=3,JSON.stringify(wasser));
/* Jede Halbkante gehört zu genau einem Gewässer, jede andere Kante zu genau einer Insel oder Brücke */
let kaputt=[];D.forEach((d,i)=>{[0,1,2,3].forEach(e=>{const n=k=>d[k].filter(g=>g.includes(e)).length,w=h=>d.w.filter(([q])=>q.includes(h)).length;const c=d.e[e];if(n('i')!==(c==='I'?1:0)||n('r')!==(c==='R'?1:0))kaputt.push([i,e]);for(const h of[2*e,2*e+1])if(w(h)!==(c==='I'?0:1))kaputt.push([i,'h'+h])});d.w.forEach(([,c])=>c.forEach(j=>{if(!d.i[j])kaputt.push([i,'ufer'])}))});
pruef('Alle Ränder aller Karten sind genau einmal vergeben',!kaputt.length,JSON.stringify(kaputt));
/* Lücken, in die keine Karte mehr passt: vorher im Schnitt etwa 2,4 je Runde mit 72 Karten */
let tot=0,N=240;for(let g=0;g<N;g++){const S=newGame(P(4),72,3);while(S.ph!=='end'){const p=S.cur;act(S,p,{t:'draw'});if(S.ph==='end')break;const m=botMove(S,p);act(S,p,{t:'place',k:m.k,r:m.r});act(S,p,{t:'flag',s:m.s})}
  tot+=rim(S).filter(k=>[0,1,2,3].filter(e=>S.tiles[nb(k,e)]).length>1&&!canFit(S,k)).length}
console.log('Unlösbare Lücken je Runde:',(tot/N).toFixed(2));pruef('Weniger unlösbare Lücken als mit dem alten Kartensatz (1,9)',tot/N<1.55,(tot/N).toFixed(2));
/* Zahl der Figuren */
const F1=newGame(P(3),200,0,{fl:14});pruef('Die Zahl der Figuren lässt sich einstellen',F1.fl===14&&F1.pl.every(p=>p.fl===14),F1.fl+' '+F1.pl.map(p=>p.fl));
const F2=newGame(P(3),72);pruef('Ohne Angabe hat jede Person sieben Figuren',F2.fl===7&&F2.pl.every(p=>p.fl===7),F2.fl+' '+F2.pl.map(p=>p.fl));
pruef('Unsinnige Angaben werden abgefangen',newGame(P(2),72,0,{fl:99}).fl===14&&newGame(P(2),72,0,{fl:1}).fl===7,'');
/* Zwölf Leute, reihum und gleichzeitig */
for(const sim of[0,1]){const S=newGame(P(12),200,3,{sim,fl:10});let g=0;if(!sim)while(S.ph!=='end'&&g++<2000){const p=S.cur;act(S,p,{t:'draw'});if(S.ph==='end')break;const m=botMove(S,p);act(S,p,{t:'place',k:m.k,r:m.r});act(S,p,{t:'flag',s:m.s})}
  else while(S.ph!=='end'&&g++<3000)for(let p=0;p<12;p++){const h=S.h[p];if(h.ph==='draw')act(S,p,{t:'draw'});else if(h.ph==='place'){const m=botMove(S,p);act(S,p,m?{t:'place',k:m.k,r:m.r}:{t:'swap'})}else if(h.ph==='flag'){const o=flagOpts(S,p);act(S,p,{t:'flag',s:o.length?o[0]:null})}}
  const zug=S.pl.map((_,p)=>S.log.length);pruef('Zwölf Leute spielen '+(sim?'gleichzeitig':'reihum')+' eine Runde zu Ende',S.ph==='end'&&S.pl.length===12&&Object.keys(S.tiles).length>180&&S.pl.reduce((a,p)=>a+p.score,0)>0,S.ph+' '+Object.keys(S.tiles).length)}
`)(console,(t,ok,was)=>{console.log((ok?'ok     ':'FEHLT  ')+t+(ok?'':'  → '+was));if(!ok)schlecht++});
console.log(schlecht?schlecht+' FEHLER':'Alles ok, Kartensatz');process.exit(schlecht?1:0);
