/* =====================================================================
   EINE KARTE IN 3D — Gelände, Wasser, Bewuchs, Brücken
   ===================================================================== */
const NG=36,FN=2*Math.PI;let DENS=1;
const COR=[[0,0],[100,0],[100,100],[0,100]],EC=[[0,1],[1,2],[2,3],[3,0]]; // Ecken NW NO SO SW; Ecken je Kante
const landC={},landGrid=d=>landC[d]||(landC[d]=(()=>{const a=new Float32Array((NG+1)*(NG+1));for(let i=0;i<=NG;i++)for(let j=0;j<=NG;j++)a[i*(NG+1)+j]=G[d].land(i*100/NG,j*100/NG);return a})());
// Was liegt ringsum? Offene Ränder und Landecken, im Rahmen der ungedrehten Karte
function surround(Z,k,t){const[x,y]=xy(k),un=(u,v)=>unrot(u,v,t.r),at=(a,b)=>Z.tiles[(x+a)+','+(y+b)],cor=[0,0,0,0],open=[0,1,2,3].map(e=>Z.tiles[nb(k,(e+t.r)%4)]?0:1);
  const ty=(o,dx,dy)=>o?edge(o,dx?(dx>0?1:3):(dy>0?2:0)):null;
  for(const sx of[-1,1])for(const sy of[-1,1]){const o=at(sx,0),q=at(0,sy),z=at(sx,sy),E=[ty(t,sx,0),ty(t,0,sy),ty(o,0,sy)||ty(z,0,-sy),ty(q,sx,0)||ty(z,-sx,0)],[u,v]=un(sx,sy);
    cor[u<0?(v<0?0:3):(v<0?1:2)]=E.every(c=>c==='I')?2:E.includes('I')?1:0}
  return{cor,open,pos:[x*100,y*100]}}
const alone=(t,pos=[0,0])=>{const e=D[t.d].e;return{open:[1,1,1,1],cor:[[3,0],[0,1],[1,2],[2,3]].map(q=>q.some(i=>e[i]==='I')?1:0),pos}};
const baseH=l=>{const u=1-Math.min(1,Math.abs(l)/(l<0?11:20));return l<0?1-9*(1-u*u):1+6*(1-u*u)};

