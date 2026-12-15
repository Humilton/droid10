'use strict';
/* PlayMini — Word Guessing (rebuilt from the earlier letter-guessing page). Flower petals, 50 levels, endless mode. */
const $=id=>document.getElementById(id);
// [word, EN hint, ZH hint, EN level name, ZH level name]
const LV=[
['cat','A small pet that says meow','一种会喵喵叫的小宠物','First Letter','首字母'],
['dog','A loyal pet that barks','一种会汪汪叫的忠实宠物','Little Step','小步伐'],
['sun','It rises in the morning','它每天早上升起','First Try','初次尝试'],
['moon','It shines at night','它在夜晚发光','New Sprout','新芽'],
['fish','It swims in water','它在水里游','Bright Day','晴朗的一天'],
['bird','It has wings and can fly','它有翅膀会飞','Green Meadow','绿草地'],
['cake','You eat it on birthdays','生日时吃的甜点','Blue Sky','蓝天'],
['book','You read it','你读它','Gentle Breeze','微风'],
['ball','You kick it or throw it','你可以踢它或扔它','Warm Afternoon','暖暖的午后'],
['rain','It falls from clouds','它从云上落下来','Quiet Night','静夜'],
['apple','A fruit','一种水果','Spring Breeze','春风'],
['tiger','A striped big cat','一种有条纹的大型猫科动物','Autumn Hill','秋山'],
['ocean','Most of Earth is covered by it','地球大部分被它覆盖','Winding Path','蜿蜒小路'],
['guitar','A musical instrument','一种乐器','Old Mill','老磨坊'],
['winter','The coldest season','最寒冷的季节','Golden Hour','金色时刻'],
['planet','It orbits a star','它围绕恒星运行','Silver Cloud','银云'],
['rocket','It goes to space','它能飞向太空','Deep Valley','深谷'],
['puzzle','Something you solve','需要你去解开的东西','High Hill','高山'],
['banana','A yellow fruit','一种黄色的水果','Open Field','开阔田野'],
['castle','A king might live here','国王可能住在这里','Fresh Air','清新空气'],
['garden','Flowers grow here','花儿生长的地方','Green Valley','青谷'],
['bridge','It helps you cross a river','帮你过河的东西','Quiet Meadow','幽静草地'],
['monkey','It swings in trees','它在树上荡来荡去','Bright Meadow','明亮草地'],
['potato','It grows under the ground','它长在地下','Dream Land','梦乡'],
['pencil','You write with it','你用它写字','Misty Morning','薄雾清晨'],
['forest','Many trees grow here','很多树生长的地方','Silver Lake','银湖'],
['flower','It blooms in spring','它在春天开放','Whispering Wind','耳语之风'],
['turtle','It carries its home on its back','它把家背在背上','Hidden Valley','幽谷'],
['rabbit','It has long ears and hops','它长耳朵、会跳','Crystal Spring','清泉'],
['island','Land with water all around','四面都是水的一块陆地','Brave Heart','勇敢的心'],
['giraffe','It has the longest neck','它的脖子最长','Long Journey','漫长旅程'],
['violin','You play it with a bow','用弓拉的乐器','Tall Peak','高峰'],
['desert','A dry place full of sand','到处是沙子的干旱地方','Endless Road','无尽之路'],
['harbor','Ships stop here','船只停靠的地方','Golden Gate','金门'],
['pillow','You rest your head on it','你把头枕在上面睡觉','Rising Star','新星'],
['rainbow','It appears after rain','雨后出现在天空','Purple Dusk','紫色黄昏'],
['volcano','It can erupt with lava','它会喷出岩浆','White Cloud','白云'],
['library','A place full of books','有很多书的地方','Emerald Hill','翡翠山'],
['bicycle','It has two wheels','它有两个轮子','Silver Lining','一线光明'],
['balloon','It floats up in the sky','它会飘上天空','Deep Blue','深蓝'],
['penguin','A bird that cannot fly but swims','不会飞但会游泳的鸟','Far Horizon','远方地平线'],
['dolphin','A smart animal that swims in the sea','生活在海里的聪明动物','Night Sky','夜空'],
['thunder','The loud sound after lightning','闪电后的巨响','Morning Star','晨星'],
['tornado','A strong wind that spins','旋转的强风','Blue Horizon','蓝色地平线'],
['octopus','It has eight arms','它有八条腕','Master Step','大师一步'],
['airplane','It flies in the sky with people inside','载着人在天上飞','Golden Crown','金冠'],
['chocolate','A sweet brown treat','一种棕色的甜食','Diamond Sky','钻石天空'],
['butterfly','It was a caterpillar before','它以前是毛毛虫','Crystal Crown','水晶王冠'],
['sunflower','A tall yellow flower in the garden','花园里高大的黄色花朵','Top of the World','世界之巅'],
['kangaroo','It jumps and carries its baby in a pocket','它会跳，宝宝住在它的口袋里','Word Master','猜词大师']];
const EXTRA=[
['hat','You wear it on your head','戴在头上的东西'],['cup','You drink tea from it','你用它喝茶'],['bed','You sleep on it','你睡在它上面'],
['key','It opens a lock','它能开锁'],['ant','A tiny insect that lives in a colony','一种群居的小昆虫'],['egg','A hen lays it','母鸡下的'],
['pig','A pink farm animal that oinks','一种哼哼叫的粉色农场动物'],['star','It twinkles at night','它夜里闪烁'],['tree','It has leaves and a trunk','它有树叶和树干'],
['milk','A white drink from cows','牛产的白色饮料'],['bread','Baked food made from flour','用面粉烤成的食物'],['chair','You sit on it','你坐在上面'],
['horse','You can ride this animal','一种可以骑的动物'],['snake','A long animal with no legs','没有腿的长条动物'],['clock','It tells the time','它能告诉你时间'],
['cloud','White and fluffy in the sky','天上白白软软的'],['river','Water flowing toward the sea','流向大海的水流'],['lemon','A sour yellow fruit','一种酸酸的黄色水果'],
['mouse','A tiny animal that squeaks and loves cheese','爱吃奶酪、吱吱叫的小动物'],['bench','A seat in a park','公园里供人坐的长椅'],['camera','It takes photos','它能拍照片'],
['window','Glass in a wall that you look through','墙上能透光看外面的玻璃'],['carrot','An orange vegetable rabbits like','兔子爱吃的橙色蔬菜'],['spider','It spins a web','它会织网'],
['pirate','A sailor who hunts for treasure','寻找宝藏的海上强盗'],['mirror','You see yourself in it','你能在里面看到自己'],['basket','You carry fruit in it','用来装水果的篮子'],
['candle','Wax with a small flame','点着小火苗的蜡制品'],['farmer','Someone who grows crops','种庄稼的人'],['lantern','A light you can carry, often made of paper','可以提着走的灯'],
['sunset','When the day ends and the sky turns orange','一天结束时天空变橙'],['pumpkin','A big orange vegetable at Halloween','万圣节的大橙色蔬菜'],['blanket','It keeps you warm in bed','盖在床上保暖'],
['compass','Its needle points north','它的指针指向北方'],['mammoth','A hairy giant of the ice age','冰河时代的毛茸茸巨兽'],['diamond','A very hard sparkling gem','非常坚硬闪亮的宝石'],
['teacher','Someone who helps you learn at school','在学校帮你学习的人'],['monster','A scary creature in stories','故事里吓人的怪物'],['dragon','A fire-breathing creature in tales','传说中会喷火的生物'],
['mystery','Something unknown waiting to be solved','等待揭晓的未知之事'],['picnic','A meal eaten outdoors on the grass','在草地上吃的户外一餐'],['holiday','A day off from work or school','不用上班上学的日子'],
['chicken','A farm bird that lays eggs','会下蛋的农场鸟'],['sandwich','Two slices of bread with filling','两片面包夹着馅料'],['umbrella','It keeps you dry in the rain','雨天用来挡雨'],
['painter','Someone who makes pictures with colors','用颜料作画的人'],['glacier','A huge, slow river of ice','巨大而缓慢流动的冰'],['cabbage','A round leafy green vegetable','圆圆的绿叶蔬菜'],
['meadow','A grassy field with wildflowers','开满野花的草地'],['sparrow','A small brown bird','一种棕色的小鸟'],['cheese','Made from milk, and mice love it','用牛奶做的，老鼠爱吃'],
['wizard','A magical man with a wand','拿着魔杖的魔法师'],['orange','A round citrus fruit','一种圆形柑橘类水果'],['walnut','A nut with a wrinkled shell','壳上有皱纹的坚果'],
['magnet','It pulls iron toward it','它能吸引铁'],['whistle','You blow it to make a sharp sound','吹出尖锐声音的小哨子'],['feather','Light and soft, it grows on birds','鸟身上又轻又软的东西'],
['harvest','The time when crops are gathered','收获庄稼的时节'],['scarecrow','It stands in a field to frighten birds','立在田里吓鸟的稻草人'],['festival','A big celebration with music','有音乐的盛大庆典']];
const ALL=LV.map(r=>[r[0],r[1],r[2]]).concat(EXTRA);
const TIERS={en:['First Words','Easy Words','Everyday Words','Around Us','Country Words','Nature Words','Longer Words','Big Words','Tricky Words','Word Master'],
 zh:['第一个词','简单词','日常用词','身边事物','乡野词汇','自然词汇','长单词','大词','难词','猜词大师']};
