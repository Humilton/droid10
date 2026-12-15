(function(){'use strict';
/* ================= CORE (DOM-free, also used by the Node bot harness) ================= */
const BASE={goldfish:10,trout:20,carp:30,catfish:50,koi:150};
const SPD={goldfish:55,trout:65,carp:50,catfish:40,koi:90,shark:55,boot:28,chest:22};
const WGT={goldfish:4,trout:3,carp:2,catfish:1.5};
const BAIT=15;
const END_ON_TARGET=true; /* true: round ends the moment the target is hit, so the target score controls total round time (user order 2026-11-29); stars are time-based, see fin() */
const WM=[1187,1975,2210,1997,1858],WS=[26,0,-37,7,0]; /* measured bot median score per world (middle level) and per-level slope; uncapped calibration runs; s2/s3 below are legacy (stars are now time-based, see fin) */
const TG=[510,900,1090,1200,1310],TS=[8,10,12,12,6]; /* target base/slope per world: bot reaches target in ~30-40s, a human in ~45-55s; world-5 timer raised 55->60 so a human still fits */
function lp(L){const w=Math.floor((L-1)/10),m=WM[w]+WS[w]*(L-w*10-5.5),tg=TG[w]+TS[w]*(L-w*10-1);
  return{target:tg,s2:Math.round(m*0.95/5)*5,s3:Math.round(m*1.12/5)*5,time:[75,70,65,60,60][w],
    speed:1+0.02*(L-1),maxFish:6+Math.floor((L-1)/5),lanes:3+Math.floor((L-1)/10)};}
function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const isC=k=>!!WGT[k];
function Sim(o){const s=this;s.endless=!o.level;s.L=o.level||25;
  s.P=s.endless?{target:0,s2:0,s3:0,time:0,speed:1,maxFish:6,lanes:3}:lp(o.level);
  s.W=360;s.H=o.H||640;s.top=180;s.r=rng(o.seed||1);s.score=0;s.hearts=3;s.t=0;s.left=s.P.time;
  s.coins=o.coins||0;s.baitT=0;s.stp=0;s.sp=.5;s.fish=[];s.ev=[];s.over=0;s.stars=0;s.cleared=false;s.shT=0;
  s.spc=['goldfish','trout'].concat(s.L>=6?['carp']:[],s.L>=11?['catfish']:[]);
  s.hook={x:180,y:s.top,st:0,f:null,cd:0,imm:0};s.tx=180;s.refill(1);}
Sim.prototype={
  ly(fr){return this.top+55+fr*(this.H-40-(this.top+55));},
  setH(h){this.H=h;},
  cnt(f){let n=0;for(const x of this.fish)if(!x.h&&f(x.kind))n++;return n;},
  pick(){const s=this;let t=0;for(const k of s.spc)t+=WGT[k];let r=s.r()*t;for(const k of s.spc){r-=WGT[k];if(r<=0)return k;}return s.spc[0];},
  add(kind,edge){const s=this,n=s.P.lanes;
    const i=kind==='shark'?n-1:Math.floor(s.r()*n);const d=s.r()<.5?-1:1;
    s.fish.push({kind:kind,ly:(i+.5)/n,x:edge?(d>0?30:s.W-30):40+s.r()*(s.W-80),y:s.top+60,
      vx:d*SPD[kind]*s.P.speed*(.85+.3*s.r()),h:0});},
  refill(init){const s=this,L=s.L;
    if(init){while(s.cnt(isC)<s.P.maxFish)s.add(s.pick(),0);}else if(s.cnt(isC)<s.P.maxFish)s.add(s.pick(),1);
    const nb=L>=26?2:L>=6?1:0,ns=s.endless?(s.stp<1?0:s.stp<3?1:2):(L>=41?2:L>=16?1:0);
    if(s.cnt(k=>k==='boot')<nb&&(init||s.r()<.4))s.add('boot',!init);
    if(L>=11&&s.cnt(k=>k==='chest')<1&&(init||s.r()<.3))s.add('chest',!init);
    if(s.cnt(k=>k==='shark')<ns&&s.t>=s.shT&&(init||s.r()<.5))s.add('shark',!init);
    if(L>=21&&!init&&s.cnt(k=>k==='koi')<1&&s.r()<.12)s.add('koi',1);},
  step(dt){const s=this,k=s.hook,P=s.P;if(s.over)return;s.t+=dt;
    if(s.endless){const st=Math.floor(s.t/45);if(st!==s.stp){s.stp=st;P.speed=1+.1*st;P.maxFish=6+st;P.lanes=Math.min(8,3+Math.floor(st/2));}}
    else{s.left-=dt;if(s.left<=0){s.left=0;s.fin(s.score>=P.target?1:2);return;}}
    if(s.baitT>0)s.baitT=Math.max(0,s.baitT-dt);if(k.cd>0)k.cd-=dt;if(k.imm>0)k.imm-=dt;
    for(const f of s.fish){if(f.h)continue;f.x+=f.vx*dt;
      if(f.x<30){f.x=30;f.vx=Math.abs(f.vx);}else if(f.x>s.W-30){f.x=s.W-30;f.vx=-Math.abs(f.vx);}f.y=s.ly(f.ly);}
    if(k.st===0||k.st===1)k.x+=(Math.max(20,Math.min(s.W-20,s.tx))-k.x)*Math.min(1,14*dt);
    if(k.st===1){k.y+=520*dt;if(k.y>=s.H-40){k.y=s.H-40;k.st=2;}}
    else if(k.st===2){k.y-=640*dt;if(k.y<=s.top){k.y=s.top;k.st=0;s.bank();}}
    if(k.f){k.f.x=k.x;k.f.y=k.y;}
    if(k.st&&!s.over)s.probe();
    s.sp-=dt;if(s.sp<=0){s.sp=.5;s.refill(0);}},
  probe(){const s=this,k=s.hook;
    for(const f of s.fish){if(f.h)continue;const d=Math.hypot(f.x-k.x,f.y-k.y);
      if(f.kind==='shark'){if(d<24&&k.imm<=0){s.bite(f);return;}}
      else if(!k.f&&d<26){f.h=1;k.f=f;if(k.st===1)k.st=2;s.ev.push({t:'hook',x:k.x,y:k.y,kind:f.kind});}}},
  bite(sh){const s=this,k=s.hook;if(k.f){s.fish.splice(s.fish.indexOf(k.f),1);k.f=null;}
    s.fish.splice(s.fish.indexOf(sh),1);s.shT=s.t+8;k.imm=2;
    s.hearts--;k.y=s.top;k.st=0;k.cd=.5;s.ev.push({t:'bite',x:k.x});if(s.hearts<=0)s.fin(s.cleared?1:2);},
  bank(){const s=this,k=s.hook,f=k.f;if(!f)return;k.f=null;s.fish.splice(s.fish.indexOf(f),1);const m=s.baitT>0?2:1;
    if(f.kind==='boot'){s.score=Math.max(0,s.score-20);s.ev.push({t:'boot',x:k.x,y:k.y,v:-20});}
    else if(f.kind==='chest'){s.score+=100*m;s.ev.push({t:'chest',x:k.x,y:k.y,v:100*m});}
    else{const v=BASE[f.kind]*m;s.score+=v;s.ev.push({t:'bank',x:k.x,y:k.y,v:v});}
    if(!s.endless&&!s.cleared&&s.score>=s.P.target){s.cleared=true;s.ev.push({t:'target'});if(END_ON_TARGET)s.fin(1);}},
  fin(r){const s=this;if(s.over)return;s.over=r;if(r===1){const P=s.P,f=P.time?s.t/P.time:0;s.stars=f<=.5?3:f<=.7?2:1;}s.ev.push({t:r===1?'win':'fail'});},
  press(){const s=this,k=s.hook;if(!s.over&&k.st===0&&k.cd<=0){k.st=1;s.ev.push({t:'drop'});}},
  release(){const s=this,k=s.hook;if(!s.over&&k.st===1){k.st=2;s.ev.push({t:'reel'});}},
  buy(){const s=this;if(s.over||s.coins<BAIT)return false;s.coins-=BAIT;s.baitT=10;s.ev.push({t:'bait'});return true;}
};
/* bot policy: aim at the nearest catchable fish in the shallowest lane, drop when |dx|<20, reel on catch / max depth (automatic in Sim) */
function botAct(s){const k=s.hook;if(k.st!==0)return;let b=null;
  for(const f of s.fish){if(f.h||!isC(f.kind))continue;
    if(!b||f.y<b.y-1||(Math.abs(f.y-b.y)<=1&&Math.abs(f.x-k.x)<Math.abs(b.x-k.x)))b=f;}
  if(!b)return;s.tx=b.x;if(Math.abs(b.x-k.x)<20)s.press();}
function runBot(level,secs,seed,cal){const s=new Sim({level:level,H:640,seed:seed||1});if(cal)s.P.target=1e9;let minC=99;
  while(!s.over&&s.t<(secs||999)){botAct(s);s.step(1/60);s.ev.length=0;minC=Math.min(minC,s.cnt(isC));}
  return{level:level,win:s.over===1,over:s.over,score:s.score,hearts:s.hearts,t:+s.t.toFixed(1),stars:s.stars,minCatchable:minC};}
const CORE={lp:lp,Sim:Sim,botAct:botAct,runBot:runBot,BASE:BASE};
if(typeof document==='undefined'){module.exports=CORE;return;}
window.__fishingBot=function(l,secs,seed){return runBot(l,secs,seed);};

/* ================= i18n ================= */
let LANG='en';try{LANG=/zh|cn|中/i.test(localStorage.getItem('playmini_lang')||'')?'zh':'en';}catch(e){}
const WN={en:'Pond,Lotus Pond,Carp Lake,Clear Stream,Moonlit Sea'.split(','),zh:'池塘,荷花塘,鲤鱼湖,清溪,月光海'.split(',')};
const LN={en:['First Cast,Calm Water,Little Goldfish,Gentle Current,Lucky Hook,Old Boot,Patient Angler,Twin Catch,Pond Breeze,Pond Master',
  'Lotus Leaf,Hidden Chest,Deep Swimmers,Lotus Scent,Quick Hands,Chest Hunter,Shark Shadow,Lotus Rain,Big Harvest,Lotus Master',
  'Golden Koi,Leaping Carp,Koi Dance,Lake Mist,Rapids,Koi King,Deep Lake,Silver Trout,Lakeside Dusk,Carp Master',
  'Clear Water,Swift Trout,Pebble Bed,Stream Song,Cold Current,Twin Sharks,Spring Water,Quick Reel,Stream Glow,Stream Master',
  'Moonlight,Night Tide,Deep Blue,Sea Breeze,Golden Night,Night Shark,Full Moon,Sea Treasure,Ocean Legend,Moonlit Master'].join(',').split(','),
  zh:['第一次抛竿,平静水面,小金鱼,轻柔水流,幸运鱼钩,旧靴子,耐心钓手,双鱼同钓,池塘微风,池塘大师',
  '荷叶,藏宝箱,深水游鱼,荷香,快手,宝箱猎人,鲨鱼影子,荷塘细雨,大丰收,荷塘大师',
  '金锦鲤,跃鲤,锦鲤舞,湖雾,急流,锦鲤王,深湖,银鳟鱼,湖畔晚霞,鲤鱼大师',
  '清澈溪水,疾行鳟鱼,卵石溪床,溪流之歌,寒流,双鲨,山泉,快速收线,溪光,清溪大师',
  '月光,夜潮,深蓝,海风,金夜,夜鲨,满月,深海宝藏,海洋传说,月光海大师'].join(',').split(',')};
const I={en:{t1:'Fishing ',t2:'Farm',all:'‹ All games',endless:'Endless',best:'Best',cont:'Continue',resume:'Resume',restart:'Restart',
  back:'Back to levels',next:'Next Level',retry:'Retry',replay:'Replay',bait:'Golden Bait',music:'Music',sound:'Sound',on:'On',off:'Off',
  score:'Score',target:'Target',time:'Time',coins:'Coins',hearts:'Hearts',paused:'Paused',win:'Level Clear!',fail:'Try Again',
  failT:"Time's up — below the target",failH:'Out of hearts',reached:'Target reached!',run:'Run over',locked:'Clear the previous level first',noCoins:'Not enough coins',
  tip:'Drag to aim · hold to drop · release to reel in',lv:'Levels',d:['Easy','Medium','Hard','Expert'],lvl:'Level',wave:'Wave',stars:'Stars'},
  zh:{t1:'钓鱼',t2:'农场',all:'‹ 全部游戏',endless:'无尽模式',best:'最高分',cont:'继续',resume:'继续游戏',restart:'重新开始',
  back:'返回关卡',next:'下一关',retry:'重试',replay:'再玩一次',bait:'黄金鱼饵',music:'音乐',sound:'音效',on:'开',off:'关',
  score:'得分',target:'目标',time:'时间',coins:'金币',hearts:'生命',paused:'已暂停',win:'过关！',fail:'再试一次',
  failT:'时间到——未达到目标',failH:'生命用完了',reached:'已达成目标！',run:'本次结束',locked:'请先通过上一关',noCoins:'金币不足',
  tip:'拖动瞄准 · 按住放线 · 松开收线',lv:'关卡',d:['简单','普通','困难','专家'],lvl:'第',wave:'阶段',stars:'星'}};
const T=I[LANG];
const diff=l=>l<=10?0:l<=25?1:l<=40?2:3;
const lname=l=>LN[LANG][l-1];

/* ================= progress ================= */
const KEY='fishing.progress.v1';
function load(){let p={};try{p=JSON.parse(localStorage.getItem(KEY))||{};}catch(e){}
  const d={unlocked:1,stars:[],best:0,endlessBest:0,coins:0,music:true,sfx:true};
  for(const k in d)if(p[k]===undefined)p[k]=d[k];if(!Array.isArray(p.stars))p.stars=[];while(p.stars.length<50)p.stars.push(0);return p;}
const P=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(P));}catch(e){}}
/* cross-device progress: server max_level = highest level cleared (1-based);
   local P.unlocked = highest playable level, so unlocked = max_level + 1 (cap 50).
   Async, never blocks start; not logged in / failed => local progress only.
   If the map is showing when the reply lands, re-render it with the merged unlock. */
