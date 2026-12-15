(()=>{
const root=new URL('.',document.currentScript.src).href,
$=s=>document.querySelector(s),art=$('article'),side=$('aside'),
WEL='<h1>Selamat datang</h1><p>Pilih konten di sebelah kiri.</p>';
let P=null,X=null;
const slugOf=u=>{const m=u.pathname.match(/\/published\/([^/]+)\.html$/);return m?m[1]:null},
isHome=u=>u.href===root||u.href===root+'index.html';
async function data(){if(!P){[P,X]=await Promise.all(['posts','search-index'].map(n=>fetch(root+'data/'+n+'.json').then(r=>{if(!r.ok)throw 0;return r.json()})))}}
async function show(u,push){
  try{
    await data();
    const s=slugOf(u),p=s&&P.find(x=>x.slug===s);
    if((s&&!p)||(!s&&!isHome(u)))throw 0;
    let html=WEL,t='Home';
    if(p){const r=await fetch(root+'content/'+p.id+'.html');if(!r.ok)throw 0;const h=document.createElement('h1');h.textContent=p.title;html=h.outerHTML+'\n'+(await r.text()).replace(/(src=")images\//g,'$1'+root+'images/');t=p.title}
    art.innerHTML=html;document.title=t;
    side.querySelectorAll('a').forEach(a=>{if(s&&slugOf(new URL(a.href))===s)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
    if(push)history.pushState(null,'',u.href);
    art.tabIndex=-1;art.focus({preventScroll:true});scrollTo(0,0);
  }catch(e){location.href=u.href}
}
document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest('a[href]');if(!a||a.target)return;
  const u=new URL(a.href);
  if(u.origin!==location.origin||!(slugOf(u)||isHome(u)))return;
  e.preventDefault();if(u.href!==location.href)show(u,true);
});
addEventListener('popstate',()=>show(new URL(location.href),false));
history.replaceState(null,'',location.href);
document.querySelectorAll('nav a,aside a').forEach(a=>{if(a.getAttribute('href')[0]!=='#')a.setAttribute('href',a.href)});
const box=$('#q'),ql=$('#ql'),nr=$('#nr');
if(box){
  $('.s').hidden=false;let lab=null;
  async function filt(){
    try{await data()}catch(e){return}
    const q=box.value.toLowerCase().split(/\s+/).filter(Boolean);let n=0;
    side.querySelectorAll('li').forEach(li=>{
      const a=li.querySelector('a'),e=a&&X.find(x=>x.slug===slugOf(new URL(a.href))),
      hay=e?(e.title+' '+e.block+' '+e.labels.join(' ')+' '+e.text).toLowerCase():'',
      ok=!!e&&q.every(w=>hay.includes(w))&&(!lab||e.labels.includes(lab));
      li.hidden=!ok;if(ok)n++;
    });
    side.querySelectorAll('h3').forEach(h=>{h.hidden=!h.nextElementSibling.querySelector('li:not([hidden])')});
    nr.hidden=n>0;
  }
  data().then(()=>[...new Set(X.flatMap(x=>x.labels))].sort().forEach(l=>{
    const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=l;
    b.onclick=()=>{lab=lab===l?null:l;ql.querySelectorAll('button').forEach(c=>c.classList.toggle('on',c.textContent===lab));filt()};ql.append(b);
  })).catch(()=>{});
  box.addEventListener('input',filt);
}
})();
