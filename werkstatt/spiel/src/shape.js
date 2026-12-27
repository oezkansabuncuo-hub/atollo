/* =====================================================================
   KARTENFORM — Küsten, Brücken, Plätze für Figuren (ungedreht, 0..100)
   ===================================================================== */
const CA=[[0,0],[100,0],[100,100],[0,100]],CB=[[100,0],[100,100],[0,100],[0,0]]; // Anfang und Ende jeder Kante
const outw=(p,e,k)=>[p[0]+DX[e]*k,p[1]+DY[e]*k];
const bz=(a,b,c,d,t)=>{const u=1-t;return[0,1].map(i=>u*u*u*a[i]+3*u*u*t*b[i]+3*u*t*t*c[i]+t*t*t*d[i])};
function coast(g,d){g=[...g].sort();const P=[];
  g.forEach((e,j)=>{const f=g[(j+1)%g.length],n=g.length===1?4:((f-e+4)%4||4),p=CB[e],q=CA[f];
    P.push(outw(CA[e],e,45),outw(p,e,45));if(n===1)return;
    const c=n===4?(p,s)=>[0,1].map(i=>p[i]+(q[i]-CB[e][i])*(s?-.2:.2)-(i?DY:DX)[e]*(d.k||50)):p=>[0,1].map(i=>p[i]+(50-p[i])*(n===3?.62:.5)+(n===3?((i?DY:DX)[e]+(i?DY:DX)[f])*(d.m||0):0));
    for(let t=0;t<=22;t++)P.push(bz(p,c(p),c(q,1),q,t/22))});
  return P}
const segD=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1));return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)};
function polyD(P,x,y){let d=1e9,c=false;
  for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];d=Math.min(d,segD(x,y,a,b));if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}
  return c?d:-d}
const mid=e=>[50+DX[e]*50,50+DY[e]*50],into=(e,k)=>[50+DX[e]*(50-k),50+DY[e]*(50-k)];
const BRW=6.2; // halbe Brückenbreite
const G=D.map((d,di)=>{
  const isl=d.i.map(g=>coast(g,d)),many=d.r.length>2,
    br=d.r.map(g=>{if(g.length===1){const k=many?42:d.l?32:29;return[mid(g[0]),into(g[0],k)]}
      const[a,b]=g;if((b-a+4)%4===2)return[mid(a),mid(b)];
      const P=[];for(let t=0;t<=12;t++)P.push(bz(mid(a),into(a,29),into(b,29),mid(b),t/12));return P});
  // Liegen zwei verschiedene Inseln auf einer Karte, bleibt zwischen ihnen überall ein Streifen Wasser, auch wo sie sich in einer Ecke treffen
  const kanal=(x,y)=>{if(isl.length<2)return 99;const v=isl.map(P=>polyD(P,x,y)).sort((a,b)=>b-a);return .75*(v[0]-v[1])-5};
  const insel=(i,x,y)=>Math.min(polyD(isl[i],x,y),kanal(x,y));
  const land=(x,y)=>Math.max(Math.min(Math.max(...isl.map(P=>polyD(P,x,y))),kanal(x,y)),d.l?20-Math.hypot(x-50,y-50):-99,-60);
  const pathD=(P,x,y)=>{let m=99;for(let i=1;i<P.length;i++)m=Math.min(m,segD(x,y,P[i-1],P[i]));return m};
  const brD=(x,y)=>Math.min(99,...br.map(P=>pathD(P,x,y)),many?Math.hypot(x-50,y-50)-8:99);
  const at=[];
  d.i.forEach(g=>{const s=[0,0];g.forEach(e=>{s[0]+=DX[e];s[1]+=DY[e]});at.push(g.length===1?into(g[0],d.k>50?20:14):[50+s[0]*15,50+s[1]*15])});
  d.r.forEach((g,i)=>{const P=br[i];at.push(g.length===1?into(g[0],many?17:12):P.length>2?P[6]:[50,50])});
  if(d.l)at.push([61,57]);
  // Gewässer: vom Rand aus fluten, den freiesten Punkt für die Figur nehmen, Zugehörigkeit merken
  const N=50,lab=new Int8Array(N*N).fill(-1),w0=d.i.length+d.r.length+(d.l?1:0);
  d.w.forEach(([h],wi)=>{const free=(x,y)=>land(x,y)<-.6&&brD(x,y)>4.5,st=[];
    h.forEach(q=>{const e=q>>1,o=q&1?25:-25,x=50+DX[e]*47-DY[e]*o,y=50+DY[e]*47+DX[e]*o;st.push([Math.floor(x/2),Math.floor(y/2)])});
    let b=[50,50],bv=-1;
    while(st.length){const[i,j]=st.pop();if(i<0||j<0||i>=N||j>=N||lab[i*N+j]>=0)continue;const x=i*2+1,y=j*2+1;if(!free(x,y))continue;lab[i*N+j]=w0+wi;
      const v=Math.min(-land(x,y),brD(x,y)-3,x,y,100-x,100-y)-Math.hypot(x-50,y-50)*.02;if(v>bv){bv=v;b=[x,y]}st.push([i+1,j],[i-1,j],[i,j+1],[i,j-1])}
    at.push(b)});
  const water=(x,y)=>{const i=clamp(Math.floor(x/2),0,N-1),j=clamp(Math.floor(y/2),0,N-1);let v=lab[i*N+j];
    if(v<0)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const u=lab[clamp(i+a,0,N-1)*N+clamp(j+b,0,N-1)];if(u>=0){v=u;break}}return v};
  // Welches Gebiet liegt an dieser Stelle? (Nummer wie in segs, -1 = keins)
  const reg=(x,y)=>{for(let i=0;i<br.length;i++)if(pathD(br[i],x,y)<BRW+1.5)return d.i.length+i;
    if(d.l&&Math.hypot(x-50,y-50)<20)return d.i.length+d.r.length;
    for(let i=0;i<isl.length;i++)if(insel(i,x,y)>0)return i;return water(x,y)};
  // Abstand zum Rand eines Gebiets, innen positiv: für die leuchtenden Umrisse
  const dist=(s,x,y)=>{if(s<d.i.length)return insel(s,x,y);s-=d.i.length;if(s<br.length)return BRW-pathD(br[s],x,y);s-=br.length;
    if(d.l){if(!s)return 20-Math.hypot(x-50,y-50);s--}
    const v=water(x,y);return v===w0+s?Math.min(-land(x,y),brD(x,y)-BRW):-1};
  return{isl,br,many,land,kanal,brD,at,reg,dist,pathD,water}});
// Drehung einer Karte: Ortsangaben von der Vorlage auf das Feld und zurück (Mitte = 0)
const rot=(u,v,r)=>{for(let i=0;i<r;i++)[u,v]=[-v,u];return[u,v]},unrot=(u,v,r)=>{for(let i=0;i<r;i++)[u,v]=[v,-u];return[u,v]};
