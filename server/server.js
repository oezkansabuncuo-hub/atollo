/* =====================================================================
   ATOLLO — der eigene Spielserver
   Läuft im kostenlosen Tarif von Cloudflare. Er kennt die Spielregeln nicht
   und kann die Züge auch nicht lesen, denn die Geräte verschlüsseln sie mit
   dem Raumcode. Er macht nur vier Dinge:
     1. Nachrichten an alle anderen im Raum weiterreichen
     2. sagen, wer gerade da ist
     3. den letzten (verschlüsselten) Spielstand aufheben, damit eine Partie
        über Tage laufen kann
     4. aufs Handy Bescheid geben: „Du bist dran“
   ===================================================================== */
import{DurableObject}from'cloudflare:workers';

/* ---- Grenzen. Sie halten den Server auch bei Missbrauch klein ---- */
const SEITEN=['https://oezkansabuncuo-hub.github.io','null'], // nur von hier aus wird gespielt ('null' = als Datei geöffnet)
  PLAETZE=16,                      // Verbindungen je Raum
  GROESSE=600000,                  // größte Nachricht in Byte
  TEMPO={n:240,ms:4000},           // so viele Nachrichten je Verbindung in dieser Zeit
  TAGE=30,TAG=864e5,               // so lange bleibt eine unberührte Partie liegen
  POST=/^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/; // nur echte Benachrichtigungsdienste
const darf=(o,env)=>SEITEN.includes(o)||!!env.TEST&&/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o);

