/* =====================================================================
   SPIELFIGUREN — bemalte Miniaturen. Welt bestimmt die Kleidung,
   Aufgabe bestimmt Haltung und Gerät, die Farbe gehört der Person.
   ===================================================================== */
const FSC=1.42;                       // Größe auf dem Brett
let figK=1;                           // so viel größer aus der Ferne
const figC={};
const shade=(c,k,s=0)=>{const q=new T.Color(c),h={};q.getHSL(h);q.setHSL(h.h,clamp(h.s*(1+s)),clamp(h.l*k));return'#'+q.getHexString()};
// Gewand mit Faltenwurf
function robe(k,o){const{h=8.4,r0=3,r1=1.35,f=8,a=.15,c,m=[.62,0,0,0],y=0,x=0,z=0,seg=30,ring=9,open=0,bend=0}=o,P=[],pt=(i,j)=>{const t=j/ring,w=i/seg*TAU,q=lerp(r0,r1,Math.pow(t,.72))*(1+a*(1-t)*(1-t*.4)*Math.cos(w*f+1.3)+.05*(1-t)*Math.cos(w*3+.5)),e=open&&Math.cos(w)>.93?1-open*(1-t)*.35:1;return[x+Math.sin(w)*q*e+bend*(1-t)*(1-t)*.6,y+h*t,z+Math.cos(w)*q*e]};
  for(let i=0;i<seg;i++)for(let j=0;j<ring;j++){const A=pt(i,j),B=pt(i+1,j),C=pt(i,j+1),E=pt(i+1,j+1);P.push(...A,...B,...C,...B,...E,...C)}
  k.add({p:new Float32Array(P),n:null},{c,m})}
