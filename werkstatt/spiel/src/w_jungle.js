/* =====================================================================
   WELT 1 — DSCHUNGEL: feuchter Regenwald, Karsttürme, versunkene Tempel
   ===================================================================== */
const mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
// Laubfarbe: unten dunkel, oben im Licht, leicht gescheckt
const leafC=(lo,mi,hi,s=1)=>{const a=lin3(lo),b=lin3(mi),c=lin3(hi);return(x,y,z,nx,ny)=>{const t=clamp(.5+.5*ny+(vn(x*1.7*s+9,z*1.7*s+y*2)-.5)*.55);return t<.55?mix3(a,b,t/.55):mix3(b,c,(t-.55)/.45)}};
// Fels: Schichten, helle Kanten, Bewuchs auf flachen Stellen
const rockC=(lo,hi,top,k=.6,s=1)=>{const a=lin3(lo),b=lin3(hi),c=top&&lin3(top);return(x,y,z,nx,ny)=>{let q=mix3(a,b,clamp(fbm(x*.5*s+3,y*.9*s+z*.5*s,3)*1.5-.25));if(c&&ny>k){const t=sm((ny-k)/.22)*clamp(.45+vn(x*.9*s,z*.9*s));q=mix3(q,c,clamp(t))}return q}};
const crown=(k,l,x,y,z,rx,ry,col,o={})=>{k.blob({x,y,z,sx:rx,sy:ry,sz:rx*(o.w||1),ry:k.r()*6,c:col,m:[.92,0,0,o.sway??1],lo:l>0,k:.30,f:1.6,cut:-.55});if(!l&&o.fl)k.flakes(x,y,z,rx*1.02,ry*1.02,rx*1.02,o.fl,o.fs||.42,o.fc,[.9,0,0,o.sway??1])};
// Palmwedel als gebogener, gezackter Streifen
function frond(k,x,y,z,a,len,rise,droop,w,cols,seg,m=[.8,0,0,1.6]){const dx=Math.sin(a),dz=Math.cos(a),nx=Math.cos(a),nz=-Math.sin(a),pt=i=>{const t=i/seg;return[x+dx*len*t,y+rise*len*Math.sin(t*1.9)*.6-droop*len*t*t,z+dz*len*t]};
  for(let i=0;i<seg;i++){const p=pt(i),q=pt(i+1),u=w*Math.sin(Math.PI*clamp((i+.35)/(seg+.4))),v=w*Math.sin(Math.PI*clamp((i+1.35)/(seg+.4)))*(i===seg-1?.15:.72);for(const s of[-1,1])k.quad(p,[p[0]+nx*u*s,p[1]-u*.38,p[2]+nz*u*s],[q[0]+nx*v*s,q[1]-v*.38,q[2]+nz*v*s],q,cols[(i+(s>0?1:0))%cols.length],m)}}