if(window.PlayMiniProgress){PlayMiniProgress.getLevel('fishing').then(function(r){
  if(r&&r.ok&&typeof r.max_level==='number'&&r.max_level+1>P.unlocked){
    P.unlocked=Math.min(50,r.max_level+1);save();if(!sim)showMap();}
}).catch(function(){});}
function recordWin(l,st,sc){P.stars[l-1]=Math.max(P.stars[l-1]||0,st);if(l===P.unlocked&&l<50)P.unlocked++;P.best=Math.max(P.best,sc);save();}

/* ================= audio (shared library) ================= */
const AU={};let bgm=null,gest=false;
function snd(n,v){if(!P.sfx)return;try{let a=AU[n];if(!a)a=AU[n]=new Audio('/shared/audio/'+n+'.mp3');const b=a.cloneNode();b.volume=v||.6;b.play().catch(function(){});}catch(e){}}
function music(){try{if(!bgm){bgm=new Audio('/shared/audio/bgm.mp3');bgm.loop=true;bgm.volume=.35;}
  if(P.music&&gest)bgm.play().catch(function(){});else bgm.pause();}catch(e){}}
function firstGesture(){if(gest)return;gest=true;music();}
document.addEventListener('pointerdown',firstGesture);document.addEventListener('keydown',firstGesture);

