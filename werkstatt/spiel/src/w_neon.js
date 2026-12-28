/* =====================================================================
   WELT 5 — NEONSTADT: schwarze Stadt im Regen, Neon nur als Akzent
   Hauptstraßen tragen cyanfarbene Lichtspuren, Nebenstraßen orange,
   dazwischen leuchtet Dunst in Blaugrün und Violett.
   Straßen, Häuserblöcke und Viertel stehen in Weltkoordinaten fest,
   deshalb laufen sie über alle Karten hinweg durch.
   ===================================================================== */
{
// Leitfarben der Viertel (Türme, Nachtmarkt, Wohnen, Hafen, Park) und die dunklen Töne der Stadt
const VIERTEL=['#2fb4d8','#e03a9a','#e8a860','#ff8a30','#3fc0a0'],BODEN=['#14171d','#17141b','#16181d','#15181b','#0f1614'];
const[KT,KM,KW,KH,KP]=VIERTEL,S2='#5a52f0',WE='#eaf6ff',BR='#d88a3c',B1='#1b1f27',B2='#22262f',B3='#2a2f3a',DACH='#2a2f39',DK='#1c2130',ST='#5a637c',RO='#ff3b3b';
const LAUB=['#10201d','#25483f'],LAUB2=['#1a1a28','#3a3658'],PLANE=['#5a2140','#6a4020','#1c4652','#33285a'];
const NEON=.34; // so viele Häuser haben ihr Neon an. Welche das sind, entscheidet ihr Standort, im Shader genauso wie hier
const M=(n,f,o)=>model('neon',n,f,o),LX=e=>100+e;                                         // Leuchtwert ab 100: brennt nur, wenn das Haus Neon hat
const F=(k,x,y,z,w,h,d,t,c=B1)=>{k.add('box',{x,y,z,sx:w,sy:h,sz:d,c,m:[.36,.20,-t,0]});k.add('box',{x,y:y+h,z,sx:w-.7,sy:.14,sz:d-.7,c:DACH,m:[.7,.05]})}; // Baukörper mit Fenstern und Dachplatte
const S=(k,x,y,z,w,h,d,c=DK,m=[.5,.4])=>k.add('box',{x,y,z,sx:w,sy:h,sz:d,c,m});                       // fester Körper
const L=(k,x,y,z,w,h,d,c,e=3)=>k.add('box',{x,y,z,sx:w,sy:h,sz:d,c,m:[.5,0,LX(e)]});                   // Lichtstreifen
const B=(k,x,y,z,w,h,side,c,e=1)=>k.add('box',{x,y,z,sx:side?.24:w,sy:h,sz:side?w:.24,c,m:[.4,0,-3-e,0]}); // Leuchttafel
const G=(k,x,y,z,w,h,c)=>k.add('box',{x,y,z,sx:w,sy:h,sz:.26,c,m:[.4,0,-9,0]});                         // große Bildwand
const ring=(k,x,y,z,w,d,c,e=3,t=.34)=>L(k,x,y-t-.1,z,w+.3,t,d+.3,c,e);                                 // Lichtkante rund um ein Dach, der Baukörper steckt darin
const dach=(k,l,x,y,z,w,d,n=3)=>{if(l)return;for(let i=0;i<n;i++)S(k,x+(k.r()-.5)*w*.6,y,z+(k.r()-.5)*d*.6,.8+k.r()*1.1,.5+k.r()*.9,.8+k.r()*1.1,ST);k.add('tub4',{x:x+w*.28,z:z-d*.25,y,sx:.09,sy:3.8,sz:.09,c:'#9aa2b4',m:[.4,.8]});k.add('ico0',{x:x+w*.28,z:z-d*.25,y:y+3.8,s:.24,c:RO,m:[.5,0,6]})};
const reif=(k,l,r,y,c,e=3,t=.26,x=0,z=0)=>k.lathe([[r,y],[r+t,y+t*.6],[r,y+t*1.2]],l?10:22,{x,z,c,m:[.5,0,LX(e)]});

/* ---- Türme ---- */
M('t1',(k,l)=>{F(k,0,-.6,0,9.4,12,9.4,1,B1);F(k,.4,11.4,-.3,7.2,8.6,7.2,1,B2);F(k,.8,20,-.6,4.6,5.4,4.6,3,B3);ring(k,0,11.4,0,9.4,9.4,KT);ring(k,.4,20,-.3,7.2,7.2,KT);ring(k,.8,25.4,-.6,4.6,4.6,WE,2.6);G(k,1.2,1.6,4.84,5.6,9,'#d02a8a');dach(k,l,.8,25.4,-.6,4,4,1)});
M('t2',(k,l)=>{F(k,-2.6,-.6,0,4.5,23,9.2,2,B2);F(k,2.8,-.6,-.6,4.3,16.6,7.8,2,B1);S(k,.2,11.4,-.4,3,1.3,3.2,ST);ring(k,-2.6,22.4,0,4.5,9.2,KT);ring(k,2.8,16,-.6,4.3,7.8,S2);{for(const s of[-1,1])L(k,-2.6+s*2.2,0,4.66,.22,22,.2,KT,2.6);G(k,-2.6,7,4.76,3.6,13,'#4a3af0')}dach(k,l,-2.6,22.4,0,4,8,2)});
M('t3',(k,l)=>{k.add('box',{y:-.6,sx:9.2,sy:21,sz:9.2,c:B2,m:[.3,.4,-1,0],d:(x,y,z)=>[x*(1-.36*y),y*(1+(x>0?.14:0)),z*(1-.36*y)]});for(const a of[-1,1])for(const b of[-1,1])k.tube([[a*4.6,-.4,b*4.6],[a*2.95,20.4+(a>0?2.9:0),b*2.95]],.16,4,{c:KT,m:[.5,0,LX(3)]});B(k,0,7.6,4.06,4.4,5,0,S2)});
M('t4',(k,l)=>{k.add('cyl8',{y:-.6,sx:4.8,sy:16,sz:4.8,ry:.393,c:B1,m:[.3,.4,-3,0]});k.add('cyl8',{y:15.4,sx:3.4,sy:5,sz:3.4,ry:.393,c:B3,m:[.3,.4,-1,0]});k.add('dome12',{y:20.4,sx:3.1,sy:1.8,sz:3.1,c:KP,m:[.15,.2,LX(.7)]});for(const y of [5,10,15])k.lathe([[4.8,y],[5.1,y+.2],[4.8,y+.4]],8,{c:KT,m:[.5,0,LX(2.8)]})});
// Lichtnadel: schlank, mit leuchtenden Rippen
M('nadel',(k,l)=>{k.lathe([[4.6,-.6],[4.2,1],[2.6,9],[1.5,21],[.5,31],[0,33]],8,{c:[B1,B3],m:[.24,.5,-1,0],flat:true});for(let i=0;i<(4);i++){const a=i/(4)*TAU+.4;k.tube([[Math.sin(a)*4.6,0,Math.cos(a)*4.6],[Math.sin(a)*2.75,9,Math.cos(a)*2.75],[Math.sin(a)*1.6,21,Math.cos(a)*1.6],[0,33.6,0]],[.2,.17,.12],4,{c:i%2?WE:KT,m:[.5,0,LX(3.2)]})}});
// Ringturm: Säule mit schwebenden Lichtringen
M('ringt',(k,l)=>{k.add('cyl12',{y:-.6,sx:3.3,sy:21,sz:3.3,c:B2,m:[.28,.4,-1,0]});k.add('cyl12',{y:-.6,sx:4.7,sy:3.4,sz:4.7,c:B1,m:[.4,.4]});for(let i=0;i<(3);i++){const y=7+i*5.4,r=4.9-i*.45;k.lathe([[r,y],[r+.5,y+.35],[r,y+.7],[r-.3,y+.35]],l?10:22,{c:i===1?S2:KT,m:[.4,0,LX(2.8)]})}k.add('dome12',{y:20.4,sx:3.3,sy:1.5,sz:3.3,c:B3,m:[.2,.5]});reif(k,l,3.2,20.2,WE,2.4)});
// Torhaus: zwei Beine, oben verbunden
M('tor',(k,l)=>{for(const s of[-1,1])F(k,s*3.3,-.6,0,2.8,15,8.6,1,B1);F(k,0,14.4,0,9.4,5.2,8.6,2,B3);ring(k,0,19.6,0,9.4,8.6,KT);L(k,0,14.1,0,9.6,.3,8.8,S2,2.4);{L(k,0,-.1,0,3.4,.14,8.6,KT,1.2);G(k,0,14.9,4.44,8.2,4.2,'#e0407a')}dach(k,l,0,19.6,0,8,7,2)});
// Datenpyramide: gestuft, jede Stufe mit Lichtkante
M('pyra',(k,l)=>{const n=5;for(let i=0;i<n;i++){const w=9.4-i*8.4/n,h=13/n;F(k,0,-.6+i*h,0,w,h,w,3,i%2?B2:B1);ring(k,0,-.6+(i+1)*h,0,w,w,i%2?S2:KT,2.6)}k.add('hip',{y:12.4,sx:1.6,sy:2.2,sz:1.6,c:KT,m:[.4,0,LX(2)]})});

/* ---- Wohnen ---- */
M('m1',(k,l)=>{F(k,0,-.6,0,9.4,8.6,9.4,2,B2);F(k,-1.8,8,-1.6,5.2,3.8,5.6,1,B3);ring(k,0,8,0,9.4,9.4,KW,1.8);{G(k,-1.6,1.4,4.84,5.2,5.6,'#2a9ad0');L(k,0,.8,4.8,9.4,.2,.2,KW,2.4)}dach(k,l,-1.6,11.8,-1.6,4,4,2)});
M('m2',(k,l)=>{F(k,-2.4,-.6,0,4.8,11,9.2,1,B1);F(k,2.4,-.6,-2.1,4.4,6.8,5,3,B3);S(k,2.4,6.2,-2.1,4.5,.3,5.1,ST);if(!l)for(let i=0;i<4;i++)k.blob({x:1.2+i%3*1.3,z:-3.4+(i>>1)*1.6,y:6.8,s:.85,c:LAUB,m:[.9],lo:1});ring(k,-2.4,10.4,0,4.8,9.2,KW,2);B(k,2.4,1.1,2.4,3.4,2.4,0,KM);dach(k,l,-2.4,10.4,-1,4,6,2)});
M('m3',(k,l)=>{// gestapelte Wohnmodule
  const n=l?8:12,s=12/n;S(k,0,-.6,0,3,13.6,3,DK);for(let i=0;i<n;i++){const a=(i*1.9)%4|0,y=.1+i*1.08*s;F(k,[-2.2,2.2,.6,-.6][a],y,[.7,-.7,2.2,-2.2][a],4.3,1.8*Math.min(1.5,s),4,3,[B1,B3,B2][i%3]);if(l<2&&i%3===1)L(k,[-2.2,2.2,.6,-.6][a],y+1.6*Math.min(1.5,s),[.7,-.7,2.2,-2.2][a],4.4,.16,4.1,i%2?KW:KT,1.8)}});
// Terrassenhaus mit begrünten Stufen
M('terra',(k,l)=>{for(let i=0;i<4;i++){const h=2.8;F(k,0,-.6+i*h,-1.05*i,9.4,h,9.2-2.1*i,2,i%2?B3:B2);k.add('box',{y:-.6+(i+1)*h,z:4.0-2.1*i,sx:9,sy:.55,sz:1,c:LAUB,m:[.9]})}L(k,0,.4,4.66,9.2,.2,.14,KW,2);ring(k,0,10.6,-3.15,9.4,2.9,KW,2)});
// Wabenhaus
M('wabe',(k,l)=>{const P=[[0,0,9],[4.1,-2.4,6.4],[-4.1,2.4,5.2]];P.forEach(([x,z,h],i)=>{k.add('cyl6',{x:x*.62,z:z*.62,y:-.6,sx:2.9,sy:h,sz:2.9,c:[B3,B1,B2][i],m:[.36,.3,-3,0]});k.lathe([[2.95,h-.95],[3.2,h-.78],[2.95,h-.6]],6,{x:x*.62,z:z*.62,ry:0,c:[KW,KT,S2][i],m:[.5,0,LX(2.2)]})})});

/* ---- Nachtmarkt ---- */
M('markt',(k,l)=>{S(k,0,-.6,0,9.2,.9,9.2,B1,[.7,.1]);const C=PLANE;for(let i=0;i<4;i++){const x=(i%2-.5)*4.6,z=((i>>1)-.5)*4.6;S(k,x,.2,z,3.4,1.9,2.6,B2,[.7,.1]);k.add('hip',{x,y:2.4,z,sx:4.4,sy:1.5,sz:3.8,c:C[i],m:[.7,0,.10]});L(k,x,1.5,z+1.4,3,.3,.16,'#ffd9a0',2.8)}if(!l){for(const s of[-1,1])k.tube([[-4.4,3.6,s*4.4],[0,2.9,s*4.4],[4.4,3.6,s*4.4]],.06,3,{c:'#9aa2b4'});for(let i=0;i<7;i++)k.add('ico0',{x:-3.9+i*1.3,y:2.9,z:4.4,s:.32,c:C[i%4],m:[.5,0,2.6]})}});
M('l1',(k,l)=>{F(k,0,-.6,0,9.2,4,8.4,3,B1);S(k,0,3.4,0,9.5,.35,8.7,ST);for(let i=0;i<4;i++)k.add('box',{x:-3.5+i*2.35,y:1.8,z:4.8,sx:2.1,sy:.16,sz:1.8,rx:.3,c:PLANE[i],m:[.7,0,.10]});B(k,-2.2,3.7,1.2,3.8,2.6,0,KM,1.2);B(k,2.6,3.7,-1,2.4,3.6,0,KT);dach(k,l,1,3.7,-1.4,7,5,2)});
M('l2',(k,l)=>{F(k,-2.2,-.6,-1.6,4.6,5.4,5.6,1,B2);F(k,2.4,-.6,1,4.1,3.2,6.6,3,B3);ring(k,-2.2,4.8,-1.6,4.6,5.6,S2,2.4);B(k,-2.2,2,1.32,3,2.4,0,KM,1.2);L(k,2.4,2.2,4.36,4,.2,.16,KW,2.6);dach(k,l,-2.2,4.8,-1.6,4,4,1)});
// Schildermast: ein Pfahl voller Leuchttafeln
M('mast',(k,l)=>{S(k,0,-.4,0,.5,13,.5,'#6a7288',[.4,.7]);const C=[KM,KT,KW,S2,KP];for(let i=0;i<(5);i++)B(k,(i%2?1:-1)*1.2,2.6+i*2,i%3?.2:-.2,2.3,1.6,0,C[i],1.1);S(k,0,-.5,0,2,.8,2,DK)},{small:1});
// Leuchtwand: freistehende Bildtafel
M('wand',(k,l)=>{for(const s of[-1,1])S(k,s*3.4,-.4,0,.5,5,.5,'#6a7288',[.4,.7]);S(k,0,3.6,-.2,9,6.2,.5,DK);G(k,0,3.9,.2,8.4,5.6,'#d02a8a');L(k,0,9.7,-.1,9.2,.24,.7,KT,2.4)});
// Riesenrad
M('rad',(k,l)=>{const n=12;S(k,0,-.6,0,12,1.2,7,B1);for(const z of[-1.6,1.6])for(const s of[-1,1])k.tube([[s*5,.2,z*1.5],[0,11.5,z]],.3,4,{c:'#8a93a8',m:[.4,.7]});
  for(const z of[-.7,.7]){k.add({p:new Float32Array(Array.from({length:l?16:32},(_,i)=>{const m=l?16:32,a=i/m*TAU,b=(i+1)/m*TAU,R=9.6,r=9.1,q=(w,s)=>[Math.sin(w)*s,11.5+Math.cos(w)*s,z];return[...q(a,r),...q(b,r),...q(a,R),...q(b,r),...q(b,R),...q(a,R)]}).flat()),n:null},{c:KM,m:[.5,0,2.6]})}
  for(let i=0;i<n;i++){const a=i/n*TAU,x=Math.sin(a)*9.4,y=11.5+Math.cos(a)*9.4;k.tube([[0,11.5,0],[x,y,0]],.10,3,{c:KT,m:[.5,0,1.3]});k.add('box',{x,y:y-1.7,z:0,sx:1.5,sy:1.5,sz:1.7,c:[KW,KT,S2][i%3],m:[.4,0,1.1]})}k.add('cyl8',{y:11.5,z:-1.9,sx:.9,sy:3.8,sz:.9,rx:Math.PI/2,c:WE,m:[.4,0,1.4]})});

/* ---- Hafen und Industrie ---- */
M('tank',(k,l)=>{for(const[x,z,r,h]of[[-2.2,-1.8,2.5,5.4],[2.5,1.6,2.2,4.4],[2.2,-2.8,1.6,6.8]]){k.add('cyl16',{x,z,y:-.5,sx:r,sy:h,sz:r,c:[B2,B3],m:[.35,.6]});k.add('dome12',{x,z,y:h-.5,sx:r,sy:.7,sz:r,c:B3,m:[.35,.6]});k.lathe([[r,h-1.2],[r+.22,h-1.05],[r,h-.9]],l?8:16,{x,z,c:KH,m:[.5,0,LX(2.4)]})}if(!l){k.tube([[-2.2,1.2,.9],[-2.2,1.2,3.6],[2.5,1.2,4]],.24,5,{c:'#8a93a8',m:[.4,.8]});k.tube([[-.2,3.8,-1.8],[1,3.8,-2.2]],.22,5,{c:'#8a93a8',m:[.4,.8]})}});
M('halle',(k,l)=>{F(k,0,-.6,0,9.4,4.2,9.4,2,B1);for(let i=0;i<3;i++)k.add('box',{x:-3.1+i*3.1,y:3.6,sx:3,sy:1.7,sz:9.4,c:B3,m:[.4,.5],d:(x,y,z)=>[x+(y>.5?-.45*(x>0?1:0):0),y,z]});L(k,0,2.9,4.78,8.6,.3,.16,KH,2.2);{S(k,-2,-.4,4.75,3.2,2.7,.16,DK);B(k,2.4,.7,4.8,3,1.5,0,KH)}});
M('cont',(k,l)=>{const c=['#5a2f2a','#2a4650','#5f5032','#3a3f49','#43324c'];for(let i=0;i<(8);i++)k.bbox(2.1,2,5,.06,{x:(i%3)*2.35-2.3,y:-.3+Math.floor(i/3)*2.02,z:(i%2)*.3,c:c[(i*3+1)%5],m:[.6,.2]})});
M('crane',(k,l)=>{const c='#7a5426';for(const a of[-1,1])for(const b of[-1,1])S(k,a*2.2,-.4,b*2.2,.45,8.6,.45,c,[.5,.3]);S(k,0,8,0,5,.6,5,c,[.5,.3]);S(k,0,8.6,0,2.2,2,2.6,B2);S(k,0,10.4,5,.6,.6,17,c,[.5,.3]);{k.tube([[0,10.8,12.6],[0,14.6,0],[0,10.8,-3]],.1,4,{c:'#9aa2b4'});S(k,0,10.4,0,.6,4.4,.6,c,[.5,.3]);k.add('tub4',{z:10,y:4,sx:.06,sy:6.6,sz:.06,c:'#9aa2b4'})}k.add('ico0',{y:15,s:.26,c:RO,m:[.5,0,6]});L(k,0,10.25,8,.34,.16,8,KH,1.8)});
M('schlot',(k,l)=>{for(const[x,z,h,r]of[[-2,0,17,1.3],[1.6,-1.6,13,1.1],[1.8,2,10,.95]]){k.add('cyl8',{x,z,y:-.6,sx:r,sy:h,sz:r,c:[B1,B3],m:[.5,.4]});for(let i=1;i<(4);i++)k.lathe([[r,h*i/4],[r+.18,h*i/4+.2],[r,h*i/4+.4]],8,{x,z,c:i%2?RO:KH,m:[.5,0,2.2]})}S(k,0,-.6,0,8.6,1.6,8,B1)});

/* ---- Große Wahrzeichen, eines je Karte höchstens ---- */
// Arkologie: Terrassenberg mit leuchtenden Kanten
M('mega',(k,l)=>{const n=6;for(let i=0;i<n;i++){const w=20.4-i*15/n,h=19/n;F(k,0,-.6+i*h,0,w,h,w,i%2?1:3,i%2?B2:B1);ring(k,0,-.6+(i+1)*h,0,w,w,i%3===0?KT:i%3===1?S2:WE,2.6,.36);if(!l)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])for(let j=-1;j<2;j++)k.blob({x:a*(w/2-.7)+b*j*w*.26,z:b*(w/2-.7)+a*j*w*.26,y:-.2+(i+1)*h,sx:1.2,sy:.6,sz:1.2,c:LAUB,m:[.9],lo:1})}k.lathe([[2.4,18.4],[2.4,19.4],[0,19.6]],12,{c:DK});k.add('hip',{y:19.4,sx:2.6,sy:4.4,sz:2.6,c:KT,m:[.4,0,LX(1.6)]});B(k,0,5,7.6,5,4.6,0,KM,1)});
// Biosphäre: Glaskuppel mit leuchtendem Garten
M('dom',(k,l)=>{k.lathe([[10.2,-.6],[10.2,.7],[9.6,1.2],[0,1.2]],l?14:28,{c:B2,m:[.4,.4]});reif(k,l,10.1,.5,KP,2.8,.4);for(let i=0;i<(8);i++){const a=i*2.4,q=2+i*.8;k.blob({x:Math.sin(a)*q,z:Math.cos(a)*q,y:2.6+k.r()*1.6,s:1.7+k.r()*.9,c:['#1a4a3c','#3f8a70'],m:[.85,0,.12,.3],lo:l?1:0})}const n=9;for(let i=0;i<n;i++){const a=i/n*Math.PI;k.tube(Array.from({length:9},(_,j)=>{const t=j/(8)*Math.PI;return[Math.cos(a)*Math.cos(t)*9.4,1.2+Math.sin(t)*7.4,Math.sin(a)*Math.cos(t)*9.4]}),.13,3,{c:'#c8fff0',m:[.4,0,1.1]})}for(const h of[.35,.7])k.lathe([[9.4*Math.cos(h*1.5),1.2+7.4*Math.sin(h*1.5)],[9.4*Math.cos(h*1.5)+.2,1.35+7.4*Math.sin(h*1.5)],[9.4*Math.cos(h*1.5),1.5+7.4*Math.sin(h*1.5)]],l?12:26,{c:'#c8fff0',m:[.4,0,1.1]})});
// Arena: offenes Oval mit Lichtkranz
M('arena',(k,l)=>{const n=l?14:30;k.lathe([[10,-.6],[10.2,4.6],[9.6,5.4],[8.8,5.2],[5.6,1],[0,.9]],n,{c:(x,y,z)=>{const q=Math.hypot(x,z);return lin3(q>9?B2:q>5.7?B3:'#1f8f7a')},m:[.5,.2]});k.lathe([[10,5.1],[10.35,5.35],[10,5.6]],n,{c:KT,m:[.5,0,LX(3)]});k.lathe([[5.6,1.05],[5.75,1.15],[5.5,1.2]],n,{c:WE,m:[.5,0,2]});L(k,0,1,0,.16,.1,10.6,WE,1.4);for(let i=0;i<(4);i++){const a=i/4*TAU+.78;k.tube([[Math.sin(a)*10.2,0,Math.cos(a)*10.2],[Math.sin(a)*10.4,8,Math.cos(a)*10.4]],.2,4,{c:'#9aa2b4',m:[.4,.7]});L(k,Math.sin(a)*10,7.6,Math.cos(a)*10,1.8,1,1.8,WE,2.6)}});
// Holo-Qualle: schwebendes Lichtwesen über einem Platz
M('qualle',(k,l)=>{k.lathe([[2.6,-.4],[2.6,.5],[0,.6]],l?8:16,{c:DK,m:[.4,.6]});reif(k,l,2.3,.5,S2,2.4);k.add('dome'+(l?8:16),{y:7,sx:3.2,sy:2.8,sz:3.2,c:[S2,KT],m:[.3,0,1.15]});for(let i=0;i<(9);i++){const a=i*2.4,q=.6+i*.24;k.tube([[Math.sin(a)*q,7.1,Math.cos(a)*q],[Math.sin(a+.5)*(q+.4),5.2,Math.cos(a+.5)*(q+.4)],[Math.sin(a)*q*.8,3.2,Math.cos(a)*q*.8]],[.17,.12,.04],3,{c:[KT,S2],m:[.5,0,1.6]})}},{cast:false});

