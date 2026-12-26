/* =====================================================================
   WELTREGELN — was man davon sieht: Schätze, Sandsturm, Polarlicht,
   Chips und Expresszug. Gerechnet wird in engine.js, hier wird
   nur gezeigt. Der Anzeige reicht der Stand: ruleSync vergleicht ihn mit
   dem, was auf dem Tisch zu sehen ist, und bringt beides zusammen.
   ===================================================================== */
const RTEXT={
  schatz:{n:'Tempelschätze',i:'S',t:'Neben dem Brett glänzen Schätze. Wer genau dort eine Karte anlegt, bekommt die Punkte, die daranstehen. Mit jeder Runde wird ein Schatz um 1 Punkt wertvoller, bis höchstens 6.'},
  sturm:{n:'Sandsturm',i:'storm',t:'Unter dem Sandsturm kann niemand eine Karte anlegen. Nach jeder Runde zieht er ein Feld weiter, der Pfeil zeigt wohin. Wo er war, legt er auf offenen Inseln Truhen frei.'},
  polar:{n:'Polarlicht',i:'polar',t:'In jeder vierten Runde leuchtet das Polarlicht. Alles, was in dieser Runde fertig wird, zählt doppelt.'},
  chips:{n:'Chips',i:'C',t:'Jede Person startet mit einem Chip. Für jedes fertige Gebiet, das dir Punkte bringt, bekommst du einen dazu. Mit einem Chip tauschst du deine gezogene Karte gegen eine andere. Übrige Chips zählen am Schluss je 1 Punkt.'},
  express:{n:'Expresszug',i:'train',t:'Bringt dir deine Karte sofort Punkte, kommt der Expresszug: Du ziehst gleich noch eine Karte. Das geht einmal pro Zug.'}};
const RV={rs:null,tz:{},st:null,au:null};
// Was die Anzeige über die Regel wissen muss, festgehalten im Moment des Zugs
const ruleState=S=>S.rule?JSON.parse(JSON.stringify({rule:S.rule,rn:S.rn,tz:S.tz,st:S.st,ch:S.rule==='chips'?S.pl.map(p=>p.ch):null,xt:S.sim?null:S.xt?S.cur:null})):null;

/* ---- Zustand auf den Tisch bringen ---- */
function ruleSync(rs,quick){RV.rs=rs;if(!rs){ruleClear();return}
  if(rs.tz){const on=new Set(rs.tz.map(z=>z.k));for(const k in RV.tz)if(!on.has(k))tzOff(k,quick);for(const z of rs.tz){const o=RV.tz[z.k]||tzOn(z.k,z.v,quick);if(o.v!==z.v){o.v=z.v;o.tag.e.querySelector('b').textContent=z.v;o.pop=1}}}
  if(rs.st)stormTo(rs.st,quick);if(rs.rule==='polar')aurora(rs.rn%4===0,quick);if(rs.ch)rs.ch.forEach((n,p)=>{if(Z.pl[p])Z.pl[p].ch=n});drawRule()}
function ruleClear(){for(const k in RV.tz)tzOff(k,true);if(RV.st){scene.remove(RV.st.g);free3(RV.st.g);RV.st=null}if(RV.au){scene.remove(RV.au.g);free3(RV.au.g);RV.au=null}if(RV.tr){scene.remove(RV.tr);RV.tr=null}RV.rs=null;RV.boost=0;$('rcard').classList.remove('on');drawRule()}
const free3=g=>g.traverse(o=>{if(o.geometry&&!o.userData.keep)o.geometry.dispose();if(o.material&&o.material.isShaderMaterial&&!o.userData.keepM)o.material.dispose()});
const addMat=(uni,vs,fs,o={})=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:o.normal?T.NormalBlending:T.AdditiveBlending,uniforms:{uT:U.uT,a:{value:1},...uni},vertexShader:vs,fragmentShader:fs,...(o.top?{depthTest:false}:{})});
const VS='varying vec2 v;varying vec3 w;void main(){v=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}';

