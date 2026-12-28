/* =====================================================================
   WELT 4 — DRACHENREICH: Hochmoor, Burgen, Glut und Banner
   ===================================================================== */
{
const M=(n,f,o)=>model('dragon',n,f,o),ST=rockC('#6a6a6e','#c0bbae','#5a6242',.76,.9),SB=rockC('#34353a','#6e6c68',null,.6,1.1),SL=['#1f2530','#4a5364'],WD=['#2a1d14','#5a4230'],BN='#7c1a20',GO='#c9973f';
const pine=(k,l,h,r,cols,tiers)=>{const n=l>1?5:l?6:10,a0=k.r()*6;if(l<2)k.tube([[0,-.5,0],[0,h*.55,0]],[.24,.14],l?4:5,{c:['#231811','#44321f']});
  for(let t=0;t<tiers;t++){const f=t/tiers,y=h*(.20+.80*f)-.2,R=r*Math.pow(1-f,.75)+.1,H=h*.8/tiers*1.6,lo=lin3(cols[0]),hi=lin3(cols[1]),P=[];for(let i=0;i<n*2;i++){const p=q=>{const s=q%2?.56:1,a=a0+t*.9+q/(n*2)*TAU;return[Math.cos(a)*R*s,y-(q%2?0:R*.34),Math.sin(a)*R*s]};P.push(0,y+H,0,...p((i+1)%(n*2)),...p(i))}
    k.add({p:new Float32Array(P),n:null},{flat:true,c:(x,yy,z,nx,ny)=>mix3(lo,hi,clamp(.25+.6*Math.hypot(x,z)/R+.2*ny)),m:[.95,0,0,.5]})}};
M('pine_a',(k,l)=>pine(k,l,9.2,2.1,['#1c2a1c','#4a5f3a'],l>1?3:l?4:7),{l3:1});
M('pine_b',(k,l)=>pine(k,l,6.4,1.8,['#202e20','#55683f'],l>1?2:l?4:6),{l3:1});
M('dead',(k,l)=>{const c=['#2b2622','#6b6158'],b=(a,p,len,rad,d)=>{const q=[p[0]+Math.sin(a[0])*Math.cos(a[1])*len,p[1]+Math.sin(a[1])*len,p[2]+Math.cos(a[0])*Math.cos(a[1])*len];k.tube([p,[lerp(p[0],q[0],.5)+(k.r()-.5)*len*.14,lerp(p[1],q[1],.5),lerp(p[2],q[2],.5)+(k.r()-.5)*len*.14],q],[rad,rad*.72,rad*.45],l?3:5,{c});if(d>0)for(let i=0;i<(d>1?3:2);i++)b([a[0]+(k.r()-.5)*2.8,a[1]*.55+(k.r()-.2)*.7],q,len*.62,rad*.5,d-1)};b([k.r()*6,1.5],[0,-.4,0],3.2,.34,l?1:2)});
M('heath',(k,l)=>{const c=leafC('#2a1f26','#5b3f52','#8a6a7c');for(let i=0;i<(l?1:4);i++)crown(k,1,(k.r()-.5)*1.8,.25,(k.r()-.5)*1.8,.7,.42,c,{sway:.6})},{small:1,cast:false});
M('rock',(k,l)=>{k.blob({y:.4,sx:1.7,sy:1.35,sz:1.3,c:SB,m:[.92],lo:l,k:.38,f:1.3,flat:true});if(!l){k.blob({x:1.4,y:.15,z:.6,s:.85,c:SB,m:[.92],k:.36,f:1.4,flat:true});k.blob({x:-1.2,y:.1,z:-.6,s:.6,c:SB,m:[.92],k:.34,flat:true})}});
M('menhir',(k,l)=>{for(let i=0;i<7;i++){const a=i/7*TAU;k.bbox(1.05,3.2+k.r()*1.8,.75,.14,{x:Math.cos(a)*4.4,z:Math.sin(a)*4.4,y:-.7,ry:-a+Math.PI/2+(k.r()-.5)*.4,rx:(k.r()-.5)*.22,rz:(k.r()-.5)*.18,c:ST})}k.bbox(1.1,.8,3.5,.14,{x:4.1,z:1.7,y:3.6,ry:.5,c:ST});k.bbox(1.8,.7,1.3,.1,{y:-.2,c:SB})});
// Turm mit Zinnen oder Spitzdach
const tower=(k,l,x,z,r,h,o={})=>{const n=l?7:12,y0=o.y??-1;k.lathe([[r*1.22,y0],[r*1.02,y0+h*.12],[r,y0+h*.86],[r*1.26,y0+h*.93],[r*1.26,y0+h],[0,y0+h]],n,{x,z,c:ST,m:[.92]});
  if(o.roof){k.cone=0;k.add('cone'+n,{x,z,y:y0+h,sx:r*1.45,sy:r*o.roof,sz:r*1.45,c:SL,m:[.6]});if(!l)k.add('cone4',{x,z,y:y0+h+r*o.roof-.1,sx:.05,sy:.8,sz:.05,c:GO,m:[.3,1]})}
  else for(let i=0;i<(l?5:9);i++){const a=i/(l?5:9)*TAU;k.add('box',{x:x+Math.cos(a)*r*1.1,z:z+Math.sin(a)*r*1.1,y:y0+h,sx:r*.38,sy:r*.42,sz:r*.38,ry:-a,c:ST})}
  if(!l)for(let i=0;i<4;i++){const a=i*1.7+x,y=y0+h*(.35+.14*i);k.add('box',{x:x+Math.cos(a)*r,z:z+Math.sin(a)*r,y,sx:.24,sy:.62,sz:.24,ry:-a,c:i%2?'#ffab4a':'#0f0e10',m:[.6,0,i%2?5:0]})}};
const wall=(k,l,x0,z0,x1,z1,h,th=.95)=>{const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0),mx=(x0+x1)/2,mz=(z0+z1)/2;k.add('box',{x:mx,z:mz,y:-1,sx:th,sy:h+1,sz:L,ry:a,c:ST,m:[.92]});const n=Math.floor(L/(l?1.9:.95));for(let i=0;i<n;i++){const t=(i+.5)/n;k.add('box',{x:lerp(x0,x1,t)+Math.cos(a)*th*.32,z:lerp(z0,z1,t)-Math.sin(a)*th*.32,y:h,sx:th*.36,sy:.55,sz:L/n*.55,ry:a,c:ST})}};
const banner=(k,x,y,z,ry,s=1,c=BN)=>{const X=Math.cos(ry),Zz=-Math.sin(ry);k.quad([x-X*.42*s,y,z-Zz*.42*s],[x+X*.42*s,y,z+Zz*.42*s],[x+X*.42*s,y-2.1*s,z+Zz*.42*s],[x-X*.42*s,y-2.1*s,z-Zz*.42*s],c,[.9,0,0,0]);k.tri([x-X*.42*s,y-2.1*s,z-Zz*.42*s],[x+X*.42*s,y-2.1*s,z+Zz*.42*s],[x,y-2.8*s,z],c)};
M('castle',(k,l)=>{// Festung mit Ringmauer, Torhaus und Bergfried
  k.lathe([[13.2,-2.4],[11.4,.1],[0,.3]],l?10:22,{c:SB,m:[.95],ry:.2});const q=7.4,T4=[[-q,-q],[q,-q],[q,q],[-q,q]];
  wall(k,l,-q,-q,q,-q,4.2);wall(k,l,q,-q,q,q,4.2);wall(k,l,q,q,2,q,4.2);wall(k,l,-2,q,-q,q,4.2);wall(k,l,-q,q,-q,-q,4.2);T4.forEach(([x,z],i)=>tower(k,l,x,z,1.75,8.4+(i%2)*1.4,{roof:i%2?2.6:0}));
  tower(k,l,-2.1,q+.3,1.3,7.6,{roof:2.3});tower(k,l,2.1,q+.3,1.3,7.6,{roof:2.3});k.add('box',{z:q+.2,y:-.4,sx:3.2,sy:5.6,sz:1.9,c:ST});k.add('box',{z:q+1.2,y:-.3,sx:1.7,sy:3,sz:.14,c:'#0c0a09'});k.add('box',{z:q+1.28,y:-.3,sx:1.5,sy:2.2,sz:.1,c:'#ff9a3c',m:[.7,0,1.6]});
  k.add('box',{x:-1.2,z:-2.2,y:0,sx:7.4,sy:7.6,sz:6,c:ST});k.add('gable',{x:-1.2,z:-2.2,y:7.6,sx:6.6,sy:3.4,sz:8,ry:Math.PI/2,c:SL,m:[.55]});tower(k,l,3.6,-3.2,2.35,17.5,{y:0,roof:2.7});tower(k,l,-5,-4.2,1.5,12.5,{y:0,roof:2.6});tower(k,l,-4.6,.6,1.15,10.2,{y:0,roof:2.6});
  if(!l){for(let i=0;i<9;i++)k.add('box',{x:-4+i%5*1.4,z:.82,y:2.4+Math.floor(i/5)*2.4,sx:.42,sy:1.1,sz:.1,c:'#ffab4a',m:[.6,0,i%3?4.5:.6]});banner(k,-2.1,6.6,q+1.72,0);banner(k,2.1,6.6,q+1.72,0);banner(k,3.6,13,-.7,0,1.15);for(let i=0;i<4;i++){k.add('box',{x:1.5+i*1.4,z:3+((i*7)%3)*.8,y:0,sx:1.3,sy:1.1,sz:1.1,c:WD});k.add('gable',{x:1.5+i*1.4,z:3+((i*7)%3)*.8,y:1.1,sx:1.4,sy:.9,sz:1.5,c:['#3b3222','#6b5a3a']})}}});