const I18N={
 en:{docTitle:'Word Guessing — PlayMini',back:'‹ All games',title:'Word Guessing',endless:'Endless Mode',endlessT:'Endless Mode',
  level:'Level {n}',letters:'{n} letters',allowed:'{n} wrong allowed',wrong:'Wrong',wins:'Wins',hintBtn:'Hint',hintLabel:'Hint: ',
  ready:'Press Start',playing:'Guess a letter',win:'You got it! The word was {w}.',lose:'Out of petals. The word was {w}.',
  start:'Start',paused:'Paused',resume:'Resume',restart:'Restart',toLevels:'Back to Levels',music:'Music',sound:'Sound',on:'On',off:'Off',
  pauseAria:'Pause',muteAria:'Mute',helpAria:'Help',helpTitle:'How to play',
  h1:'Guess the hidden word one letter at a time.',h2:'Tap a letter or type on your keyboard. Correct letters appear in the word.',
  h3:'Every wrong guess drops a petal from the flower. {n} wrong guesses and the petals are gone — you lose.',
  h4:'Guess the whole word before the petals run out to win.',
  h5:'Stars: 0 wrong = 3 stars, 1–2 wrong = 2 stars, 3 or more = 1 star. A win pays 10 coins plus 5 per star.',
  h6:'Hint costs 10 coins and reveals one letter. Up to 2 hints per word.',
  h7:'Endless Mode: keep guessing new words with 6 wrong allowed each. The run ends when the petals are gone.',
  h8:'You can also type a–z on your keyboard.',gotIt:'Got it',
  won:'You won!',lost:'Not this time',runOver:'Run over',wordWas:'The word was',found:'Letters found: {n}',
  clearBonus:'Level clear +{n}',starBonus:'Stars +{n}',newBest:'New best!',retry:'Retry',next:'Next Level',playAgain:'Play Again',
  guessedN:'Words guessed: {n}',bestStreak:'Best streak: {n}'},
 zh:{docTitle:'猜词游戏 — PlayMini',back:'‹ 全部游戏',title:'猜词游戏',endless:'无尽模式',endlessT:'无尽模式',
  level:'第 {n} 关',letters:'{n} 个字母',allowed:'允许猜错 {n} 次',wrong:'猜错',wins:'胜场',hintBtn:'提示',hintLabel:'提示：',
  ready:'点击开始',playing:'请猜一个字母',win:'答对了！单词是 {w}。',lose:'花瓣掉光了，单词是 {w}。',
  start:'开始',paused:'已暂停',resume:'继续',restart:'重新开始',toLevels:'返回关卡',music:'音乐',sound:'音效',on:'开',off:'关',
  pauseAria:'暂停',muteAria:'静音',helpAria:'帮助',helpTitle:'玩法说明',
  h1:'一个字母一个字母地猜出隐藏的单词。',h2:'点按字母或用键盘输入，猜对的字母会出现在单词里。',
  h3:'每猜错一次，花朵掉一片花瓣，猜错 {n} 次花瓣掉光即判负。',h4:'在花瓣掉光之前猜出整个单词就赢了。',
  h5:'星星：猜错 0 次 3 颗，1–2 次 2 颗，3 次及以上 1 颗。过关得 10 金币，每颗星再得 5 金币。',
  h6:'提示花 10 金币，揭示一个字母，每个词最多 2 次。',
  h7:'无尽模式：连续猜新词，每词允许猜错 6 次，花瓣掉光则本轮结束。',h8:'也可以直接用键盘输入 a–z。',gotIt:'知道了',
  won:'你赢了！',lost:'这次没猜出',runOver:'本轮结束',wordWas:'单词是',found:'已猜对字母：{n} 个',
  clearBonus:'通关奖励 +{n}',starBonus:'星星奖励 +{n}',newBest:'新纪录！',retry:'再试一次',next:'下一关',playAgain:'再玩一次',
  guessedN:'本轮猜出词数：{n}',bestStreak:'最佳连胜：{n}'}};
