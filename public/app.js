{
const $=i=>document.getElementById(i),e=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const GEN=['劇情','喜劇','動作','科幻','恐怖','懸疑','愛情','動畫','紀錄片','奇幻','其他'],PLA=['電影院','串流','影展','電視或光碟','飛機上','其他'];
const BASE=[['best','年度最佳電影','film'],['dir','最佳導演','person'],['lead','最佳主角','person'],['supp','最佳配角','person'],['music','最佳配樂','film'],['cry','最催淚','film'],['gem','最意外的驚喜','film'],['bad','最讓我失望','film'],['again','最想再看一次','film'],['pal','年度最佳影伴','person']];
const F=['title','date','rating','genre','place','mins','director','who','times','note'];
const PAL=[['#e9b9a6','#d98a75','#f6e6c4','#6d4a63'],['#bcd0dd','#7f9fbd','#f6efdc','#34506b'],['#e6c4cc','#c98a9b','#faf3ec','#6e3a4c'],['#e8d3a0','#d19a5b','#f8f0d8','#55694c'],['#c9c4dd','#8f87b8','#f0dba8','#38345c'],['#c9d6c0','#8ba98c','#e58f8a','#2f5247']];
let mine={films:{},awards:{}},data=mine,demo=false,ready=false,edit=null,aw=null,undo=null,tt,img='',cards=[],pos=0,open={};
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.codePointAt(0))>>>0;return h};
const src=im=>im[0]==='/'?'https://image.tmdb.org/t/p/w500'+im:im;
function ph(t,im){
  if(im&&!Store.IMG.test(im))im='';
  if(im)return`<span class="ph"><img src="${e(src(im))}" alt="${e(t)}" crossorigin="anonymous" loading="lazy"></span>`;
  if(!demo)return`<span class="ph no"><b>${e(t)}</b></span>`;
  const h=hash(t||'x'),p=PAL[h%6];return`<span class="ph" style="--a:${p[0]};--b:${p[1]};--c:${p[2]};--d:${p[3]}"><svg viewBox="0 0 80 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#s${(h>>>5)%6}"/></svg><b>${e(t)}</b></span>`}