const arm=(k,s,c,o={})=>{const h=o.h||7.5;k.tube([[s*1.25,h,0],[s*(o.ex??2.05),(o.ey??5.7),(o.ez??.5)],[s*(o.x??1.9),(o.y??5.1),(o.z??1.9)]],[.62,.56,.42],8,{c,m:[.62]});k.add('ico1',{x:s*(o.x??1.9),y:(o.y??5.1),z:(o.z??1.9)+.15,s:.44,c:o.skin||'#d9b896',m:[.6]})};
const HEADS={
  jungle(k,p){k.add('ico2',{y:9.75,sx:1.12,sy:1.3,sz:1.15,c:'#d9b896',m:[.55]});k.lathe([[2.75,10.35],[2.7,10.5],[1.32,10.62],[1.22,11.5],[.9,11.85],[0,11.75]],22,{c:'#b79a63',m:[.85]});k.lathe([[1.36,10.6],[1.36,10.95],[1.3,11]],22,{c:p,m:[.5]});k.tube([[-1.3,8.2,.6],[0,6.4,1.75],[1.5,5,1.2]],.17,5,{c:'#5a3a20'});k.bbox(1.3,1.2,.7,.12,{x:1.9,y:4.1,z:.9,ry:.5,c:'#7a5230'})},
  sahara(k,p,d,l){k.add('ico2',{y:9.7,sx:1.08,sy:1.25,sz:1.1,c:'#c99a72',m:[.55]});for(let i=0;i<4;i++)k.add('torus20',{y:10.25+i*.34,sx:1.24-.12*i,sy:1.75,sz:1.24-.12*i,rx:.16*(i%2?1:-1),rz:.12*(i%2?-1:1),c:i%2?l:p,m:[.75]});k.add('ico1',{y:11.4,sx:.85,sy:.5,sz:.85,c:p,m:[.75]});k.add('ico1',{y:10.75,z:1.22,s:.25,c:'#e9b64a',m:[.25,1]});robe(k,{y:7.4,h:1.7,r0:1.9,r1:1.15,f:6,a:.12,c:l,seg:20,ring:3})},
  ice(k,p,d,l){k.add('ico2',{y:9.7,z:.1,sx:1.05,sy:1.2,sz:1.05,c:'#e2bfa0',m:[.55]});k.add('ico2',{y:9.95,z:-.28,sx:1.5,sy:1.62,sz:1.45,c:p,m:[.7]});for(let i=0;i<14;i++){const a=i/14*TAU;k.blob({x:Math.sin(a)*1.22,y:9.75+Math.cos(a)*1.38,z:.72,s:.4,c:'#f2ede3',m:[1],k:.5,lo:1})}for(let i=0;i<12;i++){const a=i/12*TAU;k.blob({x:Math.sin(a)*1.75,z:Math.cos(a)*1.6,y:8.1,s:.62,c:'#f2ede3',m:[1],k:.5,lo:1})}},
  dragon(k,p,d,l){k.add('ico2',{y:9.7,sx:1.05,sy:1.22,sz:1.08,c:'#5a5d66',m:[.34,.9]});k.lathe([[1.28,9.1],[1.3,10],[1.05,10.9],[.35,11.5],[0,11.7]],18,{c:'#8c9099',m:[.3,.95]});k.add('box',{y:9.6,z:1.12,sx:1.5,sy:.2,sz:.35,c:'#0c0a09'});k.add('box',{y:9,z:1.2,sx:.18,sy:1.5,sz:.25,c:'#8c9099',m:[.3,.95]});for(let i=0;i<5;i++)k.quad([-.08,11.2,-.9+i*.36],[.08,11.2,-.9+i*.36],[.1,12.6-Math.abs(i-2)*.3,-1+i*.3],[-.1,12.6-Math.abs(i-2)*.3,-1+i*.3],p,[.8]);k.tube([[0,11.5,.9],[0,12.5,0],[0,11.6,-1.3],[0,10,-1.7]],[.2,.42,.4,.12],7,{c:p,m:[.8]});for(const s of[-1,1])k.add('ico1',{x:s*1.5,y:7.9,sx:.95,sy:.7,sz:.95,c:'#8c9099',m:[.3,.95]})},
  neon(k,p,d,l){k.add('ico2',{y:9.7,sx:1.05,sy:1.22,sz:1.08,c:'#cfa489',m:[.45]});k.add('ico2',{y:10.05,z:-.2,sx:1.22,sy:1.2,sz:1.2,c:'#1b1d25',m:[.35,.3]});k.add('box',{y:9.75,z:.98,sx:2.05,sy:.42,sz:.5,c:p,m:[.4,0,3.6]});for(let i=0;i<6;i++)k.add('box',{x:0,y:10.7,z:.7-i*.36,sx:.28,sy:1.15-Math.abs(i-2)*.12,sz:.34,rx:-.2+i*.12,c:l,m:[.5,0,1.1]});robe(k,{y:7.4,h:2.1,r0:1.35,r1:1.75,f:3,a:.05,c:shade(p,.8),seg:20,ring:3,m:[.4,.1,.25],open:1})},
  tokyo(k,p,d,l){k.add('ico2',{y:9.55,sx:1.05,sy:1.22,sz:1.08,c:'#efcaa8',m:[.6]});k.add('ico2',{y:9.8,z:-.32,sx:1.14,sy:1.12,sz:1.02,c:'#2a1f28',m:[.6]});k.lathe([[3.1,9.95],[2.9,10.2],[.2,11.75],[0,11.8]],24,{c:'#e2c07a',m:[.9]});k.lathe([[3.12,9.9],[3.12,10.08],[2.95,10.24]],24,{c:p,m:[.6]});robe(k,{y:7.5,h:1.5,r0:1.75,r1:1.25,f:5,a:.12,c:p,seg:18,ring:3});k.tube([[.8,8.3,-1],[1.8,7.4,-2],[2.6,7.6,-3.1]],[.5,.42,.14],6,{c:p,m:[.7]})}};