const AUTH={en:'Log in',zh:'登录'};
function lang(){try{return String(localStorage.getItem('playmini_lang')||'en').toLowerCase().indexOf('zh')===0?'zh':'en';}catch(e){return 'en';}}
function T(k,v){let s=I18N[lang()][k];if(s==null)s=I18N.en[k]||k;if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s;}
function img(src,fb,cls){return '<span class="'+(cls||'')+' img-fb" data-fb="'+fb+'"><img src="'+src+'" alt="" onerror="this.parentNode.classList.add(\'noimg\');this.remove()"></span>';}

/* progress */
const PK='word-guessing-progress-v1';
let P={unlocked:1,stars:{},coins:0,endlessBest:0,totalWins:0};
(function(){let p=null,fresh=false;
 try{p=JSON.parse(localStorage.getItem(PK));}catch(e){}
 if(!p||typeof p!=='object'){p={};fresh=true;}
 P.unlocked=Math.min(50,Math.max(1,p.unlocked|0||1));P.stars=(p.stars&&typeof p.stars==='object')?p.stars:{};
 P.coins=p.coins|0;P.endlessBest=p.endlessBest|0;P.totalWins=p.totalWins|0;
 if(fresh){try{P.totalWins=parseInt(localStorage.getItem('hangman-wins'),10)||0;}catch(e){}}
 saveP();})();
