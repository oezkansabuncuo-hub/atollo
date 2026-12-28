/* =====================================================================
   ÜBERBLICK — wem gehört was, was ist noch im Stapel, was bleibt offen
   Wie in den Online-Fassungen des Vorbilds, nur auf Wunsch zu sehen.
   ===================================================================== */
const UB={an:false,r:[],m:[],k:''};
// Kleine Karte von oben gesehen, gezeichnet aus derselben Form wie die große
const KF={jungle:['#1b5148','#6d8c3a','#c9b27a','#b98a56'],sahara:['#1f6266','#dcb67a','#f3dcae','#f0ddb0'],ice:['#1a3560','#e6eef6','#9cc6e0','#a4704a'],dragon:['#1d2c3a','#8d8547','#b9b09a','#cfc7ae'],neon:['#0c2140','#1d3b47','#3fbfd4','#dd9a4e'],tokyo:['#1b82c4','#a9c457','#f3dcc0','#c77a66']};
function kartenbild(d,id=Wd.id){const g=G[d],q=D[d],[wa,la,ra,br]=KF[id],P=L=>L.map((p,i)=>(i?'L':'M')+p.map(v=>(v*.6).toFixed(1)).join(' ')).join(''),land=g.isl.map(p=>P(p)+'Z');
  return`<svg viewBox="0 0 60 60" aria-hidden="true"><clipPath id="kb${d}"><rect width="60" height="60" rx="5"/></clipPath><g clip-path="url(#kb${d})"><rect width="60" height="60" fill="${wa}"/>${land.map(p=>`<path d="${p}" fill="${la}" stroke="${wa}" stroke-width="7"/>`).join('')}${land.map(p=>`<path d="${p}" fill="${la}" stroke="${ra}" stroke-width="1.8"/>`).join('')}${q.l?`<circle cx="30" cy="30" r="12" fill="${la}" stroke="${ra}" stroke-width="1.8"/>`:''}${g.br.map(p=>`<path d="${P(p)}" fill="none" stroke="${br}" stroke-width="6.4"/><path d="${P(p)}" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="1"/>`).join('')}${g.many?`<circle cx="30" cy="30" r="5.4" fill="${br}"/>`:''}${q.l?'<path d="M27.500 35.500 28.500 24.500h3l1 11z" fill="#fff"/><circle cx="30" cy="22.500" r="2.600" fill="#ffd25e"/>':''}</g></svg>`}
// Restkarten: alle Kartenarten mit der Zahl, die noch kommt
function openStapel(){if(!S||isOpen('stapel'))return;const q=sheet('Noch im Stapel',{side:1,id:'stapel'}),R=rest(S).sort((a,b)=>b.n-a.n||a.d-b.d),sum=R.reduce((a,x)=>a+x.n,0),w=el('<div class="kb"></div>'),T_=[['truhe','S','Truhe','Truhen'],['pal','P','Palast','Paläste'],['gast','T','Rasthaus','Rasthäuser']];
  q.body.append(el(`<p class="note" style="margin-bottom:12px">${sum?`${pn(sum,'Karte kommt','Karten kommen')} noch, in zufälliger Reihenfolge.`:'Der Stapel ist leer.'}</p>`));
  for(const x of R){const z=T_.filter(t=>x[t[0]]).map(([k,i,a,b])=>`<i title="davon ${pn(x[k],a,b)}">${ic(i)}${x[k]}</i>`).join('');w.append(el(`<div class="${x.n?'':'leer'}">${kartenbild(x.d)}<b class="num">${x.n}</b><span class="num">${z}</span></div>`))}
  q.body.append(w);const da=T_.filter(t=>R.some(x=>x[t[0]]));if(da.length)q.body.append(el(`<p class="note kbl">${da.map(t=>`<span>${ic(t[1])}davon mit ${t[2]}</span>`).join('')}</p>`))}
// Farben je Gebiet, Zeichen für tote Lücken, Paläste und Rasthäuser. Baut sich neu auf, sobald sich am Brett etwas ändert
function ubLeer(){UB.r.forEach(h=>h.kill(160));UB.m.forEach(a=>a.off());UB.r=[];UB.m=[];UB.k=''}
function ubZeig(){if(!UB.an||!S||GM.mode==null)return;const F=Object.values(figs).filter(f=>!f.busy),k=Object.keys(Z.tiles).length+'|'+F.map(f=>f.id+f.p).sort().join()+'|'+S.deck.length;
  if(k===UB.k&&!UB.r.some(h=>h.off))return;ubLeer();UB.k=k;const seen=new Set();
  for(const f of F){if(seen.has(f.id)||!Z.tiles[f.k])continue;const Q=feat(Z,f.k,f.s);Q.ids.forEach(x=>seen.add(x));const w=owners(Q);if(w.length)UB.r.push(region(Z.tiles,Q.ids,Q.k,w.map(colOf),{a:.88,fill:2.1,w:1.7,rand:.28,in:260}))}
  const an=(x,y,z,h,c)=>UB.m.push(attach(el(`<div class="mk ${c}"><i>${h}</i></div>`),x,y,z));
  for(const q of luecken({tiles:Z.tiles,deck:S.deck,tile:S.tile,h:S.h})){const[x,y]=xy(q);an(x*100,-6,y*100,ic('x'),'tot')}
  const V_=new T.Vector3(),M_=new T.Matrix4();for(const k in Z.tiles){const t=Z.tiles[k];if(t.t<3||!built[k])continue;const q=built[k].inst[t.t===3?'palast':'gasthaus'];if(!q)continue;V_.setFromMatrixPosition(M_.fromArray(q.m,0));an(built[k].X+V_.x,V_.y+(t.t===3?24:18),built[k].Zz+V_.z,ic(t.t===3?'P':'T'),t.t===3?'P':'T')}
  const u=$('ub'),hat=c=>UB.m.some(a=>a.e.classList.contains(c)),z=u.querySelector('.sub span');if(z)z.textContent=S.deck.length+' im Stapel';for(const[c,q]of[['.tz','tot'],['.pz','P'],['.rz','T']])u.querySelector(c).hidden=!hat(q)}
function ueberblick(v=!UB.an){if(v===UB.an)return;UB.an=v;const b=document.querySelector('#tools [data-i=karte]');if(b)b.setAttribute('aria-pressed',v);const u=$('ub');u.classList.toggle('on',v);AUD.fx(v?'open':'shut');clearInfo();
  if(!v){ubLeer();if(GM.mode!=null)pads();return}
  u.innerHTML=`<b>Überblick</b><button class="sub" aria-label="Karten im Stapel ansehen">${ic('copy')}<span></span></button><button class="icb2" aria-label="Überblick schließen">${ic('x')}</button><p>Farbe: wem das Gebiet gehört. Streifen: Gleichstand.</p><p class="zei"><span class="tz"><i class="mz tot">${ic('x')}</i>Keine Karte passt mehr</span><span class="pz"><i class="mz">${ic('P')}</i>Palast</span><span class="rz"><i class="mz">${ic('T')}</i>Rasthaus</span></p>`;
  u.querySelector('.icb2').onclick=()=>ueberblick(false);u.querySelector('.sub').onclick=()=>{AUD.fx('ui');openStapel()};ubZeig();pads();frameBox(boardBox());kick()}