/* ================= images ================= */
const IM={};
['bg.webp','fish-goldfish.webp','fish-trout.webp','fish-carp.webp','fish-catfish.webp','fish-koi.webp','fish-shark.webp','hook.webp','bobber.webp','boot.webp','chest.webp','bubble.webp']
  .forEach(function(f){const i=new Image();i.src='images/'+f+'?v=1';IM[f.replace(/\.\w+$/,'')]=i;});
['coin','star','star-empty','lock','pause','sound-on','sound-off','heart'].forEach(function(f){const i=new Image();i.src='images/ui/'+f+'.webp';IM['ui-'+f]=i;});
const ui=n=>'images/ui/'+n+'.webp';
const $=id=>document.getElementById(id);

/* ================= state ================= */
let sim=null,lvl=0,paused=false,popOpen=false,popT=0,startT=0,ended=false,SC=1,cvW=360;
let fx=[],flash=null,redT=0,bub=[];const keys={l:0,r:0};
const now=()=>performance.now();
const cv=$('fi-cv'),ctx=cv.getContext('2d');
const active=()=>!!sim&&!paused&&!popOpen&&!sim.over&&$('fi-game').style.display!=='none';

/* ================= map screen ================= */
function stars3(n,sz){let h='';for(let i=0;i<3;i++)h+='<img src="'+ui(i<n?'star':'star-empty')+'" width="'+sz+'" height="'+sz+'" alt="">';return h;}
function showMap(){sim=null;ended=false;$('fi-game').style.display='none';$('fi-pop').hidden=true;popOpen=false;document.body.style.overflow='';
  startT=now();
  let h='<div class="fi-wrap"><div class="fi-top"><a class="fi-back" href="/games/">'+T.all+'</a><span class="fi-coin"><img src="'+ui('coin')+'" width="20" height="20" alt="">'+P.coins+'</span><span id="authSlot"></span></div>'+
    '<h1 class="fi-name">'+T.t1+'<span>'+T.t2+'</span></h1><p class="fi-sub">'+T.tip+'</p>'+
    '<button class="fi-btn p" data-e="1">'+T.endless+' · '+T.best+' '+P.endlessBest+'</button>';
  for(let w=0;w<5;w++){h+='<h2 class="fi-sec">'+WN[LANG][w]+'<small>'+T.lv+' '+(w*10+1)+'–'+(w*10+10)+'</small></h2><div class="fi-grid">';
    for(let l=w*10+1;l<=w*10+10;l++){const lock=l>P.unlocked,d=diff(l);
      h+='<button class="fi-lv d'+d+(lock?' lock':'')+'" data-l="'+l+'"><b>'+(lock?'<img src="'+ui('lock')+'" width="22" height="22" alt="">':l)+'</b><span>'+lname(l)+'</span><em>'+T.d[d]+'</em><i>'+stars3(P.stars[l-1]||0,16)+'</i></button>';}
    h+='</div>';}
  $('fi-map').innerHTML=h+'</div>';$('fi-map').style.display='block';window.scrollTo(0,0);}
