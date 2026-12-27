// Sieht man, was zusammengehört? Auf ausgelosten Brettern werden die sichtbaren Landflächen (alles über Wasser) mit den Inseln der Spielregeln verglichen:
// Zwei getrennte Inseln dürfen sich im Bild nirgends berühren, und eine Insel darf nicht in Stücke zerfallen
const u=require('./util');
(async()=>{let ok=0,no=0;const T=(n,v,x)=>{v?ok++:no++;console.log((v?'  ok  ':'FEHLT ')+n+(x===undefined?'':'  '+JSON.stringify(x)))};
  const s=await u.serve(8150),b=await u.launch(),p=await u.page(b,{w:420,h:300,gap:100000,seed:23,url:'http://localhost:8150/?mq=&srv=',cfg:{quality:'low',master:0},store:{welt:0}});await p.waitForSelector('#boot.rdy',{timeout:90000});
  for(const w of[0,1,2,3,4,5]){const r=await p.evaluate(async w=>{await demo(w,true);const N=36,o={inseln:0,verschmolzen:0,zerfallen:0,bsp:[],eng:99};
    for(let g=0;g<8;g++){const S1=newGame([{name:'A',c:0},{name:'B',c:1}],72,w);let n=0;while(Object.keys(S1.tiles).length<48&&S1.ph!=='end'&&n++<400){const p=S1.cur;if(S1.ph==='draw')act(S1,p,{t:'draw'});else if(S1.ph==='place'){const m=botMove(S1,p);act(S1,p,m?{t:'place',k:m.k,r:m.r}:{t:'swap'})}else act(S1,p,{t:'flag',s:null})}
      // Alles in ein großes Raster: Land ja/nein und welches Gebiet der Regeln dort liegt
      const land=new Map,id=(X,Y)=>X*10000+Y;const marks=[]; // marks: [Rasterpunkt, Inselkennung]
      const isl={};for(const k in S1.tiles)segs(S1.tiles[k]).forEach((q,i)=>{if(q.k==='I'){const c=cid(feat(S1,k,i));isl[k+'|'+i]=c}});
      for(const k in S1.tiles){const t=S1.tiles[k],[x,y]=xy(k),m=makeTile(Wd,t,surround(S1,k,t));
        for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const[a,c]=unrot(i*100/N-50,j*100/N-50,t.r),X=(x+50)*N+i,Y=(y+50)*N+j;if(m.hq(a+50,c+50)>.05)land.set(id(X,Y),0);
          // Mitten in der Insel (weit weg von Küste und Rand) steht fest, welche es ist
          for(let q=0;q<G[t.d].isl.length;q++)if(polyD(G[t.d].isl[q],a+50,c+50)>9)marks.push([id(X,Y),isl[k+'|'+q],k])}
        m.free()}
      // Zusammenhängende Flächen durchzählen, auch über Eck
      let c=0;for(const s0 of land.keys()){if(land.get(s0))continue;c++;const st=[s0];land.set(s0,c);while(st.length){const v=st.pop();for(const dx of[-10000,0,10000])for(const dy of[-1,0,1]){const w2=v+dx+dy;if(land.get(w2)===0){land.set(w2,c);st.push(w2)}}}}
      const vonFlaeche={},vonInsel={};for(const[v,i]of marks){const f=land.get(v);if(!f)continue;(vonFlaeche[f]=vonFlaeche[f]||new Set).add(i);(vonInsel[i]=vonInsel[i]||new Set).add(f)}
      o.inseln+=Object.keys(vonInsel).length;for(const f in vonFlaeche)if(vonFlaeche[f].size>1){o.verschmolzen+=vonFlaeche[f].size-1}for(const i in vonInsel)if(vonInsel[i].size>1){o.zerfallen++;if(o.bsp.length<3)o.bsp.push(i.slice(0,60))}}
    delete o.eng;return o},w);
    T(['Dschungel','Sahara','Eiswelt','Drachenreich','Neonstadt','Tokio'][w]+': Getrennte Inseln sind sichtbar getrennt, jede Insel hängt zusammen',r.inseln>30&&!r.verschmolzen&&!r.zerfallen,r)}
  T('Keine Fehlermeldungen',!p.bad.length);console.log(ok+' ok, '+no+' fehlen');await b.close();s.close();process.exit(no?1:0)})().catch(e=>{console.log(e.message.slice(0,1200));process.exit(1)});
