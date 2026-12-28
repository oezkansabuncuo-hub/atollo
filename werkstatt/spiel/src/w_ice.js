/* =====================================================================
   WELT 3 — EISWELT: Gletscher, verschneite Tannen, warme Fenster
   ===================================================================== */
{
const M=(n,f,o)=>model('ice',n,f,o),RK=rockC('#39424c','#7e8a95',null,.6,.8),WD=['#3a2618','#6d4a30'],snow='#e6edf5';
// Nadelbaum: gezackte, hängende Astkränze, Schnee legt der Shader auf
const fir=(k,l,h,r,cols,tiers,o={})=>{const n=l>1?5:l?7:11,a0=k.r()*6;if(l<2)k.tube([[0,-.5,0],[0,h*.4,0]],[.26,.16],l?4:6,{c:o.bark||['#2a1d14','#4f3a28']});
  for(let t=0;t<tiers;t++){const f=t/tiers,y=h*(.14+.86*f)-.2,R=r*Math.pow(1-f,.82)+.12,H=h*.86/tiers*1.75,lo=lin3(cols[0]),hi=lin3(cols[1]),P=[],Nn=[];
    for(let i=0;i<n*2;i++){const p=q=>{const s=q%2?.62:1,a=a0+t*.7+q/(n*2)*TAU;return[Math.cos(a)*R*s,y-(q%2?0:R*.30),Math.sin(a)*R*s]},A=p(i),B=p((i+1)%(n*2)),C=[0,y+H,0];P.push(...C,...B,...A);if(!l)P.push(0,y+H*.12,0,...A,...B)}
    k.add({p:new Float32Array(P),n:null},{flat:true,c:(x,yy,z,nx,ny)=>mix3(lo,hi,clamp(.35+.5*Math.hypot(x,z)/R+.25*ny)),m:[.92,0,0,.42]})}};
M('fir_a',(k,l)=>fir(k,l,9.6,2.5,['#1d3a30','#4a7360'],l>1?3:l?4:7),{l3:1});
M('fir_b',(k,l)=>fir(k,l,7,2.15,['#1f3f33','#527a64'],l>1?2:l?4:6),{l3:1});
M('fir_c',(k,l)=>fir(k,l,4.4,1.5,['#244437','#5a836c'],l>1?2:l?3:5),{l3:1});
M('rock',(k,l)=>{k.blob({y:.35,sx:1.6,sy:1.15,sz:1.3,c:RK,m:[.9],lo:l,k:.36,f:1.2,flat:true});if(!l){k.blob({x:1.4,y:.1,z:.5,s:.8,c:RK,m:[.9],k:.36,f:1.3,flat:true});k.blob({x:-1.1,y:0,z:-.7,s:.55,c:RK,m:[.9],k:.34,flat:true})}});
// Schroffer Gipfel mit Graten, Rinnen und Schneefeldern
const massif=(k,l,o)=>{const R=l?15:34,P=[],S=(i,j)=>{const x=(i/R)*2-1,z=(j/R)*2-1,e=Math.max(Math.abs(x),Math.abs(z)),d=Math.hypot(x,z)||1e-6,q=e/d,X=x*q,Z=z*q;let y=0;for(const p of o.pk){const r=Math.hypot(X-p[0],Z-p[1])/p[3];y=Math.max(y,p[2]*Math.max(0,1-r))}
    const rd=ridge(X*2.1+o.s,Z*2.1+o.s*2,5);y=y*(.52+.78*rd)+rd*.10*(1-e);y*=sm((1-e)*2.2);return[X*o.w*(1+(fbm(X*2+o.s,Z*2,2)-.5)*.3),-1.4+y*o.h,Z*o.w*.9*(1+(fbm(X*2,Z*2+o.s,2)-.5)*.3)]};
  for(let i=0;i<R;i++)for(let j=0;j<R;j++){const a=S(i,j),b=S(i+1,j),c=S(i,j+1),e=S(i+1,j+1);if((i+j)%2)P.push(...a,...c,...b,...b,...c,...e);else P.push(...a,...c,...e,...a,...e,...b)}
  k.add({p:new Float32Array(P),n:null},{flat:true,c:o.c,m:[.88]})};
const pkC=(lo,hi,sn,h)=>{const A=lin3(lo),B=lin3(hi),W0=lin3(sn);return(x,y,z,nx,ny)=>{const v=fbm(x*.55,z*.55+y*.4,4);return mix3(mix3(A,B,clamp(v*1.8-.4)),W0,sm((ny-.60+(v-.5)*.5+clamp(y/h)*.34)/.12))}};
M('peak',(k,l)=>massif(k,l,{s:3,w:13,h:23,pk:[[-.12,-.05,1,1.05],[.42,.22,.72,.8],[-.46,.36,.6,.75]],c:pkC('#28303a','#6f7b88','#dfe8f2',26)}));
M('peak2',(k,l)=>massif(k,l,{s:11,w:12,h:19,pk:[[.2,.1,1,1],[-.35,-.25,.85,.85],[.1,-.5,.55,.7]],c:pkC('#28303a','#6f7b88','#dfe8f2',22)}));
// Blockhütte mit Schneedach und warmem Licht
M('lodge',(k,l)=>{const w=3.6,d=2.7;if(l)k.add('box',{y:-.3,sx:w,sy:2.2,sz:d,c:WD});else for(let i=0;i<6;i++){for(const s of[-1,1]){k.add('tub6',{x:-w/2-.18,z:s*d/2,y:.02+i*.33,sx:.18,sy:w+.36,sz:.18,rz:-Math.PI/2,c:WD});k.add('tub6',{x:s*w/2,z:-d/2-.18,y:.18+i*.33,sx:.18,sy:d+.36,sz:.18,rx:Math.PI/2,c:WD})}}if(!l)k.add('box',{y:-.2,sx:w-.1,sy:2.2,sz:d-.1,c:'#4b3221'});
  k.add('gable',{y:1.95,sx:d+.02,sy:1.35,sz:w-.05,ry:Math.PI/2,c:WD});for(const s of[-1,1]){k.add('box',{y:2.0,z:s*.92,sx:w+1,sy:.16,sz:2.15,rx:s*.62,x:0,c:'#50392a',m:[.9]});k.add('box',{y:2.16,z:s*.92,sx:w+1.05,sy:.26,sz:2.2,rx:s*.62,c:snow,m:[.75]})}
  k.add('box',{y:.0,z:d/2+.08,x:-.6,sx:.62,sy:1.35,sz:.12,c:'#21140c'});for(const x of[.55,1.25])k.add('box',{y:.75,z:d/2+.12,x,sx:.45,sy:.55,sz:.1,c:'#ffb45a',m:[.5,0,4.5]});k.add('box',{y:.75,x:w/2+.12,sx:.1,sy:.55,sz:.5,c:'#ffb45a',m:[.5,0,4.5]});k.bbox(.55,1.9,.55,.05,{x:1,z:-.4,y:2,c:RK});k.add('box',{x:1,z:-.4,y:3.85,sx:.62,sy:.14,sz:.62,c:snow})});
M('stave',(k,l)=>{// Stabkirche mit gestaffelten Dächern
  const c=WD,ro=(y,w,h,d)=>{k.add('gable',{y,sx:w,sy:h,sz:d,c:['#241a14','#3f3024']});if(!l)for(const s of[-1,1])k.add('box',{y:y+h*.5+.1,x:s*w*.25,sx:w*.62,sy:.16,sz:d+.1,rz:-s*Math.atan2(h,w*.5),c:snow})};
  k.add('box',{y:-.3,sx:5,sy:2.4,sz:6.4,c});ro(2,6.2,2,7);k.add('box',{y:3,sx:3.2,sy:2.2,sz:4.8,c});ro(5,4.1,2.2,5.4);k.add('box',{y:6.4,sx:1.6,sy:2.2,sz:1.6,c});k.add('hip',{y:8.4,sx:2.4,sy:4.2,sz:2.4,c:['#241a14','#3f3024']});k.add('cone4',{y:12.3,sx:.08,sy:1.2,sz:.08,c:'#d8a441',m:[.3,1]});k.add('box',{y:0,z:3.24,sx:1,sy:1.7,sz:.1,c:'#1a100a'});for(const s of[-1,1])for(const z of[-1.8,0,1.8])k.add('box',{x:s*2.52,z,y:.9,sx:.08,sy:.7,sz:.45,c:'#ffb45a',m:[.5,0,4]})});
M('crystal',(k,l)=>{for(let i=0;i<(l?4:9);i++){const a=k.r()*TAU,q=k.r()*1.8,h=2+k.r()*5*(1-q/2.4);k.add('cone6',{x:Math.cos(a)*q,z:Math.sin(a)*q,y:-.6,sx:.4+k.r()*.35,sy:h,sz:.4+k.r()*.35,rx:Math.sin(a)*q*.16,rz:-Math.cos(a)*q*.16,flat:true,c:['#4d8fb0','#cfeaf5'],m:[.12,0,.10]})}});
M('berg',(k,l)=>{k.blob({y:.2,sx:4.2,sy:3.4,sz:3.2,c:(x,y,z,nx,ny)=>mix3(lin3('#5fa3bf'),lin3('#eef6fb'),clamp(y*.24+ny*.4+.2)),m:[.3,0,.03],k:.55,f:1.1,flat:true,hi:!l})});
M('chest',chestM('#4a3524','#a9b7c2'));
// Palast aus Eis: hohe Kristallspitzen, goldene Bänder und ein warm erleuchtetes Tor
M('palast',(k,l)=>{const E=(x,y,z,nx,ny)=>mix3(lin3('#4f93bd'),lin3('#eff9ff'),clamp(y*.042+.34*Math.abs(nx)+.12)),m=[.12,0,.10,0],sp=(x,z,r,h,y0=.4,ry=0)=>{k.lathe([[r,y0],[r*.9,y0+h*.34],[r*1.02,y0+h*.36],[r*.62,y0+h*.66],[r*.70,y0+h*.68],[0,y0+h]],6,{x,z,ry,c:E,m,flat:true});k.lathe([[r*.96,y0+h*.335],[r*1.1,y0+h*.35],[r*.96,y0+h*.37]],6,{x,z,ry,c:GO,m:GOM,flat:true});k.add('cone6',{x,z,y:y0+h*.93,sx:r*.13,sy:h*.10,sz:r*.13,c:GO,m:GOM})};hof(k,l,['#6fa9cb','#dff1fb']);
  k.lathe([[8.2,.4],[7.9,3],[7.2,3.5],[0,3.5]],8,{ry:.39,c:E,m,flat:true});k.lathe([[7.86,2.9],[8.1,3.2],[7.3,3.65]],8,{ry:.39,c:GO,m:GOM,flat:true});
  sp(0,0,3.5,20,3.4);const n=l?4:6;for(let i=0;i<n;i++){const a=(i+.5)/n*TAU;sp(Math.sin(a)*5.6,Math.cos(a)*5.6,1.7,i%2?8.6:11.4,3.4,a)}
  k.add('box',{y:.5,z:7.62,sx:2.6,sy:3.3,sz:.5,c:'#ffc877',m:[.5,0,2.6]});k.add('gable',{y:3.8,z:7.62,sx:3.1,sy:1.7,sz:.55,c:GO,m:GOM});if(!l)for(const s of[-1,1])k.lathe([[.8,.4],[.7,3.6],[.95,3.9],[0,6]],6,{x:s*2.4,z:7.7,c:E,m,flat:true})});
// Rasthaus: Blockhütte mit Schneedach und rauchendem Schornstein
M('gasthaus',(k,l)=>{pfahl(k,l,WD);if(l)k.add('box',{y:5.7,z:-.5,sx:6,sy:3,sz:4.4,c:WD});else{for(let i=0;i<7;i++){for(const s of[-1,1]){k.add('tub6',{x:-3.3,z:-.5+s*2.1,y:5.95+i*.42,sx:.24,sy:6.6,sz:.24,rz:-Math.PI/2,c:WD});k.add('tub6',{x:s*2.9,z:-2.9,y:6.1+i*.42,sx:.24,sy:4.9,sz:.24,rx:Math.PI/2,c:WD})}}k.add('box',{y:5.7,z:-.5,sx:5.7,sy:3,sz:4.1,c:'#4b3221'})}
  k.add('gable',{y:8.5,z:-.5,sx:7,sy:3.1,sz:7.4,ry:Math.PI/2,c:WD,m:[.95]});k.add('gable',{y:8.85,z:-.5,sx:7.4,sy:3.2,sz:7.1,ry:Math.PI/2,c:snow,m:[.85]});k.bbox(1.1,3.2,1.1,.1,{x:-1.9,z:-1.4,y:9.4,c:RK});k.add('box',{x:-1.9,z:-1.4,y:12.5,sx:1.25,sy:.3,sz:1.25,c:snow});
  k.add('box',{y:5.75,z:1.72,sx:1.3,sy:2.1,sz:.12,c:'#ffbf6e',m:[.6,0,2.6]});for(const s of[-1,1])k.add('box',{x:s*2,y:6.7,z:1.72,sx:1,sy:1,sz:.12,c:'#ffbf6e',m:[.6,0,2.6]});fenster(k,-3.18,6.7,'#ffbf6e',2.6);schild(k,l,3.7,3.2,'#ffc87a',4.2)});
M('fire',(k,l)=>{for(let i=0;i<5;i++)k.add('tub5',{y:.05,sx:.11,sy:1.4,sz:.11,rx:Math.PI/2-.3,ry:i*1.25,c:'#2a1c12'});k.add('cone6',{y:.2,sx:.42,sy:1.2,sz:.42,c:'#ff8a2a',m:[.5,0,7]});k.add('cone6',{y:.2,sx:.22,sy:.8,sz:.22,c:'#ffd98a',m:[.5,0,9]})},{small:1,cast:false});
M('lighthouse',(k,l)=>{k.lathe([[4.2,-1],[3.9,.8],[3,1.2],[2.35,8.5],[1.9,15.4],[2.8,16],[2.8,16.5],[0,16.5]],l?8:18,{c:(x,y)=>lin3(Math.floor((y+1)/3.6)%2?'#8c2f2a':'#e7ebef'),m:[.6]});k.add('cyl12',{y:16.5,sx:1.35,sy:2.6,sz:1.35,c:'#7fa3b5',m:[.1,.2]});k.add('ico1',{y:17.7,s:.75,c:'#ffd9a0',m:[.5,0,8]});k.add('cone12',{y:19,sx:2,sy:1.9,sz:2,c:'#2b333d',m:[.4,.6]});if(!l)for(let i=0;i<14;i++){const a=i/14*TAU;k.add('box',{x:Math.cos(a)*2.65,z:Math.sin(a)*2.65,y:16.5,sx:.07,sy:.8,sz:.07,c:'#2b333d'})}k.add('box',{y:-.3,z:3.5,sx:1.2,sy:2.2,sz:.4,c:'#27180f'});k.bbox(4,2.6,3,.1,{x:4.4,z:-1.6,y:-.6,c:WD});k.add('gable',{x:4.4,z:-1.6,y:1.9,sx:3.6,sy:1.6,sz:4.4,ry:Math.PI/2,c:snow});k.add('box',{x:4.6,z:-.06,y:.3,sx:.6,sy:.7,sz:.1,c:'#ffb45a',m:[.5,0,4.5]})});
M('br_deck',(k,l)=>{for(let i=0;i<(l?1:4);i++)k.add('box',{z:l?0:-1.9+i*1.27,y:-.4,sx:9.8,sy:.45,sz:l?5:1.18,c:['#6e4c34','#835c40'][i%2],m:[.85,0,.003]});for(const s of[-1,1]){k.add('box',{x:s*4.7,y:1.55,sx:.32,sy:.32,sz:5.04,c:'#4a3323'});k.add('box',{x:s*4.7,y:.55,sx:.2,sy:.2,sz:5.04,c:'#4a3323'})}});
M('br_post',(k,l)=>{for(const s of[-1,1]){k.add('box',{x:s*4.7,y:-13,sx:.8,sy:15.2,sz:.8,c:['#241811','#523a29']});if(!l)k.add('box',{x:s*2.6,y:-4.8,sx:.4,sy:5.6,sz:.4,rz:s*.75,c:'#3d2a1d'})}k.add('box',{y:-1.3,sx:10.4,sy:.7,sz:.7,c:'#3d2a1d'})});
M('br_gate',(k,l)=>{for(const s of[-1,1]){k.add('box',{x:s*5.2,y:-3,sx:.9,sy:9.4,sz:.9,c:['#2b1d14','#5c4130']});k.add('box',{x:s*5.2,y:4.5,z:.8,sx:.6,sy:.9,sz:.6,c:'#ffb45a',m:[.5,0,5]});k.add('hip',{x:s*5.2,y:5.4,z:.8,sx:1.1,sy:.6,sz:1.1,c:snow})}k.add('box',{y:6.3,sx:11.6,sy:.5,sz:.8,c:'#4a3323'});k.add('box',{y:-.3,sx:10,sy:.5,sz:3,c:'#4d3525'})});
M('br_hub',(k,l)=>{k.lathe([[8.4,-14],[8.6,-.8],[9.4,-.4],[9.4,.2],[0,.2]],l?10:20,{c:RK});k.add('box',{y:.2,sx:.9,sy:6,sz:.9,c:'#4a3323'});k.add('box',{y:5.6,sx:1.3,sy:1.6,sz:1.3,c:'#ffb45a',m:[.5,0,5]});k.add('hip',{y:7.2,sx:2.3,sy:1.2,sz:2.3,c:snow})});
}
WORLDS.push({id:'ice',name:'Eiswelt',tag:'Blaue Stunde zwischen Gletschern',
  sunAz:-1.15,sunEl:.52,sunC:'#ffd2b0',sunI:2.6,hemi:['#8fb0dc','#5a6a86',1.35],envI:.95,snow:1,
  sky:{top:'#33507f',mid:'#b7a7b8',bot:'#3a4660',sun:'#ffcaa0',sk:12,k:.8,box:'#dfeaff',bk:1.5},
  back:['#070d1a','#2f4566','#0b1220','#ffb878',.5],aurora:.9,wind:.6,rough:4,em:1,
  post:{exp:1.08,sat:1.02,con:1.05,tint:[.97,1,1.05],lo:[.006,.010,.018],vig:.38,bloom:.42,thr:1.35},
  water:{shal:'#3f8ea6',deep:'#0b2c4a',rough:.07,wave:.22,foam:.35,ice:1,spd:.35,env:.6},
  relief:(X,Z)=>1.2+4.4*fbm(X*.022+2,Z*.022+7,3)+2.4*ridge(X*.032+4,Z*.032,3),
  glsl:{s:`
    float inl=vL+(nB.g-.5)*2.6,up=wN.y,sh=1.-vX.x;
    vec3 a0=vec3(.62,.72,.84),b0=vec3(.80,.87,.95);alb=mix(a0,b0,smoothstep(.3,.7,nA.r*.6+nB.g*.4));
    float dr=smoothstep(.55,.78,nA.g*.5+nB.r*.5);alb=mix(alb,vec3(.90,.94,.98),dr*.6);rough=mix(.72,.50,dr);
    alb=mix(alb,mix(vec3(.055,.068,.085),vec3(.17,.20,.235),nC.g),smoothstep(.84,.70,up+(nB.r-.5)*.16)*.95);
    alb=mix(alb,vec3(.20,.24,.27),smoothstep(.25,.8,sh)*.45);
    float tr=vX.y*(.55+.45*nC.r);alb=mix(alb,vec3(.42,.46,.52),tr*.75);
    // Gletscherkante: blankes, blaues Eis am Ufer
    float ic=smoothstep(3.8,1.2,inl);float cr=smoothstep(.86,.97,1.-abs(nz(p*.028).b-.28)*2.2);alb=mix(alb,mix(vec3(.26,.52,.66),vec3(.62,.82,.90),nB.r),ic*.85);alb=mix(alb,vec3(.86,.94,.98),cr*ic*.6);rough=mix(rough,.16,ic*.8);
    alb*=mix(.62,1.,smoothstep(-1.,1.6,vL));
    if(vL<0.){float d=smoothstep(0.,12.,-vL);alb=mix(vec3(.12,.30,.38),vec3(.010,.040,.075),d)*(.8+.4*nC.g);rough=.5;}
    // Glitzern
    float gl=step(.985,nz(p*.9+vViewPosition.xy*.004).a)*smoothstep(3.,6.,vL)*(1.-ic);emi+=vec3(.55,.65,.8)*gl*.5;
    bump=mix(.18,.34,smoothstep(1.,5.,vL));
    if(cut){ // Schneedecke, darunter Gletschereis mit Jahresschichten und Rissen, ganz unten Fels
      float d=tf+(nB.g-.5)*1.2,y=vWP.y+(nA.r-.5)*2.2,h=clamp((y+9.)/13.,0.,1.),sn=smoothstep(1.3,2.,d);alb=mix(vec3(.055,.20,.33),vec3(.42,.68,.80),h*h);
      alb=mix(alb,vec3(.72,.86,.93),smoothstep(.80,.97,fract(y*.36+nC.r*.25))*.55);alb=mix(alb,vec3(.80,.92,.98),smoothstep(.09,.02,nB.b)*smoothstep(.50,.66,nA.g)*.55);alb=mix(vec3(.80,.87,.95),alb,sn);
      alb=mix(vec3(.050,.056,.070)*(.8+.5*nC.g),alb,smoothstep(-8.4,-7.4,y));rough=mix(.75,.22,sn);bump=.22;
      if(vWP.y<-10.5){alb=vec3(.020,.022,.026);rough=.4;bump=.02;}}`},
  table:{env:.7,s:`
    // Schieferplatte mit Raureif am Rand und Silberlinie
    vec4 a=nz(p*.0030),b=nz(vec2(p.x*.006+a.r*.4,p.y*.019)),c=nz(p*.041);float la=smoothstep(.42,.62,b.r*.6+a.g*.4);
    alb=mix(vec3(.026,.031,.039),vec3(.042,.049,.060),la)*(.8+.4*c.g);rough=.48-.06*la+.10*c.r;nm=vec2(b.g-.5+(c.r-.5)*.5,c.g-.5)*.07;
    float fr=smoothstep(130.,0.,de+(a.g-.5)*150.)*smoothstep(.35,.7,c.g*.6+nz(p*.12).g*.5);alb=mix(alb,vec3(.55,.64,.74),fr*.75);rough=mix(rough,.8,fr);
    float br=smoothstep(27.,27.6,de)*(1.-smoothstep(31.,31.6,de));alb=mix(alb,vec3(.55,.60,.66),br);metal=br;rough=mix(rough,.25,br);alb*=mix(.5,1.,smoothstep(0.,14.,de));`},
  dress(P){const{r,area,d}=P,O=(x,y,k,s)=>P.occ(x,y,k,s);
    if(P.t.t){const c=P.find(3.4,9,80);if(c){P.put('chest',c[0],c[1],{ry:r()*6.3,s:1.15});O(...c,3,.5);P.light(c[0],c[1],'#ffc46a',9,.6)}}
    if(d.l){P.put('lighthouse',46,46,{ry:.8});O(46,46,5,.5);P.light(46,46,'#ffb866',18,.7)}
    else if(area){const v=r();
      if(area>1&&v<.56){const n=area>2?2:1;for(let i=0;i<n;i++){const c=P.find(9.5,11,90);if(c){const s=.72+r()*.36;P.put(r()<.5?'peak':'peak2',c[0],c[1],{ry:r()*6.3,s,sy:s*(.85+r()*.35)});O(...c,10*s,.3)}}}
      else if(area>1&&v<.76){const c=P.find(6.5,11,70);if(c){P.put('stave',c[0],c[1],{ry:(r()*4|0)*Math.PI/2+.2,s:.95});O(...c,5,.5);P.light(c[0],c[1],'#ffa550',14,1.2)}}
      else{const c=P.find(3.5,9,50);if(c){P.put('crystal',c[0],c[1],{ry:r()*6,s:1});O(...c,2.6,.3)}}
      const h=P.dockEnd;let first=null;for(let i=0;i<1+area;i++){const c=P.find(3.2,7,40,first?[first[0],first[1],14]:h?[h[0],h[1],17]:null);if(!c)continue;first=first||c;P.put('lodge',c[0],c[1],{ry:r()*6.3,s:.92+r()*.2});O(...c,3,.45);P.light(c[0],c[1],'#ff9c48',10,1.3)}
      if(first&&r()<.6){const c=P.find(1.4,6,20,[first[0],first[1],9]);if(c){P.put('fire',c[0],c[1],{s:1});P.light(c[0],c[1],'#ff8a30',11,2);P.fx.push({k:'smoke',p:[c[0],P.hq(...c)+1.5,c[1]],s:.8})}}}
    P.scatter(4.1,4.4,.9,(x,y,X,Z)=>clamp(fbm(X*.028+5,Z*.028+1,3)*3-1.02)*(P.hq(x,y)>15?.4:1),(x,y,a)=>{const q=r();P.put(q<.45?'fir_a':q<.8?'fir_b':'fir_c',x,y,{ry:r()*6.3,s:.66+a*.44,sy:(.66+a*.44)*(.92+r()*.3),k:.8+r()*.4});O(x,y,1.9,.30)});
    P.scatter(11,2,1,()=>.35,(x,y,a)=>{P.put('rock',x,y,{ry:r()*6.3,s:.55+a*.8});O(x,y,1.7,.3)});
    if(!d.r.length&&(d.w.length))P.scatter(24,-60,2,(x,y)=>P.l(x,y)<-9&&Math.min(x,y,100-x,100-y)>12?.5:0,(x,y,a)=>P.put('berg',x,y,{abs:0,ry:r()*6.3,s:.45+a*.55}))}});
