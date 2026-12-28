const $=s=>document.querySelector(s),m=$('#m'),bar=$('#bar');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let B,db,cur=null,sel=null,fail=false;
let U={hl:[],notes:[],marks:[],recent:[],searches:[],read:[],last:null,set:{fs:19,lh:1.7,theme:'light'}};
const req=r=>new Promise((y,n)=>{r.onsuccess=()=>y(r.result);r.onerror=()=>n(r.error)});
const save=()=>{if(!fail)db.transaction('u','readwrite').objectStore('u').put(U,'state').onerror=()=>alert('Could not save. Check phone storage.')};
const theme=()=>{const r=document.documentElement;r.dataset.theme=U.set.theme;r.style.setProperty('--fs',U.set.fs+'px');r.style.setProperty('--lh',U.set.lh)};
const row=(i,sub='',h='')=>`<a class="row" href="#r/${i}${h}"><b>${esc(B[i].t)}</b><small>${sub||B[i].s}</small></a>`;
const list=(a,none)=>a.length?a.join(''):`<small>${none}</small>`;

function home(){const l=U.last;m.innerHTML=`<div class="cover"><h1>Prayers</h1><a href="#r/${l?l.e:0}${l?'/'+l.b:''}"><b>${l?'Continue reading':'Start reading'}</b><small>${esc(B[l?l.e:0].t)}</small></a></div>
<p><progress max="${B.length}" value="${U.read.length}" style="width:100%"></progress><small>${U.read.length} of ${B.length} entries read to the end</small></p>
<a class="row" href="#search"><b>Search the whole book</b></a><a class="row" href="#contents"><b>Browse sections</b></a>
<h2>Recently opened</h2>${list(U.recent.map(i=>row(i)),'Prayers you open appear here.')}
<h2>Bookmarks</h2>${list(U.marks.slice(0,5).map(i=>row(i)),'Tap Bookmark while reading.')}`}

function contents(){let s='';m.innerHTML='<h1>Contents</h1>'+B.map((e,i)=>(e.s!=s?`<h2>${s=e.s}</h2>`:'')+row(i,e.b.filter((x,j)=>x[0]&&j).map(x=>esc(x[1])).slice(0,4).join('; ')||' ')).join('')}

function paint(j,flash){const t=B[cur].b[j][1],h=U.hl.filter(x=>x.e==cur&&x.b==j),n=U.notes.filter(x=>x.e==cur&&x.b==j);
const all=[...h,...n.map(x=>({...x,c:'n'})),...(flash?[{...flash,c:'f'}]:[])];
const cut=[...new Set([0,t.length,...all.flatMap(x=>[x.a,x.z])])].sort((a,b)=>a-b);
return cut.slice(0,-1).map((a,k)=>{const z=cut[k+1],c=all.filter(x=>x.a<=a&&x.z>=z),s=esc(t.slice(a,z));return c.length?`<mark class="${c.map(x=>x.c).join(' ')}" data-a="${a}" data-z="${z}">${s}</mark>`:s}).join('')+n.map(x=>`<button class="note" data-note="${x.id}">Note</button>`).join('')}

function read(i,j,a,z){cur=i;const e=B[i];U.recent=[i,...U.recent.filter(x=>x!=i)].slice(0,6);U.last={e:i,b:j||0};save();
m.innerHTML=`<div class="top"><a href="#contents">Contents</a><button data-do="mark">${U.marks.includes(i)?'Bookmarked':'Bookmark'}</button><span><button data-do="fs-">A−</button> <button data-do="fs+">A+</button></span><button data-do="lh">Spacing</button><button data-do="dark">Light/Dark</button></div>
<small>${e.s}</small><h1>${esc(e.t)}</h1><article class="read ${/Poem|Confession|Affirmation|Index/.test(e.t)?'poem':''}">`+e.b.map((x,k)=>{const tag=x[0]?'h3':'p';return `<${tag} data-b="${k}">${paint(k,k==j&&z?{a,z}:null)}</${tag}>`}).join('')+`</article><p><small>Pages refer to the PDF: from ${e.b[0][2]}. Select text, or tap a paragraph, to highlight or add a note.</small></p><div class="top">${i?`<a class="row" href="#r/${i-1}">Previous<small>${esc(B[i-1].t)}</small></a>`:'<span></span>'}${i<B.length-1?`<a class="row" href="#r/${i+1}">Next<small>${esc(B[i+1].t)}</small></a>`:''}</div>`;
const el=j&&m.querySelector(`[data-b="${j}"]`);el?el.scrollIntoView({block:'center'}):scrollTo(0,0);done()}
const done=()=>{if(cur!=null&&!U.read.includes(cur)&&innerHeight+scrollY>=document.body.scrollHeight-200){U.read.push(cur);save()}};
let st;addEventListener('scroll',()=>{clearTimeout(st);st=setTimeout(()=>{if(cur==null)return;const p=[...m.querySelectorAll('[data-b]')].find(p=>p.getBoundingClientRect().bottom>60);if(p){U.last={e:cur,b:+p.dataset.b};save()}done()},250)});

