// Bildschirmfotos in echter Handygröße (iPhone 11: 896 × 414 Punkte, doppelte Dichte): Startbild, Spiel hoch und quer, nah heran
//   node test/handy.js <welten> <titel,hoch,quer,nah> <kürzel> <stufe,fahrtstufe>   -> shots/
const u=require('./util');const[,,wl='0,1,2,3,4,5',was='titel,hoch,quer,nah',tag='h',st='0,0']=process.argv;(async()=>{const s=await u.serve(8143),b=await u.launch(),[r,f]=st.split(',').map(Number);let bad=0;
  for(const[n,W,H]of[['titel',896,414],['hoch',414,896],['quer',896,414],['nah',414,896]]){if(!was.split(',').includes(n))continue;
    const p=await u.page(b,{w:W,h:H,dpr:2,touch:true,gap:120,seed:7,url:'http://localhost:8143/?mq=&srv=',cfg:{quality:'auto',master:0,explain:'kurz'},store:{welt:0,bild2:{r,f}}});await u.start(p);
    for(const w of wl.split(',').map(Number)){
      if(n==='titel')await p.evaluate(async w=>{await demo(w,true)},w);
      else await p.evaluate(async([w,nah])=>{const S1=newGame([{name:'Özkan',c:0},{name:'Max',c:2}],72,w);let g=0;
        while(Object.keys(S1.tiles).length<14&&g++<200){const p=S1.cur;if(S1.ph==='draw')act(S1,p,{t:'draw'});else if(S1.ph==='place'){const m=botMove(S1,p);act(S1,p,m?{t:'place',k:m.k,r:m.r}:{t:'swap'});S1._m=m}else{const o=flagOpts(S1,p),q=S1._m&&S1._m.s!=null&&o.includes(S1._m.s)?S1._m.s:o.length&&g%2?o[0]:null;act(S1,p,{t:'flag',s:q})}}delete S1._m;await openGame(S1,'local')},[w]);
      if(n!=='titel'){await p.waitForFunction(()=>GM.ph==='draw'&&!GM.run,null,{timeout:60000}).catch(()=>{});await p.evaluate(()=>drawCard());await p.waitForFunction(()=>GM.ph==='place',null,{timeout:60000}).catch(()=>{});await p.waitForTimeout(1500);
        if(n==='nah')await p.evaluate(()=>{goal.d=430});
        // Kamera zur Ruhe kommen lassen: Hier zeichnet nur der Prozessor, das dauert sonst sehr lange
        await p.evaluate(()=>{for(const q of['x','z','d','yaw','p'])V[q]=goal[q];poolDirty=shadowDirty=true;kick()});await p.waitForFunction(()=>!fahrt&&rt===rts[0]&&!anims.length,null,{timeout:60000}).catch(()=>console.log('kommt nicht zur Ruhe'))}
      await p.waitForTimeout(3000);await p.screenshot({path:`shots/${tag}_${w}_${n}.png`});console.log(w,n,await p.evaluate(()=>[tier,RES,rt.main.width,rt.main.height].join(' ')))}
    bad+=p.bad.length;await p.context().close()}
  console.log('Fehler',bad);await b.close();s.close()})().catch(e=>{console.log(e.message.slice(0,900));process.exit(1)});