$('fi-map').addEventListener('click',function(e){if(now()-startT<250)return;const b=e.target.closest('button');if(!b)return;
  if(b.dataset.e){snd('ui_tap');start(0);return;}
  const l=+b.dataset.l;if(!l)return;if(l>P.unlocked){toast(T.locked);return;}snd('ui_tap');start(l);});

/* ================= game start / resize ================= */
function resize(){const st=document.querySelector('.fi-stage');if(!st||$('fi-game').style.display==='none')return;
  const r=st.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);cv.width=Math.max(1,Math.round(r.width*dpr));cv.height=Math.max(1,Math.round(r.height*dpr));
  SC=cv.width/360;if(sim)sim.setH(Math.max(520,Math.min(900,cv.height/SC)));}
function hudHTML(){return '<div class="r1"><button class="fi-ib" data-a="pause" aria-label="pause"><img src="'+ui('pause')+'" alt=""></button><div class="nm" id="hn"></div><div class="fi-coin" id="hc"></div></div>'+
  '<div class="r2"><div class="sc" id="hs"></div><div class="hr" id="hh"></div></div>'+
  '<div class="r3"><div class="tb"><i id="ht"></i></div><span id="hx"></span></div><button class="fi-bait" data-a="bait" id="hb"></button>';}
function start(l){lvl=l;ended=false;paused=false;fx=[];flash=null;redT=0;
  $('fi-map').style.display='none';$('fi-game').style.display='block';document.body.style.overflow='hidden';
  $('fi-hud').innerHTML=hudHTML();$('fi-pop').hidden=true;popOpen=false;resize();startT=now();
  sim=new Sim({level:l,H:Math.max(520,Math.min(900,cv.height/SC)),coins:P.coins,seed:(Date.now()&0xffff)||1});
  bub=[];for(let i=0;i<14;i++)bub.push({x:Math.random()*360,y:sim.top+Math.random()*(sim.H-sim.top),r:5+Math.random()*9,v:12+Math.random()*22});
  music();}
