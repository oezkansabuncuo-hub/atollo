// Schaukasten: rendert eine Welt aus mehreren Blickwinkeln. node test/dev.js <welt> <ausgabe> [ansichten] [breite] [höhe] [stufe]
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path');
const [,,world='0',out='dev',views='wide,mid,close',w='1000',h='640',tier='high',extra='']=process.argv;
const files=['engine','core','shape','gfx','kit','tile','board',...fs.readdirSync(__dirname+'/../src').filter(f=>/^w_/.test(f)).sort((a,b)=>ORDER(a)-ORDER(b)).map(f=>f.replace('.js','')),...['figures','life'].filter(f=>fs.existsSync(__dirname+'/../src/'+f+'.js'))];
function ORDER(f){return['w_jungle.js','w_sahara.js','w_ice.js','w_dragon.js','w_neon.js','w_tokyo.js'].indexOf(f)}
(async()=>{
  const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p=await b.newPage({viewport:{width:+w,height:+h}});let bad=0;
  p.on('pageerror',e=>{bad++;console.log('FEHLER',e.stack.slice(0,900))});p.on('console',m=>{const t=m.text();if(/error|warn/i.test(m.type())&&!/GPU stall|fallback to software|are deprecated with r150/.test(t)&&bad++<6)console.log('LOG',t.slice(0,1800))});
  await p.setContent('<style>body{margin:0;background:#000}canvas{display:block}</style><canvas id="c"></canvas>');
  await p.addScriptTag({path:path.join(__dirname,'../node_modules/three/build/three.min.js')});
  await p.evaluate(()=>{let s=12345;Math.random=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff}});
  let src=files.map(f=>fs.readFileSync(path.join(__dirname,'../src/'+f+'.js'),'utf8')).join('\n');
  src+=`
;let hold=()=>{};var frame=window.frame||(()=>{raf=0});
window.go=(world,tier,opt)=>{CFG.quality=tier;initGfx(document.getElementById('c'));tilesG=new T.Group();tableG=new T.Group();scene.add(tilesG,tableG);
  resize(innerWidth,innerHeight);cam.aspect=W/H;cam.updateProjectionMatrix();const t0=performance.now();setWorld(world);
  const S=newGame([{name:'A',c:0},{name:'B',c:2},{name:'C',c:3}],72,world);let g=0;while(Object.keys(S.tiles).length<(opt.n||26)&&g++<200){const q=S.cur;act(S,q,{t:'draw'});if(S.ph==='end')break;const m=botMove(S,q);act(S,q,{t:'place',k:m.k,r:m.r});const o=flagOpts(S,q);act(S,q,{t:'flag',s:m.s??(o.length&&S.pl[q].fl>4?o[0]:null)})}
  window.S=S;Z=S;syncTiles.all=true;const t1=performance.now();syncTiles();const t2=performance.now();if(window.devFigs)devFigs();if(window.initLife)initLife();
  return{welt:Math.round(t1-t0),karten:Math.round(t2-t1),n:Object.keys(built).length}};
window.look=(o)=>{Object.assign(V,{y:0,yaw:0,p:.75,d:900,x:0,z:0},o);U.uT.value=o.t||20;if(window.devLife)devLife(U.uT.value);place();gather();R.shadowMap.needsUpdate=true;R.info.reset();const t=performance.now();renderFrame();R.getContext().finish();const px=new Uint8Array(4);R.getContext().readPixels(0,0,1,1,6408,5121,px);return{ms:Math.round(performance.now()-t),tris:R.info.render.triangles,calls:R.info.render.calls}};
window.findK=f=>{for(const k in S.tiles)if(f(S.tiles[k],k))return xy(k);return[0,0]};window.D_=D;`;
  await p.addScriptTag({content:src});if(bad){process.exit(1)}
  console.log(JSON.stringify(await p.evaluate(([a,b,c])=>go(a,b,c),[+world,tier,extra?JSON.parse(extra):{}])));
  const VIEWS={wide:{d:1500,p:.80,yaw:.25},mid:{d:640,p:.86,yaw:.5},close:{d:300,p:1.02,yaw:.6,y:4},low:{d:230,p:1.22,yaw:.9,y:7},top:{d:1050,p:.42,yaw:0},hero:{d:560,p:1.16,yaw:.7,y:10}};
  for(const v of views.split(',')){const[name,sel]=v.split(':');const o={...VIEWS[name]};if(sel){const k=await p.evaluate(s=>{const c=eval('(t=>'+s+')');return findK(c)},sel);o.x=k[0]*100;o.z=k[1]*100}
    console.log(name,JSON.stringify(await p.evaluate(o=>look(o),o)));await p.screenshot({path:`${out}_${name}.png`})}
  await b.close()})().catch(e=>{console.log(e.message.slice(0,1500));process.exit(1)});
