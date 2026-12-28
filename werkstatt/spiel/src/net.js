/* =====================================================================
   ONLINE — Räume mit Einladungscode, ohne Konto.
   Die Nachrichten laufen verschlüsselt über den eigenen Spielserver und
   zugleich über zwei öffentliche MQTT-Vermittler. Fällt einer aus, tragen
   die anderen weiter. Ein Gerät leitet den Raum. Verschwindet es, übernimmt
   das nächste. Ist niemand mehr da, liegt der Stand auf dem eigenen Server
   bereit, und wer als Nächstes kommt, macht genau dort weiter.
   ===================================================================== */
const SERVER='wss://atollo.atollo-spiel.workers.dev';
const BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
// Nur beim Testen auf dem eigenen Rechner lassen sich andere Server angeben
const LOCAL=/^(localhost|127\.0\.0\.1)$/.test(location.hostname),ARG=k=>LOCAL?new URLSearchParams(location.search).get(k):null,MYSRV=ARG('srv')??(ARG('mq')!=null?'':SERVER);
/* ---- Leitung zum eigenen Server. Er sagt auch, wer kommt und geht ---- */
class Srv{
  constructor(url,id,hook){this.url=url;this.id=id;this.hook=hook;this.ok=this.dead=this.was=false;this.wait=500;this.rx=0;this.open()}
  open(){if(this.dead)return;let w;try{w=this.ws=new WebSocket(this.url)}catch{return this.retry()}w.binaryType='arraybuffer';
    const lim=setTimeout(()=>{if(!this.ok)try{w.close()}catch{}},9000);
    w.onopen=()=>this.word({t:'hallo',id:this.id});
    w.onmessage=e=>{if(this.ws!==w)return;this.rx=performance.now();if(typeof e.data!=='string'){const u=new Uint8Array(e.data);return this.hook(u[0]===1?'stand':'msg',this,u.slice(1))}
      if(e.data==='q')return;let j;try{j=JSON.parse(e.data)}catch{return}
      if(j.t==='da'){if(!this.ok){this.ok=this.was=true;this.wait=500;this.hook('up',this)}this.hook('da',this,j.ids)}else this.hook('word',this,j)};
    // 4001: Dasselbe Gerät hat sich woanders neu verbunden. Dann nicht sofort zurückdrängeln
    w.onclose=e=>{clearTimeout(lim);if(this.ws!==w)return;const was=this.ok;this.ok=false;if(was)this.hook('down',this);if(e.code===4001)this.wait=20000;this.retry()};w.onerror=()=>{}}
  retry(){if(this.dead)return;clearTimeout(this.rt);this.rt=setTimeout(()=>this.open(),this.wait+Math.random()*400);this.wait=Math.min(this.was?12000:60000,this.wait*(this.was?1.7:2.4))}
  again(){if(this.dead)return;const w=this.ws,was=this.ok;if(w){w.onopen=w.onmessage=w.onclose=w.onerror=null;try{w.close()}catch{}}clearTimeout(this.rt);this.ws=null;this.ok=false;this.wait=500;if(was)this.hook('down',this);this.open()}
  poke(){try{this.ws.send('p')}catch{}}
  word(o){try{if(this.ws&&this.ws.readyState===1){this.ws.send(JSON.stringify(o));return true}}catch{}return false}
  send(u8,art=0){if(!this.ok||this.ws.readyState!==1)return false;const b=new Uint8Array(1+u8.length);b[0]=art;b.set(u8,1);try{this.ws.send(b);return true}catch{return false}}
  kill(){this.dead=true;clearTimeout(this.rt);try{this.ws.close(1000)}catch{}}}
