// Gemeinsame Helfer für die Seitentests: lokaler Webserver, Browser, three.js von der Platte
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.join(__dirname,'../dist'),THREE=fs.readFileSync(path.join(__dirname,'../node_modules/three/build/three.min.js'));
exports.serve=port=>new Promise(r=>{const s=http.createServer((q,a)=>{const f=path.join(ROOT,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){a.writeHead(404);return a.end()}a.writeHead(200,{'content-type':'text/html; charset=utf-8'});a.end(fs.readFileSync(f))}).listen(port,()=>r(s))});
exports.launch=()=>chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
exports.page=async(b,o={})=>{const c=await b.newContext({viewport:{width:o.w||1280,height:o.h||760},deviceScaleFactor:o.dpr||1,hasTouch:!!o.touch,isMobile:!!o.touch,locale:'de-DE'});const p=await c.newPage();p.bad=[];
  p.on('pageerror',e=>{p.bad.push(e.message);console.log('FEHLER',(o.tag||'')+' '+e.stack.slice(0,700))});p.on('console',m=>{const t=m.text();if(/error|warn/i.test(m.type())&&!/GPU stall|fallback to software|deprecated with r150|Automatic fallback|WebSocket connection|favicon|klang|404/.test(t)){p.bad.push(t);console.log('LOG',(o.tag||'')+' '+t.slice(0,600))}});
  await p.route(/cdn\.jsdelivr\.net|unpkg\.com/,r=>r.fulfill({contentType:'application/javascript',body:THREE}));
  // Aufnahmen nur laden, wenn eine Prüfung sie braucht. Sonst kosten sie nur Rechenzeit
  if(!o.klang)await p.route('**/klang/**',r=>r.fulfill({status:404,body:''}));
  await p.addInitScript(g=>{if(g)window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),g)},o.gap??220);
  await p.addInitScript(o=>{if(o.cfg)localStorage.setItem('atollo7-cfg',JSON.stringify(o.cfg));for(const k in o.store||{})localStorage.setItem('atollo7-'+k,JSON.stringify(o.store[k]));if(o.seed){let s=o.seed;Math.random=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff}}},{cfg:o.cfg||{quality:'low'},store:o.store,seed:o.seed});
  await p.goto(o.url||'http://localhost:8123/'+(o.hash||''));return p};
// sparsam: nur jedes vierte Bild wirklich zeichnen. Hier rechnet ein Prozessor die Grafik für alle Fenster, bei dreien verhungert sonst eines
exports.start=async(p,sparsam)=>{await p.waitForSelector('#boot.rdy',{timeout:90000});await p.evaluate(s=>{if(s){const r=renderFrame;let n=0;renderFrame=()=>{if(n++%4===0)r()};const d=drawPreview;drawPreview=()=>{if(n%4===1)d()}}document.querySelector('#boot button').click()},!!sparsam)};
