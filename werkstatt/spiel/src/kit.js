/* =====================================================================
   MODELLBAU — Formen zusammensetzen, Farben und Materialwerte je Ecke
   Alle Grundformen stehen auf y=0 und sind 1 hoch (Kugeln: Mitte im Ursprung).
   ===================================================================== */
const BS={};
function soup(g){g=g.index?g.toNonIndexed():g;return{p:g.attributes.position.array,n:g.attributes.normal.array}}
function shape(name){
  if(BS[name])return BS[name];let g;const m=/^([a-z]+)(\d*)$/.exec(name),k=+m[2];
  switch(m[1]){
    case'box':g=new T.BoxGeometry(1,1,1).translate(0,.5,0);break;
    case'cyl':g=new T.CylinderGeometry(1,1,1,k||12).translate(0,.5,0);break;
    case'tub':g=new T.CylinderGeometry(1,1,1,k||8,1,true).translate(0,.5,0);break;
    case'cone':g=new T.ConeGeometry(1,1,k||8).translate(0,.5,0);break;
    case'frus':g=new T.CylinderGeometry(.62,1,1,k||8).translate(0,.5,0);break;
    case'ico':g=new T.IcosahedronGeometry(1,k||0);break;
    case'sph':g=new T.SphereGeometry(1,k||14,Math.round((k||14)*.7));break;
    case'dome':g=new T.SphereGeometry(1,k||16,6,0,TAU,0,Math.PI/2);break;
    case'torus':g=new T.TorusGeometry(1,.16,6,k||20).rotateX(Math.PI/2);break;
    case'gable':{const s=new T.Shape();s.moveTo(-.5,0);s.lineTo(.5,0);s.lineTo(0,1);s.lineTo(-.5,0);g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false}).translate(0,0,-.5);break}
    case'hip':g=new T.ConeGeometry(Math.SQRT1_2,1,4).rotateY(Math.PI/4).translate(0,.5,0);break;
    default:throw new Error('Form '+name)}
  return BS[name]=soup(g)}