// Holo-Lotus und Holo-Fächer: Lichtgebilde aus feinen Bögen
M('lotus',(k,l)=>{reif(k,l,3,.35,S2,2,.2);for(let r=0;r<(3);r++){const n=6+r*2,R=1.6+r*1.5,H=6.4-r*1.5;for(let i=0;i<n;i++){const a=(i+r*.5)/n*TAU,q=(s,h)=>[Math.sin(a)*s,h,Math.cos(a)*s];k.tube([q(.5,3),q(R*1.15,3+H*.45),q(R,3+H)],[.10,.13,.03],3,{c:r%2?'#ff7ab8':'#e03a9a',m:[.5,0,1.5]})}}},{cast:false});
M('faecher',(k,l)=>{reif(k,l,2.6,.35,KT,2,.2);const n=15;for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*2.5;k.tube([[0,2.6,0],[Math.sin(a)*4.2,2.6+Math.cos(a)*4.6,0],[Math.sin(a)*7.2,2.6+Math.cos(a)*7.4,0]],[.05,.11,.05],3,{c:i%3?'#2fb4d8':'#8a6aff',m:[.5,0,1.5]});k.add('ico0',{x:Math.sin(a)*7.4,y:2.6+Math.cos(a)*7.6,z:0,s:.26,c:'#bfeaff',m:[.5,0,1.8]})}},{cast:false});
/* ---- Kleines ---- */
// Leuchtender Platz, auf dem eine Figur stehen kann
M('platz',(k,l)=>{k.lathe([[7.4,-.5],[7.4,.16],[7.1,.3],[0,.3]],32,{c:'#3a3f49',m:[.5,.1]});k.lathe([[6.7,.31],[6.7,.36],[6.35,.36],[6.35,.31]],32,{c:'#7c8a98',m:[.5,0,.35]})},{cast:false});
M('baum_a',(k,l)=>{k.tube([[0,-.4,0],[.1,2.4,0]],[.3,.16],4,{c:'#2a3040',m:[.6,.2]});for(let i=0;i<(l?1:3);i++)k.blob({x:[0,1,-.8][i],z:[0,.4,-.5][i],y:[3.6,3,2.9][i],sx:[1.9,1.2,1.2][i],sy:[1.5,1,1][i],sz:[1.9,1.2,1.2][i],c:LAUB,m:[.85,0,0,.8],lo:l,k:.3})});
M('baum_b',(k,l)=>{k.tube([[0,-.4,0],[.1,2.4,0]],[.3,.16],4,{c:'#2a3040',m:[.6,.2]});for(let i=0;i<(l?1:3);i++)k.blob({x:[0,1,-.8][i],z:[0,.4,-.5][i],y:[3.6,3,2.9][i],sx:[1.9,1.2,1.2][i],sy:[1.5,1,1][i],sz:[1.9,1.2,1.2][i],c:LAUB2,m:[.85,0,0,.8],lo:l,k:.3})});
// Lichtfaser: Bogen aus leuchtenden Halmen
M('faser',(k,l)=>{for(let i=0;i<(8);i++){const a=i*2.4,q=1.2+(i%3)*.7;k.tube([[0,-.3,0],[Math.sin(a)*q*.4,3.6+i%3,Math.cos(a)*q*.4],[Math.sin(a)*q*1.5,4.2+i%3*.8,Math.cos(a)*q*1.5]],[.14,.10,.04],3,{c:LAUB,m:[.6,0,0,.5]})}},{small:1,cast:false});
// Schwimmende Leuchtboje für offenes Wasser
M('boje',(k,l)=>{k.lathe([[0,-1],[1.5,-.9],[1.9,-.1],[1.7,.55],[0,.7]],l?8:14,{c:'#141a26',m:[.35,.6]});k.lathe([[1.92,.02],[2.05,.14],[1.92,.26]],l?8:18,{c:'#2fd4e6',m:[.5,0,2.6]});for(let i=0;i<3;i++){const a=i*2.1;k.tube([[Math.sin(a)*1.1,.5,Math.cos(a)*1.1],[0,4.4,0]],.09,3,{c:'#2a3346',m:[.4,.7]})}k.add('ico1',{y:4.7,s:.42,c:'#ff9a3c',m:[.5,0,3.4]})},{small:1});
M('lamp',(k,l)=>{k.add('tub4',{y:-.2,sx:.13,sy:4.4,sz:.13,c:'#6a7288',m:[.4,.7]});L(k,0,4.1,0,1.5,.2,.5,'#ffe7c4',3.4)},{small:1,cast:false});
M('chest',(k,l)=>{k.bbox(3.5,2.2,2.5,.22,{y:0,c:'#232838',m:[.35,.6]});k.bbox(3.7,.4,2.7,.1,{y:1.5,c:'#5a637c',m:[.3,.8]});for(const s of[-1,1])k.add('box',{x:s*1.1,y:.05,sx:.24,sy:2.2,sz:2.6,c:'#ffd23a',m:[.5,0,3]});k.add('box',{y:1,z:1.3,sx:1,sy:.6,sz:.14,c:WE,m:[.5,0,3.4]});k.lathe([[3,.06],[2.7,.12]],20,{c:'#ffd23a',m:[.5,0,2.4]})});
// Palast: schwarzer Turm mit goldenen Lichtadern und einem schwebenden Ring. Sein Licht brennt immer, daran erkennt man ihn
M('palast',(k,l)=>{const Au='#ffb02e',an=e=>[.45,0,e],n=l?16:36,reifen=(r,y,t,e,o={})=>k.lathe([[r-t,y],[r,y+t*.5],[r-t,y+t],[r-t*2,y+t*.5],[r-t,y]],n,{c:Au,m:an(e),...o});
  k.lathe([[10.9,-8],[10.4,.1],[10.1,.5],[0,.5]],n,{c:'#11141b',m:[.35,.5]});reifen(10.1,.45,.3,1.4);reifen(7.7,.42,.2,.9);
  k.lathe([[6.2,.4],[5,5],[3.9,12],[3,19],[3.4,19.4],[2.2,24],[0,24]],4,{ry:Math.PI/4,c:['#0c0e14','#1b1f2a'],m:[.2,.7],flat:true});k.lathe([[7.2,.4],[6.8,3.2],[0,3.2]],4,{ry:Math.PI/4,c:'#0d1016',m:[.2,.7],flat:true});
  for(const a of[-1,1])for(const b of[-1,1]){const q=[[6.2,.4],[5,5],[3.9,12],[3,19],[2.2,24]].map(p=>[a*p[0]*.7071,p[1],b*p[0]*.7071]);k.tube(q,.15,4,{c:Au,m:an(1.6)});k.tube([[a*5.1,.5,b*5.1],[a*4.8,3.2,b*4.8]],.14,4,{c:Au,m:an(1.3)})}
  for(const[y,w]of[[3.25,9.6],[8.5,6.4],[14.5,5.05]])for(const[a,b]of[[0,1],[1,0],[0,-1],[-1,0]])k.add('box',{x:a*w/2,z:b*w/2,y,sx:a?.16:w,sz:b?.16:w,sy:.16,c:Au,m:an(1.2)});
  reifen(6.6,20.6,.34,2);reifen(5.3,22.4,.22,1.3);k.add('ico1',{y:26,s:1.15,c:'#ffd98a',m:an(2)});k.add('tub6',{y:24,sx:.16,sy:2,sz:.16,c:Au,m:an(1.4)});
  k.add('box',{y:.5,z:4.86,sx:1.9,sy:2.5,sz:.2,c:'#ffd08a',m:an(1.6)})});
