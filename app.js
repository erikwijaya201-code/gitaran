'use strict';
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const calm=matchMedia('(prefers-reduced-motion: reduce)');
/* ---------- chord ---------- */
const N=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'],PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const CH=/^([A-G])([#b]?)((?:maj|min|m|M|sus|dim|aug|add|\+|\d)*)(\/[A-G][#b]?)?$/;
const mod=n=>((n%12)+12)%12;
const pcOf=(l,a)=>mod(PC[l]+(a==='#'?1:a==='b'?-1:0));
const shift=(c,n)=>{const m=c.match(CH);return m?N[mod(pcOf(m[1],m[2])+n)]+m[3]+(m[4]?'/'+N[mod(pcOf(m[4][1],m[4][2])+n)]:''):c};
const O={C:['x32010','032010'],D:['xx0232','000132'],E:['022100','023100'],G:['320003','210003'],A:['x02220','001230'],Am:['x02210','002310'],Em:['022000','023000'],Dm:['xx0231','000231'],G7:['320001','320001'],D7:['xx0212','000213'],A7:['x02020','002030'],E7:['020100','020100'],E5:['022xxx','023000'],A5:['x022xx','002300'],D5:['xx023x','000130'],C7:['x32310','032410'],B7:['x21202','021304'],Am7:['x02010','002010'],Em7:['020000','020000'],Dm7:['xx0211','000211']};
const E={'':[[0,2,2,1,0,0],[1,3,4,2,1,1]],m:[[0,2,2,0,0,0],[1,3,4,1,1,1]],7:[[0,2,0,1,0,0],[1,3,1,2,1,1]],m7:[[0,2,0,0,0,0],[1,3,1,1,1,1]],5:[[0,2,2,'x','x','x'],[1,3,4,0,0,0]]};
const A={'':[['x',0,2,2,2,0],[0,1,2,3,4,1]],m:[['x',0,2,2,1,0],[0,1,3,4,2,1]],7:[['x',0,2,0,2,0],[0,1,3,1,4,1]],m7:[['x',0,2,0,1,0],[0,1,3,1,2,1]],5:[['x',0,2,2,'x','x'],[0,1,3,4,0,0]]};
function shape(c){
 const m=(c||'').match(CH);if(!m)return null;
 const q=m[3]==='min'?'m':m[3],pc=pcOf(m[1],m[2]),o=O[N[pc]+q];
 if(o)return{f:[...o[0]].map(x=>x==='x'?-1:+x),g:[...o[1]].map(Number),bar:0};
 if(!E[q])return null;
 const e=mod(pc-4)||12,a=mod(pc-9)||12,[t,r]=e<=a?[E[q],e]:[A[q],a];
 return{f:t[0].map(x=>x==='x'?-1:x+r),g:t[1],bar:q==='5'?0:r};
}
const ic=x=>`<svg viewBox="0 0 64 64" aria-hidden="true">${x}</svg>`;
const NOTE='<path d="M26 44V20l20-5v24" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><ellipse cx="21" cy="45" rx="6" ry="5" fill="#fff"/><ellipse cx="41" cy="40" rx="6" ry="5" fill="#fff"/>';
const ICON={yt:ic('<rect x="3" y="11" width="58" height="42" rx="12" fill="#e60012"/><path d="M26 22v20l17-10z" fill="#fff"/>'),sp:ic('<circle cx="32" cy="32" r="29" fill="#1db954"/><g fill="none" stroke="#0d1f13" stroke-linecap="round"><path d="M15 24c12-4 25-3 35 3" stroke-width="5.500"/><path d="M17 34c10-3 20-2 29 3" stroke-width="4.500"/><path d="M19 43c8-2 16-1.500 23 2.500" stroke-width="3.700"/></g>'),am:ic('<rect x="3" y="3" width="58" height="58" rx="14" fill="#f0304a"/>'+NOTE),mp:ic('<path d="M4 16a6 6 0 0 1 6-6h14l6 7h24a6 6 0 0 1 6 6v26a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6z" fill="#3b2019"/><g transform="translate(9 12) scale(.72)">'+NOTE+'</g>'),mn:ic('<path d="M22 6h20l12 52H10z" fill="#8a4a1f"/><path d="M18 40h28l3 13H15z" fill="#3b2019"/><path d="M32 46 45 13" stroke="#e3cd98" stroke-width="4" stroke-linecap="round"/><circle cx="40.500" cy="24" r="5" fill="#fff"/>')};
const ram=new Map();
const dbf=(mode,fn)=>new Promise((ok,no)=>{const o=indexedDB.open('gitaran',1);o.onupgradeneeded=()=>o.result.createObjectStore('f');o.onerror=()=>no(o.error);o.onsuccess=()=>{const t=o.result.transaction('f',mode),q2=fn(t.objectStore('f'));t.oncomplete=()=>{ok(q2.result);o.result.close()};t.onerror=t.onabort=()=>{no(t.error);o.result.close()}}});
const putF=(k,b)=>{ram.set(k,b);try{return dbf('readwrite',f=>f.put(b,k)).then(()=>true,()=>false)}catch{return Promise.resolve(false)}};
const getF=async k=>{if(ram.has(k))return ram.get(k);try{return await dbf('readonly',f=>f.get(k))}catch{return null}};
const buangF=k=>{try{return dbf('readwrite',f=>f.delete(k)).then(()=>true,()=>false)}catch{return Promise.resolve(false)}};
const titipF=async(r,b)=>{r.mb=b.size;if(r.nf)return true;navigator.storage?.persist?.().catch(()=>{});return putF(r.fk,b)}; // r.nf: berkasnya tidak disimpan
const delF=k=>{if(!k)return;ram.delete(k);try{dbf('readwrite',f=>f.delete(k)).catch(()=>{})}catch{}};
/* ---------- lagu contoh ---------- */
const V=(name,...lines)=>({name,lines});
function build(s){ // beats -> seconds
 const b=60/s.bpm,L=[];let t=s.pick;
 s.parts.forEach((p,pi)=>p.lines.forEach((x,i)=>{const [src,off]=x,segs=segsOf(src);let k=0;segs.forEach(g=>{g.t=(g.c?t+off[k++]:t)*b});L.push({t:t*b,segs,sec:i?null:p.name,p:pi});t+=s.len}));
 const mel=[];let mt=s.pick;s.mel.forEach(([n,d])=>{if(n)mel.push([mt*b,n]);mt+=d});
 return{id:s.id,title:s.title,artist:s.artist,key:'G',bpm:s.bpm,lines:L,mel,dur:(t+1)*b};
}
function segsOf(src){
 const o=[];src.split(/(\[[^\]]+\])/).forEach(x=>{if(!x)return;const m=x.match(/^\[(.+)\]$/);if(m)o.push({c:m[1],x:''});else if(o.length)o[o.length-1].x+=x;else o.push({c:'',x})});return o;
}
const q=1,dq=1.5,e=.5,dh=3,D4=62,E4=64,G4=67,A4=69,B4=71,D5=74,E5=76;
const a1=[[D4,q],[G4,dq],[G4,e],[G4,q],[B4,q],[A4,dq],[G4,e],[A4,q]],a2=[[B4,q],[G4,dq],[G4,e],[B4,q],[D5,q],[E5,dh]],a3=[[E5,q],[D5,dq],[B4,e],[B4,q],[G4,q],[A4,dq],[G4,e],[A4,q]],a4=[[B4,q],[G4,dq],[E4,e],[E4,q],[D4,q],[G4,dh]],r2=[[E5,q],[D5,dq],[B4,e],[B4,q],[D5,q],[E5,dh]];
const aBait=[...a1,...a2,...a3,...a4],aReff=[...a3,...r2,...a3,...a4];
const reff=V('Reff',['For [G]auld lang [D]syne, my dear,',[1,5]],['for [G]auld lang [C]syne,',[1,5]],["we'll [G]tak' a cup o' [D]kindness yet,",[1,5]],['for [Em]auld [D]lang [G]syne.',[1,3,5]]);
const g1=[[D4,1],[G4,2],[B4,e],[G4,e],[B4,2],[A4,1],[G4,2],[E4,1],[D4,2]],gM=[...g1,[D4,1],[G4,2],[B4,e],[G4,e],[B4,2],[A4,1],[D5,5],[B4,1],[D5,2],[B4,e],[G4,e],[B4,2],[A4,1],[G4,2],[E4,1],[D4,2],[D4,1],[G4,2],[B4,e],[G4,e],[B4,2],[A4,1],[G4,5]];
const AULD=build({id:'auld',title:'Auld Lang Syne',artist:'Lagu tradisional Skotlandia, lirik Robert Burns',bpm:88,pick:3,len:8,parts:[
 V('Bait 1',['Should [G]auld acquaintance [D]be forgot,',[1,5]],['and [G]never brought to [C]mind?',[1,5]],['Should [G]auld acquaintance [D]be forgot,',[1,5]],['and [Em]auld [D]lang [G]syne?',[1,3,5]]),reff,
 V('Bait 2',["And [G]there's a hand, my [D]trusty fiere,",[1,5]],["and [G]gie's a hand o' [C]thine,",[1,5]],["and we'll [G]tak' a right gude-[D]willie waught,",[1,5]],['for [Em]auld [D]lang [G]syne.',[1,3,5]]),reff],mel:[...aBait,...aReff,...aBait,...aReff]});
const GRACE=build({id:'grace',title:'Amazing Grace',artist:'Lagu tradisional, lirik John Newton',bpm:92,pick:2,len:12,parts:[
 V('Bait 1',['A[G]mazing grace, how [C]sweet the [G]sound',[1,7,10]],['that [G]saved a [Em]wretch like [D]me!',[1,4,7]],['I [G]once was lost, but [C]now am [G]found,',[1,7,10]],['was [Em]blind, but [D]now I [G]see.',[1,4,7]]),
 V('Bait 2',["'Twas [G]grace that taught my [C]heart to [G]fear,",[1,7,10]],['and [G]grace my [Em]fears re[D]lieved;',[1,4,7]],['how [G]precious did that [C]grace ap[G]pear',[1,7,10]],['the [Em]hour I [D]first be[G]lieved.',[1,4,7]])],mel:[...gM,...gM]});