const TRIM={jungle:['#7a5230','#5c6b3a'],sahara:['#e9b64a','#f0e2c6'],ice:['#f2ede3','#8fa6bd'],dragon:['#8c9099','#2b2a2e'],neon:['#20232d','#3a3f4f'],tokyo:['#2f2a3a','#f3e8da']};
// Gerät je Aufgabe
function gear(k,w,role,p,d,l){const st={jungle:'#6b4a2a',sahara:'#7a5530',ice:'#5a4130',dragon:'#4a3626',neon:'#454a5a',tokyo:'#5a3424'}[w],me=w==='neon'?[.3,.8]:[.75],glow={jungle:'#ffb45a',sahara:'#ffb45a',ice:'#ffc070',dragon:'#ff8a30',neon:p,tokyo:'#ffb060'}[w];
  if(role==='I'){// Siedler: Banner in der eigenen Farbe
    k.add('cyl6',{x:2.35,z:1.7,y:.6,sx:.17,sy:13.4,sz:.17,c:st,m:me});if(w==='neon'){k.add('box',{x:3.75,z:1.7,y:9.6,sx:2.6,sy:3.4,sz:.08,c:p,m:[.4,0,-4.2]});k.add('box',{x:2.4,z:1.7,y:13,sx:.4,sy:.4,sz:.4,c:p,m:[.4,0,4]})}
    else{const P=[],n=7;for(let i=0;i<n;i++){const q=j=>[2.45+j/n*3.5,Math.sin(j/n*5)*.32*(j/n)],a=q(i),b=q(i+1),y0=13.4,h0=t=>3.1-.5*t/n;P.push(a[0],y0-h0(i),1.7+a[1],b[0],y0-h0(i+1),1.7+b[1],b[0],y0-.12*i/n,1.7+b[1],a[0],y0-h0(i),1.7+a[1],b[0],y0-.12*i/n,1.7+b[1],a[0],y0,1.7+a[1])}k.add({p:new Float32Array(P),n:null},{c:p,m:[.75]});k.add('ico1',{x:2.35,z:1.7,y:14.2,s:.34,c:'#e9b64a',m:[.25,1]});k.add('box',{x:4,z:1.86,y:11.4,sx:1.1,sy:.95,sz:.05,ry:-.15,c:l,m:[.7]});k.add('hip',{x:4,z:1.86,y:12.35,sx:1.3,sy:.6,sz:.06,ry:-.15,c:l,m:[.7]})}}
  if(role==='R'){// Brückenwächter: Speer und Schild
    k.add('cyl6',{x:2.35,z:1.6,y:.6,sx:.16,sy:12.6,sz:.16,c:st,m:me});k.add('hip',{x:2.35,z:1.6,y:13.1,sx:.85,sy:2.2,sz:.3,c:w==='neon'?p:'#c9ced8',m:w==='neon'?[.4,0,3.4]:[.22,1]});const sh=w==='tokyo'||w==='sahara'?16:6;k.add('cyl'+sh,{x:-2.35,y:5.2,z:1.9,sx:2.05,sy:.3,sz:sh===6?2.5:2.05,rx:Math.PI/2,ry:-.35,c:p,m:[.4,.15]});k.add('cyl'+sh,{x:-2.45,y:5.2,z:2.2,sx:1.1,sy:.12,sz:sh===6?1.4:1.1,rx:Math.PI/2,ry:-.35,c:l,m:[.35,.2]});k.add('ico1',{x:-2.48,y:5.2,z:2.38,s:.42,c:'#e9b64a',m:[.25,1]})}
  if(role==='L'){// Leuchtturmwärter: Laterne hoch erhoben
    k.add('cyl6',{x:2.5,z:1.5,y:4.4,sx:.15,sy:8,sz:.15,c:st,m:me});k.tube([[2.5,12.3,1.5],[2.7,12.9,2.1],[2.9,12.5,2.9]],.12,5,{c:st,m:me});if(w==='tokyo')k.add('ico2',{x:2.9,y:11.1,z:2.9,sx:.95,sy:1.2,sz:.95,c:'#ff6a3a',m:[.6,0,2.4]});else{k.add('cyl6',{x:2.9,z:2.9,y:10.1,sx:.72,sy:1.7,sz:.72,c:glow,m:[.4,0,5]});k.add('hip',{x:2.9,z:2.9,y:11.8,sx:1.8,sy:.8,sz:1.8,c:'#2b2a2e',m:[.4,.6]});k.add('cyl6',{x:2.9,z:2.9,y:9.85,sx:.85,sy:.25,sz:.85,c:'#2b2a2e',m:[.4,.6]})}}}
