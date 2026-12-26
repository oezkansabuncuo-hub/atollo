// Sucht die Ursache der schwarzen Punkte: gleiche Ansicht, jeweils ein Effekt aus
const fs=require('fs');let s=fs.readFileSync(__dirname+'/dev.js','utf8');
s=s.replace("for(const v of views.split(','))","for(const[tag,js]of[['all',''],['noao','Q={...Q,ao:0}'],['nodof','CFG.film=false'],['nobloom','POST.bloom=0']]){await p.evaluate(j=>{Q={...TIERS.high};CFG.film=true;setWorld.x=0;(0,eval)(j)},js);await p.evaluate(o=>look(o),{d:230,p:1.22,yaw:.9,y:7});await p.screenshot({path:out+'_'+tag+'.png'})}\n  for(const v of [])");
fs.writeFileSync('/tmp/specks_run.js',s.replace(/__dirname/g,JSON.stringify(__dirname)).replace("require('playwright-core')","require('/home/claude/g/node_modules/playwright-core')"));
