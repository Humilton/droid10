'use strict';
/* Shooting Gallery - game.js. Core engine is DOM-free (used by live play, simulateLevel and tests). */
const LANES=[0.39,0.58,0.76];
const cl=(n,p)=>Math.ceil(n*p-1e-9);
const PARAMS=L=>{const N=10+Math.floor(L/2);return{L,N,bombs:Math.round((0.05+0.003*L)*N),W:cl(N,.65),t3:cl(N,.9),t2:cl(N,.8),v:60+4*L,d:64-0.4*L,I:1.6-0.012*L,b:0.05+0.003*L,p:0.97-0.003*L};};
const LEVELS=Array.from({length:50},(_,i)=>PARAMS(i+1));
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const SPR=['can','bottle','duck','apple'];
function makeLevelPlan(level,attempt){
  const P=PARAMS(level),r=mulberry32(level*1009+attempt*7919+17),T=P.N+P.bombs,types=[];
  for(let i=0;i<T;i++)types.push(i<P.bombs?'bomb':'normal');
  for(let i=T-1;i>0;i--){const j=Math.floor(r()*(i+1));[types[i],types[j]]=[types[j],types[i]];}
  const nb=[];types.forEach((t,i)=>{if(t==='normal')nb.push(i)});
  const g=nb[Math.floor(r()*nb.length)];
  return types.map((t,i)=>({lane:Math.floor(r()*3),dir:r()<.5?1:-1,type:i===g?'golden':t,sprite:SPR[Math.floor(r()*4)]}));
}
const PRICES={slow:30,dbl:40,big:25};
function newRun(level,attempt,W,endless){
  const P=endless?PARAMS(50):PARAMS(level);
  return{level,P,endless:!!endless,W,s:W/390,plan:endless?null:makeLevelPlan(level,attempt),rng:mulberry32(level*977+attempt*131+5),
    t:0,next:0,spawned:0,T:endless?Infinity:P.N+P.bombs,targets:[],hits:0,score:0,lives:3,combo:0,coins:0,over:false,won:false,pu:null,puT:0,ev:[],laneY:[100,200,300]};
}
function spawn(r){
  let it;
  if(r.endless){const x=r.rng();it={lane:Math.floor(r.rng()*3),dir:r.rng()<.5?1:-1,type:x<.2?'bomb':'normal',sprite:SPR[Math.floor(r.rng()*4)]};}
  else it=r.plan[r.spawned];
  r.spawned++;const d=r.P.d*r.s;
  r.targets.push({x:it.dir>0?-d/2:r.W+d/2,lane:it.lane,dir:it.dir,type:it.type,sprite:it.sprite,d0:d,real:it.type!=='bomb'});
}
const dOf=(r,t)=>t.d0*(r.pu==='big'?1.4:1);
const cyOf=(r,t)=>r.laneY[t.lane]-dOf(r,t)/2;
function step(r,dt){
  if(r.over)return;
  r.t+=dt;
  if(r.pu){r.puT-=dt;if(r.puT<=0){r.pu=null;r.puT=0;}}
  while(r.spawned<r.T&&r.t>=r.next){spawn(r);r.next+=r.P.I;}
  const v=r.P.v*r.s*(r.pu==='slow'?.5:1);
  for(const t of r.targets)t.x+=t.dir*v*dt;
  r.targets=r.targets.filter(t=>!(t.dir>0?t.x>r.W+t.d0/2+2:t.x<-t.d0/2-2));
  if(!r.endless&&r.spawned>=r.T&&!r.targets.length){r.over=true;r.won=r.lives>0&&r.hits>=r.P.W;}
}
function shoot(r,x,y){
  if(r.over)return;
  let best=null,bd=1e9;
  for(const t of r.targets){const d=Math.hypot(t.x-x,cyOf(r,t)-y);if(d<=dOf(r,t)/2&&d<bd){bd=d;best=t;}}
  const m=r.pu==='dbl'?2:1;
  if(!best){r.combo=0;r.ev.push({k:'none',x,y});return;}
  r.targets.splice(r.targets.indexOf(best),1);
  if(best.type==='bomb'){r.score=Math.max(0,r.score-150);r.lives--;r.combo=0;r.ev.push({k:'bomb',x,y,pts:-150});
    if(r.lives<=0){r.over=true;r.won=false;}return;}
  const g=best.type==='golden';r.combo++;
  const pts=((g?300:100)+Math.min(100,10*(r.combo-1)))*m;
  r.score+=pts;r.hits++;const c=g?25:5;r.coins+=c;
  r.ev.push({k:g?'gold':'hit',x,y,pts,combo:r.combo,coins:c});
}
function buy(r,name,coins){if(r.pu||coins<PRICES[name])return false;r.pu=name;r.puT=10;return true;}
const starsFor=(P,h)=>h>=P.t3?3:h>=P.t2?2:h>=P.W?1:0;
function bot(r,rng,tried){
  for(const t of r.targets){
    if(!t.real||tried.has(t))continue;
    if(t.x>r.W*.15&&t.x<r.W*.85){tried.add(t);const cy=cyOf(r,t);
      if(rng()<r.P.p)shoot(r,t.x,cy);else shoot(r,t.x,cy-r.P.d*r.s*3);}
  }
}
function simulateLevel(level,attempt){
  const r=newRun(level,attempt,390,false),rng=mulberry32(level*31+attempt*101+9),tried=new Set();
  for(let i=0;i<20000&&!r.over;i++){step(r,1/30);bot(r,rng,tried);}
  return{win:r.won,hits:r.hits,score:r.score,stars:r.won?starsFor(r.P,r.hits):0,N:r.P.N};
}
function verifyLevels(){
  const out=[];let pass=0;
  for(let L=1;L<=50;L++){let ok=false;
    for(let a=0;a<5;a++){const s=simulateLevel(L,a);if(s.win){out.push({L,pass:true,a,hits:s.hits,N:s.N});ok=true;pass++;break;}}
    if(!ok)out.push({L,pass:false,a:-1,hits:0,N:LEVELS[L-1].N});}
  out.forEach(o=>console.log(`SELFTEST L${o.L} ${o.pass?'PASS':'FAIL'} attempt=${o.a} hits=${o.hits}/${o.N}`));
  console.log(`SELFTEST SUMMARY ${pass}/50 PASS`);return out;
}
function endlessBot(seconds){
  const r=newRun(0,0,390,true),rng=mulberry32(42),tried=new Set();
  for(let i=0;i<seconds*30&&!r.over;i++){step(r,1/30);bot(r,rng,tried);}
  return{hits:r.hits,score:r.score,lives:r.lives,over:r.over};
}
(typeof window!=='undefined'?window:globalThis).__shootingGallery={LEVELS,LANES,PARAMS,makeLevelPlan,simulateLevel,verifyLevels,endlessBot,newRun,step,shoot,bot};