// Boot der Fischer
function boat(k,w,p,d,l){const n=14,P=[],Q=[],sec=t=>{const s=Math.sin(Math.PI*clamp(t*.94+.03)),b=2.5*Math.pow(s,.62),up=1.35*Math.pow(Math.abs(t-.5)*2,2.4);return{z:(t-.5)*13.4,b,up}},ring=t=>{const q=sec(t);return[[-q.b,1.7+q.up,q.z],[-q.b*.72,.1+q.up*.5,q.z*.94],[0,-.55+q.up*.45,q.z*.9],[q.b*.72,.1+q.up*.5,q.z*.94],[q.b,1.7+q.up,q.z]]};
  for(let i=0;i<n;i++){const a=ring(i/n),b=ring((i+1)/n);for(let j=0;j<4;j++)P.push(...a[j],...b[j],...a[j+1],...a[j+1],...b[j],...b[j+1]);const f=(q,y)=>[[q[0][0]*.9,y,q[0][2]],[q[4][0]*.9,y,q[4][2]]],u=f(a,.75),v=f(b,.75);Q.push(...u[0],...v[0],...u[1],...u[1],...v[0],...v[1])}
  k.add({p:new Float32Array(P),n:null},{c:[d,p],m:w==='neon'?[.25,.5]:[.5]});k.add({p:new Float32Array(Q),n:null},{c:w==='neon'?'#20232d':'#8a6238',m:[.8]});for(const s of[-1,1]){const pts=[];for(let i=0;i<=12;i++){const q=sec(i/12);pts.push([s*q.b,1.75+q.up,q.z])}k.tube(pts,.17,5,{c:w==='neon'?p:l,m:w==='neon'?[.4,0,3]:[.5]})}
  for(const z of[-2.6,2.8])k.add('box',{y:1.15,z,sx:4,sy:.22,sz:.8,c:w==='neon'?'#3a3f4f':'#6b4a2a'})}
function figGeo(w,role,ci){
  const id=w+role+ci;if(figC[id])return figC[id];const k=new Kit(77),p=COL[ci],d=shade(p,.42),l=shade(p,1.35),tr=TRIM[w]||TRIM.jungle,dy=role==='W'?.9:1.05;
  if(role==='W')boat(k,w,p,d,l);
  else{k.lathe([[4.05,0],[4.25,.22],[4.25,.62],[3.95,.95],[3.3,1.08],[0,1.08]],32,{c:'#17161a',m:[.38,.55]});k.lathe([[4.28,.28],[4.42,.42],[4.28,.56]],32,{c:p,m:[.45,0,1.5]})}
  const K=new Kit(5),h=role==='W'?6.6:8.4,s=role==='W'?.92:1;
  if(w==='neon'){robe(K,{h,r0:2.75,r1:1.4,f:5,a:.10,c:[shade(p,.62),shade(p,1.12)],m:[.5,.05,.6],open:1});for(const q of[-1,1])K.tube([[q*.75,h-.3,1.3],[q*1.05,h*.5,1.9],[q*1.25,.4,2.55]],.13,5,{c:p,m:[.45,0,3.2]});K.add('torus20',{y:h*.55,sx:1.95,sy:1.6,sz:1.95,c:p,m:[.4,.2]});robe(K,{y:h*.56,h:h*.44,r0:1.98,r1:1.5,f:4,a:.05,c:p,m:[.42,.25],seg:22,ring:4})}
  else if(w==='dragon'){robe(K,{h,r0:2.7,r1:1.4,f:9,a:.10,c:['#26262c','#4a4c55'],m:[.4,.75]});robe(K,{z:-.55,h:h*.98,r0:3.25,r1:1.62,f:7,a:.2,c:[d,p],m:[.8],seg:32});K.add('box',{y:h*.42,z:1.72,sx:1.7,sy:h*.42,sz:.24,rx:-.10,c:p,m:[.7]});K.add('torus20',{y:h*.5,sx:1.9,sy:1.8,sz:1.9,c:'#5a3a20',m:[.6]})}
  else if(w==='tokyo'){robe(K,{h,r0:2.65,r1:1.4,f:4,a:.09,c:[d,p],m:[.7],open:1});K.add('cyl16',{y:h*.50,sx:1.92,sy:1.35,sz:1.92,c:tr[1],m:[.6]});K.add('cyl16',{y:h*.55,sx:1.97,sy:.5,sz:1.97,c:tr[0],m:[.6]});for(const q of[-1,1])K.tube([[q*.95,h-.1,.9],[q*.2,h*.72,1.78]],[.2,.2],4,{c:tr[1]})}
  else{robe(K,{h,r0:3,r1:1.38,f:w==='ice'?6:8,a:w==='ice'?.09:.16,c:[d,p],m:[w==='ice'?.85:.68]});K.add('torus20',{y:h*.56,sx:1.92,sy:1.7,sz:1.86,c:tr[0],m:w==='sahara'?[.35,.8]:[.7]});if(w==='ice')for(let i=0;i<16;i++){const a=i/16*TAU;K.blob({x:Math.sin(a)*2.9,z:Math.cos(a)*2.9,y:.35,s:.55,c:tr[0],m:[1],k:.5,lo:1})}else robe(K,{y:.05,h:.9,r0:3.06,r1:2.78,f:8,a:.16,c:tr[w==='sahara'?0:1],m:w==='sahara'?[.4,.7]:[.8],seg:30,ring:2})}
  const sl=w==='dragon'?'#5a5d66':p;
  if(role==='W'){arm(K,1,sl,{h:h-1,x:1.5,y:h-1.6,z:2.2,ex:1.9,ey:h-2.6,ez:.9});arm(K,-1,sl,{h:h-1,x:-.2,y:h-2.1,z:2.3,ex:-1.7,ey:h-3,ez:.9})}
  else if(role==='L'){arm(K,1,sl,{x:2.5,y:7.6,z:1.4,ex:2.3,ey:6.2,ez:.6});arm(K,-1,sl,{})}
  else{arm(K,1,sl,{x:2.35,y:5.6,z:1.5});arm(K,-1,sl,role==='R'?{x:-2,y:5.2,z:1.5}:{x:-1.2,y:4.8,z:1.9})}
  const H1=new Kit(9);HEADS[w]?HEADS[w](H1,p,d,l):HEADS.jungle(H1,p,d,l);const mv=(A,ox,oy,oz,sc)=>{for(let i=0;i<A.P.length;i+=3){A.P[i]=A.P[i]*sc+ox;A.P[i+1]=A.P[i+1]*sc+oy;A.P[i+2]=A.P[i+2]*sc+oz}for(const q of['P','N','C','M'])for(let i=0;i<A[q].length;i++)k[q].push(A[q][i])};
  mv(K,0,dy,role==='W'?-1.2:0,s);mv(H1,0,dy+(h-8.4)*s,role==='W'?-1.2:0,s);
  if(role==='W'){const a=w==='neon';k.tube([[1.1,5.0,.8],[1.9,8.6,4.4],[2.2,10.6,8.2]],[.16,.12,.05],5,{c:a?'#454a5a':'#8a6238',m:a?[.3,.8]:[.7]});k.tube([[2.2,10.6,8.2],[2.3,5,9.4],[2.3,.1,9.6]],.04,3,{c:a?p:'#e8e4da',m:a?[.4,0,3]:[.8]});k.add('ico1',{x:2.3,y:.25,z:9.6,s:.36,c:p,m:[.4,0,.6]});k.add('cyl10',{x:-.9,y:.8,z:3.6,sx:.85,sy:1.1,sz:.85,c:'#a98a55',m:[.9]})}
  else gear(k,w,role,p,d,l);
  return figC[id]=k.build()}

