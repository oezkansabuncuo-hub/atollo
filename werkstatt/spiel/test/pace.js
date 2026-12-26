// Tempoprobe: Das Spiel bekommt gestellte Bildzeiten und muss Auflösung und Qualität passend regeln
const u=require('./util');(async()=>{const s=await u.serve(8127),b=await u.launch();let ok=0,no=0;const T=(n,v,x)=>{v?ok++:no++;console.log((v?'  ok  ':'FEHLT ')+n+(x?'  '+JSON.stringify(x):''))};
  const run=async f=>{const p=await u.page(b,{w:500,h:320,gap:200,url:'http://localhost:8127/',cfg:{quality:'auto',master:0},store:{tier:'high'}});await u.start(p);await p.waitForTimeout(300);const r=await p.evaluate(f);const bad=p.bad.length;await p.context().close();return{...r,bad}};
  // Grafikkarte zu langsam: Zeit hängt an der Zahl der Bildpunkte
  let r=await run(()=>{paused=true;for(let i=0;i<9000;i++)pace(9+17*RES*RES);return{res:+RES.toFixed(2),tier,ms:+(9+17*RES*RES).toFixed(1)}});T('Zu viele Bildpunkte: Auflösung sinkt, Qualität bleibt',r.tier==='high'&&r.res<.95&&r.res>.6&&r.ms<20.6&&!r.bad,r);
  // Stromsparmodus: Bildrate ist fest auf 30 begrenzt, nichts hilft
  r=await run(()=>{paused=true;for(let i=0;i<9000;i++)pace(33.3);return{res:RES,tier}});T('Fest auf 30 Bilder begrenzt: Bild bleibt, wie es war',r.tier==='high'&&r.res===1&&!r.bad,r);
  // Prozessor zu langsam: nur eine niedrigere Stufe hilft
  r=await run(()=>{paused=true;const c={high:29,mid:19,low:12};for(let i=0;i<9000;i++)pace(c[tier]);return{res:RES,tier}});T('Zu viele Einzelteile: eine Stufe runter',r.tier==='mid'&&r.res===1&&!r.bad,r);
  r=await run(()=>{paused=true;for(let i=0;i<9000;i++)pace(16.7);return{res:RES,tier}});T('Alles flüssig: nichts ändert sich',r.tier==='high'&&r.res===1&&!r.bad,r);
  r=await run(()=>{setCfg('quality','high');paused=true;for(let i=0;i<9000;i++)pace(40);return{res:RES,tier}});T('Selbst gewählte Qualität wird nie verändert',r.tier==='high'&&r.res===1&&!r.bad,r);
  console.log(ok+' ok, '+no+' fehlen');await b.close();s.close();process.exit(no?1:0)})().catch(e=>{console.log(e.message.slice(0,900));process.exit(1)});
