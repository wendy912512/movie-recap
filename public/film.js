const $=i=>document.getElementById(i),ST=document.documentElement.dataset.mode==='story',SW=ST?1080:1920,SH=ST?1920:1080,au=new Audio('film.mp3'),BH=ST?36:44,url=n=>p=>p[0]==='/'?`https://image.tmdb.org/t/p/w${n}${p}`:p,big=url(780),mid=url(500),sm=p=>'https://image.tmdb.org/t/p/w342'+p;
const zz=ms=>new Promise(r=>setTimeout(r,ms));let run=0,keep=[];
function fit(){const s=Math.min(innerWidth/SW,innerHeight/SH);$('fit').style.width=SW*s+'px';$('fit').style.height=SH*s+'px';$('st').style.transform=`scale(${s})`}addEventListener('resize',fit);fit();
const load=u=>new Promise(r=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>r(1);i.onerror=()=>r(0);i.src=u;keep.push(i)});
au.preload='auto';let X=null,ctx,dest;
const frame=id=>new Promise(r=>{const f=$(id);f.onload=()=>r();f.src='film-app.html?'+Math.random()+'#'+id});
// 從片單挑出影片要用的內容
async function plan(raw){
  const l=Object.entries(raw.films).map(([id,f])=>({id,...f,times:+f.times||1})).sort((a,b)=>(a.date||'9')<(b.date||'9')?-1:(a.date||'9')>(b.date||'9')?1:0);
  const hero=[...l].sort((a,b)=>b.times-a.times)[0],won=Object.entries(raw.awards).filter(([,a])=>!a.hidden&&a.noms?.[a.win]),aw=won.find(a=>a[0]==='best')||won[0];
  const award=aw?{[aw[0]]:{name:{best:'年度最佳電影'}[aw[0]],...aw[1]}}:{most:hero.times>1?{name:'看最多次',kind:'film',noms:[{n:hero.title,f:''}],win:0,why:`今年看了 ${hero.times} 次。`,o:0}:{name:'今年的第一部',kind:'film',noms:[{n:l[0].title,f:''}],win:0,why:'',o:0}};
  const get=async p=>{try{const r=await fetch('/api/tmdb?'+new URLSearchParams(p));return r.ok?await r.json():{}}catch{return{}}};
  let res=(await get({q:hero.title})).results||[];res.sort((a,b)=>(b.title===hero.title)-(a.title===hero.title));const d=res[0]?await get({id:res[0].id}):{},own=hero.img?.[0]==='/'?hero.img:'';
  if(res[0]&&own)res[0].poster=own;const ps=[...new Set([own,...(d.posters||[])].filter(Boolean))].slice(0,10);
  const imgs=l.filter(f=>f.img).map(f=>f.img);
  X={hero,n:l.length,flash:Array.from({length:16},(_,i)=>imgs[i%imgs.length]),have:imgs.length,imgs:[...new Set(imgs)]};
  $('cr').hidden=!imgs.some(p=>p[0]==='/');
  window.FILM={seed:{A:{films:{},awards:{}},B:{films:raw.films,awards:award}},tm:{results:res.slice(0,5),title:hero.title,mins:hero.mins||d.mins,director:hero.director||d.director,genre:hero.genre||d.genre,posters:ps}}}