/* ---- Figuren auf dem Brett ---- */
const figs={};let figG=null,figDirty=true;
const figPos=(k,s)=>{const t=Z.tiles[k],g=G[t.d],a=g.at[s],kd=segs(t)[s].k,[u,v]=rot(a[0]-50,a[1]-50,t.r),[x,y]=xy(k),b=built[k];
  let h=0;if(kd==='R'){h=6.3}else if(kd==='W')h=-.1;else h=b?b.hq(a[0],a[1])+.15:7;return{x:x*100+u,z:y*100+v,y:h,k:kd,tr:t.r}};
function makeFig(w,role,ci){const m=new T.Mesh(figGeo(w,role,ci),matProp);m.castShadow=m.receiveShadow=true;m.scale.setScalar(FSC*figK);return m}
// Richtung, in die eine Figur schaut: immer grob zur Kamera, leicht verschieden
const figYaw=(k,s,p)=>(h2(k.length*7+p*3+s,k.charCodeAt(0)*5+k.charCodeAt(k.length-1))-.5)*.9+.12;
function addFig(k,s,p){const id=k+'|'+s,q=figPos(k,s),f={id,k,s,p,kd:q.k,x:q.x,y:q.y,z:q.z,yaw:figYaw(k,s,p),born:performance.now()};f.m=makeFig(Wd.id,q.k,cOf(Z,p));f.m.position.set(q.x,q.y,q.z);f.m.rotation.y=f.yaw;figG.add(f.m);figs[id]=f;shadowDirty=true;return f}
function dropFig(id){const f=figs[id];if(!f)return;figG.remove(f.m);delete figs[id];shadowDirty=true}
// Bestand an den Spielstand angleichen (ohne Animation)
function syncFigs(){for(const id in figs){const f=figs[id],t=Z.tiles[f.k];if(!t||!t.f||t.f.s!==f.s||t.f.p!==f.p)dropFig(id);else{const q=figPos(f.k,f.s);if(Math.abs(q.y-f.y)>.01){f.y=q.y;f.m.position.y=q.y}}}
  for(const k in Z.tiles){const f=Z.tiles[k].f;if(f&&!figs[k+'|'+f.s])addFig(k,f.s,f.p)}}
