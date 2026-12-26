/* =====================================================================
   BÜHNE — Markierungen auf dem Brett, Schwebekarte, Vorschau, Kamera,
   Bildschleife und Eingabe
   ===================================================================== */
let ovG,slotM,slotN=0,slotK=[],gapM,hold=null,pvG=null,pvCam,pvT=null,pvRot=0,pvGoal=0,pvRect=null,pvAl=0,pvOn=false,pvSq=1;
let ACC=new Float32Array([1,.8,.4]);                     // Akzentfarbe der Welt (linear)
const PVP=[30000,0,30000];
/* ---- Rahmen für mögliche Plätze ---- */
function initStage(){
  ovG=new T.Group();scene.add(ovG);const g=new T.InstancedBufferGeometry(),P=new T.PlaneGeometry(100,100).rotateX(-Math.PI/2);g.index=P.index;g.setAttribute('position',P.attributes.position);g.setAttribute('uv',P.attributes.uv);
  g.setAttribute('o',new T.InstancedBufferAttribute(new Float32Array(1200*4),4));g.instanceCount=0;
  slotM=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{uT:U.uT,c:{value:new T.Vector3(1,.8,.4)}},vertexShader:'attribute vec4 o;varying vec2 v;varying float s,ph;void main(){v=uv*2.-1.;s=o.w;ph=o.x*.004+o.z*.006;gl_Position=projectionMatrix*viewMatrix*vec4(position+o.xyz,1.);}',
    fragmentShader:`uniform vec3 c;uniform float uT;varying vec2 v;varying float s,ph;void main(){vec2 a=abs(v);vec2 q=max(a-.80,0.);float d=length(q)-.12;if(max(a.x,a.y)<.80)d=max(a.x,a.y)-.92;
      float ln=smoothstep(.030,.012,abs(d+.02)),cr=smoothstep(.42,.52,min(a.x,a.y)),in_=smoothstep(.02,-.03,d);float pu=.5+.5*sin(uT*2.4-ph*8.);float sel=step(1.5,s),ok=step(.5,s);
      float pl=(smoothstep(.028,.014,a.x)*step(a.y,.13)+smoothstep(.028,.014,a.y)*step(a.x,.13))*(1.-sel);
      float al=ln*mix(.30,mix(.55+.35*cr,1.,sel),ok)+in_*mix(.025,mix(.05+.035*pu,.13+.05*pu,sel),ok)+min(pl,1.)*mix(.25,.75,ok);vec3 k=mix(c*.55,c*mix(1.15,2.,sel),ok);gl_FragColor=vec4(k*al*1.25,al*.55);}`}));
  slotM.frustumCulled=false;slotM.renderOrder=3;ovG.add(slotM);
  const h=new T.InstancedBufferGeometry(),B=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);h.index=B.index;h.setAttribute('position',B.attributes.position);h.setAttribute('uv',B.attributes.uv);h.setAttribute('o',new T.InstancedBufferAttribute(new Float32Array(400*4),4));h.instanceCount=0;
  gapM=new T.Mesh(h,new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,uniforms:{uT:U.uT,c:{value:new T.Vector3(1,1,1)}},vertexShader:'attribute vec4 o;varying vec2 v;varying float k;void main(){v=uv*2.-1.;k=o.w;gl_Position=projectionMatrix*viewMatrix*vec4(position*17.+o.xyz,1.);}',
    fragmentShader:'uniform vec3 c;uniform float uT;varying vec2 v;varying float k;void main(){float d=length(v),t=fract(uT*.7+k),r=smoothstep(.10,.03,abs(d-.25-t*.65))*(1.-t);float a=r+smoothstep(.24,.18,d);gl_FragColor=vec4(c*a*1.6,a);}'}));gapM.frustumCulled=false;gapM.renderOrder=9;ovG.add(gapM);
  pvG=new T.Group();pvG.position.set(...PVP);pvG.visible=false;scene.add(pvG);pvCam=new T.PerspectiveCamera(26,1,10,2000)}
