/* =====================================================================
   WELT 6 — TOKIO: Abendgold, Kirschblüte, Ziegeldächer, Bahnviadukte
   Gezeichneter Look: Licht in klaren Stufen, feine Tuschelinien
   ===================================================================== */
{
const M=(n,f,o)=>model('tokyo',n,f,o),P1=['#e67fa4','#ffc4d6','#fff0f3'],WA='#f2e4cf',WB='#d9c4a6',WO=['#5a3424','#8f5a3c'],TI=['#4a63a6','#86a6e0'],TG=['#2f8a80','#74cdb8'],TR=['#b04a30','#ee8a5c'],RED='#d8402c',GOLD='#e9b64a',ST=['#8d8894','#c9c3c6'],LI='#ffd08a';
const box=(k,x,y,z,w,h,d,c,m=[.85],ry=0)=>k.add('box',{x,y,z,sx:w,sy:h,sz:d,c,m,ry});
const lit=(k,x,y,z,w,h,d,e=1.5,c=LI)=>k.add('box',{x,y,z,sx:w,sy:h,sz:d,c,m:[.6,0,e]});
const fac=(k,x,y,z,w,h,d,t,c)=>k.add('box',{x,y,z,sx:w,sy:h,sz:d,c,m:[.7,0,-t,0]});
// Geschwungenes Dach: Ringe vom First zur Traufe, die Ecken heben sich
function roofJ(k,l,o){const{x=0,y=0,z=0,w,d,h,lift=.35,rx=.5,rz=.04,c=TI,ry=0,ridge=GOLD}=o,n=l?2:4,P=[],R=[];for(let i=0;i<=n;i++){const t=i/n,a=lerp(rx,1,t)*w/2,b=lerp(rz,1,t)*d/2,yy=h*Math.pow(1-t,1.55),L=lift*t*t*t;R.push([[-a,yy+L,-b],[0,yy,-b],[a,yy+L,-b],[a,yy,0],[a,yy+L,b],[0,yy,b],[-a,yy+L,b],[-a,yy,0]])}
  for(let i=0;i<n;i++)for(let j=0;j<8;j++){const q=(j+1)%8,A=R[i][j],B=R[i][q],C=R[i+1][j],E=R[i+1][q];P.push(...A,...B,...C,...B,...E,...C)}
  const T0=R[0];for(let j=1;j<7;j++)P.push(...T0[0],...T0[j+1],...T0[j]);const u=R[n],cn=[0,-.12,0];for(let j=0;j<8;j++)P.push(...cn,...u[j],...u[(j+1)%8]);
  k.add({p:new Float32Array(P),n:null},{x,y,z,ry,flat:true,c,m:[.7]});if(!l&&ridge){const L=w*rx+.35;k.add('box',{x,y:y+h-.04,z,sx:L,sy:.2,sz:.3,ry,c:ridge===GOLD?'#3d4763':ridge,m:[.7]})}}
const sak=(k,l,s,c,o={})=>{const F=leafC(...c),fc=['#ffb3cb','#ffd9e4','#f58fb0'].map(lin3);if(l<2)k.tube(l?[[0,-.4,0],[.2,2.8,0]]:[[0,-.5,0],[.15,1.3,.1],[-.1,2.6,0],[.4,3.8,.1]],l?[.34,.2]:[.42,.3,.24,.14],l?4:6,{c:['#3d2530','#6b4650']});
  if(!l){k.tube([[0,1.8,0],[1.5,3.4,.5]],[.2,.1],4,{c:'#54363f'});k.tube([[0,2,0],[-1.4,3.5,-.5]],[.18,.09],4,{c:'#54363f'})}const q={fl:l?0:26,fs:.36,fc,sway:.7};if(l>1){crown(k,l,0,4.1,0,2.7,1.7,F,q);return}
  crown(k,l,.1,4.5,0,2,1.35,F,q);crown(k,l,1.6,3.9,.6,1.6,1.05,F,q);crown(k,l,-1.55,4,-.5,1.65,1.1,F,q);if(!l){crown(k,l,.3,3.8,-1.7,1.4,.95,F,q);crown(k,l,-.4,3.7,1.6,1.45,.95,F,q);crown(k,l,.4,5.4,.2,1.3,.85,F,q)}};
M('sakura_a',(k,l)=>sak(k,l,1,P1),{l3:1});M('sakura_b',(k,l)=>sak(k,l,1,['#d96a94','#f7a8c2','#ffdbe5']),{l3:1});
M('tree',(k,l)=>{const F=leafC('#2f6b4a','#5fa35c','#b5d67a');if(l<2)k.tube([[0,-.4,0],[.1,2.8,0]],[.32,.18],l?4:5,{c:['#4a3226','#7a5a42']});crown(k,l,0,4.2,0,1.9,1.7,F,{fl:14,fs:.36,fc:['#7dbd62','#a7d07a'].map(lin3)});if(l<2){crown(k,l,1.1,3.4,.5,1.3,1.1,F);crown(k,l,-1,3.5,-.5,1.3,1.1,F)}},{l3:1});
M('pine',(k,l)=>{const F=leafC('#1f4a40','#3f7a5a','#86ad6a');k.tube([[0,-.4,0],[.6,1.6,0],[.1,3,.2],[.7,4.4,0]],[.34,.26,.2,.1],l?4:6,{c:['#4a2f26','#80594a']});for(const[x,y,z,r]of[[1.5,2.6,.2,1.3],[-1,3.4,.2,1.25],[.7,4.7,0,1.35]])crown(k,1,x,y,z,r,.5,F)});
M('hedge',(k,l)=>{k.blob({y:.5,sx:1,sy:.7,sz:.9,c:leafC('#2f6b4a','#559a5a','#a5cc78'),m:[.9,0,0,.3],lo:1,k:.2})},{small:1,cast:false});
M('flowers',(k,l)=>{for(let i=0;i<7;i++)k.add('ico0',{x:(k.r()-.5)*2.4,z:(k.r()-.5)*2.4,y:.35+k.r()*.25,s:.22+k.r()*.12,c:['#ff8fb0','#ffffff','#ffd36b','#b48af0'][k.r()*4|0]})},{small:1,cast:false});
// Wohnhäuser
const house=v=>(k,l)=>{const w=[4.6,4,5.2][v],d=[3.8,4.4,3.6][v],c=[WA,'#e9d6c6','#cfd8e2'][v],rc=[TI,TR,TG][v];box(k,0,-.4,0,w,2.7,d,c);if(v!==1){roofJ(k,l,{y:2.15,w:w+1.4,d:d+1.4,h:1.3,c:rc,rx:.55});box(k,v?-.7:.5,2.2,-.2,w*.62,2.3,d*.66,c);roofJ(k,l,{x:v?-.7:.5,y:4.35,z:-.2,w:w*.62+1.3,d:d*.66+1.3,h:1.5,c:rc,rx:.5})}else{box(k,0,2.2,-.2,w*.94,2.1,d*.9,c);roofJ(k,l,{y:4.2,z:-.2,w:w+1.2,d:d+1,h:1.6,c:rc,rx:.6})}
  if(!l){const q=v===1?0:v?-.7:.5;box(k,-.8,-.2,d/2+.02,.8,1.7,.08,'#6b4632');lit(k,.9,.7,d/2+.02,1.3,1,.08);box(k,.9,1.18,d/2+.05,1.36,.06,.08,'#6b4632');lit(k,q,3,d*.33-.1+(v===1?.55:0),1.2,.85,.1,1.1);lit(k,w/2+.02,.8,.4,.08,.9,1.1,1.1);box(k,w/2+.25,.2,-1.1,.45,.7,.9,'#e8e8ec');for(const s of[-1,1])box(k,s*(w/2+.9),-.3,d/2+.7,.16,.9,2.4,'#a98f74')}else lit(k,.9,.7,d/2+.02,1.3,1,.08)};
M('house0',house(0));M('house1',house(1));M('house2',house(2));
// Kleine Wohnblöcke mit Balkonen, Wassertank und Reklame
const block=(v)=>(k,l)=>{const h=[9.6,13,11.4,7.6][v],w=[7.2,6.4,8.4,8.8][v],d=[7,6.6,6.4,7.4][v],c=['#efe0cc','#d6dbe6','#e6c9b8','#f4ead8'][v];fac(k,0,-.5,0,w,h,d,[3,1,2,3][v],c);box(k,0,h-.6,0,w+.35,.4,d+.35,['#c8b49c','#9fa8bd','#b98f7c','#cdb898'][v]);
  if(v!==1&&!l)for(let y=1.9;y<h-1.4;y+=2.3){box(k,0,y,d/2+.45,w*.92,.16,.9,'#d8ccbc');box(k,0,y+.1,d/2+.86,w*.92,.75,.08,['#c9b9a2','#aab4c8','#d9a48c','#c8bfa8'][v])}
  if(!l){box(k,-w*.22,h-.3,-d*.2,2.2,1.5,2,'#cfc6ba');k.add('cyl10',{x:w*.24,z:-d*.18,y:h+.1,s:.9,sy:1.7,c:'#b8c4d2'});for(const a of[-1,1])box(k,w*.24+a*.6,h-.3,-d*.18,.1,.6,1.1,'#8a8f9c');for(let i=0;i<3;i++)box(k,-w*.3+i*1.3,h-.3,d*.3,.9,.6,.6,'#e8e8ec');k.add('tub4',{x:-w*.3,z:-d*.3,y:h+1,sx:.05,sy:2.6,sz:.05,c:'#6b6f7b'})}
  const sc=[RED,'#2f6fd0','#f0a81e','#2f9a6a'][v];k.add('box',{x:w/2+.45,z:d*.28,y:h*.32,sx:.85,sy:h*.5,sz:.24,c:sc,m:[.6,0,.35]});if(!l)for(let i=0;i<4;i++)lit(k,w/2+.45,h*.36+i*h*.115,d*.28+.13,.5,h*.07,.06,1.2,'#fff6e8');lit(k,0,.1,d/2+.03,w*.72,1.7,.08,1.25);if(!l){k.add('box',{x:0,y:1.9,z:d/2+.6,sx:w*.86,sy:.12,sz:1.3,rx:.24,c:sc});box(k,-w*.42,-.3,d/2+.5,.8,1.7,.6,'#e8413a',[.5]);lit(k,-w*.42,.35,d/2+.82,.6,.8,.05,1.6,'#e8f6ff')}};
for(let i=0;i<4;i++)M('block'+i,block(i));
// Hochhäuser der Innenstadt
const scr=(k,x,y,z,w,h,c,side)=>k.add('box',{x,y,z,sx:side?.2:w,sy:h,sz:side?w:.2,c,m:[.4,0,-3.75,0]});
M('tower0',(k,l)=>{fac(k,0,-.5,0,8.6,22,8,1,'#b9c8e6');box(k,0,21.3,0,9,.5,8.4,'#8d9bc0');fac(k,.6,21.6,-.4,5,3.4,5,1,'#c9d6ee');for(const s of[-1,1])box(k,s*4.35,-.4,0,.24,21.9,1.4,'#f2f4fb');scr(k,0,12.6,4.1,6,5.4,'#ff8f5a');lit(k,0,.1,4.04,7,2,.08,1.3);if(!l){box(k,-2.4,21.7,2,2,1.4,2,'#cfd4e0');k.add('tub4',{x:1.4,y:24.8,z:-.6,sx:.1,sy:4.6,sz:.1,c:'#e8502e'});box(k,0,2.4,4.5,8.8,.2,1.2,'#e8e4f2')}});
M('tower1',(k,l)=>{k.add('cyl12',{y:-.5,sx:4.4,sy:17.5,sz:4.4,c:'#f4e6d8',m:[.6,0,-2,0]});for(let i=0;i<(l?3:6);i++)k.lathe([[4.42,1.6+i*(l?5.6:2.8)],[4.7,1.8+i*(l?5.6:2.8)],[4.42,2+i*(l?5.6:2.8)]],12,{c:'#ffffff'});k.add('cyl12',{y:17,sx:4.8,sy:.6,sz:4.8,c:'#d8a58c'});k.add('cyl12',{y:17.4,sx:2.6,sy:2,sz:2.6,c:'#f4e6d8'});scr(k,0,8.6,4.35,4.4,5.4,'#ff6a9a');lit(k,0,.1,4.3,4,1.9,.3,1.3);if(!l){k.add('cyl10',{x:0,y:19.2,s:1.1,sy:1.6,c:'#b8c4d2'})}});
M('tower2',(k,l)=>{fac(k,-1.6,-.5,0,5.4,19,7.6,2,'#e6ded6');fac(k,2.9,-.5,.6,3.8,13.4,6.4,3,'#d88a6c');box(k,-1.6,18.4,0,5.8,.5,8,'#b9aca4');box(k,2.9,12.8,.6,4.1,.4,6.7,'#a8664c');k.add('box',{x:1.4,z:4.1,y:4,sx:1.1,sy:9,sz:.3,c:RED,m:[.6,0,.4]});if(!l)for(let i=0;i<6;i++)lit(k,1.4,4.6+i*1.4,4.28,.7,.9,.06,1.3,'#fff6e8');scr(k,-1.9,13,3.9,4.2,3.6,'#4fc8ff');lit(k,0,.1,3.9,7.6,1.8,.1,1.25);if(!l){box(k,-3,18.8,-1.6,2,1.4,2,'#cfc6ba');k.add('cyl10',{x:-.4,z:-1.8,y:18.8,s:.9,sy:1.7,c:'#b8c4d2'})}});
// Laden an der Ecke, neutrales Streifendesign
M('shop',(k,l)=>{box(k,0,-.4,0,7.6,3.4,6,'#fbf6ec');lit(k,0,.1,3.02,6.6,1.9,.08,1.5,'#fff0cf');for(let i=0;i<3;i++)box(k,0,2.2+i*.34,3.06,7.7,.3,.16,['#2f9a8a','#ffffff','#f08a24'][i],[.6,0,.3]);box(k,0,3,0,7.9,.35,6.3,'#c9ced8');if(!l){for(let i=0;i<4;i++)box(k,-2.4+i*1.6,.1,3.08,.1,1.9,.1,'#7a828f');box(k,3.2,3.3,1,1.4,.8,1.4,'#d8dbe2');k.add('tub4',{x:-4.6,z:3.4,y:-.3,sx:.09,sy:4.6,sz:.09,c:'#8a8f9c'});k.add('cyl12',{x:-4.6,z:3.4,y:4.2,sx:.8,sy:.2,sz:.8,rx:Math.PI/2,c:'#f08a24',m:[.5,0,.5]});for(let i=0;i<2;i++){box(k,2.4+i*.95,-.3,3.6,.8,1.6,.6,['#e8413a','#2f6fd0'][i],[.5]);lit(k,2.4+i*.95,.35,3.92,.62,.75,.05,1.5,'#eaf8ff')}}});
M('stall',(k,l)=>{box(k,0,.8,0,3,.2,1.6,'#8f5a3c');for(const a of[-1,1])for(const b of[-1,1])box(k,a*1.35,-.3,b*.7,.12,3,.12,'#6b4632');k.add('gable',{y:2.6,sx:2.2,sy:.7,sz:3.4,ry:Math.PI/2,c:RED});box(k,0,1.9,.82,2.8,.7,.05,'#f6ead6');for(let i=0;i<3;i++)k.add('ico1',{x:-1+i,y:1.6,z:1.05,sx:.24,sy:.32,sz:.24,c:'#ff5a3a',m:[.6,0,1.8]})},{small:1});
// Fünfstöckige Pagode
M('pagoda',(k,l)=>{k.bbox(9.6,1.2,9.6,.15,{y:-.8,c:ST});for(let i=0;i<5;i++){const w=5.6-i*.66,y=.4+i*3.5;box(k,0,y,0,w,2.3,w,i%2?'#f3e3cf':'#f3e3cf');for(const a of[-1,1])for(const b of[-1,1])box(k,a*w/2,y,b*w/2,.34,2.3,.34,RED);box(k,0,y+1.9,0,w+.7,.4,w+.7,RED);if(!l){box(k,0,y+.1,w/2+.06,w*.34,1.6,.08,'#7a2a1f');box(k,0,y-.1,0,w+1.1,.14,w+1.1,'#c0563c');for(const s of[-1,1])lit(k,s*w*.32,y+.6,w/2+.05,.7,.9,.08,1)}roofJ(k,l,{y:y+2.25,w:w+4.2,d:w+4.2,h:1.55,lift:.75,rx:.36,rz:.36,c:TI,ridge:null})}
  k.add('tub6',{y:18.6,sx:.14,sy:5.4,sz:.14,c:GOLD,m:[.35,.8]});for(let i=0;i<(l?3:6);i++)k.add('torus10',{y:19.6+i*.6,s:.55-.05*i,c:GOLD,m:[.35,.8]});k.add('ico0',{y:24.1,s:.3,c:GOLD,m:[.35,.8]})});
// Burg mit weißen Mauern auf Steinsockel
M('castle',(k,l)=>{k.add('box',{y:-1,sx:15.5,sy:5.4,sz:13.5,c:rockC('#77737c','#b9b3b2',null,.6,1.3),m:[.95],d:(x,y,z)=>[x*(1-.24*Math.sqrt(y)),y,z*(1-.26*Math.sqrt(y))]});const W=[[9.6,3.1,8.4],[7.6,2.8,6.6],[5.6,2.6,5],[3.8,2.5,3.6]];let y=4.4;W.forEach(([w,h,d],i)=>{box(k,0,y,0,w,h,d,'#fbf5ea');box(k,0,y,0,w+.1,h*.34,d+.1,'#5a4a4c');if(!l)for(let j=0;j<4-i;j++)for(const s of[-1,1]){box(k,(j-(3-i)/2)*1.7,y+h*.48,s*(d/2+.02),.55,.8,.08,'#4a3a3c');if(j%2)lit(k,(j-(3-i)/2)*1.7,y+h*.5,s*(d/2+.05),.4,.62,.08,1)}roofJ(k,l,{y:y+h-.05,w:w+2.6,d:d+2.6,h:1.7,lift:.6,rx:.6,rz:.5,c:TG,ridge:null});if(!l&&i<3)for(const s of[-1,1])k.add('gable',{y:y+h+.1,z:s*(d/2+.35),sx:w*.36,sy:1.5,sz:1.1,c:TG});y+=h+.9});roofJ(k,l,{y:y-.6,w:5.6,d:5.2,h:2,lift:.55,rx:.62,rz:.05,c:TG,ridge:'#2a4a4c'});for(const s of[-1,1])k.add('cone6',{x:s*1.7,y:y+1.1,sx:.22,sy:1.1,sz:.22,rz:s*-.4,c:GOLD,m:[.3,.9]});box(k,0,-.4,6.3,2.4,2.6,1.6,'#5a4a4c')});
M('torii',(k,l)=>{for(const s of[-1,1]){k.tube([[s*2.5,-.5,0],[s*2.2,5.6,0]],[.38,.3],l?5:9,{c:RED});k.add('cyl8',{x:s*2.5,y:-.4,sx:.55,sy:.8,sz:.55,c:'#3a2a2e'})}box(k,0,4.2,0,5.8,.42,.42,RED);k.add('box',{y:5.5,sx:7.6,sy:.6,sz:.7,c:RED,d:(x,y,z)=>[x,y+x*x*1.6,z]});k.add('box',{y:6.05,sx:8,sy:.28,sz:.9,c:'#33303a',d:(x,y,z)=>[x,y+x*x*3.4,z]});box(k,0,4.6,0,.7,1,.3,'#3a2a2e')});
M('shrine',(k,l)=>{k.bbox(8.4,1,7.2,.12,{y:-.6,c:ST});box(k,0,.4,-.4,5.4,2.7,4.2,'#f3e3cf');for(const x of[-2.7,-.9,.9,2.7])box(k,x,.4,1.9,.34,2.8,.34,RED);box(k,0,2.9,1.9,6,.36,.4,RED);roofJ(k,l,{y:3,z:.3,w:9.4,d:8.2,h:2.9,lift:.8,rx:.5,c:TG,ridge:GOLD});lit(k,0,.6,1.74,2.2,1.9,.1,1.2);if(!l){for(let i=0;i<3;i++)box(k,0,-.5+i*.3,3.9-i*.4,3.2,.3,.6,'#b9b3b2');for(const s of[-1,1]){k.add('cyl8',{x:s*3.4,z:4,y:-.4,sx:.3,sy:1.2,sz:.3,c:'#a7a2a8'});lit(k,s*3.4,.8,4,.6,.5,.6,1.6);k.add('hip',{x:s*3.4,z:4,y:1.3,sx:1.2,sy:.6,sz:1.2,c:'#8d8894'})}}});
M('lantern',(k,l)=>{k.add('cyl6',{y:-.3,sx:.4,sy:.4,sz:.4,c:'#a7a2a8'});k.add('cyl6',{y:0,sx:.18,sy:1.1,sz:.18,c:'#a7a2a8'});lit(k,0,1.05,0,.55,.5,.55,2);k.add('hip',{y:1.5,sx:1.2,sy:.55,sz:1.2,c:'#8d8894'})},{small:1,cast:false});
M('pole',(k,l)=>{k.add('tub5',{y:-.4,sx:.15,sy:8.6,sz:.15,c:'#8f8488'});box(k,0,7.2,0,2,.12,.12,'#6f666c');box(k,0,6.5,0,1.5,.1,.1,'#6f666c');k.add('cyl8',{x:.45,y:5.2,sx:.32,sy:.95,sz:.32,c:'#a9b2ba'});lit(k,-.7,5.7,0,.5,.12,.3,3,'#ffe6b8')},{small:1});
M('wire',(k,l)=>{if(l)return void k.tri([0,0,0],[0,.01,0],[.01,0,0],'#4a3a44');for(const[x,y]of[[-.9,7.35],[0,7.35],[.9,7.35],[.6,6.62]]){const p=[];for(let i=0;i<=6;i++){const t=i/6;p.push([x,y-1.1*4*t*(1-t)*.6,t*16.667])}k.tube(p,.035,3,{c:'#3a3040'})}},{small:1,cast:false});
M('wheel',(k,l)=>{const R=8,n=l?12:24;for(const s of[-1,1]){k.tube([[s*.8,10,0],[s*3.4,-.5,3.2]],.24,5,{c:'#f4eee6'});k.tube([[s*.8,10,0],[s*3.4,-.5,-3.2]],.24,5,{c:'#f4eee6'});const p=[];for(let i=0;i<=n;i++){const a=i/n*TAU;p.push([s*.6,10+Math.cos(a)*R,Math.sin(a)*R])}k.tube(p,.15,4,{c:'#ff8fb0',m:[.6,0,.5]})}for(let i=0;i<12;i++){const a=i/12*TAU;k.tube([[0,10,0],[0,10+Math.cos(a)*R,Math.sin(a)*R]],.06,3,{c:'#f4eee6'});k.add('cyl8',{y:9.2+Math.cos(a)*(R+.4),z:Math.sin(a)*(R+.4),sx:.75,sy:1.2,sz:.75,c:['#ff6a5a','#ffd04a','#5ac8d8','#a88af0'][i%4],m:[.5,0,.25]})}k.add('ico1',{y:10,s:.9,c:'#ffd04a',m:[.5,0,.8]});box(k,0,-.5,0,7,1.2,7,'#d8ccd0')});
M('chest',chestM('#8e2320','#f0bd4f'));
// Palast: goldener Pavillon in drei Stockwerken, obenauf ein Phönix
M('palast',(k,l)=>{const G1=['#c98a24','#f4c558'],g=[.3,.75,.14];hof(k,l,ST);k.bbox(13.4,1.2,12,.14,{y:.4,c:'#c9c3c6',m:[.9]});let y=1.6;
  [[10.4,3,9],[8.8,2.8,7.4],[6.2,2.6,5.2]].forEach(([w,h,d],i)=>{box(k,0,y,0,w,h,d,i?G1:'#f7ecd8',i?g:[.85]);const q=l?3:5;for(let j=0;j<q;j++)for(const s of[-1,1]){const x=(j/(q-1)-.5)*(w-.4);box(k,x,y,s*d/2,.26,h,.26,i?'#a86a1c':RED);if(!l&&j<q-1)lit(k,x+(w-.4)/(q-1)/2,y+.5,s*(d/2+.03),(w-.4)/(q-1)-.7,h-1.1,.08,1.4)}
    if(!l&&i<2)box(k,0,y+h-.2,0,w+1.8,.22,d+1.8,i?'#a86a1c':RED);roofJ(k,l,{y:y+h,w:w+4.2,d:d+4.2,h:i===2?3:1.7,lift:.85,rx:i===2?.3:.72,rz:i===2?.04:.66,c:['#c8871f','#ffd46e'],ridge:null});y+=h+1.05});
  k.add('cone6',{y:y+1.7,sx:.34,sy:1.6,sz:.34,c:GOLD,m:[.25,1,.2]});k.add('ico1',{y:y+3.3,sx:.5,sy:.42,sz:.85,c:GOLD,m:[.25,1,.2]});for(const s of[-1,1])k.tri([s*.2,y+3.4,.2],[s*2,y+4.7,-.3],[s*.3,y+3.3,-.9],GOLD,[.25,1,.2]);k.tri([-.25,y+3.3,-.7],[.25,y+3.3,-.7],[0,y+4.6,-2.1],GOLD,[.25,1,.2])});
// Rasthaus: Teehaus auf Stelzen mit einer Reihe roter Laternen
M('gasthaus',(k,l)=>{pfahl(k,l,WO);box(k,0,5.7,-.5,6.2,2.7,4.6,WA);for(const x of[-3,-1,1,3])box(k,x,5.7,1.84,.24,2.7,.24,'#6b4632');lit(k,0,5.8,1.82,5.8,2.2,.1,1.5);if(!l)for(let i=0;i<9;i++)box(k,-2.8+i*.7,5.8,1.9,.06,2.2,.05,'#6b4632');box(k,0,6.9,1.9,5.8,.07,.05,'#6b4632');
  roofJ(k,l,{y:8.4,z:-.5,w:9.4,d:7.8,h:2.9,lift:.95,rx:.55,c:TI,ridge:GOLD});for(let i=0;i<(l?3:6);i++)k.add('ico1',{x:-3.4+i*(l?3.4:1.36),y:7.9,z:3.5,sx:.42,sy:.52,sz:.42,c:'#ff5a3a',m:[.6,0,1.9]});fenster(k,-2.85,6.7,LI,1.5);schild(k,l,3.9,3.3,'#ff7a4a',2.2)});
// Gitterturm in Rot und Weiß
M('lighthouse',(k,l)=>{k.lathe([[7.4,-1.8],[7.4,.7],[6.9,1],[0,1]],l?8:22,{c:'#cfc6c4'});const hw=y=>{const t=clamp((y-1)/21);return 4.3*Math.pow(1-t,1.75)+.55},ys=l?[1,8,14,22]:[1,4,7,9.6,12,14.4,17,19.6,22],col=i=>i%2?'#fff6ee':'#e8502e';for(let i=0;i<ys.length-1;i++){const a=hw(ys[i]),b=hw(ys[i+1]),y0=ys[i],y1=ys[i+1],c=col(i);const q=[[1,1],[1,-1],[-1,-1],[-1,1]];q.forEach(([sx,sz],j)=>{const n=q[(j+1)%4];k.tube([[sx*a,y0,sz*a],[sx*b,y1,sz*b]],.27-.014*i,4,{c,m:[.6,0,.10]});if(!l){k.tube([[sx*a,y0,sz*a],[n[0]*b,y1,n[1]*b]],.12,3,{c,m:[.6,0,.10]});k.tube([[n[0]*a,y0,n[1]*a],[sx*b,y1,sz*b]],.12,3,{c,m:[.6,0,.10]})}k.tube([[sx*b,y1,sz*b],[n[0]*b,y1,n[1]*b]],.15,3,{c,m:[.6,0,.10]})})}
  const a1=hw(9.6);k.bbox(a1*2+1.6,1.7,a1*2+1.6,.2,{y:9.2,c:'#fff6ee'});lit(k,0,9.8,0,a1*2+1.7,.5,a1*2+1.7,1.8);k.bbox(2.6,1.4,2.6,.15,{y:18.6,c:'#fff6ee'});lit(k,0,19,0,2.7,.45,2.7,2.4);k.tube([[0,21.8,0],[0,30,0]],[.32,.08],5,{c:'#e8502e',m:[.6,0,.15]});k.add('ico1',{y:30.1,s:.34,c:'#ffe2b0',m:[.5,0,7]});box(k,0,.6,0,5.2,2.4,5.2,'#f3e3cf');lit(k,0,1.1,2.62,3.6,1.2,.08,1.6)});
// Bahnviadukt
M('br_deck',(k,l)=>{box(k,0,-1.1,0,10,1.2,5.04,ST);for(const s of[-1,1]){box(k,s*4.75,.1,0,.45,1.1,5.04,'#e4dcd8');if(!l)box(k,s*4.75,1.2,0,.6,.14,5.04,'#b8a9ac')}box(k,0,.1,0,8.6,.14,5.04,'#a08f8c',[.95]);for(const t of[-2.1,2.1])for(const s of[-.72,.72])box(k,t+s,.3,0,.13,.18,5.04,'#6f6a78',[.35,.8]);if(!l)for(let i=0;i<4;i++)for(const t of[-2.1,2.1])box(k,t,.2,-1.9+i*1.27,2.3,.1,.42,'#6b4c42')});
M('br_post',(k,l)=>{for(const s of[-1,1])k.add('box',{x:s*2.9,y:-13,sx:2,sy:12.2,sz:2.1,c:ST,m:[.9]});k.add('box',{y:-2.4,sx:9.6,sy:1.5,sz:2.4,c:ST,d:(x,y,z)=>[x*(.72+.28*y),y,z]});if(!l){for(const s of[-1,1])k.add('tub5',{x:s*4.95,y:-.5,sx:.13,sy:7,sz:.13,c:'#6f8f8c'});box(k,0,6,0,10,.18,.18,'#6f8f8c');for(const t of[-2.1,2.1])k.add('tub4',{x:t,y:5.2,sx:.05,sy:.9,sz:.05,c:'#4a4450'})}});
M('br_wire',(k,l)=>{for(const t of[-2.1,2.1])k.add('box',{x:t,y:5.15,z:0,sx:.05,sy:.05,sz:10.1,c:'#4a4450'})},{small:1,cast:false});
M('br_gate',(k,l)=>{// kleiner Bahnsteig mit Dach
  box(k,0,-1.1,-1.6,10.4,1.3,4.6,'#d8ccc6');for(const s of[-1,1])for(const z of[-3,0])k.add('tub5',{x:s*4.3,z,y:0,sx:.14,sy:4.6,sz:.14,c:'#4f7f7a'});k.add('gable',{y:4.5,z:-1.5,sx:10.6,sy:1.3,sz:5,c:TG});lit(k,0,3.6,-3.9,5,.7,.12,1.5,'#fff0cf');box(k,0,3.55,-3.8,5.3,.86,.12,'#2f6fd0');k.add('gable',{y:4.45,z:-1.5,sx:10.2,sy:.2,sz:4.8,c:'#f3e3cf'})});
M('br_hub',(k,l)=>{k.lathe([[7.6,-14],[8.6,-1.2],[9.6,-.7],[9.6,.2],[0,.2]],l?10:24,{c:ST});box(k,0,.2,0,3.2,2.6,3.2,'#f3e3cf');roofJ(k,l,{y:2.6,w:5.2,d:5.2,h:1.6,lift:.5,rx:.3,rz:.3,c:TI,ridge:null});lit(k,0,.6,1.62,1.6,1.2,.08,1.5)});
M('train',(k,l)=>{// ein Wagen, 9 lang
  k.bbox(2.7,2.5,9,.34,{y:.35,c:'#fbf7f0',m:[.45,.1]});box(k,0,1.0,0,2.76,.42,8.6,'#2fa87a',[.5]);lit(k,0,1.65,0,2.78,.72,7.8,1.3,'#ffe6b0');for(let i=0;i<5;i++)box(k,0,1.6,-3.2+i*1.6,2.82,.85,.22,'#fbf7f0',[.5]);box(k,0,.1,0,2.2,.4,8.2,'#4a4450');box(k,0,2.85,0,1.4,.24,3,'#c9ced8')},{small:0});
M('car',(k,l)=>{k.bbox(1.3,.6,2.7,.16,{y:.15,c:'#ffffff',m:[.4]});k.bbox(1.15,.55,1.5,.16,{y:.7,z:-.1,c:'#5a7090',m:[.3]});for(const s of[-1,1])lit(k,s*.42,.4,1.35,.26,.16,.06,3,'#fff2d8')},{small:1,cast:false});
}
WORLDS.push({id:'tokyo',name:'Tokio',tag:'Kirschblüte im Abendlicht',urban:1,toon:.88,clouds:1,
  sunAz:-1.18,sunEl:.62,sunC:'#ffd29a',sunI:6.2,hemi:['#8f86ee','#c07a98',1.02],envI:.42,
  sky:{top:'#5f78d8',mid:'#ffc0a8',bot:'#7a5a86',sun:'#ffd6a0',sk:12,k:.85,box:'#ffe6d8',bk:1.2},
  back:['#4467c4','#ffb79a','#6a4f86','#ffe9d2',1.35,'#a883c9'],wind:.8,rough:0,em:1,
  facade:{a:'#ffcf87',b:'#ffe2b0',c:'#ffd9c0',k:.42,e:1.15,w:'#6d83b4'},
  post:{exp:1.10,sat:1.24,con:1.14,tint:[1.03,.995,.985],lo:[.006,.003,.012],vig:.28,bloom:.36,thr:1.5,line:1,grain:.008,dofR:6},
  water:{shal:'#6fc4c8',deep:'#2a6ea6',rough:.10,wave:.14,foam:.95,spd:.6,env:.5,foamC:'#ffffff',petal:.9},
  snap:2.4,height:l=>l>=2.39?2.4:l>1?-3:lerp(-7.5,-3.4,clamp((l+6)/7)),
  glsl:{d:`vec3 cars(float a,float c,float id){float ln=c>0.?1.:-1.;float u=a*ln*.045-uT*(.06+.05*h21(vec2(id*1.3,ln+2.)));float k=floor(u),f=fract(u);float on=step(.62,h21(vec2(k*.71,id*3.1+ln)));float y=abs(abs(c)-1.15);float w=smoothstep(.62,.5,y)*smoothstep(.44,.45,f)*smoothstep(.585,.575,f)*on;float r=h21(vec2(k,id));vec3 b=r<.3?vec3(.95,.93,.9):r<.55?vec3(.80,.13,.10):r<.75?vec3(.14,.32,.70):vec3(.95,.62,.12);float ro=smoothstep(.48,.485,f)*smoothstep(.545,.54,f)*smoothstep(.45,.4,y);return mix(b,vec3(.16,.22,.34),ro)*w+vec3(0.,0.,0.)+(w>0.?.0:0.);}`,s:`
    wN=vL>=2.38||vL>97.?(vL>97.?wN:vec3(0.,1.,0.)):normalize(cross(dFdx(vWP),dFdy(vWP)))*sign(cross(dFdx(vWP),dFdy(vWP)).y+1e-6);
    vec2 so=(fract(p/33.33333)-.5)*33.33333,as=abs(so),si=floor(p/33.33333);float ld=smoothstep(8.4,8.8,vL);
    float sx=(1.-smoothstep(2.45,2.6,as.x))*ld,sy=(1.-smoothstep(2.45,2.6,as.y))*ld,st=max(sx,sy),wk=max(1.-smoothstep(3.7,3.85,as.x),1.-smoothstep(3.7,3.85,as.y))*(1.-st)*ld,cr=sx*sy;
    float old=smoothstep(.50,.53,nz(p*.0019+.1).r+(nB.r-.5)*.06);
    vec3 grs=mix(vec3(.150,.285,.090),vec3(.32,.45,.13),smoothstep(.35,.65,nA.g*.5+nB.r*.5));grs=mix(grs,vec3(.95,.52,.62),smoothstep(.60,.74,nB.g*.6+nC.r*.4)*.55*smoothstep(.40,.65,nA.r));
    vec3 lot=mix(vec3(.50,.42,.36),vec3(.60,.52,.45),nB.r);lot=mix(lot,grs,smoothstep(.34,.38,nA.r*.7+nB.g*.3));
    vec3 pav=vec3(.62,.54,.50)*(.9+.2*nC.g);vec2 g2=abs(fract(p*.55)-.5);pav*=.88+.12*smoothstep(.0,.05,.5-max(g2.x,g2.y));
    vec3 asp=mix(vec3(.215,.205,.245),vec3(.27,.255,.29),nB.g);
    alb=mix(lot,pav,wk);alb=mix(alb,asp,st);
    float dash=(sx*step(as.x,.13)*step(.45,fract(p.y*.3))+sy*step(as.y,.13)*step(.45,fract(p.x*.3)))*(1.-cr);float zb=sx*step(3.,as.y)*step(as.y,5.)*step(.46,fract(so.x*.85))+sy*step(3.,as.x)*step(as.x,5.)*step(.46,fract(so.y*.85));
    alb=mix(alb,vec3(.86,.83,.80),clamp(zb+dash,0.,1.)*.92);
    vec3 cc=cars(p.y,so.x,si.x+7.)*sx*(1.-sy)+cars(p.x,so.y,si.y+31.)*sy*(1.-sx);alb=mix(alb,cc,step(.02,dot(cc,vec3(1.))));
    // Uferpromenade: Wiese, heller Weg, Steinmauer
    float pr=1.-smoothstep(8.4,8.6,vL);vec3 pth=vec3(.72,.60,.50)*(.92+.16*nC.g);vec3 prm=mix(grs,pth,smoothstep(3.6,3.8,vL)*smoothstep(5.6,5.4,vL));alb=mix(alb,prm,pr);
    alb=mix(vec3(.74,.70,.70)*(.9+.2*nC.g),alb,smoothstep(3.15,3.25,vL));rough=.95;bump=.05;
    if(vL<2.38){vec2 br=vec2((abs(wN.x)>abs(wN.z)?p.y:p.x)*.42,vWP.y*.75);br.x+=.5*step(.5,fract(br.y*.5));vec2 bf=abs(fract(br)-.5);alb=mix(vec3(.42,.38,.42),vec3(.62,.57,.58),h21(floor(br)))*(.72+.28*smoothstep(.0,.08,.5-max(bf.x,bf.y)));if(vL<.2)alb=mix(vec3(.18,.50,.55),vec3(.07,.24,.42),smoothstep(0.,-10.,vL));}
    if(cut){emi=vec3(0.);float d=tf+(nB.g-.5)*1.,y=vWP.y+(nA.r-.5)*1.6;alb=d<1.?(ob>1.6?vec3(.36,.45,.20):vec3(.80,.68,.50)):d<3.4?vec3(.52,.34,.25):mix(vec3(.46,.38,.42),vec3(.60,.50,.50),step(.5,fract(y*.36)));if(vWP.y<-10.5)alb=vec3(.045,.018,.022);rough=vWP.y<-10.5?.35:.95;}`},
  table:{env:.22,s:`
    // Schwarzer Lack mit Goldstaub und Wellenmuster am Rand
    vec4 c=nz(p*.0042),f=nz(p*.05);alb=mix(vec3(.030,.010,.018),vec3(.046,.014,.022),c.r);rough=.20+.05*f.g;nm=vec2(0.);metal=0.;
    vec2 q=p/62.;float hit=0.,rr=1.;for(int i=0;i<6;i++){float j=ceil(q.y*4.+2.)-float(i);vec2 ce=vec2(0.,j*.25);float ox=mod(j,2.)*.5;ce.x=floor(q.x-ox+.5)+ox;float dd=length(q-ce);if(hit<.5&&dd<.5&&q.y<=ce.y+.001+.5){hit=1.;rr=dd*2.;}}
    float ln=smoothstep(.055,.03,abs(rr-.94))+smoothstep(.045,.02,abs(rr-.70))+smoothstep(.045,.02,abs(rr-.46))+smoothstep(.045,.02,abs(rr-.22));float zone=smoothstep(180.,40.,de+(c.g-.5)*110.);float go=clamp(ln,0.,1.)*zone*.9;go=max(go,step(.985,f.a)*smoothstep(.45,.8,c.g)*.8);
    float bd=smoothstep(22.,22.6,de)*(1.-smoothstep(27.,27.6,de));go=max(go,bd);alb=mix(alb,vec3(.31,.18,.052),go);metal=go*.85;rough=mix(rough,.34,go);alb*=mix(.5,1.,smoothstep(0.,14.,de));`},
  dress(P){const{r,area,d,g,t}=P,O=(x,y,k,s)=>P.occ(x,y,k,s);
    if(d.l){P.put('lighthouse',46,46,{ry:.785});O(46,46,7,.4);P.light(46,46,'#ffb070',18,.35);for(let i=0;i<9;i++){const a=i/9*TAU,x=46+Math.sin(a)*12.4,y=46+Math.cos(a)*12.4;if(g.land(x,y)>3.4&&Math.hypot(x-61,y-57)>7)P.put('sakura_a',x,y,{ry:r()*6,s:.62})}return}
    const Bk=100/3;
    if(P.t.t){const e=P.find(3.4,9,90);if(e){P.put('chest',e[0],e[1],{ry:r()*6.3,s:1.2});O(...e,3,.4);P.light(e[0],e[1],'#ffc46a',9,.3)}}
    // Wahrzeichen
    const v=r();if(area>1){const big=[[20,20],[80,20],[20,80],[80,80],[50,22],[22,50],[78,50],[50,78]].sort(()=>r()-.5),spot=(k,m)=>{for(const q of big)if(g.land(...q)>m&&P.free(q[0],q[1],k)){P.take(q[0],q[1],k);return q}return P.find(k,m,60)};
      if(v<.26){const c=spot(9.5,12);if(c){P.put('castle',c[0],c[1],{ry:(r()*4|0)*Math.PI/2,s:.98});O(...c,9,.45);P.garden=c}}
      else if(v<.56){const c=spot(6.4,10);if(c){P.put('pagoda',c[0],c[1],{ry:0,s:.92});O(...c,6,.45);P.garden=c}}
      else if(v<.88){const c=spot(6.6,10);if(c){const a=(r()*4|0)*Math.PI/2;P.put('shrine',c[0],c[1],{ry:a,s:.95});O(...c,5.5,.4);for(let i=0;i<4;i++){const x=c[0]+Math.sin(a)*(7.5+i*2.6),y=c[1]+Math.cos(a)*(7.5+i*2.6);if(g.land(x,y)>8.6&&P.free(x,y,2.2))P.put('torii',x,y,{ry:a,s:i?.62:.78})}P.garden=c}}
      else{const c=spot(7.5,11);if(c){P.put('wheel',c[0],c[1],{ry:r()*3,s:.95});O(...c,5,.3)}}}
    if(P.garden)for(let i=0;i<10;i++){const a=r()*TAU,q=9.5+r()*5,x=P.garden[0]+Math.sin(a)*q,y=P.garden[1]+Math.cos(a)*q;if(x<3||y<3||x>97||y>97||g.land(x,y)<8.8||!P.free(x,y,1.8))continue;const s=[(x%Bk+Bk)%Bk,(y%Bk+Bk)%Bk];if(Math.min(s[0],Bk-s[0],s[1],Bk-s[1])<3.4)continue;P.put(r()<.6?'sakura_a':r()<.5?'pine':'tree',x,y,{ry:r()*6.3,s:.7+r()*.3});P.take(x,y,2.2);O(x,y,2.2,.25)}
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){const bx=(i+.5)*Bk,by=(j+.5)*Bk,[X,Z]=P.world(bx,by),R0=rng(((Math.round(X/Bk)+500)*733+(Math.round(Z/Bk)+500)*911+7)|0),city=fbm(X*.0105+70,Z*.0105+3,3);
      for(let a=0;a<2;a++)for(let b=0;b<2;b++){const x=bx+(a-.5)*13.4,y=by+(b-.5)*13.4,q=R0(),q2=R0(),q3=R0(),l=g.land(x,y);if(l<12.2||!P.free(x,y,4.8))continue;
        const[wx,wz]=P.world(x,y);let cap=40;for(const s of g.at){const[sx,sz]=P.world(s[0],s[1]),dx=wx-sx,dz=wz-sz,ds=Math.hypot(dx,dz);cap=Math.min(cap,dz>2&&Math.abs(dx)<14?Math.max(5.5,(ds-8)*.95+3):40)}
        const face=(a?1:0)*Math.PI/2+(b?0:Math.PI)*(1-(a?1:0)*0);let n;if(city>.55&&cap>17&&q<.42)n='tower'+(q2*3|0);else if(city>.47&&cap>9&&q<.76)n='block'+(q2*4|0);else if(q<.80)n='house'+(q2*3|0);else if(q<.88)n='shop';else{for(let u=0;u<3;u++)P.put(q2<.6?'sakura_a':'tree',x+(R0()-.5)*8,y+(R0()-.5)*8,{ry:R0()*6,s:.72+R0()*.25});P.take(x,y,4);continue}
        const tall=n[0]==='t',s=n[0]==='b'?.98:tall?1:1.08,sy=n[0]==='b'?s*(.82+q3*.3)*Math.min(1,cap/13):tall?s*(.8+q3*.3)*Math.min(1,cap/24):s;P.put(n,x+(R0()-.5)*1.2,y+(R0()-.5)*1.2,{ry:(q2*13|0)%4*Math.PI/2,s,sy,k:.94+q3*.1,tint:['#ffffff','#fff2ea','#f2f4ff','#fff6de'][q3*4|0]});P.take(x,y,4.6);O(x,y,4.6,.42);if(q3<.4)P.light(x,y,'#ffb066',7,.28)}}
    // Kirschbäume säumen das Ufer
    P.scatter(2.5,5.7,1.7,(x,y)=>P.l(x,y)<8.5?1:0,(x,y,a)=>{P.put(r()<.62?'sakura_a':'sakura_b',x,y,{ry:r()*6.3,s:.72+a*.28,k:.96+r()*.1});P.take(x,y,2);O(x,y,2.2,.26)});
    P.scatter(7,3.6,.4,(x,y)=>P.l(x,y)<5.6?.22:0,(x,y)=>P.put(r()<.5?'lantern':'flowers',x,y,{ry:r()*6,s:.9}));
    if(area>1)for(let i=0;i<2;i++){const e=P.find(1.8,9,20);if(e)P.put('stall',e[0],e[1],{ry:(r()*4|0)*Math.PI/2,s:1})}
    P.scatter(8,9,.6,()=>.3,(x,y,a)=>{const s=[(x%Bk+Bk)%Bk,(y%Bk+Bk)%Bk];if(Math.min(s[0],Bk-s[0],s[1],Bk-s[1])<4)return;P.put(r()<.5?'hedge':'flowers',x,y,{ry:r()*6,s:.7+a*.5})});
    // Strommasten mit Leitungen entlang der Straßen
    for(const gx of[Bk,2*Bk])for(let o=0;o<2;o++){const ok=q=>{const x=o?q:gx+3.1,y=o?gx+3.1:q;return g.land(x,y)>9.2&&P.free(x,y,.2)};for(let i=0;i<6;i++){const q=(i+.5)*Bk/2;if(!ok(q))continue;const x=o?q:gx+3.1,y=o?gx+3.1:q;P.put('pole',x,y,{ry:o?Math.PI/2:0,s:.92});if(i<5&&ok(q+Bk/2))P.put('wire',x,y,{ry:o?Math.PI/2:0,sx:.92,sy:.92,sz:1})}}}});
