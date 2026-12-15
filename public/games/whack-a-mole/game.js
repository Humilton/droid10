(function(){'use strict';
const $=id=>document.getElementById(id);
const I18N={
en:{back:'‹ All games',title:'Whack-a-Mole',endless:'Endless Mode',endlessT:'Endless',lvTitle:'Level {n} · {name}',score:'Score',time:'Time',combo:'Combo',best:'Best',target:'Target',start:'Start',paused:'Paused',resume:'Resume',restart:'Restart',backLv:'Back to Levels',music:'Music',sound:'Sound',on:'On',off:'Off',pause:'Pause',mute:'Mute / unmute',help:'How to play',helpTitle:'How to play',close:'Close',hole:'Hole',slow:'Slow-Mo',dbl:'Double Score', tip:"Tap holes or press 1–9 · Gold mole +5 · Bomb −5, don't hit!",comboF:'Combo ×{n}!',clear:'Level Clear!',fail:'Not quite!',over:"Time's up!",newBest:'New best!',coinsEarned:'+{n} coins',next:'Next Level',retry:'Retry',again:'Play Again',hits:'Hits',maxCombo:'Max combo', helpText:"Tap a hole (or press keys 1–9) when a mole pops up.\nMole +1 · Gold mole +5 · Bomb −5 (never hit it!). Empty holes score nothing.\nHit 5 in a row for a +5 combo bonus.\nReach the target score within 30 seconds: 1 star for the target, 2 stars for ×1.2, 3 stars for ×1.5.\nCoins buy Slow-Mo (10 coins, slows pop-ups for 5 s) and Double Score (15 coins, doubles points for 8 s).\nEndless Mode is a 60-second score run with no target.", tier:['First Sprout','Tender Shoot','Garden Path','Blooming Field','Busy Bees','Harvest Sun','Windmill Turn','Harvest Moon','Ancient Oak','Mole Master'], lv:['Seedling','Sprout','First Leaf','Morning Dew','Garden Gate','Little Fence','Sunny Patch','Ladybug','Butterfly','Honeybee','Clover Field','Daisy Chain','Wooden Bridge','Stream Stone','Berry Bush','Apple Tree','Pear Blossom','Peach Garden','Plum Rain','Wheat Sprout','Corn Row','Pumpkin Patch','Sunflower','Scarecrow','Windmill','Mill Stream','Hay Bale','Barn Door','Farm Cat','Farm Dog','Golden Wheat','Moonlit Barn','Autumn Leaf','Acorn','Old Oak','Forest Path','Pine Cone','Mushroom','Firefly','Starry Night','Snowflake','Winter Barn','Spring Thaw','Rainbow','Brook Song','Mountain View','Sunrise','Sunset Field','Dream Garden','Mole Master']}, zh:{back:'‹ 所有游戏',title:'打地鼠',endless:'无尽模式',endlessT:'无尽模式',lvTitle:'第 {n} 关 · {name}',score:'得分',time:'时间',combo:'连击',best:'最高',target:'目标',start:'开始',paused:'已暂停',resume:'继续',restart:'重新开始',backLv:'返回关卡',music:'音乐',sound:'音效',on:'开',off:'关',pause:'暂停',mute:'静音 / 取消静音',help:'玩法说明',helpTitle:'玩法说明',close:'关闭',hole:'地洞',slow:'慢速',dbl:'双倍得分', tip:'点按地洞或按 1–9 · 金地鼠 +5 · 炸弹 −5，别打！',comboF:'连击 ×{n}！',clear:'过关！',fail:'差一点！',over:'时间到！',newBest:'新纪录！',coinsEarned:'+{n} 金币',next:'下一关',retry:'再试一次',again:'再玩一次',hits:'打中',maxCombo:'最高连击', helpText:'地鼠冒头时点按地洞（或按数字键 1–9）。\n普通地鼠 +1 · 金地鼠 +5 · 炸弹 −5（千万别打！）。打空洞不得分。\n连续打中 5 次，额外 +5 连击奖励分。\n30 秒内达到目标分过关：达到目标 1星，×1.2 得 2 星，×1.5 得 3 星。\n金币可购买慢速（10 金币，5 秒内冒头变慢）和双倍得分（15 金币，8 秒内得分翻倍）。\n无尽模式是 60 秒计分赛，没有目标分。', tier:['初芽','嫩苗','田间小径','花开田野','勤劳蜜蜂','丰收阳光','风车转动','丰收月','古橡树','打鼠大师'], lv:['小种子','小嫩芽','第一片叶','晨露','田园小门','小篱笆','阳光小块','小瓢虫','小蝴蝶','小蜜蜂','三叶草田','雏菊花环','小木桥','溪边石','浆果丛','苹果树','梨花','桃园','梅雨','麦苗','玉米行','南瓜地','向日葵','稻草人','小风车','磨坊溪','干草垛','谷仓门','农场猫','农场狗','金色麦浪','月下谷仓','秋叶','小橡子','老橡树','林间小路','小松果','小蘑菇','小萤火虫','星空夜','小雪花','冬日谷仓','春融','彩虹','溪流之歌','远山','日出','晚霞田野','梦幻花园','鼹鼠大师']}};
const AUTH={en:'Log in',zh:'登录'};
const lang=()=>{try{return (localStorage.getItem('playmini_lang')||'en').toLowerCase().startsWith('zh')?'zh':'en';}catch(e){return 'en';}};
function t(k,p){let v=I18N[lang()][k];if(typeof v!=='string')return v;if(p)for(const x in p)v=v.split('{'+x+'}').join(p[x]);return v;}
function applyAuth(){const s=AUTH[lang()];document.querySelectorAll('.auth-area [data-auth-action="login"]').forEach(b=>{if(b.textContent!==s)b.textContent=s;});}
/* data */ const TIERS=[[950,1100,1,8],[850,1000,1,10],[780,950,2,12],[720,900,2,14], [660,850,2,16],[600,800,3,18],[550,750,3,20],[500,700,3,22],[450,650,3,25], [400,600,3,28]];
const ENDLESS={gap:600,stay:800,max:3,dur:60,gold:true,bomb:true,target:0};
const cfgFor=n=>{const T=TIERS[Math.floor((n-1)/5)];return {gap:T[0],stay:T[1],max:T[2],target:T[3],dur:30,gold:n>=6,bomb:n>=11};};
const ITEMS={slow:{cost:10,dur:5000},dbl:{cost:15,dur:8000}};
const IMG={mole:'images/mole.webp',gold:'images/mole-gold.webp',bomb:'images/bomb.webp'};
/* progress */ const PK='whack-a-mole-progress-v1';
let P={unlocked:1,stars:{},bestScores:{},coins:0,endlessBest:0};
function saveP(){try{localStorage.setItem(PK,JSON.stringify(P));}catch(e){}}
(function(){let raw=null;try{raw=localStorage.getItem(PK);}catch(e){}
 if(raw){try{const o=JSON.parse(raw)|| {};P.unlocked=Math.min(50,Math.max(1,+o.unlocked||1));P.stars=o.stars&&typeof
o.stars==='object'?o.stars:{};P.bestScores=o.bestScores&&typeof
o.bestScores==='object'?o.bestScores:{};P.coins=Math.max(0,+o.coins||0);P.endlessBest=Math.max(0,+o.endlessBest||0);}catch(e){}}
 else{try{P.endlessBest=parseInt(localStorage.getItem('whack-a-mole-best'),10)||0;}catch(e){}saveP();}})();
/* cross-device progress: server max_level = highest level cleared, so the
   next unlocked level is max_level + 1. Merge async, never block startup;
   on not-logged-in / failure, local progress is used as-is. */
if(window.PlayMiniProgress){PlayMiniProgress.getLevel('whack-a-mole').then(function(res){
 if(res&&res.ok&&res.max_level>0){const remote=Math.min(50,res.max_level+1);
  if(remote>P.unlocked){P.unlocked=remote;saveP();renderLevels();}}
}).catch(function(){});}
/* audio */ const AK='whack-a-mole-audio-v1';let A={music:true,sfx:true};
try{const o=JSON.parse(localStorage.getItem(AK)||'null');if(o)
{A.music=o.music!==false;A.sfx=o.sfx!==false;}}catch(e){}
const saveA=()=>{try{localStorage.setItem(AK,JSON.stringify(A));}catch(e){}};
const SRC={tap:'ui_tap',back:'ui_back',hit:'collision',gold:'match_success',fail:'match_fail',combo:'combo',item:'tile_select',settle:'settle'};
const cache={};
function sfx(n,v){if(!A.sfx)return;try{let b=cache[n];if(!b)b=cache[n]=new
Audio('/shared/audio/'+SRC[n]+'.mp3');const
a=b.cloneNode();a.volume=v==null?.7:v;const p=a.play();if(p&&p.catch)p.catch(()=>{});}catch(e){}}
let bgm=null,gest=false;
try{bgm=new Audio('/shared/audio/bgm.mp3');bgm.loop=true;bgm.volume=.35;}catch(e){} function syncBgm(){if(!bgm||!gest)return;try{if(A.music){const
p=bgm.play();if(p&&p.catch)p.catch(()=>{});}else bgm.pause();}catch(e){}}
['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,()=>{if(!gest)
{gest=true;syncBgm();}},{passive:true}));
function audioUI(){const on=A.music||A.sfx;const im=$('muteImg');if(im)
{im.src=on?'images/ui/sound-on.webp':'images/ui/sound-off.webp';im.alt=on?'♪':'×';}
 [['tgMusic',A.music],['tgSound',A.sfx]].forEach(([id,v])=>{const b=$(id);b.classList.toggle('off',!v);b.querySelector('i').textContent=t(v?'on':'off');b.setAttribute('aria-pressed',v?'true':'false');});}