/* ---- Rahmen in Spielerfarbe: hier hält jemand seine Karte hin oder hat gerade gelegt ---- */
let markM=null;const marks={};
function drawMarks(){if(!markM){const g=new T.InstancedBufferGeometry(),P=new T.PlaneGeometry(108,108).rotateX(-Math.PI/2);g.index=P.index;g.setAttribute('position',P.attributes.position);g.setAttribute('uv',P.attributes.uv);g.setAttribute('o',new T.InstancedBufferAttribute(new Float32Array(48*4),4));g.setAttribute('q',new T.InstancedBufferAttribute(new Float32Array(48*4),4));
    markM=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{uT:U.uT},vertexShader:'attribute vec4 o,q;varying vec2 v;varying vec4 c;varying float a;void main(){v=uv*2.-1.;c=q;a=o.w;gl_Position=projectionMatrix*viewMatrix*vec4(position+o.xyz,1.);}',
      fragmentShader:'uniform float uT;varying vec2 v;varying vec4 c;varying float a;void main(){vec2 m=abs(v),q=max(m-.76,0.);float d=max(m.x,m.y)<.76?max(m.x,m.y)-.92:length(q)-.16;float ln=smoothstep(.046,.020,abs(d+.030)),gl=exp(-max(-d-.03,0.)*9.)*step(d,-.03);float k=mix(1.,.78+.22*sin(uT*3.4),c.w);float gk=mix(.42,.20,c.w),al=(ln+gl*gk)*k*a;if(al<.004)discard;gl_FragColor=vec4(c.rgb*(ln*1.25+gl*gk)*k*a,al*.8);}'}));markM.frustumCulled=false;markM.renderOrder=8.5;ovG.add(markM)}
  const g=markM.geometry,o=g.attributes.o,q=g.attributes.q;let n=0;for(const id in marks){const m=marks[id];if(n>47)break;o.setXYZW(n,m.x,m.y,m.z,m.a);q.setXYZW(n,m.c.x,m.c.y,m.c.z,m.s);n++}g.instanceCount=n;o.needsUpdate=q.needsUpdate=true;markM.visible=n>0;kick()}
// s = 1: pulsiert (Vorhaben), 0: steht still (gelegt)
function mark(id,k,col,s=0,a=1){const[x,y]=xy(k),m=marks[id]||(marks[id]={a:0}),a0=m.a;Object.assign(m,{x:x*100,y:s?-10:8.5,z:y*100,c:vivid(col),s,to:a});anim(200,t=>{if(marks[id]===m&&m.to===a){m.a=lerp(a0,a,t);drawMarks()}})}
function unmark(id,ms=260){const m=marks[id];if(!m||m.to===0)return;const a0=m.a;m.to=0;anim(ms,t=>{if(m.to===0){m.a=a0*(1-t);drawMarks()}},()=>{if(marks[id]===m&&m.to===0){delete marks[id];drawMarks()}})}
const clearMarks=()=>{for(const id in marks)delete marks[id];if(markM)drawMarks()};
function setSlots(list){ // [[k,zustand]]
  slotK=list.map(q=>q[0]);const a=slotM.geometry.attributes.o;list.slice(0,1200).forEach(([k,s],i)=>{const[x,y]=xy(k);a.setXYZW(i,x*100,-11.1,y*100,s)});a.needsUpdate=true;slotM.geometry.instanceCount=Math.min(1200,list.length);kick()}
function setGaps(F){const a=gapM.geometry.attributes.o;let n=0;if(F)for(const q of F.gaps.slice(0,400)){const[x,y]=xy(q.k);let X=x*100,Y=y*100;if(q.e!=null){X+=DX[q.e]*50;Y+=DY[q.e]*50}else if(q.h!=null){const e=q.h>>1,o=q.h&1?25:-25;X+=DX[e]*50-DY[e]*o;Y+=DY[e]*50+DX[e]*o}a.setXYZW(n,X,F.k==='L'?-10:8,Y,n*.13);n++}a.needsUpdate=true;gapM.geometry.instanceCount=n;kick()}

