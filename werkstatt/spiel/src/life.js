/* =====================================================================
   LEBEN — Wetter, Tiere, Verkehr, Rauch, Lichtkegel und die Bildschleife
   ===================================================================== */
let lifeG=null,ruleTick=()=>{};          // ruleTick kommt aus rule.js
{
const man=(k,x,y,z,c,s=1)=>{k.add('cone6',{x,y,z,sx:.42*s,sy:1.5*s,sz:.42*s,c,m:[.8]});k.add('ico1',{x,y:y+1.55*s,z,s:.27*s,c:'#d9b896'})};
/* ---- Boote ---- */
const crew=(k,z,c)=>man(k,0,.9,z,c,1.7);
model('jungle','boat',(k,l)=>{boat(k,'jungle','#8a5c34','#4a2f1a','#b8925e');k.add('hip',{y:3.1,z:-1.4,sx:5,sy:1.9,sz:5.6,c:['#5e4b2a','#a88c54']});for(const a of[-1,1])for(const b of[-1,1])k.add('tub4',{x:a*1.7,z:-1.4+b*1.9,y:1,sx:.12,sy:2.3,sz:.12,c:'#4a3826'});crew(k,3.6,'#b0502a')},{small:1});
model('sahara','boat',(k,l)=>{boat(k,'sahara','#e6d6b4','#7a5530','#3f8a8a');k.add('tub5',{y:.6,z:1.2,sx:.16,sy:8.6,sz:.16,c:'#6b4a2a'});k.tri([0,13.6,-3.4],[1.1,2.2,-3],[.1,3.2,4.8],'#f6ecd4',[.9,0,0,0]);k.tri([0,13.6,-3.4],[1.9,7,-.4],[1.1,2.2,-3],'#efe2c4');k.tube([[.1,3,5],[0,13.8,-3.6]],.12,4,{c:'#7a5530'});crew(k,-2.8,'#e8dcc2')},{small:1});
model('ice','boat',(k,l)=>{boat(k,'ice','#a8332c','#2b333d','#e7ebef');k.bbox(3,2.6,3.4,.2,{y:1,z:-1.8,c:'#e7ebef'});k.add('box',{y:2.2,z:.02,sx:2.2,sy:.8,sz:.1,c:'#ffc070',m:[.5,0,3.4]});k.add('box',{y:3.5,z:-1.8,sx:3.4,sy:.3,sz:3.8,c:'#2b333d'});k.add('tub5',{y:1,z:2.6,sx:.14,sy:5.4,sz:.14,c:'#c9ced8'});k.add('ico0',{y:6.5,z:2.6,s:.26,c:'#ffd9a0',m:[.5,0,7]})},{small:1});
model('dragon','boat',(k,l)=>{boat(k,'dragon','#5a3a24','#2a1a10','#8a6238');k.add('tub5',{y:.6,sx:.2,sy:8,sz:.2,c:'#4a3626'});const n=5;for(let i=0;i<n;i++){const x0=-3.2+i*1.28,x1=x0+1.28,b=q=>1.1-Math.pow(q/3.3,2)*1.0;k.quad([x0,2.6,b(x0)],[x1,2.6,b(x1)],[x1,7.8,.1],[x0,7.8,.1],i%2?'#d8cdb8':'#8c1f24')}k.tube([[0,1.6,6.2],[0,4,7.6],[0,5,7],[0,4.6,8.2]],[.5,.36,.4,.16],6,{c:'#4a2f1c'});for(const s of[-1,1])for(let i=0;i<4;i++)k.add('cyl8',{x:s*2.5,y:1.5,z:-3+i*1.9,sx:.75,sy:.2,sz:.75,rz:Math.PI/2,c:['#8c1f24','#c9973f'][i%2]})},{small:1});
model('neon','boat',(k,l)=>{boat(k,'neon','#19d8ff','#141722','#19d8ff');k.bbox(2.6,1.3,4.4,.4,{y:1.1,z:-.8,c:'#0c0e13',m:[.1,.5]});k.add('box',{y:.7,z:-6.6,sx:2.6,sy:.3,sz:.3,c:'#ff2380',m:[.5,0,7]});k.add('box',{y:.9,z:6.1,sx:1,sy:.3,sz:.3,c:'#fff2dc',m:[.5,0,8]})},{small:1});
model('tokyo','boat',(k,l)=>{boat(k,'tokyo','#8f3b2a','#4a2a22','#e8c48a');k.bbox(3.6,1.9,7,.15,{y:1.2,z:-.6,c:'#f6ead6'});for(const s of[-1,1])k.add('box',{x:s*1.82,y:1.6,z:-.6,sx:.06,sy:1,sz:6,c:'#ffd08a',m:[.6,0,1.5]});k.add('gable',{y:3.1,z:-.6,sx:4.6,sy:1.1,sz:8,c:['#4a63a6','#86a6e0']});for(let i=0;i<4;i++)for(const s of[-1,1])k.add('ico1',{x:s*2.2,y:2.8,z:-3.4+i*1.9,s:.34,c:'#ff5a3a',m:[.6,0,1.8]})},{small:1});
model('all','folk',(k,l)=>{k.add('cone6',{y:0,sx:.52,sy:1.9,sz:.52,c:'#ffffff',m:[.85]});k.add('ico1',{y:1.95,s:.33,c:'#ffffff',m:[.7]})},{small:1});
/* ---- Tiere der Luft: Rumpf und Flügel einzeln, damit sie schlagen können ---- */
const wing=(k,pts,c,m=[.8])=>{for(let i=1;i<pts.length-1;i++)k.tri(pts[0],pts[i],pts[i+1],typeof c==='function'?c(i):c,m)};
const bird=(b,w,t,bk)=>({body:k=>{k.add('ico1',{sx:.55,sy:.52,sz:1.5,c:b});k.add('ico1',{y:.28,z:1.35,s:.46,c:b});k.add('cone6',{y:.22,z:1.7,sx:.17,sy:.7,sz:.17,rx:Math.PI/2,c:bk});k.tri([-.35,.1,-1.2],[.35,.1,-1.2],[0,.1,t],w[1])},wing:k=>{wing(k,[[0,0,.75],[2.1,.12,.95],[3.7,0,.1],[2,0,-.65],[0,0,-.7]],i=>w[Math.min(i-1,w.length-1)])}});
const FLY={parrotA:bird('#c8281e',['#e0a81c','#1f58b8','#1f58b8'],-4.2,'#2a221c'),parrotB:bird('#1f6fc8',['#f0c020','#1a4a9a','#1a4a9a'],-4.2,'#2a221c'),parrotC:bird('#3a9a34',['#e0c81c','#d8402c','#2a7a2c'],-3.6,'#d8a020'),gull:bird('#f4f4f0',['#dfe4e8','#c8d0d6','#3a3f46'],-2.2,'#f0a020'),
  crane:{body:k=>{k.add('ico1',{sx:.6,sy:.55,sz:1.6,c:'#fbfaf6'});k.tube([[0,.1,1.2],[0,.5,2.4],[0,.45,3.7]],[.3,.18,.16],5,{c:'#fbfaf6'});k.add('ico0',{y:.6,z:3.8,s:.24,c:'#d8402c'});k.add('cone6',{y:.45,z:3.9,sx:.09,sy:.9,sz:.09,rx:Math.PI/2,c:'#4a4450'});for(const s of[-1,1])k.tube([[s*.15,-.1,-1.2],[s*.2,-.1,-3.6]],.05,3,{c:'#4a4450'})},wing:k=>wing(k,[[0,0,.8],[2.4,.15,1],[4.6,0,.2],[4.2,0,-.5],[2,0,-.8],[0,0,-.8]],i=>i>2?'#2a2630':'#fbfaf6')},
  drone:{body:k=>{k.bbox(1.8,.6,2.6,.2,{c:'#1b1d25',m:[.3,.7]});k.add('box',{y:.1,z:1.3,sx:1.2,sy:.2,sz:.08,c:'#19d8ff',m:[.5,0,8]});k.add('box',{y:.1,z:-1.32,sx:1.4,sy:.18,sz:.08,c:'#ff2380',m:[.5,0,7]});for(const s of[-1,1])for(const z of[-1,1]){k.lathe([[.9,.4],[1,.5],[.9,.6]],14,{x:s*1.8,z:z*1.4,c:'#19d8ff',m:[.5,0,3]});k.add('box',{x:s*1.1,z:z*.9,y:.35,sx:1.3,sy:.12,sz:.2,ry:-s*z*.5,c:'#2b2e39'})}},wing:null},
  // Drache: Rückenlinie mit Zacken, gegliederte Schwingen
  dragon:{body:k=>{const c=(x,y,z,nx,ny)=>mix3(lin3('#5a1512'),lin3('#1b1214'),clamp(.5+.6*ny)),sp=[],ra=[];for(let i=0;i<=16;i++){const t=i/16;sp.push([Math.sin(t*5+.4)*.7*(1-t)*1.2,Math.sin(t*3.2)*1.1-(t<.2?(.2-t)*3:0)+(t>.75?(t-.75)*7:0),lerp(-13,8.5,t)]);ra.push(t<.45?lerp(.10,1.25,t/.45):t<.68?1.25:lerp(1.25,.55,(t-.68)/.32))}k.tube(sp,ra,8,{c,m:[.55,.1]});for(let i=2;i<16;i++){const p=sp[i],r=ra[i];k.tri([p[0],p[1]+r+.8,p[2]-.4],[p[0]-.12,p[1]+r*.7,p[2]+.4],[p[0]+.12,p[1]+r*.7,p[2]+.4],'#2a1a18')}
      const h=sp[16];k.add('ico1',{x:h[0],y:h[1]+.1,z:h[2]+.9,sx:.75,sy:.62,sz:1.15,c,m:[.5]});k.add('cone6',{x:h[0],y:h[1]-.05,z:h[2]+1.4,sx:.5,sy:1.5,sz:.42,rx:Math.PI/2,c,m:[.5]});for(const s of[-1,1]){k.tube([[h[0]+s*.4,h[1]+.5,h[2]+.5],[h[0]+s*.8,h[1]+1.2,h[2]-.6],[h[0]+s*.7,h[1]+1.6,h[2]-1.6]],[.18,.12,.03],5,{c:'#c9b08a'});k.add('ico0',{x:h[0]+s*.48,y:h[1]+.32,z:h[2]+1.4,s:.13,c:'#ffb03a',m:[.5,0,8]});k.tube([[s*.9,-.2,1],[s*1.4,-1.3,.2],[s*1.2,-2,-.9]],[.4,.26,.12],5,{c,m:[.6]})}k.tri([sp[0][0],sp[0][1]+.1,-13],[sp[0][0]-1.3,sp[0][1],-15],[sp[0][0],sp[0][1],-16.4],'#5a1512');k.tri([sp[0][0],sp[0][1]+.1,-13],[sp[0][0]+1.3,sp[0][1],-15],[sp[0][0],sp[0][1],-16.4],'#5a1512')},
    wing:k=>{const A=[0,.3,1.6],B=[7.6,1.1,3];k.tube([A,[4,1.1,2.8],B],[.42,.3,.22],6,{c:'#3a1c18'});wing(k,[A,B,[7.4,.5,-2.6],[4.2,.1,-3.6],[0,.1,-3.4]],i=>['#7a2a1e','#8a3624','#6a2018'][i-1],[.7]);k.tube([B,[7.4,.5,-2.6]],[.14,.05],4,{c:'#3a1c18'});k.tube([A,[4.2,.1,-3.6]],[.14,.05],4,{c:'#3a1c18'})},
    tip:k=>{const B=[0,0,0],C=[8.2,.2,-1.6];k.tube([B,[4.4,.7,-.1],C],[.22,.15,.05],5,{c:'#3a1c18'});wing(k,[B,[4.4,.7,-.1],C,[4.8,-.1,-4.4],[-.2,-.6,-5.6]],i=>['#8a3624','#7a2a1e','#6a2018'][i-1],[.7]);k.tube([B,[4.8,-.1,-4.4]],[.12,.04],4,{c:'#3a1c18'})},tipAt:[7.6,1.1,3]}};
const flyGeo={},fg=(n,p)=>flyGeo[n+p]||(flyGeo[n+p]=(()=>{const k=new Kit(3);FLY[n][p](k);return k.build()})());

/* ---- Was in welcher Welt unterwegs ist ---- */
const AIR={jungle:{k:0,n:110,sz:1.1,v:[4,2,3],sw:9,c:'#ffe2a0',a:.55,add:1,e:1.2},sahara:{k:0,n:170,sz:.9,v:[34,-1,14],sw:6,c:'#ffdcae',a:.38,add:1,e:.8},ice:{k:0,n:330,sz:1.7,v:[-9,-17,5],sw:7,c:'#f4f8ff',a:.85,add:0,e:1.1},
  dragon:{k:0,n:130,sz:1.15,v:[16,9,5],sw:9,c:'#ff7a26',a:.95,add:1,e:5},neon:{k:2,n:800,sz:.34,len:17,v:[-26,-330,14],sw:0,c:'#b8c8d8',a:.13,add:1,e:1},tokyo:{k:1,n:230,sz:2.1,v:[-20,-10,8],sw:9,c:'#ffb3c8',a:.95,add:0,e:1.05}};
const FL_={jungle:[['parrotA',2],['parrotB',2],['parrotC',2]],sahara:[['gull',5]],ice:[],dragon:[['dragon',3]],neon:[['drone',7]],tokyo:[['crane',4]]};
const FOLK={jungle:[3,['#b0502a','#d8b45a','#5a7a8a','#e8dcc2']],sahara:[4,['#e8dcc2','#9c3226','#2f6a7a','#c9a56b']],ice:[3,['#8f3230','#3a5a7a','#a98a62','#5a4a6a']],dragon:[4,['#5a4a3a','#7c1a20','#6b6358','#3a4a3a']],tokyo:[5,['#ffffff','#2f6fd0','#d8402c','#f0b040','#3a3040']]};
const LAMP={jungle:19.1,sahara:19.4,ice:17.7,dragon:17.2,neon:21.8,tokyo:19.4};

let airM,airG,fxM,fxN=0,folkM=null,folk=[],flyers=[],beams=[];
const quad=()=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);return g};
function initAir(){
  const n=1100,s=new Float32Array(n*4),r=rng(71);for(let i=0;i<n*4;i++)s[i]=r();airG=quad();airG.setAttribute('s',new T.InstancedBufferAttribute(s,4));
  airM=new T.Mesh(airG,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.uT,uC:{value:new T.Vector3()},uBox:{value:new T.Vector3(900,300,900)},uV:{value:new T.Vector3()},uSz:{value:1},uLen:{value:0},uSw:{value:4},uK:{value:0},uCol:{value:new T.Vector3(1,1,1)},uA:{value:1}},
    vertexShader:`attribute vec4 s;uniform vec3 uC,uBox,uV;uniform float uT,uSz,uLen,uSw,uK;varying vec2 v;varying float vA;varying vec4 vS;
      void main(){v=position.xy;vS=s;vec3 q=s.xyz*uBox+uV*uT*(.72+.56*s.w);q.x+=sin(uT*(.5+s.w)+s.x*40.)*uSw;q.z+=cos(uT*(.4+s.x)+s.z*40.)*uSw;q.y+=sin(uT*(.6+s.z)+s.y*40.)*uSw*.4;
        q=mod(q-uC+uBox*.5,uBox)-uBox*.5+uC;vec3 e=abs(q-uC)/(uBox*.5);vA=(1.-smoothstep(.72,1.,max(e.x,e.z)))*(1.-smoothstep(.8,1.,e.y));
        vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);float z=uSz*(.55+.9*s.w);
        if(uK>1.5){vec3 ax=normalize(uV),sd=normalize(cross(ax,cameraPosition-q));q+=sd*position.x*z*.5+ax*position.y*uLen*(.6+.8*s.w);}
        else if(uK>.5){float a=uT*(1.1+2.*s.w)+s.y*6.28,b=uT*(.8+1.6*s.x)+s.z*6.28;vec2 r=mat2(cos(a),-sin(a),sin(a),cos(a))*vec2(position.x,position.y*.62*cos(b));q+=rt*r.x*z+up*r.y*z;}
        else q+=rt*position.x*z+up*position.y*z;
        vA*=smoothstep(25.,110.,distance(cameraPosition,q));gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
    fragmentShader:`uniform vec3 uCol;uniform float uA,uK,uT;varying vec2 v;varying float vA;varying vec4 vS;void main(){float a;vec3 c=uCol;if(uK>1.5)a=(1.-abs(v.x))*(1.-v.y*v.y);else if(uK>.5){float d=length(v*vec2(1.,1.+.35*v.x));a=smoothstep(1.,.86,d);c*=.86+.24*v.x+.16*vS.x;}else{float d=length(v);a=exp(-d*d*3.4)*smoothstep(1.,.7,d);a*=.55+.45*sin(uT*(1.5+3.*vS.x)+vS.y*30.);}
      gl_FragColor=vec4(c,a*uA*vA);}`}));airM.frustumCulled=false;airM.renderOrder=6;lifeG.add(airM);
  // Rauch und Glut an festen Stellen
  fxM=new T.Mesh(quad(),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.uT,uW:U.uWind},vertexShader:`attribute vec4 o,q;uniform float uT,uW;varying vec2 v;varying float vA,vK,vS;void main(){v=position.xy;vK=q.x;vS=q.z;float t=fract(uT*mix(.10,.34,step(.5,q.x))+q.z),s=o.w;vec3 p=o.xyz;
        if(q.x<.5){p.y+=t*15.*s;p.x+=(t*t*8.+sin(t*6.+q.z*20.)*.7)*s*uW;p.z+=t*t*3.*s;}else{p.y+=t*13.*s;p.x+=sin(q.z*70.+t*5.)*2.4*s+t*5.*uW;p.z+=cos(q.z*50.+t*4.)*2.4*s;}
        float z=q.x<.5?(.55+t*3.1)*s:.22*(1.-t*.6)*max(1.,s*.7);vA=q.x<.5?smoothstep(0.,.12,t)*(1.-t)*(1.-t):(1.-t);vS=q.y;
        vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);p+=rt*position.x*z+up*position.y*z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec2 v;varying float vA,vK,vS;void main(){float d=length(v);if(d>1.)discard;if(vK<.5)gl_FragColor=vec4(mix(vec3(.55,.53,.52),vec3(.07,.06,.065),vS),vA*.42*(1.-d*d));else gl_FragColor=vec4(vec3(5.5,1.7,.35),vA*(1.-d));}`}));fxM.frustumCulled=false;fxM.renderOrder=5;fxM.visible=false;lifeG.add(fxM)}
function setAir(){const a=AIR[Wd.id],u=airM.material.uniforms;airM.visible=!!a;if(!a)return;u.uV.value.set(...a.v);u.uLen.value=a.len||0;u.uSw.value=a.sw;u.uK.value=a.k;u.uCol.value.copy(C3(a.c,a.e));u.uA.value=a.a;airM.material.blending=a.add?T.AdditiveBlending:T.NormalBlending;airG.instanceCount=Math.round(a.n*(tier==='low'?.4:tier==='mid'?.65:1));airM.userData=a}

/* ---- Wege, Figuren und Lichter nach jeder neuen Karte neu sammeln ---- */
const toW=(b,x,y)=>{const[u,v]=rot(x-50,y-50,b.t.r);return[b.X+u,b.Zz+v]};
lifeTiles=function(){
  if(!lifeG)return;const id=Wd.id,em=[];beams.forEach(b=>lifeG.remove(b));beams=[];folk=[];const F=FOLK[id];
  for(const k in built){const b=built[k];
    for(const f of b.fx){const[X,Zz]=toW(b,f.p[0],f.p[2]);em.push([X,f.p[1],Zz,f.s||1,f.k==='smoke'?0:1,f.dark?1:0])}
    if(F&&Z.len<=200){const r=rng(b.X*7+b.Zz*13+5),g=G[b.t.d];for(let i=0;i<F[0];i++){const x=18+r()*64,y=18+r()*64,l=b.lq(x,y);if(l<(Wd.urban?11:8))continue;const[X,Zz]=toW(b,x,y);folk.push({b,x,y,X,Zz,rr:2.5+r()*4,sp:(.5+r()*.5)*(r()<.5?-1:1),ph:r()*TAU,c:lin3(F[1][r()*F[1].length|0])})}}
    if(D[b.t.d].l){const[X,Zz]=toW(b,46,46),g=new T.Group();g.position.set(X,LAMP[id],Zz);for(const s of[0,Math.PI]){const m=new T.Mesh(beamGeo(),beamMat());m.rotation.y=s;m.renderOrder=7;g.add(m)}lifeG.add(g);beams.push(g)}}
  // Rauchquellen in einen Puffer
  const per=e=>e[4]?7:6,n=em.reduce((a,e)=>a+per(e),0);if(n){const o=new Float32Array(n*4),q=new Float32Array(n*4);let i=0;for(const e of em)for(let j=0;j<per(e);j++){o.set([e[0],e[1],e[2],e[3]],i*4);q.set([e[4],e[5],j/per(e)+h2(e[0],e[2])*.9,0],i*4);i++}fxM.geometry.dispose();const g=quad();g.setAttribute('o',new T.InstancedBufferAttribute(o,4));g.setAttribute('q',new T.InstancedBufferAttribute(q,4));g.instanceCount=n;fxM.geometry=g}fxM.visible=!!n&&tier!=='low';
  const inst=(m,name,n,col)=>{if(m){lifeG.remove(m);m.dispose()}if(!n)return null;const q=new T.InstancedMesh(geoOf(id,name,tier==='low'||tier==='mid'?1:0),matProp,n);q.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);q.frustumCulled=false;q.receiveShadow=true;q.castShadow=false;lifeG.add(q);return q};
  folkM=inst(folkM,'folk',folk.length);if(folkM)folk.forEach((f,i)=>folkM.instanceColor.array.set(f.c,i*3))};
let bmG,bmM;const beamGeo=()=>bmG||(bmG=(()=>{const g=new T.BufferGeometry(),p=[],a=[],n=10,len=120;for(let i=0;i<n;i++){const u=i/n*TAU,v=(i+1)/n*TAU,q=(w,z,r)=>[Math.sin(w)*r,Math.cos(w)*r*.8,z];p.push(...q(u,0,.5),...q(v,0,.5),...q(u,len,11),...q(v,0,.5),...q(v,len,11),...q(u,len,11));a.push(1,1,0,1,0,0)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('a',new T.Float32BufferAttribute(a,1));return g})());
const beamMat=()=>bmM||(bmM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Vector3(1,.8,.5)}},vertexShader:'attribute float a;varying float v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;varying float v;void main(){gl_FragColor=vec4(c,v*v*.055);}'}));

// Ein Flugtier aus Rumpf, Flügeln und Flügelspitzen
const flyer=n=>{const g=new T.Group(),w=[],t=[];g.add(new T.Mesh(fg(n,'body'),matProp));if(FLY[n].wing)for(const s of[1,-1]){const h=new T.Group();h.scale.x=s;h.add(new T.Mesh(fg(n,'wing'),matProp));g.add(h);w.push(h);if(FLY[n].tip){const u=new T.Group();u.position.set(...FLY[n].tipAt);u.add(new T.Mesh(fg(n,'tip'),matProp));h.add(u);t.push(u)}}return{g,w,t}};
const flyShadow=z=>{const s=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),shMat());s.renderOrder=3;s.scale.setScalar(z);return s};
/* ---- Flugrouten: weite Bögen über dem Spielfeld ---- */
function setFlyers(){for(const f of flyers){lifeG.remove(f.g);lifeG.remove(f.s)}flyers=[];if(tier==='low'&&COARSE)return;let i=0;for(const[n,c]of FL_[Wd.id]||[])for(let j=0;j<c;j++,i++){
    const m=flyer(n),g=m.g,f={n,g,i,w:m.w,t:m.t,ph:h2(i,7)*50,big:n==='dragon',dr:n==='drone'};
    g.scale.setScalar(f.big?1.55:n==='drone'?.8:n==='crane'?1.4:n==='gull'?1.45:1.75);lifeG.add(g);
    f.s=flyShadow(f.big?34:9);lifeG.add(f.s);flyers.push(f)}}
let shM;const shMat=()=>shM||(shM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{},vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){float d=length(v*vec2(1.,1.4));gl_FragColor=vec4(0.,0.,0.,.26*smoothstep(1.,.1,d));}'}));
const flyAt=(f,t)=>{const cx=(tabR[0]+tabR[1])/2,cz=(tabR[2]+tabR[3])/2,rx=Math.max(170,(tabR[1]-tabR[0])*.36),rz=Math.max(150,(tabR[3]-tabR[2])*.34),i=f.i,q=1-.13*(i%4),sp=(f.big?17:f.dr?34:f.n==='crane'?15:21)/Math.max(rx,rz),a=t*sp*(i%2?-1:1)+f.ph+i*1.7;return[cx+Math.cos(a)*rx*q+Math.sin(a*2.3+i)*36,(f.big?78:f.dr?52:46)+i%3*11+Math.sin(a*1.7+i*2)*9,cz+Math.sin(a*1.13+i)*rz*q+Math.cos(a*1.9)*30]};

/* ---- Jeder Frame ---- */
const _o=new T.Object3D(),_a=[0,0,0];
function alive(dt){const t=U.uT.value,id=Wd.id;figView();
  if(airM.visible){const u=airM.material.uniforms,a=airM.userData,b=clamp(V.d*1.35,420,1900),h=a.k===2?260:Math.min(330,b*.4);u.uBox.value.set(b,h,b);u.uC.value.set(V.x,h*.5-14,V.z);u.uSz.value=a.sz*V.d/620;u.uLen.value=(a.len||0)*clamp(V.d/620,.6,1.8)}
  if(folkM){folkM.visible=V.d<1000;if(folkM.visible){folk.forEach((f,i)=>{const a=t*f.sp*.35+f.ph,x=f.x+Math.cos(a)*f.rr,y=f.y+Math.sin(a)*f.rr,[u,v]=rot(x-50,y-50,f.b.t.r);_o.position.set(f.b.X+u,f.b.hq(x,y)+f.b.yo+Math.abs(Math.sin(t*5+i))*.12,f.b.Zz+v);_o.rotation.set(0,0,0);_o.scale.setScalar(Wd.urban?.72:.85);_o.updateMatrix();_o.matrix.toArray(folkM.instanceMatrix.array,i*16)});folkM.instanceMatrix.needsUpdate=true}}
  for(const f of flyers){const p=flyAt(f,t),q=flyAt(f,t+.25),r=flyAt(f,t+.8),ya=Math.atan2(q[0]-p[0],q[2]-p[2]);let turn=Math.atan2(r[0]-q[0],r[2]-q[2])-ya;turn=Math.atan2(Math.sin(turn),Math.cos(turn));f.g.position.set(...p);f.g.rotation.set(-(q[1]-p[1])*.02,ya,-turn*(f.dr?.5:1.1),'YXZ');f.s.position.set(p[0]-U.uSunD.value.x*p[1]*.7,7.4,p[2]-U.uSunD.value.z*p[1]*.7);f.s.visible=id!=='neon';
    if(f.w.length){const gl=.5+.5*Math.sin(t*.35+f.i*2),fr=f.big?2.1:f.n==='crane'?3.4:f.n==='gull'?4.2:8.5,am=(f.big?.5:.62)*(f.n==='gull'||f.big?.35+.65*gl:1),w=Math.sin(t*fr+f.i)*am+(f.big?.12:.1);f.w[0].rotation.z=w;f.w[1].rotation.z=-w;if(f.t.length){const w2=Math.sin(t*fr+f.i-1)*am*.9;f.t[0].rotation.z=w2;f.t[1].rotation.z=w2}}}
  beams.forEach((b,i)=>{b.rotation.y=t*.32+i});
  for(const id in figs){const f=figs[id];if(f.kd==='W'&&!f.busy){f.m.position.y=f.y+Math.sin(t*1.1+f.x)*.35;f.m.rotation.z=Math.sin(t*.9+f.z)*.035}}ruleTick(dt,t)}
var life=alive,lifeWorld=()=>{setAir();setFlyers();beamMat().uniforms.c.value.copy(C3({neon:'#7fe0ff',dragon:'#ff9a4a'}[Wd.id]||'#ffdca0',Wd.id==='neon'?1.6:1))},initLife=()=>{lifeG=new T.Group();scene.add(lifeG);initAir();lifeWorld();lifeTiles()};
var devLife=()=>alive(.016);
}