/* ---- Kleiner MQTT-3.1.1-Client (nur, was hier gebraucht wird) ---- */
class Mqtt{
  constructor(url,topic,hook){this.url=url;this.topic=topic;this.hook=hook;this.ok=false;this.dead=false;this.wait=700;this.buf=new Uint8Array(0);this.rx=0;this.open()}
  open(){if(this.dead)return;let w;try{w=this.ws=new WebSocket(this.url,'mqtt')}catch{return this.retry()}w.binaryType='arraybuffer';
    const lim=setTimeout(()=>{if(!this.ok)try{w.close()}catch{}},9000);
    w.onopen=()=>{const id='atl'+Math.random().toString(36).slice(2,14);w.send(this.pack(0x10,[...this.str('MQTT'),4,2,0,30,...this.str(id)]))};
    w.onmessage=e=>{if(this.ws===w)this.feed(new Uint8Array(e.data))};
    w.onclose=()=>{clearTimeout(lim);if(this.ws!==w)return;clearInterval(this.ping);const was=this.ok;this.ok=false;this.buf=new Uint8Array(0);if(was)this.hook('down',this);this.retry()};w.onerror=()=>{}}
  retry(){if(this.dead)return;clearTimeout(this.rt);this.rt=setTimeout(()=>this.open(),this.wait+Math.random()*400);this.wait=Math.min(this.was?12000:60000,this.wait*(this.was?1.7:2.4))}
  // Leitung wegwerfen und neu aufbauen: tot, Netz gewechselt oder Gerät gerade aufgewacht
  again(){if(this.dead)return;const w=this.ws,was=this.ok;if(w){w.onopen=w.onmessage=w.onclose=w.onerror=null;try{w.close()}catch{}}clearInterval(this.ping);clearTimeout(this.rt);this.ws=null;this.ok=false;this.buf=new Uint8Array(0);this.wait=700;if(was)this.hook('down',this);this.open()}
  str(s){const b=new TextEncoder().encode(s);return[b.length>>8,b.length&255,...b]}
  pack(h,body){const n=body.length,l=[];let x=n;do{let b=x%128;x=Math.floor(x/128);if(x)b|=128;l.push(b)}while(x);const o=new Uint8Array(1+l.length+n);o[0]=h;o.set(l,1);o.set(body,1+l.length);return o}
  feed(d){this.rx=performance.now();const b=new Uint8Array(this.buf.length+d.length);b.set(this.buf);b.set(d,this.buf.length);let i=0;
    for(;;){let j=i+1,m=1,n=0,c;if(j>=b.length)break;let ok=true;do{if(j>=b.length){ok=false;break}c=b[j++];n+=(c&127)*m;m*=128}while(c&128);if(!ok||j+n>b.length)break;this.got(b[i],b.subarray(j,j+n));i=j+n}
    this.buf=b.slice(i)}
  got(h,p){const t=h>>4;if(t===2){if(p[1]!==0){try{this.ws.close()}catch{}return}this.ws.send(this.pack(0x82,[0,1,...this.str(this.topic),0]))}
    else if(t===9){this.ok=this.was=true;this.wait=700;clearInterval(this.ping);this.ping=setInterval(()=>{try{this.ws.send(new Uint8Array([0xC0,0]))}catch{}},22000);this.hook('up',this)}
    else if(t===3){const l=(p[0]<<8)|p[1],q=(h>>1)&3;this.hook('msg',this,p.slice(2+l+(q?2:0)))}}
  send(u8){if(!this.ok||this.ws.readyState!==1)return false;const t=this.str(this.topic),b=new Uint8Array(t.length+u8.length);b.set(t);b.set(u8,t.length);try{this.ws.send(this.pack(0x30,b));return true}catch{return false}}
  kill(){this.dead=true;clearTimeout(this.rt);clearInterval(this.ping);try{this.ws.send(new Uint8Array([0xE0,0]));this.ws.close()}catch{}}}

