/* =====================================================================
   SPIELFELD — Welt setzen, Karten zeigen, Kamera, Tisch
   ===================================================================== */
const WORLDS=[];                       // füllt sich in den Welt-Dateien
let Wd=null,Z=null,tilesG,tableG;      // aktuelle Welt, gezeigter Spielstand
const built={},pools={};
let farMode=false,poolDirty=true,shadowDirty=true;
let lifeTiles=()=>{};                 // kommt aus life.js
const lastG={x:1e9,z:0,d:0,yaw:0,p:0};

/* ---- Welt wechseln ---- */
function setWorld(i){
  const w=WORLDS[i];if(Wd===w)return;
  for(const k in pools){pools[k].free();delete pools[k]}
  Wd=w;w.mat=w.mat||groundMaterial(w.glsl);w.tmat=w.tmat||tableMaterial(w);
  const el=w.sunEl,az=w.sunAz;U.uSunD.value.set(Math.cos(el)*Math.sin(az),Math.sin(el),Math.cos(el)*Math.cos(az));
  sun.color.set(w.sunC);sun.intensity=w.sunI;U.uSunC.value.set(sun.color.r*w.sunI,sun.color.g*w.sunI,sun.color.b*w.sunI);
  hemi.color.set(w.hemi[0]);hemi.groundColor.set(w.hemi[1]);hemi.intensity=w.hemi[2];setSky(w.sky);
  for(const m of[matProp,w.mat])m.envMapIntensity=w.envI??1;w.tmat.envMapIntensity=(w.envI??1)*(w.table.env??.6);matWater.envMapIntensity=(w.envI??1)*(w.water.env??.42);
  U.uSnow.value=w.snow||0;U.uToon.value=w.toon||0;U.uWind.value=w.wind??1;U.uEm.value=w.em??1;U.uRain.value=w.rain||0;
  const u=matWater.userData.u,q=w.water;u.uShal.value.copy(C3(q.shal));u.uDeep.value.copy(C3(q.deep));u.uWR.value=q.rough??.08;u.uWave.value=q.wave??.35;u.uFoam.value=q.foam??1;u.uIce.value=q.ice||0;u.uPet.value=q.petal||0;u.uHell.value=q.hell||0;u.uSpd.value=q.spd??1;u.uFoamC.value.copy(C3(q.foamC||'#eef4f4'));u.uQa.value.copy(C3(q.quay?.[0]||'#000',q.quay?.[2]??1));u.uQb.value.copy(C3(q.quay?.[1]||'#000',q.quay?.[2]??1));
  const f=matProp.userData.u,fa=w.facade||{a:'#ffb25c',b:'#ffd9a0',c:'#ff8f4a',k:.4,e:3};f.uFa.value.copy(C3(fa.a,fa.e));f.uFb.value.copy(C3(fa.b,fa.e));f.uFc.value.copy(C3(fa.c,fa.e));f.uFk.value=fa.k;f.uFg.value=fa.g||1;f.uNeon.value=w.neon??1;const hz=w.haze;f.uHz.value=hz?hz[2]:0;if(hz){f.uHz1.value.copy(C3(hz[0]));f.uHz2.value.copy(C3(hz[1]))}f.uFw.value.copy(fa.w?C3(fa.w):new T.Vector3(.012,.015,.02));
  const b=w.back;skyU.a.value.copy(C3(b[0]));skyU.b.value.copy(C3(b[1]));skyU.c.value.copy(C3(b[2]));skyU.g.value.copy(C3(b[3],b[4]??1));skyU.g2.value.copy(C3(b[5]||b[3],b[4]??1));skyU.cl.value=w.clouds||0;skyU.au.value=w.aurora||0;
  Object.assign(POST,{exp:1,sat:1,con:1,tint:[1,1,1],lo:[0,0,0],hi:[1,1,1],vig:.5,bloom:.5,thr:1.1,grain:.014,line:0,dofR:9},w.post);
  shC.x=1e9;tabK='';poolDirty=shadowDirty=true}

/* ---- Vorräte: alle gleichen Modelle in einem Zeichenaufruf ---- */
class Pool{constructor(name){this.name=name;this.s=specOf(Wd.id,name);this.im=[null,null,null,null,null];this.cap=[0,0,0,0,0];this.n=[0,0,0,0,0]}
  need(l,n){if(this.cap[l]>=n)return;const c=Math.ceil(n*1.35)+8;if(this.im[l]){tilesG.remove(this.im[l]);this.im[l].dispose()}
    const m=new T.InstancedMesh(geoOf(Wd.id,this.name,l),matProp,c);m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(c*3),3);m.frustumCulled=false;m.castShadow=this.s.cast;m.receiveShadow=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);if(l>1)schattenFein(m);this.im[l]=m;this.cap[l]=c;tilesG.add(m)}
  free(){for(const m of this.im)if(m){tilesG.remove(m);m.dispose()}}}