const palmM=(cols,bark)=>(k,l)=>{const pts=[0,1,2,3,4,5].map(i=>[Math.pow(i/5,1.8)*1.7,i*1.5-.3,Math.sin(i*.5)*.15]);k.tube(l?[pts[0],pts[3],pts[5]]:pts,l?[.34,.22,.17]:[.42,.32,.27,.23,.2,.18],l?4:6,{c:bark,m:[.95,0,0,.3]});
  const n=l?6:11;for(let i=0;i<n;i++){const a=i/n*TAU+(i%2)*.2;frond(k,1.7,7.3,.08,a,3.5+(i%3)*.35,.75-(i%2)*.35,.62+(i%3)*.12,.62,cols,l?2:5)}
  if(!l){for(let i=0;i<3;i++)k.add('ico1',{x:1.7+Math.sin(i*2.1)*.28,y:7.05,z:.08+Math.cos(i*2.1)*.28,s:.2,c:'#4a3018'});for(let i=0;i<4;i++)frond(k,1.7,7.1,.08,i*1.6+.5,2.3,-.2,1.05,.4,['#6b5a30','#57491f'],3)}};
{
const M=(n,f,o)=>model('jungle',n,f,o),F1=leafC('#1f3214','#4c6828','#8a9c4c'),F2=leafC('#1a3218','#38602f','#66904a'),F3=leafC('#2b3813','#5f7130','#a3a65a'),FC=['#4f7026','#6f8f38','#3b5a1f','#97a64c'].map(lin3),bark=['#231a11','#5b4934'],stone=rockC('#5d5a4c','#a39c86','#4b5a28',.55,1.4);
M('tree_a',(k,l)=>{k.tube(l?[[0,-.6,0],[.1,4.6,0]]:[[0,-.6,0],[.18,1.4,.05],[.05,3.2,0],[.12,5,.1]],l?[.42,.26]:[.62,.36,.3,.24],l?4:6,{c:bark,m:[.95,0,0,.15]});
  if(!l)for(let i=0;i<4;i++){const a=i*1.6;k.add('hip',{x:Math.sin(a)*.42,z:Math.cos(a)*.42,y:-.4,sx:.3,sy:1.5,sz:.9,ry:a,c:bark,m:[.95,0,0,0]})}
  const o={fl:20,fs:.5,fc:FC};if(l>1){crown(k,l,0,5.4,0,3,2.7,F1,o);return}crown(k,l,.1,6.3,0,2.35,2.15,F1,o);crown(k,l,1.75,4.9,.6,1.75,1.5,F2,o);crown(k,l,-1.55,5.1,-.8,1.85,1.6,F1,o);if(!l){crown(k,l,.2,4.7,-1.75,1.6,1.35,F2,o);crown(k,l,-.4,4.6,1.6,1.5,1.3,F1,o);crown(k,l,.4,7.6,.2,1.5,1.25,F3,o)}else k.flakes(0,5.7,0,2.7,2.4,2.6,14,.7,FC,[.9,0,0,1])},{l3:1});
M('tree_b',(k,l)=>{k.tube(l?[[0,-.6,0],[0,9.6,0]]:[[0,-.6,0],[.1,3.4,0],[-.08,7,.1],[.1,10.4,0]],l?[.4,.24]:[.6,.36,.3,.22],l?4:6,{c:['#3a3224','#8a8068'],m:[.95,0,0,.1]});
  const o={fl:20,fs:.55,fc:FC};if(l>1){crown(k,l,0,10.2,0,3.2,2,F2,o);return}crown(k,l,0,10.7,0,2.8,1.7,F2,o);crown(k,l,1.8,9.7,.9,1.9,1.25,F1,o);if(l)k.flakes(0,10.4,0,3,1.7,2.8,12,.7,FC,[.9,0,0,1]);if(!l){crown(k,l,-1.8,9.9,-.6,1.9,1.3,F1,o);crown(k,l,.3,9.4,-1.9,1.6,1.1,F2,o);crown(k,l,.3,11.9,-.2,1.8,1.05,F3,o);for(let i=0;i<5;i++){const a=i*1.26,x=Math.sin(a)*2.6,z=Math.cos(a)*2.6;k.tube([[x,10,z],[x*1.02,7.4-i%3,z]],[.05,.03],3,{c:'#33501c',m:[.9,0,0,1.4]})}}},{l3:1});
M('tree_c',(k,l)=>{const o={fl:14,fs:.42,fc:FC};crown(k,l,0,3.5,0,1.9,1.5,F2,o);if(l<2)k.tube([[0,-.4,0],[.1,2.6,0]],[.3,.18],4,{c:bark});if(!l)crown(k,l,.8,4.3,.3,1.3,1,F3,o)},{l3:1});
M('palm',palmM(['#38601f','#4d7a28','#2a4c18'],['#4a3a26','#8b7452']));
M('fern',(k,l)=>{const n=l?4:8;for(let i=0;i<n;i++)frond(k,0,.1,0,i/n*TAU+.3,1.7+(i%3)*.3,.95,.72,.34,['#3d6a24','#557f2e'],l?1:3)},{small:1,cast:false});
M('bush',(k,l)=>{const o={fl:12,fs:.3,fc:FC};crown(k,l,0,.7,0,1.25,.95,F2,o);if(!l){crown(k,l,.9,.55,.3,.85,.7,F1,o);crown(k,l,-.6,.5,.7,.8,.6,F3,o)}},{small:1});
M('rock',(k,l)=>{k.blob({y:.35,sx:1.5,sy:1.1,sz:1.25,c:stone,m:[.9],lo:l,k:.34,f:1.2,flat:true});if(!l)k.blob({x:1.25,y:.15,z:.5,s:.75,c:stone,m:[.9],k:.34,f:1.3,flat:true})});
// Karstfelsen: breiter, zerklüfteter Kalkstein mit Urwald auf den Absätzen
M('karst',(k,l)=>{const n=l?14:30,h=l?7:16,P=[],pk=[[-.42,.1,.95],[.38,-.18,.78],[.05,.42,.62]],top=(x,z)=>{let m=0;for(const p of pk)m=Math.max(m,p[2]*(1-Math.pow(Math.hypot(x-p[0],z-p[1])/.78,2.6)));return m+(fbm(x*3+7,z*3,3)-.5)*.34};
  const R=l?9:15,S=(i,j)=>{const x=(i/R)*2-1,z=(j/R)*2-1,e=Math.max(Math.abs(x),Math.abs(z)),d=Math.hypot(x,z)||1e-6,q=e/d,X=x*q,Z=z*q,ed=1+(fbm(X*2.2+3,Z*2.2,3)-.5)*.5,y=Math.max(0,top(X,Z))*sm((1-e)*3.1);return[X*9.2*ed,-1.6+y*17.5,Z*8*ed]};
  for(let i=0;i<R;i++)for(let j=0;j<R;j++){const a=S(i,j),b=S(i+1,j),c=S(i,j+1),e=S(i+1,j+1);P.push(...a,...c,...b,...b,...c,...e)}
  const g0=lin3('#3f5a22'),ra=lin3('#6e6b5e'),rb=lin3('#c0baa6'),rc=lin3('#3f3d35');k.add({p:new Float32Array(P),n:null},{c:(x,y,z,nx,ny)=>{const v=fbm(x*.42,y*.16+z*.42,4),s=vn(x*1.7,z*1.7+y*.1);let q=mix3(ra,rb,clamp(v*1.9-.45));q=mix3(q,rc,sm((s-.60)/.2)*.7);return mix3(q,g0,clamp(sm((ny-.50)/.22)*.95+sm((vn(x*.7,y*.4+z*.7)-.68)/.1)*.5))},m:[.93]});
  for(let i=0;i<(l?9:34);i++){const a=k.r()*TAU,q=Math.sqrt(k.r())*.92,X=Math.cos(a)*q,Z=Math.sin(a)*q,ed=1,y=Math.max(0,top(X,Z))*sm((1-Math.max(Math.abs(X),Math.abs(Z)))*3.1);crown(k,1,X*9.2*ed,-1.3+y*17.5,Z*8*ed,(l?1.5:1)+k.r()*.8,(l?1.2:.9)+k.r()*.5,k.r()<.5?F1:F2)}},{l3:0});
M('falls',(k)=>{const w=1.5;for(let i=0;i<7;i++){const y0=16-i*2.4,y1=y0-2.4,z0=.5+Math.sin(i/7*1.6)*1.5,z1=.5+Math.sin((i+1)/7*1.6)*1.5;k.quad([-w-(i*.07),y1,z1],[w+(i*.07),y1,z1],[w+((i-1)*.07),y0,z0],[-w-((i-1)*.07),y0,z0],'#dff1f2',[.35,0,.35,0])}k.blob({y:.2,z:2.6,sx:2.8,sy:.9,sz:1.8,c:'#eef6f5',m:[.9,0,.2,0],k:.4})},{cast:false});
// Stufentempel, halb überwachsen
M('temple',(k,l)=>{const S=rockC('#67624f','#b1a88c','#54652c',.62,1.1),n=5;for(let i=0;i<n;i++){const w=17-i*3.1;k.bbox(w,2.35,w,.22,{y:i*2.25-.4,c:S,m:[.92],ao:.35});if(!l)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])for(let j=-2;j<3;j++)k.add('box',{x:a*w*.5*.985+b*j*w*.17,z:b*w*.5*.985+a*j*w*.17,y:i*2.25+.35,sx:b?w*.10:.28,sz:a?w*.10:.28,sy:.95,c:'#57513f'})}
  for(let i=0;i<(l?5:15);i++){const s=l?3:1;k.add('box',{y:i*.75*s-.3,z:8.9-i*.52*s,sx:3.4,sy:.8*s,sz:1.1*s,c:S,m:[.92]})}for(const s of[-1,1])k.tri([s*2.1,0,9.6],[s*2.1,11.2,1.6],[s*2.1,0,1.6],'#7e775f');
  k.bbox(5.2,3.3,4.6,.15,{y:10.8,c:S,m:[.92]});k.bbox(6.4,.8,5.8,.15,{y:14.1,c:S});k.bbox(4.4,1.1,3.8,.15,{y:14.9,c:S});k.add('box',{y:10.9,z:2.35,sx:1.5,sy:2.3,sz:.2,c:'#0c0b08'});k.add('box',{y:16,sx:3.4,sy:1.7,sz:.55,c:S});
  if(!l){for(let i=0;i<26;i++){const e=i%4,t=(k.r()-.5)*15,yy=Math.floor(k.r()*4),w=(17-yy*3.1)/2;const x=e<2?(e?1:-1)*w:t*w/8.5,z=e<2?t*w/8.5:(e===2?1:-1)*w;k.blob({x,z,y:yy*2.25+1.7,sx:.9+k.r()*.8,sy:.7,sz:.9+k.r()*.6,c:F2,m:[.9,0,0,.4],lo:1,k:.4})}
    for(let i=0;i<8;i++){const a=k.r()*TAU,q=10+k.r()*2.5;k.bbox(1.2+k.r(),.9+k.r()*.7,1+k.r()*.8,.12,{x:Math.cos(a)*q,z:Math.sin(a)*q,ry:k.r()*3,rz:(k.r()-.5)*.4,y:-.2,c:S})}}});