/* ---------------- UI (browser only) ---------------- */
if(typeof document!=='undefined'){(function(){
const NAMES={
en:[["First Shot","Warm-Up Row","Tin Can Alley","Apple Pie Aim","Duck Parade","Steady Hands","Pumpkin Patch","Lemonade Break","Hay Bale Hustle","Fair Finale"],
["Scarecrow Salute","Corn Maze Dash","Cider Rush","Barn Dance","Wheat Wave","Orchard Sniper","Tractor Tango","Harvest Moon","Bumper Crop","Festival Feast"],
["Ferris Focus","Cotton Candy Cut","Ribbon Rush","Carousel Chase","Prize Pig","Midway Mayhem","Blue Ribbon","Pie Contest","Sheriff's Choice","County Champ"],
["Spotlight Opening","Grand Parade","Bomb Squad","Quick Draw","Lightning Lane","Showstopper","Steel Nerves","Marksman's Mile","Master Class","Show Closer"],
["Gold Standard","Eagle Eye","Razor Focus","Perfect Pitch","Hair Trigger","Zero Margin","Iron Sight","Legend's Lane","Final Round","Champion's Crown"]],
zh:[["初次开枪","热身一排","铁罐小巷","苹果派瞄准","鸭子游行","稳稳握枪","南瓜田","柠檬水时间","干草堆冲刺","集市压轴"],
["稻草人敬礼","玉米迷宫","苹果酒狂欢","谷仓舞会","麦浪","果园神射手","拖拉机探戈","丰收月","大丰收","节日盛宴"],
["摩天轮专注","棉花糖速射","彩带冲刺","旋转木马","奖品小猪","游乐场混战","蓝丝带","派大赛","警长之选","县冠军"],
["聚光开场","盛大游行","拆弹小队","快枪手","闪电道","压轴好戏","钢铁神经","神枪手之路","大师课","闭幕礼"],
["黄金标准","鹰眼","锐利专注","完美节奏","一触即发","零容错","铁准星","传奇之路","决赛回合","冠军桂冠"]]};
const WORLDS={en:["Farm Fair","Harvest Festival","County Fair","Grand Show","Champion Range"],zh:["农场集市","丰收节","县集市","大展会","冠军射击场"]};
const D={en:{games:"‹ All games",title:"Shooting Gallery",sub:"Tap to shoot · never hit the bomb",endless:"Endless",endlessLock:"Endless unlocks after level 50",easy:"Easy",medium:"Medium",hard:"Hard",toast:"Clear the previous level first",
 pause:"Paused",cont:"Continue",restart:"Restart",back:"Back to levels",music:"Music",sound:"Sound",on:"on",off:"off",hits:"Hits",score:"Score",win:"Level Clear!",fail:"Level Failed",next:"Next Level",replay:"Replay",retry:"Retry",map:"Back to Map",earned:"Coins earned",
 slow:"Slow-Mo",slowd:"Targets move at half speed for 10 s",dbl:"Double Score",dbld:"Points ×2 for 10 s",big:"Big Target",bigd:"Bigger targets for 10 s",combo:"Combo ×",keys:"Arrows move · Space shoots · Esc pause · M mute",
 over:"Run over",best:"Best",bestHits:"Most hits",level:"Level"},
zh:{games:"‹ 所有游戏",title:"射击场",sub:"点击射击 · 千万别打炸弹",endless:"无尽模式",endlessLock:"通关第50关后解锁无尽模式",easy:"简单",medium:"中等",hard:"困难",toast:"请先通关上一关",
 pause:"已暂停",cont:"继续",restart:"重新开始",back:"返回关卡",music:"音乐",sound:"音效",on:"开",off:"关",hits:"命中",score:"得分",win:"过关！",fail:"挑战失败",next:"下一关",replay:"重玩",retry:"重试",map:"返回地图",earned:"获得金币",
 slow:"慢动作",slowd:"靶子速度减半，持续10秒",dbl:"双倍分",dbld:"得分翻倍，持续10秒",big:"大靶",bigd:"靶子变大，持续10秒",combo:"连击 ×",keys:"方向键移动 · 空格射击 · Esc暂停 · M静音",
 over:"本局结束",best:"最高分",bestHits:"最多命中",level:"关卡"}};
let lang='en';try{if(localStorage.getItem('playmini_lang')==='zh')lang='zh';}catch(e){}
const t=k=>D[lang][k];
const $=id=>document.getElementById(id);
const KEY='shooting-gallery.progress.v1';
let PR={unlocked:1,stars:Array(50).fill(0),best:0,endlessBest:0,endlessBestHits:0,coins:30,music:true,sfx:true,lvBest:Array(50).fill(0)};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s)PR=Object.assign(PR,s);}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(PR));}catch(e){}};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* audio */
const sfx=f=>{if(!PR.sfx)return;try{const a=new Audio('/shared/audio/'+f);a.volume=.6;a.play().catch(()=>{});}catch(e){}};
let bgm=null;
function music(){try{if(!bgm){bgm=new Audio('/shared/audio/bgm.mp3');bgm.loop=true;bgm.volume=.3;}if(PR.music)bgm.play().catch(()=>{});else bgm.pause();}catch(e){}}
['pointerdown','keydown'].forEach(e=>document.addEventListener(e,()=>{if(PR.music&&(!bgm||bgm.paused))music();},{once:false}));
/* images */
const IMG={};['bg-gallery.webp','target-can.webp','target-bottle.webp','target-duck.webp','target-apple.webp','target-golden.webp','bomb.webp'].forEach(f=>{const i=new Image();i.src='images/'+f;IMG[f.replace(/\.\w+$/,'')]=i;});
/* state */
let R=null,paused=false,screen='levels',tries={},cur=0,openedAt=0,cross={x:0,y:0},fx={parts:[],pops:[],rings:[]},comboT=0,comboN=0,shake=0,last=0,raf=0,done=false;
const cv=$('sg-cv'),ctx=cv.getContext('2d');let CW=390,CH=600;
function applyLang(){document.documentElement.lang=lang;document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));document.title='Shooting Gallery – PlayMini';}
function diffClass(L){return L<=10?'easy':L<=30?'normal':'hard';}
function renderLevels(){
  const box=$('sg-worlds');box.innerHTML='';
  for(let w=0;w<5;w++){
    const h=document.createElement('h2');h.className='sg-sec';h.textContent=`W${w+1} · ${WORLDS[lang][w]}`;box.appendChild(h);
    const g=document.createElement('div');g.className='sg-grid';
    for(let i=0;i<10;i++){const L=w*10+i+1,locked=L>PR.unlocked,c=document.createElement('div');
      c.className='sg-lv '+diffClass(L)+(locked?' locked':'');
      const dn=L<=10?t('easy'):L<=30?t('medium'):t('hard'),st=PR.stars[L-1]||0;
      c.innerHTML=`<b>${locked?'🔒':L}</b><em>${NAMES[lang][w][i]}</em><span>${dn}</span><div class="sg-st">${[1,2,3].map(n=>`<img src="images/icon-star.webp" alt="" class="${n<=st?'':'off'}">`).join('')}</div>`;
      c.onclick=()=>{if(locked)return toast(t('toast'));start(L,false);};g.appendChild(c);}
    box.appendChild(g);}
  const e=$('sg-endless');const lk=PR.unlocked<=50;e.classList.toggle('locked',lk);
  $('sg-endless-sub').textContent=lk?t('endlessLock'):`${t('best')} ${PR.endlessBest} · ${t('bestHits')} ${PR.endlessBestHits}`;
  $('sg-coins0').textContent=PR.coins;
}
function toast(m){const e=$('sg-toast');e.textContent=m;e.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('show'),1600);}
function show(s){screen=s;$('sg-levels').style.display=s==='levels'?'block':'none';$('sg-game').style.display=s==='game'?'flex':'none';}
function resize(){const r=$('sg-stage').getBoundingClientRect();CW=Math.max(200,r.width);CH=Math.max(200,r.height);const d=window.devicePixelRatio||1;cv.width=CW*d;cv.height=CH*d;ctx.setTransform(d,0,0,d,0,0);layout();}
function geo(){const sc=Math.max(CW/720,CH/1440);return{sc,dw:720*sc,dh:1440*sc,dx:(CW-720*sc)/2,dy:CH-1440*sc};}
function layout(){if(!R)return;const g=geo();R.W=CW;R.s=CW/390;R.laneY=LANES.map(f=>g.dy+f*g.dh);}
function start(L,endless){
  cur=L;R=newRun(L,endless?0:(tries[L]||0),CW,endless);fx={parts:[],pops:[],rings:[]};comboT=0;paused=false;done=false;
  show('game');$('sg-pause').style.display=$('sg-result').style.display='none';resize();
  cross={x:CW/2,y:CH*.5};$('sg-lvname').textContent=endless?t('endless'):NAMES[lang][Math.floor((L-1)/10)][(L-1)%10];
  last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
}
function openOverlay(id){openedAt=performance.now();$(id).style.display='flex';}
const ok=fn=>()=>{if(performance.now()-openedAt<250)return;fn();};
function doShot(x,y){
  if(!R||paused||R.over||screen!=='game')return;
  sfx('collision.mp3');if(!reduce)fx.rings.push({x,y,l:.12,m:.12,c:'#ffd24a',r:22});
  shoot(R,x,y);handle();
}
function handle(){
  for(const e of R.ev){
    if(e.k==='hit'||e.k==='gold'){const g=e.k==='gold';sfx(g?'combo.mp3':'match_success.mp3');
      if(!reduce)for(let i=0;i<(g?26:12);i++){const a=Math.random()*6.28,v=60+Math.random()*(g?200:130);fx.parts.push({x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,l:.4,m:.4,c:'#ffd24a',sz:g?6:4});}
      fx.pops.push({x:e.x,y:e.y,txt:'+'+e.pts,l:.8,c:'#c98a12'});PR.coins+=e.coins;
      if(e.combo>=3){comboT=.8;comboN=e.combo;}}
    else if(e.k==='bomb'){sfx('match_fail.mp3');if(!reduce){fx.rings.push({x:e.x,y:e.y,l:.35,m:.35,c:'#b84a3a',r:55});shake=.3;}fx.pops.push({x:e.x,y:e.y,txt:'−150',l:.9,c:'#b02a1a'});}
    else if(!reduce)for(let i=0;i<6;i++){const a=Math.random()*6.28;fx.parts.push({x:e.x,y:e.y,vx:Math.cos(a)*40,vy:Math.sin(a)*40,l:.35,m:.35,c:'#b9a98a',sz:3});}
  }
  if(R.ev.length)save();R.ev=[];
}
function finish(){
  done=true;save();const P=R.P;let html='',coinsEarned=R.coins;
  if(R.endless){PR.endlessBest=Math.max(PR.endlessBest,R.score);PR.endlessBestHits=Math.max(PR.endlessBestHits,R.hits);save();
    $('sg-rtitle').textContent=t('over');$('sg-rstars').innerHTML='';
    $('sg-rinfo').innerHTML=`${t('hits')}: <b>${R.hits}</b><br>${t('score')}: <b>${R.score}</b><br>${t('earned')}: <b>${coinsEarned}</b>`;
    $('sg-next').style.display='none';$('sg-again').textContent=t('retry');$('sg-again').dataset.m='endless';openOverlay('sg-result');sfx('match_fail.mp3');return;}
  const stars=R.won?starsFor(P,R.hits):0;
  if(R.won){const bonus=10+cur+10*stars;PR.coins+=bonus;coinsEarned+=bonus;PR.stars[cur-1]=Math.max(PR.stars[cur-1]||0,stars);
    if(cur===PR.unlocked)PR.unlocked=Math.min(51,PR.unlocked+1);PR.best=Math.max(PR.best,R.score);PR.lvBest[cur-1]=Math.max(PR.lvBest[cur-1]||0,R.score);tries[cur]=0;save();
    if(window.PlayMiniProgress)PlayMiniProgress.reportLevel('shooting-gallery',cur);}
  else tries[cur]=(tries[cur]||0)+1;
  $('sg-rtitle').textContent=R.won?t('win'):t('fail');
  $('sg-rstars').innerHTML=R.won?[1,2,3].map(n=>`<img src="images/icon-star.webp" alt="" class="off" id="sg-s${n}">`).join(''):'';
  $('sg-rinfo').innerHTML=`${t('hits')}: <b>${R.hits}/${P.N}</b><br>${t('score')}: <b>${R.score}</b><br>${t('earned')}: <b>${coinsEarned}</b>`;
  $('sg-next').style.display=R.won&&cur<50?'block':'none';$('sg-again').textContent=R.won?t('replay'):t('retry');$('sg-again').dataset.m='lvl';
  openOverlay('sg-result');
  if(R.won){for(let n=1;n<=stars;n++)setTimeout(()=>{const e=$('sg-s'+n);if(e){e.classList.remove('off');sfx('settle.mp3');}},reduce?0:300*n);if(!stars)sfx('settle.mp3');}
  else sfx('match_fail.mp3');
}
function frame(ts){
  if(!R||screen!=='game')return;
  const dt=Math.min(.05,(ts-last)/1000);last=ts;
  if(!paused){if(!R.over)step(R,dt);handle();
    for(const p of fx.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=300*dt;p.l-=dt;}
    for(const p of fx.pops){p.y-=40*dt;p.l-=dt;}for(const p of fx.rings)p.l-=dt;
    fx.parts=fx.parts.filter(p=>p.l>0);fx.pops=fx.pops.filter(p=>p.l>0);fx.rings=fx.rings.filter(p=>p.l>0);
    comboT-=dt;shake=Math.max(0,shake-dt);
    if(R.over&&!done)finish();}
  draw();hud();raf=requestAnimationFrame(frame);
}
function draw(){
  const g=geo();ctx.save();ctx.clearRect(0,0,CW,CH);
  if(shake>0)ctx.translate((Math.random()-.5)*6,(Math.random()-.5)*6);
  if(IMG['bg-gallery'].complete&&IMG['bg-gallery'].naturalWidth)ctx.drawImage(IMG['bg-gallery'],g.dx,g.dy,g.dw,g.dh);else{ctx.fillStyle='#8fd0f0';ctx.fillRect(0,0,CW,CH);}
  if(R)for(const tg of R.targets){const d=dOf(R,tg),im=IMG[tg.type==='bomb'?'bomb':tg.type==='golden'?'target-golden':'target-'+tg.sprite];
    if(im.complete&&im.naturalWidth)ctx.drawImage(im,tg.x-d/2,R.laneY[tg.lane]-d,d,d);}
  for(const p of fx.parts){ctx.globalAlpha=Math.max(0,p.l/p.m);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.sz,0,6.28);ctx.fill();}
  for(const p of fx.rings){ctx.globalAlpha=Math.max(0,p.l/p.m);ctx.strokeStyle=p.c;ctx.lineWidth=4;ctx.beginPath();ctx.arc(p.x,p.y,p.r*(1.4-p.l/p.m*.4),0,6.28);ctx.stroke();}
  ctx.globalAlpha=1;ctx.textAlign='center';ctx.font='900 22px sans-serif';
  for(const p of fx.pops){ctx.globalAlpha=Math.min(1,p.l*2);ctx.lineWidth=5;ctx.strokeStyle='#fff';ctx.strokeText(p.txt,p.x,p.y);ctx.fillStyle=p.c;ctx.fillText(p.txt,p.x,p.y);}
  ctx.globalAlpha=1;
  const {x,y}=cross;ctx.lineCap='round';
  for(const [w,c] of [[7,'rgba(40,25,5,.85)'],[3.5,'#ffd24a']]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.arc(x,y,17,0,6.28);
    ctx.moveTo(x-28,y);ctx.lineTo(x-8,y);ctx.moveTo(x+8,y);ctx.lineTo(x+28,y);ctx.moveTo(x,y-28);ctx.lineTo(x,y-8);ctx.moveTo(x,y+8);ctx.lineTo(x,y+28);ctx.stroke();}
  if(comboT>0){ctx.font='900 20px sans-serif';const s=t('combo')+comboN;ctx.lineWidth=5;ctx.strokeStyle='#fff';ctx.strokeText(s,x,y-42);ctx.fillStyle='#c98a12';ctx.fillText(s,x,y-42);}
  ctx.restore();
}
const PU=[['slow','icon-clock.webp'],['dbl','icon-x2.webp'],['big','icon-magnify.webp']];
function buildCards(){const b=$('sg-pus');b.innerHTML='';PU.forEach(([k,ic])=>{const c=document.createElement('button');c.type='button';c.className='sg-pu';c.id='sg-pu-'+k;
  c.title=t(k+'d');c.innerHTML=`<img src="images/${ic}" alt=""><span class="sg-pn">${t(k)}</span><span class="sg-pp"><img src="images/icon-coin.webp" alt="">${PRICES[k]}</span><span class="sg-cd"></span>`;
  c.onclick=()=>{if(!R||paused||R.over)return;if(buy(R,k,PR.coins)){PR.coins-=PRICES[k];save();sfx('combo.mp3');}};b.appendChild(c);});}