const _fr=new T.Frustum(),_pm=new T.Matrix4(),_sp=new T.Sphere();
function gather(){place();
  _pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);_fr.setFromProjectionMatrix(_pm);
  const px=H*.5*cam.projectionMatrix.elements[5]*100,vis=[],cnt={};
  for(const k in built){const b=built[k];_sp.center.set(b.X,8,b.Zz);_sp.radius=125;const v=_fr.intersectsSphere(_sp);b.grp.visible=v;if(!v)continue;
    const s=px/cam.position.distanceTo(_sp.center),sp=s*PX,l=s>Q.lod*2.5?0:s>Q.lod?1:sp>100?2:sp>62?3:4,tiny=s<62;b.setLod(s>105?0:1);vis.push([b,l,tiny]);
    for(const m in b.inst){const q=b.inst[m];if(tiny&&q.small)continue;const c=cnt[m]||(cnt[m]=[0,0,0,0,0]);c[l]+=q.n}}
  for(const m in cnt){const p=pools[m]||(pools[m]=new Pool(m));for(let l=0;l<5;l++)if(cnt[m][l])p.need(l,cnt[m][l])}
  for(const m in pools)pools[m].n=[0,0,0,0,0];
  for(const[b,l,tiny]of vis)for(const m in b.inst){const q=b.inst[m];if(tiny&&q.small)continue;const p=pools[m],im=p.im[l],A=im.instanceMatrix.array,o=p.n[l];A.set(q.m,o*16);
    for(let i=0;i<q.n;i++){const a=(o+i)*16;A[a+12]+=b.X;A[a+13]+=b.yo;A[a+14]+=b.Zz}
    im.instanceColor.array.set(q.c,o*3);p.n[l]+=q.n}
  for(const m in pools){const p=pools[m];for(let l=0;l<5;l++){const im=p.im[l];if(!im)continue;im.count=p.n[l];im.visible=p.n[l]>0;if(im.count){im.instanceMatrix.clearUpdateRanges();im.instanceMatrix.addUpdateRange(0,im.count*16);im.instanceMatrix.needsUpdate=true;im.instanceColor.clearUpdateRanges();im.instanceColor.addUpdateRange(0,im.count*3);im.instanceColor.needsUpdate=true}}}
  Object.assign(lastG,{x:V.x,z:V.z,d:V.d,yaw:V.yaw,p:V.p});poolDirty=false}
// Einzelne Karte als eigene Gruppe, für Vorschau und Schwebekarte
function loneTile(t,pos,cx){const b=makeTile(Wd,t,cx||alone(t,pos||[0,0])),g=b.grp;
  for(const m in b.inst){const q=b.inst[m],im=new T.InstancedMesh(geoOf(Wd.id,m,0),matProp,q.n);im.instanceMatrix.array.set(q.m);im.instanceColor=new T.InstancedBufferAttribute(q.c,3);im.castShadow=specOf(Wd.id,m).cast;im.receiveShadow=true;im.frustumCulled=false;g.add(im)}
  g.userData.free=()=>{g.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.geometry)o.geometry.dispose()})};g.userData.b=b;return g}

/* ---- Karten an den Spielstand anpassen ---- */
let bulk=false,onTile=null;
function syncTiles(){
  let made=0,rest=false;const first=bulk||!Object.keys(built).length;
  DENS=Q.dens*(Z.len>250?.5:Z.len>120?.72:1);
  for(const k in built)if(!Z.tiles[k]){tilesG.remove(built[k].grp);built[k].free();delete built[k];poolDirty=true}
  for(const k in Z.tiles){const t=Z.tiles[k],cx=surround(Z,k,t),id=[t.d,t.r,t.t,cx.cor,cx.open].join('/');
    if(built[k]&&built[k].id===id)continue;if(++made>14&&!syncTiles.all){rest=true;break}
    const old=built[k];if(old){tilesG.remove(old.grp);old.free()}
    const b=makeTile(Wd,t,cx),[x,y]=xy(k);b.id=id;b.k=k;b.X=x*100;b.Zz=y*100;b.yo=old?old.yo:0;b.grp.position.set(b.X,b.yo,b.Zz);tilesG.add(b.grp);built[k]=b;poolDirty=true;
    if(!old&&!first&&onTile)onTile(b)}
  shadowDirty=true;table();lifeTiles();
  if(rest){bulk=true;const q=Z;setTimeout(()=>{if(Z===q||Z&&Z.tiles===q.tiles)syncTiles();kick()},0)}else bulk=false;return!rest}
function clearBoard(){for(const k in built){tilesG.remove(built[k].grp);built[k].free();delete built[k]}poolDirty=true;tabK=''}

