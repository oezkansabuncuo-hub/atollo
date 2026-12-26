/* =====================================================================
   WELT 5 — NEONSTADT: Regennacht, Türme, Leuchttafeln, Verkehr
   Straßen und Häuserblöcke liegen auf einem Raster in Weltkoordinaten,
   dadurch laufen sie über alle Karten hinweg durch.
   ===================================================================== */
{
const M=(n,f,o)=>model('neon',n,f,o),CY='#19d8ff',MA='#ff2380',YE='#ffc81e',VI='#7d3cff',OR='#ff5a1f',GR='#2dff9a',DK='#171922',CO='#2b2e39',ST='#40444f',PIC=[CY,MA,YE,VI,OR,GR];
const F=(k,x,y,z,w,h,d,t,c=CO)=>k.add('box',{x,y,z,sx:w,sy:h,sz:d,c,m:[.38,.45,-t,0]});              // Baukörper mit Fenstern
const L=(k,x,y,z,w,h,d,c,e=3.4)=>k.add('box',{x,y,z,sx:w,sy:h,sz:d,c,m:[.5,0,e]});                    // Leuchtstreifen
const B=(k,x,y,z,w,h,side,c,e=1)=>k.add('box',{x,y,z,sx:side?.22:w,sy:h,sz:side?w:.22,c,m:[.4,0,-3-e,0]}); // Leuchttafel
const S=(k,x,y,z,w,h,d,c=DK,m=[.5,.5])=>k.add('box',{x,y,z,sx:w,sy:h,sz:d,c,m});
const rim=(k,x,y,z,w,d,c,e=3.2,t=.22)=>{for(const s of[-1,1]){L(k,x+s*w/2,y,z,.16,t,d+.16,c,e);L(k,x,y,z+s*d/2,w+.16,t,.16,c,e)}};
const roof=(k,l,x,y,z,w,d,n=3)=>{if(l)return;for(let i=0;i<n;i++)S(k,x+(k.r()-.5)*w*.6,y,z+(k.r()-.5)*d*.6,.8+k.r()*1.1,.5+k.r()*.9,.8+k.r()*1.1,ST);k.add('tub4',{x:x+w*.28,z:z-d*.25,y,sx:.09,sy:4.6,sz:.09,c:'#8a8f9c',m:[.4,.8]});k.add('ico0',{x:x+w*.28,z:z-d*.25,y:y+4.6,s:.2,c:'#ff2a2a',m:[.5,0,7]})};
const edges=(k,w,h,d,x,y,z,c,e)=>{for(const a of[-1,1])for(const b of[-1,1])L(k,x+a*w/2,y,z+b*d/2,.16,h,.16,c,e)};
M('t1',(k,l)=>{F(k,0,-.6,0,9.4,13,9.4,1,'#3d4458');F(k,.4,12.4,-.3,7.4,9,7.4,1,'#454d62');F(k,.8,21.4,-.6,4.8,6.4,4.8,3,'#4f586e');edges(k,7.4,9,7.4,.4,12.4,-.3,CY,3.2);rim(k,0,12.3,0,9.5,9.5,CY);rim(k,.8,27.6,-.6,4.9,4.9,CY,3.6);B(k,-1.4,3.2,4.85,4.6,6.6,0,MA);if(!l){B(k,4.85,5,1.2,2,6.4,1,YE);S(k,.8,27.8,-.6,1.6,3.6,1.6);L(k,0,2.2,4.8,9.4,.22,.3,MA,3)}roof(k,l,.8,27.8,-.6,4.6,4.6,2)},{l3:0});
M('t2',(k,l)=>{F(k,-2.6,-.6,0,4.6,25,9.6,2,'#3a4050');F(k,2.9,-.6,-.6,4.4,19,8.2,2,'#454b5e');S(k,.2,13.4,-.4,3,1.5,3.4,ST);L(k,.2,13.1,-.4,2.6,.2,3.6,OR,3.4);for(const s of[-1,1])L(k,-2.6+s*2.3,0,4.82,.16,24.4,.16,MA,3.4);B(k,2.9,8,3.6,3.2,8.4,0,CY);if(!l){B(k,-4.95,6,1,3,11,1,OR);rim(k,2.9,18.3,-.6,4.5,8.3,OR);S(k,-2.6,24.4,-2,3,1.6,3)}roof(k,l,-2.6,24.4,0,4,8,3);roof(k,l,2.9,18.4,-.6,3.6,6,2)});
M('t3',(k,l)=>{k.add('box',{y:-.6,sx:9.4,sy:24,sz:9.4,c:'#3c435a',m:[.3,.6,-1,0],d:(x,y,z)=>[x*(1-.34*y),y*(1+(x>0?.12:0)),z*(1-.34*y)]});for(const a of[-1,1])for(const b of[-1,1])k.tube([[a*4.7,-.4,b*4.7],[a*3.1,23.4+(a>0?2.8:0),b*3.1]],.13,4,{c:VI,m:[.5,0,3.6]});B(k,0,9,4.35,4.8,5.6,0,YE);if(!l){B(k,4.2,3.4,0,3.6,4.2,1,CY);L(k,0,1.9,4.85,8.6,.2,.2,VI,3);S(k,1.6,25,0,.4,6,.4,'#8a8f9c');k.add('ico0',{x:1.6,y:31,s:.24,c:'#ff2a2a',m:[.5,0,7]})}});
M('t4',(k,l)=>{k.add('cyl8',{y:-.6,sx:4.9,sy:18,sz:4.9,ry:.393,c:'#3f465a',m:[.3,.6,-3,0]});k.add('cyl8',{y:17.4,sx:5.5,sy:.5,sz:5.5,ry:.393,c:ST});k.lathe([[5.55,17.55],[5.7,17.7],[5.55,17.85]],8,{c:GR,m:[.5,0,3.4]});k.add('cyl8',{y:17.9,sx:3.4,sy:5.4,sz:3.4,ry:.393,c:'#4a5268',m:[.3,.6,-1,0]});k.add('dome12',{y:23.2,sx:3.2,sy:1.8,sz:3.2,c:'#5fe0c8',m:[.15,.2,.5]});for(const y of[5.5,11.5])k.lathe([[4.95,y],[5.15,y+.14],[4.95,y+.28]],8,{c:GR,m:[.5,0,3]});B(k,0,7,4.75,2.8,3.4,0,MA)});
M('m1',(k,l)=>{F(k,0,-.6,0,9.6,9.4,9.6,2,'#424758');F(k,-1.8,8.8,-1.6,5.4,4.2,5.8,1,'#4e5466');S(k,3.2,8.8,2.4,2.6,2.2,3.4,ST);B(k,-2.2,3.6,4.95,3.8,4.6,0,CY);B(k,2.8,1.4,4.95,2.6,1.7,0,OR);L(k,0,.9,4.92,9.6,.18,.2,MA,3);if(!l){for(let i=0;i<4;i++)S(k,4.95,1.6+i*2,-3+i*1.7,.6,1.3,1.5,'#565a66');B(k,4.95,3.4,2.2,1.2,5.6,1,MA,1.4);k.tube([[-4.9,0,-3],[-5.2,4,-3],[-4.9,9,-3.2]],.24,5,{c:'#6b6f7b',m:[.4,.8]});rim(k,-1.8,12.9,-1.6,5.5,5.9,YE)}roof(k,l,-1.6,13,-1.6,4,4,3)});
M('m2',(k,l)=>{F(k,-2.4,-.6,0,5,12,9.6,1,'#3e4456');F(k,2.5,-.6,-2.2,4.6,7.4,5.2,3,'#4a5063');S(k,2.5,6.8,-2.2,4.8,.3,5.4,ST);for(let i=0;i<(l?2:5);i++)k.blob({x:1.2+i%3*1.3,z:-3.6+(i>>1)*1.4,y:7.5,s:.75,c:['#164b3c','#2f8f6a'],m:[.9],lo:1});B(k,2.4,1.3,2.6,4,2.6,0,YE);B(k,.25,4,2.6,3.4,6.2,1,VI);L(k,-2.4,11.3,4.85,5,.22,.2,CY,3.2);if(!l){for(let i=0;i<3;i++)L(k,-4.98,2+i*3,0,.14,.16,9,CY,2.2);S(k,2.6,-.4,2.4,4.4,.3,4,'#22242c');L(k,2.6,-.05,4.3,4.4,.12,.12,YE,3)}roof(k,l,-2.4,11.4,-1,4,6,3)});
M('m3',(k,l)=>{// gestapelte Wohnmodule
  const c=['#3a3d48','#4a4d59','#2d2f39'];S(k,0,-.6,0,3.2,15,3.2,DK);for(let i=0;i<(l?7:13);i++){const s=l?1.9:1,y=.2+i*1.12*s,a=(i*1.9)%4|0;F(k,[-2.2,2.2,.6,-.6][a],y,[.7,-.7,2.3,-2.3][a],4.4,1.9*Math.min(1.2,s),4,3,c[i%3]);if(!l&&i%3===1)L(k,[-2.2,2.2,.6,-.6][a],y+1.75,[.7,-.7,2.3,-2.3][a],4.5,.12,4.1,PIC[i%4],2.4)}S(k,0,14.4,0,2,1.6,2,ST);k.add('tub4',{y:15.8,sx:.08,sy:4,sz:.08,c:'#8a8f9c'});k.add('ico0',{y:19.8,s:.2,c:'#ff2a2a',m:[.5,0,7]})});
M('l1',(k,l)=>{F(k,0,-.6,0,9.4,4.4,8.6,3,'#454a5c');S(k,0,3.8,0,9.8,.35,9,ST);for(let i=0;i<4;i++){k.add('box',{x:-3.6+i*2.4,y:2.1,z:5,sx:2.2,sy:.14,sz:1.8,rx:.3,c:['#7a1f45','#1f5f73','#7a5a1c','#43257a'][i],m:[.7,0,.35]});if(!l)L(k,-3.6+i*2.4,1.65,4.4,1.8,.14,.1,PIC[i],3)}B(k,-2.4,4.1,1.2,3.6,2.2,0,MA,1.3);if(!l){B(k,2.6,4.1,-1,2.4,3.2,0,CY);k.tube([[3.4,4,3],[3.4,6.2,3],[2.2,6.6,3]],.28,6,{c:'#6b6f7b',m:[.4,.8]})}roof(k,l,1,4,-1.4,7,5,2)});
M('l2',(k,l)=>{F(k,-2.2,-.6,-1.6,4.8,5.8,5.8,1,'#434859');F(k,2.4,-.6,1,4.2,3.4,6.8,3,'#4d5265');B(k,-2.2,2.4,1.42,3,2.8,0,OR,1.3);L(k,2.4,2.8,4.45,4.2,.16,.16,GR,3);if(!l){B(k,4.6,1,1.4,2.8,1.4,1,CY);for(let i=0;i<3;i++)S(k,1+i*1.4,2.8,-.4+i*.6,1,.7,1,'#565a66')}roof(k,l,-2.2,5.2,-1.6,4,4,2)});
// Arkologie: Terrassenberg mit leuchtendem Innenhof
M('mega',(k,l)=>{const n=7;for(let i=0;i<n;i++){const w=25-i*2.9,y=-.6+i*3.4;F(k,0,y,0,w,3.4,w,i%2?1:3,i%2?'#3d4458':'#2f3340');rim(k,0,y+3.28,0,w+.1,w+.1,i%3===0?MA:i%3===1?CY:VI,i%2?2.4:3.4,.26);if(!l)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])for(let j=-1;j<2;j++)k.blob({x:a*(w/2-.7)+b*j*w*.26,z:b*(w/2-.7)+a*j*w*.26,y:y+3.7,sx:1.3,sy:.6,sz:1.3,c:['#103b31','#2b7f62'],m:[.9],lo:1})}
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])k.add('box',{x:a*8.2,z:b*8.2,y:-.4,sx:b?5:7,sz:a?5:7,sy:15.6,c:'#1d2029',m:[.25,.6,-2,0],d:(x,y,z)=>[x*(1-.0*y)-(a*y*.62),y,z-(b*y*.62)]});S(k,0,23,0,5,1.2,5,ST);k.lathe([[3.4,24.2],[3.4,24.6],[0,24.6]],12,{c:'#1b1d25',m:[.4,.6]});k.lathe([[3.1,24.62],[2.8,24.66]],16,{c:YE,m:[.5,0,3.4]});B(k,0,8,9.1,6.4,6,0,CY,1.4);B(k,9.1,8,0,6.4,6,1,MA,1.4);if(!l){k.tube([[2,24,-2],[2,32,-2]],.16,5,{c:'#8a8f9c'});k.add('ico0',{x:2,y:32.2,z:-2,s:.3,c:'#ff2a2a',m:[.5,0,8]})}});
// Schwebende Skulptur auf dem Platz
M('holo',(k,l)=>{k.lathe([[3.2,-.4],[3.2,.5],[2.6,.7],[0,.7]],l?8:16,{c:DK,m:[.4,.6]});k.lathe([[2.6,.74],[2.3,.78]],l?8:20,{c:CY,m:[.5,0,3.2]});for(let i=0;i<(l?4:9);i++){const t=i/(l?4:9);k.lathe([[1.6*Math.sin(.4+t*2.6),1.6+t*6],[1.6*Math.sin(.4+t*2.6)+.10,1.68+t*6],[1.6*Math.sin(.4+t*2.6),1.76+t*6]],l?6:14,{c:t<.5?CY:MA,m:[.5,0,2.2]})}},{cast:false});
M('tree_h',(k,l)=>{k.tube([[0,-.4,0],[.1,2.3,0]],[.26,.14],4,{c:'#16181f',m:[.5,.5]});const c=[['#5a1646','#d6408f'],['#0d4a5a','#2fb8c9']][k.r()<2?0:1];for(let i=0;i<(l?1:3);i++)k.blob({x:[0,.9,-.7][i],z:[0,.4,-.5][i],y:[3.3,2.8,2.7][i],sx:[1.6,1.1,1.1][i],sy:[1.3,.9,.9][i],sz:[1.6,1.1,1.1][i],c,m:[.8,0,.28,.8],lo:l,k:.3})});
M('tree_g',(k,l)=>{k.tube([[0,-.4,0],[.1,2.3,0]],[.26,.14],4,{c:'#16181f',m:[.5,.5]});for(let i=0;i<(l?1:3);i++)k.blob({x:[0,.9,-.7][i],z:[0,.4,-.5][i],y:[3.3,2.8,2.7][i],sx:[1.6,1.1,1.1][i],sy:[1.3,.9,.9][i],sz:[1.6,1.1,1.1][i],c:['#0c2f28','#2a7a5e'],m:[.85,0,0,.8],lo:l,k:.3})});
M('lamp',(k,l)=>{k.add('tub4',{y:-.2,sx:.1,sy:4.6,sz:.1,c:'#50545f',m:[.4,.8]});S(k,.7,4.3,0,1.6,.14,.3,'#50545f');L(k,1,4.2,0,.9,.1,.24,'#ffe3b8',5)},{small:1,cast:false});
M('cont',(k,l)=>{const c=['#8c2f2a','#1f6170','#8a6a1f','#4b4f5b','#5a2a6b'];for(let i=0;i<(l?4:8);i++)k.bbox(2.1,2,5,.06,{x:(i%3)*2.35-2.3,y:-.3+Math.floor(i/3)*2.02,z:(i%2)*.3,c:c[(i*3+1)%5],m:[.6,.3]})});
M('crane',(k,l)=>{const c='#b86a18';for(const a of[-1,1])for(const b of[-1,1])S(k,a*2.2,-.4,b*2.2,.4,8.6,.4,c,[.5,.4]);S(k,0,8,0,5,.6,5,c,[.5,.4]);S(k,0,8.6,0,2.2,2,2.6,'#2b2e39');S(k,0,10.4,5,.6,.6,17,c,[.5,.4]);k.tube([[0,10.8,12.6],[0,14.6,0],[0,10.8,-3]],.1,4,{c:'#8a8f9c'});S(k,0,10.4,0,.6,4.4,.6,c,[.5,.4]);k.add('tub4',{z:10,y:4,sx:.06,sy:6.6,sz:.06,c:'#8a8f9c'});k.add('ico0',{y:15,s:.22,c:'#ff2a2a',m:[.5,0,7]});L(k,0,10.3,8,.3,.14,8,YE,1.6)});
M('chest',(k,l)=>{k.bbox(3.5,2.2,2.5,.22,{y:0,c:'#15171e',m:[.35,.7]});k.bbox(3.7,.4,2.7,.1,{y:1.5,c:'#2b2e39',m:[.3,.9]});for(const s of[-1,1]){L(k,s*1.1,.05,0,.18,2.2,2.56,YE,3.6);L(k,s*1.72,.7,0,.14,.3,1.6,CY,3)}L(k,0,1.0,1.3,.9,.5,.1,CY,4);k.lathe([[2.6,.06],[2.4,.1]],20,{c:YE,m:[.5,0,2.6]})});
M('lighthouse',(k,l)=>{k.lathe([[7.2,-1.6],[7.2,.9],[6.6,1.2],[0,1.2]],l?8:20,{c:'#20222b',m:[.4,.6]});k.lathe([[6.4,1.24],[6.1,1.28]],l?10:28,{c:CY,m:[.5,0,3]});k.lathe([[2.9,1],[1.5,7],[1.05,15],[1.5,20.5]],l?6:10,{c:'#343947',m:[.25,.8]});for(let i=0;i<3;i++){const a=i/3*TAU;k.tube([[Math.sin(a)*4.4,1,Math.cos(a)*4.4],[Math.sin(a)*1.7,9,Math.cos(a)*1.7],[Math.sin(a)*1.3,17,Math.cos(a)*1.3]],[.34,.24,.2],l?4:6,{c:'#4a4f5e',m:[.3,.8]});L(k,Math.sin(a)*1.62,3,Math.cos(a)*1.62,.18,15,.18,i%2?MA:CY,2.4)}
  for(const[y,r]of[[12,2.6],[15.4,3.2]])k.lathe([[r,y],[r+.5,y+.2],[r,y+.4]],l?10:22,{c:y>13?MA:CY,m:[.5,0,2.8]});k.lathe([[1.5,20.4],[3.9,21.2],[3.9,22.4],[2.4,23.4],[0,23.6]],l?8:18,{c:'#1b1d25',m:[.2,.8]});k.lathe([[3.95,21.5],[4,21.8],[3.95,22.1]],l?8:18,{c:'#ffe9c8',m:[.5,0,4.5]});k.tube([[0,23.4,0],[0,30,0]],[.24,.06],5,{c:'#8a8f9c',m:[.3,.9]});k.add('ico0',{y:30.2,s:.3,c:'#ff2a2a',m:[.5,0,8]})});
