// Sucht einen schönen, abwechslungsreichen Aufbau für das Startbild
const fs=require('fs');const src=['core','engine'].map(f=>fs.readFileSync(__dirname+'/../src/'+f+'.js','utf8')).join('\n');
const api=new Function('document','localStorage','matchMedia',src+';return{newGame,act,botMove,segs,rng,D,xy,flagOpts}')({getElementById(){}},{getItem(){return null}},()=>({matches:false}));
const{newGame,act,botMove,segs,rng,D,xy,flagOpts}=api;let best=null,bv=-1e9;
for(let sd=1;sd<900;sd++){Math.random=rng(sd);const S=newGame([{name:'A',c:0},{name:'B',c:2},{name:'C',c:1}],72,0);let g=0;while(Object.keys(S.tiles).length<24&&g++<60){const q=S.cur;act(S,q,{t:'draw'});if(S.ph!=='place')break;const m=botMove(S,q);act(S,q,{t:'place',k:m.k,r:m.r});const o=flagOpts(S,q);act(S,q,{t:'flag',s:m.s??(o.length&&S.pl[q].fl>3?o[0]:null)})}
  const P=Object.keys(S.tiles).map(xy),w=Math.max(...P.map(p=>p[0]))-Math.min(...P.map(p=>p[0]))+1,h=Math.max(...P.map(p=>p[1]))-Math.min(...P.map(p=>p[1]))+1;const T=Object.values(S.tiles),L=T.filter(t=>D[t.d].l).length,B=T.filter(t=>D[t.d].r.length).length,F=T.filter(t=>t.f),kinds=new Set(F.map(t=>segs(t)[t.f.s].k)).size,wat=T.filter(t=>D[t.d].w.length).length;
let adj=0;for(const k in S.tiles){const[x,y]=xy(k);if(S.tiles[(x+1)+','+y])adj++;if(S.tiles[x+','+(y+1)])adj++}
  const v=adj*2.4-Math.abs(w-h)*2.5-Math.max(w,h)*2.5+(L===1?12:0)+Math.min(B,8)*1.8+kinds*5+Math.min(F.length,9)*.8+Math.min(wat,16)*.6;if(v>bv){bv=v;best={v,adj,sd,w,h,L,B,F:F.length,kinds,S}}}
const S=best.S;console.log('Wert',best.v.toFixed(1),'Nachbarn',best.adj,best.sd,best.w+'x'+best.h,'Leuchttürme',best.L,'Brücken',best.B,'Figuren',best.F,'Arten',best.kinds);
fs.mkdirSync(__dirname+'/../build',{recursive:true});fs.writeFileSync(__dirname+'/../build/demo.json',JSON.stringify({map:0,len:72,first:0,cur:0,tn:1,last:null,ph:'demo',deck:0,tile:null,pl:S.pl.map(p=>({name:p.name,c:p.c,score:0,fl:p.fl})),tiles:S.tiles}));