/* ---- Tempelschatz: Truhe im Lichtschein, daneben ihr Wert ---- */
const TZS=8;
function tzOn(k,v,quick){const[x,y]=xy(k),g=new T.Group(),c=new T.Mesh(geoOf(Wd.id,'chest',0),matProp),gold=C3('#ffc24a',1.5);c.scale.setScalar(TZS);c.rotation.y=.5+h2(x,y)*.8;c.castShadow=true;c.userData.keep=true;g.add(c);
  const ray=new T.Mesh(new T.CylinderGeometry(36,22,96,30,1,true).translate(0,48,0),addMat({c:{value:gold}},VS,'uniform float uT,a;uniform vec3 c;varying vec2 v;varying vec3 w;void main(){float s=.5+.5*sin(v.x*50.3+uT*.9)*sin(v.x*31.4-uT*1.3);gl_FragColor=vec4(c,a*.42*pow(max(0.,1.-v.y),1.6)*(.35+.65*s));}'));ray.renderOrder=7;g.add(ray);
  const spot=new T.Mesh(new T.PlaneGeometry(92,92).rotateX(-Math.PI/2),addMat({c:{value:gold}},VS,'uniform float uT,a;uniform vec3 c;varying vec2 v;varying vec3 w;void main(){vec2 p=v*2.-1.;float d=length(p),t=atan(p.y,p.x),r=.6+.4*sin(t*9.+uT*.6)*sin(t*5.-uT*.8);gl_FragColor=vec4(c,a*(exp(-d*d*4.2)*.75+smoothstep(1.,.2,d)*.22*r));}'));spot.position.y=.4;spot.renderOrder=3;g.add(spot);
  g.position.set(x*100,-11.2,y*100);scene.add(g);const tag=attach(el(`<div class="val"><span>${ic('S')}<b>${v}</b></span></div>`),x*100,16,y*100),o=RV.tz[k]={g,c,ray,spot,tag,v,k,h:-11.2,on:quick?1:0,pop:0};if(!quick)AUD.fx('gold',0,1);kick();return o}
function tzOff(k,quick){const o=RV.tz[k];if(!o)return;delete RV.tz[k];o.tag.off();const end=()=>{scene.remove(o.g);free3(o.g);kick()};if(quick)return end();const y0=o.g.position.y;anim(620,t=>{o.g.position.y=y0+46*sm(t);o.c.rotation.y+=.16;o.c.scale.setScalar(TZS*(1-t*t*t));o.ray.material.uniforms.a.value=1-t;o.spot.material.uniforms.a.value=1-t},end)}