const imgOf=t=>films().find(f=>f.title===t&&f.img)?.img||'';
const card=(c)=>`<span class="cd ${c.n?'n':''}" style="display:block;background:${c.bg}">${c.h}</span>`;
function toast(m,u){clearTimeout(tt);$('tm').textContent=m;undo=u||null;([...document.querySelectorAll('dialog[open]')].at(-1)||document.body).append($('toast'));$('tu').hidden=!u;$('toast').hidden=false;tt=setTimeout(()=>$('toast').hidden=true,u?8000:4500)}
async function put(col,id,v){
  if(v)data[col][id]=v;else delete data[col][id];
  render();
  if(demo)return true;
  try{Store.set(col,id,v);return true}catch(x){toast('手機存不下了，請先匯出備份，或把自己上傳的圖片換成「找封面」。');return false}
}
const films=()=>Object.entries(data.films).map(([id,f])=>({...f,id,rating:+f.rating||0,mins:+f.mins||0,times:Math.max(1,+f.times||1),date:/^2026-\d\d-\d\d$/.test(f.date)?f.date:''}));
const byDate=(a,b)=>(a.date||'9')<(b.date||'9')?-1:(a.date||'9')>(b.date||'9')?1:0;
function awards(){
  const o=BASE.map(([id,name,kind],i)=>({id,name,kind,noms:[],win:-1,why:'',o:i,...data.awards[id]}));
  for(const[id,a]of Object.entries(data.awards))if(!BASE.some(b=>b[0]===id))o.push({noms:[],win:-1,why:'',o:99,...a,id});
  return o.filter(a=>!a.hidden).map(a=>({...a,noms:Array.isArray(a.noms)?a.noms:[]})).sort((a,b)=>a.o-b.o);
}
const won=()=>awards().filter(a=>a.noms[a.win]);
const tally=(l,k)=>{const m={};for(const x of l)if(x[k])m[x[k]]=(m[x[k]]||0)+1;return Object.entries(m).sort((a,b)=>b[1]-a[1])};
const md=f=>f.date?f.mon?`${+f.date.slice(5,7)} 月`:`${+f.date.slice(5,7)}/${+f.date.slice(8)}`:'';
function build(){
  const l=films().sort(byDate),n=l.length,C=[],rated=l.filter(f=>f.rating),timed=l.filter(f=>f.mins),h=Math.round(timed.reduce((s,f)=>s+f.mins*f.times,0)/60),tm=l.reduce((s,f)=>s+f.times,0),mo=[...l].sort((a,b)=>b.times-a.times)[0],W=won();
  const uniq=a=>[...new Map(a.map(f=>[f.title,f])).values()],top=uniq([...rated].sort((a,b)=>b.rating-a.rating));
  const pic=[...l.filter(f=>f.img),...l.filter(f=>!f.img)],U=uniq(demo?l:pic.filter(f=>f.img).length>3?pic.filter(f=>f.img):pic);
  const wall=(k,c,x='')=>`<span class="wl" style="grid-template-columns:repeat(${c},minmax(0,1fr));${x}">${U.slice(0,k).map(f=>ph(f.title,f.img)).join('')}</span>`,blank=(k,c,x='')=>`<span class="wl" style="grid-template-columns:repeat(${c},minmax(0,1fr));${x}">${'<span class="ph no"><b></b></span>'.repeat(k)}</span>`;
  const fit=U.length>=16?[16,4]:U.length>=9?[9,3]:U.length>=4?[4,2]:[1,1];
  C.push({k:'cover',d:{U:U.slice(0,fit[0]),cols:fit[1],total:n},bg:'#fff',h:`<div><span class="t">2026</span>${n?wall(fit[0],fit[1],`margin:auto;width:${fit[1]===1?60:fit[1]===4?72:68}cqw`):blank(9,3,'margin:auto;width:68cqw')}<span class="t">movie recap</span><p class="q">${n?n+' 部電影':'封面會排在這裡'}</p></div>`,go:n?'':'demo'});
  if(!n){
    C.push({bg:'#0d0d0d',n:1,h:`<div><span class="t">每部片都有封面</span>${blank(1,1,'margin:auto;width:50cqw')}<p class="q">打片名就能找到封面，也可以用自己的票根照。</p></div>`,go:'add'});
    C.push({bg:'#fff',h:`<div><span class="t">也可以先打片名</span>${blank(3,3,'margin:auto')}<p class="q">貼上整串片單，封面之後再補。</p></div>`,go:'bulk'});
    C.push({bg:'#f0f0ed',h:`<div><span style="margin:auto;background:#fff;width:66cqw;padding:20cqw 6cqw"><span class="t">最後，把獎頒給誰？</span><p>選好得主，再逐一揭曉。</p></span></div>`,go:'prize'});
    return C}
  const s=[];if(tm>n)s.push(`連重看一共 ${tm} 次`);if(h)s.push(`約 ${h} 小時${h>=24?`，等於 ${(h/24).toFixed(1)} 天`:''}${timed.length<n?`（只算有填片長的 ${timed.length} 部）`:''}`);if(rated.length)s.push(`平均 ${(rated.reduce((a,f)=>a+f.rating,0)/rated.length).toFixed(1)} 分`);
  C.push({k:'count',d:{total:n,s,U:U.slice(0,5)},bg:'#0d0d0d',n:1,h:`<div><span class="t">這一年看了</span><span class="big" style="margin:auto 0 3cqw">${n}</span><span class="t">部電影</span>${wall(5,5,'margin:12cqw 0 auto')}${s.map(x=>`<p class="q">${x}</p>`).join('')}</div>`});
  const m=Array.from({length:12},(_,i)=>l.filter(f=>f.date&&+f.date.slice(5,7)===i+1)),nd=l.filter(f=>!f.date).length;
  if(nd<n)C.push({k:'month',d:{m:m.map(x=>({n:x.length,f:x.find(y=>y.img)||[...x].sort((a,b)=>b.rating-a.rating)[0]}))},bg:'#fff',h:`<div><span class="t">month by month</span><span class="mo">${m.map((x,i)=>{const f=x.find(y=>y.img)||[...x].sort((a,b)=>b.rating-a.rating)[0];return`<i>${f?ph(f.title,f.img):'<span class="e"></span>'}${i+1} 月<span class="q">・${x.length}</span></i>`}).join('')}</span>${nd?`<p class="q" style="font-size:4cqw">另有 ${nd} 部沒填日期</p>`:''}</div>`});
  if(top.length)C.push({k:'top',d:{t:top.slice(0,5)},bg:'#fff',h:`<div style="padding-top:11cqw"><span class="t">今年最愛</span><span class="tp" style="margin-top:4cqw">${top.slice(0,5).map(f=>`<i>${ph(f.title,f.img)}<span class="nm1">${e(f.title)}</span><span class="q">${f.rating} 分</span></i>`).join('')}</span></div>`});
  const g=tally(l,'genre').slice(0,8),pl=tally(l,'place')[0],who=tally(l,'who')[0];
  if(g.length||pl||who)C.push({k:'genre',d:{g,l:[pl&&`最常在${pl[0]}看・${pl[1]} 部`,who&&`最常和${who[0]}一起看・${who[1]} 部`].filter(Boolean)},bg:'#fff',h:`<div><span class="t">都看些什麼</span><span class="gb">${g.map(([a,c])=>`<i>${e(a)}<u style="width:${c/g[0][1]*100}%"></u><b>${c}</b></i>`).join('')}</span>${pl?`<p>最常在${e(pl[0])}看<span class="q">・${pl[1]} 部</span></p>`:''}${who?`<p>最常和${e(who[0])}一起看<span class="q">・${who[1]} 部</span></p>`:''}</div>`});
  const x=[],dt=l.filter(f=>f.date),bm=Math.max(...m.map(y=>y.length)),lg=[...timed].sort((a,b)=>b.mins-a.mins)[0],ag=l.filter(f=>f.again).length,low=[...rated].sort((a,b)=>a.rating-b.rating)[0];
  if(dt.length){const sure=(f)=>!f.mon||dt.filter(y=>y.date.slice(0,7)===f.date.slice(0,7)).length===1;if(sure(dt[0]))x.push(['第一部・'+md(dt[0]),dt[0].title]);if(dt.length>1&&sure(dt.at(-1)))x.push(['最近一部・'+md(dt.at(-1)),dt.at(-1).title]);x.push([`看最多的月份・${bm} 部`,m.map((y,i)=>y.length===bm?i+1+' 月':'').filter(Boolean).join('、')])}
  if(mo.times>1)x.unshift([`看最多次・${mo.times} 次`,mo.title]);if(lg)x.push([`最長的一部・${lg.mins} 分鐘`,lg.title]);if(low&&top.length>1)x.push([`分數最低・${low.rating} 分`,low.title]);if(ag)x.push(['重看','共 '+ag+' 部']);
  if(x.length)C.push({k:'little',d:{x:x.slice(0,6)},bg:'#0d0d0d',n:1,h:`<div><span class="t">一些小事</span><span class="fa">${x.slice(0,6).map(([a,b])=>`<span><span class="q">${e(a)}</span><b>${e(b)}</b></span>`).join('')}</span></div>`});
  const S=[...W.filter(a=>a.id!=='best'),...W.filter(a=>a.id==='best')];
  C.push({k:'awards',d:{n:S.length},bg:'#f0f0ed',go:S.length?'':'prize',h:`<div><span style="margin:auto;background:#fff;color:#151515;width:66cqw;padding:20cqw 6cqw"><span class="t">2026 awards</span><p>${S.length?`${S.length} 個獎，點開揭曉`:'還沒選出得主，點這裡去挑'}</p></span></div>`});
  S.forEach(a=>{const w=a.noms[a.win],t=w.f||w.n,on=!!open[a.id];C.push({k:'award',d:{name:a.name,who:w.n,sub:w.f,why:a.why,f:{title:t,img:imgOf(t)}},only:1,id:a.id,bg:'#fff',h:`<div><span class="t">${e(a.name)}</span><p class="q" style="font-size:4.2cqw">${a.noms.length>1?'入圍・'+a.noms.map(y=>e(y.n)).join('、'):''}</p><span class="dv ${on?'':'off'}">${ph(t,imgOf(t))}<strong>${on?e(w.n):''}</strong>${on?`${w.f?`<small>《${e(w.f)}》</small>`:''}${a.why?`<small>${e(a.why)}</small>`:''}`:'<small>點一下揭曉</small>'}</span></div>`})});
  if(S.length)C.push({k:'fin',d:{S:S.map(a=>[a.name,a.noms[a.win].n])},only:1,fin:1,n:1,bg:'#0d0d0d',h:`<div><span class="t">2026 得獎名單</span><span class="fl">${S.map(a=>`<i><span class="q">${e(a.name)}</span><b>${e(a.noms[a.win].n)}</b></i>`).join('')}</span></div>`});
  return C;
}
function render(){
  const l=films(),n=l.length,r=l.filter(f=>f.rating),h=Math.round(l.reduce((s,f)=>s+f.mins*f.times,0)/60),tm=l.reduce((s,f)=>s+f.times,0);
  $('demo').hidden=!demo;$('demoOn').hidden=demo||n>0||!ready;$('play').hidden=!n;$('all').hidden=!n;
  if(ready||demo)$('sub').textContent=n?'':'先加第一部片，或看看示範的樣子。';
  $('nums').textContent=n?[n+' 部',tm>n&&'看了 '+tm+' 次',h&&h+' 小時',r.length&&'平均 '+(r.reduce((s,f)=>s+f.rating,0)/r.length).toFixed(1)+' 分'].filter(Boolean).join('・'):'';
  const ms=l.filter(f=>!f.img).length;$('miss').hidden=demo||!ms;$('miss').textContent=`還有 ${ms} 部沒有封面`;
  spec(l);cards=build();$('rec').innerHTML=cards.map((c,i)=>c.only?'':`<button data-c="${i}">${card(c)}</button>`).join('');
  $('awards').innerHTML=awards().map(a=>{const w=a.noms[a.win],t=w&&(w.f||w.n);return`<button data-aw="${e(a.id)}" class="${w?'w':''}"><span class="o">${w?ph(t,imgOf(t)):'+'}</span>${e(a.name)}${w?`<small>${e(w.n)}</small>`:a.noms.length?`<small>${a.noms.length} 個入圍</small>`:''}</button>`}).join('');
  if(n)list();if($('v').open)drawV();
}
let cur='';
function spec(l){
  const o=[...l].sort(byDate);if(!o.some(f=>f.id===cur))cur=([...o].sort((a,b)=>(!!b.img-!!a.img)||b.rating-a.rating)[0]||{}).id||'';
  const strip=(f,m)=>`<button data-s="${e(f.id)}" class="${f.id===cur?'on':''}" aria-label="${e(f.title)}">${ph(f.title,f.img)}${m?`<span class="mt">${m}</span>`:''}</button>`;
  let h='';for(let i=1;i<=12;i++){const x=o.filter(f=>f.date&&+f.date.slice(5,7)===i);h+=x.length?x.map((f,k)=>strip(f,k?'':i)).join(''):`<button class="${o.length?'em':''}" data-m="${i}" aria-label="${i} 月，新增電影"><span class="ph no"></span><span class="mt">${i}</span></button>`}
  const un=o.filter(f=>!f.date).map((f,k)=>strip(f,k?'':'日期未填')).join('');h=o.some(f=>f.date)?h+un:un+h;$('spec').innerHTML=h;cap()}
