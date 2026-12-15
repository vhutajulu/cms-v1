(()=>{
const K='cms-state',TPL='tpl3';let S,A=null,F=null,SITE={links:[1,2,3,4].map(n=>({label:'Link '+n,url:'#'}))};
const $=i=>document.getElementById(i),
el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},
id=p=>p+'-'+Date.now().toString(36),cur=()=>S.blocks.find(x=>x.id===A),
words=s=>[...new Set(s.split(',').map(x=>x.trim()).filter(Boolean))];
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
function upd(){save();render()}
async function load(){
  try{const r=await fetch('../data/site.json');if(r.ok){const j=await r.json();if(j&&j.links)SITE=j}}catch(e){}
  try{S=JSON.parse(localStorage.getItem(K))}catch(e){}
  if(!S||!S.blocks){
    try{const[b,p]=await Promise.all(['blocks','posts'].map(n=>fetch('../data/'+n+'.json').then(r=>r.json())));S={blocks:b,posts:p}}
    catch(e){S={blocks:[],posts:[]}}
  }
  if(S.site&&S.site.links)SITE=S.site;
  A=S.blocks[0]?S.blocks[0].id:null;render();
}
function render(){
  const b=cur(),bl=$('blocks');bl.replaceChildren();
  S.blocks.forEach(x=>{const li=el('li'),bt=el('button',x.id===A?'on':'',x.name);bt.onclick=()=>{A=x.id;F=null;render()};li.append(bt);bl.append(li)});
  $('bt').textContent=b?b.name:'Belum ada Block';
  ['addP','editL','renB','delB'].forEach(i=>$(i).disabled=!b);
  const lb=$('labels');lb.replaceChildren();
  (b?b.labels:[]).forEach(l=>{const c=el('button','chip'+(F===l?' on':''),l);c.onclick=()=>{F=F===l?null:l;render()};lb.append(c)});
  const q=$('q').value.toLowerCase(),ul=$('posts');ul.replaceChildren();
  S.posts.filter(p=>p.blockId===A&&(!F||p.labels.includes(F))&&p.title.toLowerCase().includes(q)).forEach(p=>{
    const li=el('li'),t=el('button','title',p.title),v=el('a','btn','Lihat'),l=el('button','','Label'),d=el('button','danger','Hapus'),
    pub=p.status==='published'&&p.slug;
    li.append(t,v,l,d,el('small','',(p.labels.join(', ')||'Tanpa label')+' · '+(pub?(p.changed?'Terbit, ada perubahan':'Terbit'):'Draft')));
    t.onclick=()=>openEd(p);
    if(pub){v.href='../published/'+p.slug+'.html';v.target='_blank';v.rel='noopener'}else v.setAttribute('aria-disabled','true');
    l.onclick=()=>pick(b,p);
    d.onclick=()=>{if(confirm('Hapus "'+p.title+'"?'+(pub?' Tautan lamanya tidak akan berfungsi.':''))){S.posts=S.posts.filter(x=>x!==p);delImgs(p.id);upd()}};
    ul.append(li);
  });
}
$('addB').onclick=()=>{const n=prompt('Nama Block');if(n&&n.trim()){const b={id:id('block'),name:n.trim(),labels:[]};S.blocks.push(b);A=b.id;F=null;upd()}};
$('renB').onclick=()=>{const b=cur(),n=prompt('Nama baru',b.name);if(n&&n.trim()){b.name=n.trim();upd()}};
$('delB').onclick=()=>{const b=cur();if(confirm('Hapus Block "'+b.name+'" beserta semua postingnya?')){S.blocks=S.blocks.filter(x=>x!==b);S.posts.filter(p=>p.blockId===b.id).forEach(p=>delImgs(p.id));S.posts=S.posts.filter(p=>p.blockId!==b.id);A=S.blocks[0]?S.blocks[0].id:null;F=null;upd()}};
$('addP').onclick=()=>{const n=prompt('Judul posting');if(n&&n.trim()){const md=confirm('Tulis dalam Markdown?\nOK = Markdown, Batal = HTML'),p={id:id('post'),blockId:A,title:n.trim(),labels:[],slug:'',status:'draft',format:md?'md':'html',html:'',md:''};S.posts.push(p);upd();openEd(p)}};
$('editL').onclick=()=>{const b=cur(),n=prompt('Label Block, pisahkan koma',b.labels.join(', '));if(n!==null){b.labels=words(n);S.posts.filter(p=>p.blockId===b.id).forEach(p=>p.labels=p.labels.filter(x=>b.labels.includes(x)));F=null;upd()}};
$('q').oninput=render;
$('exp').onclick=async()=>{
  const d={blocks:S.blocks,posts:S.posts.filter(p=>p.status==='draft'||p.changed),images:{}},a=el('a');
  for(const p of d.posts)for(const m of(p.html||'').matchAll(/src="(images\/[^"]+)"/g)){try{const b=await iGet(m[1]);if(b)d.images[m[1]]=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)})}catch(e){}}
  a.href=URL.createObjectURL(new Blob([JSON.stringify(d,null,2)],{type:'application/json'}));a.download='draf-cms.json';a.click();
};
$('imp').onchange=async e=>{
  try{
    const d=JSON.parse(await e.target.files[0].text());
    for(const[k,v]of Object.entries(d.images||{}))if(/^images\/[\w.-]+\/[\w.-]+$/.test(k)&&/^data:image\//.test(v))await iPut(k,await(await fetch(v)).blob());
    d.blocks.forEach(b=>{if(!S.blocks.some(x=>x.id===b.id))S.blocks.push(b)});
    d.posts.forEach(p=>{const i=S.posts.findIndex(x=>x.id===p.id);if(i<0)S.posts.push(p);else if((p.updatedAt||'')>(S.posts[i].updatedAt||''))S.posts[i]=p});
    if(!A&&S.blocks[0])A=S.blocks[0].id;upd();
  }catch(x){alert('File draf tidak valid.')}
  e.target.value='';
};

const touch=p=>{if(p.status==='published')p.changed=true};
function pick(b,p){
  const d=$('dl'),f=$('dlf');f.replaceChildren();
  if(!b.labels.length)f.append(el('p','','Block ini belum punya label. Pakai "Atur label Block".'));
  b.labels.forEach(l=>{const w=el('label','chk'),c=el('input');c.type='checkbox';c.value=l;c.checked=p.labels.includes(l);w.append(c,l);f.append(w)});
  d.onclose=()=>{if(d.returnValue==='ok'){p.labels=[...f.querySelectorAll('input:checked')].map(c=>c.value);touch(p);upd()}};
  d.returnValue='';d.showModal();
}
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function md2html(s){
  const inl=t=>esc(t).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>').replace(/!\[([^\]]*)\]\((images\/[^)\s]+)\)/g,'<img src="$2" alt="$1">').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'<a href="$2">$1</a>');
  const o=[];let l=null;const cl=()=>{if(l){o.push('</'+l+'>');l=null}};
  s.split(/\r?\n/).forEach(r=>{let m;
    if(m=r.match(/^(#{1,4})\s+(.*)/)){cl();o.push('<h'+m[1].length+'>'+inl(m[2])+'</h'+m[1].length+'>')}
    else if(m=r.match(/^\s*[-*]\s+(.*)/)){if(l!=='ul'){cl();o.push('<ul>');l='ul'}o.push('<li>'+inl(m[1])+'</li>')}
    else if(m=r.match(/^\s*\d+\.\s+(.*)/)){if(l!=='ol'){cl();o.push('<ol>');l='ol'}o.push('<li>'+inl(m[1])+'</li>')}
    else if(!r.trim())cl();else{cl();o.push('<p>'+inl(r)+'</p>')}});
  cl();return o.join('\n');
}
function clean(h){
  const d=new DOMParser().parseFromString(h,'text/html');
  d.querySelectorAll('script,style,object,embed,link,meta,base,form').forEach(n=>n.remove());
  d.querySelectorAll('iframe').forEach(n=>{if(!/^https:\/\/(www\.)?youtube(-nocookie)?\.com\/embed\//.test(n.getAttribute('src')||''))n.remove()});
  d.querySelectorAll('*').forEach(n=>[...n.attributes].forEach(a=>{
    const k=a.name.toLowerCase(),v=a.value.replace(/[\s\x00-\x1f]/g,'').toLowerCase();
    if(k.startsWith('on')||k==='srcdoc'||/^(javascript|vbscript):/.test(v)||(/^data:/.test(v)&&!(k==='src'&&/^data:image\//.test(v))))n.removeAttribute(a.name);
  }));
  return d.body.innerHTML;
}
let E=null,T=null,D=false,tm;
function pull(){
  if(T==='H')E.html=$('hh').value;
  else if(T==='V'&&E.format==='html')E.html=clean(vhtml());
  else if(T==='M')E.md=$('mm').value;
}
function show(t){
  if(T)pull();T=t;
  const md=E.format==='md';
  if(md)E.html=md2html(E.md||'');
  $('hh').value=E.html||'';$('mm').value=E.md||'';
  $('vv').innerHTML=clean(E.html||'');$('vv').contentEditable=!md;fixImgs();
  ['H','V','M'].forEach(k=>{$('p'+k).hidden=k!==t;$('tab'+k).classList.toggle('on',k===t);$('tab'+k).setAttribute('aria-selected',k===t)});
  $('tb').hidden=!(t==='V'&&!md);$('mb').hidden=t!=='M';
}
async function openEd(p){
  p.format=p.format||'html';
  if(p.html==null){try{const r=await fetch('../content/'+p.id+'.html');p.html=r.ok?await r.text():''}catch(e){p.html=''}}
  E=p;T=null;D=false;$('dash').hidden=true;$('ed').hidden=false;$('et').value=p.title;
  $('tabH').hidden=p.format==='md';$('tabM').hidden=p.format!=='md';$('eun').hidden=p.status!=='published';$('esl').value=p.slug||'';
  show(p.format==='md'?'M':'H');
}
function commit(){
  pull();E.title=$('et').value.trim()||E.title;
  if(E.format==='md')E.html=md2html(E.md||'');
  touch(E);E.updatedAt=new Date().toISOString();save();$('es').textContent='Draf tersimpan di perangkat';D=false;
}
function dirty(){D=true;$('es').textContent='Menyimpan…';clearTimeout(tm);tm=setTimeout(commit,400)}
['hh','mm','vv','et'].forEach(i=>$(i).oninput=dirty);
$('tabH').onclick=()=>show('H');$('tabV').onclick=()=>show('V');$('tabM').onclick=()=>show('M');
$('eb').onclick=()=>{clearTimeout(tm);if(D)commit();E=null;T=null;$('ed').hidden=true;$('dash').hidden=false;render()};
document.querySelectorAll('#tb button[data-c]').forEach(b=>b.onmousedown=e=>{
  e.preventDefault();const c=b.dataset.c;
  if(c==='createLink'){const u=prompt('Alamat tautan (https://…)');if(!u||!/^https?:/i.test(u))return;document.execCommand(c,false,u)}
  else document.execCommand(c,false,b.dataset.v||null);
  dirty();
});

const slugf=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
async function sha(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,16)}
function page(base,title,desc,body,sel,sl,cur){
  const g=S.blocks.map(b=>{const ps=sel.filter(p=>p.blockId===b.id);return ps.length?`<h3>${esc(b.name)}</h3><ul>${ps.map(p=>`<li><a href="${base}published/${sl[p.id]}.html"${p.id===cur?' aria-current="page"':''}>${esc(p.title)}</a></li>`).join('')}</ul>`:''}).join('');
  const nav=`<a href="${base}index.html">Home</a>`+SITE.links.map(l=>`<a href="${esc(/^(https?:|#)/.test(l.url)?l.url:'#')}">${esc(l.label)}</a>`).join('');
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta http-equiv="Content-Security-Policy" content="script-src 'self'; object-src 'none'; frame-src https://www.youtube.com https://www.youtube-nocookie.com"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="stylesheet" href="${base}style.css"><script src="${base}app.js" defer></script></head><body><nav>${nav}</nav><div class="wrap"><aside><div class="s" hidden><input id="q" type="search" placeholder="Cari file atau label" aria-label="Cari file atau label"><div id="ql"></div></div>${g}<p id="nr" hidden>Tidak ada hasil.</p></aside><article>${body}</article></div></body></html>
`;
}
async function build(sel,keep){
  const imgs=new Set(),noAlt=new Set(),kept=new Set(),hh={};
  const files={},sl={},used=new Set(S.posts.flatMap(p=>[p.slug,...(p.oldSlugs||[])]).filter(Boolean)),bn=i=>(S.blocks.find(b=>b.id===i)||{}).name||'',meta=[],idx=[];
  for(const p of sel){
    if(p.html==null){try{const r=await fetch('../content/'+p.id+'.html');p.html=r.ok?await r.text():''}catch(e){p.html=''}}
    if(p.slug)sl[p.id]=p.slug;else{const b=slugf(bn(p.blockId)+' '+p.title)||p.id;let s=b,i=2;while(used.has(s))s=b+'-'+i++;used.add(s);sl[p.id]=s}
  }
  for(const p of sel){
    const h=clean(p.html||''),txt=(new DOMParser().parseFromString(h,'text/html').body.textContent||'').replace(/\s+/g,' ').trim();
    const dd=new DOMParser().parseFromString(h,'text/html');
    dd.querySelectorAll('img').forEach(i=>{if(!(i.getAttribute('alt')||'').trim())noAlt.add(p.title)});
    dd.querySelectorAll('img[src^="images/"]').forEach(i=>imgs.add(i.getAttribute('src')));
    files['published/'+sl[p.id]+'.html']=page('../',p.title,txt.slice(0,150)||p.title,`<h1>${esc(p.title)}</h1>\n${h.replace(/src="images\//g,'src="../images/')}`,sel,sl,p.id);
    files['content/'+p.id+'.html']=h;
    if(p.format==='md')files['content/'+p.id+'.md']=p.md||'';
    const hash=await sha(JSON.stringify({t:p.title,l:[...p.labels].sort(),s:sl[p.id],h,v:TPL}));
    hh[p.id]=hash;
    meta.push({id:p.id,blockId:p.blockId,title:p.title,labels:p.labels,slug:sl[p.id],status:'published',format:p.format||'html',updatedAt:p.updatedAt||null,publishedHash:hash,oldSlugs:p.oldSlugs||[]});
    idx.push({id:p.id,title:p.title,block:bn(p.blockId),labels:p.labels,slug:sl[p.id],text:txt.slice(0,300)});
  }
  for(const p of sel)for(const o of (p.oldSlugs||[]))if(o!==sl[p.id])files['published/'+o+'.html']=`<!doctype html><html lang="id"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${sl[p.id]}.html"><link rel="canonical" href="${sl[p.id]}.html"><title>Dialihkan</title></head><body><p>Halaman ini pindah ke <a href="${sl[p.id]}.html">alamat baru</a>.</p></body></html>\n`;
  if(noAlt.size)throw new Error('Gambar tanpa teks alternatif di: '+[...noAlt].join(', '));
  for(const pa of imgs){
    let b=null;try{b=await iGet(pa)}catch(e){}
    if(!b&&keep){kept.add(pa);continue}
    if(!b){const r=await fetch('../'+pa);if(r.ok)b=await r.blob()}
    if(!b)throw new Error('Gambar tidak ditemukan: '+pa);
    if(b.size>2e6)throw new Error('Gambar lebih dari 2 MB: '+pa);
    files[pa]=new Uint8Array(await b.arrayBuffer());
  }
  files['index.html']=page('','Home','Beranda CMS pribadi','<h1>Selamat datang</h1><p>Pilih konten di sebelah kiri.</p>',sel,sl,null);
  files['data/posts.json']=JSON.stringify(meta,null,2);files['data/blocks.json']=JSON.stringify(S.blocks.filter(b=>sel.some(p=>p.blockId===b.id)),null,2);
  files['data/search-index.json']=JSON.stringify(idx);files['data/site.json']=JSON.stringify(SITE,null,2);
  for(const n of ['style.css','app.js','404.html']){const r=await fetch('../'+n);if(!r.ok)throw new Error('Tidak bisa membaca '+n);files[n]=await r.text()}
  return{files,sl,hash:hh,kept};
}
const CT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t.push(c>>>0)}return t})();
const crc=b=>{let c=-1;for(const x of b)c=CT[(c^x)&255]^(c>>>8);return (~c)>>>0};
function zip(files){
  const enc=new TextEncoder(),parts=[],cen=[],u16=n=>[n&255,n>>8&255],u32=n=>[n&255,n>>8&255,n>>16&255,n>>>24];let off=0;
  for(const[n,t]of Object.entries(files)){
    const nb=enc.encode(n),d=typeof t==='string'?enc.encode(t):t,c=crc(d),
    lh=new Uint8Array([0x50,0x4b,3,4,...u16(20),...u16(0x800),...u16(0),...u16(0),...u16(0x21),...u32(c),...u32(d.length),...u32(d.length),...u16(nb.length),...u16(0)]);
    parts.push(lh,nb,d);
    cen.push(new Uint8Array([0x50,0x4b,1,2,...u16(20),...u16(20),...u16(0x800),...u16(0),...u16(0),...u16(0x21),...u32(c),...u32(d.length),...u32(d.length),...u16(nb.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]),nb);
    off+=lh.length+nb.length+d.length;
  }
  const cs=cen.reduce((a,b)=>a+b.length,0),k=Object.keys(files).length;
  return new Blob([...parts,...cen,new Uint8Array([0x50,0x4b,5,6,...u16(0),...u16(0),...u16(k),...u16(k),...u32(cs),...u32(off),...u16(0)])],{type:'application/zip'});
}
$('bld').onclick=()=>{
  const f=$('dbl');f.replaceChildren();
  S.posts.forEach(p=>{const w=el('label','chk'),c=el('input');c.type='checkbox';c.value=p.id;c.checked=p.status==='published';w.append(c,p.title+(p.status==='published'?' (terbit)':' (draft)'));f.append(w)});
  $('dbs').textContent='';$('db').showModal();
};
$('dbx').onclick=()=>$('db').close();
$('dbg').onclick=async()=>{
  const ids=[...$('dbl').querySelectorAll('input:checked')].map(c=>c.value),sel=S.posts.filter(p=>ids.includes(p.id));
  if(!sel.length){$('dbs').textContent='Pilih minimal satu posting.';return}
  $('dbs').textContent='Membangun…';
  try{const f=(await build(sel)).files,a=el('a');a.href=URL.createObjectURL(zip(f));a.download='paket-terbit.zip';a.click();$('dbs').textContent='Selesai: '+Object.keys(f).length+' file di paket-terbit.zip'}
  catch(e){$('dbs').textContent='Gagal: '+e.message}
};

const idb=new Promise((ok,no)=>{const r=indexedDB.open('cms-img',1);r.onupgradeneeded=()=>r.result.createObjectStore('i');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(m,f)=>{const d=await idb;return new Promise((ok,no)=>{const t=d.transaction('i',m),q=f(t.objectStore('i'));t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>no(t.error)})};
const iPut=(k,b)=>tx('readwrite',s=>s.put(b,k)),iGet=k=>tx('readonly',s=>s.get(k)),iDel=k=>tx('readwrite',s=>s.delete(k));
async function delImgs(pid){try{const ks=await tx('readonly',s=>s.getAllKeys());for(const k of ks)if(k.startsWith('images/'+pid+'/'))await iDel(k)}catch(e){}}
function vhtml(){const c=$('vv').cloneNode(true);c.querySelectorAll('img[data-p]').forEach(i=>{i.setAttribute('src',i.dataset.p);i.removeAttribute('data-p')});return c.innerHTML}
async function fixImgs(){for(const i of $('vv').querySelectorAll('img[src^="images/"]')){const p=i.getAttribute('src');i.dataset.p=p;let b=null;try{b=await iGet(p)}catch(e){}i.src=b?URL.createObjectURL(b):'../'+p}}
async function shrink(f){
  if(!/^image\/(jpeg|png|webp)$/.test(f.type))throw new Error('Format gambar harus JPG, PNG, atau WebP.');
  const bm=await createImageBitmap(f),w=Math.min(bm.width,1600),h=Math.round(bm.height*w/bm.width),c=document.createElement('canvas');
  c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(bm,0,0,w,h);
  let b=null;
  for(const q of [.85,.75,.65,.55]){b=await new Promise(r=>c.toBlob(r,'image/jpeg',q));if(b.size<=500e3)return b}
  if(b.size<=2e6)return b;
  throw new Error('Gambar masih lebih dari 2 MB setelah dikompres. Kecilkan gambar lalu coba lagi.');
}
async function addImage(f){
  const alt=(prompt('Teks alternatif gambar (wajib)')||'').trim();
  if(!alt){alert('Teks alternatif wajib diisi.');return null}
  try{const b=await shrink(f),path='images/'+E.id+'/img-'+Date.now().toString(36)+'.jpg';await iPut(path,b);return{path,alt,url:URL.createObjectURL(b)}}
  catch(e){alert(e.message);return null}
}
let SR=null;
$('bImg').onmousedown=e=>{e.preventDefault();const s=getSelection();SR=s.rangeCount&&$('vv').contains(s.anchorNode)?s.getRangeAt(0).cloneRange():null};
$('bImg').onclick=()=>$('fi').click();
$('mbi').onclick=()=>$('fi').click();
$('fi').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f||!E)return;
  const r=await addImage(f);if(!r)return;
  if(T==='M'){const m=$('mm');m.setRangeText(`![${r.alt.replace(/[\[\]]/g,'')}](${r.path})`,m.selectionStart,m.selectionEnd,'end')}
  else{
    $('vv').focus();const s=getSelection();let g=SR;
    if(!g){g=document.createRange();g.selectNodeContents($('vv'));g.collapse(false)}
    s.removeAllRanges();s.addRange(g);
    document.execCommand('insertHTML',false,`<img src="${r.url}" data-p="${r.path}" alt="${esc(r.alt)}">`);
  }
  dirty();
};

const GH='https://api.github.com';
const cfg=()=>{try{return JSON.parse(localStorage.getItem('cms-gh'))||{}}catch(e){return{}}},
tok=()=>{try{return sessionStorage.getItem('cms-token')||localStorage.getItem('cms-token-ls')||''}catch(e){return''}},
bytes=t=>typeof t==='string'?new TextEncoder().encode(t):t,hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function gsha(u){const h=new TextEncoder().encode('blob '+u.length+'\0'),a=new Uint8Array(h.length+u.length);a.set(h);a.set(u,h.length);return hex(await crypto.subtle.digest('SHA-1',a))}
function b64(u){let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)}
async function gh(method,path,body,raw){
  const c=cfg(),t=tok();if(!c.owner||!c.repo||!t)throw new Error('Isi pengaturan GitHub dan token dulu (tombol GitHub).');
  const r=await fetch(GH+'/repos/'+c.owner+'/'+c.repo+path,{method,headers:{Authorization:'Bearer '+t,Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
  if(!r.ok){
    const m=(await r.json().catch(()=>({}))).message||'';
    const e=new Error(r.status===401?'Token ditolak atau kedaluwarsa.':r.status===403?'Izin token kurang (perlu Contents: Read and write). '+m:r.status===404?'Repository, branch, atau izin token tidak ditemukan. '+m:(r.status===422&&method==='PATCH')?'KONFLIK: repository berubah sejak diperiksa. Tidak ada yang dikirim. Periksa ulang.':'GitHub '+r.status+': '+m);
    e.status=r.status;throw e;
  }
  return raw?r.text():r.json();
}
const br=()=>encodeURIComponent(cfg().branch||'main');
const TC={};
async function rtree(H){if(!TC[H]){const cm=await gh('GET','/git/commits/'+H);TC[H]=new Map((await gh('GET','/git/trees/'+cm.tree.sha+'?recursive=1')).tree.filter(e=>e.type==='blob').map(e=>[e.path,e.sha]))}return TC[H]}
async function rfile(H,path){const sh=(await rtree(H)).get(path);return sh?gh('GET','/git/blobs/'+sh,null,true):null}
async function checkSync(H){
  if(S.synced===H)return false;
  if(!S.synced){
    const t=await rfile(H,'data/posts.json'),r=t==null?[]:JSON.parse(t);
    if(r.map(x=>x.id).sort().join()===S.posts.filter(p=>p.status==='published').map(p=>p.id).sort().join()){S.synced=H;save();return false}
  }
  return true;
}
async function plan(extra){
  const H=(await gh('GET','/git/ref/heads/'+br())).object.sha;
  if(await checkSync(H))return{conflict:true};
  const cm=await gh('GET','/git/commits/'+H),tr=await gh('GET','/git/trees/'+cm.tree.sha+'?recursive=1');
  if(tr.truncated)throw new Error('Repository terlalu besar untuk diperiksa lewat browser.');
  const sel=S.posts.filter(p=>p.status==='published'||extra.includes(p.id)),B=await build(sel,true),
  tree=new Map(tr.tree.filter(e=>e.type==='blob').map(e=>[e.path,e.sha])),w=[];
  for(const[path,t]of Object.entries(B.files)){const u=bytes(t),s=await gsha(u);if(tree.get(path)!==s)w.push({path,u})}
  const del=[...tree.keys()].filter(k=>/^(published|content|images)\//.test(k)&&!(k in B.files)&&!B.kept.has(k));
  return{H,tree:cm.tree.sha,B,w,del,sel};
}
async function push(P,msg){
  const ents=[];
  for(const f of P.w){const b=await gh('POST','/git/blobs',{content:b64(f.u),encoding:'base64'});ents.push({path:f.path,mode:'100644',type:'blob',sha:b.sha})}
  for(const k of P.del)ents.push({path:k,mode:'100644',type:'blob',sha:null});
  const t=await gh('POST','/git/trees',{base_tree:P.tree,tree:ents}),cm=await gh('POST','/git/commits',{message:msg,tree:t.sha,parents:[P.H]});
  await gh('PATCH','/git/refs/heads/'+br(),{sha:cm.sha,force:false});
  return cm.sha;
}
async function pagesWait(C,say){
  for(let i=0;i<36;i++){
    await new Promise(r=>setTimeout(r,i?5000:1500));
    try{const b=await gh('GET','/pages/builds/latest');
      if(b.commit===C){if(b.status==='built'){say('Selesai. Situs sudah diperbarui di GitHub Pages.');return}if(b.status==='errored'){say('GitHub Pages gagal membangun situs: '+((b.error&&b.error.message)||'tanpa keterangan'));return}}
      say('Commit berhasil. Menunggu GitHub Pages…');
    }catch(e){say('Commit berhasil. Status Pages tidak bisa dibaca ('+e.message+'). Tunggu 1 sampai 2 menit lalu muat ulang situs.');return}
  }
  say('Commit berhasil, tapi Pages belum selesai setelah 3 menit. Cek tab Actions di GitHub.');
}
async function repull(){
  const H=(await gh('GET','/git/ref/heads/'+br())).object.sha,
  j=async n=>{const t=await rfile(H,'data/'+n);return t==null?null:JSON.parse(t)},
  rp=await j('posts.json')||[],rb=await j('blocks.json')||[],rs=await j('site.json'),out=[];let dem=0;
  for(const p of S.posts){
    const inR=rp.some(r=>r.id===p.id);
    if(p.status==='draft'||(p.changed&&inR))out.push(p);
    else if(p.status==='published'&&!inR){p.status='draft';p.changed=false;dem++;out.push(p)}
  }
  for(const r of rp)if(!out.some(p=>p.id===r.id)){
    const rt=async path=>(await rfile(H,path))||'',
    q={id:r.id,blockId:r.blockId,title:r.title,labels:r.labels||[],slug:r.slug,oldSlugs:r.oldSlugs||[],status:'published',format:r.format||'html',updatedAt:r.updatedAt,publishedHash:r.publishedHash,html:await rt('content/'+r.id+'.html')};
    if(q.format==='md')q.md=await rt('content/'+r.id+'.md');
    out.push(q);
  }
  const bl=[...rb];
  S.blocks.forEach(b=>{const i=bl.findIndex(x=>x.id===b.id);if(i>=0)bl[i]=b;else bl.push(b)});
  S.posts=out;S.blocks=bl;if(rs&&rs.links&&!S.siteDirty){SITE=rs;S.site=rs}S.synced=H;if(!bl.some(b=>b.id===A))A=bl[0]?bl[0].id:null;save();render();
  return dem;
}
let PL=null;
function openPub(pre){
  const l=$('dpl');l.replaceChildren();
  const dr=S.posts.filter(p=>p.status==='draft'),ch=S.posts.filter(p=>p.status==='published'&&p.changed);
  l.append(el('p','',ch.length?'Perubahan posting terbit yang ikut dikirim: '+ch.map(p=>p.title).join(', ')+'.':'Tidak ada perubahan pada posting terbit.'));
  const pl=S.posts.filter(p=>p.status==='draft'&&p.pulled);
  if(pl.length)l.append(el('p','','Akan ditarik dari situs saat Terbitkan sekarang: '+pl.map(p=>p.title).join(', ')+'.'));
  if(S.siteDirty)l.append(el('p','','Link navigasi berubah dan ikut dikirim.'));
  l.append(el('p','',dr.length?'Draft yang mau diterbitkan (yang tidak dicentang tetap rahasia di perangkat):':'Tidak ada draft.'));
  dr.forEach(p=>{const w=el('label','chk'),c=el('input');c.type='checkbox';c.value=p.id;c.checked=p.id===pre;w.append(c,p.title+(p.pulled?' (ditarik; centang hanya jika mau diterbitkan lagi)':''));l.append(w)});
  PL=null;$('dpg').disabled=true;$('dpc').disabled=false;$('dpr').hidden=true;$('dps').textContent='';$('dp').showModal();
}
$('pub').onclick=()=>openPub(null);
$('ept').onclick=()=>{clearTimeout(tm);if(D)commit();openPub(E.id)};
$('dpx').onclick=()=>$('dp').close();
$('dpc').onclick=async()=>{
  const s=$('dps');s.textContent='Memeriksa repository…';$('dpg').disabled=true;$('dpr').hidden=true;PL=null;
  try{
    const P=await plan([...$('dpl').querySelectorAll('input:checked')].map(c=>c.value));
    if(P.conflict){s.textContent='Repository berubah sejak terakhir kamu terbitkan (mungkin dari perangkat lain). Muat ulang dulu supaya perubahan itu tidak tertimpa.';$('dpr').hidden=false;return}
    PL=P;const n=P.w.length,d=P.del.length;
    s.textContent=(n||d)?`Siap: ${n} file baru atau berubah, ${d} file dihapus, ${P.sel.length} posting terbit.`+(d?' Dihapus: '+P.del.slice(0,8).join(', ')+(d>8?' …':'')+'.':''):'Tidak ada perubahan untuk dikirim.';
    $('dpg').disabled=!(n||d);
  }catch(e){s.textContent='Gagal: '+e.message}
};
$('dpg').onclick=async()=>{
  const s=$('dps');if(!PL)return;const P=PL;PL=null;$('dpg').disabled=true;$('dpc').disabled=true;s.textContent='Mengirim…';
  try{
    const C=await push(P,'Terbitkan via CMS '+new Date().toISOString().slice(0,16).replace('T',' '));
    S.siteDirty=false;P.sel.forEach(p=>{p.pulled=false;p.status='published';p.slug=P.B.sl[p.id];p.changed=false;p.publishedHash=P.B.hash[p.id]});
    S.synced=C;save();render();s.textContent='Commit berhasil ('+C.slice(0,7)+'). Menunggu GitHub Pages…';
    await pagesWait(C,m=>s.textContent=m);
  }catch(e){s.textContent='Gagal: '+e.message}
  $('dpc').disabled=false;
};
$('dpr').onclick=async()=>{const s=$('dps');s.textContent='Memuat ulang dari repository…';try{const n=await repull();s.textContent='Selesai dimuat ulang'+(n?' ('+n+' posting lokal yang tidak ada di repository dijadikan Draft, tidak dihapus)':'')+'. Klik Periksa lagi.';$('dpr').hidden=true}catch(e){s.textContent='Gagal: '+e.message}};
$('eun').onclick=()=>{
  if(!E||E.status!=='published')return;
  if(!confirm('Tarik terbit "'+E.title+'"? Halamannya dihapus dari situs pada Terbitkan berikutnya (tombol Terbitkan di bilah atas, jangan centang draf ini), tetapi isi lama tetap ada di riwayat commit repository publik.'))return;
  clearTimeout(tm);if(D)commit();E.status='draft';E.changed=false;E.pulled=true;save();$('eb').click();
};
$('gset').onclick=()=>{const c=cfg();$('go').value=c.owner||'';$('gr').value=c.repo||'';$('gb').value=c.branch||'main';$('gt').value=tok();$('gk').checked=!!localStorage.getItem('cms-token-ls');$('dg').returnValue='';$('dg').showModal()};
$('dg').onclose=()=>{
  if($('dg').returnValue==='ok'){localStorage.setItem('cms-gh',JSON.stringify({owner:$('go').value.trim(),repo:$('gr').value.trim(),branch:$('gb').value.trim()||'main'}));try{const t=$('gt').value.trim();sessionStorage.setItem('cms-token',t);if($('gk').checked)localStorage.setItem('cms-token-ls',t);else localStorage.removeItem('cms-token-ls')}catch(e){}}
  $('gt').value='';
};
$('gx').onclick=()=>{try{sessionStorage.removeItem('cms-token');localStorage.removeItem('cms-token-ls')}catch(e){}$('gt').value='';$('dg').close('cancel')};

$('sset').onclick=()=>{
  const f=$('dsf');f.replaceChildren();
  [0,1,2,3].map(i=>SITE.links[i]||{label:'Link '+(i+1),url:'#'}).forEach((l,i)=>{
    const w=el('div','lk'),a=el('input'),b=el('input');
    a.value=l.label;a.maxLength=30;a.setAttribute('aria-label','Nama Link '+(i+1));
    b.value=l.url;b.placeholder='https://… atau #';b.setAttribute('aria-label','Alamat Link '+(i+1));
    w.append(a,b);f.append(w);
  });
  $('dss').textContent='';$('ds').showModal();
};
$('dsx').onclick=()=>$('ds').close();
$('dsg').onclick=()=>{
  const links=[];
  for(const[i,w]of[...$('dsf').children].entries()){
    const[a,b]=w.querySelectorAll('input'),u=b.value.trim()||'#';
    if(!/^(https?:\/\/\S+|#)$/i.test(u)){$('dss').textContent='Alamat Link '+(i+1)+' harus diawali http:// atau https:// (atau # jika kosong).';return}
    links.push({label:a.value.trim()||'Link '+(i+1),url:u});
  }
  SITE={links};S.site=SITE;S.siteDirty=true;save();$('ds').close();
};

$('esl').onchange=()=>{
  if(!E)return;
  const v=$('esl').value.trim().toLowerCase(),old=E.slug||'';
  if(v===old)return;
  if(!v&&E.status==='draft'){E.slug='';dirty();return}
  const bad=!v?'Alamat tidak boleh kosong untuk posting terbit.':!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v)?'Alamat hanya boleh huruf kecil, angka, dan tanda hubung.':S.posts.some(p=>p!==E&&(p.slug===v||(p.oldSlugs||[]).includes(v)))?'Alamat itu sudah dipakai posting lain.':'';
  if(bad){alert(bad);$('esl').value=old;return}
  if(E.status==='published'&&old){
    if(!confirm('Ganti alamat dari "'+old+'" ke "'+v+'"? Alamat lama akan dialihkan ke alamat baru saat Terbitkan.')){$('esl').value=old;return}
    E.oldSlugs=[...new Set([...(E.oldSlugs||[]),old])].filter(x=>x!==v);
  }
  E.slug=v;$('esl').value=v;dirty();
};
load();
})();