M('ruin',(k,l)=>{const S=rockC('#67624f','#b1a88c','#54652c',.62,1.1);for(let i=0;i<6;i++){const a=i/6*TAU,h=[4.6,2.2,5.2,3.4,1.3,4.8][i],x=Math.cos(a)*3.6,z=Math.sin(a)*3.6;k.bbox(1.5,.5,1.5,.08,{x,z,y:-.1,c:S});k.add(l?'cyl6':'cyl10',{x,z,y:.35,sx:.48,sy:h,sz:.48,c:S,m:[.92]});if(h>4)k.bbox(1.4,.45,1.4,.08,{x,z,y:h+.3,c:S})}k.bbox(1.3,.9,3.4,.1,{x:.6,z:.4,y:-.1,ry:.6,c:S})});
M('hut',(k,l)=>{for(const a of[-1,1])for(const b of[-1,1])k.add('tub5',{x:a*1.25,z:b*1.1,y:-.6,sx:.13,sy:2.2,sz:.13,c:'#4a3826'});k.add('box',{y:1.35,sx:3.3,sy:.22,sz:3,c:'#7a6040'});k.add('box',{y:1.55,sx:2.5,sy:1.7,sz:2.1,c:['#5a452c','#8d6f45'],m:[.95]});k.add('box',{y:1.6,z:1.06,x:.3,sx:.7,sy:1.35,sz:.05,c:'#140d07'});k.add('box',{y:2.1,z:1.07,x:-.65,sx:.5,sy:.5,sz:.05,c:'#ffb65c',m:[.6,0,2.2]});
  k.add('hip',{y:3.05,sx:4.3,sy:2.5,sz:3.9,c:['#5e4b2a','#a88c54'],m:[1],j:.12});if(!l){k.add('hip',{y:4.05,sx:2.6,sy:1.75,sz:2.35,c:['#6d5832','#b99c62'],m:[1]});k.add('box',{y:.2,z:1.9,sx:.8,sy:1.5,sz:.1,rx:-.5,c:'#5c4529'})}});