M('keep',(k,l)=>{k.lathe([[5.6,-1.8],[4.4,.2],[0,.3]],l?8:16,{c:SB});tower(k,l,0,0,2.5,11.5,{y:0});tower(k,l,1.9,1.4,1.05,14.5,{y:0,roof:2.8});k.add('box',{x:-2.4,z:.4,y:-.2,sx:3.2,sy:3.4,sz:3.4,c:ST});k.add('gable',{x:-2.4,z:.4,y:3.2,sx:3.5,sy:1.9,sz:3.5,c:SL});if(!l){banner(k,0,9.6,2.62,0);k.add('box',{x:-2.4,z:2.12,y:.1,sx:.9,sy:1.6,sz:.1,c:'#0c0a09'})}});
M('ruin',(k,l)=>{wall(k,l,-4,-3,3.5,-3.4,3.4);wall(k,l,-4,-3,-4.3,2.6,2.2);tower(k,l,3.8,-3.4,1.7,5.6);if(!l)for(let i=0;i<12;i++)k.bbox(.7+k.r()*.8,.5+k.r()*.5,.7+k.r()*.6,.08,{x:(k.r()-.5)*9,z:(k.r()-.3)*7,y:-.2,ry:k.r()*3,rz:(k.r()-.5)*.4,c:ST})});
M('house',(k,l)=>{k.bbox(3.2,1.8,2.4,.08,{y:-.4,c:ST});k.add('box',{y:1.35,sx:3.05,sy:.55,sz:2.25,c:['#8c7a5c','#a8946f']});k.add('gable',{y:1.75,sx:3,sy:2,sz:3.8,ry:Math.PI/2,c:['#3a3120','#7d6c45'],m:[1],j:.1});if(!l){for(const x of[-1.45,-.5,.5,1.45])k.add('box',{x,y:1.3,z:1.15,sx:.14,sy:.6,sz:.06,c:'#2c1f15'});k.bbox(.6,2.5,.6,.05,{x:1,z:-.3,y:1.7,c:SB})}k.add('box',{y:-.2,z:1.22,x:-.7,sx:.6,sy:1.2,sz:.06,c:'#20150e'});k.add('box',{y:.5,z:1.23,x:.6,sx:.5,sy:.5,sz:.06,c:'#ffab4a',m:[.6,0,3.6]})});
M('tent',(k,l)=>{for(let i=0;i<8;i++){const a=i/8*TAU,b=(i+1)/8*TAU,q=(w,r,y)=>[Math.cos(w)*r,y,Math.sin(w)*r],c=i%2?'#6b5f4a':BN;k.quad(q(a,1.7,-.2),q(b,1.7,-.2),q(b,1.5,1.2),q(a,1.5,1.2),c,[1]);k.tri(q(a,1.75,1.2),q(b,1.75,1.2),[0,3,0],c,[1])}k.add('tub4',{y:2.8,sx:.05,sy:1.2,sz:.05,c:'#2c1f15'});k.tri([0,4,0],[1.1,3.7,.1],[0,3.4,0],BN)});
M('siege',(k,l)=>{for(const s of[-1,1]){k.add('box',{x:s*.8,y:.3,sx:.25,sy:.3,sz:4.2,c:WD});k.add('box',{x:s*.8,y:.5,z:-.2,sx:.22,sy:2.6,sz:.3,rx:.28,c:WD});for(const z of[-1.5,1.5])k.add('cyl8',{x:s*1.15,y:.35,z,sx:.55,sy:.2,sz:.55,rz:Math.PI/2,c:'#3a281a'})}k.add('box',{y:2.4,z:.4,sx:.26,sy:.26,sz:5,rx:-.7,c:WD});k.bbox(1,.9,.9,.08,{y:.9,z:2.2,c:SB})},{small:1});
M('brazier',(k,l)=>{k.add('tub5',{y:0,sx:.14,sy:1.7,sz:.14,c:'#1c1a1b',m:[.5,.8]});k.lathe([[.2,1.5],[.62,2.1],[.5,2.1],[0,1.9]],8,{c:'#1c1a1b',m:[.5,.8]});k.add('cone6',{y:1.9,sx:.42,sy:1.4,sz:.42,c:'#ff7a22',m:[.5,0,8]});k.add('cone6',{y:1.9,sx:.24,sy:.9,sz:.24,c:'#ffd27a',m:[.5,0,10]})},{small:1,cast:false});
// Vulkan mit Lavarinnen
M('volcano',(k,l)=>{const R=l?16:36,P=[],S=(i,j)=>{const x=(i/R)*2-1,z=(j/R)*2-1,e=Math.max(Math.abs(x),Math.abs(z)),d=Math.hypot(x,z)||1e-6,q=e/d,X=x*q,Z=z*q,r=Math.hypot(X,Z);const a=Math.atan2(Z,X);let y=Math.pow(Math.max(0,1-r),1.15)*(.86+.34*ridge(Math.cos(a)*2.4+3,Math.sin(a)*2.4+r*1.6,4));const rim=.62;if(y>rim)y=rim-(y-rim)*1.5;return[X*12.5*(1+(fbm(X*2,Z*2,2)-.5)*.25),-1.4+y*22,Z*12*(1+(fbm(X*2+5,Z*2,2)-.5)*.25)]};
  for(let i=0;i<R;i++)for(let j=0;j<R;j++){const a=S(i,j),b=S(i+1,j),c=S(i,j+1),e=S(i+1,j+1);if((i+j)%2)P.push(...a,...c,...b,...b,...c,...e);else P.push(...a,...c,...e,...a,...e,...b)}
  const A=lin3('#191719'),B=lin3('#4b4341');k.add({p:new Float32Array(P),n:null},{flat:true,c:(x,y,z,nx,ny)=>mix3(A,B,clamp(fbm(x*.5,z*.5+y*.4,4)*1.7-.35)),m:[.9]});
  k.add('cyl12',{y:9.6,sx:2.9,sy:.5,sz:2.9,c:'#ff5a18',m:[.6,0,7]});if(!l)for(const a0 of[.4,2.3,4.4]){const p=[];for(let i=0;i<9;i++){const t=i/8,a=a0+Math.sin(t*5+a0)*.22,r=.36+t*.55,y=Math.pow(Math.max(0,1-r),1.15)*(.86+.34*ridge(Math.cos(a)*2.4+3,Math.sin(a)*2.4+r*1.6,4));p.push([Math.cos(a)*r*12.5,-1.1+Math.min(.62,y)*22,Math.sin(a)*r*12])}k.tube(p,p.map((_,i)=>.42-.03*i),4,{c:'#ff5a18',m:[.6,0,6]})}});
