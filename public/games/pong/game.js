'use strict';
const $=id=>document.getElementById(id);
const W=420,H=560,PH=22,R=10,PY=H-54,AY=32,FOCUS_COST=10;
const cv=$('cv'),ctx=cv.getContext('2d'),court=$('court'),stage=$('stage'),fls=$('fls');
const lvEl=$('lv'),pv=$('pv'),grid=$('grid'),totEl=$('totStars');
const psEl=$('ps'),csEl=$('cs'),rlEl=$('rl'),scoreBox=$('scoreBox'),rallyBox=$('rallyBox'),tgtEl=$('tgt'),statusEl=$('status'),pTitle=$('pTitle');
const startOv=$('startOv'),pauseOv=$('pauseOv'),helpOv=$('helpOv'),endOv=$('endOv'),endCard=$('endCard'),cfw=$('cfw');
const focusBtn=$('focusBtn'),fLbl=$('fLbl'),fLeft=$('fLeft'),muteBtn=$('muteBtn'),helpBtn=$('helpBtn');

/* ---------- i18n ---------- */
const NAMES_EN=['First Serve','Gentle Rally','Warm Up','Easy Return','Steady Start','Quick Hands','Long Rally','Sharp Serve','Calm Court','Rising Star','Fast Ball','Spin Start','Clever Angle','Bounce Back','Focus Time','Speed Up','Tricky Shot','Smooth Moves','Golden Paddle','Court King','Swift Return','High Bounce','Perfect Aim','Double Speed','Halfway Hero','Power Serve','Edge Shot','Lightning Rally','Iron Wall','Comeback King','Top Spin','Back Spin','Fast Feet','Eagle Eye','Silent Court','Champion Road','Golden Rally','Storm Serve','Master Moves','Unbeatable','Pro Court','Final Sprint','Legend Serve','Perfect Game','Star Paddle','Grand Rally','Pong Hero','Crown Court','Ultimate Rally','Pong Master'];
const NAMES_ZH=['首发球','轻柔对拉','热身','轻松回球','稳健开局','快手','长对拉','凌厉发球','平静球场','新星升起','快球','旋转初现','巧妙角度','反弹','专注时刻','提速','刁钻一击','流畅移动','金色球拍','球场之王','迅捷回球','高弹跳','精准瞄准','双倍速度','半程英雄','大力发球','边缘球','闪电对拉','铁壁防守','逆转之王','上旋球','下旋球','快脚步','鹰眼','寂静球场','冠军之路','黄金对拉','暴风发球','大师步法','势不可挡','职业球场','最后冲刺','传奇发球','完美一局','明星球拍','宏大对拉','乒乓英雄','王冠球场','终极对拉','乒乓大师'];
const TIER_EN=['First Rally','Warm Up','Steady Hands','Quick Reflex','Spin Zone','Fast Lane','Sharp Eyes','Pro Rally','Master Court','Pong Master'];
const TIER_ZH=['第一次对拉','热身','稳健之手','敏捷反应','旋转区','快车道','火眼金睛','职业对拉','大师球场','乒乓大师'];
const I18N={
 en:{title:'Pong',back:'‹ All games',endless:'Endless Mode',endlessTitle:'Endless',levelWord:'Level {n}',range:'Levels {a}–{b}',firstTo:'First to {n}',
  you:'You',cpu:'CPU',rally:'Rally',best:'Best: {n}',focus:'Focus',pause:'Pause',help:'Help',mute:'Sound on/off',start:'Start',
  paused:'Paused',resume:'Resume',restart:'Restart',toLevels:'Back to Levels',music:'Music',sound:'Sound',
  idle:'Press Start',playing:'Playing…',winS:'You win {a}–{b}!',loseS:'Computer wins {b}–{a}',rallyS:'Rally this round: {n}',
  helpTitle:'How to play',close:'Got it',
  h1:'Move your paddle with the mouse, the ← → keys, or by dragging a finger left and right on the court.',
  h2:'You are the bottom paddle. Return the ball and get it past the computer at the top. First to the target score wins.',
  h3:'Each level has its own target (5–9 points); the ball and the computer get faster, and your paddle gets narrower, as levels go up.',
  h4:'Stars: opponent scores 0–1 → 3 stars, up to half the target → 2 stars, otherwise 1 star. Clear a level for +10 coins and +5 per star.',
  h5:'Focus (10 coins): slows the ball by 40% for 8 seconds, up to 2 times per level, only during a match.',
  h6:'Endless Mode: keep the rally going. The ball speeds up every 5 returns, and one miss ends the run.',
  cleared:'Level cleared!',failed:'So close!',didIt:'You did it!',newBest:'New best!',next:'Next Level',retry:'Retry',again:'Play Again',
  bonusClear:'Clear bonus',bonusStars:'Star bonus',needMore:'{n} more to go',score:'Score',rallyRound:'Rally this round: {n}',bestRally:'Best rally: {n}',docTitle:'Pong — PlayMini'},
 zh:{title:'乒乓',back:'‹ 全部游戏',endless:'无尽模式',endlessTitle:'无尽模式',levelWord:'第 {n} 关',range:'第 {a}–{b} 关',firstTo:'先到 {n} 分',
  you:'你',cpu:'电脑',rally:'对拉',best:'最佳：{n}',focus:'专注',pause:'暂停',help:'帮助',mute:'声音开关',start:'开始',
  paused:'已暂停',resume:'继续',restart:'重新开始',toLevels:'返回关卡',music:'音乐',sound:'音效',
  idle:'点击开始',playing:'对战中…',winS:'你赢了 {a}–{b}！',loseS:'电脑获胜 {b}–{a}',rallyS:'本轮对拉：{n}',
  helpTitle:'玩法说明',close:'知道了',
  h1:'用鼠标移动、按 ← → 方向键，或用手指在球场上左右拖动来移动挡板。',
  h2:'你是底部挡板，接住球并把球打过电脑顶部。先到目标分者获胜。',
  h3:'每关目标分不同（5–9 分），球速与电脑速度随关卡递增、挡板随关卡变窄。',
  h4:'星星：对手得 0–1 分得 3 颗，不超过目标分一半得 2 颗，其余 1 颗。过关 +10 金币，每颗星 +5 金币。',
  h5:'专注（10 金币）：球速降低 40%，持续 8 秒，每关最多 2 次，仅对战进行中可用。',
  h6:'无尽模式：让对拉一直进行。每 5 次对拉球加速，漏接一次即结束。',
  cleared:'过关！',failed:'差一点！',didIt:'你做到了！',newBest:'新纪录！',next:'下一关',retry:'再试一次',again:'再玩一次',
  bonusClear:'过关奖励',bonusStars:'星星奖励',needMore:'还差 {n} 分',score:'比分',rallyRound:'本轮对拉：{n}',bestRally:'最佳对拉：{n}',docTitle:'乒乓 — PlayMini'}
};
const AUTH={en:'Log in',zh:'登录'};
function getLang(){try{return String(localStorage.getItem('playmini_lang')||'').toLowerCase().indexOf('zh')===0?'zh':'en';}catch(e){return 'en';}}
function T(k,v){const l=getLang();let s=I18N[l][k];if(s===undefined)s=I18N.en[k];if(s===undefined)s='';
 if(v)for(const n in v)s=s.split('{'+n+'}').join(String(v[n]));return s;}
