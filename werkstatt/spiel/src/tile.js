/* =====================================================================
   EINE KARTE IN 3D — Gelände, Wasser, Bewuchs, Brücken
   ===================================================================== */
const NG=36,FN=2*Math.PI;let DENS=1;
const COR=[[0,0],[100,0],[100,100],[0,100]],EC=[[0,1],[1,2],[2,3],[3,0]]; // Ecken NW NO SO SW; Ecken je Kante
const gitter=f=>{const C={};return d=>C[d]||(C[d]=(()=>{const a=new Float32Array((NG+1)*(NG+1));for(let i=0;i<=NG;i++)for(let j=0;j<=NG;j++)a[i*(NG+1)+j]=f(G[d],i*100/NG,j*100/NG);return a})())},landGrid=gitter((g,x,y)=>g.land(x,y)),kanalGrid=gitter((g,x,y)=>g.kanal(x,y));
// Was liegt ringsum? Offene Ränder und die vier Ecken, im Rahmen der ungedrehten Karte.
// Eine Ecke gehört vier Karten gemeinsam, also muss für alle vier dasselbe herauskommen:
//   0 = tiefes Wasser, 2 = Land läuft durch, 1 = hier kommt Land in die Nähe, der Eckpunkt selbst liegt aber unter Wasser.
// Durchlaufen darf das Land nur, wenn es ringsum eine einzige Insel ist. Sonst sähen zwei getrennte Inseln wie eine aus
const ecke=C=>{let land=0,nass=0,zwei=0;for(const[t,a,b]of C){const p=edge(t,a),q=edge(t,b);for(const v of[p,q])v==='I'?land++:nass++;if(p==='I'&&q==='I'&&!segs(t).some(g=>g.k==='I'&&g.e.includes(a)&&g.e.includes(b)))zwei++}
  return!land?0:!nass&&(!zwei||zwei===1&&C.length===4)?2:1};
function surround(Z,k,t){const[x,y]=xy(k),cor=[0,0,0,0],open=[0,1,2,3].map(e=>Z.tiles[nb(k,(e+t.r)%4)]?0:1);
  for(const sx of[-1,1])for(const sy of[-1,1]){const C=[[t,sx>0?1:3,sy>0?2:0]];for(const[a,b]of[[sx,0],[0,sy],[sx,sy]]){const o=Z.tiles[(x+a)+','+(y+b)];if(o)C.push([o,(a?-sx:sx)>0?1:3,(b?-sy:sy)>0?2:0])}
    const[u,v]=unrot(sx,sy,t.r);cor[u<0?(v<0?0:3):(v<0?1:2)]=ecke(C)}
  return{cor,open,pos:[x*100,y*100]}}
const alone=(t,pos=[0,0])=>({open:[1,1,1,1],cor:[[3,0],[0,1],[1,2],[2,3]].map(q=>ecke([[{...t,r:0},...q]])),pos});
const TIEF=5; // so tief unter der Uferlinie liegt eine Ecke, an der Wasser durchläuft
const baseH=l=>{const u=1-Math.min(1,Math.abs(l)/(l<0?11:20));return l<0?1-9*(1-u*u):1+6*(1-u*u)};