/* ---- Sandsturm: kreisende Schwaden über drei mal drei Feldern ---- */
let puffT=null;const puffTex=()=>puffT||(puffT=(()=>{const n=96,d=new Uint8Array(n*n*4);for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=j/n*2-1,y=i/n*2-1,r=Math.hypot(x,y),f=fbm(x*2.3+9,y*2.3+4,4),a=clamp((1-r)*1.5)*clamp((f-.28)*2.4);d.set([255,255,255,a*255],(i*n+j)*4)}const t=new T.DataTexture(d,n,n);t.needsUpdate=true;t.magFilter=t.minFilter=T.LinearFilter;t.wrapS=t.wrapT=T.RepeatWrapping;return t})());
function stormMake(){const g=new T.Group(),n=tier==='low'?46:tier==='mid'?70:110,q=new T.InstancedBufferGeometry(),r=rng(5),s=new Float32Array(n*4),w=new Float32Array(n*2);q.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));q.setIndex([0,1,2,0,2,3]);
  for(let i=0;i<n;i++){const u=Math.sqrt(r());s.set([r()*TAU,16+u*132,4+Math.pow(r(),1.5)*96*(1-u*.62),24+r()*32],i*4);w.set([r(),r()],i*2)}q.setAttribute('s',new T.InstancedBufferAttribute(s,4));q.setAttribute('w',new T.InstancedBufferAttribute(w,2));q.instanceCount=n;
  const m=new T.Mesh(q,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.uT,a:{value:0},tx:{value:puffTex()},c0:{value:C3('#8a5a30',.9)},c1:{value:C3('#f0c48a',1.25)}},
    vertexShader:'attribute vec4 s;attribute vec2 w;uniform float uT;varying vec2 v;varying float k,h;void main(){float sp=uT*(46.+30.*w.x)/(s.y+26.),A=s.x+sp;vec3 p=vec3(cos(A)*s.y,s.z+sin(uT*.8+w.y*20.)*3.,sin(A)*s.y);p=(modelMatrix*vec4(p,1.)).xyz;float b=A*.6+w.y*6.28;vec2 q=mat2(cos(b),-sin(b),sin(b),cos(b))*position.xy;v=position.xy*.5+.5;h=s.z/78.;k=.55+.45*w.x;vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);gl_Position=projectionMatrix*viewMatrix*vec4(p+rt*q.x*s.w*1.25+up*q.y*s.w*.8,1.);}',
    fragmentShader:'uniform sampler2D tx;uniform float a;uniform vec3 c0,c1;varying vec2 v;varying float k,h;void main(){float t=texture2D(tx,v).a;gl_FragColor=vec4(mix(c0,c1,clamp(.12+h*.55+(v.y-.3)*.8,0.,1.))*(.8+.3*k),t*a*k*.62);}'}));m.frustumCulled=false;m.renderOrder=7;g.add(m);
  // Schleier am Boden: zeigt, welche neun Felder gesperrt sind. Der Rand franst aus wie treibender Sand
  const f=new T.Mesh(new T.PlaneGeometry(316,316).rotateX(-Math.PI/2),addMat({c:{value:C3('#e0ab6c',1)},a:{value:0},tx:{value:puffTex()}},VS,'uniform sampler2D tx;uniform float uT,a;uniform vec3 c;varying vec2 v;varying vec3 w;void main(){vec2 p=v*2.-1.;vec2 q=max(abs(p)-.72,0.);float d=length(p),t=atan(p.y,p.x),n=texture2D(tx,fract(p*.42+vec2(uT*.05,-uT*.03)+.5)).a,m=max(max(abs(p.x),abs(p.y))-.72,0.)<=0.?0.:length(q)/.27;float s=.5+.5*sin(t*2.+d*9.-uT*1.9+n*3.),z=.5+.5*sin(t*3.-d*15.-uT*2.6+n*4.),e=smoothstep(1.,.55,m+(n-.35)*.55);float r=smoothstep(.35,.85,m)*e;gl_FragColor=vec4(mix(c*.62,c*1.12,s*.6+z*.4),a*e*(.42+.26*s*z+.20*r));}',{normal:1}));f.position.y=9;f.renderOrder=6;g.add(f);
  // Pfeile an der Kante: dorthin zieht er als Nächstes
  const p=new T.Mesh(new T.PlaneGeometry(74,96).rotateX(-Math.PI/2),addMat({c:{value:C3('#ffd28a',1.7)},a:{value:0}},VS,'uniform float uT,a;uniform vec3 c;varying vec2 v;varying vec3 w;void main(){vec2 p=vec2(abs(v.x*2.-1.),v.y);float q=p.y*3.+p.x*.95-.45,f=fract(q),n=floor(q);float l=smoothstep(.10,.20,f)*smoothstep(.62,.50,f)*step(0.,n)*step(n,2.)*smoothstep(1.,.93,p.x);float k=.45+.55*smoothstep(.0,.5,fract(uT*.8-n*.26));gl_FragColor=vec4(c,a*l*k);}',{normal:1,top:1}));p.renderOrder=8.2;g.add(p);return{g,m,f,p,x:0,y:0}}
function stormTo(t,quick){let o=RV.st,neu=!o;if(!o){o=RV.st=stormMake();scene.add(o.g);o.g.position.set(t.x*100,0,t.y*100)}const x0=o.g.position.x,z0=o.g.position.z,set=v=>{o.m.material.uniforms.a.value=v;o.f.material.uniforms.a.value=v},pa=o.p.material.uniforms.a;
  const arrow=()=>{o.p.rotation.y=-t.d*Math.PI/2;o.p.position.set(DX[t.d]*178,14,DY[t.d]*178)};if(quick){o.g.position.set(t.x*100,0,t.y*100);set(1);arrow();pa.value=1;kick();return}
  if(neu){arrow();anim(900,q=>{set(q);pa.value=q});return}if(x0===t.x*100&&z0===t.y*100){arrow();return}AUD.fx('storm');anim(260,q=>{pa.value=1-q},()=>{arrow();anim(1100,q=>{const e=sm(q);o.g.position.x=lerp(x0,t.x*100,e);o.g.position.z=lerp(z0,t.y*100,e)},()=>anim(300,q=>{pa.value=q}))})}