M('chest',chestM('#5a3a1e','#b8893a'));
// Palast: Stufentempel mit goldenen Knospentürmen
M('palast',(k,l)=>{const S=rockC('#77705a','#cbbf9d','#5d6f33',.66,1.1),n=l?9:18,knospe=(x,z,y,s)=>k.lathe([[2.7,0],[3.15,1.1],[2.75,2.3],[2.95,2.8],[2.3,4.4],[2.4,4.8],[1.65,6.6],[1.7,7],[.85,8.9],[.28,10.4],[0,11.6]].map(p=>[p[0]*s,y+p[1]*s]),n,{x,z,c:GO,m:GOM});hof(k,l,S);
  for(let i=0;i<3;i++){const w=14.6-i*3.7;k.bbox(w,2,w,.2,{y:.4+i*2,c:S,m:[.92],ao:.25});k.bbox(w+.34,.34,w+.34,.08,{y:2.06+i*2,c:GO,m:GOM})}
  for(let i=0;i<(l?3:10);i++){const s=l?3.3:1;k.add('box',{y:.3+i*.6*s,z:8.4-i*.52*s,sx:3.6,sy:.66*s,sz:.95*s,c:'#d9cdab',m:[.92]})}
  k.bbox(5.2,3.2,5.2,.18,{y:6.4,c:S,m:[.92]});for(const[a,b]of[[0,1],[1,0],[0,-1],[-1,0]]){k.add('box',{x:a*2.62,z:b*2.62,y:6.45,sx:a?.12:1.5,sz:b?.12:1.5,sy:2.3,c:'#ffb655',m:[.6,0,2.4]});if(!l)k.add('gable',{x:a*2.72,z:b*2.72,y:8.8,sx:2.3,sy:1.2,sz:.4,ry:a?Math.PI/2:0,c:GO,m:GOM})}
  knospe(0,0,9.5,1);for(const a of[-1,1])for(const b of[-1,1]){k.bbox(2.5,1.9,2.5,.12,{x:a*4.9,z:b*4.9,y:2.3,c:S});knospe(a*4.9,b*4.9,4.1,.44)}
  if(!l)for(const[x,z,s]of[[-7.6,5,1.1],[7.8,-4.4,1.3],[-7.4,-5.6,1.2],[7.2,6.2,.9]])crown(k,1,x,1.3,z,s,s*.85,F2)});
