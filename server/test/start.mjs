// Startet den Server hier auf dem Rechner, mit frischem Speicher
import{spawn}from'child_process';import{mkdtempSync}from'fs';import http from'http';
export async function start(port=8799,ordner=mkdtempSync('/tmp/atollo-server-')){const env={...process.env,WRANGLER_SEND_METRICS:'false',CI:'1',NO_COLOR:'1'};for(const k of Object.keys(env))if(/proxy/i.test(k))delete env[k];
  const p=spawn('node_modules/.bin/wrangler',['dev','--port',String(port),'--ip','127.0.0.1','--var','TEST:1','--persist-to',ordner,'--log-level','warn'],{cwd:'/home/claude/server',env,detached:true});let log='';p.stdout.on('data',d=>log+=d);p.stderr.on('data',d=>log+=d);
  for(let i=0;i<200;i++){const da=await new Promise(r=>{const q=http.get(`http://127.0.0.1:${port}/`,a=>{a.resume();r(true)});q.on('error',()=>r(false));q.setTimeout(1500,()=>{q.destroy();r(false)})});if(da)return{url:`http://127.0.0.1:${port}`,ordner,log:()=>log,stop:()=>new Promise(r=>{p.on('exit',r);try{process.kill(-p.pid,'SIGTERM')}catch{r()}setTimeout(()=>{try{process.kill(-p.pid,'SIGKILL')}catch{}r()},4000)})};await new Promise(r=>setTimeout(r,200))}
  throw new Error('Server startet nicht: '+log.slice(-1500))}
