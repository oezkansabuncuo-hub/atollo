const fs=require('fs');const rd=f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8');
new Function('console','matchMedia','localStorage','document',rd('engine.js')+rd('core.js').replace(/const \$=.*\n/,'')+rd('shape.js')+`
let land=0,n=0;D.forEach((d,di)=>{const g=G[di],sg=segs({d:di,r:0});let a=0;for(let x=1;x<100;x+=2)for(let y=1;y<100;y+=2)if(g.land(x,y)>-1.6)a++;land+=a/25*d.n;n+=d.n;
  g.at.forEach((p,i)=>{if(g.reg(...p)!==i)console.log('Figurplatz im falschen Gebiet',di,i,sg[i].k,g.reg(...p));if(g.dist(i,...p)<(sg[i].k==='W'?3.5:sg[i].k==='R'?3:3.9))console.log('knapp',di,i,sg[i].k,g.dist(i,...p).toFixed(1))});
  // Gewässer: jede Halbkante gehört zum richtigen Gebiet
  d.w.forEach(([h],wi)=>h.forEach(q=>{const e=q>>1,o=q&1?25:-25,x=50+DX[e]*49-DY[e]*o,y=50+DY[e]*49+DX[e]*o;const s=d.i.length+d.r.length+(d.l?1:0)+wi;if(g.reg(x,y)!==s)console.log('Halbkante',di,q,g.reg(x,y),s)}))});
console.log('Land',(land/n).toFixed(1)+'%')`)(console,()=>({matches:false}),{getItem(){return null}},{});