/* ---------- membaca tulisan chord ---------- */
const LBL=/^(?:\[([^\]]+)\]|((?:intro|verse|bait|reff?|chorus|refrain|bridge|pre-?chorus|interlude|int|musik|solo|outro|coda|ending)\b[^:]{0,14}?))\s*[:.]?\s*(.*)$/i;
const SKIP=/^(\(?\d+x\)?|\(?x\d+\)?|[-–|.~*,]+)$/i,tok=w=>w.replace(/^[(|]+|[.,|)*]+$/g,'');
function parse(txt){ // chord di atas lirik, atau [G] di dalam lirik; juga format blog chord (Intro :, Capo fret, ORIGINAL CHORD)
 const out=[];out.capo=0;let rows=txt.replace(/\r/g,'').replace(/\t/g,'    ').split('\n'),sec=null,hold=null;
 const cut=rows.findIndex(r=>/=+\s*original chord/i.test(r));if(cut>0)rows=rows.slice(0,cut);
 const isCh=r=>{const w=r.trim().split(/\s+/).filter(x=>!SKIP.test(x));return w.length>0&&w.every(x=>CH.test(tok(x)))};
 const push=src=>{out.push({src,sec});sec=null},only=r=>r.trim().split(/\s+/).filter(x=>!SKIP.test(x)).map(c=>'['+tok(c)+']   ').join('');
 const flush=()=>{if(hold!==null){push(only(hold));hold=null}};
 const rapat=rows.filter(isCh).every(r=>!/\S\s{2,}\S/.test(r.trim())&&!/^\s/.test(r)); // jarak antar chord hilang saat disalin
 rows.forEach(r=>{
  const T=r.trim(),c=T.match(/^capo\b\D*(\d+)/i),h=T.match(LBL);
  if(!T)return flush();
  if(c){out.capo=Math.min(9,+c[1]);return}
  if(isCh(r)){flush();hold=r;return}
  if(h&&!(h[1]&&CH.test(h[1]))&&(!h[3]||isCh(h[3]))){flush();sec=(h[1]||h[2]).trim();if(h[3])push(only(h[3]));return}
  if(hold!==null){const w=hold.trim().split(/\s+/).filter(x=>!SKIP.test(x));if(rapat&&w.length>1&&hold.trim().length<T.length*.6){const a=[0,...[...T.matchAll(/\s(?=\S)/g)].map(m=>m.index+1)];hold=null;let o='',z=0;w.forEach((k,i)=>{const p=Math.max(z,a[Math.min(a.length-1,Math.round(i*a.length/w.length))]);o+=T.slice(z,p)+'['+tok(k)+']';z=p});return push(o+T.slice(z))}
   let s=r,add=0;for(const m of hold.matchAll(/\S+/g)){if(SKIP.test(m[0]))continue;while(s.length<m.index+add)s+=' ';const i=m.index+add,k='['+tok(m[0])+']';s=s.slice(0,i)+k+s.slice(i);add+=k.length}hold=null;push(s.trimStart())}
  else push(T);
 });flush();return out;
}
/* ---------- simpanan ---------- */
let mem={songs:[],last:'auld'};try{mem=Object.assign(mem,JSON.parse(localStorage.getItem('gitaran')||'{}'))}catch{}
const keep=()=>{try{localStorage.setItem('gitaran',JSON.stringify(mem));return true}catch{return false}};
const byId=id=>mem.songs.find(s=>s.id===id);
const nap=ms=>new Promise(f=>setTimeout(f,ms));
/* ---------- link dan judul ---------- */
const ytId=s=>(String(s).match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^\s#]*&)?v=|shorts\/|live\/|embed\/))([\w-]{11})/)||[])[1];
const isUrl=s=>/^https?:\/\//i.test(s.trim());
const norm=s=>String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const NOISE=/\b(official|video|lyrics?|lirik|audio|music|mv|m\/v|hd|hq|4k|karaoke|live|visuali[sz]er|remaster(ed)?|clip|klip|version|versi|original|soundtrack|ost|cover|acoustic|akustik|with|chord)\b/i;
function cleanTitle(t,ch=''){ // judul video -> judul lagu dan penyanyi
 let s=t.replace(/[\[(【][^\])】]*[\])】]/g,m=>NOISE.test(m)?' ':m).replace(/\s*[|｜].*$/,'').replace(/\s+(official|lyrics?|lirik)\b.*$/i,'').replace(/["“”]/g,'').replace(/\s+/g,' ').trim();
 const c=ch.replace(/\s*-\s*topic$/i,'').replace(/vevo$/i,'').replace(/\b(official|channel)\b/gi,'').trim(),m=s.match(/^(.+?)\s+[-–—]\s+(.+)$/);
 if(!m)return{title:s,artist:c};
 return norm(m[2])===norm(c)?{title:m[1],artist:m[2]}:{title:m[2],artist:m[1]};
}
/* ---------- lirik berwaktu (LRCLIB) ---------- */
const LRC='https://lrclib.net/api/';
async function cariLirik(p){const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);try{const r=await fetch(LRC+'search?'+new URLSearchParams(p),{signal:c.signal});if(!r.ok)throw Error(r.status);const j=await r.json();return Array.isArray(j)?j.filter(x=>x.syncedLyrics||x.plainLyrics):[]}finally{clearTimeout(t)}}
function bacaLrc(txt){const o=[];for(const r of String(txt||'').split('\n')){const ts=[...r.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)],x=r.replace(/\[[^\]]*\]/g,'').trim();for(const m of ts)o.push([+(m[1]*60+ +m[2]).toFixed(2),x])}return o.sort((a,b)=>a[0]-b[0]).filter((l,i,a)=>l[1]||a[i-1]?.[1])}
const grams=s=>{const t=' '+norm(s)+' ',m=new Map();for(let i=0;i<t.length-1;i++){const g=t.slice(i,i+2);m.set(g,(m.get(g)||0)+1)}return m};
const alike=(a,b)=>{let n=0,x=0,y=0;a.forEach(v=>x+=v);b.forEach((v,g)=>{y+=v;n+=Math.min(v,a.get(g)||0)});return x+y?2*n/(x+y):0};
function urut(L,{title,artist,dur}){const T=grams(title),A=grams(artist||'');return L.map(x=>{const al=alike(T,grams(x.trackName));return{x,s:al*2+(artist?alike(A,grams(x.artistName)):0)+(x.syncedLyrics?1:0)-(dur&&x.duration?Math.min(1.5,Math.abs(x.duration-dur)/12):0),al}}).filter(o=>o.al>.35).sort((a,b)=>b.s-a.s).map(o=>o.x)}
async function lirikUntuk(i){for(const p of[i.artist&&{track_name:i.title,artist_name:i.artist},{q:(i.title+' '+(i.artist||'')).trim()},{q:i.title}]){if(!p)continue;const r=urut(await cariLirik(p),i);if(r.length)return r}return[]}
const ringkas=x=>({n:x.trackName,a:x.artistName,d:x.duration,y:x.syncedLyrics?x.syncedLyrics:null,p:x.syncedLyrics?null:x.plainLyrics});
function pakaiLirik(rec,x){ // x hasil ringkas(); kembalikan true kalau berwaktu
 rec.lrc=x.y?bacaLrc(x.y):null;rec.ld=x.d;
 if(rec.lrc?.length){rec.lines=rec.lrc.map(([t,s])=>({t,x:s}));if(rec.sheet&&!pasangChord(rec,rec.sheet).ok)rec.sheet=''}
 else{rec.lrc=null;rec.lines=String(x.p||'').split('\n').map(s=>s.trim()).filter(Boolean).map(s=>({t:null,x:s}))}
 return !!rec.lrc}
/* ---------- memasang chord ke lirik berwaktu ---------- */
const span=(t,n,x)=>Math.max(.5,Math.min((n??t+8)-t,Math.max(2.5,x.length*.2)));
function kolom(src){let x='';const c=[];segsOf(src).forEach(g=>{if(g.c)c.push([x.length,g.c]);x+=g.x});return{x,c}}
function pasangChord(rec,txt,paksa){
 const P=parse(txt),R=P.map(p=>({...kolom(p.src),s:p.sec})),withC=R.filter(r=>r.c.length&&r.x.trim());
 if(!R.length)return{ok:false,msg:'Tempel dulu lirik dan chord-nya.'};
 if(!R.some(r=>r.c.length))return{ok:false,msg:'Chord belum ditemukan. Pastikan baris chord ada di atas lirik.'};
 if(paksa||!rec.lrc){rec.lines=R.map(r=>({t:null,x:r.x,c:r.c,s:r.s}));rec.cap0=P.capo;rec.sheet=txt;rec.lrc=null;delete rec.tch;return{ok:true,sync:true}}
 // satu baris lirik bisa berisi dua baris tulisan, atau sebaliknya
 const dua=R.map((r,j)=>{const n=R[j+1];return r.x.trim()&&n?.x.trim()?{x:r.x.trimEnd()+' '+n.x,c:[...r.c,...n.c.map(([p,k])=>[p+r.x.trimEnd().length+1,k])],s:r.s}:null});
 const G=R.map(r=>r.x.trim()?grams(r.x):null),H=dua.map(r=>r?grams(r.x):null);let prev=-1;
 const L=rec.lrc.map(([t,x])=>{if(!x)return{t,x:'',j:-1};const g=grams(x);let best=-1,bs=0,two=false;const coba=(h,j,w)=>{if(!h)return;const a=alike(g,h),v=a+(j===prev+1?.12:j>prev?.05:0)-(w?.06:0);if(a>.5&&v>bs){bs=v;best=j;two=w}};G.forEach((h,j)=>coba(h,j,false));H.forEach((h,j)=>coba(h,j,true));
  if(best>=0)prev=best+(two?1:0);return{t,x,j:best,z:prev,r:two?dua[best]:R[best]}});
 const words=L.filter(l=>l.x).length,hit=L.filter(l=>l.j>=0).length;
 if(!withC.length||hit<Math.max(1,words*.3))return{ok:false,beda:true,msg:`Hanya ${hit} dari ${words} baris yang cocok dengan lirik lagu ini. Periksa judul dan versinya.`};
 const out=[],gap=(from,to,a,b)=>{ // baris chord tanpa lirik (Intro, Musik) masuk ke jeda
  const K=[];for(let j=a+1;j<b;j++)if(R[j].c.length&&!R[j].x.trim())K.push(R[j]);if(!K.length||to-from<3)return;K.forEach((r,i)=>out.push({t:+(from+(to-from)*i/K.length).toFixed(2),x:'',c:r.c,s:r.s,g:(to-from)/K.length}))};
 L.forEach((l,i)=>{const n=L[i+1],r=l.r;
  if(!out.length&&l.j>=0&&!L.slice(0,i).some(o=>o.x))gap(0,l.t,-1,l.j);
  if(!l.x)return;
  const o={t:l.t,x:l.x};if(r){const lain=d=>{for(let q=i+d;L[q];q+=d)if(L[q].x)return L[q].r===r;return false};o.c=petakan(r,l.x,lain(-1),lain(1));if(r.s)o.s=r.s}out.push(o);
  const nx=L.slice(i+1).find(m=>m.x);if(nx&&nx.j>l.z&&l.j>=0)gap(l.t+span(l.t,n?.t,l.x),nx.t,l.z,nx.j);
  if(!nx&&l.j>=0){const f=l.t+span(l.t,n?.t,l.x);gap(f,Math.max(f,(rec.dur||rec.ld||f)-1),l.z,R.length)}
 });
 rec.lines=out;rec.cap0=P.capo;rec.sheet=txt;if(rec.tch)rec.ta=rec.tch;delete rec.tch;return{ok:true,hit,words};
}
/* pindahkan chord dari baris tulisan ke baris lirik, mengikuti kata yang sama */
function petakan(r,x,dulu,nanti){
 const A=kataKata(r.x),B=kataKata(x),n=A.length,m=B.length,a=A.map(w=>norm(w.x)),b=B.map(w=>norm(w.x)),D=Array.from({length:n+1},()=>new Float32Array(m+1)),q=(i,j)=>a[i]===b[j]?1:a[i]&&b[j]&&a[i].slice(0,3)===b[j].slice(0,3)?.6:-1;
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)D[i][j]=Math.max(D[i+1][j],D[i][j+1],q(i,j)+D[i+1][j+1]);
 const M=[];for(let i=0,j=0;i<n&&j<m;){const v=q(i,j);if(v>0&&Math.abs(D[i][j]-v-D[i+1][j+1])<1e-4)M.push([i++,j++]);else if(D[i][j]===D[i+1][j])i++;else j++}
 if(!M.length){const k=x.length/Math.max(1,r.x.trimEnd().length);return r.c.map(([p,c])=>[snap(x,Math.round(p*k)),c])}
 const o=[];for(const[p,c]of r.c){let w=A.findIndex(w=>p<w.p+w.x.length);if(w<0){if(!nanti)o.push([x.length,c]);else if(M.at(-1)[0]===n-1)o.push([x.length,c]);continue}
  if(dulu&&w<M[0][0]||nanti&&w>M.at(-1)[0])continue; // bagian itu milik baris lirik tetangganya
  const h=M.find(z=>z[0]===w),d=Math.max(0,p-A[w].p);if(h){const l=B[h[1]];o.push([l.p+(d<=1||d>=l.x.length?0:d),c]);continue}
  const u=M.findLast(z=>z[0]<w),y=M.find(z=>z[0]>w),i0=u?u[0]:-1,j0=u?u[1]:-1,i1=y?y[0]:n,j1=y?y[1]:m,j=Math.round(j0+(w-i0)*(j1-j0)/(i1-i0));o.push([B[Math.max(0,Math.min(m-1,j))].p,c])}
 return o}
function snap(x,p){if(p<=0)return 0;if(p>=x.length)return x.length;let b=p,d=4;for(let i=Math.max(0,p-3);i<=Math.min(x.length,p+3);i++)if((i===0||x[i-1]===' ')&&Math.abs(i-p)<d){d=Math.abs(i-p);b=i}return b}
/* Chord tempelan memakai waktu pergantian chord yang terbaca dari lagunya, kalau ada. Yang tidak ketemu pasangannya bergeser mengikuti tetangganya. */
function cocokWaktu(L,ta){
 const G=L.flatMap(l=>l.segs).filter(g=>g.c),n=G.length,m=ta.length,B=c=>{const q=c.match(CH);return q?pcOf(q[1],q[2])+(/^m(?!aj)/.test(q[3])?12:q[3]==='5'?24:0):-1},sama=(x,y)=>x>=0&&y>=0&&(x===y||mod(x)===mod(y)&&(x>23||y>23)),b=ta.map(x=>B(x[1])),MAX=2.5;let top=null;
 for(let k=0;k<12;k++){const a=G.map(g=>{const v=B(g.c);return v<0?-1:mod(v+k)+(v/12|0)*12}),D=Array.from({length:n+1},()=>new Float64Array(m+1));
  const nilai=(i,j)=>{const d=Math.abs(G[i].t-ta[j][0]);return sama(a[i],b[j])&&d<=MAX?1-.2*d:-1};
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)D[i][j]=Math.max(D[i+1][j],D[i][j+1],nilai(i,j)+D[i+1][j+1]);
  const v=D[0][0]*(k?.9:1);if(!top||v>top.v)top={v,D,nilai}}
 if(!top||top.v<n*.25)return;const P=[];
 for(let i=0,j=0;i<n&&j<m;){const v=top.nilai(i,j);if(v>0&&top.D[i][j]===v+top.D[i+1][j+1])P.push([i++,G[i-1].t,ta[j++][0]]);else if(top.D[i][j]===top.D[i+1][j])i++;else j++}
 const lama=G.map(g=>g.t);G.forEach((g,i)=>{const p=P.findLast(x=>x[0]<=i),q=P.find(x=>x[0]>=i);if(p&&p[0]===i)g.t=p[2];
  else if(p&&q&&q[1]>p[1])g.t=p[2]+(lama[i]-p[1])/(q[1]-p[1])*(q[2]-p[2])});
 for(let i=1;i<n;i++)G[i].t=Math.max(G[i].t,G[i-1].t)}