function makeTile(w,t,cx,opt={}){
  const g=G[t.d],d=D[t.d],n=NG,st=100/n,LG=landGrid(t.d),KG=d.i.length>1?kanalGrid(t.d):null,V=n+1,pos=cx.pos,L=new Float32Array(V*V),Y=new Float32Array(V*V),B0=new Float32Array(V*V),SN=[];
  const world=(x,y)=>{const[u,v]=rot(x-50,y-50,t.r);return[u+pos[0],v+pos[1]]},H0=w.height||baseH,rel=w.relief,id=(i,j)=>i*V+j;
  const flat=(x,y)=>{let k=1;for(const a of g.at)k=Math.min(k,sm((Math.hypot(x-a[0],y-a[1])-5)/9));return k};
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const x=i*st,y=j*st,q=id(i,j);let l=LG[q];const[X,Z]=world(x,y),R4=COR.map(c=>Math.hypot(x-c[0],y-c[1]));
    R4.forEach((a,c)=>{if(cx.cor[c]===1)l=Math.max(l,-TIEF-.6*a);if(cx.cor[c]===2)l=Math.max(l,34-a)});
    // Am Rand gilt für beide Nachbarkarten dasselbe Profil. In der Ecke treffen sich zwei Ränder: Dort zählt der nähere, und genau auf dem Rand nur er.
    // Sonst sähe die Karte nebenan, die dort andere Ränder hat, eine andere Höhe, und es klaffte ein Spalt
    let gs=0,cs=0,frei=1;[y,100-x,100-y,x].forEach((ds,e)=>{const k=1-sm(ds/15);if(k<=0)return;const c=d.e[e]==='I'?Math.min(60,...EC[e].map(z=>cx.cor[z]===2?60:.8*R4[z]-TIEF)):Math.max(-60,...EC[e].map(z=>cx.cor[z]?-TIEF-.6*R4[z]:-60)),g=1/(ds*ds+1e-9);gs+=g;cs+=c*g;frei*=1-k});
    if(gs)l=lerp(cs/gs,l,frei);
    if(w.rough)l+=(fbm(X*.055+31,Z*.055+7,3)-.5)*w.rough*sm((14-Math.abs(l))/10)*(d.l?1-frei:1)*sm(Math.min(...R4)/16);
    // Zwei Inseln auf einer Karte: Das Wasser dazwischen bleibt offen. Nur wo das Land ringsum zusammenhängt, endet es vor der Ecke
    if(KG){if(i&&j&&i<n&&j<n)l=Math.min(l,KG[q]);R4.forEach((a,c)=>{if(cx.cor[c]===2)l=Math.max(l,34-a)})}
    L[q]=l;B0[q]=H0(l,X,Z);const f=sm((l-6)/15)*(d.l?.25:1);Y[q]=B0[q]+(f&&rel?f*flat(x,y)*rel(X,Z):0)}
  const OX=new Float32Array(V*V),OY=new Float32Array(V*V);
  if(w.snap!=null)for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const q=id(i,j),e=w.snap-L[q];if(Math.abs(e)>4||Math.abs(e)<1e-4)continue;
    const gx=i&&i<n?(L[id(i+1,j)]-L[id(i-1,j)])/(2*st):0,gy=j&&j<n?(L[id(i,j+1)]-L[id(i,j-1)])/(2*st):0,m=gx*gx+gy*gy;if(m<.06||Math.abs(e)/Math.sqrt(m)>2.1)continue;OX[q]=gx*e/m;OY[q]=gy*e/m;SN.push(q)}
  for(const q of SN){L[q]=w.snap;Y[q]=B0[q]=H0(w.snap,0,0)}
  const hq=(x,y)=>{const a=clamp(x/st,0,n-1e-5),b=clamp(y/st,0,n-1e-5),i=a|0,j=b|0,u=a-i,v=b-j;return(Y[id(i,j)]*(1-u)+Y[id(i+1,j)]*u)*(1-v)+(Y[id(i,j+1)]*(1-u)+Y[id(i+1,j+1)]*u)*v};
  const lq=(x,y)=>{const a=clamp(x/st,0,n-1e-5),b=clamp(y/st,0,n-1e-5),i=a|0,j=b|0,u=a-i,v=b-j;return(L[id(i,j)]*(1-u)+L[id(i+1,j)]*u)*(1-v)+(L[id(i,j+1)]*(1-u)+L[id(i+1,j+1)]*u)*v};

  /* --- Ausstattung: jede Welt stellt ihre Karte selbst zusammen --- */
  const late=t.t===2,bau=t.t>2?t.t:0;if(late||bau)t={...t,t:0};
  const seed=(t.d*131+t.t*17+(h2(pos[0]/100+3,pos[1]/100+11)*9973|0))|0,r=rng(seed+5),inst={},occ=[],lights=[],roads=[],used=[],walks=[],fx=[];
  for(const a of g.at)used.push([a[0],a[1],8.5]);
  const P={t,d,g,w,r,cx,world,hq,l:lq,land:g.land,used,lights,roads,walks,fx,area:d.i.reduce((a,b)=>a+b.length,0),
    free:(x,y,k)=>{for(const u of used)if(Math.hypot(u[0]-x,u[1]-y)<u[2]+k)return false;return g.brD(x,y)>BRW+1+k},
    take:(x,y,k)=>used.push([x,y,k]),
    put(name,x,y,o={}){const sp=specOf(w.id,name),q=inst[name]||(inst[name]={n:0,m:[],c:[],small:sp.small});const s=o.s??1,[u,v]=rot(x-50,y-50,t.r);
      _e.set(o.rx||0,(o.ry||0)-t.r*Math.PI/2,o.rz||0);_q.setFromEuler(_e);_v.set(u,(o.abs!=null?o.abs:hq(x,y))+(o.y||0),v);_n.set(o.sx??s,o.sy??s,o.sz??s);_m.compose(_v,_q,_n);
      q.m.push(..._m.elements);const c=o.tint?lin3(o.tint):[1,1,1],k=o.k??1;q.c.push(c[0]*k,c[1]*k,c[2]*k);q.n++;if(o.occ)occ.push([x,y,o.occ,o.os??.55])},
    occ:(x,y,k,s=.5)=>occ.push([x,y,k,s]),
    light:(x,y,c,rad,k=1)=>lights.push([x,y,lin3(c),rad,k]),
    // Freien Platz im Land suchen: min = Abstand zur Küste, k = Platzbedarf
    find(k,min,tr=60,near=null){for(let i=0;i<tr;i++){const x=near?near[0]+(r()-.5)*near[2]*2:k*.7+r()*(100-k*1.4),y=near?near[1]+(r()-.5)*near[2]*2:k*.7+r()*(100-k*1.4);if(x<2||y<2||x>98||y>98)continue;if(g.land(x,y)>min&&P.free(x,y,k)){used.push([x,y,k]);return[x,y]}}return null},
    // Gleichmäßig streuen, z. B. Wälder: dichte(x,y,X,Z) entscheidet mit
    scatter(step,min,k,dens,fn){const m=Math.max(1,Math.round(100/step)),s=100/m;for(let i=0;i<m;i++)for(let j=0;j<m;j++){const x=(i+.15+r()*.7)*s,y=(j+.15+r()*.7)*s,q=r(),a=r();if(lq(x,y)<min)continue;const[X,Z]=world(x,y),dd=dens(x,y,X,Z);if(q>dd*DENS)continue;if(!P.free(x,y,k))continue;fn(x,y,a,X,Z,dd)}},
    road(pts,wd=1.6){roads.push([pts,wd]);for(let i=0;i<pts.length;i++)used.push([pts[i][0],pts[i][1],wd+.6])}};
  bridges(P);if(bau===3)palast(P);if(bau===4)gasthaus(P);w.dress(P);if(late){const c=P.find(3.2,6,200)||P.find(2.2,3,200);if(c){P.put('chest',c[0],c[1],{ry:r()*6.3,s:1.35});P.occ(c[0],c[1],3,.5);P.light(c[0],c[1],'#ffc46a',11,.8)}}offen(P);boats(P);

  /* --- Bodennetz mit eingebackenem Schatten und Lampenlicht --- */
  const ao=new Float32Array(V*V).fill(1),pth=new Float32Array(V*V),frs=new Float32Array(V*V),glow=new Float32Array(V*V*3),edgeF=(x,y)=>sm(Math.min(x,y,100-x,100-y)/7);
  for(const[ox,oy,k,s]of occ){const R=k*2.1,a=Math.max(0,Math.floor((ox-R)/st)),b=Math.min(n,Math.ceil((ox+R)/st)),c=Math.max(0,Math.floor((oy-R)/st)),e=Math.min(n,Math.ceil((oy+R)/st));for(let i=a;i<=b;i++)for(let j=c;j<=e;j++){const q=Math.hypot(i*st-ox,j*st-oy)/k;ao[id(i,j)]*=1-s*Math.exp(-q*q*.9)*edgeF(i*st,j*st)}}
  for(const[ps,wd]of roads)for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const q=G[0].pathD(ps,i*st,j*st);if(q<wd+2.4)pth[id(i,j)]=Math.max(pth[id(i,j)],1-sm((q-wd*.4)/(wd*.8+1.4)))}
  for(const[lx,ly,c,rad,k]of lights){const a=Math.max(0,Math.floor((lx-rad)/st)),b=Math.min(n,Math.ceil((lx+rad)/st)),e=Math.max(0,Math.floor((ly-rad)/st)),f=Math.min(n,Math.ceil((ly+rad)/st));for(let i=a;i<=b;i++)for(let j=e;j<=f;j++){const q=Math.hypot(i*st-lx,j*st-ly)/rad;if(q>=1)continue;const v=(1-q)*(1-q)*k*edgeF(i*st,j*st),z=id(i,j)*3;glow[z]+=c[0]*v;glow[z+1]+=c[1]*v;glow[z+2]+=c[2]*v}}
  const tp=[],tn=[],tl=[],tx=[],tg=[],ix=[],ifar=[];
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const x=i*st,y=j*st,q=id(i,j),f=sm((L[q]-6)/15)*(d.l?.25:1)*flat(x,y);
    let nx=i&&i<n?(B0[id(i-1,j)]-B0[id(i+1,j)])/(2*st):0,nz=j&&j<n?(B0[id(i,j-1)]-B0[id(i,j+1)])/(2*st):0;
    if(f>0&&rel){const e=1.4,h=(a,b)=>rel(...world(a,b));nx+=f*(h(x-e,y)-h(x+e,y))/(2*e);nz+=f*(h(x,y-e)-h(x,y+e))/(2*e)}
    const le=Math.hypot(nx,1,nz);tp.push(x-50+OX[q],Y[q],y-50+OY[q]);tn.push(nx/le,1/le,nz/le);tl.push(L[q]);tx.push(ao[q],pth[q],frs[q],0);tg.push(glow[q*3],glow[q*3+1],glow[q*3+2])}
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=id(i,j),b=id(i+1,j),c=id(i,j+1),e=id(i+1,j+1);if((i+j)%2)ix.push(a,c,b,b,c,e);else ix.push(a,c,e,a,e,b)}
  // Aus der Ferne reicht ein dreimal gröberes Netz. Fein bleibt es, wo man es sähe: an der Küste, auf Wegen, an Graten und in kleinen Schattenflecken
  for(let i=0;i<n;i+=3)for(let j=0;j<n;j+=3){let lo=1e9,hi=-1e9,ab=0;const E4=[id(i,j),id(i+3,j),id(i,j+3),id(i+3,j+3)];
    for(let a=0;a<4;a++)for(let b=0;b<4;b++){const q=id(i+a,j+b),l=L[q],u=a/3,v=b/3,k=[(1-u)*(1-v),u*(1-v),(1-u)*v,u*v],m=f=>E4.reduce((s,e,z)=>s+f(e)*k[z],0);lo=Math.min(lo,l);hi=Math.max(hi,l);
      // Abweichung zwischen echtem Wert und dem, was das grobe Netz dazwischen annimmt: Weg, Schatten, Neigung
      ab=Math.max(ab,pth[q]*8,Math.abs(m(e=>ao[e])-ao[q])*2.4,l>-3?(Math.abs(m(e=>tn[e*3])-tn[q*3])+Math.abs(m(e=>tn[e*3+2])-tn[q*3+2]))*2.6:0)}
    if(ab>.9||lo<(w.snap??1)+.8&&hi>-4)for(let x=i;x<i+3;x++)for(let y=j;y<j+3;y++){const a=id(x,y),b=id(x+1,y),c=id(x,y+1),e=id(x+1,y+1);if((x+y)%2)ifar.push(a,c,b,b,c,e);else ifar.push(a,c,e,a,e,b)}
    else ifar.push(E4[0],E4[2],E4[1],E4[1],E4[2],E4[3])}
  // Schnittfläche an jeder Seite, an der nichts anliegt: von der Oberfläche bis unter die Tischplatte.
  // aL=99 sagt dem Shader: Erdschichten zeigen. aX.w ist die Tiefe unter der Oberfläche
  const wall=(P0,nx,nz)=>{const b=tp.length/3,m=P0.length;for(let lv=0;lv<3;lv++)for(const q of P0){const y=Y[q],h=lv===0?y:lv===1?Math.min(y,-7.6):-12.6;tp.push(tp[q*3],h,tp[q*3+2]);tn.push(nx,0,nz);tl.push(99);tx.push(1,0,0,y-h);tg.push(0,0,0)}
    for(let lv=0;lv<2;lv++){const a=b+lv*m;for(let i=0;i<m-1;i++)ix.push(a+i,a+m+i,a+i+1,a+i+1,a+m+i,a+m+i+1);for(let i=0;i<m-1;i+=3)ifar.push(a+i,a+m+i,a+i+3,a+i+3,a+m+i,a+m+i+3)}};
  const row=f=>Array.from({length:V},(_,i)=>f(i));
  if(cx.open[0])wall(row(i=>id(n-i,0)),0,-1);if(cx.open[2])wall(row(i=>id(i,n)),0,1);if(cx.open[3])wall(row(i=>id(0,i)),-1,0);if(cx.open[1])wall(row(i=>id(n,n-i)),1,0);
  const f32=(a,k)=>new T.Float32BufferAttribute(a,k),geo=new T.BufferGeometry();geo.setAttribute('position',f32(tp,3));geo.setAttribute('normal',f32(tn,3));geo.setAttribute('aL',f32(tl,1));geo.setAttribute('aX',f32(tx,4));geo.setAttribute('aG',f32(tg,3));geo.setIndex(ix);
  const near=geo.index,far=new T.Uint16BufferAttribute(ifar,1),ground=new T.Mesh(geo,w.mat);ground.castShadow=ground.receiveShadow=true;ground.rotation.y=-t.r*Math.PI/2;
  const grp=new T.Group();grp.add(ground);
  /* --- Wasser --- */
  let any=false;for(let q=0;q<V*V;q++)if(L[q]<1.5){any=true;break}
  if(any){const wp=[],wn=[],wl=[],wg=[],wi=[],M=n/2,wid=(i,j)=>i*(M+1)+j;for(let i=0;i<=M;i++)for(let j=0;j<=M;j++){const q=id(i*2,j*2);wp.push(i*100/M-50,0,j*100/M-50);wn.push(0,1,0);wl.push(L[q]);wg.push(glow[q*3],glow[q*3+1],glow[q*3+2])}
    for(let i=0;i<M;i++)for(let j=0;j<M;j++){const a=wid(i,j),b=wid(i+1,j),c=wid(i,j+1),e=wid(i+1,j+1);if(Math.min(wl[a],wl[b],wl[c],wl[e])<2.5)wi.push(a,c,b,b,c,e)}
    // Schnittfläche durch das Wasser: vom Wasserspiegel bis auf den Grund, damit niemand in die Karte hineinschaut
    const side=(a,b,c,e)=>{const o=wp.length/3,sn=a===c?[Math.sign(a),0,0]:[0,0,Math.sign(b)];for(let i=0;i<=n;i++){const X=a+(c-a)*i/n,Zz=b+(e-b)*i/n;wp.push(X,0,Zz,X,Math.min(0,Y[id(Math.round((X+50)/st),Math.round((Zz+50)/st))]),Zz);wn.push(...sn,...sn);wl.push(i%2?-15:-14,-99);wg.push(0,0,0,0,0,0)}for(let i=0;i<n;i++){const q=o+i*2;wi.push(q,q+1,q+2,q+2,q+1,q+3)}};
    // Auch eine Landseite kann an ihrer Ecke unter Wasser liegen
    [[50,-50,-50,-50],[50,50,50,-50],[-50,50,50,50],[-50,-50,-50,50]].forEach((q,e)=>{if(cx.open[e]&&(d.e[e]!=='I'||EC[e].some(z=>cx.cor[z]===1)))side(...q)});
    const wgeo=new T.BufferGeometry();wgeo.setAttribute('position',f32(wp,3));wgeo.setAttribute('normal',f32(wn,3));wgeo.setAttribute('aL',f32(wl,1));wgeo.setAttribute('aG',f32(wg,3));wgeo.setIndex(wi);
    const wm=new T.Mesh(wgeo,matWater);wm.receiveShadow=true;wm.rotation.y=-t.r*Math.PI/2;wm.renderOrder=2;grp.add(wm)}
  for(const k in inst){const q=inst[k];q.m=new Float32Array(q.m);q.c=new Float32Array(q.c)}
  return{grp,inst,hq,lq,t,pos,walks,fx,lights,lod:0,setLod(l){if(l!==this.lod){this.lod=l;geo.setIndex(l?far:near)}},free(){grp.traverse(o=>{if(o.geometry)o.geometry.dispose()})}}}

