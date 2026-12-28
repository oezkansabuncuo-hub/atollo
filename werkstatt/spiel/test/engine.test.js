const fs=require('fs');const src=fs.readFileSync(__dirname+'/../src/engine.js','utf8');
new Function('console',src+`
const ok=(c,m)=>{if(!c)throw new Error('FEHLER: '+m)};
console.log('Karten',D.reduce((a,d)=>a+d.n,0));
let closed=0,games=0,empty=0,tot=0,lens={};
for(let g=0;g<160;g++){const n=2+g%11,len=g%8===7?200:72,S=newGame(Array.from({length:n},(_,i)=>({name:'P'+i})),len,g%6,{fl:[7,10,14][g%3]});games++;
  // Zweites Gerät spielt dieselben Aktionen nach
  const T=JSON.parse(JSON.stringify(S));
  let acts=0;
  while(S.ph!=='end'){const p=S.cur;ok(!act(S,p,{t:'place',k:'1,0',r:0})||0,'legen ohne ziehen');
    const seq=[{t:'draw'}];ok(act(S,p,seq[0]),'ziehen');
    if(S.ph!=='end'){const m=botMove(S,p);
      // Vorschau muss mit der echten Wertung übereinstimmen
      const fore=foresee(S,m.k,m.r);
      seq.push({t:'place',k:m.k,r:m.r});ok(act(S,p,seq[1]),'legen');
      const o=flagOpts(S,p),s=Math.random()<.35&&o.length?o[Math.random()*o.length|0]:m.s;
      const fw=s!=null?figWorth(S,s):null,before=S.pl[p].score,ln=S.log.length,tnow=S.tn;
      seq.push({t:'flag',s});ok(act(S,p,seq[2]),'figur');
      const ev=S.log.slice(ln).filter(e=>!e.e);
      ok(ev.length===fore.length,'Vorschau Anzahl '+ev.length+' '+fore.length);
      for(const e of ev){const f=fore.find(f=>f.F.at===e.at);ok(f&&f.v===e.v,'Vorschau Wert');ok(e.tn===tnow,'Zugnummer')}
      if(fw&&!fw.open){const e=ev.find(e=>e.f.some(f=>f.p===p&&f.k===m.k));ok(e&&(e.v===fw.v),'Figurwert '+JSON.stringify([fw,e]))}
      closed+=ev.length;empty+=ev.filter(e=>!e.f.length).length}
    for(const a of seq){ok(act(T,p,a),'Nachspielen');acts++}
    ok(stamp(S)===stamp(T),'Abdruck verschieden');
    // Keine Figur steht in einem fertigen Gebiet (außer am Spielende)
    if(S.ph!=='end'){for(const k in S.tiles){const f=S.tiles[k].f;if(f)ok(feat(S,k,f.s).open>0,'Figur in fertigem Gebiet')}
      S.pl.forEach((q,i)=>ok(Object.values(S.tiles).filter(t=>t.f&&t.f.p===i).length+q.fl===S.fl,'Figurenzahl'))}
    // Summe des Protokolls = Punktestand
    S.pl.forEach((q,i)=>{const s=S.log.reduce((a,e)=>a+(e.w.includes(i)?e.v:0),0);ok(s===q.score,'Protokoll '+s+' '+q.score);const b=byKind(S,i);ok(Object.values(b).reduce((a,c)=>a+c)===q.score,'nach Art')});
    for(const e of S.log)ok(e.l.reduce((a,l)=>a+l[0]*l[1],0)===e.v,'Rechnung')}
  tot+=JSON.stringify(S).length;lens[len]=Math.max(lens[len]||0,JSON.stringify(S).length)}
console.log(games,'Partien ok,',(closed/games).toFixed(1),'fertige Gebiete je Partie, davon ohne Figur',(empty/games).toFixed(1),'Größe',lens);
// Bekannte Rechnungen
const mk=(tiles,x={})=>({pl:[{name:'a',score:0,fl:6},{name:'b',score:0,fl:7}],tiles,cur:0,deck:[{d:1,t:0}],n:0,log:[],tn:1,len:72,...x});
let S=mk({'0,0':{d:9,r:0,t:0,f:{s:0,p:0}},'0,-1':{d:9,r:2,t:0,f:null}});S.last='0,-1';S.ph='flag';act(S,0,{t:'flag',s:null});ok(S.pl[0].score===4,'Zweier-Insel');
S=mk({'0,0':{d:15,r:0,t:0,f:{s:0,p:0}}});around('0,0').forEach(k=>S.tiles[k]={d:15,r:0,t:0,f:null});S.last='1,1';S.ph='flag';act(S,0,{t:'flag',s:null});ok(S.pl[0].score===20,'Leuchtturm');
S=mk({'0,0':{d:9,r:0,t:0,f:{s:1,p:0}},'0,-1':{d:9,r:2,t:0,f:null}},{ph:'draw',deck:[]});finish(S);ok(S.pl[0].score===3,'offenes Wasser an fertiger Insel');
// Runden, die mit Version 2.4 angefangen wurden, laufen weiter
{const A=newGame([{name:'a',c:0},{name:'b',c:1}],72,0),alt=JSON.parse(JSON.stringify(A));delete alt.fl;alt.v=7;ok(passt(alt)&&alt.v===8&&alt.fl===7,'Stand aus 2.4');ok(passt(A),'heutiger Stand');ok(!passt({...A,v:6})&&!passt(null)&&!passt({}),'Fremdes wird abgelehnt')}
console.log('Einzelrechnungen ok')`)(console);
