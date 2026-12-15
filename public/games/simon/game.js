(function(){
'use strict';
const $=id=>document.getElementById(id);
const IMG='images/',UI='images/ui/',SND='/shared/audio/';
const FREQ=[261.63,329.63,392,523.25],PADS=['red','green','yellow','blue'],PCOL=['#ef4444','#22c55e','#eab308','#3b82f6'];
const NAMES={
 en:'First Light|Little Bud|Morning Dew|Soft Petal|Green Shoot|Sunny Day|Gentle Rain|Blue Sky|Warm Sun|Quiet Pond|Spring Song|Blooming Time|Butterfly Dance|Honey Bee|Fresh Grass|Winding Stream|Old Oak|Singing Bird|Rainbow After Rain|Golden Sunset|Firefly Night|Moonlight|Starry Sky|Silver River|Dream Garden|Summer Rain|Cool Shade|Buzzing Bee|Berry Bush|Harvest Moon|Autumn Leaf|Crisp Air|Falling Petal|Misty Hill|Woodland Path|Deep Forest|Hidden Spring|Echo Valley|Silver Bell|Crystal Drop|Thunder Drum|Lightning Flash|Storm Wind|Brave Note|Rising Melody|Golden Crown|Diamond Light|Perfect Pitch|Memory Master|Simon Master'.split('|'),
 zh:'第一缕光|小花苞|晨露|柔软花瓣|绿芽|晴朗日子|细雨|蓝天|暖阳|静池|春之歌|花开时节|蝶舞|小蜜蜂|青草|蜿蜒小溪|老橡树|鸣鸟|雨后彩虹|金色夕阳|萤火之夜|月光|星空|银河|梦幻花园|夏雨|凉荫|嗡嗡蜂|浆果丛|丰收月|秋叶|清爽空气|落花|雾山|林间小路|幽林|隐泉|回音谷|银铃|晶露|雷鼓|闪电|暴风|勇敢音符|上升旋律|金色王冠|钻石之光|完美音准|记忆大师|西蒙大师'.split('|')};
const TIERS={
 en:'First Notes|Gentle Melody|Garden Echo|Morning Song|Dancing Petals|Summer Breeze|Quick Steps|Bright Rhythm|Master Tempo|Simon Master'.split('|'),
 zh:'第一个音符|轻柔旋律|花园回声|清晨之歌|舞动花瓣|夏日微风|轻快脚步|明亮节奏|大师节拍|西蒙大师'.split('|')};
const I18N={
 en:{back:'‹ All games',title:'Simon',endless:'Endless Mode',endTitle:'Endless',steps:'{n} steps',lvTitle:'Level {n} · {name}',target:'Target {n} steps',targetInf:'Target ∞',step:'Step {i} / {n}',replay:'Replay',paused:'Paused',resume:'Resume',restart:'Restart',toLevels:'Back to Levels',music:'Music',sound:'Sound',on:'On',off:'Off',start:'Start',press:'Press Start',watch:'Watch…',your:'Your turn',lostS:'Out of lives',cleared:'Level cleared!',reached:'Sequence length',rwClear:'Level clear',rwStar:'Star bonus',newBest:'New best!',next:'Next Level',lostT:'Try again',lives0:'Lives left',retry:'Retry',endT:'Run over',best:'Best length',again:'Play Again',gotIt:'Got it',helpTitle:'How to play',
  help1:'Watch the flowers light up in order, then repeat the order by tapping the flowers or pressing keys 1–4.',
  help2:'You have 3 lives per level: a wrong tap costs 1 life and the current sequence replays from the start. With 0 lives left you lose.',
  help3:'Repeat the target-length sequence to clear the level. The sequence grows by one step each round and plays faster in later levels.',
  help4:'Stars: 0 mistakes = 3 stars, 1 = 2 stars, 2 = 1 star. Clearing a level pays 10 coins plus 5 per star.',
  help5:'Replay (10 coins) plays the current sequence again — up to 2 times per level, only on your turn.',
  help6:'Endless Mode: the sequence never stops growing, it speeds up every round, and one mistake ends the run.',
  youDid:'You did it!',lock:'Lock',pauseA:'Pause',muteA:'Mute',helpA:'Help'},
 zh:{back:'‹ 全部游戏',title:'西蒙记忆',endless:'无尽模式',endTitle:'无尽模式',steps:'{n} 步',lvTitle:'第 {n} 关 · {name}',target:'目标 {n} 步',targetInf:'目标 ∞',step:'第 {i} / {n} 步',replay:'重播',paused:'已暂停',resume:'继续',restart:'重新开始',toLevels:'返回关卡',music:'音乐',sound:'音效',on:'开',off:'关',start:'开始',press:'点击开始',watch:'请看…',your:'轮到你了',lostS:'生命用完',cleared:'过关！',reached:'序列长度',rwClear:'过关奖励',rwStar:'星星奖励',newBest:'新纪录！',next:'下一关',lostT:'再试一次',lives0:'剩余生命',retry:'再试一次',endT:'本轮结束',best:'最佳长度',again:'再玩一次',gotIt:'知道了',helpTitle:'玩法说明',
  help1:'先看花朵按顺序亮起，再依次重复：点按花朵，或按键盘 1–4。',
  help2:'每关有 3 条生命：点错一次扣 1 条生命，当前序列从头重播；3 条生命用完即判负。',
  help3:'复现目标长度的序列即过关，序列每轮加一步、越往后播得越快。',
  help4:'星星：点错 0 次 3 颗、1 次 2 颗、2 次 1 颗。过关得 10 金币，每颗星另得 5 金币。',
  help5:'重播（10 金币）把当前序列再播一遍，每关最多 2 次，只在轮到你时可用。',
  help6:'无尽模式：序列无限变长、每轮加速，点错一次本轮即结束。',
  youDid:'你做到了！',lock:'锁',pauseA:'暂停',muteA:'静音',helpA:'帮助'}
};
const AUTH={en:{login:'Log in'},zh:{login:'登录'}};
function lang(){let l='en';try{l=localStorage.getItem('playmini_lang')||'en';}catch(e){}return l.indexOf('zh')===0?'zh':'en';}
function T(k,v){const d=I18N[lang()];let s=d[k]!=null?d[k]:k;if(v)for(const n in v)s=s.split('{'+n+'}').join(String(v[n]));return s;}
function ic(src,fb){return '<img src="'+src+'" alt="" onerror="this.replaceWith(document.createTextNode(\''+fb+'\'))">';}

/* ---------- state ---------- */
let P={unlocked:1,stars:{},coins:0,endlessBest:0,best:0};
let mode='level',lvl=1,seq=[],idx=0,lives=3,mistakes=0,replays=0,stepI=0;
let phase='idle',run=0,paused=false,helpOpen=false,resultOpen=false,startAt=0,openedAt=0,statusKey='press',lastR=null;
let musicOn=true,soundOn=true,ctx=null,unlocked=false;
function saveP(){try{localStorage.setItem('simon-progress-v1',JSON.stringify(P));}catch(e){}}
function loadP(){let raw=null;try{raw=localStorage.getItem('simon-progress-v1');}catch(e){}
 if(raw){try{const o=JSON.parse(raw);P=Object.assign(P,o);P.stars=o.stars||{};}catch(e){}}
 else{let b=0;try{b=parseInt(localStorage.getItem('simon-best'),10)||0;}catch(e){}P.endlessBest=b;P.best=b;saveP();}
 P.unlocked=Math.min(50,Math.max(1,P.unlocked|0));P.coins=Math.max(0,P.coins|0);}
function ld(k){try{return localStorage.getItem(k)!=='0';}catch(e){return true;}}
function sv(k,v){try{localStorage.setItem(k,v?'1':'0');}catch(e){}}
loadP();musicOn=ld('simon-music');soundOn=ld('simon-sound');

/* ---------- cross-device progress sync (shared/progress.js) ---------- */
/* max_level = highest cleared level server-side; local P.unlocked is the
   highest playable level (= cleared + 1). Take the max, async, non-blocking;
   on not-logged-in / failure just keep local progress. */
if(window.PlayMiniProgress){PlayMiniProgress.getLevel('simon').then(function(r){
 if(r&&r.ok&&typeof r.max_level==='number'&&r.max_level>=1){
  const u=Math.min(50,r.max_level+1);
  if(u>P.unlocked){P.unlocked=u;saveP();if(!document.body.classList.contains('playing'))renderLevels();}
 }
}).catch(function(){});}

/* ---------- audio ---------- */
const bgm=new Audio(SND+'bgm.mp3');bgm.loop=true;bgm.volume=.35;
function sfx(n){if(!soundOn)return;try{const a=new Audio(SND+n+'.mp3');a.volume=.7;const p=a.play();if(p&&p.catch)p.catch(()=>{});}catch(e){}}
function audio(){try{if(!ctx){const A=window.AudioContext||window.webkitAudioContext;if(A)ctx=new A();}if(ctx&&ctx.state==='suspended')ctx.resume();}catch(e){}return ctx;}
function tone(f,d){if(!soundOn||!ctx)return;try{const c=ctx,o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.type='sine';o.frequency.value=f;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.25,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d);
 o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.05);}catch(e){}}