/* state */ const board=$('board');
let
mode='level',lvl=1,cfg=cfgFor(1),page='levels',playing=false,pauseOn=false,helpOn=false,resultOn=false;
let
score=0,hits=0,combo=0,maxCombo=0,timeLeft=0,spawnCd=0,last=-1,slowT=0,dblT=0,ups= [],lastT=performance.now(),ignoreUntil=0,openedAt=0,resT=[];
const holes=[];
for(let i=0;i<9;i++){const
el=document.createElement('div');el.className='hole';el.setAttribute('role','button');
 el.innerHTML='<div class="pit"></div><div class="clip"><img class="m" alt="" draggable="false"></div>';
 const img=el.querySelector('.m');img.onerror=()=>img.classList.add('bad');
 el.addEventListener('pointerdown',e=>{e.preventDefault();whack(i);});
 board.appendChild(el);holes.push({el,img});}
['mole','mole-gold','bomb','hammer'].forEach(n=>{new
Image().src='images/'+n+'.webp';});
/* ui helpers */ function coinsUI(){document.querySelectorAll('.coinN').forEach(e=>{e.textContent=P.coins;});}
function setTitle(){$('gname').textContent=mode==='endless'? t('endlessT'):t('lvTitle',{n:lvl,name:t('lv')[lvl-1]});}
function updateItems(){[['slow',slowT],['dbl',dblT]].forEach(([k,T])=>{const
b=$('it_'+k);const
poor=P.coins<ITEMS[k].cost;b.classList.toggle('poor',poor);b.classList.toggle('on',T>0);b.setAttribute('aria-disabled',poor?'true':'false');b.querySelector('.it-t').textContent=T>0?Math.ceil(T/1000)+'s':'';});}
function updateHud()
{$('score').textContent=score;$('target').textContent=mode==='endless'?'':'/ '+cfg.target;$('combo').textContent=combo;
 const
tl=Math.max(0,timeLeft);$('time').textContent=Math.ceil(tl/1000);$('timeFill').style.width=(cfg.dur?tl/(cfg.dur*1000)*100:0)+'%';updateItems();}
function renderLevels(){let h='';
 for(let ti=0;ti<10;ti++){const T=TIERS[ti];const col=ti<3?'':ti<7?' y':' o';
  h+='<section class="tier'+col+'"><h3><span>'+(ti+1)+' · '+t('tier')[ti]+'</span><small>'+t('target')+' '+T[3]+'</small></h3><div class="lvs">';
  for(let k=0;k<5;k++){const
n=ti*5+k+1,lock=n>P.unlocked,s=P.stars[n]||0,b=P.bestScores[n]||0;
   h+='<div class="lv'+(lock?' lock':'')+'" role="button" tabindex="0" data-act="lv" data-n="'+n+'"><b class="ln">'+n+'</b><span class="lname">'+t('lv')[n-1]+'</span>'; if(lock)h+='<img class="lk" src="images/ui/lock.webp" alt="🔒">';
   else{h+='<div class="sr">';for(let j=0;j<3;j++)h+='<img src="images/ui/star.webp" alt="★"'+(j<s?'':' class="off"')+'>';h+='</div><small>'+t('target')+' '+T[3]+'</small><small>'+(b?t('best')+' '+b:'')+'</small>';}
   h+='</div>';}
  h+='</div></section>';}
 $('tiers').innerHTML=h;$('eBest').textContent=P.endlessBest?t('best')+' '+P.endlessBest:'';coinsUI();}