// Rasthaus: Nudelbar auf Stelzen, rundum Leuchtröhren
M('gasthaus',(k,l)=>{const an=e=>[.45,0,e];pfahl(k,l,['#12151d','#2a3040']);k.bbox(6.6,3,4.8,.5,{y:5.7,z:-.5,c:'#12151d',m:[.25,.5]});k.add('box',{y:6.3,z:1.94,sx:5.2,sy:1.5,sz:.1,c:'#ffbf7a',m:an(1.5)});if(!l)for(let i=0;i<6;i++)k.add('box',{x:-2.6+i*1.04,y:6.3,z:2,sx:.12,sy:1.5,sz:.08,c:'#12151d'});
  for(const[y,c]of[[8.75,'#e03a9a'],[5.75,'#2fb4d8']]){for(const s of[-1,1])k.add('box',{y,z:-.5+s*2.44,sx:6.7,sy:.18,sz:.18,c,m:an(2.4)});for(const s of[-1,1])k.add('box',{y,x:s*3.34,z:-.5,sx:.18,sy:.18,sz:4.9,c,m:an(2.4)})}
  k.add('torus'+(l?12:24),{y:11.4,z:-.5,rx:Math.PI/2,sx:1.7,sy:1.7,sz:1.7,c:'#e03a9a',m:an(2.8)});k.add('tub5',{y:8.7,z:-.5,sx:.12,sy:1.2,sz:.12,c:'#2a3040'});fenster(k,-2.95,6.6,'#ffbf7a',1.5);schild(k,l,3.9,3.3,'#ffb45c',2.6)});