window.addEventListener('resize',resize);

/* ================= popups ================= */
function openPop(h,stamp){$('fi-card').innerHTML=h;$('fi-pop').hidden=false;popOpen=true;if(stamp!==false)popT=now();}
function closePop(){$('fi-pop').hidden=true;popOpen=false;}
function row(a,icon,txt,val){return '<button class="fi-row" data-a="'+a+'"><img src="'+ui(icon)+'" width="26" height="26" alt=""><span>'+txt+'</span><em>'+val+'</em></button>';}
function pausePop(stamp){openPop('<h2>'+T.paused+'</h2><button class="fi-btn p" data-a="cont">'+T.cont+'</button><button class="fi-btn s" data-a="restart">'+T.restart+'</button><button class="fi-btn s" data-a="back">'+T.back+'</button>'+
  row('music',P.music?'sound-on':'sound-off',T.music,P.music?T.on:T.off)+row('sfx',P.sfx?'sound-on':'sound-off',T.sound,P.sfx?T.on:T.off)+'<p class="fi-note">'+T.tip+'</p>',stamp);}
function endPop(){let h;
  if(sim.over===1){const rw=sim.stars*10+5;P.coins=sim.coins+rw;recordWin(lvl,sim.stars,sim.score);
    if(lvl&&window.PlayMiniProgress)PlayMiniProgress.reportLevel('fishing',lvl);
    h='<h2>'+T.win+'</h2><div class="fi-stars">'+stars3(sim.stars,44)+'</div><p class="fi-big">'+T.score+': '+sim.score+'</p><p class="fi-big"><img src="'+ui('coin')+'" width="24" height="24" alt=""> +'+rw+'</p>'+
      (lvl<50?'<button class="fi-btn p" data-a="next">'+T.next+'</button>':'')+'<button class="fi-btn '+(lvl<50?'s':'p')+'" data-a="restart">'+T.replay+'</button><button class="fi-btn s" data-a="back">'+T.back+'</button>';}
  else{P.coins=sim.coins;if(!lvl)P.endlessBest=Math.max(P.endlessBest,sim.score);save();
    h='<h2>'+(lvl?T.fail:T.run)+'</h2><p class="fi-note">'+(lvl?(sim.hearts<=0?T.failH:T.failT):T.failH)+'</p><p class="fi-big">'+T.score+': '+sim.score+(lvl?' / '+sim.P.target:'')+'</p>'+
      '<button class="fi-btn p" data-a="restart">'+T.retry+'</button><button class="fi-btn s" data-a="back">'+T.back+'</button>';}
  save();openPop(h);}