/* Kapan tiap kata dinyanyikan: dihitung per suku kata, dengan kecepatan menyanyi lagu itu sendiri. */
const suku=w=>Math.max(1,(norm(w).match(/[aiueoy]+/g)||[]).length-(/[^aeiouy ]e$/.test(norm(w))&&/[aiuoy].*e$/.test(norm(w))?1:0));
const kataKata=x=>[...x.matchAll(/\S+/g)].map(m=>({p:m.index,x:m[0],n:suku(m[0])}));
function laju(L){const g=[];L.forEach(([t,x],i)=>{const n=L[i+1];if(!x||!n)return;const k=kataKata(x).reduce((a,w)=>a+w.n,0),d=n[0]-t;if(k>2&&d>.5&&d<12)g.push(d/k)});g.sort((a,b)=>a-b);return Math.max(.13,Math.min(.45,g[g.length*.2|0]||.3))}
function letakChord(L,tch){ // L: [{t,e,n,x}] terurut; e: suara selesai, n: ruang baris itu. Hasil: chord per baris, sisanya berdiri sendiri
 const o=L.map(()=>[]),free=[];let i=-1;
 tch.forEach(([a,k],q)=>{while(i+1<L.length&&L[i+1].t<=a)i++;const l=L[i],m=L[i+1],nx=tch[q+1]?.[0]??1e9,sisa=m?m.t-a:1e9,f=l?(a-l.t)/(l.n-l.t):2;
  // sesudah baris selesai dinyanyikan, chord baru adalah awal baris berikutnya
  if(m&&nx>m.t-.15&&(sisa<=.3||sisa<=1.7&&a>=l?.e-.1||!l&&sisa<=1.7))return o[i+1].push([0,k,a]);
  if(!l||a>l.n+2.5)return free.push([a,k]);
  if(f>=1)return o[i].push([l.x.length,k,a]);
  const W=kataKata(l.x),tot=W.reduce((s,w)=>s+w.n,0),g=f+.12/(l.n-l.t);let z=0,b=0;for(const w of W){if(z/tot<=g)b=w.p;z+=w.n} // kata yang sedang dinyanyikan
  const c=o[i].at(-1);if(c&&c[0]>=b)b=W.find(w=>w.p>c[0])?.p??l.x.length;o[i].push([b,k,a])});
 return{o,free}}