function startMusic(){if(musicOn&&bgm.paused){const p=bgm.play();if(p&&p.catch)p.catch(()=>{});}}
function unlock(){if(unlocked)return;unlocked=true;audio();startMusic();}
['pointerdown','keydown'].forEach(ev=>window.addEventListener(ev,unlock,{passive:true}));

/* ---------- config ---------- */
function cfg(n){const t=Math.ceil(n/5),iv=650-35*(t-1)-5*((n-1)%5);return{tier:t,target:t+2,iv:iv,lit:Math.max(180,iv-300)};}
function curCfg(){if(mode==='endless'){const iv=Math.max(300,650-15*(seq.length-1));return{iv:iv,lit:Math.max(180,iv-300)};}return cfg(lvl);}
function blocked(){return paused||helpOpen||resultOpen;}
function guard(){return Date.now()-openedAt<250;}
function openOv(el){openedAt=Date.now();el.hidden=false;}

/* ---------- DOM refs ---------- */
const board=$('board'),bwrap=$('bwrap'),startOv=$('startOv'),pauseOv=$('pauseOv'),helpOv=$('helpOv'),resOv=$('resOv'),statusEl=$('status');
const padEls=[];
PADS.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.className='pad';b.style.setProperty('--c',PCOL[i]);b.setAttribute('aria-label','Pad '+(i+1));
 const im=new Image();im.alt='';im.draggable=false;im.onerror=()=>b.classList.add('fb');im.src=IMG+'pad-'+c+'.webp';b.appendChild(im);
 const n=document.createElement('span');n.className='num';n.textContent=i+1;b.appendChild(n);
 b.addEventListener('click',()=>press(i));board.appendChild(b);padEls.push(b);});