/* ---- Gebiete hervorheben ---- */
const dgC={},DG=28;
const dgrid=(d,s)=>dgC[d*32+s]||(dgC[d*32+s]=(()=>{const a=new Float32Array((DG+1)*(DG+1));for(let i=0;i<=DG;i++)for(let j=0;j<=DG;j++)a[i*(DG+1)+j]=G[d].dist(s,i*100/DG,j*100/DG);return a})());
const regs=[];
// Kräftiger Leuchtton aus einer Spielerfarbe
const vivid=c=>{const q=new T.Color(c),h={};q.getHSL(h);if(h.s>.12)q.setHSL(h.h,Math.min(1,h.s*1.25),clamp(h.l*1.05,.42,.62));const v=new T.Vector3(q.r,q.g,q.b),m=Math.max(v.x,v.y,v.z,.05);return v.multiplyScalar(1/m)};
// Alles andere tritt zurück, solange ein Gebiet erklärt wird
let dimM=null,dimV=0;function dimTo(v,ms=350){if(!dimM){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));dimM=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{a:{value:0}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform float a;void main(){gl_FragColor=vec4(0.,0.,0.,a);}'}));dimM.frustumCulled=false;dimM.renderOrder=7.5;ovG.add(dimM)}const a=dimV;dimV=v;anim(ms,t=>{const q=lerp(a,v,sm(t));dimM.material.uniforms.a.value=q;dimM.visible=q>.004})}
function region(tiles,ids,k0,col,o={}){ // tiles = Karten zum Nachschlagen; mehrere Farben = Gleichstand, dann in Streifen
  const cs=Array.isArray(col)?col:[col];
  const P=[],A=[],I=[];for(const id of ids){const[k,s]=id.split('|'),t=tiles[k];if(!t)continue;const b=built[k],g=dgrid(t.d,+s),[x,y]=xy(k),o0=P.length/3;
    for(let i=0;i<=DG;i++)for(let j=0;j<=DG;j++){const u=i*100/DG,v=j*100/DG,[X,Zz]=rot(u-50,v-50,t.r);P.push(X+x*100,k0==='R'?7.6:k0==='W'?.9:(b?Math.max(1,b.hq(u,v)):7)+.9,Zz+y*100);A.push(g[i*(DG+1)+j])}
    for(let i=0;i<DG;i++)for(let j=0;j<DG;j++){const a=o0+i*(DG+1)+j,b2=a+DG+1;if(Math.max(A[a],A[a+1],A[b2],A[b2+1])<=0)continue;I.push(a,a+1,b2,b2,a+1,b2+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('d',new T.Float32BufferAttribute(A,1));g.setIndex(I);
  const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{uT:U.uT,c:{value:vivid(cs[0])},c2:{value:vivid(cs[1%cs.length])},c3:{value:vivid(cs[2%cs.length])},n:{value:Math.min(3,cs.length)},a:{value:0},w:{value:o.w||1},f:{value:o.fill??1}},vertexShader:'attribute float d;varying float v;varying vec3 p;void main(){v=d;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform vec3 c,c2,c3;uniform float a,uT,w,f,n;varying float v;varying vec3 p;void main(){if(v<=0.)discard;vec3 c_=c;if(n>1.5){float b=fract((p.x-p.z)*.0125/n*2.)*n;c_=b<1.?c:b<2.?c2:c3;}float l=smoothstep(.2,1.1*w,v)*smoothstep(3.6*w,2.*w,v),g=exp(-v*.22/w),st=.5+.5*sin((p.x+p.z)*.16-uT*3.),k=a;float al=clamp(l+g*.42*f+(.13+.08*st)*f,0.,1.)*k;gl_FragColor=vec4((c_*(.62+g*.55)+c_*l*1.9+vec3(.30)*l)*al*1.25,al*.62);}`}));
  m.renderOrder=8;m.frustumCulled=false;ovG.add(m);const h={m,off:false,kill(ms=350){if(h.off)return;h.off=true;const a0=m.material.uniforms.a.value;anim(ms,t=>{m.material.uniforms.a.value=a0*(1-t)},()=>{ovG.remove(m);g.dispose();m.material.dispose()});const i=regs.indexOf(h);if(i>=0)regs.splice(i,1)}};
  regs.push(h);anim(o.in??380,t=>{if(!h.off)m.material.uniforms.a.value=sm(t)*(o.a??1)});return h}
const killRegs=()=>regs.slice().forEach(h=>h.kill());

/* ---- Schwebende Karte über dem gewählten Platz ---- */
const HOV=17;
function holdTile(k,t){dropHold();const[x,y]=xy(k),q={...t},cx=surround(Z,k,q),g=loneTile(q,[x*100,y*100],cx);g.position.set(x*100,HOV,y*100);scene.add(g);hold={k,t:q,g,y:HOV,busy:false};shadowDirty=true;kick();return hold}
function dropHold(){if(!hold)return;scene.remove(hold.g);hold.g.userData.free();hold=null;shadowDirty=true}

/* ---- Große Kartenvorschau ---- */
function setPreview(t){if(pvT){pvG.remove(pvT);pvT.userData.free();pvT=null}pvOn=!!t;if(!t)return;pvT=loneTile({...t,r:0},[0,0]);pvG.add(pvT);kick()}
function turnPreview(r,snap){let q=-r*Math.PI/2;while(q-pvGoal>Math.PI+.01)q-=TAU;while(q-pvGoal<-Math.PI-.01)q+=TAU;pvGoal=q;if(snap)pvRot=q;kick()}
function drawPreview(){if(!pvT||!pvRect||pvAl<.02||pvRect.w<20)return;const r=pvRect,vis=[tilesG,tableG,lifeG,figG,ovG,skyMesh].map(o=>[o,o.visible]);vis.forEach(([o])=>o.visible=false);const hv=hold&&hold.g.visible;if(hold)hold.g.visible=false;pvG.visible=true;
  pvT.rotation.y=pvRot;pvCam.aspect=r.w/r.h;pvCam.updateProjectionMatrix();const d=Math.max(278,278/Math.min(1.25,pvCam.aspect)*1.25),p=.76;pvCam.position.set(PVP[0],PVP[1]+Math.cos(p)*d-2,PVP[2]+Math.sin(p)*d+3);pvCam.lookAt(PVP[0],PVP[1]-3,PVP[2]+2);
  const b=Wd.ui.bg;renderInset(pvCam,r.x,r.y,r.w,r.h,r.r||14,b,pvAl,Math.max(.02,pvSq));pvG.visible=false;vis.forEach(([o,v])=>o.visible=v);if(hold)hold.g.visible=hv}

/* ---- Kamera ---- */
let camFree=0,orbit=null; // camFree: Zeitpunkt der letzten Handbewegung; orbit: Titelbild
// So weit weg, dass auch ein großes Brett auf einem schmalen Bildschirm ganz ins Bild passt
const maxD=()=>Math.max(3000,Math.max((tabR[1]-tabR[0])/cam.aspect,tabR[3]-tabR[2])/(2*Math.tan(cam.fov*Math.PI/360))*1.5);
const clampCam=()=>{goal.d=clamp(goal.d,150,maxD());goal.p=clamp(goal.p,.12,1.33);const m=120-goal.d*.05;goal.x=clamp(goal.x,tabR[0]+m,tabR[1]-m);goal.z=clamp(goal.z,tabR[2]+m,tabR[3]-m)};
function boardBox(extra=[]){const P=[...Object.keys(Z.tiles),...extra].map(xy);return[Math.min(...P.map(p=>p[0]))*100-60,Math.max(...P.map(p=>p[0]))*100+60,Math.min(...P.map(p=>p[1]))*100-60,Math.max(...P.map(p=>p[1]))*100+60]}
// Abstand so wählen, dass ein Rechteck in den freien Bildbereich passt
let PAD={l:0,r:0,t:0,b:0};
function frameBox(b,o={}){ // rechnet den nächsten Kamerapunkt aus, von dem das Rechteck ganz im freien Bereich zwischen den Tafeln liegt
  if(o.p!=null)goal.p=o.p;if(!o.keepYaw)goal.yaw=Math.abs(goal.yaw)<.9?goal.yaw:0;const y=goal.yaw,p=goal.p,t=Math.tan(cam.fov*Math.PI/360),ta=t*cam.aspect,sp=Math.sin(p),cp=Math.cos(p),sy=Math.sin(y),cy=Math.cos(y),A=[cy,0,-sy],B=[-sy*cp,sp,-cy*cp],F=[-sy*sp,-cp,-cy*sp]; // rechts, oben, vorn
  let x0=-1+2*(PAD.l+14)/W,x1=1-2*(PAD.r+14)/W,y0=-1+2*(PAD.b+14)/H,y1=1-2*(PAD.t+14)/H;if(x1-x0<.3){const m=(x0+x1)/2;x0=m-.15;x1=m+.15}if(y1-y0<.3){const m=(y0+y1)/2;y0=m-.15;y1=m+.15}
  // Jede Ecke gibt für jede der vier Bildkanten eine Grenze vor, hinter der die Kamera stehen muss
  let a1=-1e9,a2=1e9,b1=-1e9,b2=1e9;for(const X of[b[0],b[1]])for(const Z_ of[b[2],b[3]])for(const h of[0,14]){const r=X*A[0]+Z_*A[2],u=X*B[0]+h*B[1]+Z_*B[2],f=X*F[0]+h*F[1]+Z_*F[2];a1=Math.max(a1,r-x1*ta*f);a2=Math.min(a2,r-x0*ta*f);b1=Math.max(b1,u-y1*t*f);b2=Math.min(b2,u-y0*t*f)}
  const at=f=>{const r=(a1+a2+(x1+x0)*ta*f)/2,u=(b1+b2+(y1+y0)*t*f)/2,C=[0,1,2].map(i=>r*A[i]+u*B[i]+f*F[i]),d=C[1]/cp;return[d,C[0]+d*F[0],C[2]+d*F[2]]};
  let f=Math.min((a2-a1)/((x1-x0)*ta),(b2-b1)/((y1-y0)*t)),q=at(f);const d=clamp(q[0],o.min??430,o.max??maxD());if(d!==q[0])q=at(f-1000*(d-q[0])/(at(f-1000)[0]-q[0]));
  goal.d=q[0];goal.x=q[1];goal.z=q[2];clampCam()}
const focusTiles=(ks,o={})=>{const P=ks.map(xy),b=[Math.min(...P.map(p=>p[0]))*100-90,Math.max(...P.map(p=>p[0]))*100+90,Math.min(...P.map(p=>p[1]))*100-90,Math.max(...P.map(p=>p[1]))*100+90];frameBox(b,{min:470,max:1700,keepYaw:1,...o})};
// Liegt eine Karte bequem im Bild?
function inView(k,m=70){const[x,y]=xy(k),s=screen3(x*100,0,y*100);return s[2]<1&&s[0]>PAD.l+m&&s[0]<W-PAD.r-m&&s[1]>PAD.t+m&&s[1]<H-PAD.b-m}
// Kamera nur so weit schieben, dass ein Platz samt seinen Knöpfen im freien Bereich liegt
function bringIn(k,m=90){const[x,y]=xy(k),q=screen3(x*100,0,y*100),l=PAD.l+m,r=W-PAD.r-m,t=PAD.t+m*.7,b=H-PAD.b-m,dx=q[0]<l?l-q[0]:q[0]>r?r-q[0]:0,dy=q[1]<t?t-q[1]:q[1]>b?b-q[1]:0;if(!dx&&!dy)return;const u=pixUnit()*(goal.d/V.d),c=Math.cos(V.yaw),s=Math.sin(V.yaw),X=-dx*u,Y=-dy*u/Math.max(.35,Math.cos(V.p));goal.x+=X*c+Y*s;goal.z+=-X*s+Y*c;clampCam()}
let shake=0;const bump=v=>{if(CFG.motion)shake=Math.max(shake,v)};

/* ---- Bildschleife ---- */
// Laufende Bewegungen weiterführen und fertige abschließen
function runAnims(now){for(let i=anims.length-1;i>=0;i--){const a=anims[i];if(!a)continue;const t=clamp((now-a.t)/a.dur);a.fn(t);if(t>=1){const j=anims.indexOf(a);if(j>=0)anims.splice(j,1);a.done&&a.done()}}}
// Ist das Fenster verdeckt, liefert der Browser keine Bilder mehr. Der Spielablauf hängt aber an den Bewegungen, also laufen sie dann über die Uhr weiter
setInterval(()=>{const n=performance.now();if(anims.length&&n-lastT>400)runAnims(n)},150);
let lastT=0,idle=0,fcount=0,avg=16,nAvg=0,paused=false,onFrame=()=>{},moved=true,dynSh=0;
const pfOn={v:true};
function frame(now){raf=0;if(paused||document.hidden||!Wd||!lifeG)return;
  const raw=now-lastT;lastT=now;const dt=clamp(raw/1000,.001,.05);fcount++;pace(raw);
  U.uT.value+=dt*(CFG.motion?1:.3);
  if(orbit){orbit.t+=dt;orbit.f(orbit.t,dt)}
  const k=1-Math.exp(-dt*(orbit?2:6.5));let mv=0;for(const q of['x','z','d','yaw','p']){const e=goal[q]-V[q];if(Math.abs(e)>(q==='yaw'||q==='p'?1e-4:.02)){V[q]+=e*k;mv+=Math.abs(e)/(q==='yaw'||q==='p'?.001:1)}}
  V.y=(goal.y||0);
  runAnims(now);
  if(hold&&!hold.busy){hold.g.position.y=hold.y+Math.sin(U.uT.value*2.1)*1.1}
  if(Math.abs(pvGoal-pvRot)>.0005)pvRot+=(pvGoal-pvRot)*(1-Math.exp(-dt*13));else pvRot=pvGoal;
  life(dt);place();
  if(shake>.01){cam.position.x+=Math.sin(now*.09)*shake;cam.position.y+=Math.cos(now*.11)*shake;cam.updateMatrixWorld();shake*=Math.exp(-dt*9)}
  const dz=Math.abs(V.d-lastG.d)/V.d;if(poolDirty||Math.hypot(V.x-lastG.x,V.z-lastG.z)>V.d*.02||dz>.02||Math.abs(V.yaw-lastG.yaw)>.02||Math.abs(V.p-lastG.p)>.02)gather();
  if(shadowDirty){R.shadowMap.needsUpdate=true;shadowDirty=false}
  // Im Spiel bleibt das Brett scharf, nur das Startbild nutzt die volle Tiefenschärfe
  POST.dofR=(Wd.post.dofR??9)*(orbit?1:.5);POST.range=orbit?.16:.25;R.info.reset();renderFrame();drawPreview();onFrame(dt,mv>.05);
  kick()}
/* Flüssig halten: zuerst die Auflösung in kleinen Schritten senken, erst danach die Qualitätsstufe.
   Bringt ein Schritt nichts, bremst etwas anderes, zum Beispiel der Stromsparmodus. Dann kommt er zurück. */
const DYN={t:null,noRes:false,done:false},GRADE=['ultra','high','mid','low'];
function setRes(v){RES=v;store.set('res',v);avg=16;nAvg=-40;resizeAll()}
function pace(raw){if(CFG.quality!=='auto'||DYN.done||raw<4||raw>250)return;avg+=(raw-avg)*.04;if(++nAvg<110)return;nAvg=0;const t=DYN.t;DYN.t=null;
  if(t&&avg>t.ms*.94){if(t.w==='res'){DYN.noRes=true;setRes(t.v)}else{DYN.done=true;store.set('tier',t.v);regrade()}return}
  if(avg<=20.5)return;const i=GRADE.indexOf(tier);
  if(!DYN.noRes&&RES>.68){DYN.t={w:'res',v:RES,ms:avg};setRes(RES*.86)}else if(i<3){DYN.t={w:'tier',v:tier,ms:avg};DYN.noRes=false;RES=1;store.set('res',1);store.set('tier',GRADE[i+1]);regrade()}else DYN.done=true}
// Neues Spiel, neue Chance: wieder etwas schärfer versuchen
function freshPace(){DYN.done=DYN.noRes=false;DYN.t=null;if(CFG.quality==='auto'&&RES<1)setRes(Math.min(1,RES*1.17))}
// Beim ersten Start kurz messen, wie schnell dieses Gerät zeichnet
function bench(){if(CFG.quality!=='auto'||store.get('tier'))return;const g=R.getContext(),px=new Uint8Array(4),sync=()=>g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,px);renderFrame();sync();const t=performance.now();for(let i=0;i<3;i++)renderFrame();sync();const ms=(performance.now()-t)/3,n=ms>70?'low':ms>26?(tier==='mid'?'low':'mid'):ms<7&&COARSE?'high':tier;store.set('tier',n);if(n!==tier)regrade()}
// Neue Qualitätsstufe übernehmen, ohne das Spiel zu unterbrechen
function regrade(){const t0=tier;setTier();if(t0!==tier||true){resizeAll();if(pv){pv.m.dispose();pv.b.forEach(q=>q.dispose());pv=null}if(Z&&!orbit&&t0!==tier){for(const k in built)built[k].id='';}if(Z)syncTiles();if(lifeG)lifeWorld();shC.x=1e9;poolDirty=shadowDirty=true;avg=16;nAvg=-90}kick()}
function resizeAll(){resize(innerWidth,innerHeight);cam.aspect=W/H;cam.fov=W<H?40:32;cam.updateProjectionMatrix();shC.x=1e9;poolDirty=true;kick()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){lastT=performance.now();kick()}else for(const a of anims.splice(0)){a.fn(1);a.done&&a.done()}});

/* ---- Maus, Finger, Tastatur ---- */
const ptr=new Map();let tapHook=()=>{},hovHook=()=>{},handHook=()=>{},pingHook=()=>{},lpT=0;
const pixUnit=()=>2*V.d*Math.tan(cam.fov*Math.PI/360)/H;
function panBy(dx,dy){const u=pixUnit(),c=Math.cos(V.yaw),s=Math.sin(V.yaw),fy=1/Math.max(.35,Math.cos(V.p));const x=-dx*u,z=-dy*u*fy;goal.x+=x*c+z*s;goal.z+=-x*s+z*c;clampCam();camFree=performance.now();handHook()}
function zoomBy(f,px,py){const a=px!=null?ground(px,py):null,d0=goal.d;goal.d*=f;clampCam();const q=1-goal.d/d0;if(a){goal.x+=(a[0]-goal.x)*q;goal.z+=(a[1]-goal.z)*q;clampCam()}camFree=performance.now();handHook()}
function turnBy(dy,dp){goal.yaw+=dy;goal.p+=dp;clampCam();camFree=performance.now();handHook()}
function initInput(c){
  c.addEventListener('contextmenu',e=>e.preventDefault());
  c.addEventListener('pointerdown',e=>{if(orbit)return;try{c.setPointerCapture(e.pointerId)}catch{}ptr.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),b:e.button});clearTimeout(lpT);if(ptr.size===1&&e.pointerType!=='mouse'){const p=ptr.get(e.pointerId);lpT=setTimeout(()=>{if(ptr.size===1&&ptr.get(e.pointerId)===p&&!p.go)p.go=!!pingHook(p.x0,p.y0)},520)}kick()});
  c.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p){if(e.pointerType==='mouse'&&!orbit)hovHook(e.clientX,e.clientY);return}
    const dx=e.clientX-p.x,dy=e.clientY-p.y;if(ptr.size===1){if(!p.go&&Math.hypot(e.clientX-p.x0,e.clientY-p.y0)<(e.pointerType==='mouse'?5:10))return;p.go=true;if(p.b===2||p.b===1||e.shiftKey)turnBy(-dx*.005,-dy*.004);else panBy(dx,dy);p.x=e.clientX;p.y=e.clientY}
    else if(ptr.size===2){const[a,b]=[...ptr.values()],m=()=>({d:Math.hypot(a.x-b.x,a.y-b.y),w:Math.atan2(b.y-a.y,b.x-a.x),x:(a.x+b.x)/2,y:(a.y+b.y)/2}),o=m();p.x=e.clientX;p.y=e.clientY;p.go=true;for(const q of ptr.values())q.go=true;const n=m();if(o.d>10&&n.d>10)zoomBy(o.d/n.d,n.x,n.y);let w=n.w-o.w;if(w>Math.PI)w-=TAU;if(w<-Math.PI)w+=TAU;turnBy(w,0);panBy(n.x-o.x,n.y-o.y)}});
  const up=e=>{const p=ptr.get(e.pointerId);ptr.delete(e.pointerId);if(p&&!p.go&&e.type==='pointerup'){if(p.b===2)pingHook(e.clientX,e.clientY);else if(p.b===0&&performance.now()-p.t<700)tapHook(e.clientX,e.clientY)}};
  c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  c.addEventListener('wheel',e=>{e.preventDefault();if(orbit)return;zoomBy(Math.exp(clamp(e.deltaY*(e.deltaMode?30:1),-240,240)*.0011),e.clientX,e.clientY)},{passive:false})}
// Welches Feld liegt unter dem Zeiger?
const cellAt=(px,py,h=0)=>{const g=ground(px,py,h);return g?Math.round(g[0]/100)+','+Math.round(g[1]/100):null};
// Welches Gebiet liegt unter dem Zeiger?
function regAt(px,py){for(const h of[7,3,0]){const g=ground(px,py,h);if(!g)continue;const x=Math.round(g[0]/100),y=Math.round(g[1]/100),k=x+','+y,t=Z.tiles[k];if(!t)continue;const[u,v]=unrot(g[0]-x*100,g[1]-y*100,t.r),s=G[t.d].reg(u+50,v+50);if(s<0)continue;const kd=segs(t)[s]?.k;if(h===7&&kd==='W')continue;return{k,s}}return null}