/* catatan lagu -> bentuk yang diputar */
function olah(rec){
 const S=rec.lines||[],cp=rec.cap0||0,sync=S.some(l=>l.t==null),off=rec.off||0,T=S.map(l=>l.t==null?null:l.t+off);let L=[];
 const v=sync?0:laju((rec.lrc||S.map(l=>[l.t,l.x]))),U=new Map((rec.lrc||[]).filter(l=>l[2]).map(l=>[l[0],l[2]])),E=[],N=S.map((l,i)=>{const t=T[i];if(l.g)return t+l.g;if(sync||!l.x)return t+span(t,T[i+1],l.x);
  const m=T[i+1]??1e9,k=kataKata(l.x).reduce((a,w)=>a+w.n,0)*v;E[i]=Math.max(t+.4,Math.min(m,U.has(l.t)?U.get(l.t)+off:t+k));return Math.max(E[i],Math.min(m,t+k*1.6))});
 const A=rec.tch&&!sync?letakChord(S.map((l,i)=>({t:T[i],e:E[i]??N[i],n:N[i],x:l.x})),rec.tch):null;
 S.forEach((l,i)=>{const t=T[i],n=N[i],c=A?A.o[i]:(l.c||[]).map(([p,k])=>[p,cp?shift(k,cp):k]);
  const W=Math.max(1,l.x.length),segs=[];if(!A)c.sort((a,b)=>a[0]-b[0]);if(!c.length||c[0][0]>0)segs.push({c:'',x:l.x.slice(0,c[0]?.[0]),t});
  c.forEach(([p,k,a],j)=>{const e=c[j+1]?.[0]??l.x.length;segs.push({c:k,x:l.x.slice(p,e)||'     ',t:a??(l.x?t+(n-t)*Math.min(.97,p/W):t+(n-t)*j/c.length)})});
  L.push({t,segs,sec:l.s||null,end:n})});
 if(A){const G=[];A.free.forEach(k=>{const g=G.at(-1),t=k[0];if(g&&g.length<4&&!L.some(l=>l.t>g[0].t&&l.t<=t))g.push({c:k[1],x:'      ',t});else G.push([{c:k[1],x:'      ',t}])});G.forEach(g=>L.push({t:g[0].t,segs:g,sec:null}));L.sort((a,b)=>a.t-b.t)}
 if(rec.ta&&!rec.tch&&!sync)cocokWaktu(L,rec.ta);
 const f=L.flatMap(l=>l.segs).find(g=>g.c),lastT=T.reduce((a,b)=>Math.max(a,b||0),0);
 return{id:rec.id,rec,title:rec.title,artist:rec.artist,src:rec.src,vid:rec.vid,fk:rec.fk,cap0:cp,sync,lines:L,mel:[],key:rec.key||(f?f.c.match(/^[A-G][#b]?m?(?!aj)/)[0]:null),dur:rec.dur||Math.max(rec.ld||0,lastT+8)||600};
}
const tulisan=rec=>rec.sheet||olah({...rec,cap0:0}).lines.map(l=>(l.sec?`[${l.sec}]\n`:'')+l.segs.map(g=>(g.c?`[${g.c}]`:'')+g.x).join('').trimEnd()).join('\n');
/* ---------- suara contoh ---------- */
let ac,out;const bufs={},live=new Set(),hush=()=>{live.forEach(s=>{try{s.stop()}catch{}});live.clear()},TUN=[40,45,50,55,59,64];
function audio(){if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=.5;const c=ac.createDynamicsCompressor();out.connect(c);c.connect(ac.destination)}catch{ac=null}}ac?.resume?.().catch(()=>{})}
function pluck(n,when,v){if(!ac)return;const sr=ac.sampleRate;
 if(!bufs[n]){const b=ac.createBuffer(1,sr*1.8|0,sr),d=b.getChannelData(0),P=Math.round(sr/(440*2**((n-69)/12)));let p=0;for(let i=0;i<P;i++){p=.5*p+.5*(Math.random()*2-1);d[i]=p}for(let i=P;i<d.length;i++)d[i]=.4985*(d[i-P]+d[i-P+1]);for(let i=0;i<d.length;i++)d[i]*=Math.min(1,(d.length-i)/4000);bufs[n]=b}
 const s=ac.createBufferSource(),g=ac.createGain();s.buffer=bufs[n];g.gain.value=v;s.connect(g);g.connect(out);s.start(Math.max(ac.currentTime,when));live.add(s);s.onended=()=>live.delete(s)}
const strum=(c,when,v,cp=0)=>{const s=shape(c);s&&s.f.forEach((f,i)=>f>=0&&pluck(TUN[i]+f+cp,when+i*.014,v))};
/* ---------- pemutar ---------- */
let song,flat=[],ev=[],pos=0,playing=false,last=0,evi=0,rate=1,key=0,cap=0,cur=-2,cln=-2,secsArr=[],view='play';
const disp=c=>shift(c,key-cap),nameK=k=>flat[k]?disp(flat[k].c):'';
const eng=()=>media?'au':'jam',sesi=new Map(); // sesi: file yang dipilih kali ini, hanya dirujuk selama halaman terbuka
function durasi(d){ // durasi asli dipakai untuk memilih versi lirik yang paling pas
 if(!d||!isFinite(d))return;song.dur=d;$('pos').max=d;const r=song.rec;if(!r||Math.abs((r.dur||0)-d)<.5)return;r.dur=d;
 if(r.cands?.length>1&&!r.fix&&!r.sheet&&!r.off){const b=r.cands.reduce((a,x)=>x.y&&x.d&&Math.abs(x.d-d)<Math.abs((a?.d??1e9)-d)-2?x:a,{d:r.ld});if(b.y){pakaiLirik(r,b);keep();return muat(r,true)}}
 keep();if(secsArr.length)secsArr.at(-1).e=d}
/* file audio */
const au=new Audio();au.preload='auto';let media=false;
au.onended=()=>{if(media){pos=song.dur;stop();paint()}};
au.onloadedmetadata=()=>{if(media){durasi(au.duration);au.playbackRate=rate;paint()}};
au.onerror=()=>{if(media){media=false;stop()}};
async function attach(s){media=false;au.pause();if(au.src){URL.revokeObjectURL(au.src);au.removeAttribute('src')}const f=s.rec&&sesi.get(s.id);if(!f&&(s.src!=='mp'||s.rec?.nf))return;
 const b=f||await getF(s.fk);if(song!==s||!b)return;media=true;au.src=URL.createObjectURL(b);au.defaultPlaybackRate=au.playbackRate=rate;info()}
function berkas(){const r=song.rec,b=$('sfb');b.hidden=!r||r.src!=='mp'||!!r.nf;b.textContent='Hapus file lagu'+(r?.mb?` (${(r.mb/1048576).toFixed(1).replace('.',',')} MB)`:'')}
$('sfb').onclick=async()=>{const r=song.rec;stop();await buangF(r.fk);ram.delete(r.fk);r.nf=1;sesi.delete(r.id);keep();attach(song);berkas();$('sfm').textContent='File lagu dihapus. Chord dan liriknya tetap tersimpan.'};
const muat=(rec,same)=>load(olah(rec),same);
function load(s,same){
 const p=pos,run=playing;if(!same){stop();selesaiMic()}song=s;if(!same){pos=0;key=0;cap=s.cap0||0;mem.last=s.id;keep();attach(s)}
 flat=s.sync?[]:s.lines.flatMap((l,i)=>l.segs.filter(g=>g.c).map(g=>({c:g.c,t:g.t,i})));
 ev=s.mel.map(([t,n])=>({t,n}));if(s.bpm)flat.forEach((f,i)=>{const end=flat[i+1]?.t??f.t+2;for(let t=f.t,k=0;t<end-.05;t+=60/s.bpm,k++)ev.push({t,c:f.c,v:k?.12:.24})});ev.sort((a,b)=>a.t-b.t);
 secsArr=[];if(!s.sync)s.lines.forEach(l=>{if(l.sec)secsArr.push({n:l.sec,t:l.t})});if(secsArr.length)secsArr[0].t=Math.min(secsArr[0].t,s.lines[0].t);secsArr.forEach((x,i)=>x.e=secsArr[i+1]?.t??s.dur);
 $('ti').textContent=s.title;$('ar').textContent=s.artist||'';$('pos').max=s.dur;
 $('loop').innerHTML='<option value="">Tidak diulang</option>'+secsArr.map((x,i)=>`<option value="${i}">${esc(x.n)}${secsArr.filter(y=>y.n===x.n).length>1?' ke-'+secsArr.slice(0,i+1).filter(y=>y.n===x.n).length:''}</option>`).join('');$('loop').disabled=!secsArr.length;
 $('secs').innerHTML=secsArr.map((x,i)=>`<button data-i="${i}" style="flex:${Math.max(1,x.e-x.t)} 1 0">${esc(x.n)}</button>`).join('');
 document.querySelectorAll('.own').forEach(e=>e.hidden=!s.rec);
 if(s.rec){const o=s.rec.off||0;$('ofs').textContent=(o>0?'+':'')+o.toFixed(1)+' detik';$('here').disabled=$('o-').disabled=$('o+').disabled=s.sync;$('yto').hidden=!s.vid;$('yto').href='https://youtu.be/'+s.vid;$('ech').textContent=flat.length||s.rec.sheet?'Ubah chord':'Tempel chord'}$('sfm').textContent='';berkas();$('emic').hidden=!s.rec||s.src==='mp'||s.sync;$('eul').hidden=!s.rec||s.sync;
 show();chords();if(same){pos=p;playing=run;evi=ev.findIndex(x=>x.t>=pos);if(evi<0)evi=ev.length;paint()}
}
let note='',cari=null; // cari: lagu yang situs chordnya baru dibuka
const urlChord=r=>'https://www.google.com/search?q='+encodeURIComponent('site:chordtela.com chord '+r.title+' '+(r.artist||''));
function kabar(m,salah){note=m?{m,id:song.id,salah}:'';info()}
function info(){const r=song.rec,b=$('rd'),k=$('isi');let h='',f='';
 if(note&&note.id===song.id)h+=`<p>${esc(note.m)}</p>${note.salah?'<button data-a="ulang">Bukan lagu ini, cari lagi</button>':''}`;
 if(mic&&mic.id===song.id)f='<p id="mt"></p><button data-a="mics" class="btn">Selesai mendengarkan</button>';
 else if(baca&&baca.id===song.id)f='<p id="bt"></p>';
 else if(r&&!song.lines.length)h+='<p>Lirik lagu ini belum ditemukan.</p><button data-a="ly">Cari lirik</button><button data-a="ch">Tempel lirik dan chord</button>';
 else if(r&&!song.sync&&!flat.length)f=`<p>${cari===song.id?'Chord sudah disalin? Tekan Tempel chord.':'Chord lagu ini belum ada. Cari, salin teksnya, lalu tempel di sini.'}</p><a class="btn${cari===song.id?'':' uta'}" data-a="cari" href="${esc(urlChord(r))}" target="_blank" rel="noopener">Cari di Chordtela</a><button data-a="tempel"${cari===song.id?' class="uta"':''}>Tempel chord</button><label class="btn">Baca dari MP3<input type="file" class="pick" id="cmp" accept="audio/*,.mp3,.m4a"></label><button data-a="mic">Pakai mikrofon</button>`;
 else if(r&&!song.sync&&!playing&&pos<1&&!note)h+=eng()==='au'?'':'<p>Paling pas kalau lagunya diputar di sini. Filenya tidak disimpan. Bisa juga putar di tempat lain, lalu tekan Mulai.</p><label class="btn">Putar dari MP3<input type="file" class="pick" id="putar" accept="audio/*,.mp3,.m4a"></label>';
 if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}b.hidden=!h;if(k.dataset.h!==f){k.dataset.h=f;k.innerHTML=f}k.hidden=!f;$('play').classList.toggle('is',!!f);micInfo();bacaInfo()}
const aksi=x=>{const a=x.target.dataset.a,r=song.rec;if(a==='cari'){cari=song.id;setTimeout(info,300)}if(a==='tempel')tempelChord();if(a==='ulang'){r.sheet='';r.lines=r.lrc?r.lrc.map(([t,s])=>({t,x:s})):r.lines;delete r.key;r.cap0=0;cap=0;keep();note='';muat(r,true);info()}if(a==='ch')bukaSheet();if(a==='mic')mulaiMic();if(a==='mics')selesaiMic();if(a==='ly')gantiLirik()};
$('rd').onclick=$('isi').onclick=aksi;
$('rd').onchange=x=>{const f=x.target.files?.[0],r=song.rec;x.target.value='';if(!f)return;if(r.fn===f.name&&r.fz===f.size&&(r.tch||r.ta)&&r.lrc?.some(l=>l[2])){sesi.set(r.id,f);attach(song)}else chordDariFile(f)};
$('isi').onchange=x=>{const f=x.target.files?.[0];x.target.value='';if(f)chordDariFile(f)};
/* teks salinan: buang link dan tanda kutip yang ditambahkan browser saat membagikan */
const bersih=t=>t.replace(/https?:\/\/\S+/g,'').replace(/^\s*["“]/,'').replace(/["”]\s*$/,''),adaChord=t=>parse(t).filter(p=>/\[/.test(p.src)).length>1;
function pasangTeks(r,t){const h=pasangChord(r,t);if(!h.ok)return h;delete r.key;cari=null;keep();view='play';muat(r);go('play');if(!h.sync)kabar(`Chord terpasang. ${h.hit} dari ${h.words} baris cocok dengan lirik.`,true);return h}
async function tempelChord(){const r=song.rec;let t='';try{t=await navigator.clipboard.readText()}catch{}if(song.rec!==r)return;t=bersih(t);
 if(!t.trim()){bukaSheet();$('ex').value='';$('ex').focus();$('shm').textContent='Tempel teks chordnya di kotak ini. Browser belum mengizinkan Gitaran membaca salinan.';return}
 if(!adaChord(t)){kabar('Yang disalin belum berisi chord. Salin teks lirik beserta chord di atasnya, lalu coba lagi.');return}
 const h=pasangTeks(r,t);if(!h.ok){bukaSheet();$('ex').value=t;$('shm').textContent=h.msg;$('shf').hidden=!h.beda}}
let baca=null;const bacaInfo=()=>{const e=$('bt');if(e&&baca)e.textContent=`Membaca chord dari file… ${baca.p}%`};
async function chordDariFile(f){if(baca)return;stop();const s=song.rec,m=baca={id:s.id,p:0};note='';info();let r;
 try{r=await bacaLagu(f,p=>{m.p=p*100|0;bacaInfo()},s)}catch{}
 baca=null;if(!byId(s.id))return;if(!r?.tch){info();return song.id===s.id&&kabar(r?'Chord tidak terbaca dari file ini.':'File ini tidak bisa dibuka. Coba file MP3 lain.')}
 await perbarui(s,r,f);keep();if(song.id===s.id){muat(s);kabar(hasilBaca(r.pas?s:{...s,pas:0}))}}
function chords(){
 let k=0;const M=song.sync?song.rec.lines.findIndex(l=>l.t==null):-1;
 $('lyr').innerHTML=song.lines.map((l,i)=>(l.sec?`<h2>${esc(l.sec)}</h2>`:'')+`<div class="ln" data-i="${i}">`+l.segs.map(g=>`<span class="sg">${g.c?song.sync?`<b class="disp" style="color:var(--chord);font-size:.72em">${esc(disp(g.c))}</b>`:`<button data-k="${k}">${esc(nameK(k++))}</button>`:flat.length||song.sync&&l.segs.some(z=>z.c)?'<i></i>':''}<span>${esc(g.x)||' '}</span></span>`).join('')+'</div>').join('');
 $('key').textContent=song.key?shift(song.key,key):'–';$('capo').textContent=cap||'Tanpa';
 $('hint').textContent=!flat.length?'':key?`Lagunya tetap di nada ${song.key}, jadi chord ini tidak cocok dengan rekamannya. Cocok untuk main sendiri.`:cap?`Jepit capo di fret ${cap}. Bentuk chord berubah, nadanya tetap sama dengan lagu.`:'Chord cocok dengan nada asli lagu.';
 $('tb').hidden=!song.sync;if(song.sync){const n=song.rec.lines.length;$('tbt').textContent=`Tekan tombol setiap kali baris baru mulai dinyanyikan. ${M} dari ${n} baris.`;$('undo').disabled=!M}
 cur=cln=-2;info();paint();
}
function draw(el,s,W,H,small,name){
 el.setAttribute('aria-label',s?'Posisi jari '+name:'Belum ada diagram');
 if(!s){el.innerHTML=name?`<text x="${W/2}" y="${H/2}" fill="#fff" text-anchor="middle" font-size="15">${small?'Belum ada':'Diagram chord ini belum ada'}</text>`:'';return}
 const mx=Math.max(...s.f),base=mx>5?Math.min(...s.f.filter(f=>f>0)):1,n=small?4:5;let h='';
 if(small){ // tegak, senar 6 di kiri
  const b2=mx>4?Math.min(...s.f.filter(f=>f>0)):1,x=i=>17+i*16,y=f=>18+f*23;
  h+=`<rect x="17" y="18" width="80" height="92" fill="#3b2019"/>`;
  for(let f=0;f<=4;f++)h+=`<path d="M17 ${y(f)}h80" stroke="#e3cd98" stroke-width="${f||b2>1?1.5:5}"/>`;
  for(let i=0;i<6;i++){h+=`<path d="M${x(i)} 18v92" stroke="#f8ece6"/>`;const f=s.f[i];if(f<1)h+=`<text x="${x(i)}" y="12" text-anchor="middle" font-size="13" fill="#fff">${f?'×':'○'}</text>`;else h+=`<circle cx="${x(i)}" cy="${y(f-b2+.5)}" r="7" fill="#fff"/>`}
  if(b2>1)h+=`<text x="12" y="34" text-anchor="end" font-size="13" fill="#fff">${b2}</text>`;
 }else{ // mendatar diputar 180: nut di kanan, senar 6 di atas, fret naik ke kiri
  const l=34,w=W-l-2,T=6,B=H-24,gp=(B-T)/6,y=i=>T+gp*(i+.5),fw=w/n,x=f=>W-l-f*fw,r=Math.min(15,gp*.52);
  h+=`<rect x="2" y="${T}" width="${w}" height="${B-T}" rx="3" fill="#3b2019"/>`;
  for(let f=1;f<=n;f++){const a=f+base-1;if([3,5,7,9].includes(a))h+=`<circle cx="${x(f-.5)}" cy="${(T+B)/2}" r="6" fill="#7a5548"/>`;h+=`<path d="M${x(f)} ${T}V${B}" stroke="#e3cd98" stroke-width="3"/><text x="${x(f-.5)}" y="${H-5}" text-anchor="middle" font-size="14" fill="#fff">${a+cap}</text>`}
  h+=`<rect x="${W-l-(cap?8:4)}" y="${T-(cap?4:0)}" width="${cap?14:7}" height="${B-T+(cap?8:0)}" rx="3" fill="${cap?'#22130f':'#f8ece6'}"/>`;
  if(cap)h+=`<text x="${W-2}" y="${H-5}" text-anchor="end" font-size="13" fill="#fff">Capo ${cap}</text>`;
  for(let i=0;i<6;i++){h+=`<path d="M2 ${y(i)}H${W-l}" stroke="#f3e6df" stroke-width="${3-i*.4}"/>`;if(s.f[i]<1)h+=`<text x="${W-13}" y="${y(i)+6}" text-anchor="middle" font-size="18" fill="#fff">${s.f[i]?'×':'○'}</text>`}
  if(s.bar){const fr=s.f.map((f,i)=>f===s.bar?i:-1).filter(i=>i>=0),a=fr[0],b=fr.at(-1),X=x(s.bar-base+.5);h+=`<rect x="${X-r}" y="${y(a)-r}" width="${2*r}" height="${y(b)-y(a)+2*r}" rx="${r}" fill="#fff"/><text x="${X}" y="${(y(a)+y(b))/2+6}" text-anchor="middle" font-size="17" font-weight="700" fill="#22130f">1</text>`}
  s.f.forEach((f,i)=>{if(f<1||s.bar&&f===s.bar)return;const X=x(f-base+.5);h+=`<circle cx="${X}" cy="${y(i)}" r="${r}" fill="#fff"/><text x="${X}" y="${y(i)+6}" text-anchor="middle" font-size="17" font-weight="700" fill="#22130f">${s.g[i]}</text>`});
 }
 el.innerHTML=h;
}
const fmt=t=>(t/60|0)+':'+String(t%60|0).padStart(2,'0');

function paint(){
 const s=song;$('pos').value=pos;$('pos').setAttribute('aria-valuetext',fmt(pos));$('tm').textContent=fmt(pos)+' / '+fmt(s.dur);
 if(!s.lines.length)return;
 let l=-1;
 if(s.sync){l=s.rec.lines.findIndex(x=>x.t==null);$('tap').textContent=playing?'Tandai baris ini':'Putar lagu'}
 else{
  let i=-1;while(i+1<flat.length&&flat[i+1].t<=pos+.02)i++;
  if(i!==cur){cur=i;const ci=Math.max(i,0),nm=nameK(ci),mn=nameK(ci+1);
   $('now').textContent=nm;draw($('fb'),shape(nm),$('fb').clientWidth||600,$('fb').clientHeight||150,false,nm);$('nn').textContent=mn||'Selesai';draw($('mini'),shape(mn),112,112,true,mn);
   $('lyr').querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('on',+b.dataset.k===i))}
  const n=flat[i+1],w=n?n.t-pos:0;$('cnt').textContent=!flat.length?'':!n?'Chord terakhir':i<0?'Mulai dengan chord ini':`${disp(n.c)} dalam ${Math.max(1,Math.ceil(w*(s.bpm||60)/60-.05))} ${s.bpm?'ketukan':'detik'}`;
  while(l+1<s.lines.length&&s.lines[l+1].t<=pos+.05)l++;
 }
 if(l!==cln){const jump=cln===-2;cln=l;$('lyr').querySelectorAll('.ln').forEach(d=>{const a=+d.dataset.i===Math.max(l,0);d.classList.toggle('on',a);if(a)$('lyr').scrollTo({top:l<1?0:d.offsetTop-$('lyr').clientHeight*.3,behavior:jump||calm.matches?'instant':'smooth'})})}
 if(!s.sync){const S=s.lines[Math.max(l,0)],sp=$('lyr').querySelectorAll('.ln.on .sg>span'),end=S.end??Math.min(s.lines[l+1]?.t??s.dur,S.t+12);S.segs.forEach((g,k)=>{const z=Math.min(S.segs[k+1]?.t??end,Math.max(end,g.t+.1));const y=Math.max(g.t,S.t);sp[k]?.style.setProperty('--p',Math.max(0,Math.min(1,(pos-y)/Math.max(.1,z-y)))*100+'%')})}
 $('secs').querySelectorAll('button').forEach((b,k)=>b.classList.toggle('on',pos>=secsArr[k].t&&pos<secsArr[k].e));
}
function seek(t){pos=Math.max(0,Math.min(t,song.dur));if(media)au.currentTime=pos;hush();evi=ev.findIndex(x=>x.t>=pos-.03);if(evi<0)evi=ev.length;paint()}
const IC={p:'<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8z"/></svg>',s:'<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>'};

const icon=()=>{$('pp').innerHTML=playing?IC.s:IC.p;$('pp').setAttribute('aria-label',playing?'Jeda':'Mulai')};
/* layar tetap menyala selama lagu diputar */
let lock=null,wkErr='';
async function awake(){
 if(playing&&!lock&&!document.hidden){
  if(!navigator.wakeLock)wkErr='Browser ini belum mendukung layar tetap menyala.';
  else try{const l=await navigator.wakeLock.request('screen');wkErr='';if(!playing||lock)l.release();else{lock=l;l.onrelease=()=>{if(lock===l)lock=null;wk()}}}catch{wkErr='Layar tidak bisa dijaga menyala. Periksa mode hemat baterai.'}
 }else if(!playing&&lock){const l=lock;lock=null;l.release().catch(()=>{})}
 wk();
}
const wk=()=>{$('wk').textContent=playing?lock?'Layar dijaga tetap menyala.':wkErr:wkErr||'Layar dijaga tetap menyala selama lagu diputar.'};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)awake()});

