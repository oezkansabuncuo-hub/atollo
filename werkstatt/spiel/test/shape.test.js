// Passt die Form jeder Karte zu ihren Regeln? Figurenplätze, Gewässer, Stege, Landanteil
const fs=require('fs');const rd=f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8');const F=[];
new Function('console','matchMedia','localStorage','document','F',rd('engine.js')+rd('core.js').replace(/const \$=.*\n/,'')+rd('shape.js')+`
let land=0,n=0;D.forEach((d,di)=>{const g=G[di],sg=segs({d:di,r:0});let a=0;for(let x=1;x<100;x+=2)for(let y=1;y<100;y+=2)if(g.land(x,y)>-1.6)a++;land+=a/25*d.n;n+=d.n;
  g.at.forEach((p,i)=>{if(g.reg(...p)!==i)F.push(['Figurenplatz im falschen Gebiet',di,d.e,sg[i].k,g.reg(...p)]);if(g.dist(i,...p)<(sg[i].k==='W'?3.5:sg[i].k==='R'?3:3.9))F.push(['Figurenplatz zu nah am Rand',di,d.e,sg[i].k,g.dist(i,...p).toFixed(1)])});
  // Gewässer: jede Halbkante gehört zum richtigen Gebiet
  d.w.forEach(([h],wi)=>h.forEach(q=>{const e=q>>1,o=q&1?25:-25,x=50+DX[e]*49-DY[e]*o,y=50+DY[e]*49+DX[e]*o;const s=d.i.length+d.r.length+(d.l?1:0)+wi;if(g.reg(x,y)!==s)F.push(['Halbkante im falschen Gewässer',di,d.e,q,g.reg(x,y),s])}));
  // Ein Steg endet auf der Insel und nicht im Wasser davor
  if(!g.many)g.br.forEach((P,i)=>{if(d.r[i].length>1)return;const l=g.land(...P[P.length-1]);if(l<1.9)F.push(['Steg endet im Wasser',di,d.e,l.toFixed(1)])})});
const L=land/n;console.log('Land',L.toFixed(1)+'%');if(L<67.5||L>72)F.push(['Landanteil',L.toFixed(1)])`)(console,()=>({matches:false}),{getItem(){return null}},{},F);
for(const f of F)console.log('FEHLT',f.join(' '));console.log(F.length?F.length+' FEHLER':'Alles ok, Kartenformen');process.exit(F.length?1:0);
