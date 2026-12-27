/* =====================================================================
   KLANG — jede Welt hat eigene Musik, eigene Umgebung und eigene
   Geräusche für Karten und Figuren. Regler: Gesamt, Musik, Effekte, Umgebung.
   Gespielt werden echte Aufnahmen aus dem Ordner „klang“ (siehe LIESMICH).
   Fehlen sie, etwa ohne Netz, erzeugt der Browser alles selbst.
   ===================================================================== */
const AUD=(()=>{
  let C=null,B={},noiseB=null,ID='jungle',on=false,bar=0,nextT=0,timer=0,inten=.5,ambT=0,ambNodes=[],muteAll=false;
  const hz=m=>440*Math.pow(2,(m-69)/12),now=()=>C.currentTime,R=Math.random;
  const gain=(v,to)=>{const g=C.createGain();g.gain.value=v;if(to)g.connect(to);return g};
  function init(ctx){C=ctx;const sr=C.sampleRate;
    const n=C.createBuffer(1,sr*2,sr),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1;noiseB=n;
    const lim=C.createDynamicsCompressor();lim.threshold.value=-9;lim.knee.value=9;lim.ratio.value=7;lim.attack.value=.004;lim.release.value=.18;lim.connect(C.destination);
    B.master=gain(.9,lim);B.music=gain(0,B.master);B.duck=gain(1,B.music);B.sfx=gain(.5,B.master);B.far=gain(.36,B.sfx);B.amb=gain(.4,B.master);
    // Hall aus künstlicher Raumantwort, Echo für die Synthesizer
    const ir=(len,dec,lp)=>{const b=C.createBuffer(2,sr*len,sr);for(let c=0;c<2;c++){const q=b.getChannelData(c);let y=0;for(let i=0;i<q.length;i++){const t=i/sr;y+=((R()*2-1)-y)*lerp(lp,.08,t/len);q[i]=y*Math.pow(1-t/len,dec)*(t<.012?t/.012:1)}}return b};
    const cv=C.createConvolver();cv.buffer=ir(3.2,2.6,.55);B.rev=gain(1);B.rev.connect(cv);const rm=gain(.55,B.duck);cv.connect(rm);
    const cs=C.createConvolver();cs.buffer=ir(1.5,2.2,.6);B.revS=gain(1);B.revS.connect(cs);cs.connect(gain(.5,B.sfx));
    const dl=C.createDelay(1.5),fb=gain(.42),dlp=C.createBiquadFilter();dlp.type='lowpass';dlp.frequency.value=2600;dl.delayTime.value=.42;B.dly=gain(1);B.dly.connect(dl);dl.connect(dlp);dlp.connect(fb);fb.connect(dl);dlp.connect(gain(.5,B.duck));B.dl=dl;
    levels(0)}
  // GRUND: Grundlautstärke. Handylautsprecher sind viel leiser als Boxen am Computer und bekommen deshalb mehr, sonst geht die Musik dort unter
  const cur=v=>v*v,EIGEN={jungle:2.3,sahara:2.5,ice:2.1,dragon:1.45,neon:1.5,tokyo:1.6},GRUND=COARSE?{musik:.95,effekt:.76,umgebung:.9}:{musik:.56,effekt:.54,umgebung:.56};
  function levels(t=.12){if(!C)return;const s=(g,v)=>g.gain.setTargetAtTime(v,now(),Math.max(.01,t));s(B.master,muteAll?0:cur(CFG.master)*1.1);s(B.music,on?cur(CFG.music)*EIGEN[ID]*GRUND.musik:0);s(B.sfx,cur(CFG.sfx)*1.05*GRUND.effekt);s(B.amb,cur(CFG.amb)*.9*GRUND.umgebung)}

  /* ---- Bausteine ---- */
  const ev=(p,t,a,pk,d,e=.0001)=>{p.setValueAtTime(.0001,t);p.exponentialRampToValueAtTime(Math.max(.0002,pk),t+a);p.exponentialRampToValueAtTime(e,t+a+d)};
  const hold=(p,t,a,pk,dur,r)=>{p.setValueAtTime(.0001,t);p.linearRampToValueAtTime(pk,t+a);p.setValueAtTime(pk,Math.max(t+a,t+dur));p.linearRampToValueAtTime(.0001,Math.max(t+a,t+dur)+r)};
  const osc=(ty,f,t,end,to,det=0)=>{const o=C.createOscillator();if(typeof ty==='string')o.type=ty;else o.setPeriodicWave(ty);o.frequency.setValueAtTime(f,t);o.detune.value=det;o.connect(to);o.start(t);o.stop(end);return o};
  const filt=(ty,f,q,to)=>{const b=C.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;b.connect(to);return b};
  const pan=(p,to)=>{if(!C.createStereoPanner)return to;const n=C.createStereoPanner();n.pan.value=clamp(p,-1,1);n.connect(to);return n};
  const send=(g,o)=>{if(o.rev)g.connect(gain(o.rev,o.s?B.revS:B.rev));if(o.dly)g.connect(gain(o.dly,B.dly))};
  const out=(o,v=1)=>{const g=gain(v,pan(o.pan||0,o.to||B.duck));send(g,o);return g};
  const nz=(t,dur,ty,f,q,v,o={})=>{const s=C.createBufferSource();s.buffer=noiseB;s.loop=true;const g=gain(0,out(o)),b=filt(ty,f,q,g);if(o.f2)b.frequency.exponentialRampToValueAtTime(o.f2,t+dur);if(o.f2)b.frequency.setValueAtTime(f,t);s.connect(b);ev(g.gain,t,o.a||.002,v,dur);s.start(t,R()*1.5);s.stop(t+dur+.1+(o.a||0));return g};
  // Gezupfte Saite (Karplus-Strong), vorberechnet und zwischengespeichert
  const ksC={};const ks=(m,br,dec)=>{const id=m+'|'+br+'|'+dec;if(ksC[id])return ksC[id];const sr=C.sampleRate,N=Math.max(2,Math.round(sr/hz(m)-.5)),L=Math.round(sr*2.6),b=C.createBuffer(1,L,sr),d=b.getChannelData(0),r=new Float32Array(N);let y=0,mx=0;for(let i=0;i<N;i++){y+=((R()*2-1)-y)*br;r[i]=y}let av=0;for(const q of r)av+=q/N;for(let i=0;i<N;i++){r[i]-=av;mx=Math.max(mx,Math.abs(r[i]))}
    for(let i=0,j=0;i<L;i++){const k=(j+1)%N,v=r[j];d[i]=v/mx;r[j]=dec*(.5*v+.5*r[k]);j=k}for(let i=0;i<400;i++)d[L-1-i]*=i/400;b.f0=sr/(N+.5);return ksC[id]=b};
  const pluck=(t,m,v,o={})=>{const b0=Math.round(m/3)*3,s=C.createBufferSource();s.buffer=ks(b0,o.br??.5,o.dec??.996);const pr=hz(m)/s.buffer.f0;s.playbackRate.value=pr;if(o.bend){s.playbackRate.setValueAtTime(pr*Math.pow(2,o.bend/12),t);s.playbackRate.exponentialRampToValueAtTime(pr,t+.07)}const g=gain(v,out(o)),f=filt('lowpass',o.lp||5200,.4,g);s.connect(f);const len=o.dur||2.2;g.gain.setValueAtTime(v,t);g.gain.setTargetAtTime(0,t+len*.7,.12);s.start(t);s.stop(t+len+.4)};
  const tone=(t,f,v,d,o={})=>{const g=gain(0,out(o));osc(o.ty||'sine',f,t,t+d+.15,g);ev(g.gain,t,o.a||.003,v,d);return g};
  const kalimba=(t,m,v,o={})=>{const f=hz(m),q={rev:.28,...o};tone(t,f,v,1.15,q);tone(t,f*3.01,v*.20,.16,q);tone(t,f*5.42,v*.07,.07,q);nz(t,.02,'bandpass',2600,1.2,v*.10,q)};
  const marimba=(t,m,v,o={})=>{const f=hz(m),q={rev:.20,...o};tone(t,f,v,.62,q);tone(t,f*3.93,v*.22,.10,q);tone(t,f*9.2,v*.05,.04,q)};
  const bell=(t,m,v,d=2.4,o={})=>{const f=hz(m),g=gain(0,out({rev:.6,...o})),md=gain(0),c=osc('sine',f,t,t+d+.2,g);osc('sine',f*(o.r||3.5),t,t+d+.2,md);md.connect(c.frequency);ev(md.gain,t,.002,f*(o.ix||1.6),d*.32);ev(g.gain,t,.004,v,d)};
  let wP=null,wS=null;const wave=(a)=>C.createPeriodicWave(new Float32Array(a.length+1),new Float32Array([0,...a]));
  const piano=(t,m,v,o={})=>{wP=wP||wave([1,.46,.30,.13,.09,.05,.025,.015]);const f=hz(m),d=o.d||clamp(3.6-(m-48)*.035,1.4,3.6),g=gain(0,out({rev:.42,...o})),l=filt('lowpass',900+v*5200,.3,g);osc(wP,f,t,t+d+.2,l,-2);osc(wP,f,t,t+d+.2,l,2.5);l.frequency.setValueAtTime(900+v*5200,t);l.frequency.exponentialRampToValueAtTime(520,t+d*.7);ev(g.gain,t,.006,v*.55,d);nz(t,.05,'lowpass',420,.4,v*.20,o)};
  const ep=(t,m,v,d,o={})=>{const f=hz(m),g=gain(0,out({rev:.22,...o})),md=gain(0),c=osc('sine',f,t,t+d+.5,g);osc('sine',f,t,t+d+.5,md);md.connect(c.frequency);ev(md.gain,t,.003,f*(.35+v*3),d*.8);const g2=gain(0,g);osc('sine',f*7.02,t,t+.35,g2);ev(g2.gain,t,.002,.13,.22);hold(g.gain,t,.006,v,d*.5,d*.7)};
  const pad=(t,ms,d,v,o={})=>{const g=gain(0,out({rev:.45,...o})),l=filt('lowpass',o.cut||900,o.q||.5,g);l.frequency.setValueAtTime((o.cut||900)*.6,t);l.frequency.linearRampToValueAtTime(o.cut2||o.cut||900,t+d*.5);l.frequency.linearRampToValueAtTime((o.cut||900)*.6,t+d+.6);for(const m of ms)for(const s of[-1,1])osc(o.ty||'sawtooth',hz(m),t,t+d+(o.r||1.6)+.1,l,s*(o.det||7));hold(g.gain,t,o.a||.9,v/Math.sqrt(ms.length),d,o.r||1.5)};
  const bow=(t,m,d,v,o={})=>{const g=gain(0,out({rev:.25,...o})),l=filt('lowpass',o.cut||1100,.8,g);for(const s of[-9,0,8])osc('sawtooth',hz(m),t,t+d+.4,l,s);hold(g.gain,t,o.a||.03,v*.5,d*.6,o.r||d*.5+.05)};
  const horn=(t,m,d,v,o={})=>{const g=gain(0,out({rev:.55,...o})),l=filt('lowpass',300,1,g),f=hz(m);for(const s of[-5,4])osc('sawtooth',f,t,t+d+.7,l,s);osc('sine',f,t,t+d+.7,l);l.frequency.setValueAtTime(280,t);l.frequency.linearRampToValueAtTime(o.cut||1150,t+.18);l.frequency.linearRampToValueAtTime(620,t+d);hold(g.gain,t,.10,v*.5,d,.5)};
  const choir=(t,ms,d,v)=>{const g=gain(0,out({rev:.7})),mix=gain(.9);for(const[f,q,a]of[[620,6,1],[1080,7,.55],[2600,8,.16]]){const b=filt('bandpass',f,q,gain(a,g));mix.connect(b)}for(const m of ms)for(const s of[-11,-3,6,12])osc('sawtooth',hz(m),t,t+d+2,mix,s);hold(g.gain,t,1.3,v/Math.sqrt(ms.length)*1.6,d,1.8)};
  const flute=(t,m,d,v,o={})=>{const f=hz(m),g=gain(0,out({rev:.55,...o})),c=osc('sine',f,t,t+d+.4,g),h=gain(.14,g);osc('sine',f*2,t,t+d+.4,h);const l=gain(0),lf=osc('sine',5.1,t,t+d+.4,l);l.connect(c.frequency);l.gain.setValueAtTime(0,t);l.gain.linearRampToValueAtTime(f*.0075,t+Math.min(d,.6));if(o.from){c.frequency.setValueAtTime(hz(o.from),t);c.frequency.exponentialRampToValueAtTime(f,t+.07)}hold(g.gain,t,.07,v,Math.max(.08,d-.05),.16);nz(t,d*.9,'bandpass',f*1.6,1.6,v*.16,{a:.05,rev:.4,...o})};
  const syn=(t,m,d,v,o={})=>{const g=gain(0,out(o)),l=filt('lowpass',o.cut||900,o.q||5,g),f=hz(m);l.frequency.setValueAtTime((o.cut||900)*(o.e||3),t);l.frequency.exponentialRampToValueAtTime(o.cut||900,t+(o.fd||.14));for(const s of o.uni||[-7,7])osc(o.ty||'sawtooth',f,t,t+d+.3,l,s);if(o.sub)osc('sine',f/2,t,t+d+.3,l);hold(g.gain,t,o.a||.004,v*.5,d*.7,d*.3+.04)};
  // Trommeln und Kleinkram
  const kick=(t,v,o={})=>{const g=gain(0,out(o)),c=osc('sine',o.f||140,t,t+.6,g);c.frequency.exponentialRampToValueAtTime(o.f2||44,t+.11);ev(g.gain,t,.002,v,o.d||.32);nz(t,.012,'lowpass',2600,.4,v*.3,o)};
  const snare=(t,v,o={})=>{nz(t,o.d||.18,'highpass',1300,.5,v*.55,{rev:.3,...o});tone(t,185,v*.4,.11,o)};
  const hat=(t,v,d=.04,o={})=>nz(t,d,'highpass',7800,.7,v,o);
  const shk=(t,v,o={})=>nz(t,.05,'bandpass',6200,1.1,v,{a:.018,...o});
  const taiko=(t,v,o={})=>{const g=gain(0,out({rev:.45,...o})),c=osc('sine',(o.f||92),t,t+1.3,g);c.frequency.exponentialRampToValueAtTime((o.f||92)*.52,t+.20);ev(g.gain,t,.003,v,.85);nz(t,.07,'lowpass',900,.5,v*.55,{rev:.3,...o});tone(t,(o.f||92)*2.3,v*.16,.10,o)};
  const dum=(t,v,o={})=>{const g=gain(0,out({rev:.22,...o})),c=osc('sine',118,t,t+.7,g);c.frequency.exponentialRampToValueAtTime(74,t+.09);ev(g.gain,t,.002,v,.38);nz(t,.02,'lowpass',1500,.5,v*.3,o)};
  const tek=(t,v,o={})=>{tone(t,620,v*.35,.06,{rev:.2,...o});nz(t,.045,'bandpass',3100,1.4,v*.8,{rev:.2,...o})};
  const block=(t,f,v,o={})=>{tone(t,f,v,.09,{rev:.2,...o});tone(t,f*2.72,v*.35,.04,o);nz(t,.012,'bandpass',f*3,1,v*.4,o)};
  const zing=(t,f,v,d,o={})=>{for(const[r,a]of[[1,1],[1.506,.6],[2.41,.42],[3.73,.2]])tone(t,f*r,v*a,d*(1-.13*r),{rev:.5,...o})};

  /* ---- Die sechs Stücke. Jede Funktion schreibt einen Takt: b = Takt, t = Beginn, s = Sechzehntel ---- */
  const pick=(a,r)=>a[r()*a.length|0];
  const SONG={
    jungle:{bpm:92,f(b,t,s){const q=b%24,r=rng((b>>1)%12+3),ch=[[50,62,66,69,76],[50,62,66,69,74],[43,59,62,67,74],[43,59,62,67,71],[47,59,62,66,69],[45,57,64,69,71],[43,59,62,67,74],[45,57,62,64,69]][b%8],P=[1,0,3,0,2,0,4,3,0,2,0,3,1,0,4,0],P2=[1,3,0,2,4,0,3,0,2,0,4,3,0,2,3,0],p=(b>>2)%2?P2:P;
      p.forEach((n,i)=>{if(n&&(i%4===0||r()<.88))kalimba(t+i*s+(R()-.5)*.006,ch[n]+(r()<.08?12:0),(i%4===0?.15:.10)*(.85+.3*R()),{pan:n*.16-.4})});
      for(let i=0;i<16;i++)if(q>1)shk(t+i*s,(i%4===2?.030:.014)*(.8+.4*R()),{pan:.35});
      if(q>=4&&q<20||inten>.7){marimba(t,ch[0],.24,{pan:-.1});marimba(t+6*s,ch[0]+(b%2?7:12),.15);marimba(t+10*s,ch[0]+7,.17);dum(t,.16);dum(t+10*s,.10);if(b%2)tek(t+7*s,.035);block(t+3*s,410,.045,{pan:-.5});block(t+11*s,520,.04,{pan:-.4})}
      if(q>=12&&q<20){const F=[[[74,0,6],[76,6,2],[78,8,7]],[[76,0,3],[74,3,3],[71,6,8]],[[74,0,4],[71,4,2],[69,6,9]],[[66,2,3],[69,5,3],[71,8,7]],[[78,0,6],[76,6,2],[74,8,6]],[[73,0,4],[76,4,4],[81,8,7]],[[79,0,5],[78,5,3],[74,8,7]],[[76,0,14]]][b%8];for(const[m,i,d]of F)flute(t+i*s,m,d*s,.052,{pan:.2})}
      if(q>=20||q<2)pad(t,[ch[1]-12,ch[2],ch[3]],16*s,.035,{cut:700,ty:'triangle'})}},
    sahara:{bpm:84,f(b,t,s){const q=b%32,E=[[69,70,69,67,66,67,69,0],[74,0,72,70,69,0,67,69],[70,69,67,66,67,66,63,62],[62,0,63,66,67,69,70,69],[67,66,63,62,0,62,63,66],[69,0,69,70,72,70,69,67],[66,67,66,63,62,0,0,0],[74,75,74,72,70,69,70,72]],o=[0,3,5,6,1,2,4,6,7,1,0,2,3,5,4,6];
      if(b%4===0)pad(t,[38,45,50],64*s,.055,{cut:420,cut2:760,a:2,r:2.2,ty:'sawtooth',det:5});
      if(q>=2){const ph=E[o[b%16]],an=b%2===0||r2(b)<.7;if(an)ph.forEach((m,i)=>{if(!m)return;const v=(i%2?.115:.155)*(.85+.3*R());pluck(t+i*2*s+(R()-.5)*.010,m-12,v,{br:.62,dec:.9955,lp:3600,rev:.22,pan:-.18,bend:i===0&&R()<.4?-1:0});if(i%4===0)pluck(t+i*2*s,m-24,v*.45,{br:.4,dec:.997,lp:2200,rev:.15,pan:-.18});if(R()<.16&&m)pluck(t+i*2*s+s,m-12,v*.55,{br:.6,dec:.995,lp:3600,rev:.2,pan:-.18})})}
      if(q>=4){const v=q>=8?1:.6;dum(t,.21*v);tek(t+2*s,.085*v,{pan:.25});tek(t+6*s,.075*v,{pan:.25});dum(t+8*s,.17*v);tek(t+12*s,.085*v,{pan:.25});for(const i of[4,10,14,15])if(R()<.75)tek(t+i*s,.022*v,{pan:.35});if(q>=8)for(let i=0;i<8;i++)shk(t+i*2*s,i%2?.022:.010,{pan:-.4});if(b%8===7)for(let i=0;i<4;i++)tek(t+(12+i)*s,.05+.02*i,{pan:.2})}
      if(q>=16&&q<28){const F=[[[74,0,10],[75,10,2],[74,12,4]],[[72,0,4],[70,4,4],[69,8,8]],[[69,0,8],[70,8,4],[67,12,4]],[[66,0,14]],[[67,0,6],[69,6,2],[70,8,8]],[[72,0,4],[74,4,12]],[[75,0,4],[74,4,4],[72,8,4],[70,12,4]],[[69,0,15]]][b%8];let pr=0;for(const[m,i,d]of F){flute(t+i*s,m,d*s,.050,{pan:.3,from:pr||m-1});pr=m}}
      if(b%8===0)zing(t,2350,.012,1.6,{pan:.5})}},
    ice:{bpm:63,f(b,t,s){const q=b%24,r=rng(b%16+40),ch=[[45,57,60,64,71],[41,53,60,64,69],[48,55,60,64,71],[43,55,59,62,69],[45,57,60,64,72],[41,57,60,64,67],[50,57,60,65,69],[40,56,59,64,71]][b%8],o=[1,2,3,4,3,2,3,1],o2=[1,3,2,4,3,4,2,3];
      piano(t,ch[0],.20);if(q%2===0)piano(t+.02,ch[0]+12,.10);(b%4<2?o:o2).forEach((n,i)=>{if(i&&r()<.16)return;piano(t+i*2*s+(R()-.5)*.018,ch[n]+(i===4&&r()<.4?12:0),(i%4===0?.15:.095)*(.85+.3*R()),{pan:(n-2.5)*.2})});
      if(b%2===0)pad(t,ch.slice(1,4),32*s,.040,{cut:620,cut2:1100,a:2.4,r:2.6,det:9});tone(t,hz(ch[0]-12),.09,16*s*1.1,{a:.3});
      if(q>=8||inten>.6){const m=[76,72,79,74,76,81,77,71][b%8];if(r()<.85)bell(t+(r()<.5?0:4*s),m+12,.030,3.4,{pan:.4,r:2.76,ix:.9});if(r()<.5)bell(t+10*s,m+(r()<.5?7:4)-(b%8===7?1:0),.018,2.8,{pan:-.4,r:2.76,ix:.7})}
      if(q>=16){const F=[[[72,0,8],[71,8,8]],[[69,0,14]],[[67,0,6],[71,6,10]],[[69,0,4],[67,4,10]],[[72,0,6],[76,6,10]],[[74,0,4],[72,4,12]],[[69,0,8],[72,8,8]],[[71,0,15]]][b%8];for(const[m,i,d]of F)bow(t+i*s,m,d*s,.045,{a:.35,r:.8,cut:1300,rev:.6,pan:-.25})}}},
    dragon:{bpm:74,f(b,t,s){const q=b%32,rt=[38,38,34,34,31,31,36,33][b%8],mi=[1,1,0,0,1,1,0,0][b%8],th=rt+12+(mi?3:4),O=[0,0,7,0,10,0,7,5],O2=[0,0,7,12,10,7,5,7],full=q>=8&&q<24;
      if(b%2===0)pad(t,[rt,rt+7,th],32*s,.075,{cut:340,cut2:620,a:1.2,r:1.8,det:10});
      if(full||inten>.75)(b%4===3?O2:O).forEach((n,i)=>bow(t+i*2*s,rt+12+(n===10&&!mi&&b%8!==7?9:n),1.7*s,i%4===0?.20:.13,{cut:780+i%4*60,a:.018,r:.09,rev:.16,pan:-.25}));
      const v=full?1:.6;taiko(t,.40*v);if(b%2)taiko(t+6*s,.20*v,{pan:-.3});taiko(t+10*s,.26*v,{pan:.25});if(full){taiko(t+12*s,.18,{f:124,pan:.4});taiko(t+14*s,.15,{f:124,pan:.4});if(b%4===3)for(let i=0;i<6;i++)taiko(t+(10+i)*s,.09+.03*i,{f:150,pan:.3-.1*i})}
      if(q>=16&&q<24){const F=[[[62,0,8],[69,8,8]],[[67,0,4],[65,4,4],[64,8,8]],[[65,0,8],[70,8,8]],[[69,0,15]],[[70,0,6],[69,6,2],[67,8,8]],[[65,0,4],[67,4,4],[62,8,8]],[[64,0,8],[67,8,8]],[[69,0,6],[73,6,10]]][b%8];for(const[m,i,d]of F){horn(t+i*s,m-12,d*s*.94,.13,{pan:.15});horn(t+i*s,m,d*s*.94,.05,{pan:.25,cut:1500})}}
      if(q>=24||q<4&&b>8){if(b%2===0)choir(t,[rt+24,th+12,rt+31],30*s,.050)}
      if(b%16===0)nz(t,3.2,'bandpass',420,.6,.05,{a:1.2,rev:.7})}},
    neon:{bpm:98,f(b,t,s){const q=b%32,rt=[42,42,38,38,33,33,40,40][b%8],ma=[0,0,1,1,1,1,1,1][b%8],th=ma?4:3,A=[0,7,12,12+th,19,12+th,12,7],lo=q<4,br=q>=24&&q<28,sw=.5-.5*Math.cos(b/16*TAU);
      if(b%2===0)pad(t,[rt+12,rt+12+th,rt+19,rt+26],32*s,.050,{cut:520+sw*500,cut2:900+sw*700,a:.5,r:.9,det:13,rev:.35});
      if(!br)for(let i=0;i<16;i++){const m=rt-(rt>40?12:0)+(i%8===6?12:0),du=[.35,.7,.95,1][i%4];syn(t+i*s,m+(rt<36?12:0),s*.85,(i%4===0?.20:.17)*du,{cut:230+sw*260+(i%8===6?200:0),e:3.2,q:4,fd:.09,uni:[-5,5],sub:1})}
      if(!lo)for(let i=0;i<16;i++){const m=rt+24+A[(i+(b%4===3?2:0))%8]+(rt<36?0:0);if(br&&i%2)continue;syn(t+i*s,m,s*.7,(i%4===0?.075:.052)*(.6+.4*sw+.3),{cut:900+sw*2400,e:2.2,q:3,fd:.07,uni:[-6,6],dly:.42,rev:.12,pan:Math.sin(i*.8)*.45})}
      if(!lo&&!br){kick(t,.42);kick(t+8*s,.40);if(b%4===3)kick(t+14*s,.30);snare(t+4*s,.20,{rev:.55,d:.22});snare(t+12*s,.20,{rev:.55,d:.22});for(let i=0;i<16;i++)hat(t+i*s,(i%4===2?.050:.018)*(.8+.4*R()),i%4===2?.09:.03,{pan:.2})}
      if(q>=16&&q<24){const F=[[[73,0,6],[76,6,2],[78,8,8]],[[76,0,4],[73,4,12]],[[74,0,6],[73,6,2],[69,8,8]],[[66,0,14]],[[76,0,6],[73,6,2],[71,8,8]],[[69,0,4],[71,4,4],[73,8,8]],[[71,0,8],[68,8,8]],[[71,0,3],[73,3,3],[76,6,10]]][b%8];for(const[m,i,d]of F)syn(t+i*s,m,d*s*.95,.095,{cut:1700,e:1.5,q:2,uni:[-9,0,9],a:.03,dly:.35,rev:.3,fd:.3})}
      if(b%16===15)nz(t,16*s,'bandpass',300,1.2,.06,{a:12*s,f2:5200,rev:.4})}},
    tokyo:{bpm:80,f(b,t,s){const q=b%24,sw=i=>i*s+(i%2?s*.18:0),ch=[[41,57,60,64,67],[43,59,62,65,69],[40,55,59,62,67],[45,55,60,64,67],[38,57,60,65,64],[43,57,59,65,64],[36,55,59,64,62],[45,55,61,64,70]][b%8],up=ch.slice(1);
      up.forEach((m,i)=>{ep(t+i*.012,m,.075,9*s,{pan:(i-1.5)*.18});if(b%2===0||R()<.5)ep(t+sw(6)+i*.008,m,.045,3*s,{pan:(i-1.5)*.18});if(b%4!==3)ep(t+sw(11)+i*.008,m,.040,3*s,{pan:(i-1.5)*.18})});
      if(q>=2){const v=q>=4?1:.7;kick(t,.30*v,{f:110,f2:46,d:.24});kick(t+sw(7),.17*v,{f:110,f2:46,d:.2});kick(t+sw(10),.24*v,{f:110,f2:46,d:.22});snare(t+4*s,.105*v,{d:.13});snare(t+12*s,.115*v,{d:.13});for(let i=0;i<8;i++)hat(t+sw(i*2)+(i%2?s*.2:0),(i%2?.026:.017)*v,.035,{pan:.25});if(b%4===3)snare(t+sw(15),.045,{d:.08});
        syn(t,ch[0],6*s,.20,{cut:300,e:1.6,q:1,uni:[0],ty:'triangle',sub:0});syn(t+sw(7),ch[0]+(b%2?7:12),2*s,.12,{cut:300,e:1.6,q:1,uni:[0],ty:'triangle'});syn(t+sw(10),ch[0]+7,4*s,.15,{cut:300,e:1.6,q:1,uni:[0],ty:'triangle'})}
      if(q>=6){const F=[[[76,0],[79,3],[76,6],[74,8],[72,11]],[[74,0],[76,4],[74,6],[71,8]],[[67,0],[71,2],[74,4],[79,8],[76,12]],[[76,0],[72,6],[69,8]],[[69,0],[72,2],[74,4],[77,8],[76,10],[74,12]],[[74,0],[71,4],[67,8]],[[67,2],[72,4],[74,6],[76,8]],[[76,0],[73,8],[76,12]]][b%8];if(q<18||q>=22)for(const[m,i]of F)pluck(t+sw(i)+(R()-.5)*.012,m,.125*(i%4?.8:1),{br:.85,dec:.9945,lp:6500,rev:.30,pan:.22,dly:.10,bend:R()<.12?-1:0})}
      if(q>=14&&q<22){const F=[[[72,0,6],[76,8,8]],[[74,0,12]],[[79,0,4],[76,4,4],[74,8,8]],[[72,0,14]],[[69,0,6],[72,6,10]],[[74,0,6],[71,6,8]],[[76,0,14]],[[73,0,6],[76,8,8]]][b%8];let p=0;for(const[m,i,d]of F){flute(t+sw(i),m,d*s,.036,{pan:-.3,from:p||m-2});p=m}}
      if(b%2===0)nz(t,32*s,'highpass',5200,.4,.0045,{a:.4});for(let i=0;i<5;i++)if(R()<.6)nz(t+R()*16*s,.006,'bandpass',3000+R()*3000,2,.018,{pan:R()-.5})}}};
  const r2=b=>h2(b,77);

  /* ---- Echte Aufnahmen der aktuellen Welt: Musikstück (band) und Geräusche mit Umgebung (ton) ---- */
  const TAFEL=typeof KLANG==='undefined'?null:KLANG,vor={},zuletzt={};let holt=null,band=null,ton=null,warte=0,zahl=0,nr=0;
  const darf=id=>!!(TAFEL&&TAFEL[id]&&location.protocol!=='file:'&&!navigator.connection?.saveData);
  const hole=(u,signal)=>fetch(u,{signal}).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()});
  // Auf Handys mit 32 kHz entpackt: ein Drittel weniger Speicher, am Handy nicht zu hören. Klappt das nicht, geht es auf dem normalen Weg
  const auspacken=(D,b)=>new Promise((ja,nein)=>{const p=D.decodeAudioData(b,ja,nein);p&&p.catch&&p.catch(nein)});
  async function entpacke(b){if(COARSE)try{return await Promise.race([auspacken(new OfflineAudioContext(2,1,32000),b.slice(0)),new Promise((_,n)=>setTimeout(()=>n(new Error('hängt')),5000))])}catch{}return auspacken(C,b)}
  /* iPhone: Ist der Stummschalter an, bleibt eine Webseite still, solange sie dem Gerät nicht sagt, dass sie Musik spielt.
     Ab iOS 17 gibt es dafür eine Einstellung, ältere Geräte brauchen einen stillen Dauerton. Beides nur, solange der Ton im Spiel an ist */
  const IPHONE=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;let still=null;
  function stille(){const n=4000,b=new ArrayBuffer(44+n),d=new DataView(b),w=(o,s)=>{for(let i=0;i<s.length;i++)d.setUint8(o+i,s.charCodeAt(i))};w(0,'RIFF');d.setUint32(4,36+n,true);w(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,8000,true);d.setUint32(28,8000,true);d.setUint16(32,1,true);d.setUint16(34,8,true);w(36,'data');d.setUint32(40,n,true);for(let i=0;i<n;i++)d.setUint8(44+i,128);
    const a=document.createElement('audio');a.src=URL.createObjectURL(new Blob([b],{type:'audio/wav'}));a.loop=true;a.setAttribute('playsinline','');a.setAttribute('x-webkit-airplay','deny');a.style.display='none';document.body.append(a);return a}
  function kanal(){const an=CFG.master>0&&(CFG.music>0||CFG.sfx>0||CFG.amb>0)&&!document.hidden,S=navigator.audioSession;if(S){try{S.type=an?'playback':'auto'}catch{}}else if(IPHONE){if(an)(still||(still=stille())).play().catch(()=>{});else if(still)still.pause()}}
  function laden(){if(!C||!on||!darf(ID)||CFG.master<=0)return;const k=TAFEL[ID];if(!holt)holt={id:ID,ab:new AbortController(),m:0,t:0,mb:null};const H=holt,zieh=async u=>{const v=vor[u];delete vor[u];return entpacke((v&&await v)||await hole(u,H.ab.signal))};
    if(!H.t&&(CFG.sfx>0||CFG.amb>0)){H.t=1;zieh(k.t).then(b=>holt===H&&tonDa(b,k)).catch(()=>{})}
    if(!H.m&&CFG.music>0){H.m=1;warte=now()+5;zieh(k.m).then(b=>{if(holt!==H)return;H.mb=b;if(CFG.music>0)bandAn()}).catch(()=>{if(holt===H)warte=0})}else if(H.mb&&CFG.music>0&&!band)bandAn()}
  // Das Stück beginnt immer wieder von vorn, während der alte Nachhall noch ausklingt. Lief schon erzeugte Musik, übernimmt es am Taktanfang
  function bandAn(){const L=TAFEL[ID].l,t=bar&&nextT>now()?nextT:now()+.12,g=gain(0,B.duck);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1.18/EIGEN[ID],t+.8);band={g,L,t:t-L,q:[],starts:[],aus:0};bandTick()}
  function bandTick(){const d=band;while(d.t+d.L<now()+3){d.t+=d.L;if(d.t+d.L<now())continue;const s=C.createBufferSource(),t=Math.max(d.t,now());s.buffer=holt.mb;s.connect(d.g);s.start(t,t-d.t);d.q.push(s);d.starts.push(d.t);s.onended=()=>{s.disconnect();d.q=d.q.filter(x=>x!==s);if(band!==d&&!d.q.length)d.g.disconnect()}}}
  function bandAus(){const d=band;band=null;if(!d)return;const t=now();d.g.gain.cancelScheduledValues(t);d.g.gain.setTargetAtTime(0,t,.04);d.q.forEach(s=>s.stop(t+.3))}
  // Die Geräuschdatei beginnt mit einem Knack bei genau 0,05 s. Damit fällt auf, wenn ein Browser vorn etwas Stille anhängt
  function tonDa(b,k){const d=b.getChannelData(0),n=b.sampleRate*.4|0;let i=0;while(i<n&&Math.abs(d[i])<.1)i++;ton={id:ID,b,s:k.s,off:i<n?i/b.sampleRate-.05:0};ambStart()}
  // Ein einzelnes Geräusch: jedes Mal eine andere Aufnahme. Antwortet mit false, wenn keine da ist
  function shot(t,n,v=1,o={}){const N=ton&&ton.id===ID&&ton.s[n];if(!N)return false;let i=o.i??(R()*N.length|0);if(o.i===undefined&&N.length>1&&i===zuletzt[n])i=(i+1)%N.length;zuletzt[n]=i;const s=C.createBufferSource(),g=gain(v*.8,pan(o.pan||0,o.to||(far?B.far:B.sfx)));s.buffer=ton.b;s.playbackRate.value=o.r||1;s.connect(g);s.start(t,Math.max(0,N[i][0]+ton.off),N[i][1]);s.onended=()=>g.disconnect();zahl++;return true}

  function tick(){if(!C||C.state!=='running')return;const S=SONG[ID],s=60/S.bpm/4;if(band){band.aus=CFG.music>0?0:band.aus||now()+1;if(band.aus&&now()>band.aus)bandAus();else bandTick()}else if(on&&CFG.music>0&&now()>=warte){if(nextT<now()-.5)nextT=now()+.12;while(nextT<now()+.45){S.f(bar,nextT,s);nextT+=16*s;bar++}}ambTick()}

  /* ---- Umgebung: ruhig, keine Dauerbrandung ---- */
  const bed=(ty,f,q,v,lf,ld)=>{const s=C.createBufferSource();s.buffer=noiseB;s.loop=true;const g=gain(0,B.amb),b=filt(ty,f,q,g);s.connect(b);const l=C.createOscillator(),lg=gain(v*ld,g.gain);l.frequency.value=lf;l.connect(lg);l.start();s.start();g.gain.setTargetAtTime(v,now(),1.5);ambNodes.push({stop(){g.gain.setTargetAtTime(0,now(),.5);lg.gain.setTargetAtTime(0,now(),.4);s.stop(now()+2.5);l.stop(now()+2.5)}});return{g,b}};
  const A_=o=>({to:B.amb,...o});
  const chirp=(t,f,v,n,o={})=>{const p=pan(R()*1.6-.8,B.amb);for(let i=0;i<n;i++){const g=gain(0,p),c=osc('sine',f,t+i*.11,t+i*.11+.12,g);c.frequency.setValueAtTime(f*(1+.1*(i%2)),t+i*.11);c.frequency.exponentialRampToValueAtTime(f*(o.up||1.35),t+i*.11+.07);ev(g.gain,t+i*.11,.01,v,.07);g.connect(gain(.4,B.revS))}};
  const cry=(t,f,v,o={})=>{const p=pan(R()*1.6-.8,B.amb),g=gain(0,p),l=filt('bandpass',f*2,2,g),c=osc('sawtooth',f,t,t+.6,l);c.frequency.linearRampToValueAtTime(f*1.25,t+.10);c.frequency.exponentialRampToValueAtTime(f*.78,t+.42);ev(g.gain,t,.05,v,.42);g.connect(gain(.6,B.revS))};
  function ambStart(){ambNodes.forEach(n=>n.stop());ambNodes=[];ambT=now()+2;
    if(ton&&ton.id===ID){const a=ton.s.amb[0],s=C.createBufferSource(),g=gain(0,B.amb);s.buffer=ton.b;s.loop=true;s.loopStart=a[0]+ton.off;s.loopEnd=s.loopStart+a[1];s.connect(g);s.start(now(),s.loopStart+R()*a[1]);g.gain.setTargetAtTime(.8,now(),1.2);ambNodes.push({stop(){g.gain.setTargetAtTime(0,now(),.4);s.stop(now()+2.5)}});ambT=now()+5+R()*8;return}
    if(ID==='jungle'){bed('bandpass',5200,6,.010,.13,.5);bed('bandpass',3400,9,.007,.21,.8)}if(ID==='sahara')bed('bandpass',420,.8,.05,.07,.8);if(ID==='ice'){bed('bandpass',520,1.4,.045,.06,.8);bed('bandpass',1450,14,.010,.09,.9)}if(ID==='dragon')bed('bandpass',300,.8,.055,.08,.7);if(ID==='neon'){bed('lowpass',110,.8,.11,.05,.3);bed('bandpass',3800,.5,.010,.3,.2)}if(ID==='tokyo')bed('bandpass',700,.6,.016,.07,.8)}
  function ambTick(){if(!ambNodes.length||now()<ambT||CFG.amb<=0)return;const t=now()+.05,x=R();
    if(ton&&ton.id===ID){ambT=now()+11+R()*16;if(ton.s.a)shot(t,'a',1.6*(.6+.4*R()),{to:B.amb,pan:R()*1.2-.6});return}ambT=now()+3+R()*6;
    if(ID==='jungle'){if(x<.55)chirp(t,1900+R()*1800,.022,2+(R()*5|0),{up:1.1+R()*.5});else if(x<.8){for(let i=0;i<3;i++)chirp(t+i*.34,980+R()*80,.026,1,{up:.82})}else cry(t,620+R()*200,.022)}
    if(ID==='sahara'){if(x<.4){const f=900+R()*200;cry(t,f,.018);cry(t+.5,f*.97,.014)}else nz(t,2.5,'bandpass',600,1.2,.03,A_({a:1.2,f2:300}))}
    if(ID==='ice'){if(x<.4){nz(t,.05,'highpass',2500,.7,.05,A_({}));tone(t,180+R()*90,.03,.5,A_({rev:.6,s:1}))}else nz(t,3,'bandpass',900,5,.022,A_({a:1.4,f2:500}))}
    if(ID==='dragon'){if(x<.5)for(let i=0;i<5;i++)nz(t+R()*1.4,.02,'bandpass',1500+R()*2500,2,.03*R()+.01,A_({pan:R()-.5}));else if(x<.75)nz(t,3.5,'lowpass',160,.7,.13,A_({a:.4,rev:.5,s:1}));else{const g=gain(0,B.amb),l=filt('bandpass',480,1.6,g),c=osc('sawtooth',86,t,t+1.9,l);c.frequency.linearRampToValueAtTime(130,t+.5);c.frequency.exponentialRampToValueAtTime(58,t+1.7);ev(g.gain,t,.35,.05,1.4);g.connect(gain(1.2,B.revS));nz(t,1.5,'bandpass',900,1,.03,A_({a:.4,rev:.8,s:1}))}}
    if(ID==='neon'){if(x<.6)nz(t,2.2,'bandpass',300,1,.05,A_({a:1,f2:900,pan:R()*1.6-.8}));else if(x<.8)for(let i=0;i<3;i++)tone(t+i*.09,1800+R()*1400,.007,.05,A_({ty:'square',pan:.6}));else{const g=gain(0,pan(R()-.5,B.amb)),c=osc('sine',620,t,t+3,g);for(let i=0;i<3;i++){c.frequency.linearRampToValueAtTime(880,t+i+.5);c.frequency.linearRampToValueAtTime(620,t+i+1)}hold(g.gain,t,.8,.007,2,.8)}}
    if(ID==='tokyo'){if(x<.4){chirp(t,2300+R()*400,.016,1,{up:1});chirp(t+.55,2500,.018,3,{up:1.5})}else if(x<.75){const m=pick([88,91,93,96],R);bell(t,m,.010,2.2,A_({r:2.1,ix:.6,pan:.5}))}else for(let i=0;i<6;i++)tone(t+i*.42,i%2?700:740,.007,.3,A_({ty:'triangle',pan:-.6}))}}

  /* ---- Geräusche: Karte legen, Figur setzen und alles andere je Welt ---- */
  let far=false;const S_=o=>({to:far?B.far:B.sfx,s:1,...o}),scale={jungle:[62,66,69,74,78,81],sahara:[62,63,66,69,74,75],ice:[69,72,76,81,83,88],dragon:[50,57,62,65,69,74],neon:[66,69,73,78,81,85],tokyo:[67,69,72,76,79,84]};
  // Ein Ton der Welt: der nächstliegende aus der Tonleiter, sonst passend gestimmt
  const voice=(t,m,v,o={})=>{if(ton&&ton.id===ID){const S=scale[ID];let i=0;S.forEach((q,j)=>{if(Math.abs(q-m)<Math.abs(S[i]-m))i=j});if(shot(t,'n',v*10,{i,r:Math.pow(2,(m-S[i])/12),pan:o.pan}))return}synth(t,m,v,o)};
  const synth=(t,m,v,o={})=>({jungle:()=>kalimba(t,m,v*1.25,S_({rev:.35,...o})),sahara:()=>pluck(t,m,v*1.1,S_({br:.65,dec:.9955,lp:4200,rev:.35,...o})),ice:()=>bell(t,m,v*.62,1.9,S_({r:2.76,ix:.8,rev:.6,...o})),dragon:()=>{horn(t,m,.45,v*.9,S_({rev:.5,...o}))},neon:()=>syn(t,m,.18,v*1.1,S_({cut:2400,e:2,q:3,rev:.4,...o})),tokyo:()=>pluck(t,m,v*1.25,S_({br:.9,dec:.994,lp:7000,rev:.4,...o}))})[ID]();
  const PLACE={ // Eine Karte landet auf dem Tisch
    jungle(t){block(t,210,.30,S_());block(t+.006,330,.16,S_());dum(t,.22,S_());for(let i=0;i<7;i++)nz(t+.04+R()*.26,.05,'bandpass',3200+R()*2600,1.2,.040,S_({a:.01,pan:R()-.5}))},
    sahara(t){dum(t,.26,S_());nz(t,.10,'lowpass',620,.7,.30,S_());nz(t+.03,.55,'bandpass',2600,.6,.060,S_({a:.05,f2:900}));tek(t+.008,.05,S_())},
    ice(t){nz(t,.05,'highpass',2200,.8,.16,S_());for(let i=0;i<5;i++)nz(t+.02+R()*.12,.018,'bandpass',3500+R()*3000,3,.09,S_({pan:R()-.5}));tone(t,150,.20,.16,S_());bell(t+.03,88+(R()*3|0)*3,.030,1.5,S_({r:2.76,ix:.6}))},
    dragon(t){taiko(t,.36,S_({f:78,rev:.6}));nz(t,.16,'lowpass',420,.8,.34,S_());zing(t+.012,410,.022,.7,S_());nz(t+.05,.5,'bandpass',240,.7,.09,S_({a:.03}))},
    neon(t){const g=gain(0,out(S_({rev:.3}))),c=osc('sine',210,t,t+.5,g);c.frequency.exponentialRampToValueAtTime(42,t+.16);ev(g.gain,t,.002,.34,.34);syn(t+.03,78,.10,.11,S_({cut:3200,e:1.4,rev:.4}));syn(t+.09,85,.16,.10,S_({cut:4200,e:1.4,rev:.5}));nz(t,.22,'bandpass',900,2,.09,S_({f2:6500}));for(let i=0;i<4;i++)tone(t+.14+i*.028,2200+i*420,.014,.02,S_({ty:'square'}))},
    tokyo(t){block(t,860,.22,S_({rev:.4}));block(t+.075,860,.13,S_({rev:.4}));tone(t,190,.13,.12,S_());bell(t+.10,91,.026,1.9,S_({r:2.1,ix:.7}))}};
  const FIGURE={ // Eine Figur wird gesetzt
    jungle(t){block(t,620,.14,S_({rev:.3}));block(t+.09,780,.11,S_({rev:.3}));for(let i=0;i<4;i++)shk(t+.14+i*.05,.05,S_());kalimba(t+.10,74,.12,S_())},
    sahara(t){zing(t,2350,.030,1.1,S_());pluck(t+.03,62,.17,S_({br:.6,dec:.9955,lp:3800,rev:.3}));pluck(t+.11,69,.13,S_({br:.6,dec:.9955,lp:3800,rev:.3}));dum(t,.12,S_())},
    ice(t){bell(t,81,.055,1.7,S_({r:2.76,ix:.8}));bell(t+.09,88,.04,2,S_({r:2.76,ix:.8}));nz(t,.05,'bandpass',900,.8,.10,S_())},
    dragon(t){nz(t,.20,'bandpass',2400,2.2,.09,S_({a:.02,f2:6800}));zing(t+.14,1180,.020,1,S_());taiko(t+.16,.24,S_({f:110}))},
    neon(t){for(let i=0;i<3;i++)syn(t+i*.055,[66,73,78][i],.07,.12,S_({cut:2600,e:2,rev:.3}));syn(t+.17,85,.28,.10,S_({cut:3600,e:1.3,rev:.55}));tone(t,95,.16,.12,S_())},
    tokyo(t){taiko(t,.17,S_({f:150}));[67,69,72,74,76,79].forEach((m,i)=>pluck(t+.03+i*.030,m,.080+.010*i,S_({br:.9,dec:.994,lp:7000,rev:.35})))}};
  const FX={
    draw(t){if(!shot(t,'dr')){nz(t,.20,'bandpass',900,.9,.16,S_({a:.05,f2:3600}));nz(t+.20,.03,'highpass',2600,.8,.07,S_())}},
    flip(t){if(!shot(t,'fl')){nz(t,.09,'bandpass',2400,1,.10,S_({a:.02}));block(t+.09,420,.05,S_())}},
    rot(t){shot(t,'ro',1,{r:.94+R()*.12})||({jungle:()=>block(t,540,.08,S_()),sahara:()=>tek(t,.08,S_()),ice:()=>bell(t,93,.018,.5,S_({r:2.76,ix:.4})),dragon:()=>{nz(t,.06,'bandpass',700,2,.12,S_());zing(t,900,.008,.25,S_())},neon:()=>{tone(t,1250,.030,.03,S_({ty:'square'}));tone(t+.035,1660,.026,.03,S_({ty:'square'}))},tokyo:()=>block(t,980,.08,S_())})[ID]()},
    pick(t){voice(t,scale[ID][2],.08)},lift(t){if(!shot(t,'li'))nz(t,.10,'bandpass',1300,1,.06,S_({a:.03,f2:2400}))},no(t){tone(t,150,.12,.12,S_({ty:'triangle'}));tone(t+.10,118,.12,.16,S_({ty:'triangle'}))},undo(t){voice(t,scale[ID][3],.06);voice(t+.08,scale[ID][1],.06)},
    place(t){shot(t,'pl',1.2,{r:.97+R()*.06})||PLACE[ID](t)},figure(t,o){if(shot(t,'fi',1.2)){if(o==='W')shot(t+.05,'wa',.9);return}FIGURE[ID](t);if(o==='W'){nz(t+.05,.14,'bandpass',700,1.6,.12,S_({f2:260}));tone(t+.10,340,.05,.10,S_())}},
    close(t){const s=scale[ID];[0,2,3,5].forEach((n,i)=>voice(t+i*.085,s[n],.11+.012*i))},light(t){if(shot(t,'lt'))return;const s=scale[ID];[0,1,2,3,4,5].forEach((n,i)=>voice(t+i*.09,s[n],.13));bell(t+.6,s[5]+12,.05,3.2,S_({rev:1}));pad(t+.1,[s[0]-12,s[2]-12,s[3]],1.4,.10,S_({cut:1500,a:.2,r:1.4}))},
    nopts(t){voice(t,scale[ID][2]-12,.07);voice(t+.14,scale[ID][0]-12,.06)},tick(t,o){tone(t,hz(76+(o||0)%12),.022,.05,S_({ty:'triangle'}))},back(t){if(!shot(t,'dr',.8,{r:1.3}))nz(t,.22,'bandpass',800,1,.08,S_({a:.04,f2:3000}));voice(t+.2,scale[ID][4],.06)},
    turn(t){voice(t,scale[ID][3],.09);voice(t+.13,scale[ID][4],.09)},ui(t){tone(t,880,.022,.035,S_({ty:'triangle'}))},open(t){tone(t,520,.022,.07,S_({ty:'triangle'}));tone(t+.05,780,.022,.08,S_({ty:'triangle'}))},shut(t){tone(t,700,.018,.06,S_({ty:'triangle'}));tone(t+.05,470,.018,.07,S_({ty:'triangle'}))},
    join(t){voice(t,scale[ID][2],.08);voice(t+.1,scale[ID][4],.08);voice(t+.2,scale[ID][5],.08)},ping(t){voice(t,scale[ID][4],.08);voice(t+.10,scale[ID][5],.09)},tock(t){tone(t,1240,.020,.030,S_({ty:'triangle'}))},chat(t){tone(t,980,.03,.05,S_());tone(t+.07,1310,.03,.07,S_())},
    // Zusatzregeln: Truhe taucht auf, Schatz gefunden, Sturm zieht weiter, Polarlicht, Expresszug, Karte getauscht
    gold(t){voice(t,scale[ID][4],.07);voice(t+.08,scale[ID][5],.08);zing(t+.05,3100,.010,.9,S_())},
    treasure(t){if(shot(t,'x'))return;const s=scale[ID];[1,2,3,4,5].forEach((n,i)=>voice(t+i*.075,s[n],.12));for(let i=0;i<6;i++)zing(t+.05+i*.06,2300+R()*1900,.014,.5,S_({pan:R()-.5}))},
    storm(t){if(shot(t,'x'))return;nz(t,2.6,'bandpass',260,.8,.30,S_({a:1.1,f2:820}));nz(t+.3,2.2,'bandpass',2600,.7,.06,S_({a:1,f2:5200}))},
    polar(t){if(shot(t,'x'))return;const s=scale[ID];pad(t,[s[0],s[1],s[2]],2.2,.10,S_({cut:1500,cut2:2600,a:.8,r:1.6}));[5,3,4,2].forEach((n,i)=>bell(t+.5+i*.3,s[n]+12,.028,2.2,S_({r:2.76,ix:.6,pan:i%2?.5:-.5})))},
    train(t){if(shot(t,'x'))return;const s=scale[ID];[3,2,0,2,4].forEach((n,i)=>voice(t+i*.13,s[n],.10));nz(t+.7,1.9,'bandpass',500,.6,.20,S_({a:.7,f2:1500}));for(let i=0;i<8;i++)tek(t+.9+i*.11+(i>>1)*.06,.05*(1-Math.abs(i-3.5)/5),S_({pan:-.7+i*.2}))},
    chip(t){if(shot(t,'x'))return;[78,85,73,90,85,97].forEach((m,i)=>syn(t+i*.055,m,.04,.07,S_({cut:4200,e:1.6,q:3,rev:.3,pan:i%2?.5:-.5})))},
    win(t){if(shot(t,'win'))return;const s=scale[ID],k={jungle:.11,sahara:.13,ice:.17,dragon:.24,neon:.10,tokyo:.12}[ID];[0,2,3,4,3,5].forEach((n,i)=>voice(t+i*k,s[n],.13));for(const m of[s[0],s[2],s[3],s[5]])voice(t+6*k+.06,m,.12);pad(t+6*k,[s[0]-12,s[2]-12,s[3]-12,s[3]],2.6,.13,S_({cut:1700,a:.15,r:2}));if(ID==='dragon'||ID==='tokyo')taiko(t+6*k,.34,S_())},
    start(t){const s=scale[ID];voice(t,s[0],.10);voice(t+.12,s[2],.10);voice(t+.24,s[4],.11);PLACE[ID](t+.02)}};
  return{
    get ctx(){return C},init,SONG,levels,tick,scale,
    // Browser erlauben Ton erst nach der ersten Berührung
    unlock(){kanal();if(!C){const K=window.AudioContext||window.webkitAudioContext;if(!K)return;try{init(new K({latencyHint:'interactive'}))}catch{return}timer=setInterval(tick,90)}if(C.state!=='running')C.resume().catch(()=>{});levels()},
    world(id){if(id===ID&&ambNodes.length)return;ID=id;if(!C)return;on=false;levels(.35);const n=++nr;setTimeout(()=>{if(n!==nr)return;bandAus();if(holt&&holt.id!==id){holt.ab.abort();holt=null}if(ton&&ton.id!==id)ton=null;bar=0;warte=0;nextT=now()+.1;B.dl.delayTime.value=60/SONG[id].bpm*.75;on=true;levels(.7);ambStart();laden()},ambNodes.length?900:60)},
    // Schon während des Startbilds holen, damit die Musik gleich nach dem ersten Tippen da ist
    vorab(id){if(!darf(id)||CFG.master<=0)return;const k=TAFEL[id];for(const u of[CFG.music>0&&k.m,(CFG.sfx>0||CFG.amb>0)&&k.t])if(u&&!vor[u])vor[u]=hole(u).catch(()=>null)},
    regler(){levels();if(C)kanal();laden()},
    // Tab verdeckt: Ton anhalten. Wieder sichtbar: weiter, notfalls beim nächsten Tippen
    sicht(){if(!C)return;kanal();document.hidden?C.suspend():C.resume().catch(()=>{})},
    get stand(){return{id:ID,musik:band?'aufnahme':CFG.music<=0?'aus':on&&bar?'erzeugt':'wartet',klang:ton&&ton.id===ID?'aufnahme':'erzeugt',versatz:ton?ton.off:0,einzeln:zahl,zuletzt:{...zuletzt},geladen:[holt&&holt.mb&&holt.id,ton&&ton.id].filter(Boolean),starts:band?[...band.starts]:[]}},
    // weit = etwas, das jemand anderes nebenbei tut: leiser und weiter weg
    fx(n,o,weit){if(!C||C.state!=='running'||CFG.sfx<=0||!FX[n])return;far=!!weit;try{FX[n](now()+.005,o)}catch(e){console.warn(e)}far=false},
    duck(v=.45,d=1.6){if(!C)return;B.duck.gain.cancelScheduledValues(now());B.duck.gain.setTargetAtTime(v,now(),.06);B.duck.gain.setTargetAtTime(1,now()+d,.5)},
    mood(v){inten=v},hush(v){muteAll=v;levels(.15)},
    test(id,ctx,m,t){init(ctx);ID=id;on=true;levels(0);band=ton=null;holt={id,ab:null,m:1,t:1,mb:m};if(t){tonDa(t,TAFEL[id]);if(!m){ambNodes.forEach(n=>n.stop());ambNodes=[]}}if(m)bandAn()},testFx(n,t,o){FX[n](t,o)}}})();
cfgHooks.push(k=>{if(['master','music','sfx','amb'].includes(k))AUD.regler()});