M('chest',chestM('#3a2719','#8f8a80'));
// Palast: Königsburg, die einzige im Land mit goldenen Dächern
M('palast',(k,l)=>{const G1='#efb645',n=l?8:14,spitz=(x,z,r,h,y)=>{k.lathe([[r*1.2,y-h-1],[r,y-h*.8],[r,y-.8],[r*1.28,y-.4],[r*1.28,y],[0,y]],n,{x,z,c:ST,m:[.92]});k.add('cone'+n,{x,z,y,sx:r*1.5,sy:r*2.5,sz:r*1.5,c:G1,m:GOM})};hof(k,l,ST);
  wall(k,l,-6.6,-6.6,6.6,-6.6,3.4);wall(k,l,-6.6,6.6,6.6,6.6,3.4);wall(k,l,-6.6,-6.6,-6.6,6.6,3.4);wall(k,l,6.6,-6.6,6.6,6.6,3.4);for(const a of[-1,1])for(const b of[-1,1])spitz(a*6.6,b*6.6,1.55,5.6,6.4);
  k.bbox(2.8,4.6,1.7,.12,{z:6.7,y:.2,c:ST});k.add('box',{z:7.6,y:.3,sx:1.5,sy:2.6,sz:.1,c:'#ffab4a',m:[.6,0,2.2]});
  k.bbox(7.2,8.4,6,.16,{y:.2,z:-.8,c:ST,m:[.92],ao:.25});k.add('gable',{y:8.5,z:-.8,sx:6.9,sy:3.9,sz:8,ry:Math.PI/2,c:G1,m:GOM});spitz(-3.4,-1.2,1.75,12,15.4);spitz(3.5,1.2,1.35,9.5,12.4);spitz(2.4,-3.4,1.1,9,11);
  for(let i=0;i<3;i++)k.add('box',{x:-1.9+i*1.9,z:2.24,y:4.6,sx:.7,sy:1.9,sz:.1,c:'#ffab4a',m:[.6,0,2.8]});if(!l)for(const s of[-1,1]){k.add('box',{x:s*2.6,z:2.3,y:1.4,sx:.95,sy:3.6,sz:.08,c:BN});k.add('hip',{x:s*2.6,z:2.3,y:1.4,sx:.95,sy:-.7,sz:.08,c:BN})}});