M('br_deck',(k,l)=>{S(k,0,-1,0,10.4,1.1,5.04,'#3a4050',[.55,.3]);S(k,0,.1,0,8.6,.06,5.04,'#15171c',[.25,.1]);for(const s of[-1,1]){S(k,s*4.9,.1,0,.5,.9,5.04,'#343844');L(k,s*4.62,.55,0,.1,.18,5.04,s>0?CY:MA,3.2);L(k,s*5.22,-.6,0,.1,.22,5.04,s>0?CY:MA,2.6)}L(k,0,.16,0,.2,.04,2.2,'#ffe3b8',1.6)});
M('br_post',(k,l)=>{k.add('box',{y:-13,sx:3.4,sy:12.2,sz:1.6,c:'#3a4050',m:[.5,.4],d:(x,y,z)=>[x*(1+1.7*Math.pow(y,3)),y,z]});if(!l){for(const s of[-1,1]){k.add('tub4',{x:s*4.9,y:.9,sx:.1,sy:3.4,sz:.1,c:'#50545f'});S(k,s*4.2,4.2,0,1.6,.12,.3,'#50545f');L(k,s*3.9,4.1,0,.9,.1,.24,'#ffe3b8',5)}}});
M('br_gate',(k,l)=>{for(const s of[-1,1])S(k,s*5.6,-3,0,.8,9.6,.8,'#343844');S(k,0,6,0,12,.7,.9,'#343844');B(k,-2.6,4.2,.35,4,1.6,0,GR);B(k,2.6,4.2,.35,4,1.6,0,YE);S(k,0,-.6,0,10,.8,3,'#3a4050')});
M('br_hub',(k,l)=>{k.lathe([[7,-14],[8.6,-1],[9.6,-.6],[9.6,.2],[0,.2]],l?10:24,{c:'#3a4050',m:[.5,.4]});k.lathe([[9.5,.3],[9.7,.5],[9.4,.6]],l?10:28,{c:MA,m:[.5,0,3]});k.lathe([[2.4,.2],[1.6,1.2],[0,1.2]],10,{c:DK});for(let i=0;i<5;i++)k.lathe([[1.4-i*.18,2+i*1.2],[1.5-i*.18,2.1+i*1.2],[1.4-i*.18,2.2+i*1.2]],l?6:14,{c:i%2?MA:CY,m:[.5,0,2.6]})});
M('car',(k,l)=>{k.bbox(1.5,.55,3.6,.16,{y:.15,c:'#2a2d38',m:[.2,.8]});k.bbox(1.3,.5,1.7,.16,{y:.66,z:-.2,c:'#0c0e13',m:[.08,.4]});for(const s of[-1,1]){L(k,s*.5,.36,1.8,.34,.14,.06,'#fff2dc',9);L(k,s*.5,.36,-1.8,.4,.12,.06,'#ff1a2a',7)}L(k,0,.1,0,1.2,.05,3,CY,2)},{small:1,cast:false});
}
WORLDS.push({id:'neon',name:'Neonstadt',tag:'Regennacht über der Megacity',urban:1,
  sunAz:-1.2,sunEl:.95,sunC:'#7f9dff',sunI:1.5,hemi:['#51489a','#2c1a3e',1.5],envI:1,rain:1,
  sky:{top:'#1a1f4a',mid:'#5a2b78',bot:'#0d0a1a',sun:'#8fb0ff',sk:5,k:.8,box:'#2ab8ff',bk:1.5,box2:'#ff3a94',bk2:3.2},
  back:['#070816','#2a1440','#06060f','#ff3f9a',.85,'#2ad0ff'],wind:.5,rough:0,em:1,
  facade:{a:'#ffb066',b:'#6fd6ff',c:'#ff5fa8',k:.46,e:1.5},
  post:{exp:1.28,sat:1.12,con:1.10,tint:[1,.99,1.03],lo:[.004,.004,.010],vig:.38,bloom:.62,thr:1.05},
  water:{shal:'#24507a',deep:'#0d1c40',rough:.05,wave:.24,foam:.16,spd:.7,env:.55,foamC:'#7fb6d8',quay:['#19d8ff','#ff2380',.85]},
  snap:2.4,height:l=>l>=2.39?2.4:l>1?-3:lerp(-7.5,-3.4,clamp((l+6)/7)),
  glsl:{d:`vec3 cars(float a,float c,float id){float ln=c>0.?1.:-1.;float u=a*ln*.045-uT*(.10+.07*h21(vec2(id*1.3,ln+2.)));float k=floor(u),f=fract(u);float on=step(.46,h21(vec2(k*.71,id*3.1+ln)));float y=abs(abs(c)-1.6);
      float w=exp(-y*y*7.),fr=exp(-pow((f-.62)*30.,2.)),bk=exp(-pow((f-.44)*34.,2.)),bm=smoothstep(.62,.65,f)*smoothstep(.92,.62,f);return on*w*(vec3(1.,.90,.72)*(fr*3.2+bm*.32)+vec3(1.,.02,.05)*bk*2.8);}`,s:`
    wN=vL>=2.38||vL>97.?(vL>97.?wN:vec3(0.,1.,0.)):normalize(cross(dFdx(vWP),dFdy(vWP)))*sign(cross(dFdx(vWP),dFdy(vWP)).y+1e-6);
    vec2 so=(fract(p/33.33333)-.5)*33.33333,as=abs(so),si=floor(p/33.33333);float ld=smoothstep(2.6,3.6,vL);
    float sx=1.-smoothstep(3.15,3.4,as.x),sy=1.-smoothstep(3.15,3.4,as.y),st=max(sx,sy),wk=max(1.-smoothstep(4.7,4.9,as.x),1.-smoothstep(4.7,4.9,as.y))*(1.-st),cr=sx*sy;
    vec3 lot=mix(vec3(.030,.032,.042),vec3(.058,.060,.076),nB.r)*(.8+.4*nC.g);vec2 g1=abs(fract(p*.36)-.5);lot*=.72+.28*smoothstep(.0,.035,.5-max(g1.x,g1.y));
    vec3 pav=vec3(.085,.088,.105)*(.75+.5*nC.g);vec2 g2=abs(fract(p*.62)-.5);pav*=.7+.3*smoothstep(.0,.05,.5-max(g2.x,g2.y));
    vec3 asp=vec3(.020,.022,.029)*(.6+.8*nC.g);alb=mix(lot,pav,wk);alb=mix(alb,asp,st);
    float dash=(sx*step(as.x,.17)*step(.5,fract(p.y*.24))+sy*step(as.y,.17)*step(.5,fract(p.x*.24)))*(1.-cr);
    float zb=sx*step(3.9,as.y)*step(as.y,6.1)*step(.46,fract(so.x*.78))+sy*step(3.9,as.x)*step(as.x,6.1)*step(.46,fract(so.y*.78));
    alb=mix(alb,vec3(.42,.43,.46),clamp(zb+dash,0.,1.)*.85*(.7+.3*nC.r));
    float pud=smoothstep(.40,.66,nA.g*.45+nB.r*.55);rough=mix(.50,.10,pud)*mix(1.,.8,st);bump=mix(.26,.03,pud);
    // Straßenlaternen und fahrende Autos
    vec2 lp=vec2(as.x-4.2,mod(p.y,16.66667)-8.33333),lq=vec2(as.y-4.2,mod(p.x,16.66667)-8.33333);vec3 lc=mix(vec3(1.,.55,.22),mix(vec3(.15,.75,1.),vec3(1.,.18,.52),step(.5,h21(si+3.))),step(.55,h21(si*1.7)));
    emi+=lc*alb*(exp(-dot(lp,lp)*.050)+exp(-dot(lq,lq)*.050))*9.*ld;
    emi+=(cars(p.y,so.x,si.x+7.)*sx+cars(p.x,so.y,si.y+31.)*sy)*(1.-cr*.55)*ld;
    // Kaikante mit Lichtlinie
    vec3 qc=mix(vec3(.010,.68,1.),vec3(1.,.017,.216),smoothstep(.46,.54,nz(p*.0027+.2).r));
    alb=mix(vec3(.050,.053,.064)*(.7+.6*nC.g),alb,smoothstep(3.3,3.6,vL));emi+=qc*(smoothstep(.30,.10,abs(vL-2.9))*3.4+exp(-abs(vL-2.9)*.9)*.12);
    if(vL<1.){alb=mix(vec3(.030,.033,.042),alb,smoothstep(-1.,1.,vL));emi+=qc*.05*smoothstep(-6.,0.,vL);rough=.6;}
    alb*=mix(.5,1.,smoothstep(-1.,2.,vL));
    if(vL>97.){float y=vWP.y;float a=abs(wN.x)>.5?p.y:p.x;vec2 c=vec2(a*.11,y*.42);vec2 ci=floor(c),cf=fract(c);alb=vec3(.030,.032,.040)*(.7+.6*nB.g);rough=.45;bump=.1;
      float wi=step(.16,cf.x)*step(cf.x,.84)*step(.24,cf.y)*step(cf.y,.70);float on=step(.60,h21(ci+17.));vec3 wc=mix(vec3(1.,.50,.18),vec3(.12,.66,1.),step(.55,h21(ci+5.)));if(y<1.2&&y>-7.4)emi+=wc*wi*on*.55;
      if(y<-7.9){alb=vec3(.012,.012,.016);rough=.3;emi+=qc*smoothstep(.22,.06,abs(y+9.6))*2.6;}}`},
  table:{env:.22,s:`
    // Rauchglas mit Leiterbahnen und umlaufendem Lichtband
    alb=vec3(.0065,.007,.011);vec4 c=nz(p*.0038),f=nz(p*.031);rough=.10+.16*f.g*c.r;nm=vec2(f.r-.5,f.g-.5)*.004;
    vec2 h=p/64.;vec2 hi=floor(h),hf=fract(h);float r=h21(hi*.37+5.);vec2 q=r<.5?hf:vec2(1.-hf.x,hf.y);float d1=abs(length(q)-.5),d2=abs(length(q-1.)-.5);float tr=1.-smoothstep(.006,.016,min(d1,d2));float no=1.-smoothstep(.035,.045,min(length(hf-vec2(.5,0.)),min(length(hf-vec2(0.,.5)),min(length(hf-vec2(.5,1.)),length(hf-vec2(1.,.5))))));
    float pu=fract((p.x+p.y)*.0016-uT*.05+r*.2);float gl=smoothstep(.0,.05,pu)*smoothstep(.22,.05,pu);vec3 tc=mix(vec3(.02,.55,.9),vec3(.9,.03,.32),smoothstep(-.25,.25,(p.x-hc.x)/hs.x*.5+(p.y-hc.y)/hs.y*.5));
    emi+=tc*(tr*(.075+.9*gl*step(.5,h21(hi+9.)))+no*.12);alb=mix(alb,vec3(.03,.032,.04),max(tr,no)*.8);
    float bd=smoothstep(1.4,.5,abs(de-22.));emi+=tc*bd*2.6+tc*exp(-abs(de-22.)*.10)*.05;`},
  dress(P){const{r,area,d,g,t}=P,O=(x,y,k,s)=>P.occ(x,y,k,s),PC=['#19d8ff','#ff2380','#ffb02a','#7d3cff','#ff5a1f'];
    if(d.l){P.put('lighthouse',46,46,{ry:.8});O(46,46,7,.4);P.light(46,46,'#19d8ff',20,1.6);return}
    const Bk=100/3;let megaAt=null;
    if(area>2&&h2(P.world(50,50)[0]/100+41|0,P.world(50,50)[1]/100+5|0)<.55){const c=[[16.7,16.7],[83.3,16.7],[16.7,83.3],[83.3,83.3]].filter(q=>g.land(...q)>13&&P.free(q[0],q[1],12));if(c.length){megaAt=c[r()*c.length|0];P.put('mega',megaAt[0],megaAt[1],{s:.96,ry:(r()*4|0)*Math.PI/2});P.take(megaAt[0],megaAt[1],13);O(...megaAt,13,.5);P.light(megaAt[0],megaAt[1],'#ff2380',22,1.5)}}
    if(P.t.t){const c=[[42,60],[60,42],[40,40],[60,60],[30,50],[50,30],[70,50],[50,70]].filter(q=>g.land(...q)>6&&P.free(q[0],q[1],2));const e=c.length?c[r()*c.length|0]:P.find(3,7,80);if(e){P.put('chest',e[0],e[1],{ry:r()*6.3,s:1.2});P.take(e[0],e[1],4);O(...e,3,.4);P.light(e[0],e[1],'#ffc81e',11,2.2)}}
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){const bx=(i+.5)*Bk,by=(j+.5)*Bk,[X,Z]=P.world(bx,by),R0=rng(((Math.round(X/Bk)+500)*733+(Math.round(Z/Bk)+500)*911)|0),city=fbm(X*.0115+40,Z*.0115+9,3);
      for(let a=0;a<2;a++)for(let b=0;b<2;b++){const x=bx+(a-.5)*11.6,y=by+(b-.5)*11.6,q=R0(),q2=R0(),q3=R0(),l=g.land(x,y);if(l<6.6||!P.free(x,y,5.4))continue;
        // Vor einer Figur (aus Blickrichtung) wird nur niedrig gebaut
        const[wx,wz]=P.world(x,y);let cap=40;for(const s of g.at){const[sx,sz]=P.world(s[0],s[1]),dx=wx-sx,dz=wz-sz,ds=Math.hypot(dx,dz);cap=Math.min(cap,dz>2&&Math.abs(dx)<15?Math.max(5.5,(ds-8)*.95+3):Math.max(9,(ds-6)*2.2+6))}
        let n,h;if(city>.52&&cap>19&&q<.72){n=['t1','t2','t3','t4'][q2*4|0];h={t1:28,t2:25,t3:26,t4:24}[n]}else if(cap>12&&q<.70){n=['m1','m2','m3'][q2*3|0];h=14}else if(q<.90){n=q2<.5?'l1':'l2';h=5}else{for(let u=0;u<4;u++)P.put(q2<.5?'tree_h':'tree_g',x+(R0()-.5)*7,y+(R0()-.5)*7,{ry:R0()*6,s:.8+R0()*.4});P.light(x,y,q2<.5?'#ff2380':'#2dff9a',8,.7);continue}
        const sy=Math.min(1,cap/h)*(.82+q3*.34);P.put(n,x,y,{ry:(q2*16|0)*Math.PI/2+Math.PI*0,s:1.02,sy,k:.85+q3*.3});P.take(x,y,5);O(x,y,5.6,.55);if(q3<.7)P.light(x,y,PC[(q2*37|0)%5],10,1.3)}}
    // Hafen: Container und Kräne an breiten Ufern, Laternen an den Straßen
    if(d.w.length&&area&&r()<.75){const c=P.find(3.6,4.6,30);if(c){P.put('cont',c[0],c[1],{ry:(r()*4|0)*Math.PI/2});O(...c,3.6,.5);if(r()<.6){const e=P.find(3,4,20,[c[0],c[1],10]);if(e){P.put('crane',e[0],e[1],{ry:r()*6.3,s:.9});O(...e,3,.4);P.light(e[0],e[1],'#ffb02a',9,1)}}}}
    if(area>1&&r()<.6){const c=P.find(3.2,8,20);if(c){P.put('holo',c[0],c[1],{s:1});P.light(c[0],c[1],'#19d8ff',11,1.8)}}
    for(let i=0;i<6;i++)for(let j=0;j<6;j++){const x=(i+.5)*100/6,y=(j+.5)*100/6;for(const[a,b,ry]of[[4.2,0,0],[0,4.2,Math.PI/2]]){const sx=(Math.floor(x/Bk)+(x%Bk>Bk/2?1:0))*Bk,sy=(Math.floor(y/Bk)+(y%Bk>Bk/2?1:0))*Bk,px=a?sx+(i%2?-4.2:4.2):x,py=b?sy+(j%2?-4.2:4.2):y;if(px<3||py<3||px>97||py>97||g.land(px,py)<4||g.brD(px,py)<9||r()<.45)continue;P.put('lamp',px,py,{ry:a?(i%2?0:Math.PI):(j%2?-Math.PI/2:Math.PI/2),s:.8})}}}});