M('lighthouse',(k,l)=>{k.lathe([[7.2,-1.6],[7.2,.9],[6.6,1.2],[0,1.2]],l?10:22,{c:B2,m:[.4,.4]});k.lathe([[6.5,1.24],[6.1,1.32]],l?10:28,{c:WE,m:[.5,0,2.6]});k.lathe([[2.9,1],[1.5,7],[1.05,15],[1.5,20.5]],l?6:10,{c:[B2,'#aeb9d4'],m:[.3,.5]});for(let i=0;i<3;i++){const a=i/3*TAU;k.tube([[Math.sin(a)*4.4,1,Math.cos(a)*4.4],[Math.sin(a)*1.7,9,Math.cos(a)*1.7],[Math.sin(a)*1.3,17,Math.cos(a)*1.3]],[.34,.24,.2],l?4:6,{c:'#8a93a8',m:[.3,.7]});k.add('box',{x:Math.sin(a)*1.62,y:3,z:Math.cos(a)*1.62,sx:.22,sy:15,sz:.22,c:KT,m:[.5,0,2.2]})}
  for(const[y,r]of[[12,2.6],[15.4,3.2]])k.lathe([[r,y],[r+.5,y+.2],[r,y+.4]],l?10:22,{c:y>13?S2:KT,m:[.5,0,2.6]});k.lathe([[1.5,20.4],[3.9,21.2],[3.9,22.4],[2.4,23.4],[0,23.6]],l?8:18,{c:B2,m:[.2,.6]});k.lathe([[3.95,21.5],[4.05,21.8],[3.95,22.1]],l?8:18,{c:'#ffe9c8',m:[.5,0,4.5]});k.tube([[0,23.4,0],[0,30,0]],[.24,.06],5,{c:'#9aa2b4',m:[.3,.9]});k.add('ico0',{y:30.2,s:.3,c:RO,m:[.5,0,8]})});