function applyAuth(){const t=AUTH[getLang()];
 document.querySelectorAll('.auth-area button,.auth-area a').forEach(b=>{
  if(b.getAttribute('data-auth-action')==='register')return;
  const s=b.textContent.trim();
  if((b.getAttribute('data-auth-action')==='login'||s==='登录'||s==='Log in'||s==='Login')&&b.textContent!==t)b.textContent=t;});}
function applyLang(){const l=getLang();
 document.documentElement.lang=l==='zh'?'zh-CN':'en';document.title=T('docTitle');
 document.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=T(el.getAttribute('data-i18n'));});
 document.querySelectorAll('[data-i18n-aria]').forEach(el=>{el.setAttribute('aria-label',T(el.getAttribute('data-i18n-aria')));});
 renderLevels();renderPlayTexts();renderStatus();renderMute();renderSwitches();fkey='';updFocus();
 if(!endOv.hidden)renderEnd(false);
 applyAuth();}

/* ---------- difficulty ---------- */
const TARGETS=[5,5,6,6,7,7,7,8,8,9];
function cfg(l){const t=Math.ceil(l/5),h=Math.ceil(t/2);
 return{tier:t,speed:+(2.6+0.4*t+0.05*((l-1)%5)).toFixed(2),ai:+(1.6+0.4*t).toFixed(2),target:TARGETS[t-1],pw:104-8*h};}