function act(a){
  if(a==='pause'){if(active()){paused=true;snd('ui_tap');pausePop();}}
  else if(a==='bait'){if(!active())return;if(sim.buy()){P.coins=sim.coins;save();}else toast(T.noCoins);}
  else if(a==='cont'){snd('ui_tap');closePop();paused=false;}
  else if(a==='restart'){snd('ui_tap');closePop();start(lvl);}
  else if(a==='next'){snd('ui_tap');closePop();start(lvl+1);}
  else if(a==='back'){snd('ui_back');closePop();save();showMap();}
  else if(a==='music'){P.music=!P.music;save();music();snd('ui_tap');pausePop(false);}
  else if(a==='sfx'){P.sfx=!P.sfx;save();snd('ui_tap');pausePop(false);}}
$('fi-pop').addEventListener('click',function(e){if(now()-popT<250)return;const b=e.target.closest('[data-a]');if(b)act(b.dataset.a);});
$('fi-hud').addEventListener('click',function(e){if(now()-startT<250)return;const b=e.target.closest('[data-a]');if(b)act(b.dataset.a);});
let tt=0;function toast(m){const t=$('fi-toast');t.textContent=m;t.style.opacity=1;clearTimeout(tt);tt=setTimeout(function(){t.style.opacity=0;},1500);}

/* ================= input (document-level) ================= */
function toX(cx){const r=document.querySelector('.fi-stage').getBoundingClientRect();return Math.max(20,Math.min(340,(cx-r.left)/r.width*360));}
document.addEventListener('pointerdown',function(e){if(!active())return;if(e.target.closest('button,#fi-pop'))return;sim.tx=toX(e.clientX);sim.press();});
document.addEventListener('pointermove',function(e){if(active()&&(e.buttons||e.pointerType==='mouse'))sim.tx=toX(e.clientX);});
['pointerup','pointercancel'].forEach(function(n){document.addEventListener(n,function(){if(active())sim.release();});});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&active()){act('pause');return;}
  if(!active())return;
  if(e.key==='ArrowLeft'){keys.l=1;e.preventDefault();}else if(e.key==='ArrowRight'){keys.r=1;e.preventDefault();}
  else if(e.code==='Space'){e.preventDefault();if(!e.repeat)sim.press();}});
document.addEventListener('keyup',function(e){if(e.key==='ArrowLeft')keys.l=0;else if(e.key==='ArrowRight')keys.r=0;else if(e.code==='Space'&&active())sim.release();});
document.addEventListener('visibilitychange',function(){if(document.hidden&&active())act('pause');});

/* ================= effects ================= */
function burst(x,y,n,type,col){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=40+Math.random()*130;
  fx.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(type==='coin'?90:0),l:0,m:.7+Math.random()*.5,ty:type,c:col||'#ffd24a',r:3+Math.random()*5,rot:Math.random()*6});}}
