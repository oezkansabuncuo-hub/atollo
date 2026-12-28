/* =====================================================================
   GRUNDLAGEN — kleine Helfer, Speicher, Einstellungen
   ===================================================================== */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const sm=t=>{t=clamp(t);return t*t*(3-2*t)};
// Zufall mit festem Startwert: gleiche Karte, gleiches Aussehen auf allen Geräten
const rng=s=>{let a=(s*2654435761)>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const h2=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
// Weiches Rauschen für Gelände und Bewuchs (Weltkoordinaten)
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=sm(x-i),v=sm(y-j);return lerp(lerp(h2(i,j),h2(i+1,j),u),lerp(h2(i,j+1),h2(i+1,j+1),u),v)};
const fbm=(x,y,o=4)=>{let a=0,s=.5,n=0;for(let i=0;i<o;i++){a+=vn(x,y)*s;n+=s;s*=.5;x=x*2.03+17.1;y=y*2.03+9.7}return a/n};
const ridge=(x,y,o=4)=>{let a=0,s=.5,n=0;for(let i=0;i<o;i++){const v=1-Math.abs(vn(x,y)*2-1);a+=v*v*s;n+=s;s*=.5;x=x*2.1+11.3;y=y*2.1+5.9}return a/n};

const store={get(k,d=null){try{const v=JSON.parse(localStorage.getItem('atollo7-'+k));return v??d}catch{return d}},
  set(k,v){try{localStorage.setItem('atollo7-'+k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem('atollo7-'+k)}catch{}}};

const COARSE=matchMedia('(pointer:coarse)').matches;
// Alles, was man im Menü unter Einstellungen ändern kann
const CFG={master:.9,music:.55,sfx:.7,amb:.6,quality:'auto',film:true,motion:!matchMedia('(prefers-reduced-motion:reduce)').matches,follow:true,explain:'lang',owners:true,...store.get('cfg',{})};
const cfgHooks=[];
function setCfg(k,v){CFG[k]=v;store.set('cfg',CFG);for(const f of cfgHooks)f(k,v)}

const COL=['#d8342a','#e8b21c','#2b6fd6','#2f9e57','#7d46c9','#e06aa8','#e8782a','#1fb0a6','#30343c','#e9e6df','#a4d42c','#7cc8f4'],CNAME=['Rot','Gold','Blau','Grün','Violett','Rosé','Kupfer','Türkis','Schwarz','Elfenbein','Limette','Himmelblau'];
const cOf=(X,i)=>{const p=X&&X.pl[i];return p&&p.c!=null?p.c:i};