function stop(){playing=false;if(media)au.pause();hush();icon();awake()}
function start(){const e=eng();
 if(note)kabar('');if(song.bpm)audio();if(pos>=song.dur-.1)pos=0;playing=true;last=performance.now();seek(pos);if(e==='au')au.play().catch(()=>stop());icon();awake();info()}
function tick(){
 if(!playing)return;const e=eng(),now=performance.now();
 if(e==='au')pos=au.currentTime;else pos+=Math.min((now-last)/1000,1)*rate;last=now;
 const lp=$('loop').value;if(lp!==''&&secsArr[lp]&&(pos>=secsArr[lp].e||pos<secsArr[lp].t-.5))return seek(secsArr[lp].t);
 while(evi<ev.length&&ev[evi].t<pos+.12*rate){const x=ev[evi++],w=ac?ac.currentTime+Math.max(0,(x.t-pos)/rate):0;x.n?pluck(x.n,w,.5):strum(x.c,w,x.v)}
 if(e==='jam'&&!song.sync&&pos>=song.dur){pos=song.dur;stop();selesaiMic()}
 paint();
}
setInterval(tick,40);
$('pp').onclick=()=>{playing?stop():start()};
$('rs').onclick=()=>seek($('loop').value!==''?secsArr[$('loop').value].t:0);
$('pos').oninput=x=>seek(+x.target.value);
$('secs').onclick=x=>{const b=x.target.closest('button');if(b){if($('loop').value!=='')$('loop').value=b.dataset.i;seek(secsArr[b.dataset.i].t)}};
$('loop').onchange=()=>{if($('loop').value!=='')seek(secsArr[$('loop').value].t)};
$('lyr').onclick=x=>{if(song.sync)return;const b=x.target.closest('[data-k]'),l=x.target.closest('.ln');if(b){const f=flat[b.dataset.k];seek(f.t);if(!playing){audio();strum(disp(f.c),ac?ac.currentTime:0,.4,cap)}}else if(l)seek(song.lines[l.dataset.i].t)};
/* mencocokkan waktu sendiri */
$('tap').onclick=()=>{if(!playing)return start();const L=song.rec.lines,i=L.findIndex(l=>l.t==null);if(i<0)return;L[i].t=+Math.max(pos,i?L[i-1].t+.1:0).toFixed(2);keep();if(i===L.length-1){muat(song.rec,true);kabar('');return}muat(song.rec,true)};
$('undo').onclick=()=>{const L=song.rec.lines,i=L.findIndex(l=>l.t==null);if(i<1)return;const t=L[i-1].t;L[i-1].t=null;keep();muat(song.rec,true);seek(Math.max(0,t-3))};
/* geser waktu */
const geser=o=>{song.rec.off=Math.round(o*10)/10;keep();muat(song.rec,true)};
$('o-').onclick=()=>geser((song.rec.off||0)-.5);$('o+').onclick=()=>geser((song.rec.off||0)+.5);
$('here').onclick=()=>{const f=song.rec.lines.find(l=>l.x);if(f)geser(pos-f.t)};
$('k-').onclick=()=>{key=key<=-6?5:key-1;chords()};$('k+').onclick=()=>{key=key>=6?-5:key+1;chords()};
$('c-').onclick=()=>{cap=Math.max(0,cap-1);chords()};$('c+').onclick=()=>{cap=Math.min(9,cap+1);chords()};
$('easy').onclick=()=>{if(!flat.length)return;const u=[...new Set(flat.map(f=>f.c))];let best=0,bs=99;for(let c=0;c<=7;c++){const s=u.reduce((a,x)=>{const p=shape(shift(x,key-c));return a+(p?p.bar?3:0:2)},0)+c*.1;if(s<bs){bs=s;best=c}}const same=best===cap;cap=best;chords();if(same)$('hint').textContent=cap?`Capo ${cap} sudah yang termudah.`:'Tanpa capo sudah yang termudah untuk lagu ini.'};
const rates=()=>$('rate').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.r===rate));
$('rate').onclick=x=>{const b=x.target.closest('button');if(b){rate=+b.dataset.r;au.playbackRate=rate;rates()}};
/* tampilan */
const size=()=>{const z=mem.fz||(innerWidth<900?24:44);$('lyr').style.setProperty('--fs',z+'px');$('fsz').textContent=z;$('fz').value=z};
const setF=z=>{mem.fz=Math.max(16,Math.min(72,z));keep();size();cln=-2;paint()};
$('f-').onclick=()=>setF(+$('fz').value-2);$('f+').onclick=()=>setF(+$('fz').value+2);$('fz').oninput=()=>setF(+$('fz').value);
function show(){const g=mem.dg!==false;
 for(const[k,o]of[['dg',g],['sf',mem.sf===true]])document.querySelectorAll(`[data-sw=${k}]`).forEach(b=>b.setAttribute('aria-checked',o));
 $('play').classList.toggle('dg',g&&!song.sync&&flat.length>0);$('play').classList.toggle('sy',!!song.sync);
 $('neck').hidden=!g||song.sync||!flat.length;cur=cln=-2}
document.querySelectorAll('[data-sw]').forEach(b=>b.onclick=()=>{const k=b.dataset.sw;mem[k]=k==='sf'?mem.sf!==true:mem[k]===false;keep();show();info();paint()});
const tema=()=>{const t=mem.tema||'';t?document.documentElement.dataset.tema=t:delete document.documentElement.dataset.tema;$('tema').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t))};
$('tema').onclick=x=>{const b=x.target.closest('button');if(b){mem.tema=b.dataset.t;keep();tema()}};
const panel=o=>{if(o===$('set').open)return;o?$('set').show():$('set').close();$('atur').setAttribute('aria-expanded',o)};
$('shut').onclick=()=>{panel(false);$('atur').focus()};$('atur').onclick=()=>panel(!$('set').open);
$('ech').onclick=()=>bukaSheet();$('emic').onclick=()=>{panel(false);mulaiMic()};$('ely').onclick=()=>gantiLirik();
/* ---------- koleksi ---------- */
let del=null;const ASAL={mp:'Chord dari MP3'};
function list(){const f=norm($('find').value),r=[...mem.songs].reverse().map(s=>({id:s.id,t:s.title,a:s.artist,i:ASAL[s.src],m:1,c:(s.lines||[]).some(l=>l.c?.length)||s.tch})).concat([AULD,GRACE].map(s=>({id:s.id,t:s.title,a:s.artist,i:'Lagu contoh',c:1}))).filter(s=>norm(s.t+' '+s.a).includes(f));$('none').hidden=r.length>0;
 $('songs').innerHTML=r.map(s=>`<li><div><h2>${esc(s.t)}</h2><p>${esc(s.a||'')}</p><p>${[s.i,s.c?'':'Belum ada chord'].filter(Boolean).join(', ')}</p></div><span class="act">${s.m?`<button data-d="${s.id}">${del===s.id?'Ya, hapus':'Hapus'}</button>`:''}<button class="main" data-o="${s.id}">Buka</button></span></li>`).join('')}
$('find').oninput=()=>{del=null;list()};
const bukaLagu=id=>{const r=byId(id);view='play';r?muat(r):load(id==='grace'?GRACE:AULD);go('play')};
$('songs').onclick=x=>{const d=x.target.dataset;if(d.o)bukaLagu(d.o);else if(d.d){if(del===d.d){delF(byId(d.d)?.fk);mem.songs=mem.songs.filter(s=>s.id!==d.d);if(song.id===d.d)load(AULD);del=null;keep()}else del=d.d;list()}};
/* ---------- tambah lagu ---------- */
let asal='mn',hasil=[],job=0,untuk=null;
const say=m=>{$('say').textContent=m};
function awalTambah(){job++;titipan='';kirimLink=false;untuk=null;asal='mn';hasil=[];$('q').value='';$('res').innerHTML='';$('own').hidden=true;$('from2').hidden=false;$('at').textContent='Tambah lagu';$('ad').textContent='Ketik judul lalu pilih lagunya. Lirik berwaktu diambil otomatis.';say('')}
let wait;$('q').oninput=()=>{clearTimeout(wait);const v=$('q').value.trim();if(ytId(v)&&!isAudio(v))return masuk(v);wait=setTimeout(()=>masuk(v),600)};
$('q').onkeydown=x=>{if(x.key==='Enter'){clearTimeout(wait);masuk($('q').value.trim())}};
$('paste').onclick=async()=>{try{const t=(await navigator.clipboard.readText()).trim();if(!t)return say('Belum ada yang disalin.');$('q').value=t;clearTimeout(wait);masuk(t)}catch{say('Browser ini tidak mengizinkan tombol Tempel. Tekan lama di kotak, lalu pilih Tempel.');$('q').focus()}};
async function masuk(v){
 const j=++job;$('own').hidden=true;if(v.length<2){$('res').innerHTML='';return say('')}
 const y=ytId(v);if(y&&!untuk)return dariYoutube(y);
 if(!untuk&&isAudio(v))return dariLink(v);
 if(isUrl(v)){$('res').innerHTML='';return say('Link ini belum bisa dibaca. Ketik saja judul lagunya.')}
 say('Mencari lirik…');
 try{const r=await cariLirik({q:v});if(j!==job)return;hasil=r.sort((a,b)=>!!b.syncedLyrics-!!a.syncedLyrics).slice(0,15);
  $('res').innerHTML=hasil.map((x,i)=>`<li><button data-i="${i}"><span><b>${esc(x.trackName)}</b>${esc(x.artistName)}</span><em>${x.duration?fmt(x.duration):''}${x.syncedLyrics?'':', tanpa waktu'}</em></button></li>`).join('');$('own').hidden=false;say(hasil.length?(kirimLink?'Yang dibagikan baru link halamannya. Pilih lagunya, lalu salin teks chordnya dari situs itu.':'Pilih lagunya.'):'Lirik tidak ditemukan. Coba tambah nama penyanyi, atau tulis sendiri.')}
 catch{if(j===job){$('res').innerHTML='';$('own').hidden=false;say('Pencarian lirik gagal. Periksa koneksi internet, lalu coba lagi.')}}
}
let urutan=0;const kode=()=>Date.now().toString(36)+(urutan++).toString(36);
const baru=o=>({id:'g'+kode(),made:Date.now(),off:0,lines:[],...o});
function simpan(r){if(!byId(r.id))mem.songs.push(r);if(!keep())kabar('Penyimpanan browser penuh. Hapus beberapa lagu.');note='';view='play';muat(r);go('play')}
let titipan='',kirimLink=false;
$('res').onclick=x=>{const b=x.target.closest('button');if(!b)return;const h=ringkas(hasil[b.dataset.i]);
 if(untuk){const r=byId(untuk);if(!r)return;r.fix=1;r.off=0;delete r.cands;pakaiLirik(r,h);keep();view='play';muat(r);go('play');return}
 const r=baru({title:h.n,artist:h.a,src:asal,cands:null});pakaiLirik(r,h);simpan(r);if(titipan){const t=titipan;titipan='';const g=pasangTeks(r,t);if(!g.ok){bukaSheet();$('ex').value=t;$('shm').textContent=g.msg;$('shf').hidden=!g.beda}}};
$('tulis').onclick=()=>{let r=untuk&&byId(untuk);if(!r){r=baru({title:isUrl($('q').value)?'Lagu baru':$('q').value.trim()||'Lagu baru',artist:'',src:asal});mem.songs.push(r);keep()}r.lrc=null;view='play';muat(r);bukaSheet()};
function gantiLirik(){const r=song.rec;stop();go('add');untuk=r.id;$('from2').hidden=true;$('at').textContent='Ganti lirik';$('ad').textContent=`Pilih lirik yang paling cocok untuk ${r.title}.`;$('q').value=(r.title+' '+(r.artist||'')).trim();masuk($('q').value)}
async function infoVideo(id){ // judul dan kanal video, tanpa kunci API
 try{const c=new AbortController();setTimeout(()=>c.abort(),7000);const r=await fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent('https://www.youtube.com/watch?v='+id),{signal:c.signal});if(r.ok){const d=await r.json();return{t:d.title,c:d.author_name||''}}if([400,401,403,404].includes(r.status))return{no:1}}catch{}return null}
async function dariYoutube(id,judul){
 const j=++job,ada=mem.songs.find(s=>s.vid===id);if(ada){bukaLagu(ada.id);return}
 $('res').innerHTML='';say('Membaca video…');const v=await infoVideo(id);if(j!==job)return;
 
 const t=v?cleanTitle(v.t,v.c):judul?cleanTitle(judul):null;if(!t){const r=baru({title:'Video YouTube',artist:'',src:'yt',vid:id});simpan(r);kabar('Judul video tidak terbaca. Tekan Cari lirik dan ketik judulnya.');return}
 say(`Mencari lirik ${t.title}…`);let L=[],putus=false;try{L=await lirikUntuk(t)}catch{putus=true}if(j!==job)return;
 const r=baru({title:t.title,artist:t.artist,src:'yt',vid:id});
 if(L.length){r.cands=L.slice(0,5).map(ringkas);pakaiLirik(r,r.cands[0]);r.title=r.cands[0].n;r.artist=r.cands[0].a}
 simpan(r);if(putus)kabar('Pencarian lirik gagal karena koneksi. Tekan Cari lirik untuk mencoba lagi.')}