function cap(){const f=films().find(x=>x.id===cur);$('cap').innerHTML=f?`${e(f.title)}<br><span>${[md(f),f.rating&&f.rating+' 分',f.times>1&&'看了 '+f.times+' 次'].filter(Boolean).join('・')||'日期未填'}</span>`:'<span>一月到十二月，看過的電影會照日期排在這裡</span>'}
function pick(b){if(!b?.dataset.s||b.dataset.s===cur)return;cur=b.dataset.s;$('spec').querySelectorAll('.on').forEach(x=>x.classList.remove('on'));b.classList.add('on');cap()}
$('spec').addEventListener('pointerover',v=>{if(v.pointerType==='mouse')pick(v.target.closest('button'))});
$('spec').addEventListener('focusin',v=>{if(v.target.matches(':focus-visible'))pick(v.target)});
$('spec').onclick=v=>{const b=v.target.closest('button');if(!b)return;if(b.dataset.m){openFilm();setD(mk(b.dataset.m,1),true)}else if(b.dataset.s===cur)openFilm(cur);else pick(b)};
function list(){
  const q=$('q').value.trim().toLowerCase(),s=$('sort').value;let l=films().filter(f=>!q||[f.title,f.director,f.genre,f.who,f.place,f.note].join(' ').toLowerCase().includes(q)).sort(byDate);
  if(s==='d')l=[...l.filter(f=>f.date).reverse(),...l.filter(f=>!f.date)];if(s==='r')l.sort((a,b)=>b.rating-a.rating);
  $('none').hidden=l.length>0;
  $('list').innerHTML=l.map(f=>`<button data-film="${e(f.id)}">${ph(f.title,f.img)}<p><strong>${e(f.title)}</strong><span>${[md(f),f.rating&&f.rating+' 分',f.times>1?`看了 ${f.times} 次`:f.again&&'重看'].filter(Boolean).join('，')||'補上日期和評分'}</span></p></button>`).join('');
}
function drawV(){pos=Math.min(pos,cards.length-1);const c=cards[pos];$('vs').innerHTML=card(c);$('bars').className=c.n?'n':'';$('bars').innerHTML=cards.map((_,i)=>`<i class="${i<=pos?'y':''}"></i>`).join('');$('cp').hidden=!c.fin;$('cp').textContent='複製得獎名單'}
function play(i){if(!films().length)return;open={};cards=build();pos=i;drawV();$('v').showModal();$('vn').focus()}
function next(){const c=cards[pos];if(c.id&&!open[c.id]){open[c.id]=1;cards=build();drawV();const d=$('vs').querySelector('.dv');d.classList.add('off');void d.offsetWidth;requestAnimationFrame(()=>d.classList.remove('off'));return}if(pos<cards.length-1){pos++;drawV()}else $('v').close()}
const prev=()=>{if(pos){pos--;drawV()}};
$('vn').onclick=next;$('vp').onclick=prev;$('vx').onclick=()=>$('v').close();
$('v').onkeydown=v=>{if(v.key==='ArrowRight'){v.preventDefault();next()}if(v.key==='ArrowLeft'){v.preventDefault();prev()}};
$('cp').onclick=async()=>{const t='我的 2026 電影回顧得獎名單\n'+won().map(s=>`${s.name}：${s.noms[s.win].n}${s.noms[s.win].f?`《${s.noms[s.win].f}》`:''}`).join('\n');try{await navigator.clipboard.writeText(t);$('cp').textContent='已複製'}catch{$('cp').textContent='無法複製'}};
$('play').onclick=()=>play(0);$('show').onclick=()=>{const i=cards.findIndex(c=>c.id);i<0?toast('先在下面選出至少一位得主'):play(i-1)};
$('rec').onclick=v=>{const b=v.target.closest('[data-c]');if(!b)return;const g=cards[+b.dataset.c].go;if(g==='prize')$('prize').scrollIntoView({behavior:'smooth'});else if(g==='demo')$('demoOn').click();else if(g)$(g).click();else play(+b.dataset.c)};
$('rec').onkeydown=v=>{const d={ArrowRight:1,ArrowLeft:-1}[v.key];if(d){v.preventDefault();$('rec').scrollBy({left:d*300,behavior:'smooth'})}};