/* ---------- storage ---------- */
const PK='pong-progress-v1',SK='pong-settings-v1';
function loadP(){let p=null;try{p=JSON.parse(localStorage.getItem(PK));}catch(e){}
 let fresh=false;
 if(!p||typeof p!=='object'){fresh=true;p={unlocked:1,stars:{},coins:0,endlessBest:0,wins:0};try{p.wins=parseInt(localStorage.getItem('pong-wins'),10)||0;}catch(e){}}
 p.unlocked=Math.max(1,Math.min(50,+p.unlocked||1));
 p.stars=(p.stars&&typeof p.stars==='object')?p.stars:{};
 ['coins','endlessBest','wins'].forEach(k=>{p[k]=Math.max(0,+p[k]||0);});
 if(fresh){try{localStorage.setItem(PK,JSON.stringify(p));}catch(e){}}
 return p;}
function saveP(){try{localStorage.setItem(PK,JSON.stringify(P));}catch(e){}}
function loadS(){let s=null;try{s=JSON.parse(localStorage.getItem(SK));}catch(e){}
 return{music:!(s&&s.music===false),sound:!(s&&s.sound===false)};}
function saveS(){try{localStorage.setItem(SK,JSON.stringify(S));}catch(e){}}
let P=loadP(),S=loadS();
function updateCoins(){document.querySelectorAll('.coinNum').forEach(e=>{e.textContent=P.coins;});}

/* ---------- cross-device progress ---------- */
// 服务端存的是已通的最高关；本地 unlocked 是可玩的最高关（= 最高通关 + 1），取大值合并。
// 异步、不阻塞启动：未登录或请求失败时只用本地进度。
if(window.PlayMiniProgress)PlayMiniProgress.getLevel('pong').then(function(r){
 if(r&&r.ok&&r.max_level>0){
  var u=Math.min(50,Math.max(P.unlocked,r.max_level+1));
  if(u>P.unlocked){P.unlocked=u;saveP();if(lvEl&&!lvEl.hidden)renderLevels();}
 }
}).catch(function(){});

/* ---------- image fallback ---------- */
function fbImg(i){if(!i||!i.dataset||i.dataset.fb===undefined||!i.parentNode)return;
 const s=document.createElement('span');s.className=(i.className||'')+' fbk';s.textContent=i.dataset.fb;i.replaceWith(s);}
document.addEventListener('error',e=>{if(e.target&&e.target.tagName==='IMG')fbImg(e.target);},true);
document.querySelectorAll('img[data-fb]').forEach(i=>{if(i.complete&&i.naturalWidth===0)fbImg(i);});
function setIcon(b,src,fb){b.innerHTML='<img src="'+src+'" alt="" data-fb="'+fb+'">';}

/* ---------- audio ---------- */
const AC={};let bgm=null,gest=false;
function sfx(n){if(!S.sound)return;try{const b=AC[n]||(AC[n]=new Audio('/shared/audio/'+n+'.mp3'));const a=b.cloneNode();a.volume=.7;const p=a.play();if(p&&p.catch)p.catch(()=>{});}catch(e){}}
function bgmSync(){try{if(!bgm){bgm=new Audio('/shared/audio/bgm.mp3');bgm.loop=true;bgm.volume=.35;}
 if(S.music&&gest&&!document.hidden){const p=bgm.play();if(p&&p.catch)p.catch(()=>{});}else bgm.pause();}catch(e){}}
['pointerdown','keydown','touchstart'].forEach(ev=>document.addEventListener(ev,()=>{if(!gest){gest=true;bgmSync();}},{passive:true}));
document.addEventListener('visibilitychange',()=>{bgmSync();if(document.hidden&&gs==='playing'&&!paused)openPause();});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||b.disabled||b.classList.contains('locked'))return;
 if(performance.now()-openAt<250&&b.closest('.ov'))return;
 sfx(b.dataset.sfx||'ui_tap');});
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('.lvcard');if(c&&!c.classList.contains('locked'))sfx('ui_tap');},true);

/* ---------- sprites ---------- */
const IM={};
function loadImg(k,src){const i=new Image();i.onload=()=>{IM[k]=i;if(gs!=='playing')draw();};i.src=src;}
loadImg('pp','images/paddle-player.webp');loadImg('pa','images/paddle-ai.webp');loadImg('ball','images/ball.webp');

