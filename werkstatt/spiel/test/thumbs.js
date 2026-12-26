// Vorschaubilder der Welten mit der echten Grafik rendern
const u=require('./util'),fs=require('fs');(async()=>{const s=await u.serve(8123),b=await u.launch();const p=await u.page(b,{w:640,h:388,cfg:{quality:'high',follow:true}});await u.start(p);await p.waitForTimeout(1500);const o={};
  const V={jungle:[-105,-55,330,1.10,.42],sahara:[-105,-45,330,1.10,.42],ice:[-105,-50,330,1.10,.42],dragon:[-95,-65,300,1.12,.42],neon:[-105,-50,320,1.12,.42],tokyo:[-100,-45,320,1.08,.42]};
  for(let i=0;i<6;i++){const id=await p.evaluate(async i=>{paused=true;document.querySelectorAll('.scr,#shade,#boot,#hud').forEach(e=>e.style.display='none');demoN++;orbit=null;clearFigs();clearBoard();Z.map=i;setWorld(i);applyTheme(Wd);lifeWorld();syncTiles.all=true;syncTiles();syncFigs();lifeTiles();return Wd.id},i);
    const v=JSON.parse(process.argv[2]||'null')?.[id]||V[id];await p.evaluate(v=>{const b=boardBox();Object.assign(V,{x:(b[0]+b[1])/2+v[0],z:(b[2]+b[3])/2+v[1],d:v[2],p:v[3],yaw:v[4],y:0});U.uT.value=31;life(.016);place();shC.x=1e9;place();gather();R.shadowMap.needsUpdate=true;POST.fade=0;renderFrame()},v);
    await p.screenshot({path:'shots/th_'+id+'.png'})}
  await b.close();s.close();
  require('child_process').execSync(`python3 - <<'P'
import base64,json,io
from PIL import Image
o={}
for i in ['jungle','sahara','ice','dragon','neon','tokyo']:
    m=Image.open('shots/th_'+i+'.png').convert('RGB').resize((320,194),Image.LANCZOS);b=io.BytesIO();m.save(b,'JPEG',quality=80,optimize=True,progressive=True);o[i]='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
json.dump(o,open('build/thumbs.json','w'));print({k:len(v) for k,v in o.items()})
P`,{stdio:'inherit'})})().catch(e=>{console.log(e.message.slice(0,1500));process.exit(1)});