/* file MP3 */
function tagId3(buf){ // judul dan penyanyi dari label di dalam file MP3
 const b=new Uint8Array(buf),o={};if(b.length<20||b[0]!==73||b[1]!==68||b[2]!==51)return o;
 const v=b[3],sy=i=>(b[i]&127)<<21|(b[i+1]&127)<<14|(b[i+2]&127)<<7|b[i+3]&127,be=(i,n)=>{let x=0;for(let k=0;k<n;k++)x=x*256+b[i+k];return x},end=Math.min(b.length,10+sy(6)),h=v===2?6:10;let i=10;
 if(b[5]&64&&v>2)i+=v===4?sy(10):be(10,4)+4;
 while(i+h<end&&b[i]){const id=String.fromCharCode(...b.subarray(i,i+(v===2?3:4))),n=v===2?be(i+3,3):v===4?sy(i+4):be(i+4,4);if(n<=0||i+h+n>end)break;
  const k={TIT2:'title',TT2:'title',TPE1:'artist',TP1:'artist'}[id];if(k&&n>1){const e=b[i+h],d=b.subarray(i+h+1,i+h+n);try{o[k]=new TextDecoder(e===0?'windows-1252':e===3?'utf-8':e===2?'utf-16be':d[0]===254?'utf-16be':'utf-16le').decode(d).replace(/^\uFEFF/,'').split('\0')[0].trim()}catch{}}
  i+=h+n}
 return o}
$('emp').onchange=x=>{const f=x.target.files[0];x.target.value='';$('shut').click();if(f)chordDariFile(f)};
$('file').onchange=x=>{const f=x.target.files[0];x.target.value='';if(f)dariFile(f)};
const namaLagu=f=>cleanTitle(f.name.replace(/\.\w+$/,'').replace(/_/g,' ').replace(/^\d+[\s.-]+/,'').trim());
async function bacaLagu(f,kabari,untukLagu){ // file audio -> catatan lagu; null kalau tidak bisa dibuka
 const t=namaLagu(f);let a=null,c=null,J=null,L=[],s=untukLagu;
 try{const isi=await f.arrayBuffer(),g=tagId3(isi);if(g.title){t.title=cleanTitle(g.title).title;if(/ [-–] /.test(g.title)&&!g.artist)Object.assign(t,cleanTitle(g.title))}if(g.artist)t.artist=g.artist;
  s=s||punya(t);if(s){t.title=s.title;t.artist=s.artist}
  a=await buka(isi);kabari(0);[c,L]=await Promise.all([bacaChord(a.data,a.sr,kabari),s?.fix&&s.lrc?[]:lirikUntuk({...t,dur:a.dur}).catch(()=>[])]);J=await jejakVokal(a.data,a.sd,a.sr)}catch{}
 if(!a)return null;const r=baru({title:t.title,artist:t.artist,src:'mp',fk:'f'+kode(),dur:a.dur,nf:mem.sf===true?0:1});
 if(L.length){pakaiLirik(r,ringkas(L[0]));if(!r.lrc)r.lines=[]}
 // pilih versi lirik yang waktunya paling cocok dengan suara penyanyi, lalu rapikan waktunya
 const K=s?.lrc?[{lrc:s.lrc.map(l=>l.slice(0,2)),ld:s.ld}]:[];if(!s?.fix)for(const x of L.slice(0,8))if(x.syncedLyrics)K.push({lrc:bacaLrc(x.syncedLyrics),ld:x.duration});
 let best=null;const lihat=new Set();if(J)for(const k of K){const id=k.lrc.map(l=>l[0]).join();if(!k.lrc.length||lihat.has(id))continue;lihat.add(id);const h=selaras(J,k.lrc);if(h?.lrc&&(!best||h.nilai>best.h.nilai+.02))best={k,h}}
 if(!best&&J&&r.lrc)r.lrc=ujung(J,r.lrc);if(best){r.lrc=ujung(J,best.h.lrc);r.ld=best.k.ld;r.lines=r.lrc.map(([t,x])=>({t,x}));r.pas=1}
 if(c?.ch.length){r.tch=c.ch;r.key=c.key}return r}
/* lagu yang sudah ada di koleksi: chord dan waktu liriknya diperbarui, chord tempelan dipertahankan */
async function perbarui(s,r,f){
 if(r.pas||!s.lrc&&r.lrc){s.lrc=r.lrc;s.ld=r.ld;s.off=0;s.lines=r.lines;if(r.pas)s.pas=1}
 if(s.sheet&&s.lrc){if(r.tch)s.ta=r.tch;delete s.tch;if(r.pas||!s.lines.some(l=>l.c))pasangChord(s,s.sheet)}
 else if(r.tch){s.tch=r.tch;s.key=r.key;s.sheet='';s.cap0=0;if(s.lrc)s.lines=s.lrc.map(([t,x])=>({t,x}))}
 s.dur=r.dur;s.fn=f.name;s.fz=f.size;sesi.set(s.id,f);let muat=true;if(!r.nf&&(s.src!=='mp'||s.nf)){Object.assign(s,{src:'mp',fk:r.fk,nf:0});muat=await titipF(s,f);if(!muat)s.nf=1}return muat}
const hasilBaca=r=>r.sheet?(r.pas?'Waktu lirik sudah disesuaikan dengan suara penyanyi di file ini. ':'')+'Chord yang Anda tempel tetap dipakai, waktunya mengikuti lagu ini.':r.pas?'Waktu lirik sudah disesuaikan dengan suara penyanyi di file ini. Chord dibaca otomatis, jadi bisa keliru.':r.lrc?'Chord dibaca otomatis, jadi bisa keliru. Waktu liriknya belum bisa dicocokkan dengan file ini. Kalau meleset, atur Geser waktu lirik di Atur.':'Chord dibaca otomatis dari file, jadi bisa keliru.';
async function dariFile(f){
 if(!/^audio\//.test(f.type)&&!AUDIO.test(f.name))return say('File itu bukan lagu. Pilih file MP3 atau M4A.');
 const j=++job;$('res').innerHTML='';say('Membuka file…');const r=await bacaLagu(f,p=>{if(j===job)say(`Membaca chord dan mencari lirik… ${p*100|0}%`)});
 if(j!==job)return;if(!r)return say('File ini tidak bisa dibuka. Coba file MP3 lain.');
 const s=punya(r);let ok;if(s){ok=await perbarui(s,r,f);simpan(s)}else{r.fn=f.name;r.fz=f.size;sesi.set(r.id,f);ok=await titipF(r,f);simpan(r)}kabar(hasilBaca(s||r));if(!ok)kabar('File ini tidak muat disimpan, jadi hanya chord dan liriknya yang tersimpan.')}
/* ---------- import dari perangkat ---------- */
const TEKS=/\.(txt|cho|chopro|chordpro|crd|pro)$/i,LRCF=/\.lrc$/i,dasar=f=>norm(f.name.replace(/\.\w+$/,'').replace(/_/g,' ').replace(/^\d+[\s.-]+/,''));
let imp=null;
async function isiTeks(f){const b=await f.arrayBuffer(),t=new TextDecoder().decode(b);return t.includes('\uFFFD')?new TextDecoder('windows-1252').decode(b):t}
function chordPro(t){const o={};const x=t.replace(/^\s*\{\s*([\w-]+)\s*:?\s*([^}]*)\}\s*$/gm,(m,k,v)=>{k=k.toLowerCase();v=v.trim();if(k==='title'||k==='t')o.title=v;else if(k==='artist'||k==='subtitle'||k==='st')o.artist=o.artist||v;else if(k==='capo')return'Capo '+v;else if(/^(soc|start_of_chorus)$/.test(k))return'Reff :';else if(/^(sov|start_of_verse)$/.test(k))return'Bait :';else if(/^(c|comment)$/.test(k)&&LBL.test(v))return v+' :';return''});return{...o,x}}
const punya=t=>mem.songs.find(s=>norm(s.title)===norm(t.title)&&(!t.artist||!s.artist||norm(s.artist)===norm(t.artist)));
const terisi=r=>!!(r.tch||r.sheet);
function akhir(r){return!r.lines.length?'Chord terisi, lirik tidak ditemukan':r.lines.some(l=>l.t==null)?'Waktu lirik perlu ditandai':terisi(r)?'Siap dimainkan':'Lirik terisi, chord belum ada'}
async function imporTeks(f,ada,dulu){ // teks chord, atau .lrc
 const isi=await isiTeks(f);
 if(LRCF.test(f.name)){const L=bacaLrc(isi);if(!L.some(l=>l[1]))return{m:'Tidak ada lirik berwaktu di file ini'};const g=n=>(isi.match(new RegExp('^\\s*\\['+n+':([^\\]]*)\\]','mi'))||[])[1]?.trim(),t=namaLagu(f);if(g('ti'))t.title=g('ti');if(g('ar'))t.artist=g('ar');
  const r=ada||punya(t)||baru({title:t.title,artist:t.artist,src:'mn'}),lama=r.sheet;if(dulu.get(r.id)?.l)return{r,m:'Sudah ada di koleksi'};r.lrc=L;r.fix=1;r.off=0;delete r.cands;r.lines=L.map(([a,x])=>({t:a,x}));if(lama){r.sheet='';pasangChord(r,lama)}return{r}}
 const p=chordPro(isi);if(!adaChord(p.x))return{m:'Tidak ada chord di file ini'};
 const t=namaLagu(f);if(p.title)t.title=p.title;if(p.artist)t.artist=p.artist;
 const r=ada||punya(t)||baru({title:t.title,artist:t.artist,src:'mn'});if(dulu.get(r.id)?.c||!ada&&terisi(r))return{r,m:'Sudah ada di koleksi'};
 if(r.lrc&&pasangChord(r,p.x).ok){delete r.key;return{r}}
 let L=[];if(!ada||!r.lrc)L=(await lirikUntuk(t).catch(()=>[])).filter(x=>x.syncedLyrics).slice(0,5);
 for(const x of L){const c={...r};delete c.tch;pakaiLirik(c,ringkas(x));if(pasangChord(c,p.x).ok){delete r.tch;delete r.key;Object.assign(r,c);return{r}}}
 if(ada)return{r,m:'Teks chord tidak cocok dengan lirik lagu ini'};
 pasangChord(r,p.x,true);delete r.key;return{r}}
async function impor(files){
 if(imp)return;const tipe=f=>AUDIO.test(f.name)||/^audio\//.test(f.type)?0:LRCF.test(f.name)?1:TEKS.test(f.name)?2:9,F=[...files].filter(f=>f.name[0]!=='.'),P=F.filter(f=>tipe(f)<9).sort((a,b)=>tipe(a)-tipe(b)||a.name.localeCompare(b.name)),lewat=F.length-P.length;
 if(!P.length){$('ims').textContent='Tidak ada file MP3, teks chord, atau lirik di pilihan itu.';$('iml').innerHTML='';return}
 const I=imp={stop:false,R:P.map(f=>({n:f.name,m:'Menunggu'}))},kena=new Map(),dulu=new Map(mem.songs.map(s=>[s.id,{c:terisi(s),l:!!s.lrc}]));let penuh=false,n=0;gambarImp();
 for(const[i,f]of P.entries()){const o=I.R[i];if(I.stop){o.m='Dilewati';continue}o.m='Membaca…';gambarImp(i);
  try{const d=dasar(f);if(tipe(f)===0){const s=mem.songs.find(s=>s.fn===f.name&&s.fz===f.size)||punya(namaLagu(f));
    if(s&&terisi(s)){o.m='Sudah ada di koleksi';o.id=s.id;kena.set(d,s)}
    else{const r=await bacaLagu(f,p=>{o.m=`Membaca chord dan lirik… ${p*100|0}%`;gambarImp(i)});if(!r)o.m='File tidak bisa dibuka';
     else if(s&&byId(s.id)){await perbarui(s,r,f);kena.set(d,s);o.id=s.id;o.m=akhir(s)} // lagu tanpa chord di koleksi dilengkapi, bukan digandakan
     else{r.fn=f.name;r.fz=f.size;const muat=await titipF(r,f);if(!muat)r.nf=1;mem.songs.push(r);kena.set(d,r);o.id=r.id;o.m=akhir(r)+(muat?'':', file lagunya tidak muat disimpan')}}}
   else{const h=await imporTeks(f,kena.get(d),dulu);if(h.r){if(!byId(h.r.id))mem.songs.push(h.r);kena.set(d,h.r);o.id=h.r.id}o.m=h.m||akhir(h.r)}
  }catch{o.m='File tidak bisa dibaca'}
  if(!keep()){penuh=true;I.stop=true}else n++;gambarImp(i);await nap(0)}
 const S=new Set(I.R.filter(o=>o.id).map(o=>o.id)).size;imp=null;I.beres=true;gambarImp(-1,I);
 $('ims').textContent=penuh?'Penyimpanan browser penuh. Hapus beberapa lagu, lalu import sisanya.':(I.stop?'Import dihentikan. ':'Import selesai. ')+`${S} lagu ada di koleksi.`+(lewat?` ${lewat} file lain dilewati karena bukan lagu atau teks chord.`:'');
 if(song&&byId(song.id)&&!playing){const r=byId(song.id);if(I.R.some(o=>o.id===r.id))muat(r)}}