/* ---- Zusätze: Palast auf der Landspitze, Rasthaus neben der Brücke ---- */
// So groß, wie das Land es hergibt, auf dem ebensten Fleck, immer mit der Schauseite zu uns
function palast(P){const{r,g}=P;for(const[k,min,s]of[[11.4,12,1],[10,10.2,.88],[8.6,8.6,.76],[7.3,6.8,.64],[6,5,.54]]){let best=null,bv=1e9;for(let t=0;t<90;t++){const x=k+r()*(100-2*k),y=k+r()*(100-2*k);if(g.land(x,y)<min||!P.free(x,y,k))continue;let lo=1e9,hi=-1e9;for(let i=0;i<10;i++){const h=P.hq(x+Math.cos(i*.628)*9.6*s,y+Math.sin(i*.628)*9.6*s);lo=Math.min(lo,h);hi=Math.max(hi,h)}if(hi-lo<bv){bv=hi-lo;best=[x,y,lo,hi]}}
    if(!best)continue;const[x,y,lo,hi]=best;P.take(x,y,k+1.8);P.put('palast',x,y,{abs:lerp(lo,hi,.82),ry:P.t.r*Math.PI/2,s});P.occ(x,y,12*s,.5);P.light(x,y,GO,16*s,.7);return}}
// Am liebsten über dem Wasser, nicht vor einer Figur und nicht über den Kartenrand hinaus
function gasthaus(P){const{g}=P,pt=g.br[0],L=[0];for(let i=1;i<pt.length;i++)L.push(L[i-1]+Math.hypot(pt[i][0]-pt[i-1][0],pt[i][1]-pt[i-1][1]));let best=null,bv=-1e9;
  for(let i=1;i<16;i++){const z=L[L.length-1]*i/16;let j=1;while(j<L.length-1&&L[j]<z)j++;const a=pt[j-1],b=pt[j],n=L[j]-L[j-1]||1,u=(z-L[j-1])/n,x0=lerp(a[0],b[0],u),y0=lerp(a[1],b[1],u),dx=(b[0]-a[0])/n,dy=(b[1]-a[1])/n;
    for(const s of[-1,1]){const x=x0-dy*s*12.1,y=y0+dx*s*12.1,nah=Math.min(...g.at.map(q=>Math.hypot(q[0]-x,q[1]-y)));if(x<7||y<7||x>93||y>93||nah<11.5||g.brD(x,y)<11.4)continue;const v=Math.min(-P.l(x,y),7)+Math.min(nah,24)*.12-Math.abs(i-8)*.12;if(v>bv){bv=v;best=[x,y,x0,y0]}}}
  if(!best)return;const[x,y,x0,y0]=best;P.put('gasthaus',x,y,{abs:P.l(x,y)<-1.5?0:Math.max(0,P.hq(x,y)-4.4),ry:Math.atan2(x0-x,y0-y),s:1.1});P.take(x,y,7);P.occ(x,y,5.5,.4);P.light(x,y,'#ffb45c',8,.35)}