function makeTile(w,t,cx,opt={}){
  const g=G[t.d],d=D[t.d],n=NG,st=100/n,LG=landGrid(t.d),V=n+1,pos=cx.pos,L=new Float32Array(V*V),Y=new Float32Array(V*V),B0=new Float32Array(V*V),SN=[];
  const world=(x,y)=>{const[u,v]=rot(x-50,y-50,t.r);return[u+pos[0],v+pos[1]]},H0=w.height||baseH,rel=w.relief,id=(i,j)=>i*V+j;
  const flat=(x,y)=>{let k=1;for(const a of g.at)k=Math.min(k,sm((Math.hypot(x-a[0],y-a[1])-5)/9));return k};
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const x=i*st,y=j*st,q=id(i,j);let l=LG[q];const[X,Z]=world(x,y),R4=COR.map(c=>Math.hypot(x-c[0],y-c[1]));
    R4.forEach((a,c)=>{if(cx.cor[c]===1)l=Math.max(l,-.6*a);if(cx.cor[c]===2)l=Math.max(l,34-a)});
    // Am Rand gilt für beide Nachbarkarten dasselbe Profil, dadurch passen sie nahtlos
    [y,100-x,100-y,x].forEach((ds,e)=>{const k=1-sm(ds/15);if(k<=0)return;let c;if(d.e[e]==='I')c=Math.min(60,...EC[e].map(z=>cx.cor[z]===2?60:.8*R4[z]));else c=Math.max(-60,...EC[e].map(z=>cx.cor[z]?-.6*R4[z]:-60));l+=(c-l)*k});
    if(w.rough&&!d.l)l+=(fbm(X*.055+31,Z*.055+7,3)-.5)*w.rough*sm((14-Math.abs(l))/10);
    L[q]=l;B0[q]=H0(l,X,Z);const f=sm((l-6)/15)*(d.l?.25:1);Y[q]=B0[q]+(f&&rel?f*flat(x,y)*rel(X,Z):0)}
  const OX=new Float32Array(V*V),OY=new Float32Array(V*V);
  if(w.snap!=null)for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const q=id(i,j),e=w.snap-L[q];if(Math.abs(e)>4||Math.abs(e)<1e-4)continue;
    const gx=i&&i<n?(L[id(i+1,j)]-L[id(i-1,j)])/(2*st):0,gy=j&&j<n?(L[id(i,j+1)]-L[id(i,j-1)])/(2*st):0,m=gx*gx+gy*gy;if(m<.06||Math.abs(e)/Math.sqrt(m)>2.1)continue;OX[q]=gx*e/m;OY[q]=gy*e/m;SN.push(q)}
  for(const q of SN){L[q]=w.snap;Y[q]=B0[q]=H0(w.snap,0,0)}
  const hq=(x,y)=>{const a=clamp(x/st,0,n-1e-5),b=clamp(y/st,0,n-1e-5),i=a|0,j=b|0,u=a-i,v=b-j;return(Y[id(i,j)]*(1-u)+Y[id(i+1,j)]*u)*(1-v)+(Y[id(i,j+1)]*(1-u)+Y[id(i+1,j+1)]*u)*v};
  const lq=(x,y)=>{const a=clamp(x/st,0,n-1e-5),b=clamp(y/st,0,n-1e-5),i=a|0,j=b|0,u=a-i,v=b-j;return(L[id(i,j)]*(1-u)+L[id(i+1,j)]*u)*(1-v)+(L[id(i,j+1)]*(1-u)+L[id(i+1,j+1)]*u)*v};

  /* --- Ausstattung: jede Welt stellt ihre Karte selbst zusammen --- */
  const late=t.t===2;if(late)t={...t,t:0};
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
  bridges(P);w.dress(P);if(late){const c=P.find(3.2,6,200)||P.find(2.2,3,200);if(c){P.put('chest',c[0],c[1],{ry:r()*6.3,s:1.35});P.occ(c[0],c[1],3,.5);P.light(c[0],c[1],'#ffc46a',11,.8)}}boats(P);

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
  for(let i=0;i<n;i+=3)for(let j=0;j<n;j+=3){const a=id(i,j),b=id(i+3,j),c=id(i,j+3),e=id(i+3,j+3);ifar.push(a,c,b,b,c,e)}
  // Seitenwand der Karte, nur wo nichts anliegt. aL=99 sagt dem Shader: Schichtgestein
  const wall=(P0,nx,nz)=>{const b=tp.length/3,m=P0.length;for(let lv=0;lv<3;lv++)for(const q of P0){const y=Y[q],h=lv===0?y:lv===1?Math.min(y,-7.6):-11.4;tp.push(tp[q*3],h,tp[q*3+2]);tn.push(nx,0,nz);tl.push(lv===2||lv===1&&0?98:99);tx.push(1,0,0,0);tg.push(0,0,0)}
    for(let lv=0;lv<2;lv++)for(let i=0;i<m-1;i++){const a=b+lv*m+i,c=a+m;ix.push(a,a+1,c,a+1,c+1,c);ifar.push(a,a+1,c,a+1,c+1,c)}};
  const row=f=>Array.from({length:V},(_,i)=>f(i));
  if(cx.open[0])wall(row(i=>id(n-i,0)),0,-1);if(cx.open[2])wall(row(i=>id(i,n)),0,1);if(cx.open[3])wall(row(i=>id(0,i)),-1,0);if(cx.open[1])wall(row(i=>id(n,n-i)),1,0);
  const f32=(a,k)=>new T.Float32BufferAttribute(a,k),geo=new T.BufferGeometry();geo.setAttribute('position',f32(tp,3));geo.setAttribute('normal',f32(tn,3));geo.setAttribute('aL',f32(tl,1));geo.setAttribute('aX',f32(tx,4));geo.setAttribute('aG',f32(tg,3));geo.setIndex(ix);
  const near=geo.index,far=new T.Uint16BufferAttribute(ifar,1),ground=new T.Mesh(geo,w.mat);ground.castShadow=ground.receiveShadow=true;ground.rotation.y=-t.r*Math.PI/2;
  const grp=new T.Group();grp.add(ground);
  /* --- Wasser --- */
  let any=false;for(let q=0;q<V*V;q++)if(L[q]<1.5){any=true;break}
  if(any){const wp=[],wn=[],wl=[],wg=[],wi=[],M=n/2,wid=(i,j)=>i*(M+1)+j;for(let i=0;i<=M;i++)for(let j=0;j<=M;j++){const q=id(i*2,j*2);wp.push(i*100/M-50,0,j*100/M-50);wn.push(0,1,0);wl.push(L[q]);wg.push(glow[q*3],glow[q*3+1],glow[q*3+2])}
    for(let i=0;i<M;i++)for(let j=0;j<M;j++){const a=wid(i,j),b=wid(i+1,j),c=wid(i,j+1),e=wid(i+1,j+1);if(Math.min(wl[a],wl[b],wl[c],wl[e])<2.5)wi.push(a,c,b,b,c,e)}
    const side=(a,b,c,e)=>{const o=wp.length/3,sn=a===c?[Math.sign(a),0,0]:[0,0,Math.sign(b)];for(let i=0;i<=10;i++){const X=a+(c-a)*i/10,Zz=b+(e-b)*i/10,lv=lq(X+50,Zz+50);wp.push(X,0,Zz,X,-7.8,Zz);wn.push(...sn,...sn);wl.push(Math.min(lv,-14),-60);wg.push(0,0,0,0,0,0)}for(let i=0;i<10;i++){const q=o+i*2;wi.push(q,q+2,q+1,q+2,q+3,q+1)}};
    if(cx.open[0]&&d.e[0]!=='I')side(50,-50,-50,-50);if(cx.open[2]&&d.e[2]!=='I')side(-50,50,50,50);if(cx.open[3]&&d.e[3]!=='I')side(-50,-50,-50,50);if(cx.open[1]&&d.e[1]!=='I')side(50,50,50,-50);
    const wgeo=new T.BufferGeometry();wgeo.setAttribute('position',f32(wp,3));wgeo.setAttribute('normal',f32(wn,3));wgeo.setAttribute('aL',f32(wl,1));wgeo.setAttribute('aG',f32(wg,3));wgeo.setIndex(wi);
    const wm=new T.Mesh(wgeo,matWater);wm.receiveShadow=true;wm.rotation.y=-t.r*Math.PI/2;wm.renderOrder=2;grp.add(wm)}
  for(const k in inst){const q=inst[k];q.m=new Float32Array(q.m);q.c=new Float32Array(q.c)}
  return{grp,inst,hq,lq,t,pos,walks,fx,lights,lod:0,setLod(l){if(l!==this.lod){this.lod=l;geo.setIndex(l?far:near)}},free(){grp.traverse(o=>{if(o.geometry)o.geometry.dispose()})}}}