/* ---------- UI helpers ---------- */
function setCoins(){document.querySelectorAll('.coinN').forEach(e=>{e.textContent=P.coins;});updRP();}
function setStatus(k){statusKey=k;statusEl.textContent=T(k);}
function setPhase(p){phase=p;updRP();}
function updRP(){const b=$('rpBtn');if(!b)return;b.disabled=!(phase==='input'&&!blocked()&&replays<2&&P.coins>=10);b.classList.toggle('poor',P.coins<10);$('rpN').textContent=mode==='level'||mode==='endless'?'('+Math.max(0,2-replays)+')':'';}
function hud(){$('tgt').textContent=mode==='endless'?T('targetInf'):T('target',{n:cfg(lvl).target});
 $('stp').textContent=T('step',{i:stepI,n:seq.length});
 $('liv').innerHTML=mode==='endless'?'':[0,1,2].map(k=>'<i'+(k<lives?'':' class="x"')+'>♥</i>').join('');}
function setTitle(){$('pTtl').textContent=mode==='endless'?T('endTitle'):T('lvTitle',{n:lvl,name:NAMES[lang()][lvl-1]});}
function refreshAudioUI(){const on=musicOn||soundOn;$('muteBtn').innerHTML=ic(UI+(on?'sound-on.webp':'sound-off.webp'),on?T('on'):T('off'));
 $('mBtn').textContent=T('music')+': '+(musicOn?T('on'):T('off'));$('sBtn').textContent=T('sound')+': '+(soundOn?T('on'):T('off'));
 $('mBtn').classList.toggle('on',musicOn);$('sBtn').classList.toggle('on',soundOn);
 if(musicOn){if(unlocked)startMusic();}else bgm.pause();}