// Karte ganz aus Wasser: etwas zum Anschauen, das niemand für eine Insel hält. [Modell, Anzahl, Größe, Streuung, Höhe]
const MEER={jungle:['rock',5,1.25,.9,-.5],sahara:['rock',5,1.2,.9,-.5],ice:['berg',3,.42,.5,0],dragon:['rock',6,1.3,1,-.5],neon:['boje',3,1,.15,0],tokyo:['torii',1,1.35,0,-.6]};
function offen(P){const{d,r,w}=P,m=MEER[w.id];if(d.i.length||d.l||!m)return;const a=r()*6.3,X=50+Math.cos(a)*27,Y=50+Math.sin(a)*27,weit=m[0]==='boje'?34:9;
  for(let i=0;i<m[1];i++)for(let t=0;t<9;t++){const q=i?r()*6.3:0,e=i?weit*(.5+r()*.7):0,x=X+Math.cos(q)*e,y=Y+Math.sin(q)*e,s=m[2]+(r()-.35)*m[3];if(x<9||y<9||x>91||y>91||!P.free(x,y,2.2*s))continue;P.take(x,y,2.2*s);P.put(m[0],x,y,{abs:m[4],ry:m[0]==='torii'?(r()-.5)*1.1+P.t.r*Math.PI/2:r()*6.3,s});break}}