function hud(){
  $('sg-hits').textContent=`${t('hits')} ${R.hits}${R.endless?'':'/'+R.P.N}`;
  $('sg-lives').textContent='♥'.repeat(Math.max(0,R.lives))+'♡'.repeat(3-Math.max(0,R.lives));
  $('sg-score').textContent=`${t('score')} ${R.score}`;$('sg-coins').textContent=PR.coins;
  $('sg-pucd').textContent=R.pu?`${t(R.pu)} ${Math.ceil(R.puT)}s`:'';
  for(const [k] of PU){const c=$('sg-pu-'+k),aff=PR.coins>=PRICES[k],dis=!!R.pu||!aff;
    c.classList.toggle('dis',dis&&R.pu!==k);c.classList.toggle('act',R.pu===k);c.classList.toggle('poor',!aff);c.disabled=!!R.pu&&R.pu!==k;
    c.querySelector('.sg-cd').textContent=R.pu===k?Math.ceil(R.puT)+'s':'';}
}
function setPause(p){if(!R||R.over)return;paused=p;if(p){$('sg-pm').textContent=`${t('music')}: ${PR.music?t('on'):t('off')}`;$('sg-ps').textContent=`${t('sound')}: ${PR.sfx?t('on'):t('off')}`;openOverlay('sg-pause');}else $('sg-pause').style.display='none';last=performance.now();}
function toLevels(){R=null;cancelAnimationFrame(raf);$('sg-pause').style.display=$('sg-result').style.display='none';show('levels');renderLevels();}
function ptr(e){const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')cross=ptr(e);});
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(performance.now()-openedAt<250)return;cross=ptr(e);doShot(cross.x,cross.y);});
document.addEventListener('keydown',e=>{
  if(screen!=='game'||!R)return;
  if(e.key==='Escape'){if(R.over||$('sg-result').style.display==='flex')return;setPause(!paused);e.preventDefault();return;}
  if(e.key==='m'||e.key==='M'){PR.music=PR.sfx=!(PR.music&&PR.sfx);save();music();return;}
  if(paused||R.over)return;
  const st=12*CW/390,k=e.key;
  if(k==='ArrowLeft')cross.x=Math.max(0,cross.x-st);else if(k==='ArrowRight')cross.x=Math.min(CW,cross.x+st);
  else if(k==='ArrowUp')cross.y=Math.max(0,cross.y-st);else if(k==='ArrowDown')cross.y=Math.min(CH,cross.y+st);
  else if(k===' '||k==='Spacebar'){doShot(cross.x,cross.y);}else return;
  e.preventDefault();
});
$('sg-pausebtn').onclick=()=>setPause(true);
$('sg-cont').onclick=ok(()=>{sfx('ui_tap.mp3');setPause(false);});
$('sg-rest').onclick=ok(()=>{sfx('ui_tap.mp3');start(cur,R.endless);});
$('sg-back').onclick=ok(()=>{sfx('ui_back.mp3');toLevels();});
$('sg-pm').onclick=()=>{PR.music=!PR.music;save();music();$('sg-pm').textContent=`${t('music')}: ${PR.music?t('on'):t('off')}`;};
$('sg-ps').onclick=()=>{PR.sfx=!PR.sfx;save();$('sg-ps').textContent=`${t('sound')}: ${PR.sfx?t('on'):t('off')}`;};
$('sg-next').onclick=ok(()=>{sfx('ui_tap.mp3');start(cur+1,false);});
$('sg-again').onclick=ok(()=>{sfx('ui_tap.mp3');start(cur,$('sg-again').dataset.m==='endless');});
$('sg-map').onclick=ok(()=>{sfx('ui_back.mp3');toLevels();});
$('sg-endless').onclick=()=>{if(PR.unlocked<=50)return toast(t('endlessLock'));start(50,true);};
addEventListener('resize',()=>{if(screen==='game')resize();});
applyLang();buildCards();renderLevels();show('levels');
/* Cross-device progress: server stores the highest level cleared; local
   PR.unlocked is the next playable level, so server max N unlocks N+1.
   Async, never blocks startup; on failure/not-logged-in local progress stands. */
if(window.PlayMiniProgress)PlayMiniProgress.getLevel('shooting-gallery').then(function(r){
  if(r&&r.ok&&typeof r.max_level==='number'&&r.max_level>=1){
    const u=Math.min(51,r.max_level+1);
    if(u>PR.unlocked){PR.unlocked=u;save();renderLevels();}
  }
}).catch(function(){});
if(/[?&]selftest=1/.test(location.search))verifyLevels();
})();}