const opts=(a,z)=>`<option value="">${z}</option>`+a.map(x=>`<option>${e(x)}</option>`).join('');
$('f-genre').innerHTML=opts(GEN,'未填');$('f-place').innerHTML=opts(PLA,'未填');
const ro=()=>$('ro').textContent=+$('f-rating').value?$('f-rating').value+' 分':'未評分';$('f-rating').oninput=ro;
$('f-mon').innerHTML='<option value="">不記得</option>'+Array.from({length:12},(_,i)=>`<option value="${i+1}">${i+1} 月</option>`).join('');
function setD(d,mon){$('f-date').value=d||'';$('f-mon').value=d?+d.slice(5,7):'';$('f-day').value=d&&!mon?+d.slice(8):''}
const getD=()=>{const m=$('f-mon').value,d=$('f-day').value;if(!m)return{date:'',mon:false};const x=d?mk(m,d):'';return x?{date:x,mon:false}:{date:mk(m,1),mon:true}};
function openFilm(id){
  edit=id||null;const f=data.films[id]||{};for(const k of F)$('f-'+k).value=f[k]??(k==='rating'?0:'');$('f-again').checked=!!f.again;ro();
  setD(f.date,f.mon);if(!id){const d=new Date();if(d.getFullYear()===2026)setD(mk(d.getMonth()+1,d.getDate()))}
  $('fh').textContent=id?'編輯電影':'新增電影';$('fdel').hidden=!id;img=f.img||'';ask++;$('fp').hidden=true;$('fp').innerHTML='';pv();$('fd').showModal();
}
$('ff').onsubmit=async v=>{v.preventDefault();const f={};for(const k of F)f[k]=$('f-'+k).value.trim();if(!f.title)return;Object.assign(f,getD());f.rating=+f.rating;f.mins=+f.mins||0;f.times=Math.max(1,Math.round(+f.times)||1);f.again=$('f-again').checked;if(img)f.img=img;const nw=!edit,id=edit||uid();$('fd').close();if(await put('films',id,f))toast(nw?`已加入《${f.title}》`:'已更新')};
$('fdel').onclick=async()=>{const id=edit,f=data.films[id];$('fd').close();if(await put('films',id,null))toast(`已刪除《${f.title}》`,()=>put('films',id,f))};
const pv=()=>{$('pv').innerHTML=ph($('f-title').value,img,false);$('prm').hidden=!img;};
$('prm').onclick=()=>{img='';pv()};
async function up(f){const b=await createImageBitmap(f),k=Math.min(1,600/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.78)}
async function one(f){const at=edit;$('plb').textContent='上傳中';$('fsave').disabled=true;try{const id=await up(f);if($('fd').open&&edit===at){img=id;pv()}}catch(x){toast('這張封面沒有上傳成功，請換成 JPG 或 PNG 再試一次。')}$('plb').textContent='用自己的圖';$('fsave').disabled=false}
$('f-img').onchange=v=>{const f=v.target.files[0];v.target.value='';if(f)one(f)};
let Q=[];
const guess=n=>{const t=n.replace(/\.[^.]+$/,'').replace(/[_+-]+/g,' ').replace(/\s*(\(\d+\)|poster|海報|封面)\s*/gi,' ').trim();return/^(img|image|dsc|download|下載|未命名|untitled|截圖|螢幕|screenshot|photo|line|messageimage)/i.test(t)||/^[\da-f\s]*$/i.test(t)?'':t.slice(0,120)};
function take(fl){
  const l=[...fl].filter(f=>f.type.startsWith('image/'));if(!l.length)return;
  if(demo)return toast('示範片單不能放自己的圖，先按「換我的」。');
  if($('fd').open)return one(l[0]);if($('md').open&&!$('cd').open&&l.length===1)return act&&fill(act,l[0]);
  for(const f of l)Q.push({f,u:URL.createObjectURL(f),t:guess(f.name)});drawQ();if(!$('cd').open)$('cd').showModal()}
