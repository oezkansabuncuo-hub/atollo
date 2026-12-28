/* =====================================================================
   GRAFIK — Renderer, Licht, Materialien, Kinoeffekte
   Das Bild entsteht in HDR und läuft danach durch Tiefenschärfe,
   Leuchten, Farbstimmung und Vignette.
   ===================================================================== */
const T=self.THREE;
let R=null,scene,cam,sun,hemi,W=1,H=1,PX=1,RES=1,FAHRT=1,tier='high',HDR=true; // RES: Anteil der vollen Auflösung, FAHRT: derselbe Anteil auf Handys, während die Kamera fährt
const TIERS={
  low:  {px:.75e6,pr:1,  ms:0,bloom:3,dof:0,ao:0,sh:1024,dens:.45,lod:300,near:0},
  mid:  {px:1.5e6,pr:1.5,ms:4,bloom:4,dof:0,ao:0,sh:2048,dens:.7, lod:230,near:0},
  high: {px:3.4e6,pr:2,  ms:4,bloom:5,dof:1,ao:1,sh:4096,dens:1,  lod:165,near:1},
  ultra:{px:7e6,  pr:2,  ms:4,bloom:6,dof:1,ao:1,sh:4096,dens:1.2,lod:110,near:1}};
// Handys zeichnen so scharf, wie ihr Bildschirm ist. Dafür glättet ein einfacheres Verfahren die Kanten (ms:0), und Rauschmuster sind sparsamer (an).
// Die hohe Stufe hat dort denselben Bewuchs und dieselben Schatten wie am Computer, aber keine Tiefenschärfe: Auf kleinem Bildschirm wirkt sie nur unscharf
if(COARSE){const h={px:1.9e6,pr:2,ms:0};Object.assign(TIERS.high,h,{px:2.3e6,pr:2.6,an:4,sh:2048,dof:0,bloom:4});Object.assign(TIERS.mid,h,{an:2});Object.assign(TIERS.low,h,{an:1})}
let Q=TIERS.high;
const C3=(c,k=1)=>{const q=new T.Color(c);return new T.Vector3(q.r*k,q.g*k,q.b*k)};
// Gemeinsame Werte für alle Shader
const U={uT:{value:0},tN:{value:null},tNm:{value:null},uWind:{value:1},uSnow:{value:0},uToon:{value:0},uEm:{value:1},uSunC:{value:new T.Vector3(1,1,1)},uSunD:{value:new T.Vector3(0,1,0)},uRain:{value:0}};

/* ---- Rauschtexturen, einmal beim Start berechnet ---- */
function noiseTextures(){
  const n=256,pv=(x,y,p,s)=>{const i=Math.floor(x),j=Math.floor(y),u=sm(x-i),v=sm(y-j),h=(a,b)=>h2(((a%p)+p)%p+s*131,((b%p)+p)%p+s*57);return lerp(lerp(h(i,j),h(i+1,j),u),lerp(h(i,j+1),h(i+1,j+1),u),v)};
  const fb=(x,y,p,o,s)=>{let a=0,k=.5,t=0;for(let i=0;i<o;i++){a+=pv(x*p,y*p,p,s+i)*k;t+=k;k*=.5;p*=2}return a/t};
  const cells=[];for(let i=0;i<8;i++)for(let j=0;j<8;j++)cells.push([(i+h2(i,j+91))/8,(j+h2(i+77,j))/8]);
  const A=new Uint8Array(n*n*4),F=new Float32Array(n*n),V=new Float32Array(n*n);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i/n,v=j/n,q=j*n+i;let a=9,b=9;
    const ci=Math.floor(u*8),cj=Math.floor(v*8);
    for(let x=-1;x<2;x++)for(let y=-1;y<2;y++){const c=cells[((ci+x+8)%8)*8+(cj+y+8)%8];let dx=Math.abs(c[0]-u),dy=Math.abs(c[1]-v);if(dx>.5)dx=1-dx;if(dy>.5)dy=1-dy;const d=Math.hypot(dx,dy)*8;if(d<a){b=a;a=d}else if(d<b)b=d}
    const f=fb(u,v,4,5,1),g=fb(u,v,16,4,9);F[q]=g*.7+pv(u*64,v*64,64,31)*.3;V[q]=fb(u,v,6,3,21);
    A[q*4]=clamp((f-.5)*1.7+.5)*255;A[q*4+1]=clamp((g-.5)*1.6+.5)*255;A[q*4+2]=clamp((b-a)*1.1)*255;A[q*4+3]=h2(i*7+3,j*13+5)*255}
  const B=new Uint8Array(n*n*4),at=(M,i,j)=>M[((j+n)%n)*n+(i+n)%n];
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=(j*n+i)*4;B[q]=clamp((at(F,i-1,j)-at(F,i+1,j))*2.2+.5)*255;B[q+1]=clamp((at(F,i,j-1)-at(F,i,j+1))*2.2+.5)*255;B[q+2]=clamp((at(V,i-1,j)-at(V,i+1,j))*7+.5)*255;B[q+3]=clamp((at(V,i,j-1)-at(V,i,j+1))*7+.5)*255}
  const tx=d=>{const t=new T.DataTexture(d,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t};
  U.tN.value=tx(A);U.tNm.value=tx(B)}

