// Bildschirmfotos der Oberfläche: Start, Aufstellung, Spielphasen, Wertung
const u=require('./util');const[,,w='1280',h='760',tag='d',q='mid',world='0',touch='']=process.argv;(async()=>{const s=await u.serve(8123),b=await u.launch();const p=await u.page(b,{w:+w,h:+h,touch:!!touch,dpr:touch?1.5:1,seed:7,cfg:{quality:q,follow:true,explain:'lang',master:0},store:{name:'Özkan',welt:+world,lokal:{map:+world,len:72,pl:[{name:'Özkan',c:0,bot:false},{name:'Max',c:2,bot:false},{name:'Smilla',c:3,bot:true},{name:'Volker',c:1,bot:true}]}}});
  await u.start(p);const shot=async n=>{await p.screenshot({path:`shots/${tag}_${n}.png`});console.log(n)};
  await p.waitForTimeout(2600);await shot('title');
  await p.click('#menu button.hero');await p.waitForTimeout(900);await shot('setup');
  await p.click('.sheet footer .go');await p.waitForFunction(()=>GM.mode==='local'&&GM.ph==='draw'||GM.mode==='local'&&S&&S.pl[S.cur].bot,null,{timeout:60000});await p.waitForFunction(()=>GM.ph==='draw',null,{timeout:90000});await p.waitForTimeout(1200);await shot('draw');
  await p.keyboard.press('Space');await p.waitForFunction(()=>GM.ph==='place',null,{timeout:60000});await p.waitForTimeout(900);await shot('place');
  await p.keyboard.press('Tab');await p.waitForTimeout(1500);await shot('hold');
  await p.keyboard.press('Enter');await p.waitForFunction(()=>GM.ph==='flag',null,{timeout:60000});await p.waitForTimeout(900);await shot('flag');
  console.log('Fehler:',p.bad.length);await b.close();s.close()})().catch(e=>{console.log(e.message.slice(0,1500));process.exit(1)});