function gambarImp(i=-1,I=imp){if(!I)return;const beres=I.R.filter(o=>!/^(Menunggu|Membaca)/.test(o.m)).length;$('imh').hidden=!!I.beres;$('imf').disabled=$('imd').disabled=!I.beres;for(const l of document.querySelectorAll('#imp label.btn'))l.classList.toggle('mati',!I.beres);
 if(!I.beres)$('ims').textContent=`Mengimport ${Math.min(beres+1,I.R.length)} dari ${I.R.length} file. Biarkan Gitaran tetap terbuka.`;
 const baris=o=>`<div><h2>${esc(o.n)}</h2><p>${esc(o.m)}</p></div>${o.id?`<button class="main" data-o="${o.id}">Buka</button>`:''}`,li=$('iml').children;
 if(i>=0&&li.length===I.R.length)li[i].innerHTML=baris(I.R[i]);else $('iml').innerHTML=I.R.map(o=>`<li>${baris(o)}</li>`).join('')}
$('imf').onchange=$('imd').onchange=x=>{const f=[...x.target.files];x.target.value='';if(f.length)impor(f)};
$('imh').onclick=()=>{if(imp){imp.stop=true;$('imh').hidden=true}};
$('iml').onclick=x=>{const d=x.target.dataset;if(d.o&&byId(d.o))bukaLagu(d.o)};
$('imdl').hidden=!('webkitdirectory'in $('imd'));
/* link langsung ke file lagu, untuk situs yang memang menyediakan unduhan */
const AUDIO=/\.(mp3|m4a|aac|ogg|wav|flac)$/i,isAudio=s=>{try{return isUrl(s)&&AUDIO.test(new URL(s.trim()).pathname)}catch{return false}};
async function dariLink(v){const j=++job,u=new URL(v.trim());$('res').innerHTML='';say('Mengunduh lagu…');let b;
 try{const c=new AbortController(),t=setTimeout(()=>c.abort(),120000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw 0;b=await r.blob()}finally{clearTimeout(t)}}
 catch{if(j===job)say('Situs itu tidak mengizinkan Gitaran mengambil filenya langsung. Unduh dulu lewat situsnya, lalu pilih File MP3.');return}
 if(j!==job)return;let n=u.pathname.split('/').pop();try{n=decodeURIComponent(n)}catch{}dariFile(new File([b],n,{type:b.type}))}
async function buka(buf){let b;const C=window.OfflineAudioContext||window.webkitOfflineAudioContext;for(const sr of[11025,22050,44100])try{b=await new C(1,1,sr).decodeAudioData(buf.slice(0));break}catch{}if(!b)throw 0;
 const k=Math.max(1,Math.round(b.sampleRate/11025)),n=b.length/k|0,o=new Float32Array(n),sd=b.numberOfChannels===2?new Float32Array(n):null;for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c),g=c?-.5:.5;for(let i=0;i<n;i++){let s2=0;for(let j=0;j<k;j++)s2+=d[i*k+j];s2/=k;o[i]+=s2/b.numberOfChannels;if(sd)sd[i]+=g*s2}}return{data:o,sd,sr:b.sampleRate/k,dur:b.duration}}
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}
 for(let m=2;m<=n;m<<=1){const h=m>>1,w=-2*Math.PI/m;for(let k=0;k<h;k++){const c=Math.cos(w*k),s2=Math.sin(w*k);for(let i=k;i<n;i+=m){const j=i+h,x=re[j]*c-im[j]*s2,y=re[j]*s2+im[j]*c;re[j]=re[i]-x;im[j]=im[i]-y;re[i]+=x;im[i]+=y}}}}
function irama(c,dur){ // c: detik pergantian chord. Hasil: fungsi jarak (detik) ke hitungan terdekat, atau null
 if(c.length<12)return null;const R=[],dek=c.map(t=>c.filter(u=>Math.abs(u-t)<=16));
 for(let P=.9;P<=4.2;P+=.004){let s=0;dek.forEach(w=>{let a=0,b=0;for(const u of w){const z=2*Math.PI*u/P;a+=Math.cos(z);b+=Math.sin(z)}s+=(a*a+b*b-w.length)/Math.max(1,w.length*(w.length-1))});R.push([P,s/c.length])}
 const m=Math.max(...R.map(r=>r[1]));if(m<.35)return null;const P=R.filter(r=>r[1]>=m*.85).at(-1)[0],top=R.filter(r=>Math.abs(r[0]-P)<.05).reduce((a,b)=>b[1]>a[1]?b:a)[0];
 return t=>{let a=0,b=0;for(const u of c){const w=Math.exp(-(((u-t)/12)**2)),z=2*Math.PI*u/top;a+=w*Math.cos(z);b+=w*Math.sin(z)}const f=Math.atan2(b,a)/2/Math.PI,q=t/top-f;return Math.abs(q-Math.round(q))*top}}
async function bacaChord(x,sr,prog){
 const W=8192,H=2048,F=Math.max(1,Math.ceil((x.length-W/2)/H)),win=Float32Array.from({length:W},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/W)),pk=[];let sx=0,sy2=0;
 for(let f=0;f<F;f++){ // puncak spektrum tiap potongan
  const re=new Float32Array(W),im=new Float32Array(W),o=f*H-W/2;for(let i=0;i<W;i++)re[i]=(x[o+i]||0)*win[i];fft(re,im);
  const lo=Math.ceil(38*W/sr),hi=Math.min(W/2-2,1600*W/sr|0),m=new Float32Array(hi+2);for(let i=lo-1;i<=hi+1;i++)m[i]=Math.hypot(re[i],im[i]);
  const L=[];for(let i=lo;i<=hi;i++)if(m[i]>m[i-1]&&m[i]>=m[i+1]&&m[i]>.5){const d=.5*(m[i-1]-m[i+1])/(m[i-1]-2*m[i]+m[i+1]||1),n=69+12*Math.log2((i+d)*sr/W/440),w=Math.sqrt(m[i]);L.push([n,w]);const a=2*Math.PI*n;sx+=w*Math.cos(a);sy2+=w*Math.sin(a)}
  pk.push(L);if(f%60===0){prog(f/F*.9);await nap(0)}
 }
 const tun=Math.atan2(sy2,sx)/(2*Math.PI); // selisih penalaan dari A=440
 const C=pk.map(L=>{const c=new Float32Array(12),b=new Float32Array(12);let e2=0;L.forEach(([n,w],i)=>{const v=n-tun,k=Math.round(v),z=w*Math.max(0,1-2.2*Math.abs(v-k)),p=mod(k);e2+=w;let q=0;for(let j=0;j<i&&q<w;j++)for(const h of[19.02,27.86])if(Math.abs(n-L[j][0]-h)<.35)q=Math.max(q,L[j][1]);const u=z*(1-.7*Math.min(1,q/w));c[p]+=u*(k>76?.5:1);if(k<52)b[p]+=u});const nc=Math.hypot(...c)||1,nb=Math.hypot(...b)||1;return{c:c.map(v=>v/nc),b:b.map(v=>v/nb),e:e2}});
 const es=C.map(q2=>q2.e).sort((a,b)=>a-b),quiet=es[es.length*.9|0]*.08;
 const T=[];for(let k=0;k<24;k++){const root=k%12,t=new Float32Array(12);[0,k<12?4:3,7].forEach((d,i)=>t[mod(root+d)]=[1,.9,.95][i]);const n=Math.hypot(...t);T.push(t.map(v=>v/n))}
 for(let k=0;k<12;k++){const t=new Float32Array(12);t[k]=.74;t[mod(k+7)]=.67;T.push(t)} // power chord: nada dasar dan kuin saja, umum di lagu rock
 const NK=36,KUIN=-.05,BAS=.3,PIN=.6;
 const run=(bonus,pg)=>{let v=new Float64Array(NK+1);const bt=[];C.forEach((q2,fi)=>{let bi=0;for(let k=1;k<=NK;k++)if(v[k]>v[bi])bi=k;const best=v[bi]-(pg?pg[fi]:PIN),n=new Float64Array(NK+1),from=new Uint8Array(NK+1);for(let k=0;k<=NK;k++){const stay=v[k]>=best;from[k]=stay?k:bi;let sc=0;if(k<NK){for(let p=0;p<12;p++)sc+=T[k][p]*q2.c[p];sc+=BAS*q2.b[k%12]+(k<24?bonus[k]:KUIN+bonus[k]);if(q2.e<=quiet)sc=0}else sc=q2.e<=quiet?1:.3;n[k]=(stay?v[k]:best)+sc}bt.push(from);v=n});let k=v.indexOf(Math.max(...v));const o=[];for(let f=C.length-1;f>=0;f--){o[f]=k;k=bt[f][k]}return o};
 const DIA=[0,2,4,5,7,9],MIN=[0,1,1,0,0,1],inKey=t=>{const s2=new Set();DIA.forEach((d,i)=>s2.add(mod(t+d)+12*MIN[i]));return s2};
 const hist=o=>{const h=new Float64Array(NK+1);o.forEach(k=>h[k]++);return h},h1=hist(run(new Float64Array(NK)));
 let kt=0,ks=-1;for(let t=0;t<12;t++){let v=0;inKey(t).forEach(k=>v+=h1[k]);for(const d of[0,2,4,5,7,9])v+=h1[24+mod(t+d)];v+=.4*h1[t]+.25*h1[mod(t+9)+12]+.3*h1[24+mod(t+9)]+.2*h1[mod(t+7)];if(v>ks){ks=v;kt=t}}
 const bn=new Float64Array(NK);inKey(kt).forEach(k=>bn[k]=.06);let o=run(bn);
 // lagu biasanya berganti chord di hitungan yang teratur: cari jarak ketukannya, lalu baca sekali lagi dengan pegangan itu
 const kis=irama(o.flatMap((k,f)=>f&&k!==o[f-1]&&k<NK?[f*H/sr]:[]),C.length*H/sr);if(kis)o=run(bn,C.map((_,f)=>{const g=kis(f*H/sr);return g<.13?.4:2}));
 const h2=hist(o),ch=[];
 o.forEach((k,f)=>{if(k!==o[f-1]&&k<NK)ch.push([+(f*H/sr).toFixed(2),N[k%12]+['','m','5'][k/12|0]])});
 const minor=h2[mod(kt+9)+12]+h2[24+mod(kt+9)]>(h2[kt]+h2[24+kt])*1.3;prog(1);
 return{ch,key:minor?N[mod(kt+9)]+'m':N[kt],end:x.length/sr};
}

/* ---------- menyelaraskan waktu lirik dengan suara penyanyi ---------- */
/* Vokal biasanya ada di tengah stereo, gitar di kiri dan kanan. Hasilnya nilai 0..1 per potongan waktu. */
async function jejakVokal(x,sd,sr){
 const W=1024,H=1024,F=x.length/H|0,win=Float32Array.from({length:W},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/W)),lo=250*W/sr|0,hi=Math.min(W/2-1,3500*W/sr|0),v=new Float32Array(F);
 for(let f=0;f<F;f++){const re=new Float32Array(W),im=new Float32Array(W),o=f*H;for(let i=0;i<W;i++){re[i]=x[o+i]*win[i];im[i]=sd?sd[o+i]*win[i]:0}fft(re,im);let e=0;
  for(let i=lo;i<=hi;i++){const j=W-i,a=Math.hypot(re[i]+re[j],im[i]-im[j])/2,b=Math.hypot(im[i]+im[j],re[j]-re[i])/2;e+=Math.max(0,a-b)**2}v[f]=Math.log(e+1e-6);if(f%400===0)await nap(0)}
 const m=v.map((_,f)=>[...v.subarray(Math.max(0,f-2),f+3)].sort((a,b)=>a-b)[Math.min(4,F-1)>>1]),u=[...m].sort((a,b)=>a-b),a=u[F*.05|0],z=u[F*.95|0]-a||1;
 return{v:m.map(q=>Math.max(0,Math.min(1,(q-a)/z))),h:H/sr}}