/* ---- Materialien: three.js-Standardmaterial mit eigener Oberfläche ---- */
const VH=`varying vec3 vWP;uniform float uT,uWind;`;
const FH=`varying vec3 vWP;uniform sampler2D tN,tNm;uniform float uT,uSnow,uToon,uEm,uRain;uniform vec3 uSunC,uSunD;
vec4 nz(vec2 p){return texture2D(tN,p);}
vec3 wnorm(vec3 n){return normalize((vec4(n,0.)*viewMatrix).xyz);}
vec3 vnorm(vec3 n){return normalize((viewMatrix*vec4(n,0.)).xyz);}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// Würfel aus ganzen Zahlen: rechnet hier genau wie hi() im Spielcode
float hi(int x,int y,int s){uint h=uint(x)*374761393u+uint(y)*668265263u+uint(s)*1274126177u;h=(h^(h>>13))*1274126177u;return float((h^(h>>16))&1023u)/1024.;}
`;
const LIT=`
  if(uToon>0.){vec3 al=max(diffuseColor.rgb,vec3(.004));float k=reflectedLight.directDiffuse.g*PI/(al.g*uSunC.g);
    float s=smoothstep(.10,.16,k)*.62+smoothstep(.52,.58,k)*.38;
    reflectedLight.directDiffuse=mix(reflectedLight.directDiffuse,al*uSunC*RECIPROCAL_PI*s,uToon);
    reflectedLight.directSpecular*=1.-uToon*.7;}
`;
let hookId=0;
function hook(mat,{vd='',vm='',fd='',surf='',lit='',u={}}){
  const id='a'+(++hookId);mat.userData.u=u;
  mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U,u);
    s.vertexShader=VH+'\n'+vd+'\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      ${vm}
      vec4 w_=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        w_=instanceMatrix*w_;
      #endif
      vWP=(modelMatrix*w_).xyz;`);
    s.fragmentShader=FH+'\n'+fd+'\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+surf).replace('#include <aomap_fragment>','#include <aomap_fragment>\n'+lit+LIT)};
  mat.customProgramCacheKey=()=>id;return mat}

let matProp,matGround={},matWater,matTable={};
// Material für alle Modelle: Farbe je Ecke, aM = (Rauheit, Metall, Leuchten oder Fassade, Wind)
function propMaterial(){
  return hook(new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,side:T.DoubleSide}),{
    vd:`attribute vec4 aM;varying vec4 vM;varying vec3 vF;varying vec3 vI;`,
    vm:`vM=aM;
      #ifdef USE_INSTANCING
        vec3 iP=instanceMatrix[3].xyz;vec3 iS=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      #else
        vec3 iP=modelMatrix[3].xyz;vec3 iS=vec3(1.);
      #endif
      vI=iP;
      // Fassaden messen in Weltmaß, damit Fenster nie verzerren
      vF=abs(normal.y)>.7?vec3(-1.):vec3((abs(normal.x)>.5?position.z*iS.z:position.x*iS.x),position.y*iS.y,abs(normal.x)>.5?1.:2.);
      float sw=sin(uT*1.1+iP.x*.045+iP.z*.06)*.7+sin(uT*2.7+iP.z*.13+iP.x*.03)*.3;
      transformed.x+=sw*aM.w*uWind*position.y*.022;transformed.z+=sw*aM.w*uWind*position.y*.012;`,
    fd:`varying vec4 vM;varying vec3 vF;varying vec3 vI;uniform vec3 uFa,uFb,uFc,uFw,uHz1,uHz2;uniform float uFk,uFg,uNeon,uHz;`,
    surf:`roughnessFactor*=vM.x;metalnessFactor*=vM.y;
      vec3 wN=wnorm(normal);
      // feine Unregelmäßigkeit, damit nichts nach Plastik aussieht
      float g1=nz(vWP.xz*.021+vWP.y*.017).g,g2=nz(vWP.xz*.11+vWP.y*.09).a;
      diffuseColor.rgb*=.84+.30*g1+.08*(g2-.5);
      if(vM.w>.45){ // Laub: blattfeine Struktur in Farbe und Licht
        vec3 q=vWP*.36;float a1=nz(q.xz+q.y*.71).g,a2=nz(q.zy*2.3+q.x*1.1).a,a3=nz(q.xy*1.27+q.z*.53).g;
        diffuseColor.rgb*=mix(.40,1.42,smoothstep(.26,.76,a1*.5+a3*.5))*(.84+.32*a2);
        wN=normalize(wN+(vec3(a1,a3*.7,a2)-vec3(.5,.35,.5))*1.35);normal=vnorm(wN);}
      // Neonstadt: Nur manche Häuser haben ihr Neon an (Leuchtwert ab 100, Tafeln und Bildwände)
      float nw=uNeon<1.?hi(int(floor(vI.x)),int(floor(vI.z)),23):1.,an=mix(.05,1.,step(1.-uNeon,nw));
      if(vM.z>90.)totalEmissiveRadiance+=diffuseColor.rgb*(vM.z-100.)*uEm*an;else if(vM.z>.0)totalEmissiveRadiance+=diffuseColor.rgb*vM.z*uEm;
      if(vM.z<-7.5){ // Bildwand: große, langsam ziehende Formen in zwei Farben
        vec2 q=vF.z>0.?vF.xy:vec2(0.);float s0=h21(floor(vI.xz*.61)*.17+vF.z),t=uT*.22+s0*20.;vec2 fw=fwidth(q);float fe=smoothstep(.6,2.2,max(fw.x,fw.y));
        float b=length(q-vec2(sin(t)*1.3,6.+3.*sin(t*.7+s0*9.))),a=.5+.5*sin(q.y*.62+1.4*sin(q.x*.8+t)+t*1.6),rg=smoothstep(.16,.02,abs(fract(b*.24-t*.30)-.5)-.16);
        vec3 c1=diffuseColor.rgb,c2=mix(vec3(.05,.42,.90),vec3(.42,.08,.95),step(.5,s0))*.8,im=mix(c1,c2,a)*(.30+.85*rg)*(.82+.18*sin(q.y*21.));
        totalEmissiveRadiance+=mix(im,(c1+c2)*.33,fe)*1.5*uEm*mix(.06,1.,step(.42,nw));diffuseColor.rgb*=.10;}
      else if(vM.z<-3.5){ // Leuchttafel: laufende, abstrakte Zeichen
        vec2 q=vF.z>0.?vF.xy:vec2(0.);float s0=h21(floor(vI.xz*.61)*.17+vF.z);float fr=floor(uT*(.35+.5*s0)+s0*9.);vec2 g=vec2(q.x*1.9,q.y*1.9),id=floor(g),f=fract(g);
        float on=step(.44,h21(id*.193+fr*1.31+s0*7.))*step(.14,f.x)*step(.14,f.y);float bar=step(.62,h21(vec2(floor(q.y*.95),fr+s0*3.)));float sc=.72+.28*sin(q.y*19.-uT*7.);
        vec3 c0=diffuseColor.rgb;vec2 fw=fwidth(q)*1.9;float fe=smoothstep(.35,1.1,max(fw.x,fw.y));totalEmissiveRadiance+=c0*mix((.34+1.9*mix(on,bar,step(.55,s0)))*sc,.95,fe)*uEm*an*(-vM.z-3.);diffuseColor.rgb*=.1;}
      else if(vM.z<-.5&&vF.z>0.){ // Fassade mit Fenstern
        float ty=floor(-vM.z+.5);vec2 cs=(ty<1.5?vec2(1.35,1.75):ty<2.5?vec2(2.6,2.1):vec2(1.9,2.3))*uFg;
        vec2 q=vF.xy/cs;vec2 id=floor(q),f=fract(q);float sd=h21(id*.137+floor(vI.xz*.37)*.061+vF.z*3.1);
        float win=step(.17,f.x)*step(f.x,.83)*step(.22,f.y)*step(f.y,.80);
        float on=step(1.-uFk,sd);vec3 lc=mix(uFa,mix(uFb,uFc,step(.5,fract(sd*17.3))),step(.72,fract(sd*7.7)));
        float dimm=.35+.9*fract(sd*31.7);
        diffuseColor.rgb=mix(diffuseColor.rgb,uFw,win);roughnessFactor=mix(roughnessFactor,.12,win);
        vec2 fw=fwidth(q);float fe=smoothstep(.30,.95,max(fw.x,fw.y));totalEmissiveRadiance+=mix(lc*win*on*dimm,(uFa*.7+uFb*.15+uFc*.15)*uFk*.30,fe)*uEm; // aus der Ferne der Mittelwert, sonst flimmert es
        diffuseColor.rgb*=.82+.18*step(.06,f.y);}
      if(uSnow>0.&&vM.z<=0.){float fi=step(.3,vM.w)*step(vM.w,.45);float sn=smoothstep(.42-.27*fi,.70-.20*fi,wN.y+(g1-.5)*(.35+.35*fi)+(g2-.5)*.25*fi)*uSnow;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.91,.97),sn);roughnessFactor=mix(roughnessFactor,.78,sn);metalnessFactor*=1.-sn;}
      if(uRain>0.){float up=smoothstep(.5,.95,wN.y);roughnessFactor=mix(roughnessFactor,.16,up*uRain*.8);diffuseColor.rgb*=1.-.3*up*uRain;}
      if(uHz>0.){ // Dunst, der von unten an den Häusern hochleuchtet
        float h=smoothstep(17.,1.,vWP.y)*uHz*(.45+.9*nz(vWP.xz*.0067+vec2(uT*.0011,uT*.0006)).r);diffuseColor.rgb*=1.-h*.8;totalEmissiveRadiance=totalEmissiveRadiance*(1.-h*.3)+mix(uHz1,uHz2,smoothstep(.44,.60,nz(vWP.xz*.0019+.35).r))*h*.16;}`,
    u:{uFa:{value:new T.Vector3(1,.7,.35)},uFb:{value:new T.Vector3(.4,.7,1)},uFc:{value:new T.Vector3(1,.4,.7)},uFw:{value:new T.Vector3(.012,.015,.02)},uFk:{value:.4},uFg:{value:1},uNeon:{value:1},uHz:{value:0},uHz1:{value:new T.Vector3()},uHz2:{value:new T.Vector3()}}})}

// Boden: Netz mit Küstenabstand aL, aX=(Schatten,Weg,Wald,frei), aG = eingebackenes Lampenlicht
const groundMaterial=glsl=>hook(new T.MeshStandardMaterial({roughness:1,metalness:0}),{
  vd:`attribute float aL;attribute vec4 aX;attribute vec3 aG;varying float vL;varying vec4 vX;varying vec3 vG;`,vm:`vL=aL;vX=aX;vG=aG;`,
  fd:`varying float vL;varying vec4 vX;varying vec3 vG;${glsl.d||''}`,
  surf:`vec3 wN=wnorm(normal);vec2 p=vWP.xz;vec3 alb=vec3(.3);float rough=.92,bump=.6;vec3 emi=vec3(0.);
    vec4 nA=nz(p*.0061),nB=nz(p*.027+.37),nC=nz(p*.13+.11);vec2 nm=(texture2D(tNm,p*.043).rg*2.-1.)+(texture2D(tNm,p*.17).rg*2.-1.)*.7;
    // Schnittfläche am Kartenrand: Muster laufen auf der Wand entlang. tf = Tiefe unter der Oberfläche, ob = deren Höhe
    float tf=0.,ob=0.;bool cut=vL>97.;
    if(cut){p=vec2(abs(wN.x)>.5?p.y:p.x,vWP.y);tf=vX.w;ob=vWP.y+tf;nA=nz(p*vec2(.009,.028)+.13);nB=nz(p*vec2(.034,.050)+.37);nC=nz(p*.12+.11);nm=(texture2D(tNm,p*.05).rg*2.-1.)+(texture2D(tNm,p*.19).rg*2.-1.)*.7;}
    ${glsl.s}
    if(!cut)rough=mix(rough,1.,smoothstep(-2.,-5.,vL)); // Meeresgrund glitzert nicht durchs Wasser
    if(cut){wN=normalize(wN+(abs(wN.x)>.5?vec3(0.,nm.y,nm.x):vec3(nm.x,nm.y,0.))*bump);emi+=alb*uSunC*.055;}
    else wN=normalize(wN+vec3(nm.x,0.,nm.y)*bump);
    normal=vnorm(wN);
    diffuseColor.rgb=alb*mix(.34,1.,vX.x);roughnessFactor=rough;totalEmissiveRadiance+=emi+vG*alb;`,
  lit:`reflectedLight.indirectDiffuse*=vX.x;reflectedLight.indirectSpecular*=vX.x;`,u:glsl.u||{}});

function waterMaterial(){
  const u={uShal:{value:new T.Vector3()},uDeep:{value:new T.Vector3()},uWR:{value:.08},uWave:{value:.35},uFoam:{value:1},uIce:{value:0},uSpd:{value:1},uFoamC:{value:new T.Vector3(1,1,1)},uQa:{value:new T.Vector3()},uQb:{value:new T.Vector3()},uPet:{value:0},uHell:{value:0}};
  const m=hook(new T.MeshStandardMaterial({transparent:true,roughness:.1,metalness:0,depthWrite:true}),{
    vd:`attribute float aL;attribute vec3 aG;varying float vL;varying vec3 vG;float welle(vec2 w){return(sin(w.x*.05+uT*.9)+sin(w.y*.062-uT*.75+w.x*.02))*.28;}`,
    // Die Schnittfläche hat doppelt so viele Punkte wie der Wasserspiegel (aL=-15: Zwischenpunkt) und muss genau an ihm anliegen
    vm:`vL=aL;vG=aG;vec2 w0=(modelMatrix*vec4(transformed,1.)).xz;if(normal.y<.5){if(aL>-14.5)transformed.y+=welle(w0);else if(aL>-15.5){vec2 h=(modelMatrix*vec4(normal.z,0.,normal.x,0.)).xz*2.77778;transformed.y+=.5*(welle(w0+h)+welle(w0-h));}}else transformed.y+=welle(w0);`,
    fd:`varying float vL;varying vec3 vG;uniform vec3 uShal,uDeep,uFoamC,uQa,uQb;uniform float uWR,uWave,uFoam,uIce,uSpd,uPet,uHell;`,
    surf:`vec2 p=vWP.xz;float t=uT*uSpd,s=max(0.,-vL-1.);
      vec2 w=(texture2D(tNm,p*.0105+t*vec2(.0052,.0031)).ba*2.-1.)*.62+(texture2D(tNm,p*.027+t*vec2(-.0074,.0058)).ba*2.-1.)*.38+(texture2D(tNm,p*.09+t*vec2(.013,-.009)).rg*2.-1.)*.13;
      vec3 wN=normalize(vec3(w.x*uWave,1.,w.y*uWave));float n1=nz(p*.021+t*.0016).r,n2=nz(p*.085-t*.0042).g,n3=nz(p*.33+t*.009).g;
      float dp=smoothstep(.5,15.,s+n1*3.);
      diffuseColor.rgb=mix(uShal,uDeep,dp);diffuseColor.a=mix(.30,.965,smoothstep(0.,10.,s));roughnessFactor=uWR;
      // Brandung: zwei auslaufende, vom Rauschen zerrissene Säume
      float ph=fract(t*.055+n1*.5),r1=1.8+7.5*ph,l1=(1.-smoothstep(0.,1.1+.9*n2,abs(s-r1)))*(1.-ph)*smoothstep(0.,.12,ph);
      float ph2=fract(t*.055+n1*.5+.5),r2=1.8+7.5*ph2,l2=(1.-smoothstep(0.,1.1+.9*n2,abs(s-r2)))*(1.-ph2)*smoothstep(0.,.12,ph2);
      float wet=1.-smoothstep(.2,1.9+1.3*n1,s);
      float foam=clamp((l1+l2)*.8+wet*.9,0.,1.)*smoothstep(.30,.62,n2*.62+n3*.5)*uFoam;
      diffuseColor.rgb=mix(diffuseColor.rgb,uFoamC,foam*.85);diffuseColor.a=max(diffuseColor.a,foam*.9);roughnessFactor=mix(roughnessFactor,.8,foam);
      if(uIce>0.){vec4 c=nz(p*.0125);vec4 c2=nz(p*.031+.4);float cv=c.b*.75+c2.b*.25-.10*n1-.30*smoothstep(.36,.56,nz(p*.0052+.6).r)-.05;float fl=smoothstep(.19,.24,cv)*smoothstep(1.2,3.4,s+n1*2.)*uIce;
        float rim=fl*(1.-smoothstep(.24,.36,cv));
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.40,.55,.68),vec3(.13,.36,.50),rim*.85)*(.80+.3*n2),fl);diffuseColor.a=mix(diffuseColor.a,1.,fl);roughnessFactor=mix(roughnessFactor,.62,fl);wN=normalize(mix(wN,vec3((n2-.5)*.3,1.,(n3-.5)*.3),fl));}
      if(uPet>0.){float pe=smoothstep(.965,.985,nz(p*.0062+vec2(t*.0009,t*.0004)).a)*smoothstep(.42,.60,nz(p*.011+.3).r);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.50,.62),pe*uPet);diffuseColor.a=max(diffuseColor.a,pe);roughnessFactor=mix(roughnessFactor,.8,pe);}
      if(uRain>0.){vec2 rp=p*.22;vec2 ri=floor(rp),rf=fract(rp)-.5;float rs=h21(ri),rt=fract(uT*1.3+rs*7.);vec2 ro=rf-(vec2(rs,h21(ri+3.7))-.5)*.5;float rd=length(ro);float rg=sin((rd-rt*.5)*46.)*exp(-abs(rd-rt*.5)*22.)*(1.-rt);wN=normalize(wN+vec3(ro.x,0.,ro.y)/max(rd,.02)*rg*.26*uRain);}
      normal=vnorm(wN);
      totalEmissiveRadiance+=vG*mix(.25,.9,n2);
      if(uHell>0.&&wnorm(normalize(vNormal)).y>.5)totalEmissiveRadiance+=diffuseColor.rgb*uHell; // Eigenlicht, damit dunkles Wasser sich vom Tisch abhebt
      if(uQa.g+uQb.r>0.&&vL>-40.){vec3 qc=mix(uQa,uQb,smoothstep(.46,.54,nz(p*.0027+.2).r));totalEmissiveRadiance+=qc*(exp(-s*.42)*.55+exp(-s*.10)*.16)*(.35+1.1*smoothstep(.35,.7,n2*.6+n3*.4));}
      // Schnittfläche: klar wie Gießharz, oben hell, nach unten dunkler, mit schrägen Lichtbahnen und heller Wasserlinie
      vec3 gN=wnorm(normalize(vNormal));if(gN.y<.5){float a=abs(gN.x)>.5?p.y:p.x,y=clamp(-vWP.y,-1.,13.),li=nz(vec2((a+y*.5)*.012+t*.003,.31)).r*.6+nz(vec2((a+y*.5)*.045-t*.005,.73)).g*.4;
        vec3 c=mix(uShal*1.2,uDeep*1.7,smoothstep(0.,7.8,y))*(.80+.75*smoothstep(.46,.74,li)*(1.-smoothstep(0.,7.8,y)));
        diffuseColor.rgb=mix(c,uFoamC,(1.-smoothstep(.10,.55,y))*.45);diffuseColor.a=.94;roughnessFactor=.14;totalEmissiveRadiance+=diffuseColor.rgb*uSunC*.06;normal=normalize(vNormal);
        if(uQa.g+uQb.r>0.)totalEmissiveRadiance+=mix(uQa,uQb,smoothstep(.46,.54,nz(vWP.xz*.0027+.2).r))*((.10+1.1*smoothstep(.48,.72,li))*exp(-y*.36)*.42+exp(y*.8-6.2)*.10);}
      float fz=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),4.);diffuseColor.a=clamp(diffuseColor.a+fz*.4,0.,1.);`,u});
  return m}

/* ---- Himmel und Umgebungslicht ---- */
let envRT=null,pmrem=null,skyMesh,skyU;
function setSky(e){ // e: {top,mid,bot,sun,k,box}
  const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:C3(e.top,e.k||1)},b:{value:C3(e.mid,e.k||1)},c:{value:C3(e.bot,e.k||1)},sd:{value:U.uSunD.value},sc:{value:C3(e.sun,e.sk??14)},bx:{value:C3(e.box||'#ffffff',e.bk??2.2)},by:{value:C3(e.box2||e.box||'#ffffff',e.bk2??e.bk??2.2)}},
    vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;uniform vec3 a,b,c,sd,sc,bx,by;void main(){vec3 n=normalize(d);vec3 q=n.y>0.?mix(b,a,pow(n.y,.55)):mix(b,c,pow(-n.y,.35));
      float s=max(dot(n,normalize(sd)),0.);q+=sc*(pow(s,260.)*1.6+pow(s,18.)*.06);
      // zwei weiche Lichtflächen wie im Fotostudio, sie geben Metall und Wasser Glanz
      q+=bx*smoothstep(.80,.93,dot(n,normalize(vec3(-.55,.72,-.42))))*.9+by*smoothstep(.90,.97,dot(n,normalize(vec3(.75,.50,.45))))*.6;
      gl_FragColor=vec4(q,1.);}`});
  const s=new T.Scene(),g=new T.Mesh(new T.SphereGeometry(50,32,20),m);s.add(g);
  pmrem=pmrem||new T.PMREMGenerator(R);const rt=pmrem.fromScene(s,.02,1,100);if(envRT)envRT.dispose();envRT=rt;scene.environment=rt.texture;g.geometry.dispose();m.dispose()}