/* ---------- level page ---------- */
function renderLevels(){const L=lang();let h='';
 for(let t=1;t<=10;t++){h+='<h2 class="tier">'+t+'. '+TIERS[L][t-1]+' <small>'+T('steps',{n:t+2})+'</small></h2><div class="grid">';
  for(let k=1;k<=5;k++){const n=(t-1)*5+k,open=n<=P.unlocked,s=P.stars[n]||0;
   const stc=open?[0,1,2].map(i=>'<img class="'+(i<s?'':'off')+'" src="'+UI+'star.webp" alt="" onerror="this.replaceWith(document.createTextNode(\'★\'))">').join(''):ic(UI+'lock.webp',T('lock'));
   h+='<button type="button" class="card'+(open?'':' locked')+'" data-lv="'+n+'"><span class="n">'+n+'</span><span class="nm">'+NAMES[L][n-1]+'</span><span class="stc">'+stc+'</span><small>'+T('steps',{n:t+2})+'</small></button>';}
  h+='</div>';}
 $('lvGrid').innerHTML=h;}
$('lvGrid').addEventListener('click',e=>{const c=e.target.closest('.card');if(!c||c.classList.contains('locked'))return;sfx('ui_tap');enter('level',parseInt(c.dataset.lv,10),false);});
$('endBtn').addEventListener('click',()=>{sfx('ui_tap');enter('endless',0,false);});

function closeAll(){pauseOv.hidden=true;helpOv.hidden=true;resOv.hidden=true;$('conf').innerHTML='';}
function showLevels(){run++;paused=false;helpOpen=false;resultOpen=false;closeAll();document.body.classList.remove('playing');setPhase('idle');renderLevels();setCoins();window.scrollTo(0,0);}
function enter(m,n,auto){run++;mode=m;lvl=n||1;seq=[];idx=0;lives=3;mistakes=0;replays=0;stepI=0;paused=false;helpOpen=false;resultOpen=false;closeAll();
 padEls.forEach(p=>p.classList.remove('lit','bad'));document.body.classList.add('playing');window.scrollTo(0,0);
 setPhase('ready');startOv.hidden=false;setStatus('press');setTitle();hud();setCoins();
 if(auto)begin();}

/* ---------- gameplay ---------- */
function later(fn,ms){const my=run;setTimeout(function c(){if(my!==run)return;if(blocked()){setTimeout(c,100);return;}fn();},ms);}
function light(i,ms){const p=padEls[i];p.classList.add('lit');tone(FREQ[i],ms/1000+.08);setTimeout(()=>p.classList.remove('lit'),ms);}
function begin(){audio();startMusic();startAt=Date.now();startOv.hidden=true;run++;seq=[];idx=0;lives=3;mistakes=0;replays=0;stepI=0;hud();nextRound();}
function nextRound(){seq.push(Math.floor(Math.random()*4));playSeq();}
function playSeq(){setPhase('show');idx=0;stepI=0;setStatus('watch');hud();let k=0;
 const step=()=>{if(k>=seq.length){setPhase('input');stepI=1;setStatus('your');hud();return;}
  const s=seq[k++];stepI=k;hud();light(s,curCfg().lit);later(step,curCfg().iv);};
 later(step,450);}