/* ---- Brücken: breite Lichtbahn in Bernstein ---- */
M('br_deck',(k,l)=>{S(k,0,-1,0,10.6,1.05,5.04,'#6b7490',[.5,.3]);k.add('box',{y:.05,sx:7.6,sy:.08,sz:5.04,c:'#4e4538',m:[.4,.1,.10]});for(const s of[-1,1]){k.add('box',{x:s*4.55,y:.05,sx:.62,sy:.42,sz:5.04,c:BR,m:[.5,0,1.25]});k.add('box',{x:s*5.32,y:-.75,sx:.12,sy:.5,sz:5.04,c:BR,m:[.5,0,1.8]})}k.add('box',{y:.1,sx:.4,sy:.08,sz:2.6,c:'#8a8272',m:[.5,0,.25]})});
M('br_post',(k,l)=>{k.add('box',{y:-13,sx:3.4,sy:12.2,sz:1.6,c:'#6b7490',m:[.5,.3],d:(x,y,z)=>[x*(1+1.7*Math.pow(y,3)),y,z]});for(const s of[-1,1]){k.add('tub4',{x:s*5.1,y:.3,sx:.14,sy:2.6,sz:.14,c:'#9aa2b4'});k.add('box',{x:s*5.1,y:2.8,sx:.5,sy:.7,sz:.5,c:'#ffd9a0',m:[.5,0,3.4]})}});
M('br_gate',(k,l)=>{for(const s of[-1,1]){S(k,s*5.7,-3,0,.9,9.6,.9,'#6b7490');k.add('box',{x:s*5.7,y:1,z:.48,sx:.3,sy:5.2,sz:.1,c:BR,m:[.5,0,2.4]})}S(k,0,6.2,0,12.3,.7,1,'#6b7490');k.add('box',{y:6.35,z:.55,sx:11,sy:.34,sz:.1,c:BR,m:[.5,0,2.6]});S(k,0,-.6,0,10,.8,3,'#6b7490')});
M('br_hub',(k,l)=>{k.lathe([[7,-14],[8.6,-1],[9.6,-.6],[9.6,.2],[0,.2]],l?12:26,{c:'#6b7490',m:[.5,.3]});k.lathe([[9.6,.22],[9.6,.5],[8.4,.5],[8.4,.22]],l?12:30,{c:BR,m:[.5,0,1.9]});k.lathe([[2.4,.2],[1.6,1.2],[0,1.2]],10,{c:DK});for(let i=0;i<4;i++)reif(k,l,1.4-i*.2,2+i*1.3,BR,2.2,.2)});