async function prep(){await Promise.all([frame('A'),frame('B')]);$('w').style.transition='none';cam(750,470,1,0);$('w').style.opacity=0;$('en').style.display='none';$('tx').innerHTML='';$('fl').style.display='none';$('st').style.background='#fff'}
const doc=f=>$(f).contentDocument,el=(f,q)=>doc(f).querySelector(q);
function cam(x,y,s,d=.42){$('w').style.transition=`transform ${d}s cubic-bezier(.2,.9,.15,1)`;$('w').style.transform=`translate(${SW/2-x*s}px,${SH/2-y*s}px) scale(${s})`}
const ctr=(f,q)=>{const r=(typeof q==='string'?el(f,q):q).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2+BH]};
const cur=(x,y)=>$('cu').style.transform=`translate(${x-5}px,${y-3}px)`;
const to=(f,q)=>cur(...ctr(f,q));
function tap(f,q){const c=$('cu').firstElementChild;c.style.scale=.82;setTimeout(()=>c.style.scale=1,110);const n=typeof q==='string'?el(f,q):q;n.click()}
function say(t,dark){$('st').style.background=dark?'#0d0d0d':'#fff';const x=$('tx'),n=[...t].length;x.style.color=dark?'#fff':'#151515';x.style.fontSize=Math.min(ST?250:300,(ST?960:1700)/n)+'px';x.innerHTML=`<div>${t}</div>`}
function text(t,dark){$('w').style.opacity=0;say(t,dark)}
function win(f){$('tx').innerHTML='';$('st').style.background='#f0f0ed';for(const k of'AB')$(k).style.visibility=k===f?'visible':'hidden';$('w').style.opacity=1}
function clock(){const me=++run,t0=performance.now();au.currentTime=0;au.play().catch(()=>{});return async s=>{const d=t0+s*1000-performance.now();if(d>0)await zz(d);if(me!==run)throw 0}}
// 128 BPM，at() 的單位是拍
async function film(){
  const tick=clock(),at=b=>tick(b*60/128),C=(...a)=>cam(...(ST?a[1]:a[0]));
  say('這一年');await at(1);say('你看了',1);await at(2);say('哪些');await at(3);say('電影？',1);await at(4);
  $('tx').innerHTML='';$('st').style.background='#fff';const fl=$('fl');fl.style.display='block';for(let i=0;i<12;i++){fl.src=big(X.flash[i]);fl.style.transform=`scale(${[1,1.16,.9][i%3]})`;await at(4+(i+1)/3)}
  fl.style.display='none';say('打片名');await at(9);text('封面就來了',1);C([750,470,1,0],[240,400,1.95,0]);to('A','#add');await at(10);
  win('A');await at(10.5);tap('A','#add');const x=doc('A'),ti=x.getElementById('f-title');x.getElementById('f-mon').value=X.hero.date?+X.hero.date.slice(5,7):'';x.getElementById('f-day').value='';x.getElementById('f-times').value=X.hero.times;x.activeElement?.blur();
  const [dx]=ctr('A','#fd');C([dx,330,1.55],[240,330,2.2]);to('A','#f-title');await at(11);
  const cs=[...X.hero.title];for(let i=0;i<cs.length;i++){ti.value=cs.slice(0,i+1).join('');await at(11+(i+1)/cs.length)}
  to('A','#ft');await at(12.5);tap('A','#ft');await at(13.2);let b=el('A','#fp button');if(b)to('A',b);await at(14);b=el('A','#fp button');if(b)tap('A',b);await at(15);
  el('A','#fd').scrollTop=9999;C([dx,600,1.4],[240,470,2.15]);to('A','#fsave');await at(15.4);to('A','#fsave');await at(16);tap('A','#fsave');C([750,390,1.15],[240,380,2.05]);await at(17);
  text('一整年');await at(18);text('排在一起',1);C([750,390,1.2,0],[240,385,2.1,0]);
  const sp=el('B','#spec'),S=[...sp.querySelectorAll('[data-s]')],ov=i=>{const n=S[i];n.dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse'}));setTimeout(()=>{const r=n.getBoundingClientRect();cur(Math.min(r.left+r.width/2,(ST?480:1500)-20),r.top+r.height/2+BH)},90)};
  sp.style.scrollBehavior='auto';sp.scrollLeft=0;ov(0);await at(19);win('B');C([750,390,1.32,3.4],[240,385,2.3,3.4]);
  const k0=performance.now(),me=run,T=7*60/128*1000,glide=()=>{const q=Math.min(1,(performance.now()-k0)/T);sp.scrollLeft=(sp.scrollWidth-sp.clientWidth)*q;if(q<1&&me===run)requestAnimationFrame(glide)};glide();
  const m=Math.min(14,S.length);for(let k=0;k<m;k++){ov(Math.round(k*(S.length-1)/Math.max(1,m-1)));await at(19+(k+1)*7/m)}
  text('做成');await at(27);text('回顧',1);tap('B','#play');$('cu').style.opacity=0;C([750,470,1.12,0],[240,400,2.05,0]);await at(28);
  win('B');C([750,470,1.24,2.4],[240,400,2.2,2.4]);for(let k=29;k<33;k++){await at(k);tap('B','#vn')}await at(33);
  text('再親手');await at(33.5);tap('B','#vx');await at(34);text('頒獎',1);tap('B','#show');tap('B','#vn');C([750,470,1.06,0],[240,400,1.95,0]);await at(35);
  win('B');C([750,490,1.22,.93],[240,405,2.12,.93]);await at(37);tap('B','#vn');C([750,500,1.32,1.8],[240,410,2.25,1.8]);await at(41);
  $('w').style.opacity=0;$('en').style.display='block';await at(46)}
async function go(rec){$('ui').hidden=true;document.body.classList.add('go');$('cu').style.opacity=1;let ms,mr,ch=[];if(!ctx){ctx=new AudioContext();dest=ctx.createMediaStreamDestination();const s=ctx.createMediaElementSource(au);s.connect(ctx.destination);s.connect(dest)}ctx.resume();
  try{if(rec){ms=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:{ideal:60},width:{ideal:3840},height:{ideal:2160},cursor:'never'},audio:false,preferCurrentTab:true,selfBrowserSurface:'include'});
      try{if(self.CropTarget)await ms.getVideoTracks()[0].cropTo(await CropTarget.fromElement($('fit')))}catch{}
      const mt=['video/mp4;codecs=avc1.640033,mp4a.40.2','video/mp4;codecs=avc1.640034,mp4a.40.2','video/mp4;codecs=avc1.4D4033,mp4a.40.2','video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));mr=new MediaRecorder(new MediaStream([ms.getVideoTracks()[0],dest.stream.getAudioTracks()[0]]),{mimeType:mt,videoBitsPerSecond:2e7});mr.ondataavailable=e=>e.data.size&&ch.push(e.data);await zz(700);mr.start(500)}
    await film();
    if(mr){await new Promise(r=>{mr.onstop=r;mr.stop()});const b=new Blob(ch,{type:mr.mimeType.split(';')[0]}),d=$('dl');d.href=URL.createObjectURL(b);d.download=(ST?'movie-recap-story.':'movie-recap-launch.')+(b.type.includes('mp4')?'mp4':'webm');d.hidden=false;$('t2').textContent='錄好了，按「下載影片」存檔。'}else $('t2').textContent='要存成檔案，按「錄成影片」。'}
  catch(e){if(mr&&mr.state!=='inactive')mr.stop();if(e)$('t2').textContent=rec&&!mr?'沒有開始錄影。再按一次，記得選這個分頁。':'播放中斷了，再按一次。';console.error(e)}
  ms?.getTracks().forEach(t=>t.stop());au.pause();document.body.classList.remove('go');$('pl').textContent='重播';$('ui').hidden=false;$('cu').style.opacity=1;await prep()}
