// Wo geht die Rechenzeit je Bild hin? Handygröße, Stufe als Argument
const u=require('./util');
(async()=>{const[,,q='low',wl='0,3',pr='']=process.argv;const s=await u.serve(8140),b=await u.launch(),p=await u.page(b,{w:896,h:414,dpr:2,touch:true,gap:100000,url:'http://localhost:8140/?mq=&srv=',cfg:{quality:q,master:0},store:{welt:0}});await p.waitForSelector('#boot.rdy',{timeout:90000});
  for(const w of wl.split(',').map(Number)){const r=await p.evaluate(async([w,pr])=>{await demo(w);await new Promise(r=>setTimeout(r,300));if(pr){Q={...Q,pr:+pr,px:9e9};resizeAll()}
    const gl=R.getContext(),px=new Uint8Array(4),sync=()=>{R.setRenderTarget(null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)};
    const mess=f=>{f();sync();let t=1e9;for(let i=0;i<3;i++){const a=performance.now();f();sync();t=Math.min(t,performance.now()-a)}return Math.round(t)},szene=()=>{R.setRenderTarget(rt.main);R.clear();R.render(scene,cam)},alle=()=>{scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)})};
    const o={px:rt.main.width+'x'+rt.main.height,ganz:mess(renderFrame),szene:mess(szene)};
    o.schattenkarte=mess(()=>{R.shadowMap.needsUpdate=true;szene()})-o.szene;
    const T0=R.shadowMap.type;R.shadowMap.type=T.BasicShadowMap;alle();o.schattenEinfach=mess(szene);sun.castShadow=false;alle();o.ohneSchatten=mess(szene);sun.castShadow=true;R.shadowMap.type=T0;alle();
    for(const[n,g]of[['Tisch',tableG],['Karten',tilesG],['Leben',lifeG],['Figuren',figG],['Himmel',skyMesh]]){g.visible=false;o['ohne'+n]=mess(szene);g.visible=true}
    const M=new Set;tilesG.traverse(q=>q.material&&M.add(q.material));for(const m of M){const alt=[];scene.traverse(q=>{if(q.material===m){alt.push([q,q.visible]);q.visible=false}});o['ohne '+(m===matWater?'Wasser':m===matProp?'Dinge':m.name||m.type)]=mess(szene);alt.forEach(([q,v])=>q.visible=v)}
    return o},[w,pr]);console.log(q,w,JSON.stringify(r))}
  await b.close();s.close()})().catch(e=>{console.log(e.message.slice(0,900));process.exit(1)});