// Kleine Boote auf offenem Wasser, weit weg von Ufer, Brücke und Figurenplatz
function boats(P){const{d,g,r,w}=P;if(!d.w.length||!specOf(w.id,'boat'))return;const leer=!d.i.length&&!d.l;for(let i=0;i<2;i++){if(r()>(leer?i?.55:1:i?.22:.5))continue;for(let t=0;t<26;t++){const x=10+r()*80,y=10+r()*80;if(P.l(x,y)>-8||leer&&!P.free(x,y,5)||g.brD(x,y)<13||g.at.some(a=>Math.hypot(a[0]-x,a[1]-y)<15))continue;P.put('boat',x,y,{abs:-.12,ry:r()*6.3,s:.5+r()*.08});break}}}
/* ---- Brücken: Baukastenteile entlang der Wege ---- */
function bridges(P){const{g,d,hq,r}=P;
  g.br.forEach((pt,bi)=>{const cum=[0];for(let i=1;i<pt.length;i++)cum.push(cum[i-1]+Math.hypot(pt[i][0]-pt[i-1][0],pt[i][1]-pt[i-1][1]));
    const tot=cum[cum.length-1],single=d.r[bi].length===1,dock=single&&!g.many,m=Math.max(4,Math.round(tot/5)),sl=tot/m;
    const at=z=>{z=clamp(z,0,tot);let i=1;while(i<cum.length-1&&cum[i]<z)i++;const u=(z-cum[i-1])/(cum[i]-cum[i-1]||1),a=pt[i-1],b=pt[i];return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]};
    const ang=z=>{const a=at(z-1.5),b=at(z+1.5);return Math.atan2(b[0]-a[0],b[1]-a[1])},ey=dock?hq(...at(tot))+.5:6,yy=z=>dock?6+(ey-6)*sm((z-tot+17)/15):6;
    for(let i=0;i<m;i++){const z=(i+.5)*sl,[x,y]=at(z),a=ang(z),sl2=Math.atan2(yy(z+sl/2)-yy(z-sl/2),sl);P.put('br_deck',x,y,{abs:yy(z),ry:a,rx:-sl2,sz:sl/5,sx:1,sy:1});P.occ(x,y,5,.18)}
    // Am offenen Kartenrand rückt der Pfeiler nach innen, sonst steht er zur Hälfte in der Luft
    const rand=([x,y])=>{const e=y<.6?0:x>99.4?1:y>99.4?2:x<.6?3:-1;return e>=0&&P.cx.open[e]?P.w.pier??1.4:0};
    for(let i=0;i<=m;i+=2){const z=clamp(i*sl,rand(pt[0]),tot-(dock?0:rand(pt[pt.length-1]))),[x,y]=at(z);P.put('br_post',x,y,{abs:yy(z),ry:ang(z)})}
    if(dock){const e=at(tot),a=ang(tot);P.put('br_gate',e[0],e[1],{abs:ey,ry:a});
      if(!d.l){// Weg vom Steg ins Land
        const dx=Math.sin(a),dy=Math.cos(a),I=g.at[Math.max(0,d.i.findIndex((_,i)=>polyD(g.isl[i],e[0],e[1])>-6))]||[50,50],p1=[e[0]+dx*9,e[1]+dy*9],p2=[lerp(p1[0],I[0],.6)+(r()-.5)*6,lerp(p1[1],I[1],.6)+(r()-.5)*6];P.dockEnd=I;
        const c=[];for(let i=0;i<=9;i++)c.push(bz([e[0],e[1]],p1,p2,I,i/9));P.roads.push([c,1.7]);for(let i=1;i<c.length-1;i++)P.used.push([c[i][0],c[i][1],2.4])}}});
  if(g.many)P.put('br_hub',50,50,{abs:6})}