// Rasthaus: Bambushaus auf Pfählen mit Palmdach
M('gasthaus',(k,l)=>{const H=['#4a3522','#8a6a43'],D=['#6b5530','#c2a263'];pfahl(k,l,H);k.add('box',{y:5.7,z:-.5,sx:6,sy:2.9,sz:4.6,c:['#7a5e38','#b8945e'],m:[.95]});if(!l)for(let i=0;i<9;i++)k.add('tub5',{x:-3+i*.75,z:1.84,y:5.7,sx:.12,sy:2.9,sz:.12,c:'#c9a56b'});
  k.add('hip',{y:8.3,z:-.4,sx:9.2,sy:3.5,sz:7.8,c:D,m:[1],j:.1});if(!l){k.add('hip',{y:9.9,z:-.4,sx:5.8,sy:2.5,sz:4.9,c:['#7d6438','#d4b574'],m:[1],j:.1});k.add('ico0',{y:12.5,z:-.4,s:.42,c:GO,m:GOM})}
  k.add('box',{y:5.8,z:1.86,sx:1.3,sy:2.1,sz:.1,c:'#ffb45c',m:[.6,0,2.2]});for(const s of[-1,1])k.add('box',{x:s*2.05,y:6.7,z:1.86,sx:1.05,sy:1,sz:.1,c:'#ffb45c',m:[.6,0,2.2]});fenster(k,-2.84,6.7);schild(k,l,3.7,3.2)});
M('lighthouse',(k,l)=>{const S=rockC('#6d6856','#bcb396','#54652c',.7,1);k.lathe([[4.4,-1],[4.1,1.4],[3.2,1.7],[2.75,9],[2.35,16.5],[3.1,17.2],[3.1,17.9],[0,17.9]],l?8:16,{c:S,m:[.9]});for(let i=0;i<(l?4:8);i++){const a=i/8*TAU;k.add('box',{x:Math.cos(a)*2.55,z:Math.sin(a)*2.55,y:17.9,sx:.45,sy:2.6,sz:.45,ry:-a,c:'#7d7660'})}k.lathe([[3.1,20.5],[3.2,20.9],[1.9,22.2],[.5,23.6],[0,24.6]],l?8:16,{c:['#4c5a2c','#6d6a45']});k.add('ico1',{y:19.1,s:.9,c:'#ffcf7a',m:[.5,0,7]});k.add('box',{y:1.4,z:3.2,sx:1.3,sy:2.6,sz:.5,c:'#15110b'});if(!l)for(let i=0;i<9;i++){const a=k.r()*TAU,y=2+k.r()*11;k.blob({x:Math.cos(a)*(3-y*.045),z:Math.sin(a)*(3-y*.045),y,sx:.7,sy:1.1,sz:.7,c:F2,m:[.9,0,0,.3],lo:1})}});
M('br_deck',(k,l)=>{for(let i=0;i<(l?1:4);i++)k.add('box',{z:l?0:-1.9+i*1.27,y:-.35+(i%2)*.06,x:(i%3-1)*.12,sx:9.6,sy:.35,sz:l?4.9:1.06,ry:l?0:(i%3-1)*.02,c:['#5b4129','#7c5c3b','#6a4c30','#87663f'][i%4],m:[.9]});for(const s of[-1,1]){k.add('tub4',{x:s*4.7,y:2.45,z:-2.55,sx:.11,sy:5.1,sz:.11,rx:Math.PI/2,c:'#9a7f52'});if(!l){k.add('tub4',{x:s*4.7,y:1.35,z:-2.55,sx:.07,sy:5.1,sz:.07,rx:Math.PI/2,c:'#9a7f52'});for(let i=0;i<3;i++)k.add('box',{x:s*4.7,y:-.1,z:-1.7+i*1.7,sx:.07,sy:2.5,sz:.07,c:'#8a714a'})}}});
M('br_post',(k,l)=>{for(const s of[-1,1]){k.tube([[s*5,-13,0],[s*4.85,3.2,0]],[.42,.32],l?4:7,{c:['#2c2015','#6e5235'],m:[.92]});if(!l)k.add('torus10',{x:s*4.88,y:2.3,s:.42,c:'#a98d5c'})}k.add('box',{y:-1.1,sx:10.6,sy:.5,sz:.5,c:'#5a4029'})});
M('br_gate',(k,l)=>{for(const s of[-1,1]){k.tube([[s*5.4,-4,0],[s*5.2,6.6,0]],[.55,.38],l?5:8,{c:['#33261a','#7a5c3c']});k.add('box',{x:s*5.2,y:5.2,z:.55,sx:.7,sy:1,sz:.7,c:'#ffb45c',m:[.6,0,3.4]});k.add('hip',{x:s*5.2,y:6.2,z:.55,sx:1.2,sy:.6,sz:1.2,c:'#3b2c1c'})}k.add('box',{y:-.2,sx:10,sy:.4,sz:3,c:'#6b4e32'})});
M('br_hub',(k,l)=>{k.lathe([[8,-14],[8.4,-1],[9.2,-.6],[9.2,.2],[0,.2]],l?10:20,{c:rockC('#5d5a4c','#a39c86','#4b5a28',.7,1),m:[.9]});k.add('box',{y:.2,sx:.7,sy:5,sz:.7,c:'#5a4029'});k.add('box',{y:4.4,sx:1.2,sy:1.5,sz:1.2,c:'#ffb45c',m:[.6,0,3.4]});k.add('hip',{y:5.9,sx:2,sy:.9,sz:2,c:'#3b2c1c'})});
}
/* Palast und Rasthaus (Zusätze) sehen in jeder Welt anders aus. Gold ist überall ihr Erkennungszeichen, damit man sie auch aus der Ferne findet. */
const GO='#efb645',GOM=[.24,1,.16];
// Terrasse in Stufen mit goldenem Ring, reicht tief genug für jeden Hang
const hof=(k,l,c,r=10)=>{const n=l?14:32;k.lathe([[r+2.1,-8],[r+1.9,-3.1],[r+1.2,-3],[r+1.1,-1.35],[r+.5,-1.25],[r+.38,.1],[r+.1,.5],[0,.5]],n,{c,m:[.9]});k.lathe([[r-.1,.44],[r+.12,.86],[r-.78,.86],[r-.9,.44]],n,{c:GO,m:GOM})};
// Pfahlbau im Wasser neben der Brücke: Boden auf y = 5.7, vorn (+z) führt ein Steg hinüber
const pfahl=(k,l,c,w=9,d=7.6)=>{for(const a of l?[-1,1]:[-1,0,1])for(const b of[-1,1])k.add('tub6',{x:a*w*.43,z:b*d*.41,y:-13,sx:.38,sy:18.4,sz:.38,c});k.bbox(w,.55,d,.1,{y:5.15,c,m:[.9]});k.add('box',{y:5.2,z:d/2+1.6,sx:2.4,sy:.42,sz:3.6,c});
  if(!l)for(const s of[-1,1]){for(let i=0;i<4;i++)k.add('box',{x:s*(w/2-.15),z:-d/2+.3+i*(d-.6)/3,y:5.6,sx:.14,sy:1.1,sz:.14,c});k.add('box',{x:s*(w/2-.15),y:6.6,sx:.14,sy:.13,sz:d-.4,c})}};