/* ---------- state ---------- */
let mode='level',level=1,C=cfg(1),PW=C.pw,gs='idle',paused=false,raf=0,last=0;
let ps=0,cs=0,rally=0,px=W/2,ax=W/2,aiErr=0,aiT=0,serveT=0,serveDir=1,focusT=0,focusUsed=0,ignoreUntil=0,gameId=0,res=null,openAt=0,keyL=false,keyR=false,bumpP=0,bumpA=0,effects=[],starTimers=[],endTimer=0,lvScroll=0,fkey='',helpWas=false;
const ball={x:W/2,y:H/2,vx:0,vy:0,spd:3};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function mark(){openAt=performance.now();}
function G(fn){return function(e){if(performance.now()-openAt<250)return;fn(e);};}

/* ---------- level page ---------- */
function renderLevels(){const zh=getLang()==='zh',NM=zh?NAMES_ZH:NAMES_EN,TN=zh?TIER_ZH:TIER_EN;let h='',tot=0;
 for(let t=1;t<=10;t++){
  h+='<section><div class="sec"><b>'+TN[t-1]+'</b><span>'+T('range',{a:t*5-4,b:t*5})+'</span></div><div class="grid">';
  for(let n=t*5-4;n<=t*5;n++){
   const c=cfg(n),st=P.stars[n]|0,lock=n>P.unlocked;tot+=st;
   h+='<button type="button" class="lvcard '+(t<=3?'easy':t<=7?'normal':'hard')+(lock?' locked':'')+'" data-lv="'+n+'"'+(lock?' aria-disabled="true"':'')+'>'
    +'<span class="no">'+n+'</span><span class="nm">'+NM[n-1]+'</span>'
    +'<span class="ss">'+[0,1,2].map(i=>'<img class="ms'+(i<st?'':' off')+'" src="images/ui/star.webp" alt="" data-fb="★">').join('')+'</span>'
    +'<span class="tg">'+T('firstTo',{n:c.target})+'</span>'
    +(lock?'<img class="lk" src="images/ui/lock.webp" alt="" data-fb="🔒">':'')
    +'</button>';
  }
  h+='</div></section>';
 }
 grid.innerHTML=h;totEl.textContent='★ '+tot+' / 150';updateCoins();}
grid.addEventListener('click',e=>{const c=e.target.closest('.lvcard');if(!c||c.classList.contains('locked'))return;startLevel(+c.dataset.lv);});
$('endlessBtn').addEventListener('click',startEndless);

function showPlay(){lvScroll=window.scrollY||0;lvEl.hidden=true;pv.hidden=false;fit();resetGame();renderPlayTexts();renderMute();renderSwitches();}
function showLevels(){cancelAnimationFrame(raf);raf=0;gs='idle';paused=false;gameId++;clearTimeout(endTimer);starTimers.forEach(clearTimeout);starTimers=[];
 pauseOv.hidden=true;helpOv.hidden=true;endOv.hidden=true;pv.hidden=true;lvEl.hidden=false;renderLevels();window.scrollTo(0,lvScroll);}
function startLevel(n){mode='level';level=n;C=cfg(n);PW=C.pw;showPlay();}
function startEndless(){mode='endless';level=0;C=cfg(1);PW=88;showPlay();}

/* ---------- play texts / hud ---------- */
function renderPlayTexts(){
 pTitle.textContent=mode==='endless'?T('endlessTitle'):T('levelWord',{n:level})+' · '+(getLang()==='zh'?NAMES_ZH:NAMES_EN)[level-1];
 tgtEl.textContent=mode==='endless'?T('best',{n:P.endlessBest}):T('firstTo',{n:C.target});
 scoreBox.hidden=mode==='endless';rallyBox.hidden=mode!=='endless';}
function updHud(){psEl.textContent=ps;csEl.textContent=cs;rlEl.textContent=rally;}
function renderStatus(){let s;
 if(gs==='playing')s=T('playing');
 else if(gs==='over'&&res)s=res.mode==='endless'?T('rallyS',{n:res.rally}):(res.win?T('winS',{a:res.ps,b:res.cs}):T('loseS',{a:res.ps,b:res.cs}));
 else s=T('idle');
 statusEl.textContent=s;}