/* ---- Polarlicht: Vorhänge rund ums Brett, dazu ein Schimmer auf allen Karten ---- */
function auroraMake(){const g=new T.Group(),mk=(rad,seed,h)=>{const n=150,P=[],Uv=[],I=[];for(let i=0;i<=n;i++){const a=i/n*TAU,q=rad+Math.sin(a*3+seed)*.07+Math.sin(a*7+seed*2)*.035;for(const s of[0,1]){P.push(Math.cos(a)*q,s*h,Math.sin(a)*q);Uv.push(i/n,s)}if(i<n){const o=i*2;I.push(o,o+1,o+2,o+1,o+3,o+2)}}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('uv',new T.Float32BufferAttribute(Uv,2));q.setIndex(I);
    const m=new T.Mesh(q,addMat({a:{value:0},c0:{value:C3('#2dffa8',1.25)},c1:{value:C3('#7a5cff',1.2)},ce:{value:new T.Vector3()},sd:{value:seed}},VS,'uniform float uT,a,sd;uniform vec3 c0,c1,ce;varying vec2 v;varying vec3 w;float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(fract(sin(i*127.1+sd)*43758.5),fract(sin((i+1.)*127.1+sd)*43758.5),f);}void main(){float x=v.x*TAU_;float s=n1(x*9.+uT*.35)*.6+n1(x*31.-uT*.6)*.4,b=n1(x*3.-uT*.12);vec2 d=normalize(w.xz-ce.xz),q=normalize(cameraPosition.xz-ce.xz);float near=smoothstep(.55,-.25,dot(d,q));float y=v.y;float f=smoothstep(0.,.06,y)*pow(max(0.,1.-y),1.3)*(.35+1.1*s*s)*smoothstep(.12,.75,b);gl_FragColor=vec4(mix(c0,c1,clamp(y*1.25+.25*(s-.5),0.,1.)),a*f*near*.85);}'.replace(/TAU_/g,'6.28318')));m.frustumCulled=false;m.renderOrder=7;return m};
  g.add(mk(1,1.7,1),mk(1.16,4.1,1.35));
  const f=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),addMat({a:{value:0},c0:{value:C3('#36ffb0',1)},c1:{value:C3('#6f8cff',1)}},VS,'uniform float uT,a;uniform vec3 c0,c1;varying vec2 v;varying vec3 w;void main(){vec2 p=w.xz*.006;float s=sin(p.x*1.7+p.y*.8+uT*.35+sin(p.y*2.1-uT*.27)*1.4),z=sin(p.x*.9-p.y*1.9-uT*.22);float k=pow(.5+.5*s,3.)*.75+pow(.5+.5*z,4.)*.5;vec2 e=smoothstep(0.,.22,v)*smoothstep(1.,.78,v);gl_FragColor=vec4(mix(c0,c1,.5+.5*z),a*k*e.x*e.y*.20);}'));f.position.y=34;f.renderOrder=7;g.add(f);return{g,f,on:false,v:0}}
function aurora(on,quick){let o=RV.au;if(!o){if(!on)return;o=RV.au=auroraMake();scene.add(o.g)}if(o.on===on)return;o.on=on;const a=o.v;if(on&&!quick)AUD.fx('polar');anim(quick?1:1600,t=>{o.v=lerp(a,on?1:0,sm(t));o.g.traverse(m=>{if(m.material)m.material.uniforms.a.value=o.v})},()=>{o.g.visible=o.on||o.v>0})
  o.g.visible=true}