function applyLang(){const l=lang();document.documentElement.lang=l==='zh'?'zh-CN':'en';
 document.querySelectorAll('[data-i18n]').forEach(e=>{e.textContent=t(e.dataset.i18n);});
 document.querySelectorAll('[data-i18n-aria]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.i18nAria)));
 document.title=t('title')+' — PlayMini';
 holes.forEach((h,i)=>h.el.setAttribute('aria-label',t('hole')+' '+(i+1)));
 renderLevels();setTitle();audioUI();updateHud();applyAuth();}
/* gameplay */ function retreat(m){ups=ups.filter(x=>x!==m);const
h=holes[m.i];h.img.classList.remove('up');h.el.classList.remove('bomb');}
function spawn(){const free=[];for(let
i=0;i<9;i++)if(i!==last&&!ups.some(m=>m.i===i))free.push(i);if(!free.length)return; const i=free[Math.random()*free.length|0];last=i;const r=Math.random();let
type='mole';
 if(cfg.bomb&&r<.10)type='bomb';else if(cfg.gold&&r<(cfg.bomb?.18:.08))type='gold'; const
h=holes[i];h.el.classList.toggle('bomb',type==='bomb');h.img.classList.remove('bad','up');h.img.src=IMG[type];void h.img.offsetWidth;h.img.classList.add('up');
 ups.push({i,type,ttl:type==='gold'?cfg.stay*.7:cfg.stay});}
function tick(){const n=performance.now();const dt=Math.min(120,n-lastT);lastT=n;if(!playing||pauseOn||helpOn)return;
 timeLeft-=dt;if(slowT>0)slowT-=dt;if(dblT>0)dblT-=dt;
 ups.slice().forEach(m=>{m.ttl-=dt;if(m.ttl<=0)retreat(m);});
 spawnCd-=dt;
 if(spawnCd<=0){if(ups.length<cfg.max){spawn();spawnCd=cfg.gap*(slowT>0?1.8:1)* (.75+Math.random()*.5);}else spawnCd=120;}
 updateHud();if(timeLeft<=0)finish();}
function fx(i,txt,cls,hammer){const el=holes[i].el;
 if(hammer){const
hm=document.createElement('img');hm.className='hammer';hm.src='images/hammer.webp';hm.alt='';el.appendChild(hm);setTimeout(()=>hm.remove(),300);
  for(let k=0;k<6;k++){const
s=document.createElement('img');s.className='spark';s.src='images/ui/star.webp';s.alt='';const a=k/6*6.283+Math.random()*.5;s.style.setProperty('--dx',Math.cos(a)*42+'px');s.style.setProperty('--dy',Math.sin(a)*42+'px');el.appendChild(s);setTimeout(()=>s.remove(),600);}}
 const f=document.createElement('div');f.className='float '+ (cls||'');f.textContent=txt;el.appendChild(f);setTimeout(()=>f.remove(),850);}
function shake(){board.classList.remove('shake');void
board.offsetWidth;board.classList.add('shake');setTimeout(()=>board.classList.remove('shake'),180);}
function whack(i){if(!playing||pauseOn||helpOn||performance.now()
<ignoreUntil)return;
 const m=ups.find(x=>x.i===i);
 if(!m){combo=0;sfx('fail',.25);updateHud();return;}
 retreat(m);
 if(m.type==='bomb'){score=Math.max(0,score-5);combo=0;sfx('fail',.8);shake();fx(i,'\u22125','bad');}
 else{const p=(m.type==='gold'?5:1)*(dblT>0? 2:1);score+=p;hits++;combo++;if(combo>maxCombo)maxCombo=combo;
  sfx(m.type==='gold'?'gold':'hit',.8);fx(i,'+'+p,m.type==='gold'?'gold':'',true);
  if(combo%5===0){score+=5;sfx('combo',.8);fx(i,t('comboF',{n:combo}),'combo');}}
 updateHud();}
function buy(k){if(!playing||pauseOn||helpOn)return;const
it=ITEMS[k];if(P.coins<it.cost)return;
 P.coins-=it.cost;saveP();if(k==='slow')slowT=it.dur;else
dblT=it.dur;sfx('item');coinsUI();updateHud();}
function hideModals()
{['pauseM','helpM','resM'].forEach(id=>$(id).classList.add('hide'));pauseOn=helpOn=resultOn=false;resT.forEach(clearTimeout);resT=[];}
function enter(m,n){mode=m;lvl=n||0;cfg=m==='endless'?ENDLESS:cfgFor(n);
 ups.slice().forEach(retreat);holes.forEach(h=>{h.img.classList.remove('up');h.el.classList.remove('bomb');});
hideModals();playing=false;score=hits=combo=maxCombo=0;slowT=dblT=0;last=-1;timeLeft=cfg.dur*1000;
page='game';$('levelsPage').classList.add('hide');$('gamePage').classList.remove('hide');$('startOver').classList.remove('hide');
document.documentElement.classList.add('ingame');setTitle();updateHud();openedAt=performance.now();}
function toLevels()
{playing=false;ups.slice().forEach(retreat);hideModals();page='levels';$('gamePage').classList.add('hide');$('levelsPage').classList.remove('hide');
document.documentElement.classList.remove('ingame');renderLevels();window.scrollTo(0,0);}
function start()
{$('startOver').classList.add('hide');playing=true;ignoreUntil=performance.now()+250;lastT=performance.now();timeLeft=cfg.dur*1000;spawnCd=400;updateHud();}
function pause()
{if(page!=='game'||resultOn||helpOn)return;pauseOn=true;openedAt=performance.now();$('pauseM').classList.remove('hide');}
function resume()
{pauseOn=false;$('pauseM').classList.add('hide');lastT=performance.now();}
function openHelp()
{if(resultOn||pauseOn)return;helpOn=true;openedAt=performance.now();$('helpM').classList.remove('hide');}
function closeHelp()
{helpOn=false;$('helpM').classList.add('hide');lastT=performance.now();}
const row=(k,v)=>'<div><small>'+t(k)+'</small><b>'+v+'</b></div>';
const btn=(a,k,p)=>'<button class="b btn '+(p?'pri':'sec')+'" type="button" data-act="'+a+'">'+t(k)+'</button>';
function finish()
{playing=false;timeLeft=Math.max(0,timeLeft);ups.slice().forEach(retreat);updateHud();
 const r={mode,lvl,score,hits,maxCombo,stars:0,win:false,newBest:false};
 if(mode==='endless')
{r.newBest=score>P.endlessBest;if(r.newBest)P.endlessBest=score;}
 else{const tg=cfg.target;r.target=tg;r.win=score>=tg;r.stars=!r.win? 0:score>=tg*1.5?3:score>=tg*1.2?2:1;
  const
pb=P.bestScores[lvl]||0;r.newBest=score>pb;if(r.newBest)P.bestScores[lvl]=score;r.best=Math.max(pb,score);
  if(r.win)
{r.coins=10+5*r.stars;P.coins+=r.coins;P.stars[lvl]=Math.max(P.stars[lvl]||0,r.stars);P.unlocked=Math.min(50,Math.max(P.unlocked,lvl+1));
  if(window.PlayMiniProgress)PlayMiniProgress.reportLevel('whack-a-mole',lvl);}}
 saveP();coinsUI();showResult(r);}
function showResult(r){resultOn=true;openedAt=performance.now();sfx('settle');const L=[];
 if(r.mode==='endless'){L.push('<h2>'+t('over')+'</h2>','<div class="rows">'+row('score',r.score)+row('hits',r.hits)+row('maxCombo',r.maxCombo)+'</div>','<div class="rows">'+row('best',P.endlessBest)+'</div>');
  if(r.newBest&&r.score>0)L.push('<div class="nb">'+t('newBest')+'</div>');L.push(btn('retry','again',1),btn('toLevels','backLv',0));}
 else if(r.win){let st='';for(let i=0;i<3;i++)st+='<img class="rs" src="images/ui/star.webp" alt="★">';
  L.push('<h2 class="pop">'+t('clear')+'</h2>','<div class="stars">'+st+'</div>','<div class="rows">'+row('score',r.score)+row('target',r.target)+row('best',r.best)+'</div>');
  if(r.newBest)L.push('<div class="nb">'+t('newBest')+'</div>');
  L.push('<div class="cn"><img src="images/ui/coin.webp" alt="●"><span>'+t('coinsEarned',{n:r.coins})+'</span></div>');
if(r.lvl<50)L.push(btn('next','next',1));L.push(btn('toLevels','backLv',r.lvl>=50));}
 else{L.push('<h2>'+t('fail')+'</h2>','<div class="rows">'+row('score',r.score)+row('target',r.target)+'</div>',btn('retry','retry',1),btn('toLevels','backLv',0));}
 const
card=$('resCard');card.innerHTML=L.join('');$('resM').classList.remove('hide');
 if(r.win){[500,900,1300].forEach((ms,i)=>{if(i<r.stars)resT.push(setTimeout(()=>{const s=card.querySelectorAll('.rs')[i];if(s)s.classList.add('lit');},ms));});
  const cols=['#ffd24a','#9fcf8f','#ff7a45','#fffdf5','#c98a12'];
  for(let i=0;i<26;i++){const
s=document.createElement('i');s.className='cf';s.style.cssText='left:'+Math.random()*100+'%;background:'+cols[i%5]+';animation-delay:'+Math.random()*.6+'s;animation-duration:'+(1.4+Math.random())+'s';card.appendChild(s);}}}
/* actions */ function doAct(a,el){
 switch(a){
 case 'lv':{const
n=+el.dataset.n;if(n>P.unlocked)return;sfx('tap');enter('level',n);break;}
 case 'endless':sfx('tap');enter('endless',0);break;
 case 'start':sfx('tap');start();break;
 case 'pause':sfx('tap');pause();break;
 case 'resume':sfx('tap');resume();break;
 case 'restart':case 'retry':sfx('tap');enter(mode,lvl);break;
 case 'next':sfx('tap');enter('level',Math.min(50,lvl+1));break;
 case 'toLevels':sfx('back');toLevels();break;
 case 'help':sfx('tap');openHelp();break;
 case 'helpClose':sfx('tap');closeHelp();break;
 case 'music':A.music=!A.music;saveA();syncBgm();sfx('tap');audioUI();break;
 case 'sound':A.sfx=!A.sfx;saveA();sfx('tap');audioUI();break;
 case 'mute':{const
on=A.music||A.sfx;A.music=A.sfx=!on;saveA();syncBgm();sfx('tap');audioUI();break;}
 case 'slow':case 'dbl':buy(a);break;}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;
 if(b.closest('.modal,.over')&&performance.now()-openedAt<250)return;
 doAct(b.dataset.act,b);});
$('backLink').addEventListener('click',()=>sfx('back'));
document.addEventListener('keydown',e=>{
 if(e.target&&e.target.classList&&e.target.classList.contains('lv')&& (e.key==='Enter'||e.key===' ')){e.preventDefault();e.target.click();return;}
 if(page!=='game')return;
 if(e.key==='Escape'){if(helpOn)closeHelp();else if(pauseOn)resume();else
pause();return;}
 if(resultOn)return;
 const tn=e.target&&e.target.tagName;
 if((e.key===' '||e.key==='Enter')&&tn!=='BUTTON'&&tn!=='A'&&playing&&!helpOn)
{e.preventDefault();if(pauseOn)resume();else pause();return;}
 const n=parseInt(e.key,10);if(n>=1&&n<=9)whack(n-1);});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing&&!pauseOn&&!helpOn)pause();});
window.addEventListener('storage',e=>{if(e.key==='playmini_lang')applyLang();});
document.querySelectorAll('.auth-area').forEach(a=>new
MutationObserver(applyAuth).observe(a,{childList:true,subtree:true,characterData:true}));
setInterval(tick,50);
applyLang();
})();
