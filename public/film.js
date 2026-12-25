const $=i=>document.getElementById(i),ST=document.documentElement.dataset.mode==='story',SW=ST?1080:1920,SH=ST?1920:1080,au=new Audio(ST?'story.mp3':'film.mp3'),url=n=>p=>p[0]==='/'?`https://image.tmdb.org/t/p/w${n}${p}`:p,big=url(780),mid=url(500),sm=p=>'https://image.tmdb.org/t/p/w342'+p;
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
async function prep(){await Promise.all([frame('A'),frame('B')]);$('w').style.transition='none';ST?cam(216,384,2.5,0):cam(750,470,1,0);$('w').style.opacity=0;$('en').style.display='none';$('tx').innerHTML='';$('fl').style.display='none';$('st').style.background='#fff'}
const doc=f=>$(f).contentDocument,el=(f,q)=>doc(f).querySelector(q);
function cam(x,y,s,d=.95){$('w').style.transition=`transform ${d}s cubic-bezier(.65,0,.15,1),opacity .35s`;$('w').style.transform=`translate(${SW/2-x*s}px,${SH/2-y*s}px) scale(${s})`}
const ctr=(f,q)=>{const r=(typeof q==='string'?el(f,q):q).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2+44]};
const cur=(x,y)=>$('cu').style.transform=`translate(${x-5}px,${y-3}px)`;
const to=(f,q)=>cur(...ctr(f,q));
function tap(f,q){const c=$('cu').firstElementChild;c.style.scale=.82;setTimeout(()=>c.style.scale=1,110);const n=typeof q==='string'?el(f,q):q;n.click()}
function say(t){$('tx').innerHTML=t.split('|').map((x,i)=>`<div><span style="animation-delay:${i*.09}s">${x}</span></div>`).join('')}
function text(t){$('w').style.opacity=0;$('st').style.background='#fff';say(t)}
function win(f){$('tx').innerHTML='';$('st').style.background='#f0f0ed';for(const k of'AB')$(k).style.visibility=k===f?'visible':'hidden';$('w').style.opacity=1}
function clock(){const me=++run,t0=performance.now();au.currentTime=0;au.play().catch(()=>{});return async s=>{const d=t0+s*1000-performance.now();if(d>0)await zz(d);if(me!==run)throw 0}}
// 直式限動版
async function story(){
  const at=clock();say('最近在偷偷');await at(.6);say('最近在偷偷|做一個小東西。');await at(1.8);
  $('tx').innerHTML='';$('fl').style.display='block';for(let i=0;i<12;i++){$('fl').src=big(X.flash[i]);await at(1.8+(i+1)*.15)}
  $('fl').style.display='none';text('把今年看過的電影，');await at(3.9);say('把今年看過的電影，|排成一整年。');await at(4.8);
  win('B');cam(216,384,2.62,3.4);const sp=el('B','#spec'),S=[...sp.querySelectorAll('[data-s]')],ov=i=>{const n=S[i],on=sp.querySelector('.on'),k=on?S.indexOf(on):-1,x=n.offsetLeft-(k>=0&&k<i?on.offsetWidth-n.offsetWidth:0)-108;n.dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse'}));sp.scrollTo({left:Math.max(0,x),behavior:'smooth'});setTimeout(()=>sp.scrollTo({left:Math.max(0,n.offsetLeft-108),behavior:'smooth'}),370)};
  for(let k=0;k<4;k++){await at(5.1+k*.6);ov(Math.min(S.length-1,Math.round((k+.7)*(S.length-1)/3.7)))}await at(7.2);
  tap('B','#play');tap('B','#vn');cam(216,384,2.5,.01);await at(7.8);tap('B','#vn');await at(8.4);
  text('還能親手頒獎。');setTimeout(()=>tap('B','#vx'),420);await at(9.15);tap('B','#show');tap('B','#vn');win('B');cam(216,384,2.5,.01);await at(9.6);cam(216,384,2.62,1.8);tap('B','#vn');await at(11.4);
  $('w').style.opacity=0;$('en').style.display='block';await at(14.3)}
async function film(){
  const at=clock();
  say('這一年，');await at(.6);say('這一年，|你看了哪些電影？');await at(1.8);
  $('tx').innerHTML='';$('fl').style.display='block';const P=X.flash;for(let i=0;i<16;i++){$('fl').src=big(P[i]);await at(1.8+(i+1)*.15)}
  $('fl').style.display='none';text('打片名，');await at(4.5);say('打片名，|封面就來了。');cam(750,560,.94,0);cur(1100,700);await at(5.4);
  win('A');cam(750,470,1);to('A','#add');await at(6);tap('A','#add');const x=doc('A'),ti=x.getElementById('f-title');x.getElementById('f-mon').value=X.hero.date?+X.hero.date.slice(5,7):'';x.getElementById('f-day').value='';x.getElementById('f-times').value=X.hero.times;x.activeElement?.blur();
  const [dx]=ctr('A','#fd');cam(dx,330,1.5);to('A','#f-title');await at(6.6);const nm=X.hero.title,cs=[...nm];for(let i=0;i<cs.length;i++){ti.value=cs.slice(0,i+1).join('');await at(6.6+.36*(i+1)/cs.length)}await at(7);to('A','#ft');await at(7.5);tap('A','#ft');await at(8);
  let b=el('A','#fp button');if(b)to('A',b);await at(8.5);b=el('A','#fp button');if(b)tap('A',b);await at(9.1);b=x.querySelectorAll('#fp button')[2];if(b){to('A',b);}await at(10);el('A','#fd').scrollTop=9999;cam(dx,600,1.35,.7);to('A','#fsave');await at(10.5);to('A','#fsave');await at(10.65);tap('A','#fsave');cam(750,420,1.05,.8);await at(11.7);
  text('一整年，');await at(12);say('一整年，|排在一起。');cam(750,400,1.25,0);const S=[...doc('B').querySelectorAll('#spec [data-s]')];cur(60,360);await at(12.9);
  win('B');cam(750,390,1.18,3.8);const ov=i=>{const n=S[i],r=ctr('B',n);cur(r[0],370);n.dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse'}))};
  for(let k=0;k<7;k++){await at(13.2+k*.6);const i=Math.min(S.length-1,Math.max(k&&S.length>1?1:0,Math.round((k+.5)*(S.length-1)/6.5)));ov(i)}await at(17.4);
  text('做成回顧。');cam(750,492,1.02,0);await at(18);
  win('B');tap('B','#play');cur(1010,560);$('cu').style.opacity=0;cam(750,470,1.16,3.4);for(const t of[18.6,19.2,19.8]){await at(t);tap('B','#vn')}await at(20.4-.0);
  text('再親手頒獎。');setTimeout(()=>tap('B','#vx'),420);await at(21.3);
  tap('B','#show');tap('B','#vn');win('B');cam(750,470,1.1,1.2);await at(21.6);cam(750,500,1.2,2);tap('B','#vn');await at(23.7);
  $('w').style.opacity=0;$('en').style.display='block';await at(28.6)}
async function go(rec){$('ui').hidden=true;document.body.classList.add('go');$('cu').style.opacity=1;let ms,mr,ch=[];if(!ctx){ctx=new AudioContext();dest=ctx.createMediaStreamDestination();const s=ctx.createMediaElementSource(au);s.connect(ctx.destination);s.connect(dest)}ctx.resume();
  try{if(rec){ms=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:{ideal:60},width:{ideal:3840},height:{ideal:2160},cursor:'never'},audio:false,preferCurrentTab:true,selfBrowserSurface:'include'});
      try{if(self.CropTarget)await ms.getVideoTracks()[0].cropTo(await CropTarget.fromElement($('fit')))}catch{}
      const mt=['video/mp4;codecs=avc1.640033,mp4a.40.2','video/mp4;codecs=avc1.640034,mp4a.40.2','video/mp4;codecs=avc1.4D4033,mp4a.40.2','video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));mr=new MediaRecorder(new MediaStream([ms.getVideoTracks()[0],dest.stream.getAudioTracks()[0]]),{mimeType:mt,videoBitsPerSecond:2e7});mr.ondataavailable=e=>e.data.size&&ch.push(e.data);await zz(700);mr.start(500)}
    await (ST?story():film());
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