function updFocus(){const left=2-focusUsed,act=focusT>0,poor=P.coins<FOCUS_COST,can=gs==='playing'&&!paused&&!act&&left>0&&!poor;
 const k=[can,poor,act?Math.ceil(focusT/1000):0,left,getLang()].join();if(k===fkey)return;fkey=k;
 focusBtn.disabled=!can;focusBtn.classList.toggle('poor',poor);
 fLbl.textContent=T('focus')+(act?' '+Math.ceil(focusT/1000)+'s':'');fLeft.textContent=left+'/2';}
focusBtn.addEventListener('click',()=>{
 if(gs!=='playing'||paused||focusT>0||focusUsed>=2||P.coins<FOCUS_COST)return;
 P.coins-=FOCUS_COST;saveP();updateCoins();focusUsed++;focusT=8000;fkey='';updFocus();});
function renderMute(){const off=!S.music&&!S.sound;setIcon(muteBtn,off?'images/ui/sound-off.webp':'images/ui/sound-on.webp',off?'🔇':'🔊');}
function renderSwitches(){[['swMusic',S.music],['swSound',S.sound]].forEach(a=>{const b=$(a[0]);b.classList.toggle('on',a[1]);b.setAttribute('aria-checked',a[1]?'true':'false');});}
muteBtn.addEventListener('click',()=>{const on=S.music||S.sound;S.music=S.sound=!on;saveS();bgmSync();renderMute();renderSwitches();});

/* ---------- court sizing ---------- */
function fit(){const sw=stage.clientWidth,sh=stage.clientHeight;if(!sw||!sh)return;
 const w=Math.floor(Math.max(120,Math.min(sw,sh*0.75))),h=Math.round(w*4/3);
 court.style.width=w+'px';court.style.height=h+'px';
 const s=Math.min(3,Math.max(1,w*(window.devicePixelRatio||1)/W));
 cv.width=Math.round(W*s);cv.height=Math.round(H*s);ctx.setTransform(s,0,0,s,0,0);draw();}
if(window.ResizeObserver)new ResizeObserver(fit).observe(stage);
window.addEventListener('resize',fit);window.addEventListener('orientationchange',fit);

/* ---------- drawing ---------- */
function rr(x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);ctx.fill();}
function paddle(img,x,y,bump,fc){const h=PH*(1+.4*bump),yy=y+PH/2-h/2,w=PW*(1+.06*bump);
 if(img)ctx.drawImage(img,x-w/2,yy,w,h);else{ctx.fillStyle=fc;rr(x-w/2,yy,w,h,h/2);}}
function draw(){ctx.clearRect(0,0,W,H);
 ctx.save();ctx.setLineDash([14,12]);ctx.strokeStyle='rgba(224,160,20,.8)';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(14,H/2);ctx.lineTo(W-14,H/2);ctx.stroke();ctx.restore();
 paddle(IM.pa,ax,AY,bumpA,'#8a5a2b');
 paddle(IM.pp,px,PY,bumpP,'#ffc933');
 for(const e of effects){ctx.save();ctx.globalAlpha=Math.max(0,e.l);ctx.strokeStyle='#ffd24a';ctx.lineWidth=5;ctx.beginPath();ctx.arc(e.x,e.y,10+(1-e.l)*26,0,6.2832);ctx.stroke();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(e.x,e.y,6*e.l,0,6.2832);ctx.fill();ctx.restore();}
 const D=R*2.8;
 if(IM.ball)ctx.drawImage(IM.ball,ball.x-D/2,ball.y-D/2,D,D);
 else{ctx.fillStyle='#ffc933';ctx.beginPath();ctx.arc(ball.x,ball.y,R,0,6.2832);ctx.fill();ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.arc(ball.x-3,ball.y-3,3,0,6.2832);ctx.fill();}
 if(focusT>0){ctx.save();ctx.lineWidth=14;ctx.strokeStyle='rgba(255,201,51,'+(.6+.2*Math.sin(Date.now()/160))+')';ctx.shadowColor='rgba(255,201,51,.95)';ctx.shadowBlur=24;ctx.strokeRect(0,0,W,H);ctx.restore();}}