function drawQ(){
  const has=films();$('c-dl').innerHTML=[...new Set([...has.filter(f=>!f.img),...has].map(f=>f.title))].map(t=>`<option value="${e(t)}">`).join('');
  $('crow').innerHTML=Q.map((q,i)=>`<div class="cr"><img src="${q.u}" alt=""><label>片名<input id="cq-${i}" data-q="${i}" list="c-dl" maxlength="120" value="${e(q.t)}" placeholder="這是哪一部？"></label><button data-x="${i}">移除</button></div>`).join('')}
$('crow').oninput=v=>{if(v.target.dataset.q)Q[+v.target.dataset.q].t=v.target.value};
$('crow').onclick=v=>{const x=v.target.dataset.x;if(x!==undefined){Q.splice(+x,1);Q.length?drawQ():$('cd').close()}};
$('cd').onclose=()=>{Q.forEach(q=>URL.revokeObjectURL(q.u));Q=[]};
$('csave').onclick=async()=>{
  const go=Q.filter(q=>q.t.trim());if(!go.length)return toast('先填上片名');let ok=0;$('csave').disabled=true;
  for(const q of go){$('csave').textContent=`上傳中 ${ok+1}/${go.length}`;try{const id=await up(q.f),t=q.t.trim(),old=films().filter(f=>f.title===t);let good=true;
    if(old.length)for(const f of old)good=await put('films',f.id,{...data.films[f.id],img:id})&&good;else good=await put('films',uid(),{title:t,date:'',rating:0,mins:0,img:id});
    if(good){ok++;URL.revokeObjectURL(q.u);Q.splice(Q.indexOf(q),1)}}catch(x){}}
  $('csave').disabled=false;$('csave').textContent='全部放上';if(!Q.length){$('cd').close();toast(`已放上 ${ok} 張封面`)}else{drawQ();toast(`放上 ${ok} 張，還有 ${Q.length} 張沒填片名或沒上傳成功。`)}};
let act='',busy=false;
function drawM(){
  const l=films().filter(f=>!f.img).sort(byDate);if(!l.length){if($('md').open){$('md').close();toast('封面都放好了')}return}
  if(!l.some(f=>f.id===act))act=l[0].id;$('mh').textContent=`補封面，還有 ${l.length} 部`;
  $('mrow').innerHTML=l.map(f=>`<div class="mr">${ph('','')}<div>${e(f.title)}</div><button data-film="${e(f.id)}">選封面</button></div>`).join('')}
async function api(p){const r=await fetch('/api/tmdb?'+new URLSearchParams(p));const j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error||(r.status===429?'查得太快了，等一分鐘再試':'暫時連不上電影資料庫，稍後再試'));return j}
const TM=p=>'https://image.tmdb.org/t/p/w342'+p,safe=p=>Store.IMG.test(p)&&p[0]==='/';
const grid=(l,f)=>`<div class="fg">${l.filter(x=>safe(f(x).p)).map(x=>{const o=f(x);return`<button type="button" ${o.a}><img src="${e(TM(o.p))}" alt="${e(o.t||'封面')}" crossorigin="anonymous" loading="lazy">${o.t?`<span>${e(o.t)}</span>`:''}</button>`}).join('')}</div>`;
let ask=0;
$('ft').onclick=async()=>{const q=$('f-title').value.trim();if(!q)return toast('先填片名');const me=++ask;$('fp').hidden=false;$('fp').textContent='正在找封面';
  try{const {results:r=[]}=await api({q});if(me!==ask)return;if(!r.length){$('fp').textContent='找不到這部片，試試英文片名，或用自己的圖。';return}$('fp').innerHTML='<p class="hint">是哪一部？</p>'+grid(r,m=>({p:m.poster,t:m.title+(m.year?'，'+m.year:''),a:`data-mid="${+m.id}" data-p="${e(m.poster)}"`}))}catch(x){if(me===ask)$('fp').textContent=x.message}};