/* lrc: [[detik, teks]]. Kembalikan waktu baru, atau null kalau kecocokannya tidak meyakinkan. */
function selaras({v,h},lrc){
 const F=v.length,B=lrc.map(([t,x],i)=>x?[t,t+Math.max(.8,Math.min(span(t,lrc[i+1]?.[0],x),x.length*.11))]:null).filter(Boolean);if(B.length<6||F*h<40)return null;
 const P=new Float64Array(F+1);for(let i=0;i<F;i++)P[i+1]=P[i]+v[i];const tot=P[F],rt=tot/F;let vr=0;for(const q of v)vr+=(q-rt)**2;const sdv=Math.sqrt(vr/F)||1,sum=(a,b)=>{a=Math.max(0,Math.min(F,Math.round(a/h)));b=Math.max(a,Math.min(F,Math.round(b/h)));return[P[b]-P[a],b-a]};
 const R=[];for(let o=-300;o<=300;o++){let s=0,n=0;for(const[a,b]of B){const[q,k]=sum(a+o/10,b+o/10);s+=q;n+=k}const p=n/F;R.push([o/10,n&&p<1?(s-n*rt)/(F*sdv*Math.sqrt(p*(1-p))):-1])}
 const best=R.reduce((a,b)=>b[1]>a[1]?b:a),dua=Math.max(...R.filter(r=>Math.abs(r[0]-best[0])>2.5).map(r=>r[1]));
 const nol=R[300][1],o={off:0,nilai:best[1],beda:best[1]-dua,nol};
 if(best[1]<.5||best[1]-dua<.08)return o.ragu=1,o;
 let c=best[0];
 // awal baris: suara penyanyi naik dari pelan ke keras
 const rata=(a,b)=>{const[q,k]=sum(a,b);return k?q/k:rt},naik=t=>rata(t,t+.7)-rata(t-.6,t-.05),Z=[];
 for(let d=-6;d<=6;d++){let q=0;for(const[t]of B)q+=naik(t+c+d/10);Z.push([d/10,q/B.length-.01*Math.abs(d/10)])}
 c+=Z.reduce((a,b)=>b[1]>a[1]?b:a)[0];
 // lalu tiap baris boleh maju mundur sedikit, dengan tetangganya sebagai penahan
 const D=Array.from({length:25},(_,i)=>(i-12)/10),bk=[];let g=D.map(()=>0);
 B.forEach(([t],i)=>{const from=[];g=D.map((d,j)=>{let b=-1e9,bi=0;for(let k=0;k<25;k++){if(i&&t+d-B[i-1][0]-D[k]<.4)continue;const q=g[k]-.2*Math.abs(d-D[k]);if(q>b){b=q;bi=k}}from[j]=bi;return b+naik(t+c+d)-.3*Math.abs(d)});bk.push(from)});
 let j=g.indexOf(Math.max(...g));const per=[];for(let i=B.length-1;i>=0;i--){per[i]=+(c+D[j]).toFixed(2);j=bk[i][j]}
 o.off=+c.toFixed(1);let i=0,akhir=c;o.lrc=lrc.map(([t,x])=>{if(x)akhir=per[i++];return[+Math.max(0,t+akhir).toFixed(2),x]});return o}
/* kapan tiap baris selesai dinyanyikan: suara penyanyi turun sebelum baris berikutnya */
function ujung({v,h},lrc){const la=laju(lrc);return lrc.map(([t,x],i)=>{if(!x)return[t,x];const m=lrc.slice(i+1).find(l=>l[1])?.[0]??t+10,k=Math.min(m,t+12),est=Math.min(k-t,kataKata(x).reduce((a,w)=>a+w.n,0)*la),a=Math.max(0,Math.round(t/h)),b=Math.min(v.length,Math.round(k/h)),q=[...v.subarray(a,b)].sort((x,y)=>x-y);
  if(b-a<8)return[t,x];const lo=q[q.length*.15|0],hi=q[q.length*.8|0],mid=(lo+hi)/2;if(hi-lo<.12)return[t,x,+(t+est).toFixed(2)];
  let c=0,best=-1e9,e=est;for(let j=a;j<b;j++)c-=v[j]-mid;for(let j=a;j<b;j++){c+=2*(v[j]-mid);const d=(j+1)*h-t;if(d<est*.5)continue;const z=c/(hi-lo)-3*Math.abs(Math.log(d/est));if(z>best){best=z;e=d}}return[t,x,+(t+Math.min(e,k-t)).toFixed(2)]})}
/* ---------- chord lewat mikrofon ---------- */
/* Suara hanya ada di memori selama dibaca: tidak disimpan dan tidak dikirim ke mana pun. */
let mic=null;
async function mulaiMic(){
 if(mic)return;const id=song.id,r=song.rec;let st;
 if(!navigator.mediaDevices?.getUserMedia)return kabar('Browser ini tidak bisa memakai mikrofon. Coba Chrome.');
 try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}
 catch(e){return kabar(e.name==='NotFoundError'?'Mikrofon tidak ditemukan di perangkat ini.':'Mikrofon belum diizinkan. Tekan ikon di sebelah alamat web, izinkan Mikrofon, lalu coba lagi.')}
 if(song.id!==id||mic||view!=='play')return st.getTracks().forEach(t=>t.stop());
 const C=new (window.AudioContext||window.webkitAudioContext)(),k=Math.max(1,Math.round(C.sampleRate/11025)),sr=C.sampleRate/k,S=Math.min(1500,Math.max(song.dur+60,600))|0;C.resume?.();
 const m=mic={id,r,st,C,sr,buf:new Float32Array(S*sr|0),cov:new Uint8Array(S+1),at:-1,sum:0,n:0,lv:0,next:20,old:r.sheet?[]:r.tch||[],busy:false};
 const src=C.createMediaStreamSource(st),pr=C.createScriptProcessor(4096,1,1);src.connect(pr);pr.connect(C.destination);m.pr=pr;
 pr.onaudioprocess=e=>{if(mic!==m||!playing||rate!==1)return;const d=e.inputBuffer.getChannelData(0),n=d.length/k|0,end=pos*sr|0;if(end<=0)return;
  let a=m.at;if(a<0||Math.abs(a+n-end)>.25*sr)a=Math.max(0,end-n);let p=0;
  for(let i=0;i<n&&a+i<m.buf.length;i++){let s=0;for(let j=0;j<k;j++)s+=d[i*k+j];s/=k;m.buf[a+i]=s;p+=s*s}
  m.at=a+n;m.sum+=p;m.n+=n;m.lv=Math.max(m.lv*.98,Math.sqrt(p/n));const c=Math.min(m.cov.length-1,a/sr|0);if(!m.cov[c]){m.cov[c]=1;micInfo();const h=dengar(m);if(h>=m.next){m.next=h+30;hitungMic(m)}}};
 st.getTracks()[0].onended=()=>{if(mic===m)selesaiMic()};
 rate=1;rates();mem.dg=true;keep();note='';show();info();paint()}
const dengar=m=>m.cov.reduce((a,b)=>a+b,0);
function micInfo(){const m=mic,e=$('mt');if(!m||!e)return;const h=dengar(m);if(!e)return;
 e.textContent=!playing&&!h?'Mikrofon siap. Putar lagunya lewat speaker, lalu tekan Mulai bersamaan.':h>4&&m.lv<.0015?'Suara lagu belum terdengar. Pakai speaker, bukan headset, dan besarkan volumenya.':`Mendengarkan lewat mikrofon, ${fmt(h)} dari ${fmt(song.dur)}. ${flat.length?'Chord bertambah sambil lagu berjalan.':'Chord pertama muncul setelah sekitar 20 detik.'}`}
async function hitungMic(m,akhir){
 if(m.busy){m.lagi=akhir;return}const h=dengar(m);if(h<6)return akhir&&kabar('Lagunya baru terdengar sebentar, jadi chord belum bisa dibaca. Coba dengarkan lebih lama.');
 m.busy=true;const cov=m.cov.slice(),last=cov.lastIndexOf(1),x=m.buf.slice(0,Math.min(m.buf.length,(last+1)*m.sr|0)),rms=Math.sqrt(m.sum/m.n);
 if(rms<.0004){m.busy=false;return akhir&&kabar('Suara lagu tidak terdengar oleh mikrofon. Pakai speaker, bukan headset, dan besarkan volumenya.')}
 const g=.12/rms;for(let i=0;i<x.length;i++)x[i]*=g;
 let c;try{c=await bacaChord(x,m.sr,()=>{})}catch{}
 m.busy=false;const r=m.r;
 if(c?.ch.length&&byId(r.id)){const old=m.old.filter(([t])=>!cov[t|0]);if(r.sheet&&song.id===r.id)cap=0;r.tch=old.concat(c.ch.filter(([t])=>cov[t|0])).sort((a,b)=>a[0]-b[0]);r.key=c.key;r.sheet='';r.cap0=0;keep();if(song.id===r.id)muat(r,true)}
 else if(akhir&&song.id===r.id)kabar('Chord belum terbaca. Besarkan volume lagunya, lalu coba lagi.');
 if(m.lagi){m.lagi=0;await hitungMic(m,true)}}
function selesaiMic(){const m=mic;if(!m)return;mic=null;m.pr.onaudioprocess=null;m.st.getTracks().forEach(t=>{t.onended=null;t.stop()});m.C.close().catch(()=>{});info();hitungMic(m,true)}

/* ---------- isi chord ---------- */
function bukaSheet(){const r=song.rec;if(!r)return;go('sheet');$('sht').textContent=r.lrc?`Untuk ${r.title}. Chord dipasang ke lirik yang sudah ada, waktunya mengikuti lagu.`:`Untuk ${r.title}. Setelah ini, tekan tombol setiap kali baris baru dinyanyikan.`;$('goo').href='https://www.google.com/search?q='+encodeURIComponent('chord '+r.title+' '+(r.artist||''));$('ex').value=flat.length||song.sync?tulisan(r):r.sheet||'';$('shm').textContent='';$('shf').hidden=true}
const pasang=p=>{const r=song.rec,h=pasangChord(r,$('ex').value,p);if(!h.ok){$('shm').textContent=h.msg;$('shf').hidden=!h.beda;return}delete r.key;keep();view='play';muat(r);go('play')};
$('shs').onclick=()=>pasang(false);$('shf').onclick=()=>pasang(true);$('shx').onclick=()=>go('play');
/* ---------- navigasi ---------- */
function go(v){stop();if(v!=='play'){selesaiMic();note=''}panel(false);view=v;for(const i of['play','kol','add','imp','sheet'])$(i).hidden=i!==v;document.querySelectorAll('header [data-v]').forEach(b=>b.dataset.v===v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 if(v==='kol'){del=null;list()}if(v==='add')awalTambah();if(v==='play'){show();info();paint()}scrollTo(0,0)}
document.querySelector('header').onclick=x=>{const v=x.target.dataset.v;if(v)go(v)};
addEventListener('keydown',x=>{if(x.key==='Escape'&&$('set').open)$('shut').click();if(x.code!=='Space'||view!=='play'||/INPUT|TEXTAREA|SELECT|BUTTON/.test(x.target.tagName)&&x.target.type!=='range')return;x.preventDefault();$(song.sync?'tap':'pp').click()});
function terimaChord(t){t=bersih(t);if(!adaChord(t))return false; // lagu yang terakhir dibuka dulu, lalu lagu lain yang belum ada chordnya
 const kosong=r=>r&&r.lrc&&!r.sheet&&!r.tch;
 for(const r of[byId(mem.last),...mem.songs.slice().reverse().filter(kosong)])if(kosong(r)&&pasangTeks(r,t).ok)return true;
 go('add');titipan=t;say('Chord sudah diterima. Ketik judul lagunya, lalu pilih, dan chordnya langsung dipasang.');return true}
const ro=new ResizeObserver(()=>{if(view==='play'&&song){size();cur=-2;paint()}});ro.observe($('neck'));
tema();size();rates();icon();
{const r=byId(mem.last);r?muat(r):load(mem.last==='grace'?GRACE:AULD);go('play');
 const p=new URLSearchParams(location.search),t=[p.get('url'),p.get('text'),p.get('title')].filter(Boolean).join(' ');
 if(t){history.replaceState(null,'',location.pathname);if(!terimaChord(p.get('text')||'')){go('add');const y=ytId(t);if(y)dariYoutube(y,p.get('title'));else{const s=t.replace(/https?:\/\/\S+/g,' ').replace(/\s+/g,' ').trim();const j=s.replace(/\b(chord|kunci|gitar|dasar|lirik|lyrics?|chordtela(\.com)?)\b/gi,' ').replace(/[|()\[\]:–—-]+/g,' ').replace(/\s+/g,' ').trim();$('q').value=j;j?(masuk(j),kirimLink=/chord|kunci/i.test(s)):say('Link ini belum bisa dibaca. Ketik saja judul lagunya.')}}}
 else if(!mem.songs.length&&!mem.hi){mem.hi=1;keep();go('add')}}
/* memasang sebagai aplikasi: syarat supaya Gitaran muncul di menu Bagikan Android */
let ajak=null;const app=matchMedia('(display-mode: standalone)'),HP=/Android/i.test(navigator.userAgent);
function pasangInfo(sudah){$('ins').hidden=app.matches||!(ajak||HP);$('insb').hidden=!ajak;
 $('insp').textContent=sudah?'Gitaran sedang dipasang. Setelah ikonnya muncul di HP, Gitaran ada di menu Bagikan.':ajak?'Setelah dipasang, teks chord bisa dibagikan langsung dari browser ke Gitaran.':'Buka halaman ini di Chrome, tekan menu titik tiga, pilih Tambahkan ke layar utama, lalu pilih Instal. Kalau hanya dibuat pintasan, Gitaran tidak muncul di menu Bagikan.'}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ajak=e;pasangInfo()});
addEventListener('appinstalled',()=>{ajak=null;pasangInfo(true)});
$('insb').onclick=async()=>{const a=ajak;if(!a)return;ajak=null;a.prompt();const c=await a.userChoice.catch(()=>null);pasangInfo(c?.outcome==='accepted')};
pasangInfo();
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