/* ---------- game flow ---------- */
function resetGame(){cancelAnimationFrame(raf);raf=0;gameId++;clearTimeout(endTimer);starTimers.forEach(clearTimeout);starTimers=[];
 gs='idle';paused=false;ps=0;cs=0;rally=0;px=W/2;ax=W/2;aiT=0;aiErr=0;serveT=0;focusT=0;focusUsed=0;effects=[];bumpP=bumpA=0;res=null;
 ball.x=W/2;ball.y=H/2;ball.vx=ball.vy=0;ball.spd=mode==='endless'?3.4:C.speed;
 fls.innerHTML='';pauseOv.hidden=true;helpOv.hidden=true;endOv.hidden=true;startOv.hidden=false;
 updHud();renderPlayTexts();renderStatus();fkey='';updFocus();updateCoins();draw();}
function startGame(){if(gs!=='idle'||paused)return;gs='playing';startOv.hidden=true;ignoreUntil=performance.now()+250;
 serveT=500;serveDir=Math.random()<.5?-1:1;renderStatus();fkey='';updFocus();resumeLoop();}
$('startBtn').addEventListener('click',startGame);
function resumeLoop(){cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(frame);}
function frame(t){raf=0;if(gs!=='playing'||paused)return;
 let dt=(t-last)/16.667;last=t;if(!(dt>0))dt=1;if(dt>2)dt=2;
 step(dt);draw();
 if(gs==='playing'&&!paused)raf=requestAnimationFrame(frame);}
function doServe(dir){const a=(Math.random()<.5?-1:1)*(0.18+Math.random()*0.4);
 ball.spd=mode==='endless'?Math.min(7.5,3.4+0.15*Math.floor(rally/5)):C.speed;
 ball.vx=ball.spd*Math.sin(a);ball.vy=dir*ball.spd*Math.cos(a);}
function moveAI(dt){
 if(mode==='endless'){ax+=clamp(ball.x-ax,-16*dt,16*dt);}
 else{aiT-=dt*16.667;if(aiT<=0){aiT=380+Math.random()*300;aiErr=(Math.random()*2-1)*PW*.45;}
  const away=!(ball.vy<0&&serveT<=0),tgt=away?W/2:ball.x+aiErr,sp=C.ai*(away?.5:1)*dt;ax+=clamp(tgt-ax,-sp,sp);}
 ax=clamp(ax,PW/2,W-PW/2);}
function hit(isP){const cx=isP?px:ax;let rel=clamp((ball.x-cx)/(PW/2+R*.5),-1,1);
 if(mode==='endless'){if(isP){rally++;rlEl.textContent=rally;ball.spd=Math.min(7.5,3.4+.15*Math.floor(rally/5));}else rel=(Math.random()*2-1)*.8;}
 else ball.spd=Math.min(ball.spd*1.02,C.speed*1.5);
 const a=rel*1.0;ball.vx=ball.spd*Math.sin(a);ball.vy=(isP?-1:1)*ball.spd*Math.cos(a);
 ball.y=isP?PY-R:AY+PH+R;
 if(isP)bumpP=1;else bumpA=1;
 effects.push({x:ball.x,y:isP?PY:AY+PH,l:1});sfx('collision');}
function step(dt){const ms=dt*16.667;
 if(keyL)px-=7*dt;if(keyR)px+=7*dt;px=clamp(px,PW/2,W-PW/2);
 bumpP=Math.max(0,bumpP-.08*dt);bumpA=Math.max(0,bumpA-.08*dt);
 for(const e of effects)e.l-=.07*dt;effects=effects.filter(e=>e.l>0);
 if(focusT>0)focusT=Math.max(0,focusT-ms);
 moveAI(dt);
 if(serveT>0){serveT-=ms;if(serveT<=0){serveT=0;doServe(serveDir);}updFocus();return;}
 const k=focusT>0?.6:1;
 ball.x+=ball.vx*k*dt;ball.y+=ball.vy*k*dt;
 if(ball.x<R){ball.x=R;if(ball.vx<0){ball.vx=-ball.vx;sfx('tile_select');}}
 if(ball.x>W-R){ball.x=W-R;if(ball.vx>0){ball.vx=-ball.vx;sfx('tile_select');}}
 if(ball.vy>0&&ball.y+R>=PY&&ball.y<=PY+PH&&Math.abs(ball.x-px)<=PW/2+R*.8)hit(true);
 else if(ball.vy<0&&ball.y-R<=AY+PH&&ball.y>=AY&&Math.abs(ball.x-ax)<=PW/2+R*.8)hit(false);
 if(ball.y>H+R*2){if(mode==='endless')endEndless();else point('c');}
 else if(ball.y<-R*2&&mode!=='endless')point('p');
 updFocus();}