function confetti(){const cs=['#ffd24a','#9fcf8f','#ff7a45','#ffffff','#c3dccd'];
  for(let i=0;i<120;i++)fx.push({x:Math.random()*360,y:-10-Math.random()*200,vx:(Math.random()-.5)*60,vy:90+Math.random()*140,l:0,m:3.5,ty:'conf',c:cs[i%5],r:4+Math.random()*4,rot:Math.random()*6});}
function text(x,y,s,c){fx.push({x:x,y:y,vx:0,vy:-50,l:0,m:1,ty:'txt',c:c,s:s,r:0,rot:0});}
function events(){for(const e of sim.ev){
  if(e.t==='drop')snd('tile_select',.5);
  else if(e.t==='reel')snd('tile_select',.35);
  else if(e.t==='hook')flash={x:e.x,y:e.y,t:.45};
  else if(e.t==='bank'){snd('match_success');burst(e.x,e.y,12,'coin');text(e.x,e.y-30,'+'+e.v,'#ffd24a');}
  else if(e.t==='boot'){snd('match_fail');burst(e.x,e.y,10,'puff','#9a9a9a');text(e.x,e.y-30,'−20','#e0594b');}
  else if(e.t==='chest'){snd('combo');burst(e.x,e.y,26,'coin');text(e.x,e.y-30,'+'+e.v,'#ffd24a');}
  else if(e.t==='bait')snd('shuffle');
  else if(e.t==='target'){snd('combo',.5);toast(T.reached);}
  else if(e.t==='bite'){snd('collision');redT=.5;}
  else if(e.t==='win'){snd('settle');confetti();}
  else if(e.t==='fail')snd('match_fail');}
  sim.ev.length=0;}

/* ================= rendering ================= */
const SZ={goldfish:64,trout:72,carp:80,catfish:92,koi:86,shark:124,boot:56,chest:64};
const FACE={goldfish:-1,trout:1,carp:1,catfish:1,koi:1,shark:1,boot:1,chest:1}; /* image faces right (+1) except goldfish (-1); flip so the head points along vx */
function faceFlip(f){return (FACE[f.kind]||1)*f.vx<0;}
function pic(n,x,y,w,h,flip){const i=IM[n];if(!i||!i.complete||!i.naturalWidth)return;ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);ctx.drawImage(i,-w/2,-h/2,w,h);ctx.restore();}
function fishImg(k){return k==='boot'||k==='chest'?k:'fish-'+k;}
function draw(dt){const W=360,H=sim.H,c=ctx,T0=sim.top,k=sim.hook;
  c.setTransform(SC,0,0,SC,0,0);c.clearRect(0,0,W,H);
  const b=IM.bg;if(b&&b.complete&&b.naturalWidth){const r=Math.max(W/768,H/1152);c.drawImage(b,(W-768*r)/2,(H-1152*r)/2,768*r,1152*r);}
  c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=3;c.beginPath();
  for(let x=0;x<=W;x+=12){const y=T0+Math.sin(x/28+sim.t*2)*2;if(x)c.lineTo(x,y);else c.moveTo(x,y);}c.stroke();
  c.globalAlpha=.6;for(const q of bub){q.y-=q.v*dt;if(q.y<T0+10){q.y=H;q.x=Math.random()*W;}pic('bubble',q.x+Math.sin(q.y/30)*4,q.y,q.r*2,q.r*2);}c.globalAlpha=1;
  for(const f of sim.fish){if(f.h)continue;const s=SZ[f.kind];pic(fishImg(f.kind),f.x,f.y+Math.sin(sim.t*3+f.x/40)*2,s,s,faceFlip(f));}
  const rx=k.x+12,ry=T0-42;
  c.lineCap='round';c.strokeStyle='#8a5a1c';c.lineWidth=6;c.beginPath();c.moveTo(k.x+82,T0-92);c.lineTo(rx,ry);c.stroke();
  c.strokeStyle='#c58a3a';c.lineWidth=2;c.beginPath();c.moveTo(k.x+82,T0-92);c.lineTo(rx,ry);c.stroke();
  c.strokeStyle='rgba(90,61,10,.85)';c.lineWidth=1.5;c.beginPath();c.moveTo(rx,ry);c.lineTo(k.x,k.st?k.y-28:T0-6);c.stroke();
  if(k.st||k.f)pic('hook',k.x,k.y-12,34,34);
  if(k.f){const s=SZ[k.f.kind];pic(fishImg(k.f.kind),k.x,k.y,s,s,faceFlip(k.f));
    c.save();c.strokeStyle='#ffd24a';c.lineWidth=3;c.shadowColor='#ffd24a';c.shadowBlur=12;c.beginPath();c.arc(k.x,k.y,s*.5+4,0,6.283);c.stroke();c.restore();}
  pic('bobber',k.x,T0-6,30,30);
  if(flash){flash.t-=dt;if(flash.t<=0)flash=null;else{const p=1-flash.t/.45,g=c.createRadialGradient(flash.x,flash.y,2,flash.x,flash.y,20+p*60);
    g.addColorStop(0,'rgba(255,225,110,'+(.9*(1-p))+')');g.addColorStop(1,'rgba(255,210,74,0)');c.fillStyle=g;c.beginPath();c.arc(flash.x,flash.y,80,0,6.283);c.fill();}}
  for(let i=fx.length-1;i>=0;i--){const p=fx[i];p.l+=dt;if(p.l>p.m){fx.splice(i,1);continue;}
    p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.ty==='coin'||p.ty==='conf')p.vy+=(p.ty==='coin'?260:20)*dt;const a=1-p.l/p.m;c.globalAlpha=Math.max(0,a);
    if(p.ty==='coin'){const i2=IM['ui-coin'];if(i2.complete&&i2.naturalWidth)c.drawImage(i2,p.x-7,p.y-7,14,14);}
    else if(p.ty==='puff'){c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,p.r+p.l*14,0,6.283);c.fill();}
    else if(p.ty==='conf'){c.fillStyle=p.c;c.save();c.translate(p.x,p.y);c.rotate(p.rot+p.l*6);c.fillRect(-p.r/2,-p.r,p.r,p.r*2);c.restore();}
    else{c.font='800 22px system-ui,sans-serif';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#5a3d0a';c.strokeText(p.s,p.x,p.y);c.fillStyle=p.c;c.fillText(p.s,p.x,p.y);}
    c.globalAlpha=1;}
  if(redT>0){redT-=dt;c.fillStyle='rgba(224,89,75,'+Math.max(0,redT*.7)+')';c.fillRect(0,0,W,H);}}