$('fp').onclick=async v=>{const b=v.target.closest('button');if(!b)return;img=b.dataset.p;pv();$('fp').querySelectorAll('.on').forEach(y=>y.classList.remove('on'));b.classList.add('on');if(!b.dataset.mid)return;const me=++ask;
  try{const d=await api({id:b.dataset.mid});if(me!==ask)return;if(!$('f-mins').value&&d.mins)$('f-mins').value=d.mins;if(!$('f-director').value)$('f-director').value=d.director||'';if(!$('f-genre').value)$('f-genre').value=d.genre||'';
    $('fp').innerHTML=(d.posters||[]).length>1?'<p class="hint">已選好，也可以換一張</p>'+grid(d.posters,p=>({p,a:`data-p="${e(p)}" ${p===img?'class="on"':''}`})):''}catch(x){}};
$('mauto').onclick=async()=>{const l=films().filter(f=>!f.img).sort(byDate);let ok=0,err='';$('mauto').disabled=true;
  for(const f of l){$('mauto').textContent=`正在配 ${ok+1}/${l.length}`;try{const {results:r=[]}=await api({q:f.title}),m=r.find(y=>y.title===f.title&&y.year>='2025')||r.find(y=>y.title===f.title)||r[0];if(!m||!safe(m.poster))continue;let d={};if(!f.mins||!f.director||!f.genre)d=await api({id:m.id}).catch(()=>({}));const o=data.films[f.id];if(!o)continue;if(await put('films',f.id,{...o,img:m.poster,mins:o.mins||d.mins||0,director:o.director||d.director||'',genre:o.genre||d.genre||''}))ok++}catch(x){err=x.message;break}}
  $('mauto').disabled=false;$('mauto').textContent='自動配上全部';drawM();toast(err||`配好 ${ok} 部，看一下有沒有配錯，點電影就能換`)};
$('fd').addEventListener('close',()=>{if($('md').open)drawM()});
async function fill(id,file){if(busy)return;busy=true;act=id;drawM();try{const u=await up(file),f=data.films[id];const l=films().filter(x=>!x.img).sort(byDate),i=l.findIndex(x=>x.id===id);const nx=l[i+1]||l[0];if(await put('films',id,{...f,img:u}))act=nx?.id||''}catch(x){toast('這張沒有上傳成功，請換一張 JPG 或 PNG。')}busy=false;drawM()}
$('mmany').onclick=()=>$('c-file').click();$('cd').addEventListener('close',()=>{if($('md').open)drawM()});
$('cov').onclick=$('miss').onclick=()=>{if(demo)return toast('示範片單不能放自己的圖，先按「換我的」。');if(films().some(f=>!f.img)){act='';drawM();$('md').showModal()}else $('c-file').click()};
$('c-file').onchange=v=>{const l=[...v.target.files];v.target.value='';take(l)};
document.addEventListener('paste',v=>{const l=[...(v.clipboardData?.files||[])];if(l.some(f=>f.type.startsWith('image/'))){v.preventDefault();take(l)}});
document.addEventListener('dragover',v=>{if([...v.dataTransfer.types].includes('Files'))v.preventDefault()});document.addEventListener('drop',v=>{if(v.dataTransfer.files.length){v.preventDefault();take(v.dataTransfer.files)}});
const mk=(m,d)=>{m=+m;d=+d;const t=new Date(2026,m-1,d);return t.getMonth()===m-1&&t.getDate()===d?`2026-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`:''};
function parse(t){return t.split(/\r?\n/).map(s=>s.trim()).filter(Boolean).map(s=>{
  const p=s.split(/[,，\t|]/).map(x=>x.trim()).filter(Boolean),f={title:'',date:'',rating:0,mins:0};
  while(p.length>1){const x=p.at(-1),d=x.match(/^(?:2026[\/\-.年])?(\d{1,2})[\/\-月](\d{1,2})日?$/),r=/^[0-5](\.\d)?\s*分?$/.test(x);if(d)f.date=mk(d[1],d[2]);else if(r)f.rating=Math.min(5,Math.round(parseFloat(x)*2)/2);else break;p.pop()}
  f.title=p.join('，').slice(0,120);return f}).filter(f=>f.title)}
function csv(t){const R=[[]];let c='',q=false;for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x==='"')t[i+1]==='"'?(c+='"',i++):q=false;else c+=x}else if(x==='"')q=true;else if(x===','){R.at(-1).push(c);c=''}else if(x==='\n'){R.at(-1).push(c.replace(/\r$/,''));c='';R.push([])}else c+=x}R.at(-1).push(c);return R}
async function addMany(l,skip=''){
  let ok=0;$('bsave').disabled=true;$('bsave').textContent='加入中';
  for(let i=0;i<l.length;i+=5)ok+=(await Promise.all(l.slice(i,i+5).map(f=>put('films',uid(),f)))).filter(Boolean).length;
  $('bsave').disabled=false;$('bsave').textContent='全部加入';$('bd').close();if(ok===l.length){$('b-text').value='';toast(`已加入 ${ok} 部${skip}`)}else toast(`${l.length} 部裡有 ${ok} 部存檔成功，其餘請再試一次。`);
}
$('bsave').onclick=()=>{const l=parse($('b-text').value);l.length?addMany(l):toast('先貼上至少一部片名')};
$('b-file').onchange=async v=>{const file=v.target.files[0];if(!file)return;const R=csv((await file.text()).replace(/^\ufeff/,'')),H=R[0].map(x=>x.trim());v.target.value='';const N=H.indexOf('Name');if(N<0)return toast('這個檔案沒有 Name 欄位，請選 Letterboxd 匯出的 diary.csv。');
  const D=H.includes('Watched Date')?H.indexOf('Watched Date'):H.indexOf('Date'),r=H.indexOf('Rating'),w=H.indexOf('Rewatch'),all=R.slice(1).filter(x=>x[N]),l=all.filter(x=>/^2026-\d\d-\d\d$/.test(x[D])).map(x=>({title:x[N].slice(0,120),date:x[D],rating:+x[r]||0,mins:0,again:x[w]==='Yes'}));
  l.length?addMany(l,all.length>l.length?`，略過 ${all.length-l.length} 部不是 2026 年的`:''):toast('檔案裡沒有 2026 年看的電影。')};
