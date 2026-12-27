// Nähte: Wo zwei Karten aneinanderliegen, muss das Gelände auf beiden Seiten gleich hoch sein. Sonst klafft dort ein Spalt.
// Geprüft wird auf ausgelosten Brettern, jeder Punkt jeder gemeinsamen Kante, in allen sechs Welten
const u=require('./util');
(async()=>{let ok=0,no=0;const T=(n,v,x)=>{v?ok++:no++;console.log((v?'  ok  ':'FEHLT ')+n+(x===undefined?'':'  '+JSON.stringify(x)))};
  const s=await u.serve(8148),b=await u.launch(),p=await u.page(b,{w:420,h:300,gap:100000,seed:11,url:'http://localhost:8148/?mq=&srv=',cfg:{quality:'low',master:0},store:{welt:0}});await p.waitForSelector('#boot.rdy',{timeout:90000});
  for(const w of[0,1,2,3,4,5]){const r=await p.evaluate(async w=>{await demo(w,true);const o={kanten:0,ufer:0,hoehe:0,sichtbar:0,stelle:null};
    for(let g=0;g<3;g++){const S1=newGame([{name:'A',c:0},{name:'B',c:1}],72,w);let n=0;while(Object.keys(S1.tiles).length<44&&S1.ph!=='end'&&n++<400){const p=S1.cur;if(S1.ph==='draw')act(S1,p,{t:'draw'});else if(S1.ph==='place'){const m=botMove(S1,p);act(S1,p,m?{t:'place',k:m.k,r:m.r}:{t:'swap'})}else act(S1,p,{t:'flag',s:null})}
      const B={};for(const k in S1.tiles)B[k]=makeTile(Wd,S1.tiles[k],surround(S1,k,S1.tiles[k]));
      const an=(k,dx,dy,f)=>{const t=S1.tiles[k],[a,c]=unrot(dx,dy,t.r);return B[k][f](a+50,c+50)};
      for(const k in B)for(const e of[1,2]){const q=nb(k,e);if(!B[q])continue;o.kanten++;
        for(let i=0;i<=36;i++){const z=i*100/36-50,P=e===1?[50,z]:[z,50],Q=e===1?[-50,z]:[z,-50],l1=an(k,...P,'lq'),l2=an(q,...Q,'lq'),h1=an(k,...P,'hq'),h2=an(q,...Q,'hq'),dl=Math.abs(l1-l2),dh=Math.abs(h1-h2);if(Math.max(l1,l2)>-1)o.ufer=Math.max(o.ufer,dl);
          // Ein Spalt unter Wasser fällt nicht auf, einer an Land schon
          if(Math.max(h1,h2)>0&&dh>.05)o.sichtbar++;if(Math.max(h1,h2)>0&&dh>o.hoehe){o.hoehe=dh;o.stelle=[k,'NOSW'[e],i,S1.tiles[k].d,S1.tiles[q].d,+l1.toFixed(1),+l2.toFixed(1)]}}}
      for(const k in B)B[k].free()}
    o.hoehe=+o.hoehe.toFixed(3);o.ufer=+o.ufer.toFixed(3);return o},w);
    T(['Dschungel','Sahara','Eiswelt','Drachenreich','Neonstadt','Tokio'][w]+': Gelände passt an jeder Kante zusammen',r.kanten>100&&r.hoehe<.05,r)}
  T('Keine Fehlermeldungen',!p.bad.length);console.log(ok+' ok, '+no+' fehlen');await b.close();s.close();process.exit(no?1:0)})().catch(e=>{console.log(e.message.slice(0,1200));process.exit(1)});