// Wirtshausschild hoch am Mast: goldene Scheibe mit Krug, darunter eine Laterne
const schild=(k,l,x,z,licht='#ffb45c',e=3.6)=>{k.add('tub5',{x,z,y:5.5,sx:.2,sy:10.4,sz:.2,c:'#3a2a1c'});k.add('cyl16',{x,z:z-.17,y:14.9,rx:Math.PI/2,sx:1.7,sy:.34,sz:1.7,c:GO,m:GOM});for(const s of[-1,1]){k.bbox(1.1,1.35,.16,.05,{x:x-.12,z:z+s*.24,y:14.2,c:'#6b3c14'});if(!l)k.add('box',{x:x+.62,z:z+s*.24,y:14.5,sx:.26,sy:.7,sz:.14,c:'#6b3c14'})}k.add('box',{x,z,y:7.6,sx:.72,sy:1.05,sz:.72,c:licht,m:[.5,0,e]})},
  // Warme Fenster nach hinten, damit das Haus von jeder Seite bewohnt aussieht
  fenster=(k,z,y,c='#ffb45c',e=2.2,n=3)=>{for(let i=0;i<n;i++)k.add('box',{x:(i-(n-1)/2)*1.75,z,y,sx:.95,sy:1,sz:.1,c,m:[.6,0,e]})};
// Schatztruhe, in jeder Welt mit eigenem Holz und Beschlag
function chestM(wood,metal){return(k,l)=>{k.bbox(3.4,1.7,2.1,.1,{y:0,c:[wood,wood],m:[.75],ao:.4});k.add('dome12',{y:1.65,sx:1.72,sy:.95,sz:1.06,c:wood,m:[.7]});for(const x of[-1.25,0,1.25])k.add('box',{x,y:0,sx:.24,sy:1.75,sz:2.2,c:metal,m:[.32,1]});for(const x of[-1.25,1.25])k.add('dome12',{x,y:1.66,sx:.13,sy:1.02,sz:1.12,c:metal,m:[.32,1]});k.add('box',{y:1.45,sx:3.5,sy:.26,sz:2.2,c:metal,m:[.32,1]});k.add('box',{y:.95,z:1.1,sx:.6,sy:.8,sz:.16,c:metal,m:[.25,1]});if(!l)for(let i=0;i<9;i++)k.add('cyl8',{x:1.2+k.r()*2,z:.6+k.r()*1.5,y:.02,sx:.26,sy:.08,sz:.26,rx:(k.r()-.5)*.5,c:'#e0b04a',m:[.25,1,.12]})}}

