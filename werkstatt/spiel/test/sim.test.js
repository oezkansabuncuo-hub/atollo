// Gleichzeitiger Modus: zufällig verschränkte Züge, danach muss alles aufgehen
const fs=require('fs');const src=['core','engine'].map(f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')).join('\n');
const X=new Function('document','localStorage','matchMedia',src+';return{newGame,act,legal,botMove,flagOpts,feat,segs,stamp,foresee,canUndo,cid,closedAt,FL}')({getElementById(){}},{getItem(){return null}},()=>({matches:false}));
const{newGame,act,legal,botMove,flagOpts,feat,segs,stamp,foresee,canUndo,cid,FL}=X;let games=0,acts=0,rej=0,undo=0,swaps=0,conf=0,ev=0;const fail=m=>{console.log('FEHLER',m);process.exit(1)};
for(let g=0;g<240;g++){const n=2+g%5,len=g%7===0?200:72;const S=newGame(Array.from({length:n},(_,i)=>({name:'P'+i,c:i})),len,0,{sim:1,lim:30}),R=JSON.parse(JSON.stringify(S));let guard=0;
  const plan=Array(n).fill(null);
  while(S.ph!=='end'){if(++guard>20000)fail('hängt');const o=[...Array(n).keys()].filter(p=>S.h[p].ph!=='done');if(!o.length)fail('Runde ohne Handelnde');const p=o[Math.random()*o.length|0],h=S.h[p];let a;
    if(h.ph==='draw')a={t:'draw'};else if(h.ph==='place'){if(!Object.keys(legal(S,h.tile)).length){a={t:'swap'};swaps++}
      // Geplanter Platz kann inzwischen weg sein: genau das soll abgelehnt werden
      else if(plan[p]&&plan[p].rd===S.rd){a={t:'place',k:plan[p].k,r:plan[p].r};plan[p]=null}else{const m=botMove(S,p);plan[p]={...m,rd:S.rd};if(Math.random()<.6)continue;a={t:'place',k:m.k,r:m.r};plan[p]=null}}
    else{if(Math.random()<(g%3?.06:.45)&&canUndo(S,p)){a={t:'undo'};undo++}else{const O=flagOpts(S,p);a={t:'flag',s:O.length&&Math.random()<.7?O[Math.random()*O.length|0]:null}}}
    if(act(S,p,a)){acts++;if(!act(R,p,a)||stamp(S)!==stamp(R))fail('Gleichlauf');if(a.t==='undo')for(const e of S.log){const[k,s]=e.at.split('|');if(!S.tiles[k]||feat(S,k,+s).open)fail('abgerechnetes Gebiet durch Zurücknehmen wieder offen')}}else{rej++;if(a.t!=='place')fail('abgelehnt '+a.t);conf++}}
  games++;ev+=S.log.length;const sum=Array(n).fill(0),seen=new Set();for(const e of S.log){for(const p of e.w)sum[p]+=e.v;if(!e.e){const[k,s]=e.at.split('|');const c=cid(feat(S,k,+s));if(seen.has(c))fail('doppelt gewertet');seen.add(c)}}
  if(sum.join()!==S.pl.map(p=>p.score).join())fail('Summe');const fin=new Set();for(const k in S.tiles)segs(S.tiles[k]).forEach((q,i)=>{const F=feat(S,k,i);if(!F.open){const c=cid(F);if(!seen.has(c))fail('fertiges Gebiet nicht gewertet '+c);if(F.flags.length)fail('Figur steht auf fertigem Gebiet')}});
  S.pl.forEach((p,i)=>{const on=Object.values(S.tiles).filter(t=>t.f&&t.f.p===i).length;if(on+p.fl!==FL)fail('Figuren '+on+'+'+p.fl)});const exp=S.rds*n+1;if(Object.keys(S.tiles).length>exp||Object.keys(S.tiles).length<exp-n)fail('Kartenzahl '+Object.keys(S.tiles).length+' erwartet '+exp)}
// Unterschiedliche Karten auf der Hand müssen beim Abgleich zwischen Geräten auffallen
{const S=newGame([{name:'A',c:0},{name:'B',c:1}],72,0,{sim:1}),R=JSON.parse(JSON.stringify(S));R.h[1].tile={d:(R.h[1].tile.d+1)%19,t:0};if(stamp(S)===stamp(R))fail('Abgleich übersieht andere Karte auf der Hand')}
// Zu früh, doppelt oder für andere handeln geht nicht
{const S=newGame([{name:'A',c:0},{name:'B',c:1}],72,0,{sim:1});if(act(S,0,{t:'place',k:'0,1',r:0}))fail('Ablegen ohne Karte');if(!act(S,0,{t:'draw'})||act(S,0,{t:'draw'}))fail('zweimal ziehen');if(act(S,0,{t:'swap'})&&Object.keys(legal(S,S.h[0].tile)).length)fail('Tauschen trotz passender Plätze');if(act(S,2,{t:'draw'}))fail('unbekannte Person')}
// Der Computer legt seine eigene Karte und lässt Plätze aus, die gerade jemand anderes ansieht
{const S=newGame([{name:'A',c:0},{name:'B',c:1}],72,0,{sim:1});act(S,0,{t:'draw'});act(S,1,{t:'draw'});for(const p of[0,1]){const L=legal(S,S.h[p].tile),K=Object.keys(L),m=botMove(S,p);if(!L[m.k]?.includes(m.r))fail('Computer legt ungültig');for(const k of K){const q=botMove(S,p,new Set(K.filter(x=>x!==k)));if(q.k!==k)fail('Computer schnappt belegten Blick weg')}if(!L[botMove(S,p,new Set(K)).k])fail('Computer findet nichts mehr')}}
console.log(games,'Partien ok,',acts,'Züge,',conf,'mal war jemand schneller,',undo,'zurückgenommen,',swaps,'Karten getauscht, Wertungen je Partie',(ev/games).toFixed(1));