function floater(txt,cls,xp,yp){const d=document.createElement('div');d.className='fl '+cls;d.textContent=txt;d.style.left=clamp(xp,12,88)+'%';d.style.top=yp+'%';fls.appendChild(d);setTimeout(()=>{if(d.parentNode)d.remove();},1000);}
function point(who){
 if(who==='p'){ps++;sfx('match_success');floater('+1','p',ball.x/W*100,14);serveDir=-1;}
 else{cs++;sfx('match_fail');floater('−1','m',ball.x/W*100,86);serveDir=1;}
 ball.x=W/2;ball.y=H/2;ball.vx=ball.vy=0;updHud();
 if(ps>=C.target)return endLevel(true);
 if(cs>=C.target)return endLevel(false);
 serveT=800;}
function finish(){draw();renderStatus();fkey='';updFocus();const id=gameId;
 endTimer=setTimeout(()=>{if(gs==='over'&&id===gameId)showEnd();},700);}
function endLevel(win){gs='over';
 const stars=win?(cs<=1?3:cs<=Math.floor(C.target/2)?2:1):0;
 res={mode:'level',win:win,ps:ps,cs:cs,target:C.target,stars:stars,level:level,better:false,c1:0,c2:0};
 if(win){const prev=P.stars[level]|0;res.better=prev>0&&stars>prev;if(stars>prev)P.stars[level]=stars;
  P.unlocked=Math.min(50,Math.max(P.unlocked,level+1));
  if(window.PlayMiniProgress)PlayMiniProgress.reportLevel('pong',level);
  res.c1=10;res.c2=5*stars;P.coins+=res.c1+res.c2;P.wins++;saveP();updateCoins();}
 finish();}
function endEndless(){gs='over';const nb=rally>P.endlessBest;if(nb){P.endlessBest=rally;saveP();}
 res={mode:'endless',rally:rally,best:P.endlessBest,nb:nb};sfx('match_fail');finish();}

/* ---------- end overlay ---------- */
function showEnd(){renderEnd(true);endOv.hidden=false;mark();
 if(res.mode==='endless'){if(res.nb&&res.rally>0)sfx('combo');}else if(res.win)sfx('settle');}
function renderEnd(anim){starTimers.forEach(clearTimeout);starTimers=[];if(!res)return;
 const r=res,coin='<img class="ci" src="images/ui/coin.webp" alt="" data-fb="●">';let h='';
 if(r.mode==='endless'){
  h='<h2>'+T('endlessTitle')+'</h2>'
   +'<div class="big">'+r.rally+'</div>'
   +'<div class="sub">'+T('rallyRound',{n:r.rally})+'</div>'
   +'<div class="sub">'+T('bestRally',{n:r.best})+'</div>'
   +(r.nb&&r.rally>0?'<div class="nb">'+T('newBest')+'</div>':'')
   +'<button class="btn gold wide" data-act="again" type="button">'+T('again')+'</button>'
   +'<button class="btn sec wide" data-act="back" data-sfx="ui_back" type="button">'+T('toLevels')+'</button>';
 }else if(r.win){
  h=(anim?'<div class="did">'+T('didIt')+'</div>':'')
   +'<h2>'+T('cleared')+'</h2>'
   +'<div class="stars">'+[0,1,2].map(i=>'<img class="st'+(!anim&&i<r.stars?' on':'')+'" src="images/ui/star.webp" alt="" data-fb="★">').join('')+'</div>'
   +'<div class="big">'+r.ps+' – '+r.cs+'</div>'
   +'<div class="rw"><span>'+T('bonusClear')+'</span><b>+'+r.c1+' '+coin+'</b></div>'
   +'<div class="rw"><span>'+T('bonusStars')+' (★'+r.stars+')</span><b>+'+r.c2+' '+coin+'</b></div>'
   +(r.better?'<div class="nb">'+T('newBest')+'</div>':'')
   +(r.level<50?'<button class="btn gold wide" data-act="next" type="button">'+T('next')+'</button>':'')
   +'<button class="btn sec wide" data-act="back" data-sfx="ui_back" type="button">'+T('toLevels')+'</button>';
 }else{
  h='<h2>'+T('failed')+'</h2>'
   +'<div class="big">'+r.ps+' – '+r.cs+'</div>'
   +'<div class="sub">'+T('needMore',{n:Math.max(0,r.target-r.ps)})+'</div>'
   +'<button class="btn gold wide" data-act="retry" type="button">'+T('retry')+'</button>'
   +'<button class="btn sec wide" data-act="back" data-sfx="ui_back" type="button">'+T('toLevels')+'</button>';
 }
 endCard.innerHTML=h;
 cfw.innerHTML='';
 if(anim&&r.mode==='level'&&r.win){
  const cols=['#ffd24a','#ff7a45','#9fcf8f','#fff','#e0594b'];let c='';
  for(let i=0;i<28;i++)c+='<span class="cf" style="left:'+(Math.random()*100).toFixed(1)+'%;background:'+cols[i%5]+';animation-delay:'+(Math.random()*.8).toFixed(2)+'s"></span>';
  cfw.innerHTML=c;
  [500,900,1300].forEach((ms,i)=>{if(i<r.stars)starTimers.push(setTimeout(()=>{const el=endCard.querySelectorAll('.st')[i];if(el){el.classList.add('on');sfx('tile_select');}},ms));});
 }}
