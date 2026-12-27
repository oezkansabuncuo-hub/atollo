// Kartenseiten: Jede offene Seite ist geschlossen, und zwar von außen sichtbar. Sonst schaut man in die hohle Karte hinein
const u=require('./util');
(async()=>{let ok=0,no=0;const T=(n,v,x)=>{v?ok++:no++;console.log((v?'  ok  ':'FEHLT ')+n+(v||x===undefined?'':'  '+JSON.stringify(x)))};
  const s=await u.serve(8142),b=await u.launch(),p=await u.page(b,{w:420,h:300,gap:100000,url:'http://localhost:8142/?mq=&srv=',cfg:{quality:'low',master:0},store:{welt:0}});await p.waitForSelector('#boot.rdy',{timeout:90000});
  for(const w of[0,1,2,3,4,5]){const r=await p.evaluate(async w=>{await demo(w,true);const o={seiten:0,innen:0,wasser:0,wasserInnen:0,luecken:[],ueberstand:0},v=new T.Vector3,A=new T.Vector3,B=new T.Vector3,C=new T.Vector3,N=new T.Vector3;
    for(const k in Z.tiles){const m=built[k],[x,y]=k.split(',').map(Number),frei=[0,1,2,3].filter(e=>!Z.tiles[nb(k,e)]);
      for(const lod of[1,0]){m.setLod?.(lod);const deckt={};
        for(const me of m.grp.children){const g=me.geometry,P=g.attributes.position,L=g.attributes.aL,I=g.index;if(!L||!I)continue;const wasser=me.material===matWater;me.updateMatrixWorld(true);
          for(let i=0;i<I.count;i+=3){const q=[I.getX(i),I.getX(i+1),I.getX(i+2)];A.fromBufferAttribute(P,q[0]);B.fromBufferAttribute(P,q[1]);C.fromBufferAttribute(P,q[2]);N.crossVectors(B.sub(A),v.copy(C).sub(A));if(N.length()<1e-6)continue;N.normalize();if(Math.abs(N.y)>.01||!wasser&&!q.every(j=>L.getX(j)>97))continue;
            const mi=new T.Vector3;for(const j of q)mi.add(v.fromBufferAttribute(P,j));mi.divideScalar(3);const auss=N.x*mi.x+N.z*mi.z;wasser?o.wasser++:o.seiten++;if(auss<=0)wasser?o.wasserInnen++:o.innen++;
            // Welche Seite (Norden, Osten, Süden, Westen in der Welt) schließt dieses Dreieck, und wie breit
            const wn=N.clone().transformDirection(me.matrixWorld),e=wn.z<-.5?0:wn.x>.5?1:wn.z>.5?2:3;if(auss>0){const f=v.crossVectors(new T.Vector3().fromBufferAttribute(P,q[1]).sub(new T.Vector3().fromBufferAttribute(P,q[0])),new T.Vector3().fromBufferAttribute(P,q[2]).sub(new T.Vector3().fromBufferAttribute(P,q[0]))).length()/2;deckt[e]=(deckt[e]||0)+f}}}
        for(const e of frei)if(!(deckt[e]>300))o.luecken.push([k,e,lod,Math.round(deckt[e]||0)])
        // Liegt der Kartenrand irgendwo unter Wasser, muss dort auch eine Wasserwand stehen, sonst klafft zwischen Wasserspiegel und Grund eine Lücke
        if(lod===0)for(const e of frei){const t=Z.tiles[k];for(let i=0;i<36;i++){const z=(i+.5)*100/36-50,P=e===0?[z,-50]:e===1?[50,z]:e===2?[z,50]:[-50,z],[a,c]=unrot(...P,t.r),h=m.hq(a+50,c+50);if(h>-.5)continue;o.nass=(o.nass||0)+1;
            let da=false;for(const me of m.grp.children){if(me.material!==matWater)continue;const G_=me.geometry,Q=G_.attributes.position,L=G_.attributes.aL;for(let j=0;j<Q.count&&!da;j++)if(L.getX(j)===-99&&Math.hypot(Q.getX(j)-a,Q.getZ(j)-c)<1.6&&Q.getY(j)<h+1.2)da=true}
            if(!da)o.offenNass=(o.offenNass||0)+1}}}}
    return o},w);
    T(['Dschungel','Sahara','Eiswelt','Drachenreich','Neonstadt','Tokio'][w]+': Seiten zeigen nach außen',r.seiten>0&&r.wasser>0&&!r.innen&&!r.wasserInnen,r);T('  … und unter Wasser steht überall eine Wasserwand',r.nass>50&&!r.offenNass,{nass:r.nass,offen:r.offenNass});T('  … und keine offene Seite bleibt leer',!r.luecken.length,r.luecken.slice(0,6))}
  T('Keine Fehlermeldungen',!p.bad.length,p.bad);console.log(ok+' ok, '+no+' fehlen');await b.close();s.close();process.exit(no?1:0)})().catch(e=>{console.log(e.message.slice(0,1200));process.exit(1)});