// Rasthaus: Fachwerkschenke
M('gasthaus',(k,l)=>{pfahl(k,l,WD);k.bbox(6.2,1.5,4.6,.1,{y:5.6,z:-.5,c:ST});k.add('box',{y:7,z:-.5,sx:6.1,sy:2,sz:4.5,c:['#a8946f','#cdbb95']});if(!l)for(const z of[1.77,-2.77])for(const x of[-3,-1.5,0,1.5,3])k.add('box',{x,z,y:7,sx:.2,sy:2,sz:.08,c:'#2c1f15'});
  k.add('gable',{y:8.8,z:-.5,sx:6.2,sy:3.9,sz:7.6,ry:Math.PI/2,c:['#46201a','#8c4632'],m:[.95],j:.08});k.bbox(1,3.4,1,.08,{x:1.9,z:-1.6,y:9.6,c:SB});k.add('box',{y:5.8,z:1.82,sx:1.3,sy:2.1,sz:.1,c:'#ffab4a',m:[.6,0,2.4]});for(const s of[-1,1])k.add('box',{x:s*2.1,y:7.4,z:1.82,sx:1,sy:.95,sz:.1,c:'#ffab4a',m:[.6,0,2.8]});fenster(k,-2.84,7.4,'#ffab4a',2.8);schild(k,l,3.8,3.2,'#ff9a3c',4.2)});