/* ---- Stadtplan: dieselbe Rechnung hier und im Shader ----
   Hauptstraßen liegen alle 50 Einheiten und nie auf einem Kartenrand. Jeder Block dazwischen
   wird anders aufgeteilt (0 Kreuzung, 1 und 2 Einmündung, 3 Diagonale, 4 Ringstraße, 5 frei).
   Viertel: 0 Türme, 1 Nachtmarkt, 2 Wohnen, 3 Hafen, 4 Park */
const hi=(x,y,s)=>{let h=(Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1274126177))>>>0;h=Math.imul(h^(h>>>13),1274126177)>>>0;return((h^(h>>>16))&1023)/1024};
const art=q=>q<.30?0:q<.52?1:q<.76?2:q<.87?3:4;
const vier=(x,y)=>{if(hi(x,y,13)<.16)return art(hi(x,y,17));const r=y>>1,c=Math.floor((x+(hi(r,3,7)*3|0))/3);return art(hi(c,r,11))};
const block=(x,y)=>{const t=hi(x,y,1);return{v:vier(x,y),ty:t<.24?0:t<.42?1:t<.60?2:t<.73?3:t<.86?4:5,a:hi(x,y,2)<.5?16:34,c:hi(x,y,3)<.5?16:34}};
// Baufelder eines Blocks: [x0,x1,y0,y1] in 0..50
const felder=({ty,a,c})=>{const m=4.3,n=45.7,e=3.2,X=[[m,a-e],[a+e,n]],Y=[[m,c-e],[c+e,n]],o=[];
  if(ty===0)for(const x of X)for(const y of Y)o.push([...x,...y]);
  if(ty===1){const w=a<25?1:0;o.push([...X[1-w],m,n]);for(const y of Y)o.push([...X[w],...y])}
  if(ty===2){const w=c<25?1:0;o.push([m,n,...Y[1-w]]);for(const x of X)o.push([...x,...Y[w]])}
  if(ty===3)for(let i=0;i<4;i++)for(let j=0;j<4;j++){const q=a<25?i-j:i+j-3;if(!q)continue;const s=Math.abs(q)===1?1.5:0,sx=s*Math.sign(q),sy=s*Math.sign(q)*(a<25?-1:1),b=10.35;o.push([m+i*b+Math.max(0,sx),m+(i+1)*b+Math.min(0,sx),m+j*b+Math.max(0,sy),m+(j+1)*b+Math.min(0,sy)])}
  if(ty===4)for(const x of[[m,13.4],[36.6,n]])for(const y of[[m,13.4],[36.6,n]])o.push([...x,...y]);
  if(ty===5)o.push([m,n,m,n]);return o};
const PLAN=`
  int art(float q){return q<.30?0:q<.52?1:q<.76?2:q<.87?3:4;}
  int vier(int x,int y){if(hi(x,y,13)<.16)return art(hi(x,y,17));int r=y>>1;int c=int(floor(float(x+int(hi(r,3,7)*3.))/3.));return art(hi(c,r,11));}
  // Linie mit fester Mindestbreite im Bild: flimmert auch aus der Ferne nicht
  float lin(float d,float w){float f=fwidth(d),q=max(w,f*.75);return clamp(1.-(abs(d)-q)/max(f,.02),0.,1.)*min(1.,w/q);}
  vec3 cars(float a,float c,float id){float ln=c>0.?1.:-1.;float u=a*ln*.040-uT*(.09+.06*h21(vec2(id*1.3,ln+2.)));float k=floor(u),f=fract(u);float on=step(.52,h21(vec2(k*.71,id*3.1+ln)));float y=abs(abs(c)-1.45);
    float w=exp(-y*y*7.),fr=exp(-pow((f-.62)*30.,2.)),bk=exp(-pow((f-.44)*34.,2.)),bm=smoothstep(.62,.65,f)*smoothstep(.92,.62,f);return on*w*(vec3(1.,.90,.72)*(fr*2.6+bm*.26)+vec3(1.,.02,.05)*bk*2.2);}`;
const g3=c=>`vec3(${lin3(c).map(v=>v.toFixed(4)).join()})`,wahl=(v,L)=>L.slice(0,-1).map((c,i)=>`${v}==${i}?${g3(c)}:`).join('')+g3(L[L.length-1]);