/* ---- Expresszug: rauscht auf einer Lichtspur über das Brett ---- */
function express(k){const[x,y]=xy(k),L=820,n=6,g=new T.Group(),s=3.1,h=30;for(let i=0;i<n;i++){const m=new T.Mesh(geoOf('tokyo','mover',0),matProp);m.userData.keep=true;m.scale.setScalar(s);m.position.z=-i*9.45*s;g.add(m)}
  const tr=new T.Mesh(new T.PlaneGeometry(15,L*2).rotateX(-Math.PI/2),addMat({a:{value:0},q:{value:0},c:{value:C3('#ff8fb0',1.5)}},VS,'uniform float a,q,uT;uniform vec3 c;varying vec2 v;varying vec3 w;void main(){float x=abs(v.x*2.-1.),l=smoothstep(.62,.72,x)*smoothstep(.95,.85,x)+.22*(1.-x);float y=1.-v.y,k=smoothstep(q,q-.05,y);gl_FragColor=vec4(c,a*l*k*smoothstep(0.,.1,v.y)*smoothstep(1.,.9,v.y));}'));tr.position.set(x*100,h-.4,y*100);tr.rotation.y=Math.PI/2+.0;tr.renderOrder=7;const G_=new T.Group();G_.add(g,tr);
  // Der Zug fährt von links nach rechts durchs Bild, egal wie die Kamera steht
  const ya=V.yaw+Math.PI/2+.18;tr.rotation.y=ya;g.rotation.y=ya;scene.add(G_);RV.tr=G_;AUD.fx('train');const c=Math.cos(ya),q=Math.sin(ya);
  anim(1500,t=>{const e=t<.5?2*t*t:1-2*(1-t)*(1-t),z=lerp(-L*.75,L*.75+170,lerp(t,e,.25));g.position.set(x*100+q*z,h,y*100+c*z);tr.material.uniforms.a.value=Math.min(1,t*6)*(t>.8?(1-t)*5:1);tr.material.uniforms.q.value=clamp(t*2.6)},()=>{scene.remove(G_);tr.geometry.dispose();tr.material.dispose();if(RV.tr===G_)RV.tr=null;kick()})}

/* ---- Jeder Frame ---- */
ruleTick=(dt,t)=>{for(const k in RV.tz){const o=RV.tz[k];o.on=Math.min(1,o.on+dt*1.8);const up=hold&&hold.k===k?HOV+13:Z.tiles[k]?10:-11.2;o.h+=(up-o.h)*(1-Math.exp(-dt*9));o.g.position.y=o.h+(up>0?1.6*Math.sin(t*2.2):0);o.spot.visible=up<0;o.tag.y=o.h+46;o.pop=Math.max(0,o.pop-dt*1.6);const s=sm(o.on)*(1+.35*Math.sin(o.pop*Math.PI));o.c.scale.setScalar(TZS*Math.max(.01,s));o.ray.material.uniforms.a.value=o.on;o.spot.material.uniforms.a.value=o.on}
  if(RV.au&&RV.au.g.visible){const b=tabR,o=RV.au,cx=(b[0]+b[1])/2,cz=(b[2]+b[3])/2,rx=(b[1]-b[0])*.47,rz=(b[3]-b[2])*.47;o.g.children.forEach((m,i)=>{if(i<2){m.position.set(cx,-6,cz);m.scale.set(rx,135,rz);m.material.uniforms.ce.value.set(cx,0,cz)}else{m.position.x=cx;m.position.z=cz;m.scale.set(rx*1.9,1,rz*1.9)}})}};