const _e=new T.Euler(0,0,0,'YXZ'),_q=new T.Quaternion(),_m=new T.Matrix4(),_v=new T.Vector3(),_n=new T.Vector3(),_colC={};
const lin3=c=>_colC[c]||(_colC[c]=(q=>[q.r,q.g,q.b])(new T.Color(c)));
class Kit{
  constructor(seed=1){this.P=[];this.N=[];this.C=[];this.M=[];this.r=rng(seed)}
  // o: x,y,z,s|sx,sy,sz,rx,ry,rz, c Farbe | [unten,oben] | Funktion, m [Rauheit,Metall,Leuchten,Wind], d Verformung, flat, j Farbstreuung, ao Abdunklung unten
  add(name,o={}){
    const g=typeof name==='string'?shape(name):name,{x=0,y=0,z=0,s=1,rx=0,ry=0,rz=0,c='#888',m=[.9,0,0,0],d=null,flat=false,j=0,ao=0}=o,sx=o.sx??s,sy=o.sy??s,sz=o.sz??s;
    let p=g.p,n=g.n;const cnt=p.length/3;
    if(d){const q=new Float32Array(p.length);for(let i=0;i<cnt;i++){const v=d(p[i*3],p[i*3+1],p[i*3+2]);q[i*3]=v[0];q[i*3+1]=v[1];q[i*3+2]=v[2]}p=q;n=null}
    _e.set(rx,ry,rz);_q.setFromEuler(_e);const a=new Float32Array(cnt*3);let y0=1e9,y1=-1e9;
    for(let i=0;i<cnt;i++){_v.set(p[i*3]*sx,p[i*3+1]*sy,p[i*3+2]*sz).applyQuaternion(_q);a[i*3]=_v.x+x;a[i*3+1]=_v.y+y;a[i*3+2]=_v.z+z;y0=Math.min(y0,a[i*3+1]);y1=Math.max(y1,a[i*3+1])}
    let nn;if(n&&!flat){nn=new Float32Array(cnt*3);for(let i=0;i<cnt;i++){_n.set(n[i*3]/(sx||1e-6),n[i*3+1]/(sy||1e-6),n[i*3+2]/(sz||1e-6)).normalize().applyQuaternion(_q);nn[i*3]=_n.x;nn[i*3+1]=_n.y;nn[i*3+2]=_n.z}}
    else nn=faceN(a,!flat);
    this.push(a,nn,c,m,j,y0,y1,ao);return this}
  push(a,nn,c,m,j=0,y0=0,y1=1,ao=0){
    const cnt=a.length/3,fn=typeof c==='function',gr=Array.isArray(c)&&typeof c[0]==='string',c0=fn?null:gr?lin3(c[0]):Array.isArray(c)?c:lin3(c),c1=gr?lin3(c[1]):null;let jt=1;
    for(let i=0;i<cnt;i++){const X=a[i*3],Y=a[i*3+1],Z=a[i*3+2];this.P.push(X,Y,Z);this.N.push(nn[i*3],nn[i*3+1],nn[i*3+2]);
      if(j&&i%3===0)jt=1+(this.r()-.5)*2*j;
      let q;if(fn)q=c(X,Y,Z,nn[i*3],nn[i*3+1],nn[i*3+2]);else if(gr){const t=clamp((Y-y0)/(y1-y0||1));q=[lerp(c0[0],c1[0],t),lerp(c0[1],c1[1],t),lerp(c0[2],c1[2],t)]}else q=c0;
      const k=jt*(ao?lerp(1-ao,1,clamp((Y-y0)/((y1-y0)*.6||1))):1);this.C.push(q[0]*k,q[1]*k,q[2]*k);this.M.push(m[0],m[1]||0,m[2]||0,m[3]||0)}}
  tri(a,b,c,col,m=[.9,0,0,0]){const f=new Float32Array([...a,...b,...c]);this.push(f,faceN(f,false),col,m)}
  quad(a,b,c,d,col,m=[.9,0,0,0]){const f=new Float32Array([...a,...b,...c,...a,...c,...d]);this.push(f,faceN(f,false),col,m,0,Math.min(a[1],b[1],c[1],d[1]),Math.max(a[1],b[1],c[1],d[1]))}
  // Kasten mit gebrochenen Kanten: fängt Licht wie echtes Material
  bbox(w,h,d,b,o={}){const x=w/2,z=d/2,P=[],ring=(k,y)=>[[-x+k,y,-z],[x-k,y,-z],[x,y,-z+k],[x,y,z-k],[x-k,y,z],[-x+k,y,z],[-x,y,z-k],[-x,y,-z+k]],ins=(q,k,y)=>q.map(p=>[p[0]*(1-k/x),y,p[2]*(1-k/z)]);
    const A=ins(ring(b,0),b,0),B=ring(b,b),C=ring(b,h-b),E=ins(ring(b,0),b,h),band=(U,V)=>{for(let i=0;i<8;i++){const j=(i+1)%8;P.push(...U[i],...V[i],...U[j],...U[j],...V[i],...V[j])}};
    band(A,B);band(B,C);band(C,E);for(let i=1;i<7;i++)P.push(...E[0],...E[i+1],...E[i]);
    return this.add({p:new Float32Array(P),n:null},{...o,flat:true})}
  // Drehkörper aus Profil [[Radius,Höhe],…]
  lathe(prof,seg,o={}){const P=[];for(let i=0;i<seg;i++){const a=i/seg*TAU,b=(i+1)/seg*TAU,q=(p,w)=>[Math.sin(w)*p[0],p[1],Math.cos(w)*p[0]];
      for(let k=0;k<prof.length-1;k++){const u=prof[k],v=prof[k+1],A=q(u,a),B=q(u,b),C=q(v,a),E=q(v,b);if(u[0]>1e-4)P.push(...A,...B,...C);if(v[0]>1e-4)P.push(...B,...E,...C)}}
    return this.add({p:new Float32Array(P),n:null},o)}
  // Schlauch entlang eines Pfades
  tube(pts,rad,seg,o={}){const R=pts.map((_,i)=>typeof rad==='number'?rad:rad[i]??rad[rad.length-1]),ring=pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];_v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
      const u=new T.Vector3().crossVectors(_v,Math.abs(_v.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize(),w=new T.Vector3().crossVectors(_v,u);
      return Array.from({length:seg},(_,k)=>{const t=k/seg*TAU,c=Math.cos(t)*R[i],s=Math.sin(t)*R[i];return[p[0]+u.x*c+w.x*s,p[1]+u.y*c+w.y*s,p[2]+u.z*c+w.z*s]})}),P=[];
    for(let i=0;i<ring.length-1;i++)for(let k=0;k<seg;k++){const l=(k+1)%seg;P.push(...ring[i][k],...ring[i][l],...ring[i+1][k],...ring[i][l],...ring[i+1][l],...ring[i+1][k])}
    if(o.cap){const E=ring[ring.length-1];for(let k=1;k<seg-1;k++)P.push(...E[0],...E[k],...E[k+1])}
    return this.add({p:new Float32Array(P),n:null},o)}
  // Ballen: verrauschte Kugel für Laub, Fels, Wolken
  blob(o){const k=o.k??.28,f=o.f??1.7,sd=(o.seed??this.r()*99);return this.add(o.lo?'ico0':o.hi?'ico2':'ico1',{...o,d:(x,y,z)=>{const q=1+(fbm(x*f+sd,y*f+z*f*1.3+sd*.7,3)-.5)*2*k;return[x*q,(o.cut&&y<o.cut?o.cut:y)*q,z*q]}})}
  // Blattsplitter rund um eine Krone, brechen die Silhouette auf
  flakes(x,y,z,rx,ry,rz,n,size,cols,m){for(let i=0;i<n;i++){const a=this.r()*TAU,h=this.r()*1.7-.7,q=Math.sqrt(Math.max(0,1-h*h)),nx=Math.cos(a)*q,ny=h,nz=Math.sin(a)*q,s=size*(.7+this.r()*.7),X=x+nx*rx,Y=y+ny*ry,Z=z+nz*rz,b=this.r()*TAU,ux=Math.cos(b)*s,uy=(this.r()-.3)*s,uz=Math.sin(b)*s,vx=-uz*.5,vy=s*.55*(this.r()-.5),vz=ux*.5;
      const f=[X-ux,Y-uy,Z-uz,X+vx,Y+vy,Z+vz,X+ux,Y+uy,Z+uz],L=Math.hypot(nx,ny+.35,nz),N=[nx/L,(ny+.35)/L,nz/L];this.push(new Float32Array(f),[...N,...N,...N],cols[this.r()*cols.length|0],m)}return this}
  build(){const P=this.P,N=this.N,C=this.C,M=this.M,map=new Map(),ix=[],p=[],n=[],c=[],m=[];
    for(let i=0;i<P.length/3;i++){const a=i*3,b=i*4,k=Math.round(P[a]*200)+','+Math.round(P[a+1]*200)+','+Math.round(P[a+2]*200)+','+Math.round(N[a]*20)+','+Math.round(N[a+1]*20)+','+Math.round(N[a+2]*20)+','+Math.round(C[a]*400)+','+Math.round(C[a+1]*400)+','+M[b+2];
      if(!N[a]&&!N[a+1]&&!N[a+2])N[a+1]=1;let q=map.get(k);if(q===undefined){q=p.length/3;map.set(k,q);p.push(P[a],P[a+1],P[a+2]);n.push(N[a],N[a+1],N[a+2]);c.push(C[a],C[a+1],C[a+2]);m.push(M[b],M[b+1],M[b+2],M[b+3])}ix.push(q)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('aM',new T.Float32BufferAttribute(m,4));g.setIndex(ix);g.computeBoundingSphere();return g}}
