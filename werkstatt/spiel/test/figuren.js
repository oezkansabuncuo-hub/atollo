// Findet man die Figuren auch auf einem großen Brett? Größe im Bild, Farbkreis, Marken, Unterschied zum Untergrund in jeder Welt
const u=require('./util');let schlecht=0;const pruef=(t,ok,was)=>{console.log((ok?'ok     ':'FEHLT  ')+t+(ok?'':'  → '+was));if(!ok)schlecht++};
(async()=>{const s=await u.serve(8164),b=await u.launch();
 for(const[name,w,h,touch]of[['Computer',1280,760,0],['Handy',390,760,1]]){
  const p=await u.page(b,{w,h,dpr:1,touch,gap:100000,seed:5,url:'http://localhost:8164/?mq=&srv=',cfg:{quality:'mid',master:0},store:{welt:0}});await p.waitForSelector('#boot.rdy',{timeout:90000});await p.evaluate(()=>{document.querySelectorAll('#boot,#title,#shade').forEach(e=>e.style.display='none')});
  // Eine lange Runde: 110 Karten, sechs Leute, viele Figuren
  await p.evaluate(async()=>{await demo(0,true);orbit=null;Math.random=rng(8);const S1=newGame([0,1,2,3,8,9].map((c,i)=>({name:'P'+i,c})),200,0,{fl:10});let g=0;while(Object.keys(S1.tiles).length<110&&g++<2000){const q=S1.cur;if(S1.ph==='draw')act(S1,q,{t:'draw'});else if(S1.ph==='place'){const m=botMove(S1,q);S1._s=m&&m.s;act(S1,q,m?{t:'place',k:m.k,r:m.r}:{t:'swap'})}else{const o=flagOpts(S1,q);act(S1,q,{t:'flag',s:o.includes(S1._s)?S1._s:o.length?o[0]:null})}}delete S1._s;self.S1=S1;GM.mode='local'});
  const zeig=(w,d)=>p.evaluate(async([w,d])=>{await demo(w,true);orbit=null;clearBoard();clearFigs();Z={...Z,tiles:JSON.parse(JSON.stringify(S1.tiles)),pl:S1.pl,map:w,len:200};syncTiles.all=true;syncTiles();syncTiles.all=false;lifeWorld();syncFigs();GM.mode='local';syncPins();const B=boardBox();if(d){const f=Object.values(figs)[0];Object.assign(goal,{x:f.x,z:f.z,d,p:.7,yaw:0})}else frameBox(B,{p:.62});Object.assign(V,goal);POST.fade=0;U.uT.value=5;shC.x=1e9;poolDirty=shadowDirty=true;place();life(.016);gather();R.shadowMap.needsUpdate=true;renderFrame();pinAll(true);
    const F=Object.values(figs),px=F.map(f=>{const h=f.m.scale.y*14,a=screen3(f.x,f.y,f.z),b=screen3(f.x,f.y+h,f.z);return Math.hypot(a[0]-b[0],a[1]-b[1])});
    const pin=[...document.querySelectorAll('#at .pin')].map(e=>e.getBoundingClientRect().width);
    // Bild mit und ohne Figuren vergleichen
    const lies=()=>{const c=document.createElement('canvas'),k=document.getElementById('c');c.width=k.width;c.height=k.height;const x=c.getContext('2d');x.drawImage(k,0,0);return x.getImageData(0,0,c.width,c.height)};renderFrame();const A=lies();figG.visible=false;renderFrame();const N=lies();figG.visible=true;
    const K=A.width/W,mal=F.map(f=>{const c=screen3(f.x,f.y+2,f.z),r=Math.round(16*K);let n=0,g=0;for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const X=Math.round(c[0]*K)+i,Y=Math.round(c[1]*K)+j;if(X<0||Y<0||X>=A.width||Y>=A.height)continue;const q=(Y*A.width+X)*4,d=Math.hypot(A.data[q]-N.data[q],A.data[q+1]-N.data[q+1],A.data[q+2]-N.data[q+2]);if(d>45)n++}return Math.round(n/K/K)});
    return{fern:document.getElementById('at').classList.contains('fern'),n:F.length,min:Math.min(...px),mit:px.reduce((a,b)=>a+b)/px.length,d:V.d,pin:pin.length?Math.min(...pin):0,pins:pin.length,kreise:typeof ringM!=='undefined'&&ringM?ringM.geometry.instanceCount:0,mal:Math.min(...mal),malMit:Math.round(mal.reduce((a,b)=>a+b)/mal.length)}},[w,d]);
  const N=['Dschungel','Sahara','Eis','Drachen','Neonstadt','Tokio'];
  for(let w=0;w<6;w++){const r=await zeig(w,0);console.log(name,N[w],JSON.stringify({...r,min:+r.min.toFixed(1),mit:+r.mit.toFixed(1),d:Math.round(r.d),pin:+r.pin.toFixed(1)}));
   pruef(`${name}, ${N[w]}: jede Figur steht in einem Farbkreis`,r.kreise===r.n,r.kreise+' von '+r.n);
   pruef(`${name}, ${N[w]}: Figuren bleiben beim Herauszoomen groß genug`,r.min>=(touch?8:20),r.min.toFixed(1)+' Bildpunkte');
   pruef(`${name}, ${N[w]}: jede Figur hebt sich vom Untergrund ab`,r.mal>=(touch?60:150),r.mal+' Bildpunkte');
   if(!w)pruef(`${name}: in der Übersicht verdecken keine Marken die Figuren`,r.fern,'');
   if(!w)pruef(`${name}: Marken schrumpfen höchstens ein wenig`,r.pin>=16.5&&r.pins===r.n,r.pin.toFixed(1)+' bei '+r.pins)}
  const nah=await zeig(0,420);pruef(`${name}: aus der Nähe sind die Marken wieder da`,!nah.fern,'');pruef(`${name}: aus der Nähe bleiben die Figuren natürlich groß`,Math.abs(nah.mit/(nah.mit||1)-1)<.01&&await p.evaluate(()=>Math.abs(Object.values(figs)[0].m.scale.x-FSC)<.02),'');
  pruef(`${name}: keine Fehler`,!p.bad.length,(p.bad[0]||'').slice(0,300));await p.close()}
 console.log(schlecht?schlecht+' FEHLER':'Alles ok, Figuren');await b.close();s.close();process.exit(schlecht?1:0)})().catch(e=>{console.log('FEHLER',e.message.slice(0,900));process.exit(1)});