/* ---- Der Tisch ---- */
let tabK='',tabR=[0,0,0,0];
const TBU={uTb:{value:new T.Vector4()}};
function tableMaterial(w){return hook(new T.MeshStandardMaterial({roughness:.5,metalness:0}),{fd:`uniform vec4 uTb;${w.table.d||''}`,
  surf:`vec2 p=vWP.xz;vec3 wN=wnorm(normal);vec2 hc=vec2(uTb.x+uTb.y,uTb.z+uTb.w)*.5,hs=vec2(uTb.y-uTb.x,uTb.w-uTb.z)*.5;vec2 qe=abs(p-hc)-hs+70.;float de=-(length(max(qe,0.))+min(max(qe.x,qe.y),0.)-70.);
    vec3 alb=vec3(.1);float rough=.5,metal=0.;vec3 emi=vec3(0.);vec2 nm=vec2(0.);
    ${w.table.s}
    if(wN.y>.6){wN=normalize(wN+vec3(nm.x,0.,nm.y));normal=vnorm(wN);}
    diffuseColor.rgb=alb;roughnessFactor=rough;metalnessFactor=metal;totalEmissiveRadiance+=emi;`,u:TBU})}
const rrect=(a,b,c,d,q)=>{const s=new T.Shape();s.moveTo(a+q,b);s.lineTo(c-q,b);s.quadraticCurveTo(c,b,c,b+q);s.lineTo(c,d-q);s.quadraticCurveTo(c,d,c-q,d);s.lineTo(a+q,d);s.quadraticCurveTo(a,d,a,d-q);s.lineTo(a,b+q);s.quadraticCurveTo(a,b,a+q,b);return s};
function table(){
  const P=Object.keys(Z.tiles).map(xy),X=P.map(p=>p[0]),Y=P.map(p=>p[1]),m=310,x0=Math.min(-1,...X)*100-m,x1=Math.max(1,...X)*100+m,z0=Math.min(-1,...Y)*100-m,z1=Math.max(1,...Y)*100+m,k=[x0,x1,z0,z1,Wd.id].join();
  if(k===tabK)return;tabK=k;tabR=[x0,x1,z0,z1];TBU.uTb.value.set(x0,x1,z0,z1);
  while(tableG.children.length){const o=tableG.children[0];tableG.remove(o);o.traverse(c=>{if(c.geometry&&!c.userData.keep)c.geometry.dispose()})}
  const g=new T.ExtrudeGeometry(rrect(x0,-z1,x1,-z0,70),{depth:26,bevelThickness:7,bevelSize:7,bevelSegments:5,curveSegments:10});g.rotateX(-Math.PI/2);
  const top=new T.Mesh(g,Wd.tmat);top.position.y=-11.6-33;top.receiveShadow=true;top.renderOrder=1; // nach den Karten: Was sie verdecken, muss die Grafikkarte gar nicht erst ausmalen
  tableG.add(top);if(Wd.table.props)Wd.table.props(tableG,x0,x1,z0,z1);shadowDirty=true}

/* ---- Kamera ---- */
let V={x:0,z:0,d:900,yaw:0,p:.75},goal={...V},raf=0;
const anims=[];
function anim(dur,fn,done){if(document.hidden){fn(1);done&&done();return}if(!CFG.motion)dur=Math.min(dur,120);anims.push({t:performance.now(),dur,fn,done});fn(0);kick()}
const shC={x:1e9,z:0,e:1};
const place=()=>{const s=Math.sin(V.p),ty=V.y||0;cam.position.set(V.x+V.d*Math.sin(V.yaw)*s,ty+V.d*Math.cos(V.p),V.z+V.d*Math.cos(V.yaw)*s);cam.lookAt(V.x,ty,V.z);cam.updateMatrixWorld();
  const w0=clamp(V.d*.66,240,2800);if(w0*1.02>shC.e||w0<shC.e*.62||Math.hypot(V.x-shC.x,V.z-shC.z)>shC.e*.2){
    const e=w0*1.24,D=U.uSunD.value,c=sun.shadow.camera;shC.x=V.x;shC.z=V.z;shC.e=e;sun.position.set(V.x+D.x*e*1.7,D.y*e*1.7,V.z+D.z*e*1.7);sun.target.position.set(V.x,0,V.z);c.left=c.bottom=-e;c.right=c.top=e;c.near=1;c.far=e*3.4;c.updateProjectionMatrix();shadowDirty=true}
  POST.focus=V.d};
const _ray=new T.Raycaster();
function ground(px,py,h=0){_ray.setFromCamera(new T.Vector2(px/W*2-1,1-py/H*2),cam);const o=_ray.ray.origin,d=_ray.ray.direction;if(d.y>-.02)return null;const t=(h-o.y)/d.y;return[o.x+d.x*t,o.z+d.z*t]}
const _s3=new T.Vector3();
const screen3=(x,y,z)=>{_s3.set(x,y,z).project(cam);return[(_s3.x+1)*W/2,(1-_s3.y)*H/2,_s3.z]};
function kick(){if(!raf&&R)raf=requestAnimationFrame(frame)}