// Kleine Boote auf offenem Wasser, weit weg von Ufer, Brücke und Figurenplatz
function boats(P){const{d,g,r,w}=P;if(!d.w.length||!specOf(w.id,'boat'))return;for(let i=0;i<2;i++){if(r()>(i?.22:.5))continue;for(let t=0;t<26;t++){const x=10+r()*80,y=10+r()*80;if(P.l(x,y)>-8||g.brD(x,y)<13||g.at.some(a=>Math.hypot(a[0]-x,a[1]-y)<15))continue;P.put('boat',x,y,{abs:-.12,ry:r()*6.3,s:.5+r()*.08});break}}}
/* ---- Brücken: Baukastenteile entlang der Wege ---- */
function bridges(P){const{g,d,hq,r}=P;
  g.br.forEach((pt,bi)=>{const cum=[0];for(let i=1;i<pt.length;i++)cum.push(cum[i-1]+Math.hypot(pt[i][0]-pt[i-1][0],pt[i][1]-pt[i-1][1]));
    const tot=cum[cum.length-1],single=d.r[bi].length===1,dock=single&&!g.many,m=Math.max(4,Math.round(tot/5)),sl=tot/m;
    const at=z=>{z=clamp(z,0,tot);let i=1;while(i<cum.length-1&&cum[i]<z)i++;const u=(z-cum[i-1])/(cum[i]-cum[i-1]||1),a=pt[i-1],b=pt[i];return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]};
    const ang=z=>{const a=at(z-1.5),b=at(z+1.5);return Math.atan2(b[0]-a[0],b[1]-a[1])},ey=dock?hq(...at(tot))+.5:6,yy=z=>dock?6+(ey-6)*sm((z-tot+17)/15):6;
    for(let i=0;i<m;i++){const z=(i+.5)*sl,[x,y]=at(z),a=ang(z),sl2=Math.atan2(yy(z+sl/2)-yy(z-sl/2),sl);P.put('br_deck',x,y,{abs:yy(z),ry:a,rx:-sl2,sz:sl/5,sx:1,sy:1});P.occ(x,y,5,.18)}
    for(let i=0;i<=m;i+=2){const z=i*sl,[x,y]=at(z);P.put('br_post',x,y,{abs:yy(z),ry:ang(z)})}
    P.fx.push({k:'way',p:Array.from({length:m+1},(_,i)=>{const z=i*sl,q=at(z);return[q[0],yy(z)+1,q[1]]}),dock});
    if(dock){const e=at(tot),a=ang(tot);P.put('br_gate',e[0],e[1],{abs:ey,ry:a});
      if(!d.l){// Weg vom Steg ins Land
        const dx=Math.sin(a),dy=Math.cos(a),I=g.at[Math.max(0,d.i.findIndex((_,i)=>polyD(g.isl[i],e[0],e[1])>-6))]||[50,50],p1=[e[0]+dx*9,e[1]+dy*9],p2=[lerp(p1[0],I[0],.6)+(r()-.5)*6,lerp(p1[1],I[1],.6)+(r()-.5)*6];P.dockEnd=I;
        const c=[];for(let i=0;i<=9;i++)c.push(bz([e[0],e[1]],p1,p2,I,i/9));P.roads.push([c,1.7]);for(let i=1;i<c.length-1;i++)P.used.push([c[i][0],c[i][1],2.4])}}});
  if(g.many)P.put('br_hub',50,50,{abs:6})}