function backdrop(){ // unscharfer Raum hinter dem Tisch
  skyU={g2:{value:new T.Vector3()},cl:{value:0},au:{value:0},a:{value:new T.Vector3()},b:{value:new T.Vector3()},c:{value:new T.Vector3()},g:{value:new T.Vector3()},k:{value:1},uT:U.uT,tN:U.tN};
  skyMesh=new T.Mesh(new T.SphereGeometry(14000,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyU,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;uniform vec3 a,b,c,g,g2;uniform float k,uT,cl,au;uniform sampler2D tN;
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      void main(){vec3 n=normalize(d);float y=n.y;vec3 q=y>0.?mix(b,a,pow(min(1.,y*1.4),.6)):mix(b,c,pow(min(1.,-y*1.7),.5));
        float az=atan(n.z,n.x);vec4 z=texture2D(tN,vec2(az*.32+uT*.0006,y*.8));q*=.82+.36*z.r;
        // weiche Lichtkreise in der Tiefe
        vec2 p=vec2(az*7.,y*11.);for(int i=0;i<3;i++){vec2 ci=floor(p),cf=fract(p)-.5;float r=h(ci+float(i)*7.3);float rad=.12+.24*h(ci+4.4);vec2 o=(vec2(h(ci+1.7),h(ci+9.1))-.5)*2.*(.48-rad); // ganz in seiner Zelle, sonst wäre der Kreis abgeschnitten
          float dd=length(cf-o)/rad;float disc=smoothstep(1.,.74,dd)*(.55+.45*smoothstep(.25,.95,dd))*(1.-.27*float(i));q+=mix(g,g2,step(.5,h(ci+6.3)))*disc*step(.66,r)*(1.-cl)*(.15+.85*h(ci+2.2)*h(ci+5.))*k*smoothstep(-.8,-.2,y)*smoothstep(.6,.05,y);p=p*.62+3.3;}
        if(au>0.){float w=texture2D(tN,vec2(az*.5+uT*.002,.3)).r,w2=texture2D(tN,vec2(az*3.1-uT*.012,.7)).g;float b0=.10+.20*(w-.5)+.05*sin(az*3.+uT*.05);float cu=smoothstep(b0-.012,b0+.01,y)*exp(-max(y-b0,0.)*9.)*(.35+.9*w2)*smoothstep(.32,.62,w);q+=mix(vec3(.05,.75,.42),vec3(.32,.20,.80),smoothstep(0.,.22,y-b0))*cu*au;}
        if(cl>0.){ // gemalte Haufenwolken: große weiche Ballen, oben im Licht, unten violett
          for(int i=0;i<3;i++){float fi=float(i),ba=-.03+.10*fi;vec2 u=vec2(az*(.30+.13*fi)+uT*.0009*(1.+fi)+fi*.37,y*(.80+.25*fi)+fi*.21);
            float m=texture2D(tN,u).r*.52+texture2D(tN,u*2.3+.2).r*.27+texture2D(tN,u*5.3+.5).r*.14+texture2D(tN,u*11.+.1).r*.07;vec2 o=vec2(.012,.030);float up=texture2D(tN,u+o).r*.52+texture2D(tN,(u+o)*2.3+.2).r*.27+texture2D(tN,(u+o)*5.3+.5).r*.14;
            float hg=smoothstep(.42,.05,abs(y-ba-.08)),cv=smoothstep(.50,.60,m*.86+hg*.12);float li=smoothstep(-.10,.10,m*.93-up);cv*=mix(.42,.95-.2*fi,smoothstep(-.10,.10,y));
            q=mix(q,mix(g2*.92,g*1.04,li*.72+.28*smoothstep(ba,ba+.30,y)),cv*cl);}}
        gl_FragColor=vec4(q,1.);}`}));
  skyMesh.frustumCulled=false;skyMesh.renderOrder=2;scene.add(skyMesh)}

/* ---- Kinoeffekte ---- */
let rt={},fsS,fsC,fsM,PA={};
const POST={exp:1,sat:1,con:1,tint:[1,1,1],lo:[0,0,0],hi:[1,1,1],vig:.5,bloom:.6,thr:1,grain:.014,line:0,focus:1000,range:.16,fall:.55,dofR:9,fade:0,flash:0};
function fsq(f,u,extra={}){return new T.ShaderMaterial({vertexShader:'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;\n'+f,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,...extra})}
function blit(m,t){fsM.material=m;R.setRenderTarget(t);R.render(fsS,fsC)}
const ZF=`uniform sampler2D tD;uniform vec2 nf;float vz(vec2 u){float d=texture2D(tD,u).x;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}`;
function makePost(){
  fsS=new T.Scene();fsC=new T.Camera();const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));fsM=new T.Mesh(g,null);fsM.frustumCulled=false;fsS.add(fsM);
  const tx=()=>({value:null}),v2=()=>({value:new T.Vector2()});
  PA.down=fsq(`uniform sampler2D t;uniform vec2 px;uniform float first,thr;
    vec3 s(vec2 o){vec3 c=texture2D(t,v+o*px).rgb;return c.r>=0.&&c.g>=0.&&c.b>=0.?min(c,vec3(60.)):vec3(0.);}float kw(vec3 c){return 1./(1.+max(c.r,max(c.g,c.b)));}
    void main(){vec3 a=s(vec2(-2,-2)),b=s(vec2(0,-2)),c=s(vec2(2,-2)),d=s(vec2(-2,0)),e=s(vec2(0)),f=s(vec2(2,0)),g=s(vec2(-2,2)),h=s(vec2(0,2)),i=s(vec2(2,2)),j=s(vec2(-1,-1)),k=s(vec2(1,-1)),l=s(vec2(-1,1)),m=s(vec2(1,1));
      vec3 q;if(first>.5){vec3 A=(j+k+l+m)*.25,B=(a+b+d+e)*.25,C=(b+c+e+f)*.25,D=(d+e+g+h)*.25,E=(e+f+h+i)*.25;float wa=kw(A)*.5,wb=kw(B)*.125,wc=kw(C)*.125,wd=kw(D)*.125,we=kw(E)*.125;q=(A*wa+B*wb+C*wc+D*wd+E*we)/(wa+wb+wc+wd+we);
        float br=max(q.r,max(q.g,q.b)),so=clamp(br-thr*.6,0.,thr*.8);so=so*so/(3.2*thr*.5+.0001);q*=max(so,br-thr)/max(br,.0001);}
      else q=e*.125+(a+c+g+i)*.03125+(b+d+f+h)*.0625+(j+k+l+m)*.125;gl_FragColor=vec4(q,1.);}`,{t:tx(),px:v2(),first:{value:0},thr:{value:1}});
  PA.up=fsq(`uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 q=texture2D(t,v).rgb*4.;q+=(texture2D(t,v+px*vec2(-1,0)).rgb+texture2D(t,v+px*vec2(1,0)).rgb+texture2D(t,v+px*vec2(0,-1)).rgb+texture2D(t,v+px*vec2(0,1)).rgb)*2.;q+=texture2D(t,v+px*vec2(-1,-1)).rgb+texture2D(t,v+px*vec2(1,-1)).rgb+texture2D(t,v+px*vec2(-1,1)).rgb+texture2D(t,v+px*vec2(1,1)).rgb;gl_FragColor=vec4(q/16.*k,1.);}`,
    {t:tx(),px:v2(),k:{value:1}},{blending:T.AdditiveBlending,transparent:true});
  PA.ao=fsq(ZF+`uniform mat4 iP;uniform vec2 px;uniform float rad,pr;
    vec3 P(vec2 u){float z=vz(u);return vec3((u*2.-1.)*vec2(iP[0][0],iP[1][1])*z,-z);}
    void main(){float z=vz(v);if(z>nf.y*.6){gl_FragColor=vec4(1.);return;}vec3 p=P(v);
      vec3 dx1=P(v+vec2(px.x,0.))-p,dx2=p-P(v-vec2(px.x,0.)),dy1=P(v+vec2(0.,px.y))-p,dy2=p-P(v-vec2(0.,px.y));
      vec3 n=cross(abs(dx1.z)<abs(dx2.z)?dx1:dx2,abs(dy1.z)<abs(dy2.z)?dy1:dy2);float nl=length(n);if(!(nl>1e-9)){gl_FragColor=vec4(1.);return;}n/=nl;
      float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,o=0.,R=clamp(rad*pr/z,3.,64.);
      for(int i=0;i<12;i++){float f=(float(i)+.5)/12.;float an=a+float(i)*2.399;vec2 u=v+vec2(cos(an),sin(an))*sqrt(f)*R*px;vec3 q=P(u)-p;float d=length(q);o+=max(0.,dot(n,q)/(d+.001)-.12)*(1.-smoothstep(rad*.5,rad*1.6,d));}
      if(!(o>=0.))o=0.;gl_FragColor=vec4(clamp(1.-o/12.*2.1,0.,1.));}`,{tD:tx(),nf:v2(),iP:{value:new T.Matrix4()},px:v2(),rad:{value:7},pr:{value:1}});
  PA.aob=fsq(ZF+`uniform sampler2D t;uniform vec2 px;void main(){float z=vz(v),s=0.,w=0.;for(int x=-2;x<2;x++)for(int y=-2;y<2;y++){vec2 u=v+(vec2(float(x),float(y))+.5)*px;float k=exp(-abs(vz(u)-z)*.35);s+=texture2D(t,u).r*k;w+=k;}gl_FragColor=vec4(s/max(w,.001));}`,{tD:tx(),nf:v2(),t:tx(),px:v2()});
  PA.dof=fsq(ZF+`uniform sampler2D t;uniform vec2 px;uniform float fo,ra,fa,mr;float coc(float z){return clamp((abs(z-fo)/fo-ra)/fa,0.,1.);}
    void main(){float c0=coc(vz(v));vec3 s=texture2D(t,v).rgb;float w=1.,mc=c0;s=min(s,vec3(12.));for(int i=1;i<30;i++){float r=sqrt(float(i)/30.),a=float(i)*2.39996;vec2 u=v+vec2(cos(a),sin(a))*r*mr*px;float c=coc(vz(u));float k=smoothstep(r-.25,r+.05,max(c,min(c0,c+.35)));s+=min(texture2D(t,u).rgb,vec3(12.))*k;w+=k;mc=max(mc,c*k);}gl_FragColor=vec4(s/w,max(c0,mc*.8));}`,{tD:tx(),nf:v2(),t:tx(),px:v2(),fo:{value:900},ra:{value:.1},fa:{value:.5},mr:{value:9}});
  PA.out=fsq(ZF+`uniform sampler2D t,tB,tA,tF;uniform float exp_,sat,con,vig,blo,gr,uT,useA,useF,line,fade,flash,asp,aa;uniform vec3 tint,lo,hi,rnd;uniform float al;uniform vec2 px;
    // Kanten glätten ohne Mehrfachabtastung: entlang der Kante mitteln, wo Nachbarn stark abweichen
    vec3 hol(vec2 u){vec3 c=max(texture2D(t,u).rgb,0.)*exp_;return c/(1.+max(c.r,max(c.g,c.b)));}
    const vec3 HE=vec3(.299,.587,.114);
    vec3 glatt(vec2 u){vec3 m=hol(u);float M=dot(m,HE),a=dot(hol(u+vec2(-.5,-.5)*px),HE),b=dot(hol(u+vec2(.5,-.5)*px),HE),c=dot(hol(u+vec2(-.5,.5)*px),HE),d=dot(hol(u+vec2(.5,.5)*px),HE);
      float mn=min(M,min(min(a,b),min(c,d))),mx=max(M,max(max(a,b),max(c,d)));vec3 q=m;
      if(mx-mn>max(.022,mx*.10)){vec2 r=vec2((c+d)-(a+b),(a+c)-(b+d));r=clamp(r/(min(abs(r.x),abs(r.y))+max((a+b+c+d)*.03125,.0078)),-8.,8.)*px;
        vec3 A=.5*(hol(u-r*.16667)+hol(u+r*.16667)),B=A*.5+.25*(hol(u-r*.5)+hol(u+r*.5));float l=dot(B,HE);q=l<mn||l>mx?A:B;}
      return q/max(1.-max(q.r,max(q.g,q.b)),.004)/exp_;}
    vec3 aces(vec3 x){const mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);x=A*x;x=(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);return clamp(B*x,0.,1.);}
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){float cv=1.;if(rnd.z>0.){vec2 e=abs(v-.5)*rnd.xy-rnd.xy*.5+rnd.z;float d=length(max(e,0.))+min(max(e.x,e.y),0.)-rnd.z;cv=smoothstep(.6,-.6,d);if(cv<=0.)discard;}vec3 c=aa>.5?glatt(v):texture2D(t,v).rgb;float sharp=1.;
      if(useF>.5){vec4 f=texture2D(tF,v);float fk=smoothstep(.04,.45,f.a);c=mix(c,f.rgb,fk);sharp=1.-fk;}
      if(useA>.5)c*=mix(.95,mix(1.,texture2D(tA,v).r,.85),sharp);
      if(line>0.){float z=vz(v),e=0.;for(int i=0;i<4;i++){vec2 o=i==0?vec2(1,0):i==1?vec2(0,1):i==2?vec2(.7,.7):vec2(-.7,.7);o*=px*mix(1.15,.75,smoothstep(350.,1100.,z));float a=vz(v+o),b=vz(v-o);e=max(e,abs(a+b-2.*z));}float k=smoothstep(.0011,.0034,e/z)*line*mix(1.,.34,smoothstep(320.,1300.,z))*sharp;c=mix(c,c*c*.35+vec3(.020,.010,.040),k*.92);}
      c+=texture2D(tB,v).rgb*blo;c*=exp_*tint;c+=flash*vec3(.5,.55,.7);
      c=aces(c);float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,sat),0.);c=c*(hi-lo)+lo;
      vec2 q=(v-.5)*vec2(min(1.25,asp),1.);c*=1.-vig*smoothstep(.28,1.05,length(q));
      c=max(c,0.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),(con-1.)*3.);
      c+=(h(v*913.7+fract(uT))-.5)*gr;c*=1.-fade;gl_FragColor=vec4(c,cv*al);}`,
    {t:tx(),tB:tx(),tA:tx(),tF:tx(),tD:tx(),nf:v2(),px:v2(),exp_:{value:1},sat:{value:1},con:{value:1},vig:{value:.4},blo:{value:.5},gr:{value:.02},uT:U.uT,useA:{value:0},useF:{value:0},line:{value:0},fade:{value:0},flash:{value:0},asp:{value:1.6},rnd:{value:new T.Vector3()},al:{value:1},aa:{value:0},tint:{value:new T.Vector3(1,1,1)},lo:{value:new T.Vector3()},hi:{value:new T.Vector3(1,1,1)}},{transparent:true,blending:T.NormalBlending})}
// Zwei Sätze Zeichenflächen: rts[0] für das ruhende Bild, rts[1] für Kamerafahrten. Am Computer ist es derselbe
let rts=[];
function targets(){
  for(const s of new Set(rts))for(const k in s)[].concat(s[k]).forEach(x=>x.dispose());const a=flaechen(PX*RES);rts=[a,COARSE&&FAHRT<RES?flaechen(PX*FAHRT):a];rt=rts[0]}
function flaechen(px){
  const rt={},ty=HDR?T.HalfFloatType:T.UnsignedByteType,o={type:ty,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,generateMipmaps:false},w=Math.max(2,Math.floor(W*px)),h=Math.max(2,Math.floor(H*px));
  rt.main=new T.WebGLRenderTarget(w,h,{...o,depthBuffer:true,samples:Q.ms});const d=new T.DepthTexture(w,h,T.UnsignedIntType);d.minFilter=d.magFilter=T.NearestFilter;rt.main.depthTexture=d;
  rt.b=[];let bw=w,bh=h;for(let i=0;i<Q.bloom;i++){bw=Math.max(2,bw>>1);bh=Math.max(2,bh>>1);rt.b.push(new T.WebGLRenderTarget(bw,bh,o))}
  if(Q.ao){rt.a=new T.WebGLRenderTarget(w>>1,h>>1,{...o,type:T.UnsignedByteType});rt.a2=new T.WebGLRenderTarget(w>>1,h>>1,{...o,type:T.UnsignedByteType})}
  if(Q.dof)rt.f=new T.WebGLRenderTarget(w>>1,h>>1,o);return rt}
// Kleines Zweitbild (Kartenvorschau) in einen Ausschnitt der Zeichenfläche
let pv=null;
function renderInset(camera,x,y,w,h,rad,bg,alpha=1,sx=1,neu=true){ // x,y,w,h in CSS-Punkten von oben links
  const pw=Math.max(2,Math.round(w*PX)),ph=Math.max(2,Math.round(h*PX)),ty=HDR?T.HalfFloatType:T.UnsignedByteType,o={type:ty,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,generateMipmaps:false};
  if(!pv||pv.w!==pw||pv.h!==ph){neu=true;if(pv){pv.m.dispose();pv.b.forEach(q=>q.dispose())}pv={w:pw,h:ph,m:new T.WebGLRenderTarget(pw,ph,{...o,depthBuffer:true,samples:Q.ms}),b:[]};const d=new T.DepthTexture(pw,ph,T.UnsignedIntType);pv.m.depthTexture=d;let bw=pw,bh=ph;for(let i=0;i<3;i++){bw=Math.max(2,bw>>1);bh=Math.max(2,bh>>1);pv.b.push(new T.WebGLRenderTarget(bw,bh,o))}}
  if(neu){const cc=R.getClearColor(new T.Color()),ca=R.getClearAlpha();R.setRenderTarget(pv.m);R.setClearColor(new T.Color(bg[0],bg[1],bg[2]),1);R.clear();R.render(scene,camera);R.setClearColor(cc,ca);
  const dn=PA.down,up=PA.up;let src=pv.m;for(let i=0;i<3;i++){dn.uniforms.t.value=src.texture;dn.uniforms.px.value.set(1/src.width,1/src.height);dn.uniforms.first.value=i?0:1;dn.uniforms.thr.value=POST.thr;blit(dn,pv.b[i]);src=pv.b[i]}
  R.autoClear=false;for(let i=2;i>0;i--){up.uniforms.t.value=pv.b[i].texture;up.uniforms.px.value.set(1/pv.b[i].width,1/pv.b[i].height);up.uniforms.k.value=.9;blit(up,pv.b[i-1])}}
  R.autoClear=false;  const u=PA.out.uniforms,vg=u.vig.value;u.t.value=pv.m.texture;u.tB.value=pv.b[0].texture;u.tD.value=pv.m.depthTexture;u.nf.value.set(camera.near,camera.far);u.px.value.set(1/pw,1/ph);u.useA.value=0;u.useF.value=0;u.aa.value=Q.ms?0:1;u.asp.value=w/h;u.vig.value=.32;u.rnd.value.set(w,h,rad);u.al.value=alpha;
  const X=Math.round((x+w*(1-sx)/2)*PX),Y=Math.round((H-y-h)*PX),vw=Math.max(1,Math.round(pw*sx));R.setRenderTarget(null);R.setViewport(X,Y,vw,ph);R.setScissor(X,Y,pw,ph);R.setScissorTest(true);fsM.material=PA.out;R.render(fsS,fsC);R.setScissorTest(false);R.setViewport(0,0,Math.floor(W*PX),Math.floor(H*PX));R.autoClear=true;u.rnd.value.set(0,0,0);u.vig.value=vg;u.al.value=1}
// Wie unscharf würde es an den Bildecken höchstens (in Bildpunkten)? Beim Blick von oben liegt der ganze Tisch im scharfen Bereich, dann entfällt der teure Schritt.
// Weil die Unschärfe von null an wächst, sieht man das Zu- und Abschalten nicht
const _tf=new T.Vector3(),_tr=new T.Vector3();
function tiefe(){let m=0;cam.getWorldDirection(_tf);for(const x of[-1,1])for(const y of[-1,1]){_tr.set(x,y,.5).unproject(cam).sub(cam.position).normalize();if(_tr.y>-.02)return 99;for(const h of[-10,30]){const z=(h-cam.position.y)/_tr.y*_tr.dot(_tf);m=Math.max(m,(Math.abs(z-POST.focus)/POST.focus-POST.range)/POST.fall)}}return clamp(m)*POST.dofR*rt.main.height/900}
function renderFrame(){
  const w=rt.main.width,h=rt.main.height,D=rt.main.depthTexture,nf=(m)=>m.uniforms.nf.value.set(cam.near,cam.far);
  R.setRenderTarget(rt.main);R.clear();R.render(scene,cam);
  const cine=CFG.film,ao=Q.ao&&rt.a,dof=Q.dof&&rt.f&&cine&&POST.dofR>.5&&tiefe()>.05;
  if(ao){const m=PA.ao;m.uniforms.tD.value=D;nf(m);m.uniforms.iP.value.copy(cam.projectionMatrixInverse);m.uniforms.px.value.set(2/w,2/h);m.uniforms.pr.value=h*.5*cam.projectionMatrix.elements[5]*.5;blit(m,rt.a);const b=PA.aob;b.uniforms.tD.value=D;nf(b);b.uniforms.t.value=rt.a.texture;b.uniforms.px.value.set(2/w,2/h);blit(b,rt.a2)}
  const n=rt.b.length,dn=PA.down,up=PA.up;let src=rt.main;
  for(let i=0;i<n;i++){dn.uniforms.t.value=src.texture;dn.uniforms.px.value.set(1/src.width,1/src.height);dn.uniforms.first.value=i?0:1;dn.uniforms.thr.value=POST.thr;blit(dn,rt.b[i]);src=rt.b[i]}
  R.autoClear=false;for(let i=n-1;i>0;i--){up.uniforms.t.value=rt.b[i].texture;up.uniforms.px.value.set(1/rt.b[i].width,1/rt.b[i].height);up.uniforms.k.value=.92;blit(up,rt.b[i-1])}R.autoClear=true;
  if(dof){const m=PA.dof,u=m.uniforms;u.tD.value=D;nf(m);u.t.value=rt.main.texture;u.px.value.set(1/w,1/h);u.fo.value=POST.focus;u.ra.value=POST.range;u.fa.value=POST.fall;u.mr.value=POST.dofR*h/900;blit(m,rt.f)}
  const u=PA.out.uniforms;u.t.value=rt.main.texture;u.tB.value=rt.b[0].texture;u.tD.value=D;nf(PA.out);u.px.value.set(1/w,1/h);u.useA.value=ao?1:0;u.useF.value=dof?1:0;u.aa.value=Q.ms?0:1;if(ao)u.tA.value=rt.a2.texture;if(dof)u.tF.value=rt.f.texture;
  u.exp_.value=POST.exp;u.sat.value=POST.sat;u.con.value=POST.con;u.vig.value=cine?POST.vig:POST.vig*.4;u.blo.value=POST.bloom*(cine?1:.5);u.gr.value=cine?POST.grain:.008;u.line.value=POST.line;u.fade.value=POST.fade;u.flash.value=POST.flash;u.asp.value=W/H;u.tint.value.set(...POST.tint);u.lo.value.set(...POST.lo);u.hi.value.set(...POST.hi);
  blit(PA.out,null)}

function setTier(){
  let q=CFG.quality;if(q==='auto')q=STUFEN[ruhe.i][0];tier=TIERS[q]?q:'high';Q=TIERS[tier];
  const an=Math.min(Q.an??8,R.capabilities.getMaxAnisotropy());for(const t of[U.tN.value,U.tNm.value])if(t.anisotropy!==an){t.anisotropy=an;t.needsUpdate=true}
  if(sun){sun.shadow.mapSize.setScalar(Math.min(Q.sh,R.capabilities.maxTextureSize));if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
  pixelSize()}
function pixelSize(){PX=Math.min(devicePixelRatio||1,Q.pr);const n=W*H*PX*PX;if(n>Q.px)PX*=Math.sqrt(Q.px/n)}
function initGfx(canvas){
  // Weiche Schattenränder: three.js misst an jedem Bildpunkt 17-mal. Am Computer reichen neun Proben, solange alle dasselbe sagen (ganz in der Sonne
  // oder ganz im Schatten), nur am Rand kommen die übrigen acht dazu. Das Bild bleibt gleich. Handys nehmen immer fünf
  const P=(x,y,k='')=>`texture2DCompare(shadowMap,shadowCoord.xy+vec2(${x},${y})${k},shadowCoord.z)`,mitte='texture2DCompare(shadowMap,shadowCoord.xy,shadowCoord.z)';
  T.ShaderChunk.shadowmap_pars_fragment=T.ShaderChunk.shadowmap_pars_fragment.replace(/shadow = \(\s*texture2DCompare\( shadowMap, shadowCoord\.xy \+ vec2\( dx0, dy0 \)[\s\S]*?1\.0 \/ 17\.0 \);/,COARSE?
    `shadow=(${mitte}*2.+${P('dx2','dy0','*.8')}+${P('dx1','dy2','*.8')}+${P('dx3','dy1','*.8')}+${P('dx0','dy3','*.8')})/6.;`:
    `shadow=${[mitte,P('dx0','dy0'),P('dx1','dy0'),P('dx0','dy1'),P('dx1','dy1'),P('dx2','dy2'),P('dx3','dy2'),P('dx2','dy3'),P('dx3','dy3')].join('+')};
      if(shadow>.5&&shadow<8.5)shadow=(shadow+${[P('0.','dy0'),P('dx0','0.'),P('dx1','0.'),P('0.','dy1'),P('0.','dy2'),P('dx2','0.'),P('dx3','0.'),P('0.','dy3')].join('+')})/17.;else shadow/=9.;`);
  R=new T.WebGLRenderer({canvas,antialias:false,alpha:false,stencil:false,depth:false,powerPreference:'high-performance'});
  R.outputColorSpace=T.LinearSRGBColorSpace;R.toneMapping=T.NoToneMapping;R.autoClear=true;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false;R.info.autoReset=false;
  HDR=!!(R.extensions.get('EXT_color_buffer_float')||R.extensions.get('EXT_color_buffer_half_float'));
  scene=new T.Scene();cam=new T.PerspectiveCamera(32,1,30,30000);
  sun=new T.DirectionalLight('#fff',3);sun.castShadow=true;sun.shadow.bias=-.0004;sun.shadow.normalBias=.35;sun.shadow.radius=2.2;scene.add(sun,sun.target);
  hemi=new T.HemisphereLight('#fff','#444',.5);scene.add(hemi);
  noiseTextures();matProp=propMaterial();matWater=waterMaterial();backdrop();makePost();setTier()}
function resize(w,h){W=w;H=h;pixelSize();R.setPixelRatio(1);R.setSize(Math.floor(W*PX),Math.floor(H*PX),false);targets()}