function faceN(a,smooth){const c=a.length/9,n=new Float32Array(a.length);
  for(let i=0;i<c;i++){const o=i*9,ux=a[o+3]-a[o],uy=a[o+4]-a[o+1],uz=a[o+5]-a[o+2],vx=a[o+6]-a[o],vy=a[o+7]-a[o+1],vz=a[o+8]-a[o+2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;if(!smooth){const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l}for(let k=0;k<3;k++){n[o+k*3]=x;n[o+k*3+1]=y;n[o+k*3+2]=z}}
  if(smooth){const S=new Map(),key=i=>Math.round(a[i*3]*500)+','+Math.round(a[i*3+1]*500)+','+Math.round(a[i*3+2]*500);for(let i=0;i<a.length/3;i++){const k=key(i),v=S.get(k)||[0,0,0];v[0]+=n[i*3];v[1]+=n[i*3+1];v[2]+=n[i*3+2];S.set(k,v)}
    for(let i=0;i<a.length/3;i++){const v=S.get(key(i)),l=Math.hypot(...v)||1;n[i*3]=v[0]/l;n[i*3+1]=v[1]/l;n[i*3+2]=v[2]/l}}
  return n}

/* ---- Modellregal je Welt, gebaut wird erst beim ersten Gebrauch ---- */
const SHELF={}; // Welt → Name → Bauplan
function model(w,name,f,o={}){(SHELF[w]=SHELF[w]||{})[name]={f,cast:o.cast!==false,small:!!o.small,l3:!!o.l3,geo:[]}}
// Stufen: 0 nah, 1 einfacher gebaut, 2 bis 4 aus der Ferne von selbst vergröbert (FEIN = Rasterweite und erlaubte Abweichung)
const FEIN=[0,0,[.6,1],[1,1.8],[2.2,3.2]];
function geoOf(w,name,l){const m=(SHELF[w]&&SHELF[w][name])||SHELF.all[name];if(!m)throw new Error('Modell fehlt: '+w+'/'+name);
  if(l>1&&name.startsWith('br_'))l=1; // Brücken sind helle, klare Formen, da fiele jede Änderung auf
  if(l>1)return m.geo[l]||(m.geo[l]=mitSchatten(grob(fernBau(m,name),...FEIN[l]),l<4?grob(fernBau(m,name),...FEIN[l+1]):null));
  return geoVon(m,name,l)}
const geoVon=(m,name,l)=>{if(!m.geo[l]){const k=new Kit(name.length*31+name.charCodeAt(0));const r=m.f(k,l);m.geo[l]=r&&r.isBufferGeometry?r:k.build()}return m.geo[l]};
// Bäume haben für weit weg eine eigene, schlichtere Bauweise (l3). Sie wird so vergrößert, dass der Baum gleich viel Platz einnimmt
const fernBau=(m,name)=>{const a=geoVon(m,name,1);if(!m.l3)return a;if(!m.fern){const k=new Kit(name.length*31+name.charCodeAt(0));m.f(k,2);const b=k.build(),f=clamp(Math.sqrt(eindruck(a)[0]/eindruck(b)[0]),1,1.4);b.scale(f,f,f);m.fern=b}return m.fern};
const gleich=(p,q,k=1)=>{const a=eindruck(p),b=eindruck(q);return b[0]>a[0]*(1-.07*k)&&b[0]<a[0]*(1+.12*k)&&Math.hypot(a[1]-b[1],a[2]-b[2],a[3]-b[3])<.035*k&&Math.abs(a[4]-b[4])<.05*k};
/* Ferne Modelle: Punkte, die enger beieinander liegen als ein Bildpunkt, fallen zusammen, und Flächen dazwischen verschwinden.
   Dünne lange Teile (Masten, Seile) und alles Leuchtende bleiben, sonst sähe man den Wechsel. */
function grob(g,c,k_=1,licht=false){const A=g.attributes,P=A.position.array,N=A.normal.array,C=A.color.array,M=A.aM.array,I=g.index.array,n=P.length/3,id=new Int32Array(n),raum=new Map(),sum=[];
  for(let i=0;i<n;i++){const k=Math.round(P[i*3]/c)+','+Math.round(P[i*3+1]/c)+','+Math.round(P[i*3+2]/c);let q=raum.get(k);if(q===undefined){raum.set(k,q=sum.length);sum.push([0,0,0,0])}id[i]=q;const s=sum[q];s[0]+=P[i*3];s[1]+=P[i*3+1];s[2]+=P[i*3+2];s[3]++}
  const p=[],nn=[],co=[],mm=[],ix=[],neu=new Map(),da=new Map(),weit=(a,b)=>Math.hypot(P[a*3]-P[b*3],P[a*3+1]-P[b*3+1],P[a*3+2]-P[b*3+2]);
  const ton=v=>Math.round(Math.sqrt(v)*20); // Farbstufen, wie das Auge sie sieht
  const punkt=(i,fest)=>{const q=id[i],k=fest?'f'+i:q+'|'+Math.round(N[i*3]*2)+','+Math.round(N[i*3+1]*2)+','+Math.round(N[i*3+2]*2)+'|'+ton(C[i*3])+','+ton(C[i*3+1])+','+ton(C[i*3+2])+'|'+M[i*4+3];let j=neu.get(k);if(j===undefined){neu.set(k,j=p.length/3);const s=sum[q];fest?p.push(P[i*3],P[i*3+1],P[i*3+2]):p.push(s[0]/s[3],s[1]/s[3],s[2]/s[3]);nn.push(N[i*3],N[i*3+1],N[i*3+2]);co.push(C[i*3],C[i*3+1],C[i*3+2]);mm.push(M[i*4],M[i*4+1],M[i*4+2],M[i*4+3])}return j};
  for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],d=I[t+2],L=Math.max(weit(a,b),weit(b,d),weit(a,d)),ab=id[a]===id[b]||id[b]===id[d]||id[a]===id[d];
    if(M[a*4+2]!==0){if(licht||L>c)ix.push(punkt(a,1),punkt(b,1),punkt(d,1));continue}
    if(ab){if(L>2.2*c)ix.push(punkt(a,1),punkt(b,1),punkt(d,1));continue}
    // Liegen mehrere Flächen dann an derselben Stelle, bleibt die oberste: Man schaut von oben, und dort liegt die Farbe
    const k=[id[a],id[b],id[d]].sort((x,y)=>x-y).join(),y=P[a*3+1]+P[b*3+1]+P[d*3+1]+N[a*3+1]*.01,v=da.get(k);if(v&&v[0]>=y)continue;da.set(k,[y,a,b,d])}
  for(const[,a,b,d]of da.values())ix.push(punkt(a),punkt(b),punkt(d));
  if(ix.length>I.length*.85)return g; // bringt es wenig, bleibt das Modell, wie es ist
  // Wirkt es danach kleiner oder andersfarbig, war das Raster zu grob
  const q=geoAus(p,nn,co,mm,ix);if(!licht&&eindruck(q)[5]<eindruck(g)[5]*.95)return grob(g,c,k_,true); // kleine Lampen gingen verloren: dann alles Leuchtende behalten
  return gleich(g,q,k_)?q:c>.35?grob(g,c*.66,k_):g}