function tools(){bar.hidden=false;bar.innerHTML=['y','g','u','p'].map((c,k)=>`<button class="sw" data-c="${c}" aria-label="${['Yellow','Green','Blue','Pink'][k]}"><mark class="${c}">Aa</mark></button>`).join('')+'<button data-do="unhl">Remove</button><button data-do="note">Note</button><button data-do="x">Close</button>'}
document.addEventListener('selectionchange',()=>{const s=getSelection();if(cur==null||s.isCollapsed)return;const r=s.getRangeAt(0),parts=[];
m.querySelectorAll('[data-b]').forEach(p=>{if(!r.intersectsNode(p))return;const b=+p.dataset.b,len=B[cur].b[b][1].length;
const off=(n,o)=>{const q=document.createRange();q.selectNodeContents(p);q.setEnd(n,o);const f=q.cloneContents();f.querySelectorAll('button').forEach(x=>x.remove());return Math.min(f.textContent.length,len)};
const a=p.contains(r.startContainer)?off(r.startContainer,r.startOffset):0,z=p.contains(r.endContainer)?off(r.endContainer,r.endOffset):len;if(z>a)parts.push({b,a,z})});
if(parts.length){sel=parts;tools()}});
function close(){bar.hidden=true;sel=null;getSelection().removeAllRanges()}
function redraw(){const y=scrollY;read(cur);scrollTo(0,y)}
function unhl(){for(const s of sel)U.hl=U.hl.flatMap(h=>h.e!=cur||h.b!=s.b||h.z<=s.a||h.a>=s.z?[h]:[{...h,z:s.a},{...h,a:s.z}].filter(x=>x.z>x.a))}
function editor(n){bar.hidden=false;bar.innerHTML=`<small>${esc(B[n.e].b[n.b][1].slice(n.a,n.z).slice(0,160))}</small><textarea id="nt" rows="4" aria-label="Note">${esc(n.text||'')}</textarea><button id="ns">Save note</button><button id="nd">Delete note</button><button data-do="x">Close</button>`;
$('#ns').onclick=()=>{const v=$('#nt').value.trim();if(!v)return;U.notes=U.notes.filter(x=>x.id!=n.id);U.notes.unshift({...n,text:v});done2()};
$('#nd').onclick=()=>{if(confirm('Delete this note?')){U.notes=U.notes.filter(x=>x.id!=n.id);done2()}};
const done2=()=>{save();close();cur!=null?redraw():saved()}}

document.addEventListener('click',ev=>{const t=ev.target.closest('button')||ev.target.closest('mark,[data-b]');if(!t)return;const d=t.dataset;
if(d.note)return editor(U.notes.find(x=>x.id==d.note));
if(d.c&&sel){unhl();sel.forEach(s=>U.hl.push({...s,e:cur,c:d.c}));save();close();return redraw()}
if(d.do){if(d.do=='x')return close();if(d.do=='unhl'){unhl();save();close();return redraw()}if(d.do=='note')return editor({id:Date.now(),e:cur,...sel[0]});
if(d.do=='mark')U.marks=U.marks.includes(cur)?U.marks.filter(x=>x!=cur):[cur,...U.marks];
if(d.do[0]=='f')U.set.fs=Math.min(32,Math.max(15,U.set.fs+(d.do=='fs+'?2:-2)));
if(d.do=='lh')U.set.lh=U.set.lh>=2?1.45:+(U.set.lh+.25).toFixed(2);
if(d.do=='dark')U.set.theme=U.set.theme=='dark'?'light':'dark';theme();save();return redraw()}
if(cur!=null&&getSelection().isCollapsed){const p=t.closest('[data-b]');if(!p)return;const b=+p.dataset.b;sel=[t.tagName=='MARK'?{b,a:+d.a,z:+d.z}:{b,a:0,z:B[cur].b[b][1].length}];tools()}});

