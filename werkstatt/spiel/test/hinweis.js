// „Du bist dran!“ im Browser-Tab: blinkt nur, solange man wirklich dran ist
const u=require('./util');
(async()=>{let ok=0,no=0;const T=(n,v,x)=>{v?ok++:no++;console.log((v?'  ok  ':'FEHLT ')+n+(v||x===undefined?'':'  '+JSON.stringify(x)))};
  const s=await u.serve(8132),b=await u.launch(),p=await u.page(b,{w:420,h:300,url:'http://localhost:8132/?mq=&srv=',cfg:{quality:'low',master:0},store:{welt:0}});await u.start(p);
  const lies=ms=>p.evaluate(async ms=>{const o=new Set,t=performance.now();while(performance.now()-t<ms){o.add(document.title);await new Promise(r=>setTimeout(r,60))}return[...o]},ms);
  for(const sim of[0,1]){await p.evaluate(async sim=>{await openGame(newGame([{name:'A',c:0},{name:'B',c:1}],72,0,{sim}),'local');if(!sim)S.cur=0;S.pl[0].id='ich';S.pl[1].id='du';NET.id='ich';GM.mode='online';document.hasFocus=()=>false;nudge()},sim);
    const a=await lies(2600);T((sim?'Gleichzeitig':'Reihum')+': Hinweis blinkt, wenn man dran ist',a.some(t=>/dran|Runde/.test(t)),a);
    await p.evaluate(sim=>{if(sim)S.h[0].ph='done';else S.cur=1},sim);await p.waitForTimeout(1300);const c=await lies(2600);T((sim?'Gleichzeitig':'Reihum')+': Hinweis hört auf, sobald der Zug vorbei ist',c.length===1&&/Atollo/.test(c[0]),c)}
  console.log(ok+' ok, '+no+' fehlen');await b.close();s.close();process.exit(no?1:0)})().catch(e=>{console.log(e.message.slice(0,1200));process.exit(1)});
