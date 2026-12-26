// Echte Aufnahmen im Spiel: lädt nur die eigene Welt, läuft nahtlos weiter, fällt ohne Dateien auf erzeugte Musik zurück
const u=require('./util');
(async()=>{let ok=0,no=0;const T=(n,v,x)=>{v?ok++:no++;console.log((v?'  ok  ':'FEHLT ')+n+(v||x===undefined?'':'  '+JSON.stringify(x)))};
  const s=await u.serve(8131),b=await u.launch(),url='http://localhost:8131/?mq=&srv=';
  const auf=async o=>{const c={w:480,h:340,url,klang:1,...o};const p=await u.page(b,c);return p};
  // Abhöre: alles, was zum Lautsprecher geht, läuft zusätzlich durch einen Messpunkt
  const ohr=p=>p.addInitScript(()=>{const c=AudioNode.prototype.connect;AudioNode.prototype.connect=function(z,...r){if(z===this.context.destination&&!window._ohr){const a=window._ohr=this.context.createAnalyser();a.fftSize=8192;c.call(this,a)}return c.call(this,z,...r)}});
  const pegel=p=>p.evaluate(async()=>{let m=-99;const d=new Float32Array(8192);for(let i=0;i<14;i++){window._ohr.getFloatTimeDomainData(d);let q=0;for(const x of d)q+=x*x;m=Math.max(m,10*Math.log10(q/d.length+1e-12));await new Promise(r=>setTimeout(r,120))}return Math.round(m)});
  const bis=(p,f,a,t=20000)=>p.waitForFunction(f,a,{timeout:t,polling:60}).then(()=>true).catch(()=>false),stand=p=>p.evaluate(()=>AUD.stand);
  {const p=await auf({store:{welt:0}});const netz=[];p.on('request',r=>/klang\//.test(r.url())&&netz.push(r.url().split('klang/')[1]));await ohr(p);await p.reload();await u.start(p);
    T('Musik und Geräusche der Welt laufen als Aufnahme',await bis(p,()=>AUD.stand.musik==='aufnahme'&&AUD.stand.klang==='aufnahme'),await stand(p));await p.waitForTimeout(500);
    const N=[...new Set(netz)];T('Nur die zwei Dateien der eigenen Welt geladen',N.length===2&&N.every(n=>n.startsWith('jungle')),N);
    await p.waitForTimeout(3500);const L=await pegel(p);T('Man hört etwas, aber nichts übersteuert',L>-60&&L<-9,L);
    const x=await p.evaluate(()=>AUD.stand.versatz);T('Lage der Geräusche in der Datei gefunden',Math.abs(x)<.08,x);
    // Geräusche
    const z=await p.evaluate(async()=>{const a=AUD.stand.einzeln,o=[];for(const n of['draw','flip','rot','lift','place','figure','close','light','win','turn','nopts','back','treasure','storm','polar','train','chip','gold','start','undo','pick','join','ping'])  {const v=AUD.stand.einzeln;AUD.fx(n);o.push([n,AUD.stand.einzeln-v])}return{o,alle:AUD.stand.einzeln-a}});
    T('Karte, Figur, Punkte und Sieg klingen nach echten Instrumenten',z.o.filter(q=>['draw','flip','rot','lift','place','figure','close','light','win','turn','nopts','back','start','undo','pick','join','ping'].includes(q[0])).every(q=>q[1]>0),z.o);
    const v=await p.evaluate(()=>{const o=[];for(let i=0;i<12;i++){AUD.fx('place');o.push(AUD.stand.zuletzt.pl)}return o});T('Zweimal hintereinander nie dieselbe Aufnahme',v.every((q,i)=>!i||q!==v[i-1])&&new Set(v).size===3,v);
    // Weltwechsel
    netz.length=0;await p.evaluate(()=>AUD.world('tokyo'));T('Andere Welt: neue Aufnahme spielt',await bis(p,()=>AUD.stand.id==='tokyo'&&AUD.stand.musik==='aufnahme'&&AUD.stand.klang==='aufnahme'),await stand(p));T('Die alte Welt ist aus dem Speicher',await p.evaluate(()=>AUD.stand.geladen.every(n=>n==='tokyo')),await stand(p));
    // Schnell durchgeklickt: nur die letzte zählt
    netz.length=0;await p.evaluate(()=>{for(const w of['ice','dragon','neon','sahara'])AUD.world(w)});await bis(p,()=>AUD.stand.id==='sahara'&&AUD.stand.musik==='aufnahme');T('Beim Durchblättern lädt nur die Welt, bei der man bleibt',[...new Set(netz)].every(n=>n.startsWith('sahara')),netz);
    T('Keine Fehlermeldungen',!p.bad.length,p.bad);await p.context().close()}
  {// Schleife: künstlich kurz, damit man die Naht prüfen kann
    const p=await auf({store:{welt:2}});await p.evaluate(()=>{KLANG.ice.l=2.5});await u.start(p);await bis(p,()=>AUD.stand.musik==='aufnahme');await p.waitForTimeout(6500);const S=await p.evaluate(()=>AUD.stand.starts);const d=S.slice(1).map((q,i)=>q-S[i]);T('Das Stück beginnt auf den Punkt genau wieder von vorn',S.length>=3&&d.every(q=>Math.abs(q-2.5)<1e-6),S);await p.context().close()}
  {const p=await auf({store:{welt:1}});await p.route('**/klang/**',r=>r.fulfill({status:404,body:''}));await ohr(p);await p.reload();p.bad.length=0;await u.start(p);T('Ohne Dateien spielt die erzeugte Musik',await bis(p,()=>AUD.stand.musik==='erzeugt',0,8000),await stand(p));await p.waitForTimeout(3000);const L=await pegel(p);T('Auch dann hört man etwas',L>-60,L);const f=await p.evaluate(()=>{for(const n of['draw','place','figure','win','light','treasure','storm','polar','train','chip','gold'])AUD.fx(n);return AUD.stand.einzeln});T('Alle Effekte gehen auch ohne Aufnahmen',f===0&&!p.bad.filter(q=>!/404|Failed to load/.test(q)).length,p.bad);await p.context().close()}
  {// Datei kommt sehr spät: erst erzeugte Musik, dann Übergang
    const p=await auf({store:{welt:3}});await p.route('**/klang/**',async r=>{await new Promise(q=>setTimeout(q,8000));r.continue()});await p.reload();await u.start(p);const a=await bis(p,()=>AUD.stand.musik==='erzeugt',0,9000),c=await bis(p,()=>AUD.stand.musik==='aufnahme',0,15000);T('Langsames Netz: erst erzeugte Musik, dann die Aufnahme',a&&c,[a,c]);await p.context().close()}
  {const p=await auf({store:{welt:0},cfg:{quality:'low',music:0}});const netz=[];p.on('request',r=>/klang\//.test(r.url())&&netz.push(r.url().split('klang/')[1]));await p.reload();await u.start(p);await bis(p,()=>AUD.stand.klang==='aufnahme');await p.waitForTimeout(600);const n1=[...new Set(netz)].length;await p.evaluate(()=>setCfg('music',.6));const da=await bis(p,()=>AUD.stand.musik==='aufnahme');T('Musik aus: Stück wird erst geladen, wenn man sie anmacht',n1===1&&da,[n1,da]);
    await p.evaluate(()=>setCfg('music',0));const weg=await bis(p,()=>AUD.stand.musik==='aus',0,4000);await p.evaluate(()=>setCfg('music',.5));T('Aus und wieder an geht',weg&&await bis(p,()=>AUD.stand.musik==='aufnahme',0,6000));await p.context().close()}
  {const p=await auf({store:{welt:0},cfg:{quality:'low',master:0}});const netz=[];p.on('request',r=>/klang\//.test(r.url())&&netz.push(1));await p.reload();await u.start(p);await p.waitForTimeout(2500);T('Ganz stumm lädt nichts herunter',!netz.length,netz.length);await p.context().close()}
  console.log(ok+' ok, '+no+' fehlen');await b.close();s.close();process.exit(no?1:0)})().catch(e=>{console.log(e.message.slice(0,1200));process.exit(1)});