/* ================= HUD ================= */
let hc='';
function hud(){const s=sim;if(!$('hn'))return;
  $('hn').textContent=lvl?lname(lvl):T.endless;
  $('hs').textContent=s.score+(lvl?' / '+s.P.target:'');
  $('hc').innerHTML='<img src="'+ui('coin')+'" width="20" height="20" alt="">'+s.coins;
  if(lvl){$('ht').style.width=(100*s.left/s.P.time)+'%';$('hx').textContent=Math.ceil(s.left)+'s';}
  else{const m=Math.floor(s.t/60),q=Math.floor(s.t%60);$('ht').style.width=(100*((s.t%45)/45))+'%';$('hx').textContent=T.mp3e+' '+(s.stp+1)+' · '+m+':'+(q<10?'0':'')+q;}
  let h='';for(let i=0;i<3;i++)h+='<img src="'+ui('heart')+'" width="24" height="24" class="'+(i<s.hearts?'':'off')+'" alt="">';
  if(h!==hc){hc=h;$('hh').innerHTML=h;}
  const ok=s.coins>=BAIT,bb=$('hb');bb.className='fi-bait'+(ok||s.baitT>0?'':' off');
  const v='<img src="'+ui('coin')+'" width="18" height="18" alt=""> '+T.bait+' <b'+(ok?'':' class="red"')+'>'+BAIT+'</b>'+(s.baitT>0?' <u>×2 · '+Math.ceil(s.baitT)+'s</u>':'');
  if(bb.dataset.v!==v){bb.dataset.v=v;bb.innerHTML=v;}}

/* ================= loop ================= */
let last=0;
function loop(ts){requestAnimationFrame(loop);const dt=Math.min(.05,(ts-last)/1000||0);last=ts;if(!sim)return;
  if(active()){if(keys.l||keys.r)sim.tx=Math.max(20,Math.min(340,sim.tx+(keys.r-keys.l)*280*dt));sim.step(dt);events();}
  else if(sim.ev.length)events();
  draw(dt);hud();
  if(sim.over&&!ended){ended=true;setTimeout(function(){if(sim&&sim.over)endPop();},sim.over===1?900:700);}}
showMap();requestAnimationFrame(loop);
})();