function clearFigs(){for(const id in figs)dropFig(id)}
function resetFigGeo(){for(const k in figC){figC[k].dispose();delete figC[k]}}
var devFigs=()=>{figG=new T.Group();scene.add(figG);syncFigs()};

/* ---- Auf großen Brettern gut zu finden ----
   Aus der Ferne wachsen die Figuren mit, wie Spielsteine auf einem Brett: Eine ist im Bild nie kleiner als FIGPX Punkte,
   solange sie dafür nicht über ihre Karte hinauswächst. Dazu steht jede in einem Kreis ihrer Farbe. */
const FIGPX=24,FIGMAX=4.6;
let ringM=null;
const figZiel=()=>clamp(FIGPX/(12*H*.5*cam.projectionMatrix.elements[5]/V.d),1,FIGMAX);
function figView(){
  const g=figZiel();
  if(Math.abs(g/figK-1)>.02||g===1&&figK!==1){figK=g;shadowDirty=true;for(const id in figs){const f=figs[id];if(!f.busy)f.m.scale.setScalar(FSC*g);if(typeof pins!=='undefined'&&pins[id])pins[id].y=pinY(f)}}
  // Gewachsene Figuren erkennt man selbst, die Farbmarken darüber würden sie nur verdecken
  const at=document.getElementById('at');if(at)at.classList.toggle('fern',figK>1.15);
  if(!ringM){const n=200,q=new T.InstancedBufferGeometry(),P=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2);q.index=P.index;for(const a of['position','uv'])q.setAttribute(a,P.attributes[a]);q.setAttribute('o',new T.InstancedBufferAttribute(new Float32Array(n*4),4));q.setAttribute('q',new T.InstancedBufferAttribute(new Float32Array(n*4),4));
    // Der Kreis liegt flach am Boden, wird aber etwas zur Kamera gerückt, damit Büsche und Hügel ihn nicht verschlucken
    ringM=new T.Mesh(q,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{k:{value:.3}},vertexShader:'attribute vec4 o,q;varying vec2 v;varying vec4 c;void main(){v=uv*2.-1.;c=q;vec4 m=viewMatrix*vec4(position*o.w+o.xyz,1.);m.xyz*=1.-(4.+o.w*.55)/length(m.xyz);gl_Position=projectionMatrix*m;}',
      fragmentShader:`uniform float k;varying vec2 v;varying vec4 c;void main(){float d=length(v),f=fwidth(d),r=smoothstep(.64-f,.64+f,d)*smoothstep(.86+f,.86-f,d),h=smoothstep(.84-f,.84+f,d)*smoothstep(.95+f,.95-f,d),i=smoothstep(.66+f,.66-f,d)*k;
        float a=max(max(r,h),i);if(a<.01)discard;gl_FragColor=vec4(mix(c.rgb*mix(.5,1.15,r),vec3(c.w),h),a*.95);}`}));ringM.frustumCulled=false;ringM.renderOrder=4;figG.add(ringM)}
  // k: Füllung, aus der Ferne kräftiger. Der feine äußere Rand ist hell, in der dunklen Neonstadt gedämpft, um Schwarz herum aber immer hell
  const u=ringM.material.uniforms,o=ringM.geometry.attributes.o,q=ringM.geometry.attributes.q;u.k.value=lerp(.16,.5,clamp((figK-1)/1.5));const rand=Wd.id==='neon'?.45:1.1;
  let n=0;for(const id in figs){const f=figs[id];if(f.busy||n>=200)continue;const e=C3(COL[cOf(Z,f.p)]),dkl=Math.max(e.x,e.y,e.z)<.12,c=dkl?e:vivid(COL[cOf(Z,f.p)]);o.setXYZW(n,f.x,f.y+.5,f.z,7.9*figK);q.setXYZW(n,c.x,c.y,c.z,dkl?1.1:rand);n++}
  if(ringM.geometry.instanceCount!==n||n){ringM.geometry.instanceCount=n;o.needsUpdate=q.needsUpdate=true}ringM.visible=n>0}
const pinY=f=>f.y+(f.kd==='W'?15:22)*figK;