WORLDS.push({id:'jungle',name:'Dschungel',tag:'Versunkene Tempel im Regenwald',
  sunAz:-1.25,sunEl:.80,sunC:'#ffe6bd',sunI:4.6,hemi:['#b9d2d6','#4a4a26',1.05],envI:.95,
  sky:{top:'#5f86a0',mid:'#c9c7a4',bot:'#1a2110',sun:'#ffdba0',sk:20,k:.8,box:'#fff1d8',bk:1.6},
  back:['#0c1712','#42583f','#101813','#ffcf86',.55],wind:1,rough:5.5,em:1,
  post:{exp:1.18,sat:1.02,con:1.02,tint:[1.01,1,.97],lo:[.006,.009,.008],vig:.34,bloom:.34,thr:1.5},
  water:{shal:'#3f7d6c',deep:'#0d3a3a',rough:.09,wave:.34,foam:.8,spd:.8},
  relief:(X,Z)=>1.4+5.2*fbm(X*.024+5,Z*.024,3)+1.5*ridge(X*.05,Z*.05+9,2),
  glsl:{s:`
    float inl=vL+(nB.g-.5)*2.4,up=wN.y,sh=1.-vX.x;
    vec3 gA=vec3(.055,.090,.024),gB=vec3(.135,.185,.052),gC=vec3(.225,.220,.080);
    alb=mix(gA,gB,smoothstep(.30,.72,nA.r*.55+nB.r*.5));alb=mix(alb,gC,smoothstep(.62,.86,nB.g*.6+nC.g*.45)*.6);
    alb=mix(alb,vec3(.040,.030,.014),smoothstep(.15,.6,sh)*.75);                       // Laub unter Bäumen
    alb=mix(alb,mix(vec3(.105,.098,.078),vec3(.21,.20,.165),nC.g),smoothstep(.90,.74,up+(nB.r-.5)*.12)); // Fels an Hängen
    alb=mix(alb,mix(vec3(.13,.082,.045),vec3(.23,.155,.088),nB.g),vX.y*(.65+.35*nC.r));  // Pfad
    vec3 sand=mix(vec3(.27,.205,.125),vec3(.42,.335,.21),nB.r);
    alb=mix(sand,alb,smoothstep(1.8,4.6,inl));alb*=mix(.42,1.,smoothstep(-.6,1.6,vL));rough=mix(.45,.95,smoothstep(-.4,2.,vL));
    if(vL<0.){float d=smoothstep(0.,12.,-vL);vec3 bed=mix(vec3(.16,.15,.085),vec3(.018,.055,.052),d);float ca=pow(1.-abs(nz(p*.021+uT*.006).b-nz(p*.024-uT*.005+.3).b),7.)*(1.-d);alb=bed*(.8+.4*nC.g)+vec3(.12,.15,.10)*ca*.6;}
    bump=mix(.35,.62,smoothstep(1.,5.,vL));
    if(cut){ // Rasennarbe oder Strand, Humus, rote Erde mit Steinen, unten Kalkstein
      float d=tf+(nB.g-.5)*1.3,y=vWP.y+(nA.r-.5)*3.2;vec3 fels=mix(vec3(.15,.135,.112),vec3(.27,.245,.205),smoothstep(.42,.58,fract(y*.40))*.6+nC.g*.4);
      alb=mix(fels,mix(vec3(.17,.090,.042),vec3(.105,.056,.026),nC.r),smoothstep(-3.2,-2.4,y));alb=mix(alb,fels*1.1,smoothstep(.60,.68,nB.b*.7+nC.b*.3)*smoothstep(2.2,3.2,d)*.85);
      alb=mix(vec3(.052,.032,.016),alb,smoothstep(1.5,2.6,d));alb=mix(mix(vec3(.42,.35,.23),vec3(.060,.110,.022),smoothstep(1.2,2.6,ob)),alb,smoothstep(.45,.85,d));bump=.5;rough=.95;
      if(vWP.y<-10.5){alb=vec3(.030,.020,.013);rough=.4;bump=.02;}}`},
  table:{s:`
    // Nussbaumdielen, seidenmatt lackiert, Messingband am Rand
    float pw=118.;float id=floor(p.y/pw),f=fract(p.y/pw);float xo=p.x+id*411.;float seg=floor(xo/900.);vec2 g=vec2(xo*.0021+id*.37+seg*.61,p.y*.021+id*.19);
    vec4 a=nz(g),b=nz(g*vec2(2.7,3.1)+.3),c=nz(vec2(xo*.012,p.y*.16));float gr=a.r*.5+b.g*.35+c.a*.15;float ring=.5+.5*sin((a.r*5.+f*2.4+b.r)*9.);
    alb=mix(vec3(.030,.0155,.008),vec3(.118,.062,.030),smoothstep(.2,.8,gr*.75+ring*.25));alb*=.78+.44*h21(vec2(id,seg));
    float gap=min(f,1.-f)*pw,gx=min(fract(xo/900.),1.-fract(xo/900.))*900.;float seam=smoothstep(0.,1.6,min(gap,gx));alb*=mix(.22,1.,seam);rough=mix(.62,.36+.2*(1.-gr),seam);nm=vec2(b.g-.5,(c.a-.5)*.3+(a.g-.5))*.035;
    float br=smoothstep(27.,27.6,de)*(1.-smoothstep(33.,33.6,de));alb=mix(alb,vec3(.42,.27,.10)*(.85+.3*c.g),br);metal=br;rough=mix(rough,.30,br);
    alb*=mix(.45,1.,smoothstep(0.,16.,de));`},
  dress(P){const{r,area,d}=P;
    const O=(x,y,k,s)=>P.occ(x,y,k,s);
    if(P.t.t){const c=P.find(3.4,9,80);if(c){P.put('chest',c[0],c[1],{ry:r()*6.3,s:1.15});O(...c,3,.55);P.light(c[0],c[1],'#ffc46a',9,.5)}}
    if(d.l){P.put('lighthouse',46,46,{ry:.8});O(46,46,5.5,.6);P.light(46,46,'#ffc878',16,.5)}
    else{
      const v=r();
      if(area>2&&v<.34){const c=P.find(12.5,14,90);if(c){P.put('temple',c[0],c[1],{ry:(r()*4|0)*Math.PI/2+.12,s:.95});O(...c,11,.6)}}
      else if(area>1&&v<.78){const n=area>2?3:2;for(let i=0;i<n;i++){const c=P.find(7.5,10,60);if(c){const s=.7+r()*.42;P.put('karst',c[0],c[1],{ry:r()*6.3,s,sy:s*(.75+r()*.5)});O(...c,8*s,.65);if(i===0&&r()<.7){const a=r()*6.3;P.put('falls',c[0]+Math.sin(a)*6.4*s,c[1]+Math.cos(a)*6*s,{ry:a,s:s*.8})}}}}
      else if(area>1){const c=P.find(6,10,60);if(c){P.put('ruin',c[0],c[1],{ry:r()*6.3});O(...c,5,.4)}}
      if(area)for(let i=0;i<2+area;i++){const c=P.find(2.7,7,40,P.dockEnd&&i<3?[P.dockEnd[0],P.dockEnd[1],17]:null);if(c){P.put('hut',c[0],c[1],{ry:r()*6.3,s:.95+r()*.2});O(...c,2.6,.5);P.light(c[0],c[1],'#ffa84a',7,.7)}}}
    // Regenwald: Dichte folgt einem Rauschen in Weltkoordinaten, so wächst er über Kartenkanten hinweg
    const dn=(x,y,X,Z)=>clamp(fbm(X*.030+3,Z*.030+8,3)*2.7-.62)*(P.hq(x,y)>17?.4:1);
    P.scatter(4.7,4.6,1.1,dn,(x,y,a,X,Z,dd)=>{const q=r(),n=q<.60?'tree_a':q<.76?'tree_b':q<.9?'tree_c':'palm',s=.74+a*.42;P.put(n,x,y,{ry:r()*6.3,s,sy:s*(.9+r()*.25),tint:['#ffffff','#e4ecca','#c3d8b4','#f6e6c0','#aac8a4','#d8dcb0'][r()*6|0],k:.76+r()*.42});O(x,y,2.5,.30)});
    P.scatter(6.5,2.4,.7,()=>.30,(x,y,a)=>{const l=P.l(x,y);if(l<5.5){if(r()<.75){P.put('palm',x,y,{ry:r()*6.3,s:.72+a*.35,k:.85+r()*.3});O(x,y,1.6,.3)}}else P.put('fern',x,y,{ry:r()*6.3,s:.8+a*.6})});
    P.scatter(5.2,3.4,.5,()=>.42,(x,y,a)=>P.put(r()<.6?'fern':'bush',x,y,{ry:r()*6.3,s:.65+a*.6,k:.8+r()*.4}));
    P.scatter(13,-1.5,1,()=>.42,(x,y,a)=>P.put('rock',x,y,{ry:r()*6.3,s:.6+a*.9}))}});