function press(i){if(phase!=='input'||blocked()||Date.now()-startAt<250)return;audio();
 if(i===seq[idx]){light(i,220);idx++;stepI=Math.min(idx+1,seq.length);hud();
  if(idx===seq.length){setPhase('wait');sfx('match_success');
   if(mode==='level'&&seq.length>=cfg(lvl).target)later(win,600);else later(nextRound,700);}
 }else{
  tone(FREQ[i],.2);sfx('match_fail');setPhase('wait');
  const p=padEls[i];p.classList.add('bad');setTimeout(()=>p.classList.remove('bad'),200);
  bwrap.classList.remove('shake');void bwrap.offsetWidth;bwrap.classList.add('shake');
  mistakes++;
  if(mode==='endless'){later(lose,500);}
  else{lives--;hud();if(lives<=0)later(lose,500);else later(playSeq,900);}}}
$('rpBtn').addEventListener('click',()=>{if(phase!=='input'||blocked()||replays>=2||P.coins<10)return;
 P.coins-=10;replays++;saveP();setCoins();sfx('shuffle');playSeq();});

function win(){setPhase('done');const st=mistakes===0?3:mistakes===1?2:1,t=cfg(lvl).target,nb=t>P.best,gain=10+5*st;
 P.coins+=gain;P.stars[lvl]=Math.max(P.stars[lvl]||0,st);P.unlocked=Math.max(P.unlocked,Math.min(50,lvl+1));if(nb)P.best=t;saveP();setCoins();
 if(window.PlayMiniProgress)PlayMiniProgress.reportLevel('simon',lvl); /* win() only runs in level mode */
 sfx('settle');if(nb)setTimeout(()=>sfx('combo'),700);
 showResult({kind:'win',stars:st,len:t,nb:nb});}
function lose(){setPhase('done');setStatus('lostS');
 if(mode==='endless'){const len=seq.length,nb=len>P.endlessBest;if(nb)P.endlessBest=len;if(len>P.best)P.best=len;saveP();if(nb)sfx('combo');
  showResult({kind:'endless',len:len,nb:nb});}
 else showResult({kind:'lose',len:seq.length});}

/* ---------- result ---------- */
function row(a,b){return '<div class="res"><span>'+a+'</span><b>'+b+'</b></div>';}
function showResult(r){lastR=r;resultOpen=true;updRP();openOv(resOv);renderResult(false);}
function renderResult(instant){const r=lastR,box=$('resBox'),p=[];
 if(r.kind==='win'){
  p.push('<h3>'+T('cleared')+'</h3>');
  p.push('<div class="rs">'+[0,1,2].map(i=>'<span data-s="'+i+'" class="'+(instant&&i<r.stars?'on':'')+'">'+ic(UI+'star.webp','★')+'</span>').join('')+'</div>');
  p.push(row(T('reached'),r.len),row(T('rwClear'),'+10'),row(T('rwStar'),'+'+5*r.stars));
  if(r.nb)p.push('<div class="nb">'+T('newBest')+'</div>');
  if(lvl<50)p.push('<button class="b1" type="button" data-act="next">'+T('next')+'</button><button class="b2" type="button" data-act="lv">'+T('toLevels')+'</button>');
  else p.push('<button class="b1" type="button" data-act="lv">'+T('toLevels')+'</button>');
 }else if(r.kind==='lose'){
  p.push('<h3>'+T('lostT')+'</h3>',row(T('reached'),r.len),row(T('lives0'),'0'),
   '<button class="b1" type="button" data-act="retry">'+T('retry')+'</button><button class="b2" type="button" data-act="lv">'+T('toLevels')+'</button>');
 }else{
  p.push('<h3>'+T('endT')+'</h3>',row(T('reached'),r.len),row(T('best'),P.endlessBest));
  if(r.nb)p.push('<div class="nb">'+T('newBest')+'</div>');
  p.push('<button class="b1" type="button" data-act="again">'+T('again')+'</button><button class="b2" type="button" data-act="lv">'+T('toLevels')+'</button>');}
 box.innerHTML=p.join('');
 if(r.kind==='win'&&!instant){
  [500,900,1300].forEach((ms,i)=>{if(i<r.stars)setTimeout(()=>{const e=box.querySelector('[data-s="'+i+'"]');if(e&&resultOpen)e.classList.add('on');},ms);});
  const cols=['#ffd24a','#9fcf8f','#ff7a45','#c3dccd','#e0594b'];let c='';
  for(let i=0;i<28;i++)c+='<i style="left:'+(Math.random()*100)+'%;background:'+cols[i%5]+';animation-delay:'+(Math.random()*.8)+'s"></i>';
  $('conf').innerHTML=c+'<div class="pop">'+T('youDid')+'</div>';}}