const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ',NVER=11;          // ohne I und O, damit man den Code vorlesen kann
const newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>ABC[b%24]).join('');
const cleanCode=s=>String(s||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,6);
const newId=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>b.toString(36)).join('').slice(0,10),HEX=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
const digest=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),ortOf=async code=>HEX((await digest('atollo7-ort|'+code)).slice(0,11));
const NET={on:false,up:0,id:null,code:'',ort:'',host:false,room:null,peers:{},ids:[],hook:()=>{},_n:0,_seen:new Set(),_seq:0,_log:[],_own:new Set(),
  // Online geht nur auf einer eigenen Seite, nicht in einer eingebetteten Vorschau
  able(){return typeof WebSocket!=='undefined'&&!!(self.crypto&&crypto.subtle)&&self===top&&!self.claude},
  // spare = Stand, der auf diesem Gerät liegt, falls der Server keinen hat
  async open(code,asHost,spare){
    this.close(true);Object.assign(this,{code,on:true,host:asHost,peers:{},ids:[],_seen:new Set(),_seq:0,_log:[],room:null,lastHost:performance.now(),stand:null,spare:spare||null,srv:null,_wk:'',_mute:false,_rd:0,ghost:false});clearTimeout(this._rs);
    this._ses=Math.random().toString(36).slice(2,8);this.id=await this.claim(code);if(this.code!==code)return;
    const ort=await ortOf(code),ky=await digest('atollo7-schluessel|'+code);this.key=await crypto.subtle.importKey('raw',ky,'AES-GCM',false,['encrypt','decrypt']);if(this.code!==code)return;this.ort=ort;
    const mq=ARG('mq'),ev=(e,l,d)=>{if(!this.on||!this.links.includes(l))return;if(e==='msg')return void this.recv(d);if(e==='da')return this.onDa(d);if(e==='stand')return void this.onStand(d);if(e==='word')return this.hook('word',d);
      const n=this.links.filter(x=>x.ok).length;this.up=n;if(e==='up'){if(l===this.srv)this._wk='';if(n===1||!this.room||this.host)this.greet();if(l===this.srv&&this.host)this.store()}this.plan();this.hook('link',n)};
    this.links=(mq!=null?mq.split(',').filter(Boolean):BROKERS).map(u=>new Mqtt(u,'atl7/'+ort,ev));if(MYSRV)this.links.unshift(this.srv=new Srv(MYSRV+'/raum/'+ort,this.id,ev));
    clearInterval(this.beat);this.beat=setInterval(()=>this.pulse(),2500)},
  // Wer bin ich? Bleibt je Tab und Raum gleich und findet auch nach Tagen zum alten Platz zurück
  pid(code){const k='atollo-pid-'+code,old=store.get('raum-'+code);let p=null;try{p=sessionStorage.getItem(k)}catch{}if(!p&&old&&Date.now()-old.t<30*864e5)p=old.id;if(!p)p=newId();try{sessionStorage.setItem(k,p)}catch{}store.set('raum-'+code,{id:p,t:Date.now()});return p},
  // Zwei Tabs im selben Browser sind zwei Personen: eine Kennung gehört immer nur einem offenen Tab
  async claim(code){let p=this.pid(code);if(this._own.has(p)||!navigator.locks)return p;const take=id=>new Promise(r=>navigator.locks.request('atollo-'+id,{ifAvailable:true},l=>{r(!!l);return l?new Promise(()=>{}):undefined}).catch(()=>r(true)));
    if(!await take(p)){p=newId();await take(p);try{sessionStorage.setItem('atollo-pid-'+code,p)}catch{}}this._own.add(p);return p},
  close(quiet){if(!this.on)return;if(this._kt)this.keepNow();if(!quiet||this.up)this.send({k:'bye'});this.on=false;clearInterval(this.beat);clearTimeout(this._rs);const L=this.links||[];setTimeout(()=>L.forEach(l=>l.kill()),250);this.links=[];this.up=0;this.room=null},
  async send(o,to){if(!this.on||!this.key)return;const m={...o,f:this.id,i:this._ses+(++this._n),v:NVER};if(to)m.to=to;const key=this.key,L=this.links;
    // Verschlüsseln dauert, die Reihenfolge muss trotzdem stimmen
    this._tail=(this._tail||Promise.resolve()).then(async()=>{const u=await this.lock(m,key);L.forEach(l=>l.send(u))}).catch(()=>{});return this._tail},
  async lock(m,key){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(m)))),u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);return u},
  async unlock(u,key){return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},key,u.slice(12))))},
  recv(u){const key=this.key;this._in=(this._in||Promise.resolve()).then(async()=>{let m;try{m=await this.unlock(u,key)}catch{return}
      if(!m||m.f===this.id||!this.on||key!==this.key)return;const id=m.f+'|'+m.i;if(this._seen.has(id))return;this._seen.add(id);if(this._seen.size>6000)this._seen=new Set([...this._seen].slice(-2500));
      if(m.to&&m.to!==this.id)return void this.alive(m.f);if(m.v!==NVER){this.hook('version',m);return}this.alive(m.f);try{this.take(m)}catch(e){console.warn(e)}
      // Im Hintergrund bremst der Browser die eigene Uhr. Dann geben die Nachrichten der anderen den Takt vor
      if(this.on&&performance.now()-(this._pt||0)>2700)this.pulse()}).catch(()=>{})},
  alive(f){const p=this.peers[f]||(this.peers[f]={});const was=p.on;p.t=performance.now();p.on=true;if(!was)this.hook('peers')},
  greet(){if(this.host){this.send({k:'host?',ep:this.room?this.room.ep:0});this.push()}else this.send({k:'hi',me:this.me()})},
  // Gerät wach oder Netz wieder da: sofort neu verbinden statt auf den nächsten Versuch zu warten
  wake(){if(!this.on||!this.links)return;const t=performance.now();for(const l of this.links){if(l.ok)l.rx=Math.min(l.rx,t-7000);else l.again()}this.pulse()},
  me(){return{name:store.get('name','')||'',c:store.get('farbe',null)}},
  pulse(){if(!this.on)return;const t=performance.now();let ch=false;
    // War das Gerät im Schlaf oder im Hintergrund? Dann erst wieder zuhören, bevor jemand als weg gilt
    if(t-(this._pt||t)>6500){this.lastHost=t;for(const f in this.peers)this.peers[f].t=t;for(const l of this.links)l.rx=Math.max(l.rx,t-7000)}this._pt=t;
    // Vermittler schicken auch die eigenen Nachrichten zurück, der eigene Server antwortet auf ein Klopfen. Kommt lange gar nichts, ist die Leitung tot
    for(const l of this.links)if(l.ok&&t-l.rx>9000)l.again();else if(l.poke)l.poke();for(const f in this.peers){const p=this.peers[f];if(p.on&&t-p.t>11000){p.on=false;ch=true}}if(ch)this.hook('peers');
    if(this.host){this.send({k:'hb',ep:this.room?.ep||1,q:this._seq,ph:this.room?.ph});return}
    if(!this.room){this.send({k:'hi',me:this.me()});return}this.send({k:'on',q:this._seq});
    // Raumleitung weg? Das nächste anwesende Gerät übernimmt
    const q=t-this.lastHost;if(q>12000&&this.up){const L=this.room.seats.map(s=>s.id).filter((x,i,a)=>x&&a.indexOf(x)===i&&x!==this.room.host),i=L.filter(x=>x===this.id||this.peers[x]?.on).indexOf(this.id);if(i>=0&&q>12000+i*3500)this.takeOver()}},
  takeOver(){this.host=true;this.room.host=this.id;this.room.ep=(this.room.ep||1)+1;this.hook('host');this.push();this.snap()},
  /* ---- Was nur der eigene Server kann ---- */
  // Er meldet sofort, wer kommt und geht. Wer fehlt, hat noch kurz Zeit, sich über einen anderen Weg zu melden
  onDa(ids){const t=performance.now(),old=this.ids;this.ids=ids;let gone=false;for(const f of ids)if(f!==this.id)this.alive(f);
    for(const f of old)if(f!==this.id&&!ids.includes(f)){gone=true;const p=this.peers[f];if(p)p.t=Math.min(p.t,t-7900);if(this.room&&f===this.room.host&&!this.host)this.lastHost=Math.min(this.lastHost,t-8900)}
    if(gone)setTimeout(()=>this.pulse(),3200);this.plan()},
  // Der letzte Stand im Raum, verschlüsselt aufgehoben
  async onStand(u){const key=this.key;let m;try{m=await this.unlock(u.slice(8),key)}catch{return}if(!this.on||key!==this.key||!m||!m.r||m.S&&!passt(m.S))return;
    if(this.host){const r=this.room;if(r&&(m.r.ep>r.ep||m.r.ep===r.ep&&m.q>this._seq)){this.room=null;this.host=false;this.stand=m;this.restore()}return}this.stand=m;this.plan()},
  // Niemand da, der den Raum leitet? Dann mache ich mit dem aufgehobenen Stand weiter
  plan(){if(this.host||this.room||!this.on||!(this.stand||this.spare))return;const i=this.ids.indexOf(this.id),d=performance.now()+(this.srv&&this.srv.ok&&this.ids.length<2?1500:5200+Math.max(0,i)*1500);if(this._rd&&this._rd<=d)return;this._rd=d;clearTimeout(this._rs);this._rs=setTimeout(()=>this.restore(),d-performance.now())},
  restore(){this._rd=0;const a=this.stand,b=this.spare,m=!a||b&&(b.r.ep>a.r.ep||b.r.ep===a.r.ep&&b.q>a.q)?b:a;if(!this.on||this.host||this.room||!m)return;
    const r=m.r,L=r.seats,me=this.me();if(!L.some(s=>s.id===this.id)){if(r.ph==='lobby'&&L.length<LEUTE)L.push({id:this.id,name:me.name||'Gast',c:[me.c,...Array(COL.length).keys()].find(c=>c!=null&&!L.some(s=>s.c===c))});else{this._seq=m.q;this.room=r;this.ghost=true;this.hook('room');this.hook('snap',m);return}}
    r.ep=(r.ep||1)+1;r.host=this.id;this.room=r;this.host=true;this._seq=m.q;this._log=[];this.hook('room');if(m.S)this.hook('snap',{...m,back:1});this.push();this.snap()},
  // Leitung: den Stand nach jeder Änderung aufheben und dem Server sagen, wer am Zug ist
  store(){if(!this.host||!this.srv||this._mute)return;clearTimeout(this._kt);this._kt=setTimeout(()=>this.keepNow(),180)},
  async keepNow(){clearTimeout(this._kt);this._kt=0;const r=this.room,l=this.srv;if(!this.host||!r||!l||!l.ok||this._mute)return;const S=r.ph==='game'&&this.state?this.state():null,q=this._seq,ep=r.ep||1,key=this.key;let w=null;
    if(S){const end=S.ph==='end',L=end?[]:S.sim?S.pl.filter((_,i)=>S.h[i].ph!=='done'):[S.pl[S.cur]];w={t:'dran',n:S.sim?S.rd:S.tn,ids:L.filter(p=>!p.bot).map(p=>p.id),ende:end}}else w={t:'dran',n:0,ids:[],ende:false};
    const u=await this.lock({r,q,S,v:NVER},key),b=new Uint8Array(8+u.length),v=new DataView(b.buffer);v.setUint32(0,ep);v.setUint32(4,q);b.set(u,8);if(this._mute||key!==this.key)return;l.send(b,1);const k=JSON.stringify(w);if(k!==this._wk){this._wk=k;l.word(w)}},
  // Raum schließen: alles auf dem Server löschen
  wipe(){this._mute=true;clearTimeout(this._kt);this._kt=0;if(this.srv)this.srv.word({t:'weg'})},
  isOn(id){return id===this.id||!!this.peers[id]?.on},
  // Raumleitung: Stand des Warteraums an alle
  push(){if(this.host&&this.room){this.send({k:'room',r:this.room,q:this._seq});this.store();this.hook('room')}},
  // Voller Stand, dazu die restliche Zeit auf der Uhr
  left:()=>null,
  snap(to){if(this.host)this.send({k:'snap',r:this.room,q:this._seq,S:this.state?this.state():null,tl:this.left()},to)},
  // Eine Aktion verteilen (Raumleitung) oder erbitten (Gast)
  act(p,a,n){if(this.host)return;this.send({k:'act',p,a,n},this.room.host)},
  spread(p,a,n,st){const m={k:'do',q:++this._seq,p,a,n,st};this._log.push(m);if(this._log.length>60)this._log.shift();this.send(m);this.store()},
  say(x){this.send({k:'say',x})},
  take(m){const r=this.room;
    if(m.k==='bye'){if(this.peers[m.f])this.peers[m.f].on=false;this.hook('bye',m.f);if(r&&m.f===r.host&&!this.host)this.lastHost=performance.now()-9500;return}
    if(m.k==='say'||m.k==='see'||m.k==='ping')return this.hook(m.k,m);
    // Hier schaut nur jemand zu, niemand leitet den Raum: Wer einen Platz hat, darf sofort weitermachen
    if(m.k==='hi'&&this.ghost&&!this.host&&!this.isOn(r.host))return void this.send({k:'leer'},m.f);if(m.k==='leer'){if(!r&&!this.host&&(this.stand||this.spare)){clearTimeout(this._rs);this.restore()}return}
    if(this.host){
      if(m.k==='hi')return this.hook('hi',m);if(m.k==='me')return this.hook('me',m);if(m.k==='act')return this.hook('act',m);if(m.k==='sit')return this.hook('sit',m);
      if(m.k==='sync'){if(m.q!=null&&this._log.length&&this._log[0].q<=m.q+1&&r.ph==='game'&&!m.full)return void this._log.filter(x=>x.q>m.q).forEach(x=>this.send(x,m.f));return this.snap(m.f)}
      if(m.k==='on'){if(m.q<this._seq&&r&&r.ph==='game'){const p=this.peers[m.f];if(performance.now()-(p.fix||0)>4000){p.fix=performance.now();if(this._log.length&&this._log[0].q<=m.q+1)this._log.filter(x=>x.q>m.q).forEach(x=>this.send(x,m.f));else this.snap(m.f)}}return}
      // Zwei Leitungen? Wer weiter im Spiel ist, behält sie, sonst gilt die neuere
      if((m.k==='hb'||m.k==='room'||m.k==='snap')&&r){const e=m.ep||m.r?.ep||1,q=m.q||0;if(r.ph==='game'&&q<this._seq&&e>=r.ep){if(performance.now()-(this._as||0)>1500){this._as=performance.now();r.ep=e+1;this.push();this.snap()}}else if(e>r.ep||e===r.ep&&(q>this._seq||m.f<this.id)){this.host=false;r.host=m.f;r.ep=e;this.lastHost=performance.now();this._seq=-1;this.hook('host');this.send({k:'sync',full:1},m.f)}}
      return}
    if(m.k==='hb'){if(r&&(m.ep||1)<(r.ep||1))return;if(r&&m.f!==r.host&&(m.ep||1)===(r.ep||1))return;this.lastHost=performance.now();if(!r)return void this.send({k:'hi',me:this.me()},m.f);if(m.f!==r.host){r.host=m.f;r.ep=m.ep;this.send({k:'sync',full:1},m.f);this.hook('host');return}if(m.q>this._seq||m.ph!==r.ph)this.need();return}
    if(m.k==='room'||m.k==='snap'){if(r&&(m.r.ep||1)<(r.ep||1))return;this.lastHost=performance.now();const ph=r&&r.ph;this.room=m.r;if(m.k==='snap'){this._seq=m.q;this.hook('room');this.hook('snap',m)}else{if(m.r.ph==='game'&&(ph!=='game'||m.q>this._seq))this.need(true);this.hook('room')}return}
    if(m.k==='do'){this.lastHost=performance.now();if(!r||r.ph!=='game')return this.need(true);if(m.q<=this._seq)return;if(m.q>this._seq+1)return this.need();this._seq=m.q;this.hook('do',m);return}
    if(m.k==='nope')return this.hook('nope',m);if(m.k==='no')this.hook('no',m);if(m.k==='kick')this.hook('kick',m)},
  need(full){const t=performance.now();if(t-(this._ask||0)<900)return;this._ask=t;this.send({k:'sync',q:this._seq,full:full?1:0},this.room?.host)}};
