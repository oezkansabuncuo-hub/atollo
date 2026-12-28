/* =====================================================================
   WELT 2 — SAHARA: Dünen, Lehmdörfer, Grabstätten, grüne Ufer
   ===================================================================== */
{
const M=(n,f,o)=>model('sahara',n,f,o),mud=(lo,hi)=>{const a=lin3(lo),b=lin3(hi);return(x,y,z,nx,ny)=>mix3(a,b,clamp(.25+.55*vn(x*.9+4,z*.9+y*1.3)+.3*ny))},MU=mud('#8a6240','#d3a873'),MU2=mud('#7d5638','#c2966a'),SA=rockC('#8b4f30','#d59a66',null,.6,.8),LS=rockC('#a5834f','#e9cf9b',null,.7,.7);
M('palm',palmM(['#556b2b','#6f8434','#3f5320'],['#5c452b','#a98a5e']));
M('scrub',(k,l)=>{const c=leafC('#3f3f1d','#7a7536','#aba35a');crown(k,l,0,.6,0,1,.75,c,{fl:14,fs:.3,fc:['#8a8443','#6a6a30','#a39a56'].map(lin3),sway:.8});if(!l)crown(k,l,.8,.4,.4,.6,.5,c,{sway:.8})},{small:1});
M('acacia',(k,l)=>{const c=leafC('#2e371a','#5c6a2e','#8d9448');k.tube([[0,-.4,0],[.2,1.8,0],[.9,3.4,.2]],[.34,.24,.14],l?4:6,{c:['#4a3524','#7e6244']});if(!l)k.tube([[.2,1.8,0],[-.7,3.3,-.3]],[.18,.1],5,{c:'#6b5238'});crown(k,l,.5,3.9,0,2.6,.75,c,{fl:22,fs:.4,fc:['#5c6a2e','#7a8440'].map(lin3)});if(!l){crown(k,l,-1.1,3.6,-.6,1.5,.6,c);crown(k,l,1.6,4.2,.8,1.4,.55,c)}});
M('rock',(k,l)=>{k.blob({y:.3,sx:1.6,sy:1.05,sz:1.3,c:SA,m:[.95],lo:l,k:.34,f:1.2,flat:true});if(!l){k.blob({x:1.4,y:.1,z:.6,s:.75,c:SA,m:[.95],k:.34,f:1.4,flat:true});k.blob({x:-1.3,y:.05,z:-.5,s:.5,c:SA,m:[.95],k:.3,f:1.4,flat:true})}});
// Tafelberg mit Gesteinsschichten
M('mesa',(k,l)=>{const n=l?16:36,h=l?7:18,P=[],pt=(i,j)=>{const t=j/h,a=(i%n)/n*TAU,ca=Math.cos(a),sa=Math.sin(a),lay=.045*Math.sin(t*26+fbm(ca*2,sa*2,2)*4),q=(1.18-.42*sm(t*1.25)+lay+(1-t)*(1-t)*.28)*(1+(fbm(ca*1.9+8,sa*1.9+t*.7,4)-.5)*.62);return[ca*q*7.6,-1.4+t*13.5,sa*q*6.2]};
  for(let i=0;i<n;i++){for(let j=0;j<h;j++){const a=pt(i,j),b=pt(i+1,j),c=pt(i,j+1),e=pt(i+1,j+1);P.push(...a,...c,...b,...b,...c,...e)}const a=pt(i,h),b=pt(i+1,h);P.push(...a,0,12.5,0,...b)}
  const A=lin3('#8a4427'),B=lin3('#d28d58'),C=lin3('#e9c08a'),E=lin3('#6b3521');k.add({p:new Float32Array(P),n:null},{flat:false,c:(x,y,z,nx,ny)=>{const s=.5+.5*Math.sin(y*2.1+fbm(x*.3,z*.3,2)*5),v=vn(x*.8,z*.8+y*.5);let q=mix3(A,B,s);q=mix3(q,E,sm((v-.62)/.2)*.5);return ny>.62?mix3(q,C,.75):q},m:[.95]});if(!l)for(let i=0;i<14;i++){const a=k.r()*TAU,q=1.02+k.r()*.5;k.blob({x:Math.cos(a)*q*9,z:Math.sin(a)*q*7.4,y:-.4,s:.5+k.r()*.9,c:SA,m:[.95],lo:1,k:.35,flat:true})}});
M('arch',(k,l)=>{const p=[];for(let i=0;i<=(l?6:12);i++){const a=i/(l?6:12)*Math.PI;p.push([-Math.cos(a)*5.2,Math.sin(a)*7.4-.8,Math.sin(a*2)*.7])}k.tube(p,p.map((_,i)=>{const t=i/(p.length-1);return 2.5-1.35*Math.sin(t*Math.PI)+(vn(i*1.3,4)-.5)*.6}),l?6:11,{c:SA,m:[.95],d:null});if(!l)for(let i=0;i<9;i++)k.blob({x:(k.r()-.5)*13,z:(k.r()-.5)*5,y:-.3,s:.5+k.r()*.8,c:SA,m:[.95],lo:1,k:.35,flat:true})});
// Pyramide aus Steinlagen, oben blanker Kalk
M('pyramid',(k,l)=>{const n=l?9:23,w=17,h=12.6;for(let i=0;i<n;i++){const t=i/n,q=w*(1-t);k.add('box',{y:t*h-.5,sx:q,sy:h/n*1.02,sz:q,c:t>.78?rockC('#cbb489','#f4e4bf',null,.8,.9):LS,m:[.93],ry:0})}k.add('hip',{y:h-1,sx:w/n*1.3,sy:1.1,sz:w/n*1.3,c:'#e8c06a',m:[.25,1]});if(!l){k.bbox(2.6,2.6,1.6,.12,{z:w/2+.2,y:-.3,c:LS});k.add('box',{z:w/2+1.02,y:-.2,sx:1.1,sy:1.7,sz:.1,c:'#1a120a'});for(let i=0;i<12;i++){const e=i%4,q=(k.r()-.5)*w*1.15,o=w/2+.7+k.r()*2;k.bbox(.8+k.r()*.7,.6,.7+k.r()*.6,.08,{x:e<2?(e?o:-o):q,z:e<2?q:(e===2?o:-o),y:-.2,ry:k.r()*3,c:LS})}}});
M('obelisk',(k,l)=>{k.bbox(2.2,1,2.2,.1,{y:-.3,c:LS});k.add('hip',{y:.6,sx:1.5,sy:13,sz:1.5,c:LS,m:[.8],d:(x,y,z)=>{const q=y>.99?0:1;return[x*(q?.66+.34*(1-y):0)*1,y>.99?1:y*.9,z*(q?.66+.34*(1-y):0)]}});k.add('hip',{y:12.2,sx:1.04,sy:1.3,sz:1.04,c:'#e8c06a',m:[.25,1]})});
M('temple',(k,l)=>{// Säulenhalle mit Pylon
  for(const s of[-1,1]){k.add('box',{x:s*3.6,z:5.4,y:-.5,sx:4.6,sy:8.4,sz:2.3,c:LS,m:[.92],d:(x,y,z)=>[x*(1-.12*y),y,z*(1-.3*y)]});k.bbox(4.5,.6,2,.1,{x:s*3.6,z:5.4,y:7.8,c:LS});if(!l){k.add('box',{x:s*3.6,z:6.42,y:2,sx:2.2,sy:3.4,sz:.1,rx:-.04,c:'#a5642f'});k.add('box',{x:s*1.05,z:6.7,y:0,sx:.18,sy:10.5,sz:.18,c:'#6b4a2a'});k.quad([s*1.05,10.2,6.7],[s*1.05+1.5,9.9,6.8],[s*1.05+1.4,9,6.9],[s*1.05,9.2,6.7],'#a8322a')}}
  k.bbox(2.6,1.1,1.9,.1,{z:5.4,y:5.3,c:LS});k.bbox(11,.5,13,.1,{z:-1.6,y:-.5,c:LS});for(let i=0;i<(l?3:5);i++)for(const s of[-1,1]){const z=2.4-i*(l?3.6:1.9);k.add(l?'cyl6':'cyl10',{x:s*3.1,z,y:-.1,sx:.55,sy:4.9,sz:.55,c:LS});if(!l)k.add('frus10',{x:s*3.1,z,y:5.3,sx:.95,sy:-.75,sz:.95,c:'#c9925a'})}for(const s of[-1,1])k.bbox(1.3,.7,9.6,.08,{x:s*3.1,z:-1.5,y:5.1,c:LS});k.bbox(8.4,4.9,3.4,.12,{z:-6.6,y:-.1,c:LS})});
// Lehmhäuser: gestapelte Quader mit Dachterrassen
const house=v=>(k,l)=>{const b=(x,z,w,h,d,c)=>{k.bbox(w,h,d,.08,{x,z,y:-.3,c,m:[.96],ao:.25});if(!l){for(const[a,e,q,u]of[[0,1,w,.14],[0,-1,w,.14],[1,0,.14,d],[-1,0,.14,d]])k.add('box',{x:x+a*(w/2-.07),z:z+e*(d/2-.07),y:h-.32,sx:q,sy:.34,sz:u,c});for(let i=0;i<Math.floor(w/.62);i++)k.add('tub4',{x:x-w/2+.35+i*.62,z:z+d/2-.1,y:h-.62,sx:.06,sy:.42,sz:.06,rx:Math.PI/2,c:'#5a3d24'});k.add('box',{x:x+(v%2?.5:-.45),z:z+d/2+.01,y:-.2,sx:.55,sy:1.15,sz:.05,c:['#2c5a68','#5a3b22','#7d2f24'][v%3]});k.add('box',{x:x+(v%2?-.6:.65),z:z+d/2+.01,y:h*.45,sx:.36,sy:.45,sz:.05,c:'#ffb866',m:[.6,0,1.6]})}};
  if(v===0){b(0,0,3.4,2.4,2.8,MU);b(.5,-.3,2,4.2,1.9,MU2);b(-2.2,.9,1.7,1.7,1.8,MU)}if(v===1){b(0,0,2.6,3.1,2.6,MU2);b(1.9,.5,2,1.9,2.2,MU);if(!l)k.add('dome12',{y:2.75,s:1,c:'#efe2c4',m:[.7]})}if(v===2){b(0,0,4.2,2,3,MU);b(-1.1,-.5,1.7,3.4,1.7,MU2)}};
M('house0',house(0));M('house1',house(1));M('house2',house(2));
M('minaret',(k,l)=>{k.add('box',{y:-.4,sx:2.1,sy:8.4,sz:2.1,c:MU,m:[.95],d:(x,y,z)=>[x*(1-.2*y),y,z*(1-.2*y)]});k.bbox(2.2,.4,2.2,.06,{y:7.8,c:MU2});k.add('box',{y:8.1,sx:1.1,sy:2,sz:1.1,c:MU});k.add('dome12',{y:10.05,s:.72,c:'#d8c39a'});k.add('cone6',{y:10.7,sx:.1,sy:.9,sz:.1,c:'#e8c06a',m:[.25,1]});if(!l)for(let i=0;i<4;i++){const a=i*Math.PI/2;k.add('box',{x:Math.sin(a)*.86,z:Math.cos(a)*.86,y:5.4,sx:a%Math.PI?.06:.4,sy:.9,sz:a%Math.PI?.4:.06,c:'#1a120b'})}});
M('tent',(k,l)=>{const c=['#c9b18a','#8a2f26'];for(let i=0;i<(l?6:10);i++){const n=l?6:10,a=i/n*TAU,b=(i+1)/n*TAU,q=(w,r,y)=>[Math.cos(w)*r*2.1,y,Math.sin(w)*r*1.7];k.quad(q(a,1,-.2),q(b,1,-.2),q(b,.62,1.5),q(a,.62,1.5),c[i%2],[1]);k.tri(q(a,.62,1.5),q(b,.62,1.5),[0,2.9,0],c[i%2],[1])}k.add('tub4',{y:2.5,sx:.06,sy:1.2,sz:.06,c:'#5a3d24'})},{small:0});
M('camel',(k,l)=>{const c=['#8a6238','#c79a63'];k.add('ico1',{y:1.75,sx:.55,sy:.55,sz:1.05,c});k.add('ico1',{y:2.25,sx:.36,sy:.45,sz:.42,c});k.tube([[0,1.7,.85],[0,1.75,1.4],[0,2.75,1.6]],[.24,.18,.13],5,{c});k.add('ico0',{y:2.85,z:1.8,sx:.16,sy:.18,sz:.36,c});for(const a of[-1,1])for(const b of[-1,1])k.add('tub4',{x:a*.3,z:b*.65,y:-.15,sx:.1,sy:1.6,sz:.1,c:'#8a6238'});k.add('box',{y:1.9,sx:1.15,sy:.12,sz:.8,c:'#9c3226'})},{small:1});
M('chest',chestM('#6b3f22','#d8a441'));
// Palast: heller Kuppelbau mit goldenen Zwiebeldächern und vier Minaretten
M('palast',(k,l)=>{const W=mud('#d8bd90','#fbefd6'),n=l?10:20,kup=(x,z,y,s)=>{k.add('cyl'+(l?10:16),{x,z,y:y-1.5*s,sx:3*s,sy:1.7*s,sz:3*s,c:W});k.lathe([[2.9,0],[3.55,1],[3.7,2.1],[3.2,3.5],[2,4.7],[.8,5.8],[.26,7],[0,8.2]].map(p=>[p[0]*s,y+p[1]*s]),n,{x,z,c:GO,m:GOM})};hof(k,l,W);
  k.bbox(14,4.8,10,.22,{y:.4,c:W,m:[.92],ao:.2});k.bbox(14.4,.42,10.4,.1,{y:4.9,c:GO,m:GOM});k.bbox(7.6,3,7.6,.2,{y:5.2,c:W,m:[.92]});
  for(const s of[-1,1])for(let j=-2;j<3;j++){const b=j===0?1.9:1.15,h=j===0?3:2.1,c=j===0?'#ffb858':'#4a2c16',e=j===0?[.6,0,2.2]:[.9];k.add('box',{x:j*2.55,z:s*5.02,y:.5,sx:b,sy:h,sz:.1,c,m:e});k.add('cyl'+(l?8:14),{x:j*2.55,z:s*5.02-.05,y:.5+h,rx:Math.PI/2,sx:b/2,sy:.1,sz:b/2,c,m:e})}
  kup(0,0,9.7,1);for(const s of[-1,1])kup(s*5.3,0,6.1,.5);
  for(const a of[-1,1])for(const b of[-1,1]){const x=a*7.4,z=b*5.6;k.lathe([[1.15,0],[.86,9.4],[1.3,9.9],[1.3,10.5],[.74,10.6],[.7,12.6],[0,12.7]],l?6:12,{x,z,c:W,m:[.92]});k.lathe([[.72,12.6],[.95,13.3],[.6,14.3],[0,15.8]],l?6:10,{x,z,c:GO,m:GOM})}});
// Rasthaus: Karawanserei auf Pfählen, gestreiftes Sonnensegel
M('gasthaus',(k,l)=>{pfahl(k,l,['#5a3f26','#a07a4a']);k.bbox(6.4,3.5,4.6,.25,{y:5.6,z:-.7,c:MU,m:[.95]});k.bbox(3.2,1.9,3,.2,{x:-1.2,y:8.9,z:-.9,c:MU2,m:[.95]});k.add('dome'+(l?8:16),{x:-1.2,y:10.7,z:-.9,sx:1.6,sy:1.5,sz:1.6,c:'#3f9a94',m:[.4]});k.add('ico0',{x:-1.2,y:12.4,z:-.9,s:.34,c:GO,m:GOM});
  const n=l?4:8;for(let i=0;i<n;i++){const a=-3.3+i*6.6/n,b=a+6.6/n;k.quad([a,7.3,3.5],[b,7.3,3.5],[b,8.8,1.55],[a,8.8,1.55],i%2?'#f6ead0':'#c2472c',[.9])}for(const s of[-1,1])k.add('tub4',{x:s*3.2,z:3.4,y:5.6,sx:.1,sy:1.8,sz:.1,c:'#6b4a2a'});
  k.add('box',{y:5.7,z:1.62,sx:1.4,sy:2.2,sz:.1,c:'#ffb858',m:[.6,0,2.2]});for(const s of[-1,1])k.add('box',{x:s*2.2,y:6.6,z:1.62,sx:.8,sy:.9,sz:.1,c:'#ffb858',m:[.6,0,2.2]});fenster(k,-3.04,6.7,'#ffb858');schild(k,l,3.9,3.3)});
M('lighthouse',(k,l)=>{k.add('box',{y:-1,sx:7.4,sy:8.6,sz:7.4,c:LS,m:[.92],d:(x,y,z)=>[x*(1-.16*y),y,z*(1-.16*y)]});k.bbox(6.7,.6,6.7,.1,{y:7.5,c:LS});k.add('cyl8',{y:8,sx:2.55,sy:6.6,sz:2.55,c:LS,ry:.39});k.add('cyl8',{y:14.5,sx:2.95,sy:.5,sz:2.95,ry:.39,c:LS});k.add('cyl12',{y:15,sx:1.6,sy:3.4,sz:1.6,c:LS});for(let i=0;i<(l?4:8);i++){const a=i/8*TAU;k.add('box',{x:Math.cos(a)*1.5,z:Math.sin(a)*1.5,y:18.4,sx:.28,sy:2.2,sz:.28,ry:-a,c:'#c9a56b'})}k.add('ico1',{y:19.4,s:.75,c:'#ffb45a',m:[.5,0,8]});k.add('dome12',{y:20.6,sx:1.85,sy:1.5,sz:1.85,c:'#c79a4a',m:[.32,.9]});k.add('box',{y:-.2,z:3.72,sx:1.5,sy:2.5,sz:.3,c:'#1a120a'});if(!l)for(let i=0;i<4;i++)for(const y of[3.4,5.6]){const a=i*Math.PI/2;k.add('box',{x:Math.sin(a)*3.35,z:Math.cos(a)*3.35,y,sx:a%Math.PI?.3:.7,sy:1,sz:a%Math.PI?.7:.3,c:'#2a1c10'})}});
M('br_deck',(k,l)=>{k.add('box',{y:-.7,sx:10,sy:.85,sz:5.04,c:LS,m:[.9]});for(const s of[-1,1]){k.add('box',{x:s*4.75,y:.1,sx:.6,sy:1.15,sz:5.04,c:LS});if(!l)for(let i=0;i<2;i++)k.add('box',{x:s*4.75,y:1.25,z:-1.25+i*2.5,sx:.7,sy:.5,sz:1.3,c:LS})}});
M('br_post',(k,l)=>{k.bbox(10.4,12.4,1.9,.25,{y:-13,c:LS,m:[.92]});if(!l)for(const z of[-1,1])for(const s of[-1,1])k.add('box',{x:s*2.6,y:-4.6,z:z*2,sx:3.6,sy:3.2,sz:2.4,c:LS,d:(x,y,zz)=>[x,y,zz*(z>0?(zz>0?y:1):(zz<0?y:1))]})});
M('br_gate',(k,l)=>{for(const s of[-1,1]){k.bbox(2,7.2,2,.12,{x:s*5.4,y:-3,c:LS});k.add('hip',{x:s*5.4,y:4.1,s:1.9,sy:1.5,c:MU2});k.add('ico1',{x:s*5.4,y:3.1,z:1.2,s:.34,c:'#ffb45a',m:[.5,0,5]})}k.add('box',{y:-.5,sx:9.6,sy:.7,sz:3,c:LS})});
M('br_hub',(k,l)=>{k.lathe([[8.4,-14],[8.4,-.8],[9.3,-.4],[9.3,.2],[0,.2]],l?10:20,{c:LS});k.add('cyl8',{y:.2,sx:1.9,sy:.7,sz:1.9,c:LS});k.add('hip',{y:.8,sx:1.5,sy:6.5,sz:1.5,c:LS});k.add('hip',{y:6.2,sx:.6,sy:1.4,sz:.6,c:'#e8c06a',m:[.25,1]})});
}
WORLDS.push({id:'sahara',name:'Sahara',tag:'Karawanen, Gräber und grüne Ufer',
  sunAz:-1.45,sunEl:.60,sunC:'#ffd6a0',sunI:5,hemi:['#b8c6dc','#a87a4c',.95],envI:.85,
  sky:{top:'#6f97c4',mid:'#f0cfa0',bot:'#6b4a2c',sun:'#ffd9a0',sk:18,k:.9,box:'#fff0d8',bk:1.5},
  back:['#1c1413','#8a5a38','#1b120d','#ffc078',.6],wind:.9,rough:4,em:1,
  post:{exp:1.02,sat:1.02,con:1.03,tint:[1.03,1,.95],lo:[.010,.007,.006],vig:.34,bloom:.32,thr:1.6},
  pier:3.3,
  water:{shal:'#5fa79a',deep:'#0e4a5c',rough:.08,wave:.28,foam:.55,spd:.7,env:.5},
  // Dünen: scharfe Kämme, sanfte Luvseite
  relief:(X,Z)=>{const p=X*.0165+Z*.0095+1.5*fbm(X*.0085,Z*.0085,2),t=p-Math.floor(p),s=t<.64?Math.pow(t/.64,1.35):1-sm((t-.64)/.36);return s*(7.5+5*fbm(X*.013+9,Z*.013,2))+2*fbm(X*.02,Z*.02+4,2)-.6},
  glsl:{s:`
    float inl=vL+(nB.g-.5)*3.4+(nA.r-.5)*3.,up=wN.y,sh=1.-vX.x;
    vec3 sA=vec3(.52,.300,.135),sB=vec3(.74,.49,.255),sC=vec3(.36,.170,.075);
    alb=mix(sA,sB,smoothstep(.25,.75,nA.r*.5+nB.r*.3+up*.25));alb=mix(alb,sC,smoothstep(.62,.9,nA.g*.65+nB.b*.35)*.35);
    // Windrippeln
    float rp=sin((p.x*.041+p.y*.027+nA.r*1.5)*95.+nB.r*9.);float gr=smoothstep(3.,9.,vL)*(1.-vX.y);nm+=vec2(.82,.55)*rp*.42*gr;alb*=1.+.045*rp*gr;
    alb=mix(alb,mix(vec3(.19,.085,.042),vec3(.36,.19,.10),nC.g),smoothstep(.62,.48,up+(nB.r-.5)*.14));
    // Bewässerte Felder am Ufer
    float oas=smoothstep(2.2,3.6,inl)*smoothstep(12.,7.,inl)*smoothstep(.42,.56,nA.r*.6+nA.g*.45);vec2 fq=p*.12;float fd=h21(floor(fq));vec3 field=mix(vec3(.10,.135,.030),vec3(.23,.235,.055),fd);field*=.8+.4*step(.5,fract((fd>.5?p.x:p.y)*.75));alb=mix(alb,field,oas*.92);
    alb=mix(alb,vec3(.18,.10,.05),smoothstep(.2,.7,sh)*.4);
    alb=mix(alb,mix(vec3(.40,.25,.125),vec3(.60,.41,.22),nB.g),vX.y*.7);
    vec3 sand=mix(vec3(.40,.28,.15),vec3(.56,.41,.24),nB.r);alb=mix(sand,alb,smoothstep(1.2,3.4,inl));alb*=mix(.45,1.,smoothstep(-.6,1.4,vL));rough=mix(.45,.97,smoothstep(-.4,1.8,vL));
    if(vL<0.){float d=smoothstep(0.,12.,-vL);vec3 bed=mix(vec3(.34,.28,.15),vec3(.02,.09,.10),d);float ca=pow(1.-abs(nz(p*.021+uT*.006).b-nz(p*.024-uT*.005+.3).b),7.)*(1.-d);alb=bed*(.8+.4*nC.g)+vec3(.18,.18,.10)*ca*.7;}
    bump=mix(.3,.42,smoothstep(1.,5.,vL));
    if(cut){ // Dünensand, darunter bunte Sandsteinbänke
      float d=tf+(nB.g-.5)*1.1,y=vWP.y+(nA.r-.5)*2.4+sin(p.x*.05)*.5,b=y*.34,ib=floor(b);vec3 c=mix(vec3(.46,.20,.09),vec3(.66,.38,.19),h21(vec2(ib,3.7)));
      c=mix(c,vec3(.78,.56,.34),step(.72,h21(vec2(ib,9.1)))*.8)*(.84+.26*smoothstep(0.,.25,fract(b))-.12*nC.g);alb=mix(mix(vec3(.66,.45,.24),vec3(.74,.55,.32),smoothstep(.4,.6,fract(y*1.7+p.x*.03))),c,smoothstep(1.2,1.9,d));bump=.35;rough=.95;
      if(vWP.y<-10.5){alb=vec3(.030,.020,.013);rough=.4;bump=.02;}}`},
  table:{env:.7,s:`
    // Travertinplatte mit Bronzeintarsien
    vec4 a=nz(p*.0021),b=nz(vec2(p.x*.0035,p.y*.024)),c=nz(p*.03);float ve=smoothstep(.45,.75,b.r*.6+a.g*.5);
    alb=mix(vec3(.165,.105,.066),vec3(.30,.205,.135),ve);alb=mix(alb,vec3(.10,.058,.036),smoothstep(.66,.85,b.g*.6+c.g*.4)*.8);float pit=smoothstep(.80,.92,nz(p*.055).g);alb*=1.-.6*pit;rough=.38+.35*pit+.1*c.r;nm=vec2(c.r-.5,c.g-.5)*.03;
    vec2 s=p/420.;vec2 sf=abs(fract(s)-.5);float jo=min(.5-sf.x,.5-sf.y)*420.;alb*=mix(.35,1.,smoothstep(.4,2.2,jo));
    // Bandornament
    float bd=smoothstep(24.,24.6,de)*(1.-smoothstep(58.,58.6,de));vec2 q=vec2((abs(wN.x)>.5?p.y:(abs(p.x-hc.x)/hs.x>abs(p.y-hc.y)/hs.y?p.y:p.x)),de-41.);float tr=abs(fract(q.x/34.)-.5)*34.;float zig=1.-smoothstep(.9,1.7,abs(abs(q.y)-tr*.75+2.));float ln=(smoothstep(24.,24.6,de)-smoothstep(26.2,26.8,de))+(smoothstep(56.,56.6,de)-smoothstep(58.2,58.8,de));float br=clamp(ln+zig*bd*step(abs(q.y),14.),0.,1.);
    alb=mix(alb,alb*.55,bd*(1.-br));alb=mix(alb,vec3(.46,.27,.085),br);metal=br;rough=mix(rough,.30,br);alb*=mix(.45,1.,smoothstep(0.,14.,de));`},
  dress(P){const{r,area,d}=P,O=(x,y,k,s)=>P.occ(x,y,k,s);
    if(P.t.t){const c=P.find(3.4,9,80);if(c){P.put('chest',c[0],c[1],{ry:r()*6.3,s:1.15});O(...c,3,.5);P.light(c[0],c[1],'#ffc46a',9,.4)}}
    if(d.l){P.put('lighthouse',46,46,{ry:.8});O(46,46,6,.6);P.light(46,46,'#ffb866',16,.5)}
    else if(area){const v=r();
      if(area>2&&v<.30){const c=P.find(12.5,14,90);if(c){P.put('pyramid',c[0],c[1],{ry:.18,s:1});O(...c,11,.5);const e=P.find(5,12,30,[c[0],c[1],24]);if(e){P.put('pyramid',e[0],e[1],{ry:.18,s:.46});O(...e,5,.5)}}}
      else if(area>1&&v<.52){const c=P.find(10,13,90);if(c){P.put('temple',c[0],c[1],{ry:(r()*4|0)*Math.PI/2,s:.95});O(...c,8,.5);const e=P.find(2,8,20,[c[0],c[1],16]);if(e)P.put('obelisk',...e,{s:.8})}}
      else if(area>1&&v<.80){for(let i=0;i<(area>2?2:1);i++){const c=P.find(9.5,11,80);if(c){const s=.72+r()*.42;P.put('mesa',c[0],c[1],{ry:r()*6.3,s,sy:s*(.8+r()*.5)});O(...c,9*s,.55)}}}
      else{const c=P.find(7.5,10,70);if(c){P.put('arch',c[0],c[1],{ry:r()*6.3,s:.85});O(...c,6,.4)}}
      // Dorf am Wegende
      const h=P.dockEnd||null,n=2+area*2;let first=null;for(let i=0;i<n;i++){const c=P.find(2.9,6.5,40,first?[first[0],first[1],13]:h?[h[0],h[1],16]:null);if(!c)continue;first=first||c;P.put('house'+(r()*3|0),c[0],c[1],{ry:(r()*4|0)*Math.PI/2+(r()-.5)*.3,s:.92+r()*.25,k:.88+r()*.2});O(...c,3,.5);if(r()<.5)P.light(c[0],c[1],'#ffa550',6,.45)}
      if(first&&area>1&&r()<.7){const c=P.find(1.6,7,30,[first[0],first[1],11]);if(c){P.put('minaret',c[0],c[1],{ry:r(),s:.9});O(...c,1.8,.5)}}
      if(r()<.5){const c=P.find(2.6,8,30);if(c){for(let i=0;i<3;i++){const a=r()*6.3;P.put('tent',c[0]+Math.sin(a+i*2.1)*3.4,c[1]+Math.cos(a+i*2.1)*3.4,{ry:r()*6,s:.8+r()*.3})}P.light(c[0],c[1],'#ff9a4a',9,.8);O(...c,3.6,.3)}}
      for(let i=0;i<1+area;i++){const c=P.find(1.6,8,20);if(c){const a=r()*6.3;for(let j=0;j<3;j++)P.put('camel',c[0]+Math.sin(a)*j*2.3,c[1]+Math.cos(a)*j*2.3,{ry:a+(r()-.5)*.3,s:.72})}}}
    // Palmenhaine entlang der Ufer
    P.scatter(4.2,2,.8,(x,y,X,Z)=>{const l=P.l(x,y);return l<11?clamp(fbm(X*.032+2,Z*.032,3)*3-1.05)*.9:.02},(x,y,a)=>{const q=r();P.put(q<.72?'palm':q<.85?'acacia':'scrub',x,y,{ry:r()*6.3,s:q<.72?.68+a*.4:.7+a*.4,k:.85+r()*.3});O(x,y,1.6,.32)});
    P.scatter(9.5,8,.7,()=>.24,(x,y,a)=>P.put(r()<.3?'acacia':'scrub',x,y,{ry:r()*6.3,s:.6+a*.6}));
    P.scatter(13,-1,1.4,()=>.36,(x,y,a)=>{P.put('rock',x,y,{ry:r()*6.3,s:.5+a*.8});O(x,y,1.6,.35)})}});
