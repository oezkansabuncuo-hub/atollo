// Vergleich einzelner Sparmaßnahmen bei Handygröße, volle Schärfe
const u=require('./util');
(async()=>{const[,,wl='0,3']=process.argv;const s=await u.serve(8140),b=await u.launch(),p=await u.page(b,{w:896,h:414,dpr:2,touch:true,gap:100000,url:'http://localhost:8140/?mq=&srv=',cfg:{quality:'mid',master:0},store:{welt:0}});await p.waitForSelector('#boot.rdy',{timeout:90000});
  for(const w of wl.split(',').map(Number)){const r=await p.evaluate(async w=>{Q={...Q,ms:0,pr:2,px:9e9};await demo(w,true);resizeAll();await new Promise(r=>setTimeout(r,300));
    const gl=R.getContext(),px=new Uint8Array(4),sync=()=>{R.setRenderTarget(null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)};
    const mess=f=>{f();sync();let t=1e9;for(let i=0;i<4;i++){const a=performance.now();f();sync();t=Math.min(t,performance.now()-a)}return Math.round(t)},szene=()=>{R.setRenderTarget(rt.main);R.clear();R.render(scene,cam)},alle=()=>{scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)})},an=n=>{for(const t of[U.tN.value,U.tNm.value]){t.anisotropy=n;t.needsUpdate=true}};
    const o={px:rt.main.width+'x'+rt.main.height,szene:mess(szene),ganz:mess(renderFrame)};an(2);o.aniso2=mess(szene);an(1);o.aniso1=mess(szene);R.shadowMap.type=T.BasicShadowMap;alle();o.dazuSchatten1=mess(szene);R.shadowMap.type=T.PCFShadowMap;alle();an(8);return o},w);console.log(w,JSON.stringify(r))}
  await b.close();s.close()})().catch(e=>{console.log(e.message.slice(0,900));process.exit(1)});