/* ---- Ereignisse eines Zugs vorführen. ev = Schätze aus dem Protokoll ---- */
async function ruleShow(we,rs,ev,fast){if(!rs)return;const id=GM.game,on=()=>GM.game===id&&S,sm_=!!S.sim,pos=k=>xy(k).map(v=>v*100);
  if(fast||document.hidden){for(const e of ev)if(e.k==='S')score(e.w[0],e.v,1);for(const e of we)if(e.t==='truhe'&&Z.tiles[e.k])Z.tiles[e.k].t=2;if(we.some(e=>e.t==='truhe'))syncTiles();ruleSync(rs,true);rail();return}
  for(const e of we){if(!on())return;const p=e.p,me=p===who();
    if(e.t==='schatz'){const[x,z]=pos(e.k);AUD.fx('treasure',0,sm_&&!me);tzOff(e.k);puff(x,z,'#ffc24a',1100);floater(x,34,z,'+'+e.v,'big g');score(p,e.v,1);if(sm_&&!me)feed(ev.find(q=>q.k==='S'));else toast(`${ic('S')} ${solo()&&mine(p)?'Du findest':nm(p)+' findet'} einen Tempelschatz: ${pts(e.v)}`,2300);if(!sm_)await zz(900)}
    if(e.t==='sturm'){if(CFG.follow&&!sm_&&!inView(e.x+','+e.y,40))bringIn(e.x+','+e.y,120);stormTo(rs.st);if(!sm_)await zz(1250)}
    if(e.t==='truhe'){await zz(sm_?1250:150);if(!on())return;const[x,z]=pos(e.k);if(Z.tiles[e.k])Z.tiles[e.k].t=2;syncTiles();puff(x,z,'#ffc24a',900);AUD.fx('gold');toast(`${ic('S')} Der Sturm hat eine Truhe freigelegt.`,2200);if(!sm_)await zz(600)}
    if(e.t==='polar'){if(e.on){toast(`${ic('polar')} Polarlicht! In dieser Runde zählt alles Fertige doppelt.`,3000)}aurora(e.on);if(!sm_)await zz(e.on?900:200)}
    if(e.t==='zug'&&rs.rule==='express'){if(e.p!=null&&Z.last||S.h){const k=sm_?S.h[p].last||Z.last:Z.last;if(!sm_||me)express(k||'0,0');if(!sm_||me)toast(`${ic('train')} Expresszug! ${mine(p)&&(sm_||solo())?'Du ziehst':nm(p)+' zieht'} noch eine Karte.`,2300);if(!sm_)await zz(1050)}}
    if(e.t==='chip'){const b=plate(p);if(b){const c=el(`<span class="bub">+1 ${ic('C')}</span>`);b.append(c);setTimeout(()=>c.remove(),1700)}if(me)AUD.fx('chip')}}
  if(on()){ruleSync(rs);rail()}}

/* ---- Anzeige im Ablagebereich und Erklärung ---- */
function ruleLine(){const r=RV.rs;if(!r)return'';const n=4-r.rn%4;
  if(r.rule==='schatz'){const v=r.tz.map(z=>z.v).sort();return v.length?`Schatz: ${v.join(' und ')} P.`:'Kein Schatz'}if(r.rule==='sturm')return'Sandsturm';if(r.rule==='polar')return n===4?'Alles zählt doppelt':`Polarlicht in ${pn(n,'Runde','Runden')}`;
  if(r.rule==='chips'){const p=S&&who();return p>=0&&S?pn(S.pl[p].ch,'Chip','Chips'):'Chips'}
  if(r.rule==='express'){const p=S&&(S.sim?who():S.cur);return S&&(S.sim?p>=0&&S.h[p].x&&S.h[p].ph!=='done':S.xt)?'Extrakarte':'Expresszug'}return''}
function drawRule(){const b=$('rule');if(!b)return;const r=GM.mode&&RV.rs;b.hidden=!r;if(!r)return;const x=RTEXT[r.rule],h=ic(x.i)+`<span>${ruleLine()}</span>`;if(b._h!==h){b._h=h;b.innerHTML=h}b.classList.toggle('hot',r.rule==='polar'&&r.rn%4===0);b.setAttribute('aria-label',`Zusatzregel ${x.n}: ${ruleLine()}. Erklärung öffnen`);b.onclick=()=>{AUD.fx('ui');openRule(r.rule)}}
function openRule(id){if(isOpen('weltregel'))return;const x=RTEXT[id],q=sheet(x.n,{id:'weltregel'});q.body.append(el(`<div class="wr">${ic(x.i)}<p>${x.t}</p></div>`),el('<p class="note" style="margin-top:14px">Das ist die Zusatzregel dieser Welt. Ihr habt sie beim Aufstellen der Runde eingeschaltet.</p>'))}
// Zu Beginn einer Runde kurz sagen, was hier anders ist
function ruleCard(){const c=$('rcard');if(!S||!S.rule){c.classList.remove('on');return}const x=RTEXT[S.rule];c.innerHTML=`${ic(x.i)}<div><h3>${x.n}</h3><p>${x.t}</p></div><button class="sub">Verstanden</button>`;c.classList.add('on');clearTimeout(RV.ct);const off=()=>c.classList.remove('on');c.onclick=off;RV.ct=setTimeout(off,14000)}