WORLDS.push({id:'neon',name:'Neonstadt',tag:'Regennacht über der schwarzen Stadt',urban:1,
  sunAz:-.9,sunEl:.88,sunC:'#8fb0d8',sunI:3.6,hemi:['#4a6a88','#2a2440',3.6],envI:1,rain:.8,
  haze:['#2f8aa0','#5a3aa0',.62],neon:NEON,
  sky:{top:'#0c1826',mid:'#1c3a48',bot:'#06070b',sun:'#a8c8e0',sk:3,k:.9,box:'#3ab0d0',bk:1.3,box2:'#c03a9a',bk2:1.6},
  back:['#04070b','#0c222c','#030406','#c03a9a',.30,'#2f9ac0'],wind:.5,rough:0,em:.80,
  facade:{a:'#b8e0ec',b:'#ffc078',c:'#c888f0',k:.36,e:.80,w:'#07090d',g:.64},
  post:{exp:1.12,sat:.94,con:1.06,tint:[.97,1,1.03],lo:[.004,.007,.010],vig:.42,bloom:.34,thr:.8},
  water:{shal:'#1f4a5c',deep:'#123040',rough:.10,wave:.22,foam:.10,spd:.7,env:.5,foamC:'#9fdcf4',quay:['#2f9ac0','#a83a9a',.20],hell:.62},
  snap:2.4,height:l=>l>=2.39?2.4:l>1?-3:lerp(-7.5,-3.4,clamp((l+6)/7)),
  glsl:{d:PLAN,s:`
    wN=vL>97.?wN:vL>=2.38?vec3(0.,1.,0.):normalize(cross(dFdx(vWP),dFdy(vWP)))*sign(cross(dFdx(vWP),dFdy(vWP)).y+1e-6);
    // Block und Aufteilung. mr und ns: Abstand zum Rand der Haupt- und der Nebenstraße (innen negativ), al: Strecke entlang der Nebenstraße
    vec2 bf=floor((p-25.)/50.),q=p-25.-bf*50.;ivec2 bi=ivec2(bf);vec2 so=q-50.*step(25.,q),as=abs(so),o=q-25.;int v=vier(bi.x,bi.y);
    float ty=hi(bi.x,bi.y,1),ra=hi(bi.x,bi.y,2)<.5?16.:34.,rc=hi(bi.x,bi.y,3)<.5?16.:34.,da=q.x-ra,db=q.y-rc,ns=9.,al=0.,mr=min(as.x,as.y)-3.;
    if(ty<.60){bool wa=ty<.42&&ty>=.24||ty<.24||(rc<25.?q.y>rc:q.y<rc),wb=ty<.24||ty>=.42||(ra<25.?q.x>ra:q.x<ra);float ea=wa?abs(da)-1.9:9.,eb=wb?abs(db)-1.9:9.;ns=min(ea,eb);al=ea<eb?q.y:q.x;}
    else if(ty<.73){float dd=(ra<25.?o.x-o.y:o.x+o.y)*.70711;ns=abs(dd)-2.1;al=(ra<25.?o.x+o.y:o.x-o.y)*.70711;}
    else if(ty<.86){float rr=length(o);ns=min(abs(rr-13.)-1.9,rr>13.?min(abs(o.x),abs(o.y))-1.7:9.);al=atan(o.y,o.x)*13.;}
    float e=min(mr,ns),ld=smoothstep(2.6,3.4,vL),st=smoothstep(.12,-.12,e),wk=smoothstep(1.25,1.1,e)*(1.-st);
    // Boden je Viertel: Platten, Pflaster, Höfe, Beton mit Warnstreifen, Rasen
    float ps=v==0?5.:v==1?2.5:v==2?3.571:v==3?10.:50.;vec2 pg=abs(fract(p/ps)-.5)*ps;float fu=lin(ps*.5-max(pg.x,pg.y),.09),pr=h21(floor(p/ps)+float(v)*7.);
    alb=(${wahl('v',BODEN)})*(.80+.32*hi(bi.x,bi.y,5))*(.80+.34*nB.r)*(v==4?.75+.6*nC.g:.93+.14*pr)*(1.-.45*fu*(v==4?0.:1.));
    if(v==2)alb=mix(alb,vec3(.012,.024,.020)*(.6+.9*nC.g),step(.80,h21(floor(p/7.14)+3.))*.9);
    if(v==3)alb=mix(alb,vec3(.16,.12,.03),step(.5,fract((p.x+p.y)*.32))*smoothstep(.55,.45,abs(e-2.1))*.75);
    rough=v==0?.26:v==1?.34:v==4?.9:.55;bump=v==4?.5:.10;
    alb=mix(alb,vec3(.030,.033,.042)*(.85+.25*nC.g),wk);alb=mix(alb,vec3(.008,.009,.012)*(.8+.4*nC.g),st);rough=mix(rough,.30,st);
    float mx=lin(so.x,.13)*step(.5,fract(p.y*.2))*step(3.4,as.y)+lin(so.y,.13)*step(.5,fract(p.x*.2))*step(3.4,as.x);alb=mix(alb,vec3(.20,.20,.21),clamp(mx,0.,1.)*st*.8);
    // Fahrende Autos: weiße und rote Lichter auf den Hauptstraßen
    emi+=(cars(p.y,so.x,bf.x+(so.x<0.?1.:0.)+7.)*step(as.x,3.)+cars(p.x,so.y,bf.y+(so.y<0.?1.:0.)+31.)*step(as.y,3.))*.26*(1.-.6*step(as.x,3.)*step(as.y,3.))*ld;
    // Lichtkante der Insel: aus jeder Entfernung mindestens zwei Bildpunkte breit
    vec3 qc=${g3('#4fb0cc')};float ew=max(.62,fwidth(vL)*1.15);
    alb=mix(vec3(.045,.050,.060)*(.8+.4*nC.g),alb,smoothstep(4.2,4.5,vL));emi+=qc*(smoothstep(ew+.25,ew-.05,abs(vL-2.95-ew*.5))*.32+exp(-max(vL-2.9,0.)*.45)*.07)*smoothstep(2.2,2.45,vL);
    if(vL<2.38){alb=mix(vec3(.02,.028,.036),vec3(.075,.082,.092),smoothstep(-1.,2.,vL));emi+=qc*.10*smoothstep(-4.,2.3,vL);rough=.6;}
    // Pfützen spiegeln das Neon der Häuser
    float pf=smoothstep(.46,.60,nz(p*.043+.3).g)*(.35+.65*st);emi+=vG*pf*.085;rough=mix(rough,.06,pf*.8);bump*=1.-pf*.9;
    if(!cut&&vL>=2.38){
      // Dunst zwischen den Häusern, blaugrün oder violett
      float vio=smoothstep(.44,.60,nz(p*.0019+.35).r),du=nz(p*.0083+vec2(uT*.0013,uT*.0007)).r;
      emi+=mix(vec3(.010,.052,.066),vec3(.040,.016,.066),vio)*(.30+1.15*smoothstep(.30,.72,du))*(.62+.55*smoothstep(4.,-1.,e))*ld;
      // Hauptstraßen: helle Mittelspur und zwei feine Nebenspuren, durch die Lichtstöße laufen
      float lx=step(as.x,as.y),lc=mix(so.y,so.x,lx),lh=h21(vec2(mix(bf.y,bf.x,lx),lx+3.)),pu=fract(mix(p.x,p.y,lx)*.011*(lh>.5?1.:-1.)-uT*.10+lh*7.),s1=.30+1.15*smoothstep(0.,.04,pu)*smoothstep(.42,.04,pu);
      vec3 cy=mix(vec3(.05,.52,.80),vec3(.55,.86,1.),smoothstep(.5,1.4,s1));emi+=cy*(lin(lc,.17)*.85+lin(abs(lc)-1.15,.06)*.42)*s1*st*step(mr,ns);
      // Nebenstraßen: meist orange, manche blaugrün
      float nh=h21(bf*1.7+4.),pn=fract(al*.021*(nh>.5?1.:-1.)-uT*.09+nh*5.),s2=.28+1.1*smoothstep(0.,.05,pn)*smoothstep(.40,.05,pn);vec3 oc=nh<.72?vec3(1.,.34,.05):vec3(.06,.62,.70);
      emi+=oc*lin(abs(ns+1.9)-.55,.10)*.62*s2*step(ns,mr)*step(ns,0.);
      // Leiterbahnen in den Höfen
      emi+=mix(cy,oc,step(.6,nh))*lin(e-2.7,.05)*.16*step(.52,nz(floor(p/6.25)*.137).a)*(1.-wk);}
    if(cut){emi=vec3(0.);float y=vWP.y;vec2 c=vec2(p.x*.11,y*.42),ci=floor(c),cf=fract(c);alb=vec3(.05,.053,.060)*(.8+.4*nB.g);rough=.5;bump=.1;
      float wi=step(.16,cf.x)*step(cf.x,.84)*step(.24,cf.y)*step(cf.y,.70)*step(.55,h21(ci+17.));if(ob>1.5&&y<1.&&y>-7.4)emi+=mix(vec3(1.,.62,.28),vec3(.35,.80,1.),step(.6,h21(ci+5.)))*wi*.20;
      if(ob>1.5)emi+=qc*smoothstep(.55,.25,abs(y-2.05))*.55;if(y<-7.9)alb=vec3(.03,.034,.05);}`},
  table:{env:.25,s:`
    // Schwarzes Glas. Ein ganz feines Raster zeigt die Felder, auf die Karten passen
    alb=${g3('#030406')};vec4 f=nz(p*.031);rough=.22+.10*f.g;nm=vec2(f.r-.5,f.g-.5)*.004;
    vec2 gd=50.-abs(fract((p-50.)/100.)-.5)*100.;float fx=fwidth(p.x)+fwidth(p.y),gl=max(1.-smoothstep(.25,.25+fx,gd.x),1.-smoothstep(.25,.25+fx,gd.y))*min(1.,.5/max(fx,.01)),kr=(1.-smoothstep(7.,8.,max(gd.x,gd.y)))*gl;
    vec3 tc=${g3('#2a5a70')};emi+=tc*(gl*.07+kr*.16)*smoothstep(26.,60.,de)+tc*smoothstep(1.3,.5,abs(de-22.))*.55+tc*exp(-abs(de-22.)*.12)*.015;`},
  dress(P){const{r,area,d,g,t}=P,H=Math.PI/2,cx=Math.round(P.world(50,50)[0]/100),cy=Math.round(P.world(50,50)[1]/100);
    // Welt- in Kartenmaß: Häuser stehen immer gerade zur Straße, egal wie die Karte gedreht liegt
    const W=(u,v)=>{const[a,b]=unrot(u,v,t.r);return[a+50,b+50]},setz=(n,x,y,ry=0,o={})=>P.put(n,x,y,{...o,ry:ry+t.r*H}),pick=(a,q)=>a[Math.min(a.length-1,q*a.length|0)];
    if(d.l){P.put('lighthouse',46,46,{ry:.8});P.occ(46,46,7,.4);P.light(46,46,WE,20,1.2);return}
    for(let i=0;i<d.i.length;i++){const[x,y]=g.at[i];if(P.l(x,y)>5)setz('platz',x,y,0,{s:P.l(x,y)>11?1:.8})}
    if(P.t.t){const c=[[42,64],[64,42],[36,40],[62,66],[30,50],[50,30],[70,50],[50,70]].filter(q=>g.land(...q)>6&&P.free(q[0],q[1],2));const e=c.length?c[r()*c.length|0]:P.find(3,7,80);if(e){setz('chest',e[0],e[1],r()*.8-.4,{s:1.25});P.take(e[0],e[1],4.4);P.occ(...e,3,.4);P.light(e[0],e[1],'#ffc81e',12,1.8)}}
    const cap=(u,v)=>{let c=40;for(const s of g.at){const[a,b]=P.world(s[0],s[1]),dx=u+cx*100-a,dz=v+cy*100-b,ds=Math.hypot(dx,dz);c=Math.min(c,dz>2&&Math.abs(dx)<15?Math.max(5.2,(ds-9)*.9+3):Math.max(8,(ds-7)*2+5))}return c};
    let gross=0;const an=(x,y)=>{const[X,Z]=P.world(x,y);return hi(Math.floor(X),Math.floor(Z),23)>=1-NEON}; // hat dieses Haus Neon?
    for(let bx=cx*2-2;bx<=cx*2;bx++)for(let by=cy*2-2;by<=cy*2;by++){const pl=block(bx,by),ox=25+50*bx-100*cx,oy=25+50*by-100*cy,R0=rng((bx*733+by*911+cx*37+cy*59+70001)|0),v=pl.v;
      // Hologramm in der Mitte eines runden Platzes
      if(pl.ty===4){const[x,y]=W(ox+25,oy+25);if(Math.abs(ox+25)<40&&Math.abs(oy+25)<40&&P.free(x,y,7)&&g.land(x,y)>10){setz(['lotus','faecher','qualle'][hi(bx,by,31)*3|0],x,y,0,{s:1.35});P.take(x,y,9);P.light(x,y,hi(bx,by,31)<.34?'#e03a9a':'#2fb4d8',20,4)}}
      for(const f of felder(pl)){let x0=Math.max(f[0]+ox,-49.3),x1=Math.min(f[1]+ox,49.3),y0=Math.max(f[2]+oy,-49.3),y1=Math.min(f[3]+oy,49.3);const w=x1-x0,h=y1-y0;if(w<3.4||h<3.4)continue;
        // Ein großes Wahrzeichen, wo ein ganzes Feld frei ist
        if(gross<1&&w>20.2&&h>20.2&&R0()<.75){let ok=null;for(let q=0;q<8&&!ok;q++){const u=lerp(x0+10.4,x1-10.4,R0()),e=lerp(y0+10.4,y1-10.4,R0()),[x,y]=W(u,e);if(P.free(x,y,10.6)&&[[0,0],[9,9],[-9,9],[9,-9],[-9,-9]].every(([a,b])=>g.land(...W(u+a,e+b))>4)&&cap(u,e)>15)ok=[u,e,x,y]}
          if(ok){const n=[pick(['mega','arena'],R0()),'rad',pick(['mega','arena','dom'],R0()),pick(['arena','mega'],R0()),'dom'][v];setz(n,ok[2],ok[3],0,{s:.98});P.take(ok[2],ok[3],10.8);P.occ(ok[2],ok[3],11,.5);if(an(ok[2],ok[3]))P.light(ok[2],ok[3],VIERTEL[v],20,2.4);gross++}}
        const nx=Math.max(1,Math.round(w/9.7)),ny=Math.max(1,Math.round(h/9.7)),cw=w/nx,ch=h/ny;
        for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const u=x0+(i+.5)*cw,e=y0+(j+.5)*ch,[x,y]=W(u,e),s=Math.min(cw,ch),q=R0(),q2=R0(),q3=R0(),q4=R0(),hs=s*.44;
          const frei=[[hs,hs],[-hs,hs],[hs,-hs],[-hs,-hs]].every(([a,b])=>{const[X,Y]=W(u+a,e+b);return g.land(X,Y)>3.9&&g.brD(X,Y)>BRW+1})&&P.free(x,y,s*.40),mh=cap(u,e);
          if(frei&&s>6.6){let n,hh;
            if(v===0&&mh>15){n=pick(['t1','t2','t3','t4','nadel','ringt','tor','pyra'],q2);hh={t1:26,t2:23,t3:24,t4:22,nadel:33,ringt:22,tor:20,pyra:14}[n]}
            else if(v===1){n=pick(mh>12&&q3<.4?['m1','m2','t2','l1']:['markt','l1','l2','markt','wand'],q2);hh={m1:12,m2:11,t2:23,l1:6,l2:6,markt:5,wand:10}[n]}
            else if(v===3){n=pick(mh>10?['tank','halle','cont','schlot','crane','halle']:['tank','halle','cont'],q2);hh={tank:7,halle:6,cont:6,schlot:16,crane:15}[n]}
            else if(v===4){n=q2<.14&&mh>10?'terra':q2<.24?'qualle':null;hh={terra:11,qualle:10}[n]||4}
            else{n=pick(mh>12?['m1','m2','m3','terra','wabe','m1','t4']:['terra','wabe','l2','m2'],q2);hh={m1:12,m2:11,m3:14,terra:11,wabe:9,t4:22,l2:6}[n]}
            if(n){const k=s/9.7,sy=k*Math.min(v<3?1.38:1,mh/(hh*k))*(.84+q3*.30),dreh=['wand','l1','terra','markt','halle'].includes(n)?0:(q4*4|0)*H,quer=dreh%Math.PI>1,sx=Math.min(1.35,cw/9.7),sz=Math.min(1.35,ch/9.7);
              setz(n,x,y,dreh,{sx:quer?sz:sx,sz:quer?sx:sz,sy,k:.86+q3*.28});P.take(x,y,s*.44);P.occ(x,y,s*.56,.5);if(an(x,y))P.light(x,y,q4<.2?S2:VIERTEL[v],17,6.5);continue}}
          // Grün, Licht und Kleinkram, wo kein Haus hinpasst
          const m=v===4?7:q<.5?3:1;for(let z=0;z<m;z++){const U1=u+(R0()-.5)*cw*.86,E1=e+(R0()-.5)*ch*.86,[a,b]=W(U1,E1),q5=R0();if(Math.abs(U1)>47||Math.abs(E1)>47||g.land(a,b)<4.4||g.brD(a,b)<BRW+2||!P.free(a,b,1.3))continue;
            const n=v===4?(q5<.5?'baum_a':q5<.72?'baum_b':'faser'):v===1&&q5<.4?'mast':v===3?(q5<.3?'faser':'lamp'):q5<.55?'baum_a':q5<.8?'baum_b':'lamp';setz(n,a,b,R0()*6.3,{s:.8+R0()*.5});P.take(a,b,1.2)}}}
      // Laternen an den Hauptstraßen, ungleichmäßig verteilt
      for(let i=0;i<4;i++){const s=ox-3.9,o=oy+6+i*12.2,s2=oy-3.9,o2=ox+6+i*12.2;for(const[u,e]of[[s,o],[o2,s2]]){if(R0()<.5||Math.abs(u)>49||Math.abs(e)>49)continue;const[x,y]=W(u,e);if(g.land(x,y)<4.4||g.brD(x,y)<8.5||!P.free(x,y,.6))continue;setz('lamp',x,y,0,{s:.9})}}}}});
}