// Fläche, mittlere Farbe, Neigung (sie entscheidet über Licht und Schnee) und Leuchten, wie man sie schräg von oben sieht
function eindruck(g){const P=g.attributes.position.array,M=g.attributes.aM.array,C=g.attributes.color.array,N=g.attributes.normal.array,I=g.index.array,o=[0,0,0,0,0,0];for(let t=0;t<I.length;t+=3){const a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],f=Math.abs((uz*vx-ux*vz)*.82+(ux*vy-uy*vx)*.57);o[0]+=f;o[5]+=f*Math.abs(M[I[t]*4+2]);o[4]+=f*Math.abs(N[a+1]+N[b+1]+N[c+1])/3;for(let k=0;k<3;k++)o[k+1]+=f*Math.sqrt((C[a+k]+C[b+k]+C[c+k])/3)}for(let k=1;k<5;k++)o[k]/=o[0]||1;return o}
const geoAus=(p,n,c,m,ix)=>{const g=new T.BufferGeometry(),f=(a,k)=>new T.Float32BufferAttribute(a,k);g.setAttribute('position',f(p,3));g.setAttribute('normal',f(n,3));g.setAttribute('color',f(c,3));g.setAttribute('aM',f(m,4));g.setIndex(ix);if(p.length)g.computeBoundingSphere();return g};
// Zweite, gröbere Fassung in denselben Puffern: Die Schatten sind weich und kommen mit ihr aus. Beim Zeichnen wird nur der Ausschnitt umgeschaltet
function mitSchatten(g,s){const n=g.index.count;if(s){const a=(k)=>[...g.attributes[k].array,...s.attributes[k].array],o=g.attributes.position.count;const q=geoAus(a('position'),a('normal'),a('color'),a('aM'),[...g.index.array,...Array.from(s.index.array,i=>i+o)]);q.boundingSphere=g.boundingSphere;q.userData={n,s:s.index.count};q.setDrawRange(0,n);return q}g.userData={n,s:0};return g}
const schattenFein=m=>{const u=m.geometry.userData;if(!u.s)return;m.onBeforeShadow=()=>m.geometry.setDrawRange(u.n,u.s);m.onAfterShadow=()=>m.geometry.setDrawRange(0,u.n)};
const specOf=(w,name)=>(SHELF[w]&&SHELF[w][name])||SHELF.all[name];