endOv.addEventListener('click',G(e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='next')startLevel(level+1);else if(a==='retry'||a==='again')resetGame();else if(a==='back')showLevels();}));

/* ---------- pause / help ---------- */
function openPause(){if(gs==='over'||pv.hidden||paused)return;paused=true;cancelAnimationFrame(raf);raf=0;pauseOv.hidden=false;mark();renderSwitches();fkey='';updFocus();}
function closePause(silent){pauseOv.hidden=true;paused=false;fkey='';updFocus();if(!silent&&gs==='playing')resumeLoop();}
$('pauseBtn').addEventListener('click',()=>{if(!pauseOv.hidden)closePause();else openPause();});
pauseOv.addEventListener('click',G(e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='resume')closePause();
 else if(a==='restart'){closePause(true);resetGame();}
 else if(a==='back'){closePause(true);showLevels();}
 else if(a==='music'){S.music=!S.music;saveS();bgmSync();renderSwitches();renderMute();}
 else if(a==='sound'){S.sound=!S.sound;saveS();renderSwitches();renderMute();}}));
function openHelp(){if(gs==='over'||paused)return;helpWas=paused;paused=true;cancelAnimationFrame(raf);raf=0;helpOv.hidden=false;helpBtn.setAttribute('aria-expanded','true');mark();fkey='';updFocus();}
function closeHelp(){helpOv.hidden=true;helpBtn.setAttribute('aria-expanded','false');paused=helpWas;fkey='';updFocus();if(gs==='playing'&&!paused)resumeLoop();}
helpBtn.addEventListener('click',()=>{if(!helpOv.hidden)closeHelp();else openHelp();});
$('helpClose').addEventListener('click',G(closeHelp));

/* ---------- input ---------- */
function canMove(){return gs==='playing'&&!paused&&performance.now()>=ignoreUntil;}
function moveTo(cx){if(!canMove())return;const r=cv.getBoundingClientRect();if(!r.width)return;px=clamp((cx-r.left)/r.width*W,PW/2,W-PW/2);}
document.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;moveTo(e.clientX);});
document.addEventListener('mousemove',e=>{moveTo(e.clientX);});
court.addEventListener('touchstart',e=>{if(e.touches[0])moveTo(e.touches[0].clientX);},{passive:true});
court.addEventListener('touchmove',e=>{if(e.touches[0])moveTo(e.touches[0].clientX);e.preventDefault();},{passive:false});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'||e.key==='Esc'){if(pv.hidden)return;e.preventDefault();
  if(!helpOv.hidden)closeHelp();else if(!pauseOv.hidden)closePause();else openPause();return;}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){if(gs==='playing'&&!paused){e.preventDefault();if(e.key==='ArrowLeft')keyL=true;else keyR=true;}}});
document.addEventListener('keyup',e=>{if(e.key==='ArrowLeft')keyL=false;if(e.key==='ArrowRight')keyR=false;});
window.addEventListener('blur',()=>{keyL=keyR=false;});

/* ---------- boot ---------- */
window.addEventListener('storage',e=>{if(e.key==='playmini_lang')applyLang();});
const authArea=document.querySelector('.auth-area');
if(authArea)new MutationObserver(applyAuth).observe(authArea,{childList:true,subtree:true,characterData:true});
renderMute();renderSwitches();applyLang();updateCoins();