export default{async fetch(req,env){
  const u=new URL(req.url),o=req.headers.get('Origin')||'',kopf={'Access-Control-Allow-Origin':o,Vary:'Origin','Cache-Control':'no-store'},sag=(t,status=200)=>new Response(t,{status,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  const raum=/^\/raum\/([0-9a-f]{22})$/.exec(u.pathname);
  if(raum){if(req.headers.get('Upgrade')!=='websocket')return sag('Hier geht es nur mit dem Spiel weiter.',426);if(!darf(o,env))return sag('Diese Seite darf den Server nicht benutzen.',403);return env.RAUM.getByName(raum[1]).fetch(req)}
  if(u.pathname==='/partien'||u.pathname==='/glocke'){if(!darf(o,env))return sag('Diese Seite darf den Server nicht benutzen.',403);
    if(u.pathname==='/glocke')return Response.json({k:await env.TRESOR.getByName('schluessel').oeffentlich()},{headers:kopf});
    // Übersicht fürs Startmenü: q=raum.person,raum.person
    const L=(u.searchParams.get('q')||'').split(',').slice(0,8).map(x=>/^([0-9a-f]{22})\.([a-z0-9]{4,20})$/i.exec(x)).filter(Boolean);
    return Response.json(await Promise.all(L.map(async m=>({r:m[1],...await env.RAUM.getByName(m[1]).partie(m[2])}))),{headers:kopf})}
  return u.pathname==='/'?sag('Der Atollo-Spielserver läuft.'):sag('Das gibt es hier nicht.',404)}};

/* ---- Ein Raum. Schläft, solange niemand etwas schickt, und verbraucht dann nichts ---- */
export class Raum extends DurableObject{
  constructor(ctx,env){super(ctx,env);this.kv=ctx.storage.kv;this.takt=new WeakMap();ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p','q'))}
  fetch(req){if(this.ctx.getWebSockets().length>=PLAETZE)return new Response('Der Raum ist voll.',{status:503});
    const[c,s]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(s);s.serializeAttachment({id:null,t:Date.now(),r:new URL(req.url).pathname.slice(6)});return new Response(null,{status:101,webSocket:c})}

  /* Wer ist da? Reihenfolge: wer zuerst kam */
  leute(ohne){const L=[];for(const w of this.ctx.getWebSockets()){const a=w!==ohne&&w.readyState===1&&w.deserializeAttachment();if(a&&a.id)L.push(a)}return[...new Set(L.sort((a,b)=>a.t-b.t).map(a=>a.id))]}
  anwesend(ohne){this.alle(JSON.stringify({t:'da',ids:this.leute(ohne)}),ohne)}
  alle(m,ohne){for(const w of this.ctx.getWebSockets())if(w!==ohne&&w.readyState===1&&w.deserializeAttachment()?.id)try{w.send(m)}catch{}}

  async webSocketMessage(ws,m){try{
    const t=Date.now(),z=this.takt.get(ws)||{t,n:0};if(t-z.t>TEMPO.ms){z.t=t;z.n=0}z.n++;this.takt.set(ws,z);if(z.n>TEMPO.n){ws.close(1008,'zu viel');return}
    if(typeof m==='string'){if(m.length<8000){let j=null;try{j=JSON.parse(m)}catch{}if(j&&typeof j==='object')await this.wort(ws,j)}return}
    const b=new Uint8Array(m);if(b.length<24||b.length>GROESSE||!ws.deserializeAttachment()?.id)return;
    if(b[0]===0)this.alle(m,ws);else if(b[0]===1)this.merken(b)}catch(e){console.log('Nachricht',e.message)}}
  webSocketClose(ws){this.anwesend(ws)}
  webSocketError(ws){this.anwesend(ws)}

  async wort(ws,j){const a=ws.deserializeAttachment();
    if(j.t==='hallo'){if(!/^[a-z0-9]{4,20}$/i.test(j.id))return;
      // Dasselbe Gerät hat sich neu verbunden: die alte, vielleicht tote Leitung schließen
      for(const w of this.ctx.getWebSockets()){const x=w!==ws&&w.deserializeAttachment();if(x&&x.id===j.id){w.serializeAttachment({...x,id:null});try{w.close(4001,'ersetzt')}catch{}}}
      ws.serializeAttachment({...a,id:j.id});const s=this.kv.get('stand');if(s){const b=new Uint8Array(9+s.daten.length),v=new DataView(b.buffer);b[0]=1;v.setUint32(1,s.ep);v.setUint32(5,s.q);b.set(s.daten,9);ws.send(b)}this.anwesend();return}
    if(!a.id)return;
    if(j.t==='dran')return this.dran(j);
    if(j.t==='glocke'){if(!j.sub){this.kv.delete('glocke:'+a.id);return ws.send('{"t":"glocke","ok":true}')}const ok=gueltig(j.sub,this.env);if(ok){this.kv.put('glocke:'+a.id,{sub:{endpoint:j.sub.endpoint,keys:{p256dh:j.sub.keys.p256dh,auth:j.sub.keys.auth}},r:a.r,n:null});this.frist()}return ws.send(JSON.stringify({t:'glocke',ok}))}
    if(j.t==='weg')await this.ctx.storage.deleteAll()}

  /* Spielstand aufheben. ep und q zählen hoch, ein älterer Stand überschreibt nie einen neueren */
  merken(b){if(b.length<40)return;const v=new DataView(b.buffer,b.byteOffset),ep=v.getUint32(1),q=v.getUint32(5),s=this.kv.get('stand');if(s&&(ep<s.ep||ep===s.ep&&q<s.q))return;this.kv.put('stand',{ep,q,zeit:Date.now(),daten:b.slice(9)});this.frist()}
  frist(){const t=Date.now();if(this.bis&&this.bis-t>(TAGE-1)*TAG)return;this.bis=t+TAGE*TAG;this.ctx.storage.setAlarm(this.bis)}
  async alarm(){if(this.leute().length)return this.ctx.storage.setAlarm(Date.now()+TAG);await this.ctx.storage.deleteAll()}
  partie(id){const s=this.kv.get('stand'),d=this.kv.get('dran');return{zeit:s?s.zeit:0,da:this.leute().length,ende:!!(d&&d.ende),dran:!!(d&&!d.ende&&d.ids.includes(id))}}

  /* Wer ist am Zug? Wer gerade nicht da ist, bekommt einmal je Zug Bescheid */
  async dran(j){if(!Number.isFinite(j.n)||!Array.isArray(j.ids))return;const ids=j.ids.filter(x=>typeof x==='string'&&x.length<=20).slice(0,PLAETZE);this.kv.put('dran',{n:j.n,ids,ende:!!j.ende});this.frist();
    const da=new Set(this.leute()),L=[];for(const id of ids){const g=!da.has(id)&&this.kv.get('glocke:'+id);if(!g||g.n===j.n)continue;this.kv.put('glocke:'+id,{...g,n:j.n});L.push(this.klingeln(id,g,j.n))}await Promise.all(L)}
  async klingeln(id,g,n){try{const a=await this.env.TRESOR.getByName('schluessel').ausweis(new URL(g.sub.endpoint).origin),body=await versiegeln(JSON.stringify({r:g.r,n}),g.sub.keys);
      const r=await fetch(g.sub.endpoint,{method:'POST',body,headers:{Authorization:a,TTL:'172800',Urgency:'high','Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream'}});
      if((r.status===404||r.status===410)&&this.kv.get('glocke:'+id)?.sub.endpoint===g.sub.endpoint)this.kv.delete('glocke:'+id)}catch(e){console.log('Klingel',e.message)}}
}

/* ---- Der Ausweis, mit dem sich der Server bei Apple, Google und Co. meldet. Entsteht beim ersten Mal von selbst und verlässt den Server nie ---- */
export class Tresor extends DurableObject{
  constructor(ctx,env){super(ctx,env);this.fertig=new Map();ctx.blockConcurrencyWhile(async()=>{let k=ctx.storage.kv.get('vapid');if(!k){const p=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);k={jwk:await crypto.subtle.exportKey('jwk',p.privateKey),pub:b64(await crypto.subtle.exportKey('raw',p.publicKey))};ctx.storage.kv.put('vapid',k)}this.k=k})}
  oeffentlich(){return this.k.pub}
  async ausweis(aud){const t=Math.floor(Date.now()/1000),f=this.fertig.get(aud);if(f&&f.exp-t>3600)return f.h;const exp=t+12*3600,j=o=>b64(new TextEncoder().encode(JSON.stringify(o))),text=j({typ:'JWT',alg:'ES256'})+'.'+j({aud,exp,sub:SEITEN[0]+'/atollo/'}),
      key=await crypto.subtle.importKey('jwk',this.k.jwk,{name:'ECDSA',namedCurve:'P-256'},false,['sign']),s=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,new TextEncoder().encode(text)),h=`vapid t=${text}.${b64(s)}, k=${this.k.pub}`;if(this.fertig.size>50)this.fertig.clear();this.fertig.set(aud,{exp,h});return h}
}

/* ---- Hilfen ---- */
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),unb64=s=>Uint8Array.from(atob(String(s).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),
  zusammen=(...T)=>{const o=new Uint8Array(T.reduce((n,t)=>n+t.length,0));let i=0;for(const t of T){o.set(t,i);i+=t.length}return o};
function gueltig(s,env){try{const u=new URL(s.endpoint);if(s.endpoint.length>1000||!(u.protocol==='https:'&&POST.test(u.hostname)||env.TEST&&u.hostname==='localhost'))return false;const p=unb64(s.keys.p256dh);return p.length===65&&p[0]===4&&unb64(s.keys.auth).length===16}catch{return false}}
// Benachrichtigung verschlüsseln, so wie es der Standard für Web-Push vorschreibt (RFC 8291)
async function versiegeln(text,keys){const S=crypto.subtle,te=new TextEncoder(),EC={name:'ECDH',namedCurve:'P-256'},ua=unb64(keys.p256dh),paar=await S.generateKey(EC,true,['deriveBits']),as=new Uint8Array(await S.exportKey('raw',paar.publicKey)),
    gemeinsam=new Uint8Array(await S.deriveBits({name:'ECDH',public:await S.importKey('raw',ua,EC,false,[])},paar.privateKey,256)),salz=crypto.getRandomValues(new Uint8Array(16)),
    hkdf=async(salt,ikm,info,n)=>new Uint8Array(await S.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},await S.importKey('raw',ikm,'HKDF',false,['deriveBits']),n*8)),
    ikm=await hkdf(unb64(keys.auth),gemeinsam,zusammen(te.encode('WebPush: info\0'),ua,as),32),cek=await hkdf(salz,ikm,te.encode('Content-Encoding: aes128gcm\0'),16),iv=await hkdf(salz,ikm,te.encode('Content-Encoding: nonce\0'),12),
    c=new Uint8Array(await S.encrypt({name:'AES-GCM',iv},await S.importKey('raw',cek,'AES-GCM',false,['encrypt']),zusammen(te.encode(text),new Uint8Array([2])))),kopf=new Uint8Array(21);
  kopf.set(salz);new DataView(kopf.buffer).setUint32(16,4096);kopf[20]=as.length;return zusammen(kopf,as,c)}