const rx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const norm=s=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/[“”]/g,'"');
function find(q,mode){q=norm(q).trim();if(!q)return[];const words=q.split(/\s+/);
const make=w=>new RegExp('(?<![\\p{L}\\p{N}])'+rx(w).replace(/ +/g,'\\s+')+(mode=='partial'?'[\\p{L}]*':'(?![\\p{L}\\p{N}])'),'gu');
const res=(mode=='all'?words:[q]).map(make),out=[];
B.forEach((e,i)=>{const hits=[];let count=0;e.b.forEach((x,j)=>{const t=norm(x[1]),f=res.map(r=>[...t.matchAll(r)]);if(f.every(a=>a.length)){count+=f.flat().length;const h=f[0][0];hits.push({j,a:h.index,z:h.index+h[0].length})}});
const title=res.every(r=>norm(e.t).match(r));if(hits.length||title)out.push({i,hits,count,score:count+(title?1000:0)})});
return out.sort((a,b)=>b.score-a.score)}
function snippet(i,h){const t=B[i].b[h.j][1];let a=Math.max(...['. ','! ','? '].map(c=>t.lastIndexOf(c,h.a)+2),0),z=t.slice(h.z).search(/[.!?]/);z=z<0?t.length:h.z+z+1;if(a==1)a=0;
return `<a class="row" href="#r/${i}/${h.j}/${h.a}/${h.z}">${esc(t.slice(a,h.a))}<mark>${esc(t.slice(h.a,h.z))}</mark>${esc(t.slice(h.z,z))}<small>${B[i].s}, PDF page ${B[i].b[h.j][2]}, paragraph ${h.j+1}</small></a>`}
let Q='',M='phrase';
function search(){const topics=['Forgiveness','Healing','Protection','Gratitude','Guidance','Peace'];
m.innerHTML=`<h1>Search</h1><input id="q" type="search" list="sg" placeholder="Word, phrase or title" value="${esc(Q)}"><datalist id="sg">${[...topics,...B.map(e=>e.t)].map(x=>`<option value="${esc(x)}">`).join('')}</datalist><p><select id="md" aria-label="Match"><option value="phrase">Exact word or phrase</option><option value="all">All words in a paragraph</option><option value="partial">Partial (starts with)</option></select></p><div id="out"></div>`;
$('#md').value=M;const run=()=>{Q=$('#q').value;M=$('#md').value;const r=find(Q,M),n=r.reduce((s,x)=>s+x.count,0);
$('#out').innerHTML=Q.trim()?`<p>${n} matches in ${r.length} entries${n?'':'. Try Partial.'}</p>`+r.map(x=>`<h2><a href="#r/${x.i}">${esc(B[x.i].t)}</a> <small>${x.count} matches</small></h2>`+x.hits.map(h=>snippet(x.i,h)).join('')).join(''):'<h2>Suggestions</h2>'+[...new Set([...U.searches,...topics])].map(x=>`<button class="sq">${esc(x)}</button> `).join('');
document.querySelectorAll('.sq').forEach(b=>b.onclick=()=>{$('#q').value=b.textContent;run();keep()})};
const keep=()=>{const v=$('#q').value.trim();if(v){U.searches=[v,...U.searches.filter(x=>x!=v)].slice(0,6);save()}};
let w;$('#q').oninput=()=>{clearTimeout(w);w=setTimeout(run,150)};$('#q').onchange=keep;$('#md').onchange=run;run()}

function saved(){const link=x=>`#r/${x.e}/${x.b}/${x.a}/${x.z}`,q=x=>esc(B[x.e].b[x.b][1].slice(x.a,x.z).slice(0,160));
m.innerHTML='<h1>Saved</h1><h2>Bookmarks</h2>'+list(U.marks.map(i=>row(i)),'No bookmarks yet.')+'<h2>Notes</h2>'+list(U.notes.map(n=>`<div class="row"><a href="${link(n)}"><b>${esc(B[n.e].t)}</b><small>${q(n)}</small>${esc(n.text)}</a><br><button data-note="${n.id}">Edit or delete</button></div>`),'No notes yet.')+'<h2>Highlights</h2>'+list(U.hl.map(h=>`<a class="row" href="${link(h)}"><mark class="${h.c}">${q(h)}</mark><small>${esc(B[h.e].t)}</small></a>`),'No highlights yet.')+'<h2>Backup</h2><button id="ex">Save backup file</button> <label>Restore <input type="file" id="im" accept=".json"></label>';
$('#ex').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(U)],{type:'application/json'}));a.download='prayers-backup.json';a.click()};
$('#im').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(!Array.isArray(d.hl)||!d.set)throw 0;if(confirm('Replace your current highlights, notes and bookmarks?')){U=d;save();theme();saved()}}catch{alert('That is not a Prayers backup file.')}}}

function route(){close();cur=null;const[p,i,j,a,z]=location.hash.slice(1).split('/');if(p=='r'&&B[i])return read(+i,+j||0,+a,+z);({contents,search,saved}[p]||home)();scrollTo(0,0)}
(async()=>{try{const o=indexedDB.open('prayers',1);o.onupgradeneeded=()=>o.result.createObjectStore('u');db=await req(o);Object.assign(U,await req(db.transaction('u').objectStore('u').get('state'))||{})}catch{fail=true;alert('Storage is unavailable, so changes will not be saved.')}
B=await(await fetch('book.json')).json();theme();addEventListener('hashchange',route);route();
navigator.storage?.persist?.();navigator.serviceWorker?.register('sw.js')})();