function saveP(){try{localStorage.setItem(PK,JSON.stringify(P));}catch(e){}}

/* cross-device level sync: server stores the highest cleared level (1-based);
   local P.unlocked is cleared+1. Merge max, never block startup. */
function syncRemoteProgress(){
 if(!window.PlayMiniProgress)return;
 PlayMiniProgress.getLevel('word-guessing').then(function(r){
  if(!r||!r.ok||!(r.max_level>0))return;
  const unlocked=Math.min(50,Math.max(1,r.max_level)+1);
  if(unlocked>P.unlocked){P.unlocked=unlocked;saveP();renderLevels();}
 }).catch(function(){});
}
syncRemoteProgress();

/* audio (shared library) */
let AU={music:true,sound:true};
try{const a=JSON.parse(localStorage.getItem('word-guessing-audio'));if(a){AU.music=a.music!==false;AU.sound=a.sound!==false;}}catch(e){}
function saveAU(){try{localStorage.setItem('word-guessing-audio',JSON.stringify(AU));}catch(e){}}
const SND={tap:'ui_tap',back:'ui_back',key:'tile_select',ok:'match_success',bad:'match_fail',hint:'shuffle',win:'settle',lose:'match_fail'};
let bgm=null,gesture=false;
try{bgm=new Audio('/shared/audio/bgm.mp3');bgm.loop=true;bgm.volume=.35;}catch(e){}
function syncMusic(){if(!bgm||!gesture)return;if(AU.music){const p=bgm.play();if(p&&p.catch)p.catch(()=>{});}else bgm.pause();}
function sfx(n){if(!AU.sound||!SND[n])return;try{const a=new Audio('/shared/audio/'+SND[n]+'.mp3');a.volume=.7;const p=a.play();if(p&&p.catch)p.catch(()=>{});}catch(e){}}
['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,()=>{if(!gesture){gesture=true;syncMusic();}}));

/* state */
let mode='level',lvl=1,cur=null,word=null,guessed=new Set(),wrong=0,max=6,over=false,started=false,paused=false,helpOpen=false,endOpen=false,
 hintsUsed=0,streak=0,bag=[],lastGuess=null,startAt=0,busy=false,statusKey='ready',inPlay=false,scrollY0=0,E=null,starsLit=0,timers=[];
const KEYS='abcdefghijklmnopqrstuvwxyz'.split('');
const blocked=()=>paused||helpOpen||endOpen;
function later(fn,ms){const t=setTimeout(fn,ms);timers.push(t);return t;}
function clearTimers(){timers.forEach(clearTimeout);timers=[];}
function maxFor(n){return Math.floor((n-1)/5)>=6?5:6;}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function setCoins(){document.querySelectorAll('.coin-n').forEach(e=>{e.textContent=P.coins;});}

/* modals with 250ms anti-touch-through guard */
function openM(el){el.hidden=false;el._t=Date.now();}
function okTap(el){return Date.now()-(el._t||0)>=250;}

/* levels page */
function renderLevels(){
 const L=lang();let h='';
 for(let t=0;t<10;t++){
  h+='<div class="tier halo"><span>'+(t+1)+'. '+TIERS[L][t]+'</span><small>'+T('allowed',{n:t>=6?5:6})+'</small></div><div class="grid">';
  for(let i=0;i<5;i++){
   const n=t*5+i+1,r=LV[n-1],lock=n>P.unlocked,s=P.stars[n]|0,cls=t<3?'':(t<7?' t2':' t3');
   h+='<button type="button" class="lc'+cls+(lock?' lock':'')+'" data-l="'+n+'"'+(lock?' aria-disabled="true"':'')+'>'
    +(lock?img('images/ui/lock.webp','L','lk'):'')+'<b>'+n+'</b><span class="nm">'+r[L==='zh'?4:3]+'</span><span class="stars">';
   for(let k=0;k<3;k++)h+=img('images/ui/star.webp','',('st'+(k<s?' lit':'')));
   h+='</span><span class="lt">'+T('letters',{n:r[0].length})+'</span></button>';
  }
  h+='</div>';
 }
 $('tiers').innerHTML=h;
 setCoins();
}
function showLevels(){
 clearTimers();inPlay=false;paused=false;helpOpen=false;endOpen=false;
 ['pauseOv','helpOv','endOv'].forEach(i=>{$(i).hidden=true;});
 $('pv').classList.remove('on');document.body.classList.remove('playing');
 $('lv').style.display='';renderLevels();window.scrollTo(0,scrollY0);
}
function enterGame(m,n,auto){
 scrollY0=window.pageYOffset||0;mode=m;lvl=n||1;inPlay=true;
 $('lv').style.display='none';$('pv').classList.add('on');document.body.classList.add('playing');
 resetRound();if(auto)startPlay();
}
function resetRound(){
 clearTimers();started=false;over=false;busy=false;guessed=new Set();wrong=0;hintsUsed=0;streak=0;word=null;cur=null;lastGuess=null;
 max=mode==='endless'?6:maxFor(lvl);statusKey='ready';paused=false;helpOpen=false;endOpen=false;
 ['pauseOv','helpOv','endOv'].forEach(i=>{$(i).hidden=true;});
 $('startWrap').hidden=false;render();
}
function pickWord(){
 if(mode==='endless'){if(!bag.length)bag=shuffle(ALL.slice());cur=bag.pop();}else cur=LV[lvl-1];
 word=cur[0];guessed=new Set();wrong=0;hintsUsed=0;lastGuess=null;
}
function startPlay(){
 if(started)return;
 pickWord();started=true;startAt=Date.now();statusKey='playing';$('startWrap').hidden=true;sfx('tap');render();
}

/* playing */
function checkWin(){return word.split('').every(c=>guessed.has(c));}
function guess(c){
 if(!started||over||busy||blocked()||guessed.has(c))return;
 if(Date.now()-startAt<250)return;
 guessed.add(c);lastGuess=c;
 const hit=word.indexOf(c)>=0;
 sfx('key');
 if(hit)setTimeout(()=>sfx('ok'),90);
 else{wrong++;setTimeout(()=>sfx('bad'),90);spawnPetal();}
 afterGuess();
}
function afterGuess(){
 if(checkWin())doWin();else if(wrong>=max)doLose();
 render();
}
function doWin(){
 if(mode==='endless'){
  streak++;busy=true;sfx('win');
  later(()=>{pickWord();busy=false;statusKey='playing';render();},700);
  return;
 }
 over=true;statusKey='win';sfx('win');
 const stars=wrong===0?3:wrong<=2?2:1,prev=P.stars[lvl]|0;
 const gain=10+5*stars;
 P.stars[lvl]=Math.max(prev,stars);P.coins+=gain;P.totalWins++;P.unlocked=Math.max(P.unlocked,Math.min(50,lvl+1));saveP();
 if(window.PlayMiniProgress)PlayMiniProgress.reportLevel('word-guessing',lvl);
 E={type:'win',stars:stars,base:10,bonus:5*stars,best:stars>prev};
 showFloat(T('won'));
 later(()=>showEnd(),800);
}
function doLose(){
 over=true;statusKey='lose';sfx('lose');
 if(mode==='endless'){
  const nb=streak>P.endlessBest;if(nb){P.endlessBest=streak;saveP();}
  E={type:'run',count:streak,best:P.endlessBest,nb:nb};
 }else E={type:'lose',found:new Set(word.split('').filter(c=>guessed.has(c))).size};
 later(()=>showEnd(),900);
}
function useHint(){
 if(!started||over||busy||blocked()||hintsUsed>=2||P.coins<10)return;
 if(Date.now()-startAt<250)return;
 const left=Array.from(new Set(word.split(''))).filter(c=>!guessed.has(c));
 if(!left.length)return;
 const c=left[Math.floor(Math.random()*left.length)];
 P.coins-=10;hintsUsed++;saveP();guessed.add(c);lastGuess=c;sfx('hint');
 afterGuess();
}
function spawnPetal(){
 const el=document.createElement('div');el.className='petal';$('fl').appendChild(el);
 setTimeout(()=>{if(el.parentNode)el.parentNode.removeChild(el);},650);
}
function showFloat(t){
 const d=document.createElement('div');d.className='floaty';d.textContent=t;document.body.appendChild(d);
 setTimeout(()=>{if(d.parentNode)d.parentNode.removeChild(d);},1050);
}

/* rendering */
function buildKeys(){
 const k=$('keys');k.innerHTML='';
 KEYS.forEach(c=>{const b=document.createElement('button');b.type='button';b.textContent=c;b.dataset.c=c;k.appendChild(b);});
 k.addEventListener('click',e=>{const b=e.target.closest('button');if(b)guess(b.dataset.c);});
}
function render(){
 if(!inPlay)return;
 const L=lang();
 $('ttl').textContent=mode==='endless'?T('endlessT'):T('level',{n:lvl})+' · '+LV[lvl-1][L==='zh'?4:3];
 $('wrongN').textContent=wrong+' / '+max;$('winsN').textContent=P.totalWins;
 const fi=$('flImg'),n=Math.max(0,max-wrong),src='images/flower-'+n+'.webp';
 if(fi.dataset.s!==src){fi.dataset.s=src;fi.style.display='';$('flAlt').hidden=true;fi.src=src;fi.classList.remove('fade');void fi.offsetWidth;fi.classList.add('fade');}
 $('flAlt').textContent='✿ '+n;
 const w=$('word');w.innerHTML='';
 const chars=word?word.split(''):['','','','','',''];
 chars.forEach(c=>{
  const s=document.createElement('span');s.className='slot';
  if(c){
   if(guessed.has(c)){s.textContent=c;if(c===lastGuess&&!over)s.classList.add('new');}
   else if(over&&statusKey==='lose'){s.textContent=c;s.classList.add('miss');}
  }
  w.appendChild(s);
 });
 $('hintl').textContent=(started&&cur)?T('hintLabel')+(L==='zh'?cur[2]:cur[1]):'';
 $('keys').querySelectorAll('button').forEach(b=>{
  const c=b.dataset.c,g=guessed.has(c);
  b.disabled=g||over;b.className=g?(word&&word.indexOf(c)>=0?'ok':'bad'):'';
 });
 const hb=$('hintBtn'),poor=P.coins<10;
 hb.innerHTML='<span>💡 '+T('hintBtn')+'</span><span class="pr">10 '+img('images/ui/coin.webp','¢','')+'</span>';
 hb.classList.toggle('poor',poor);hb.disabled=!(started&&!over&&!busy&&hintsUsed<2&&!poor);
 $('status').textContent=T(statusKey,{w:(word||'').toUpperCase()});
 setCoins();
 const on=AU.music||AU.sound;
 $('muteImg').src=on?'images/ui/sound-on.webp':'images/ui/sound-off.webp';$('muteImg').style.display='';
 $('muteFb').textContent=on?'♪':'×';
 $('tgMusic').textContent=T(AU.music?'on':'off');$('tgMusic').classList.toggle('on',AU.music);
 $('tgSound').textContent=T(AU.sound?'on':'off');$('tgSound').classList.toggle('on',AU.sound);
}
function helpHtml(){
 let h='';['h1','h2'].forEach(k=>{h+='<li>'+T(k)+'</li>';});
 h+='<li>'+T('h3',{n:(mode==='endless'?6:max)})+'</li><li>'+T('h4')+'</li>';
 ['h5','h6','h7','h8'].forEach(k=>{h+='<li>'+T(k)+'</li>';});
 $('helpList').innerHTML=h;
}
function showEnd(){
 endOpen=true;starsLit=0;renderEnd();openM($('endOv'));
 if(E&&E.type==='win'){
  for(let i=0;i<E.stars;i++)later(()=>{starsLit=i+1;const s=$('endBox').querySelectorAll('.er .st')[i];if(s)s.classList.add('lit');},[500,900,1300][i]);
  const box=$('endBox'),cf=document.createElement('div');cf.className='conf';
  const cols=['#ffd24a','#9fcf8f','#ff7a45','#fff','#c3dccd'];
  for(let i=0;i<28;i++){const p=document.createElement('i');p.style.left=Math.random()*100+'%';p.style.background=cols[i%5];p.style.animationDelay=Math.random()*.6+'s';cf.appendChild(p);}
  box.appendChild(cf);
 }
}
function renderEnd(){
 if(!E)return;
 const box=$('endBox');let h='';
 const wordU=(word||'').toUpperCase();
 if(E.type==='win'){
  h='<h2>'+T('won')+'</h2><div class="er">';
  for(let i=0;i<3;i++)h+=img('images/ui/star.webp','',(i<starsLit?'st lit':'st'));
  h+='</div><div class="big">'+wordU+'</div>'
   +'<div class="rw">'+T('clearBonus',{n:E.base})+' '+img('images/ui/coin.webp','¢','')+'</div>'
   +'<div class="rw">'+T('starBonus',{n:E.bonus})+' '+img('images/ui/coin.webp','¢','')+'</div>'
   +(E.best?'<div class="nb">'+T('newBest')+'</div>':'')
   +(lvl<50?'<button class="btn p" type="button" data-act="next">'+T('next')+'</button>':'')
   +'<button class="btn '+(lvl<50?'s':'p')+'" type="button" data-act="levels">'+T('toLevels')+'</button>';
 }else if(E.type==='lose'){
  h='<h2>'+T('lost')+'</h2><div class="big lose">'+wordU+'</div><div class="rw">'+T('found',{n:E.found})+'</div>'
   +'<button class="btn p" type="button" data-act="retry">'+T('retry')+'</button>'
   +'<button class="btn s" type="button" data-act="levels">'+T('toLevels')+'</button>';
 }else{
  h='<h2>'+T('runOver')+'</h2><div class="rw">'+T('guessedN',{n:E.count})+'</div><div class="rw">'+T('bestStreak',{n:E.best})+'</div>'
   +(E.nb?'<div class="nb">'+T('newBest')+'</div>':'')
   +'<div class="rw">'+T('wordWas')+' '+wordU+'</div>'
   +'<button class="btn p" type="button" data-act="again">'+T('playAgain')+'</button>'
   +'<button class="btn s" type="button" data-act="levels">'+T('toLevels')+'</button>';
 }
 box.innerHTML=h;
}

/* events */
$('tiers').addEventListener('click',e=>{
 const c=e.target.closest('.lc');if(!c)return;const n=parseInt(c.dataset.l,10);
 if(n>P.unlocked)return;sfx('tap');enterGame('level',n);
});
$('endlessBtn').addEventListener('click',()=>{sfx('tap');enterGame('endless',1);});
$('startBtn').addEventListener('click',startPlay);
function openPause(){if(!inPlay||endOpen||helpOpen||paused)return;paused=true;sfx('tap');render();openM($('pauseOv'));}
function resume(){paused=false;$('pauseOv').hidden=true;}
function openHelp(){if(!inPlay||endOpen||paused||helpOpen)return;helpOpen=true;sfx('tap');helpHtml();openM($('helpOv'));}
$('pauseBtn').addEventListener('click',openPause);
$('helpBtn').addEventListener('click',openHelp);
$('hintBtn').addEventListener('click',useHint);
$('muteBtn').addEventListener('click',()=>{const on=AU.music||AU.sound;AU.music=AU.sound=!on;saveAU();syncMusic();sfx('tap');render();});
$('pauseOv').addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b||!okTap($('pauseOv')))return;const a=b.dataset.act;
 if(a==='resume'){sfx('tap');resume();}
 else if(a==='restart'){sfx('tap');resetRound();startPlay();}
 else if(a==='levels'){sfx('back');showLevels();}
 else if(a==='music'){AU.music=!AU.music;saveAU();syncMusic();sfx('tap');render();}
 else if(a==='sound'){AU.sound=!AU.sound;saveAU();sfx('tap');render();}
});
$('helpOv').addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b||!okTap($('helpOv')))return;
 sfx('tap');helpOpen=false;$('helpOv').hidden=true;
});
$('endOv').addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b||!okTap($('endOv')))return;const a=b.dataset.act;
 if(a==='levels'){sfx('back');showLevels();}
 else if(a==='next'){sfx('tap');enterGame('level',Math.min(50,lvl+1),true);}
 else if(a==='retry'||a==='again'){sfx('tap');resetRound();startPlay();}
});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
 if(e.key==='Escape'){
  if(helpOpen&&okTap($('helpOv'))){helpOpen=false;$('helpOv').hidden=true;}
  else if(paused&&okTap($('pauseOv')))resume();
  else openPause();
  return;
 }
 if(!inPlay)return;
 const k=String(e.key).toLowerCase();
 if(/^[a-z]$/.test(k))guess(k);
});
function applyAuth(){
 const area=document.querySelector('.auth-area');if(!area)return;
 const txt=AUTH[lang()];
 area.querySelectorAll('[data-auth-action="login"]').forEach(el=>{if(el.textContent!==txt)el.textContent=txt;});
}
function applyLang(){
 const L=lang();
 document.documentElement.lang=L==='zh'?'zh-CN':'en';document.title=T('docTitle');
 document.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=T(el.getAttribute('data-i18n'));});
 document.querySelectorAll('[data-i18n-aria]').forEach(el=>{el.setAttribute('aria-label',T(el.getAttribute('data-i18n-aria')));});
 applyAuth();renderLevels();
 if(inPlay){render();if(helpOpen)helpHtml();if(endOpen){renderEnd();}}
}
window.addEventListener('storage',e=>{if(e.key==='playmini_lang')applyLang();});
(function(){const area=document.querySelector('.auth-area');if(area)new MutationObserver(applyAuth).observe(area,{childList:true,subtree:true,characterData:true});})();
['6','5','4','3','2','1','0'].forEach(n=>{const i=new Image();i.src='images/flower-'+n+'.webp';});
buildKeys();
applyLang();