$('resBox').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||guard())return;const a=b.dataset.act;
 sfx(a==='lv'?'ui_back':'ui_tap');resultOpen=false;closeAll();
 if(a==='lv')showLevels();else if(a==='next')enter('level',lvl+1,true);else if(a==='retry')enter('level',lvl,true);else enter('endless',0,true);});

/* ---------- pause / help ---------- */
function openPause(){if(paused||helpOpen||resultOpen||!document.body.classList.contains('playing'))return;paused=true;refreshAudioUI();openOv(pauseOv);updRP();}
function resume(){paused=false;pauseOv.hidden=true;updRP();}
function closeHelp(){helpOpen=false;helpOv.hidden=true;updRP();}
$('pauseBtn').addEventListener('click',()=>{sfx('ui_tap');openPause();});
$('helpBtn').addEventListener('click',()=>{if(paused||helpOpen||resultOpen)return;sfx('ui_tap');helpOpen=true;openOv(helpOv);updRP();});
helpOv.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||guard())return;sfx('ui_back');closeHelp();});
pauseOv.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||guard())return;const a=b.dataset.act;
 if(a==='resume'){sfx('ui_tap');resume();}
 else if(a==='restart'){sfx('ui_tap');resume();enter(mode,lvl,false);}
 else if(a==='lv'){sfx('ui_back');paused=false;showLevels();}
 else if(a==='music'){sfx('ui_tap');musicOn=!musicOn;sv('simon-music',musicOn);refreshAudioUI();}
 else if(a==='sound'){soundOn=!soundOn;sv('simon-sound',soundOn);refreshAudioUI();sfx('ui_tap');}});
$('muteBtn').addEventListener('click',()=>{const on=musicOn||soundOn;musicOn=soundOn=!on;sv('simon-music',musicOn);sv('simon-sound',soundOn);refreshAudioUI();sfx('ui_tap');});
$('startBtn').addEventListener('click',()=>{if(phase!=='ready')return;sfx('ui_tap');begin();});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(helpOpen)closeHelp();else if(paused)resume();else openPause();return;}
 const n=parseInt(e.key,10);if(n>=1&&n<=4)press(n-1);});

/* ---------- language / auth ---------- */
function applyAuth(){const a=document.querySelector('.auth-area');if(!a)return;const t=AUTH[lang()].login;
 a.querySelectorAll('[data-auth-action="login"]').forEach(b=>{if(b.textContent!==t)b.textContent=t;});}
function applyLang(){const L=lang(),d=I18N[L];document.documentElement.lang=L==='zh'?'zh-CN':'en';
 document.querySelectorAll('[data-i18n]').forEach(e=>{const v=d[e.dataset.i18n];if(v!=null)e.textContent=v;});
 document.querySelectorAll('[data-i18n-aria]').forEach(e=>{const v=d[e.dataset.i18nAria];if(v!=null)e.setAttribute('aria-label',v);});
 document.title=(L==='zh'?'西蒙记忆':'Simon')+' — PlayMini';
 $('pauseBtn').innerHTML=ic(UI+'pause.webp','II');
 renderLevels();setTitle();hud();setStatus(statusKey);refreshAudioUI();updRP();
 if(resultOpen&&lastR)renderResult(true);
 applyAuth();}
window.addEventListener('storage',e=>{if(e.key==='playmini_lang')applyLang();});
const authArea=document.querySelector('.auth-area');
if(authArea)new MutationObserver(applyAuth).observe(authArea,{childList:true,subtree:true,characterData:true});
applyLang();setCoins();
})();