function drawAw(){
  const p=$('a-kind').value==='person';$('lp').hidden=!p;$('lft').textContent=p?'出自哪部片（可不選）':'加入電影';$('a-top').hidden=p;
  $('noms').innerHTML=aw.noms.map((x,i)=>`<div class="nm"><button data-w="${i}" aria-pressed="${i===aw.win}">${e(x.n)}${x.f?`《${e(x.f)}》`:''}${i===aw.win?'，得主':''}</button><button data-r="${i}" aria-label="移除 ${e(x.n)}">移除</button></div>`).join('')||'<p class="hint">還沒有人入圍</p>';
}
function openAw(id){
  aw=structuredClone(awards().find(a=>a.id===id)||{id:uid(),name:'',kind:'film',noms:[],win:-1,why:'',o:Date.now()});
  $('ah').textContent=id?aw.name:'自訂獎項';$('a-name').value=aw.name;$('a-kind').value=aw.kind;$('a-why').value=aw.why;$('a-person').value='';$('adel').hidden=!id;
  $('a-film').innerHTML=opts([...new Set(films().sort(byDate).map(f=>f.title))],films().length?'選一部':'片單還是空的');
  $('people').innerHTML=[...new Set(films().flatMap(f=>[f.director,f.who]).filter(Boolean))].map(x=>`<option value="${e(x)}">`).join('');drawAw();$('ad').showModal();
}
const nom=(n,f='')=>{if(n&&!aw.noms.some(x=>x.n===n&&x.f===f))aw.noms.push({n,f})};
$('a-kind').onchange=drawAw;
$('a-add').onclick=()=>{const f=$('a-film').value;if($('a-kind').value==='person'){const n=$('a-person').value.trim();if(!n)return toast('先填名字');nom(n,f);$('a-person').value=''}else{if(!f)return toast('先選一部電影');nom(f)}$('a-film').value='';drawAw()};
$('a-person').onkeydown=v=>{if(v.key==='Enter'&&!v.isComposing){v.preventDefault();$('a-add').click()}};
$('a-top').onclick=()=>{const l=films().filter(f=>f.rating).sort((a,b)=>b.rating-a.rating).slice(0,5);l.length?l.forEach(f=>nom(f.title)):toast('片單裡還沒有評過分的電影');drawAw()};
$('noms').onclick=v=>{const b=v.target.closest('button');if(!b)return;if(b.dataset.w){const i=+b.dataset.w;aw.win=aw.win===i?-1:i}else{const i=+b.dataset.r;aw.noms.splice(i,1);aw.win=aw.win===i?-1:aw.win>i?aw.win-1:aw.win}drawAw()};
$('asave').onclick=async()=>{const name=$('a-name').value.trim();if(!name)return toast('獎項要有名字');const a={name,kind:$('a-kind').value,noms:aw.noms,win:aw.win,why:$('a-why').value.trim(),o:aw.o};$('ad').close();if(await put('awards',aw.id,a))toast(`已儲存「${name}」`)};
$('adel').onclick=async()=>{const id=aw.id,old=data.awards[id]||null,base=BASE.some(b=>b[0]===id);$('ad').close();if(await put('awards',id,base?{...old,hidden:true}:null))toast('已移除獎項',()=>put('awards',id,old))};
function sample(){
  const T=[['海邊的最後一班車','01-03',4,'劇情','電影院',118,'林予安','阿哲'],['貓咪偵探社','01-18',3.5,'動畫','串流',94,'佐野晴',''],['零重力情書','02-07',4.5,'科幻','電影院',141,'M. Okafor','小米'],['深夜便當','02-14',4,'愛情','電影院',102,'陳光遠','小米'],['沉默的第七層','02-27',2.5,'恐怖','串流',97,'',''],['紙飛機航線','03-15',5,'劇情','影展',126,'林予安',''],['鯨魚銀行','04-04',3,'喜劇','串流',109,'','阿哲'],['颱風過後','04-19',4,'紀錄片','影展',88,'許真',''],['霓虹獵人','05-10',2,'動作','電影院',133,'','阿哲'],['第三個影子','06-06',4.5,'懸疑','電影院',121,'E. Lund','小米'],['山裡的電話亭','06-20',3.5,'奇幻','串流',106,'',''],['夏天不打烊','07-05',4,'喜劇','電影院',98,'','小米'],['火星農夫市集','07-12',3.5,'科幻','電影院',129,'','小米'],['倒數的廚房','07-26',4,'劇情','串流',112,'陳光遠',''],['灰色信箱','08-16',3,'懸疑','串流',115,'',''],['祖母的卡帶','09-05',5,'紀錄片','影展',92,'許真','小米'],['巨浪 Ⅱ','09-20',1.5,'動作','電影院',148,'','阿哲'],['月台上的狗','10-10',4.5,'動畫','電影院',101,'佐野晴','小米'],['鐘樓','10-31',3.5,'恐怖','電影院',104,'','阿哲'],['南方公路','11-14',4,'劇情','影展',137,'E. Lund',''],['雪線','12-06',4,'動作','電影院',124,'','阿哲'],['紙飛機航線','12-19',5,'劇情','串流',126,'林予安','小米']];
  const fs={};T.forEach((t,i)=>fs['s'+i]={title:t[0],date:'2026-'+t[1],rating:t[2],genre:t[3],place:t[4],mins:t[5],director:t[6],who:t[7],again:i===21,note:i===5?'散場後在門口站了十分鐘。':''});
  const A=(noms,win,why)=>({noms:noms.map(x=>Array.isArray(x)?{n:x[0],f:x[1]}:{n:x,f:''}),win,why});
  return{films:fs,awards:{best:A(['紙飛機航線','祖母的卡帶','零重力情書','第三個影子'],0,'一年看了兩次，兩次都沒忍住。'),dir:A([['林予安','紙飛機航線'],['許真','祖母的卡帶']],1,'拍家人拍得這麼近又不打擾。'),cry:A(['祖母的卡帶','月台上的狗'],1,'那隻狗還在等。'),bad:A(['巨浪 Ⅱ','霓虹獵人'],0,'第一集明明很好看。'),pal:A(['小米','阿哲'],0,'爆米花永遠留最後一把給我。')}};
}
$('demoOn').onclick=()=>{demo=true;data=sample();render();$('rec').scrollLeft=0;scrollTo(0,0)};$('demoOff').onclick=()=>{demo=false;data=mine;render();$('rec').scrollLeft=0;scrollTo(0,0)};
$('add').onclick=()=>openFilm();$('bulk').onclick=()=>$('bd').showModal();$('newAw').onclick=()=>openAw();
$('q').oninput=$('sort').onchange=list;$('tu').onclick=()=>{$('toast').hidden=true;undo?.()};
document.addEventListener('click',v=>{const b=v.target.closest('[data-film],[data-aw],[data-close]');if(!b)return;if(b.dataset.film)openFilm(b.dataset.film);else if(b.dataset.aw)openAw(b.dataset.aw);else b.closest('dialog').close()});