$('pl').onclick=()=>go(false);$('rc').onclick=()=>go(true);
async function init(raw){
  $('pl').disabled=$('rc').disabled=true;$('im').hidden=true;$('t2').textContent='正在載入封面和配樂';await plan(raw);await prep();
  const mu=new Promise(r=>{if(au.readyState>3)return r(1);au.oncanplaythrough=()=>r(1);au.onerror=()=>r(0);au.load()}),all=Promise.all([...X.imgs.flatMap(p=>[load(big(p)),load(mid(p))]),...[...FILM.tm.posters,...FILM.tm.results.map(r=>r.poster)].map(p=>load(sm(p)))]);
  const ok=await Promise.race([all,zz(25000).then(()=>null)]),mok=await Promise.race([mu,zz(8000).then(()=>0)]);await document.fonts.ready;const bad=ok?ok.filter(x=>!x).length:1;
  $('t2').textContent=`讀到 ${X.n} 部電影、${X.have} 張封面。`+(bad?'有些圖片沒有載入，重新整理再試一次。':'圖片都載入好了。')+(mok?'配樂也好了，記得開聲音。':'配樂沒有載入，重新整理再試一次。');
  $('pl').disabled=$('rc').disabled=false}
if(!navigator.mediaDevices?.getDisplayMedia||!self.MediaRecorder)$('rc').hidden=true;
const need=t=>{$('t2').textContent=t;$('im').hidden=false};
$('bk').onchange=async v=>{const f=v.target.files[0];v.target.value='';if(!f)return;try{const j=JSON.parse(await f.text()),clean={films:{},awards:{}};
    for(const[k,x]of Object.entries(j.films||{}))if(x?.title)clean.films[k]={...x,img:Store.IMG.test(x.img||'')?x.img:''};clean.awards=j.awards||{};
    if(!Object.values(clean.films).some(x=>x.img))return need('這個備份裡沒有封面。請先在 app 補好封面，再匯出一次。');await init(clean)}catch(e){console.error(e);need('這個檔案讀不出來，請選從 app 匯出的備份檔。')}};
(async()=>{let d={films:{},awards:{}};try{d=Store.read()}catch{}
  if(Object.values(d.films).some(f=>f.img))await init(d);else need('這個瀏覽器裡沒有你的片單。到你放好封面的 app 按「匯出備份」，再從這裡選那個檔案。')})();