M('lighthouse',(k,l)=>{k.lathe([[5,-1.4],[3.9,.6],[0,.7]],l?8:14,{c:SB});tower(k,l,0,0,2.3,15,{y:.4});k.add('cyl8',{y:15.4,sx:1.7,sy:.5,sz:1.7,c:SB});k.add('cone8',{y:15.8,sx:1.25,sy:2.6,sz:1.25,c:'#ff7a22',m:[.5,0,8]});k.add('cone8',{y:15.8,sx:.7,sy:1.8,sz:.7,c:'#ffd27a',m:[.5,0,11]});if(!l){k.add('box',{z:2.35,y:.6,sx:1.1,sy:2.1,sz:.3,c:'#0c0a09'});banner(k,0,11.6,2.42,0)}});
M('br_deck',(k,l)=>{k.add('box',{y:-.8,sx:10,sy:.95,sz:5.04,c:ST,m:[.92]});for(const s of[-1,1]){k.add('box',{x:s*4.7,y:.1,sx:.65,sy:1.3,sz:5.04,c:ST});for(let i=0;i<(l?1:2);i++)k.add('box',{x:s*4.7,y:1.4,z:l?0:-1.25+i*2.5,sx:.65,sy:.6,sz:l?2.4:1.25,c:ST})}});
M('br_post',(k,l)=>{k.add('box',{y:-13,sx:9.4,sy:12.4,sz:2.3,c:SB});if(!l){for(const s of[-1,1])k.add('hip',{x:s*4.9,y:-13,sx:1.9,sy:11.6,sz:2.4,c:SB});for(const s of[-1,1]){k.add('tub5',{x:s*4.7,y:1.9,sx:.09,sy:1.4,sz:.09,c:'#1c1a1b'});k.add('ico0',{x:s*4.7,y:3.4,s:.26,c:'#ff9a3c',m:[.5,0,6]})}}});
M('br_gate',(k,l)=>{for(const s of[-1,1]){k.bbox(2.3,9.4,2.4,.14,{x:s*5.4,y:-4,c:ST});for(const a of[-1,1])for(const b of[-1,1])k.add('box',{x:s*5.4+a*.8,z:b*.8,y:5.4,sx:.6,sy:.7,sz:.6,c:ST});k.add('ico0',{x:s*5.4,z:1.5,y:3.2,s:.34,c:'#ff9a3c',m:[.5,0,6]});if(!l)banner(k,s*5.4,4.6,-1.26,Math.PI,.8)}k.add('box',{y:-.6,sx:9.4,sy:.8,sz:3,c:ST})});
M('br_hub',(k,l)=>{k.lathe([[9,-14],[8.6,-.8],[9.5,-.3],[9.5,.2],[0,.2]],l?10:20,{c:SB});tower(k,l,0,0,1.5,7.6,{y:.2,roof:2.6})});
}
WORLDS.push({id:'dragon',name:'Drachenreich',tag:'Burgen, Glut und alte Banner',
  sunAz:-1.35,sunEl:.52,sunC:'#ffc08a',sunI:5.2,hemi:['#8fa3c4','#4a4038',1.75],envI:1.15,
  sky:{top:'#39465c',mid:'#a08672',bot:'#1f1b1a',sun:'#ffb878',sk:12,k:.8,box:'#ffe6c4',bk:1.3},
  back:['#0a0b0f','#3f3433','#0d0b0c','#ff9a4c',.8],wind:1.5,rough:6,em:1,
  post:{exp:2.05,sat:.98,con:1.10,tint:[1.0,.99,.99],lo:[.004,.005,.008],vig:.40,bloom:.40,thr:2.0},
  water:{shal:'#55757a',deep:'#15303e',rough:.10,wave:.36,foam:.7,spd:1.25,env:.42},
  relief:(X,Z)=>.8+4.6*fbm(X*.022+12,Z*.022+3,3)+4*Math.pow(ridge(X*.026+8,Z*.026+5,3),2),
  glsl:{s:`
    float inl=vL+(nB.g-.5)*3.,up=wN.y,sh=1.-vX.x;
    vec3 a0=vec3(.066,.082,.034),b0=vec3(.170,.165,.072),c0=vec3(.120,.062,.092);alb=mix(a0,b0,smoothstep(.28,.72,nA.r*.55+nB.r*.45));
    alb=mix(alb,c0,smoothstep(.58,.80,nA.g*.7+nB.g*.35)*.75);alb*=.78+.44*nC.g;                    // Heide
    alb=mix(alb,vec3(.030,.034,.022),smoothstep(.55,.8,nz(p*.0095+.7).r)*.6);                     // Moorsenken
    alb=mix(alb,vec3(.035,.026,.018),smoothstep(.15,.6,sh)*.6);
    alb=mix(alb,mix(vec3(.052,.053,.058),vec3(.175,.170,.162),nC.g*.6+nB.b*.4),smoothstep(.91,.78,up+(nB.r-.5)*.16));
    alb=mix(alb,mix(vec3(.085,.062,.042),vec3(.17,.125,.085),nB.g),vX.y*(.7+.3*nC.r));
    vec3 sh0=mix(vec3(.085,.083,.080),vec3(.19,.18,.165),step(.5,nC.b)*.5+nC.g*.5);alb=mix(sh0,alb,smoothstep(1.6,4.4,inl));alb*=mix(.40,1.,smoothstep(-.6,1.6,vL));rough=mix(.38,.95,smoothstep(-.4,2.2,vL));
    if(vL<0.){float d=smoothstep(0.,11.,-vL);alb=mix(vec3(.075,.078,.065),vec3(.010,.022,.028),d)*(.7+.5*nC.g);}
    bump=mix(.7,.62,smoothstep(1.,5.,vL));
    if(cut){ // Heide, dunkler Boden, Schiefer mit einer Eisenader
      float d=tf+(nB.g-.5)*1.4,y=vWP.y+(nA.r-.5)*3.+p.x*.035;vec3 fels=mix(vec3(.060,.062,.072),vec3(.215,.212,.210),smoothstep(.30,.62,fract(y*.30))*.5+nC.g*.5);
      fels=mix(fels,vec3(.24,.080,.042),smoothstep(.92,.97,fract(y*.085+.15))*.6);fels=mix(fels,vec3(.27,.262,.25),smoothstep(.62,.70,nB.b*.7+nC.b*.3)*.5);alb=mix(vec3(.050,.034,.021),fels,smoothstep(1.4,2.6,d));
      alb=mix(mix(vec3(.20,.19,.17),vec3(.115,.125,.040),smoothstep(1.2,2.6,ob)),alb,smoothstep(.4,.8,d));bump=.6;rough=.92;
      if(vWP.y<-10.5){alb=vec3(.016,.015,.016);rough=.4;bump=.02;}}`},
  table:{env:.55,s:`
    // Schwarzgebrannte Eiche mit Eisenbändern und Nieten
    float pw=150.;float id=floor(p.y/pw),f=fract(p.y/pw);float xo=p.x+id*517.;vec4 a=nz(vec2(xo*.0019+id*.31,p.y*.017+id*.7)),b=nz(vec2(xo*.0052,p.y*.052)+.3),c=nz(vec2(xo*.011,p.y*.15));
    float gr=a.r*.45+b.g*.4+c.a*.15,ck=smoothstep(.76,.86,nz(vec2(xo*.0032,p.y*.034)+.6).g);alb=mix(vec3(.013,.0095,.007),vec3(.062,.038,.022),smoothstep(.25,.85,gr))*(.8+.4*h21(vec2(id,3.)));alb*=1.-.75*ck;
    float seam=smoothstep(0.,3.,min(f,1.-f)*pw);alb*=mix(.18,1.,seam);rough=mix(.75,.50,seam);nm=vec2((b.g-.5)*.4+(c.a-.5)*.3,(b.g-.5)+(a.g-.5))*.11;
    float bx=abs(abs(p.x-hc.x)-hs.x*.72);float ir=max(1.-smoothstep(15.,15.8,bx),smoothstep(12.,12.8,de)*(1.-smoothstep(38.,38.8,de)));vec2 rv=vec2(p.x-hc.x-sign(p.x-hc.x)*hs.x*.72,mod(p.y,60.)-30.);float ni=1.-smoothstep(4.2,5.2,length(rv));
    vec4 m0=nz(p*.017);alb=mix(alb,vec3(.075,.073,.075)*(.7+.6*m0.g),ir);metal=ir*.9;rough=mix(rough,.42+.25*m0.r,ir);alb=mix(alb,vec3(.14,.135,.13),ni*ir);nm=mix(nm,vec2(m0.r-.5,m0.g-.5)*.10+rv*.03*ni,ir);alb*=mix(.4,1.,smoothstep(0.,10.,de));`},
  dress(P){const{r,area,d}=P,O=(x,y,k,s)=>P.occ(x,y,k,s);
    if(P.t.t){const c=P.find(3.4,9,80);if(c){P.put('chest',c[0],c[1],{ry:r()*6.3,s:1.15});O(...c,3,.5);P.light(c[0],c[1],'#ffc46a',9,.6)}}
    if(d.l){P.put('lighthouse',46,46,{ry:.8});O(46,46,5,.5);P.light(46,46,'#ff8a3a',18,1.4);P.fx.push({k:'ember',p:[46,24,46]})}
    else if(area){const v=r();
      if(area>1&&v<.42){const c=P.find(area>2?13:11,area>2?14:13,100);if(c){P.put('castle',c[0],c[1],{ry:(r()*4|0)*Math.PI/2+.1,s:area>2?1.08:.92});O(...c,12,.5);P.light(c[0],c[1],'#ff9440',17,1)}}
      else if(area>1&&v<.60){const c=P.find(11.5,12,90);if(c){P.put('volcano',c[0],c[1],{ry:r()*6.3,s:area>2?1:.82});O(...c,11,.55);P.light(c[0],c[1],'#ff5a20',19,1.3);P.fx.push({k:'smoke',p:[c[0],P.hq(...c)+12,c[1]],s:2.4,dark:1},{k:'ember',p:[c[0],P.hq(...c)+12,c[1]]})}}
      else if(v<.76){const c=P.find(6.5,10,70);if(c){P.put('keep',c[0],c[1],{ry:r()*6.3,s:.92});O(...c,5,.5);P.light(c[0],c[1],'#ff9440',11,.9)}}
      else{const c=P.find(6.5,9,60);if(c){P.put(r()<.5?'menhir':'ruin',c[0],c[1],{ry:r()*6.3});O(...c,5,.35)}}
      const h=P.dockEnd;let first=null;for(let i=0;i<1+area;i++){const c=P.find(2.9,7,40,first?[first[0],first[1],12]:h?[h[0],h[1],16]:null);if(!c)continue;first=first||c;P.put('house',c[0],c[1],{ry:r()*6.3,s:.92+r()*.2,k:.85+r()*.3});O(...c,2.8,.5);P.light(c[0],c[1],'#ff9a48',7,.8);if(r()<.4)P.fx.push({k:'smoke',p:[c[0],P.hq(...c)+4,c[1]],s:.6})}
      if(area>1&&r()<.55){const c=P.find(5.5,9,40);if(c){for(let i=0;i<4;i++){const a=i*1.57+r()*.6;P.put('tent',c[0]+Math.sin(a)*3.9,c[1]+Math.cos(a)*3.9,{ry:r()*6,s:.8+r()*.25})}P.put('brazier',c[0],c[1],{s:.95});P.light(c[0],c[1],'#ff8a30',12,2);O(...c,5,.3);P.fx.push({k:'ember',p:[c[0],P.hq(...c)+2,c[1]],s:.5});if(r()<.6)P.put('siege',c[0]+6.8,c[1]-1,{ry:r()*6})}}
      for(let i=0;i<area;i++){const c=P.find(1,6,20);if(c){P.put('brazier',c[0],c[1],{s:.75});P.light(c[0],c[1],'#ff8a30',8,1.2)}}}
    P.scatter(4.4,4.4,1,(x,y,X,Z)=>clamp(fbm(X*.027+15,Z*.027+4,3)*3.2-1.42)*(P.hq(x,y)>15?.4:1),(x,y,a)=>{const q=r();P.put(q<.55?'pine_a':q<.94?'pine_b':'dead',x,y,{ry:r()*6.3,s:.66+a*.42,sy:(.66+a*.42)*(.9+r()*.3),k:.78+r()*.4,tint:r()<.15?'#d8c48c':null});O(x,y,1.9,.32)});
    P.scatter(5.2,4,.4,()=>.42,(x,y,a)=>P.put('heath',x,y,{ry:r()*6.3,s:.7+a*.6,tint:['#ffffff','#d8d2a0','#b8c090'][r()*3|0]}));
    P.scatter(12,-1,1.2,()=>.42,(x,y,a)=>{P.put(r()<.86?'rock':'dead',x,y,{ry:r()*6.3,s:.55+a*.85});O(x,y,1.7,.35)})}});