const ids=[...F.map(k=>'f-'+k),'f-mon','f-day','b-text','a-name','a-kind','a-why','a-person'];

Object.assign(mine,Store.read());ready=true;render();
addEventListener('storage',()=>{Object.assign(mine,Store.read());if(!demo)render()});

/* 備份 */
$('exp').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(Store.read())],{type:'application/json'}));a.download='movie-recap-2026.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3);toast('已匯出備份')};
$('imp').onchange=async v=>{const f=v.target.files[0];v.target.value='';if(!f)return;try{const n=Store.merge(JSON.parse(await f.text()));demo=false;Object.assign(mine,Store.read());data=mine;render();toast(`已匯入 ${n} 部電影`)}catch(x){toast('這個檔案讀不出來，請選從這裡匯出的備份檔')}};
$('wipe').onclick=()=>$('wd').showModal();$('wyes').onclick=()=>{Store.clear();demo=false;Object.assign(mine,Store.read());data=mine;$('wd').close();render();toast('已清空')};

/* 存成圖片 */
let sf=null;
$('sv').onclick=async()=>{const c=cards[pos];if(c.id&&!open[c.id])return toast('先點一下揭曉，再存圖片');$('sv').disabled=true;$('sv').textContent='製作中';
  try{const b=await Share.draw(c,src);sf=new File([b],`movie-recap-${pos+1}.png`,{type:'image/png'});if($('si').src)URL.revokeObjectURL($('si').src);$('si').src=$('sl').href=URL.createObjectURL(b);$('sl').download=sf.name;$('ss').hidden=!navigator.canShare?.({files:[sf]});$('sd').showModal()}catch(x){toast('圖片沒有做成功，再試一次')}
  $('sv').disabled=false;$('sv').textContent='存成圖片'};
$('ss').onclick=()=>navigator.share({files:[sf]}).catch(()=>{});

/* 安裝提示 */
{const ua=navigator.userAgent,app=matchMedia('(display-mode:standalone)').matches||navigator.standalone,inapp=/Barcelona|Instagram|FBAN|FBAV|Threads|Line\//i.test(ua),ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),off=()=>{try{return localStorage.getItem('tip-off')}catch{return 1}};
const tip=(t,go)=>{$('tt').textContent=t;$('tgo').hidden=!go;$('tgo').onclick=go||null;$('tip').hidden=false};
if(inapp)tip(`先用 ${ios?'Safari':'Chrome'} 打開這個網頁再開始，不然片單可能留不住。點右上角的選單，選「在瀏覽器中開啟」。`);
else if(!app&&ios&&!off())tip('先加到主畫面再輸入片單：點分享按鈕，選「加入主畫面」，之後從主畫面打開。');
addEventListener('beforeinstallprompt',v=>{v.preventDefault();if(!off()&&!inapp)tip('可以裝成 app，從主畫面直接打開。',()=>{v.prompt();$('tip').hidden=true})});
$('tx').onclick=()=>{$('tip').hidden=true;try{localStorage.setItem('tip-off','1')}catch{}}}
$('tl').onload=()=>$('tl').hidden=false;$('tl').src='tmdb.svg';
navigator.serviceWorker?.register('sw.js').catch(()=>{});
}
