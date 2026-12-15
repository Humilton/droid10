(function(){
'use strict';
const LANG_KEY='playmini_lang',PKEY='memory-match-progress-v1',OLDKEY='memory-match-best',AKEY='memory-match-audio';
const $=id=>document.getElementById(id);
const qa=s=>Array.prototype.slice.call(document.querySelectorAll(s));
function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,String(v));}catch(e){}}
function getLang(){return lsGet(LANG_KEY)==='zh'?'zh':'en';}

/* ---------- i18n：全部可见文字中英对照 ---------- */
const I18N={
 en:{
  pageTitle:'Memory Match — PlayMini',metaDesc:'Play Memory Match: find all matching pairs across 50 levels.',
  title:'Memory Match',back:'‹ All games',endless:'Endless Mode',endlessShort:'Endless',
  lvTitle:'Level {n} · {name}',pauseTxt:'Pause',soundAria:'Sound on/off',muteOn:'Sound',muteOff:'Muted',
  moves:'Moves',pairsL:'Pairs',bestMoves:'Best moves',bestBoards:'Best boards',
  hint:'Hint',shuffle:'Shuffle',left:'{n} left',
  goalLevel:'Goal: match all {p} pairs · par {par} moves = 3 stars',goalEndless:'Board {n} · {p} pairs · keep going!',
  tip:'Tap a card to flip · Arrow keys move, Enter flips · Consecutive matches build a combo bonus',
  combo:'Combo ×{n}',boardLabel:'Memory Match board',card:'Card',
  howTitle:'How to play',how1:'Tap or click a card to flip it, then flip a second card.',
  how2:'Matching cards stay open. Find all {p} pairs on this {s} board to win.',
  how3:'Keyboard: arrow keys move the highlight, Enter flips the card.',
  how4:'Fewer moves is better. Two flipped cards count as one move.',
  how5:'Best (fewest) moves per level are saved in your browser.',
  paused:'Paused',resume:'Resume',restart:'Restart',backLevels:'Back to Levels',endRun:'End Run',music:'Music',sound:'Sound',close:'Close',
  winTitle:'Level Cleared!',movesLine:'Moves {m}',parLine:'Par {p}',bestLine:'Best {b} moves',newBest:'New best!',
  maxCombo:'Best combo ×{n}',score:'Score {s}',coinsGain:'+{n} coins',next:'Next Level',allClear:'All levels cleared!',
  endTitle:'Run over',boardsCleared:'Boards cleared: {n}',totalMoves:'Total moves: {n}',endBest:'Best record: {n} boards',playAgain:'Play Again',
  boardClear:'Board cleared!',pairsSpec:'{p} pairs · {s}',bestCard:'Best {m} moves',range:'Levels {a}–{b}',
  lockedA:'Locked',
  tiers:['First Flips','Garden Pairs','Steady Memory','Sharp Eyes','Bigger Board','Farm Friends','Deep Memory','Master Matcher','Brain Gym','Memory Legend'],
  lv:['First Flip','Lucky Pair','Morning Dew','Hello Barn','Little Steps',
   'Daisy Lane','Bee Buzz','Tulip Row','Mud Puddle','Garden Gate',
   'Calm Pond','Stone Wall','Quiet Meadow','Slow Sunrise','Hay Bale Hill',
   'Sparrow Watch','Dewdrop Spot','Fox Peek','Keen Corner','Hawk Hill',
   'Wide Pasture','Long Fence','Big Barn Floor','Orchard Rows','Broad Field',
   'Cow Meets Pig','Duck Parade','Henhouse Gossip','Sheep Counting','Pony Ride',
   'Root Cellar','Old Well','Hidden Burrow','Moonlit Barn','Deep Hollow',
   'Harvest Fair','Ribbon Rush','Scarecrow Pride','Pie Contest','Grand Prize',
   'Warm-Up Barn','Stretch Field','Sprint Sprout','Balance Beam','Twist and Turn',
   'Golden Barn','Star Meadow','Elder Oak','Sunflower Crown','Memory Legend'],
  ani:['Cow','Pig','Chicken','Duck','Sheep','Horse','Goat','Rabbit','Carrot','Corn','Tomato','Apple','Strawberry','Pumpkin','Sunflower']
 },
 zh:{
  pageTitle:'记忆翻牌 — PlayMini',metaDesc:'玩记忆翻牌：50 个关卡，找出所有相同的配对。手机和电脑都能玩。',
  title:'记忆翻牌',back:'‹ 全部游戏',endless:'无尽模式',endlessShort:'无尽模式',
  lvTitle:'第 {n} 关 · {name}',pauseTxt:'暂停',soundAria:'声音开关',muteOn:'声音',muteOff:'静音',
  moves:'步数',pairsL:'配对',bestMoves:'最少步数',bestBoards:'最高棋盘数',
  hint:'提示',shuffle:'洗牌',left:'剩 {n} 次',
  goalLevel:'目标：翻出全部 {p} 对 · {par} 步内得 3 星',goalEndless:'第 {n} 块棋盘 · {p} 对 · 继续加油！',
  tip:'点牌翻开 · 方向键移动高亮、回车翻牌 · 连续配对有 combo 加分',
  combo:'连击 ×{n}',boardLabel:'记忆翻牌棋盘',card:'牌',
  howTitle:'玩法',how1:'点一下卡片翻开，再翻第二张。',
  how2:'相同的卡片会保持翻开，找出这块 {s} 棋盘上全部 {p} 对就赢了。',
  how3:'键盘：方向键移动高亮，回车键翻牌。',how4:'步数越少越好，翻两张牌算一步。',
  how5:'每关最少步数保存在浏览器里。',
  paused:'已暂停',resume:'继续',restart:'重新开始',backLevels:'返回关卡',endRun:'结束本局',music:'音乐',sound:'音效',close:'关闭',
  winTitle:'过关！',movesLine:'步数 {m}',parLine:'标准 {p} 步',bestLine:'最少 {b} 步',newBest:'新纪录！',
  maxCombo:'最高连击 ×{n}',score:'得分 {s}',coinsGain:'+{n} 金币',next:'下一关',allClear:'全部通关！',
  endTitle:'本局结束',boardsCleared:'清掉棋盘：{n} 块',totalMoves:'总步数：{n}',endBest:'最高纪录：{n} 块',playAgain:'再玩一次',
  boardClear:'棋盘清空！',pairsSpec:'{p} 对 · {s}',bestCard:'最少 {m} 步',range:'第 {a}–{b} 关',
  lockedA:'未解锁',
  tiers:['初翻牌','花园配对','稳扎稳打','火眼金睛','更大棋盘','农场伙伴','记忆深潜','配对大师','脑力体操','记忆传奇'],
  lv:['第一次翻牌','开门红','清晨露珠','你好谷仓','小小一步',
   '雏菊小径','蜜蜂嗡嗡','郁金香田','泥水坑','花园小门',
   '平静池塘','石头矮墙','安静草甸','缓缓日出','草垛山坡',
   '麻雀守望','露珠寻踪','狐狸偷看','敏锐墙角','鹰丘',
   '宽阔牧场','长长篱笆','大谷仓地板','果园成行','辽阔田野',
   '牛遇小猪','鸭子大游行','鸡舍闲话','数绵羊','小马骑行',
   '地窖','老水井','隐秘兔洞','月夜谷仓','幽深树洞',
   '丰收集市','彩带竞逐','稻草人的骄傲','馅饼大赛','头奖',
   '谷仓热身','田野拉伸','嫩芽冲刺','平衡木','转转乐',
   '金色谷仓','星光草甸','古老橡树','向日葵花冠','记忆传奇'],
  ani:['奶牛','小猪','小鸡','小鸭','绵羊','小马','山羊','小兔','胡萝卜','玉米','番茄','苹果','草莓','南瓜','向日葵']
 }
};
function T(k,o){let s=I18N[getLang()][k];if(typeof s!=='string')return s;if(o)for(const x in o)s=s.split('{'+x+'}').join(o[x]);return s;}

/* auth.js 渲染的按钮文字：[中文, 英文] */
const AUTH=[['登录','Log in'],['注册','Sign up'],['退出','Log out']];
function applyAuth(l){
 const root=document.querySelector('.auth-area');if(!root)return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null);let n;
 while((n=w.nextNode())){const tx=n.nodeValue.trim();if(!tx)continue;
  for(let j=0;j<AUTH.length;j++){const p=AUTH[j];
   if(tx===p[0]||tx===p[1]){const tg=l==='zh'?p[0]:p[1];if(tx!==tg)n.nodeValue=n.nodeValue.replace(tx,tg);break;}}}
}

/* ---------- 数据 ---------- */
const IMGS=['cow','pig','chicken','duck','sheep','horse','goat','rabbit','carrot','corn','tomato','apple','strawberry','pumpkin','sunflower'];
const TIERS=[[6,12],[6,10],[8,16],[8,14],[10,20],[10,18],[12,24],[12,22],[15,30],[15,28]]; /* [对数, par] */
const DIMS={6:[3,4],8:[4,4],10:[4,5],12:[4,6],14:[4,7],15:[5,6]}; /* [列, 行]，竖版 */
const DL={6:'3×4',8:'4×4',10:'5×4',12:'6×4',14:'7×4',15:'6×5'};
const HINT_COST=10,HINT_MAX=3,SHUF_COST=15,SHUF_MAX=2;
const tierOf=n=>Math.floor((n-1)/5);

/* ---------- 进度 ---------- */
function loadP(){
 let p=null;try{p=JSON.parse(lsGet(PKEY));}catch(e){}
 if(!p||typeof p!=='object'){
  p={unlocked:1,stars:{},bestMoves:{},coins:0,endlessBest:0};
  const o=lsGet(OLDKEY),v=Number(o);
  if(o!==null&&o!==''&&isFinite(v)&&v>0)p.bestMoves[1]=v; /* 旧键 → 第 1 关最少步数，之后只用新键 */
  lsSet(PKEY,JSON.stringify(p));
 }
 p.unlocked=Math.min(50,Math.max(1,Number(p.unlocked)||1));
 p.stars=(p.stars&&typeof p.stars==='object')?p.stars:{};
 p.bestMoves=(p.bestMoves&&typeof p.bestMoves==='object')?p.bestMoves:{};
 p.coins=Math.max(0,Number(p.coins)||0);p.endlessBest=Math.max(0,Number(p.endlessBest)||0);
 return p;
}
const P=loadP();
function saveP(){lsSet(PKEY,JSON.stringify(P));}

/* ---------- 音频（共享库，不合成） ---------- */
const AB='/shared/audio/',SFXN=['ui_tap','ui_back','tile_select','match_success','match_fail','shuffle','combo','settle','collision'];
const sfxBase={};let bgm=null,gestured=false;
const A={music:true,sound:true};
try{const a=JSON.parse(lsGet(AKEY));if(a){A.music=a.music!==false;A.sound=a.sound!==false;}}catch(e){}
function saveA(){lsSet(AKEY,JSON.stringify(A));}
try{SFXN.forEach(n=>{const a=new Audio(AB+n+'.mp3');a.preload='auto';sfxBase[n]=a;});bgm=new Audio(AB+'bgm.mp3');bgm.loop=true;bgm.volume=.3;}catch(e){}
function sfx(n){if(!A.sound||!sfxBase[n])return;try{const a=sfxBase[n].cloneNode();a.volume=.7;const p=a.play();if(p&&p.catch)p.catch(()=>{});}catch(e){}}
function musicSync(){if(!bgm)return;try{if(A.music&&gestured&&!document.hidden){const p=bgm.play();if(p&&p.catch)p.catch(()=>{});}else bgm.pause();}catch(e){}}
function firstGesture(){if(gestured)return;gestured=true;musicSync();}
['pointerdown','keydown','touchstart'].forEach(ev=>document.addEventListener(ev,firstGesture,{passive:true}));
document.addEventListener('visibilitychange',musicSync);
function audioUI(){
 const on=A.music||A.sound;
 $('icOn').classList.toggle('hide',!on);$('icOff').classList.toggle('hide',on);
 $('muteTxt').textContent=on?T('muteOn'):T('muteOff');
 $('swMusic').setAttribute('aria-checked',A.music);$('swSound').setAttribute('aria-checked',A.sound);
}

/* ---------- 状态 ---------- */
let G=null,R=null,state='idle',paused=false,gen=0,modalAt=0,hintTimer=0,cardEls=[],swipeAt=0,lastLv=1;
const board=$('board');
function shuf(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t;}return a;}
function ico(src,fb,cls){return '<img class="ico '+(cls||'')+'" src="images/ui/'+src+'.webp" alt="" data-fb="'+fb+'">';}
function updCoins(){qa('.coin .cn').forEach(e=>{e.textContent=P.coins;});}
function showScreen(s){$('lvScreen').classList.toggle('hide',s!=='levels');$('gmScreen').classList.toggle('hide',s!=='game');document.body.classList.toggle('ingame',s==='game');}
function showOv(el){modalAt=Date.now();el.classList.remove('hide');}
function closeOv(){['pauseOv','helpOv','resOv'].forEach(i=>$(i).classList.add('hide'));$('fx').innerHTML='';}
function toast(t){const e=$('toast');e.textContent=t;e.classList.remove('hide');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.add('hide'),1200);}

/* ---------- 关卡页 ---------- */
function renderLevels(){
 let h='';
 for(let ti=0;ti<10;ti++){
  const a=ti*5+1,b=a+4,dc=ti<3?'d1':(ti<7?'d2':'d3'),tp=TIERS[ti];
  h+='<div class="tier '+dc+' halo"><span>'+(ti+1)+' · '+T('tiers')[ti]+'</span><i>'+T('range',{a:a,b:b})+'</i></div><div class="lvs">';
  for(let n=a;n<=b;n++){
   const lock=n>P.unlocked,s=P.stars[n]||0,bm=P.bestMoves[n],nm=T('lv')[n-1];
   h+='<button type="button" class="lv '+dc+'" data-act="lv" data-lv="'+n+'"'+(lock?' disabled':'')+' aria-label="'+T('lvTitle',{n:n,name:nm})+(lock?' – '+T('lockedA'):'')+'">'
    +'<span class="num">'+n+'</span><span class="nm"><span>'+nm+'</span></span>'
    +'<span class="stars">'+(lock?ico('lock','×',''):ico('star','★',s>=1?'':'off')+ico('star','★',s>=2?'':'off')+ico('star','★',s>=3?'':'off'))+'</span>'
    +'<span class="bst">'+(bm?T('bestCard',{m:bm}):'&nbsp;')+'</span><span class="sp">'+T('pairsSpec',{p:tp[0],s:DL[tp[0]]})+'</span></button>';
  }
  h+='</div>';
 }
 $('lvMap').innerHTML=h;
}
function goLevels(){
 sfx('ui_back');gen++;closeOv();paused=false;state='idle';showScreen('levels');renderLevels();updCoins();
 const el=document.querySelector('.lv[data-lv="'+Math.min(lastLv,P.unlocked)+'"]');
 if(el&&el.scrollIntoView)try{el.scrollIntoView({block:'center'});}catch(e){}
}

/* ---------- 开局 ---------- */
function newG(mode){gen++;clearHint();return {mode:mode,lv:0,par:0,pairs:6,cols:3,rows:4,cards:[],first:null,lock:false,moves:0,matched:0,combo:0,maxCombo:0,score:0,
 hintsUsed:0,shufflesUsed:0,boards:0,startBest:P.endlessBest,focus:0,kb:false};}
function startLevel(n){
 n=Math.max(1,Math.min(50,n));lastLv=n;closeOv();paused=false;G=newG('level');G.lv=n;G.par=TIERS[tierOf(n)][1];
 state='playing';showScreen('game');deal(TIERS[tierOf(n)][0]);setTitle();requestAnimationFrame(fit);
}
function startEndless(){
 closeOv();paused=false;G=newG('endless');state='playing';showScreen('game');deal(6);setTitle();requestAnimationFrame(fit);
}
function restart(){if(!G)return;if(G.mode==='level')startLevel(G.lv);else startEndless();}
function deal(pairs){
 const d=DIMS[pairs];G.pairs=pairs;G.cols=d[0];G.rows=d[1];
 const vals=[];for(let i=0;i<pairs;i++)vals.push(i,i);shuf(vals);
 G.cards=vals.map(v=>({v:v,open:false,done:false}));G.first=null;G.lock=false;G.matched=0;G.combo=0;G.focus=0;
 clearHint();buildBoard();updHud();updGoal();updItems();
 $('how2').textContent=T('how2',{p:G.pairs,s:DL[G.pairs]});
}
function buildBoard(){
 board.innerHTML='';cardEls=[];
 board.style.gridTemplateColumns='repeat('+G.cols+',var(--cs,60px))';
 G.cards.forEach((c,i)=>{
  const b=document.createElement('button');b.type='button';b.className='card';b.tabIndex=-1;b.dataset.i=i;b.setAttribute('aria-label',T('card'));
  b.innerHTML='<span class="in"><span class="face bk"><img class="cimg" src="images/cardback.webp" alt=""></span>'
   +'<span class="face fr" data-fb="'+T('ani')[c.v].charAt(0)+'"><img class="cimg" src="images/'+IMGS[c.v]+'.webp" alt=""></span></span>';
  board.appendChild(b);cardEls.push(b);
 });
 fit();
}
function fit(){
 if(!G)return;const a=$('boardArea'),w=a.clientWidth,h=a.clientHeight;if(!w||!h)return;
 const gap=G.pairs>=12?6:8,pad=8;
 const cs=Math.max(28,Math.floor(Math.min((w-2*pad-(G.cols-1)*gap)/G.cols,(h-2*pad-(G.rows-1)*gap)/G.rows,128)));
 board.style.setProperty('--cs',cs+'px');board.style.setProperty('--gap',gap+'px');
}
window.addEventListener('resize',fit);window.addEventListener('orientationchange',()=>setTimeout(fit,200));
function setTitle(){if(!G)return;$('gTitle').textContent=G.mode==='level'?T('lvTitle',{n:G.lv,name:T('lv')[G.lv-1]}):T('endlessShort');}
function updGoal(){if(!G)return;$('goal').textContent=G.mode==='level'?T('goalLevel',{p:G.pairs,par:G.par}):T('goalEndless',{n:G.boards+1,p:G.pairs});}
function updHud(){
 if(!G)return;$('mv').textContent=G.moves;$('pr').textContent=G.matched+'/'+G.pairs;
 if(G.mode==='level'){$('bestL').textContent=T('bestMoves');$('bs').textContent=P.bestMoves[G.lv]||'–';}
 else{$('bestL').textContent=T('bestBoards');$('bs').textContent=P.endlessBest||'–';}
}
function updCard(i){
 const c=G.cards[i],el=cardEls[i];if(!el)return;
 el.classList.toggle('open',c.open||c.done);el.classList.toggle('done',c.done);
 el.setAttribute('aria-label',(c.open||c.done)?T('ani')[c.v]:T('card'));
}
function setFace(i){
 const f=cardEls[i].querySelector('.fr'),im=f.querySelector('img'),v=G.cards[i].v;
 f.dataset.fb=T('ani')[v].charAt(0);f.classList.remove('noimg');im.style.display='';im.src='images/'+IMGS[v]+'.webp';
}
function updFocus(){cardEls.forEach((el,i)=>el.classList.toggle('kf',!!(G&&G.kb&&i===G.focus&&state==='playing'&&!paused)));}

/* ---------- 翻牌 ---------- */
function floatAt(el,text,cls,dyK){
 const r=el.getBoundingClientRect(),d=document.createElement('div');
 d.className='fl '+cls;d.textContent=text;d.style.left=(r.left+r.width/2)+'px';d.style.top=(r.top+r.height/2+(dyK||0)*r.height)+'px';
 $('fx').appendChild(d);setTimeout(()=>{if(d.parentNode)d.remove();},1000);
}
function flip(i){
 if(!G||state!=='playing'||paused||G.lock)return;const c=G.cards[i];if(!c||c.open||c.done)return;
 const g=gen;sfx('tile_select');c.open=true;G.focus=i;updCard(i);
 if(G.first===null){G.first=i;return;}
 const a=G.first;G.first=null;G.moves++;G.lock=true;updHud();
 if(G.cards[a].v===c.v){
  G.combo++;if(G.combo>G.maxCombo)G.maxCombo=G.combo;const pts=10*G.combo;G.score+=pts;const cb=G.combo;
  setTimeout(()=>{
   if(g!==gen)return;
   [a,i].forEach(x=>{G.cards[x].done=true;updCard(x);cardEls[x].classList.add('pop');});
   setTimeout(()=>{[a,i].forEach(x=>{if(cardEls[x])cardEls[x].classList.remove('pop');});},600);
   sfx(cb>=2?'combo':'match_success');
   floatAt(cardEls[i],'+'+pts,'',0);
   if(cb>=2)floatAt(cardEls[i],T('combo',{n:cb}),'cb',-.75);
   G.matched++;G.lock=false;updHud();updItems();
   if(G.matched===G.pairs){G.lock=true;setTimeout(()=>onCleared(g),700);}
  },430);
 }else{
  G.combo=0;
  setTimeout(()=>{if(g!==gen)return;sfx('match_fail');[a,i].forEach(x=>cardEls[x].classList.add('shake'));},430);
  setTimeout(()=>{if(g!==gen)return;[a,i].forEach(x=>{G.cards[x].open=false;updCard(x);cardEls[x].classList.remove('shake');});G.lock=false;updItems();},800);
 }
 updItems();
}
function onCleared(g){
 if(g!==gen)return;
 if(paused){setTimeout(()=>onCleared(g),300);return;}
 if(G.mode==='level')finishLevel();else nextBoard();
}
function nextBoard(){
 const g=gen;G.boards++;if(G.boards>P.endlessBest){P.endlessBest=G.boards;saveP();}
 sfx('settle');toast(T('boardClear'));updHud();
 setTimeout(()=>{if(g!==gen)return;deal(Math.min(15,G.pairs+2));fit();},900);
}
function finishLevel(){
 state='over';const lv=G.lv,par=G.par,m=G.moves,stars=m<=par?3:(m<=par*1.5?2:1);
 const pb=P.bestMoves[lv],nb=(pb===undefined||m<pb);
 if(nb)P.bestMoves[lv]=m;
 P.stars[lv]=Math.max(P.stars[lv]||0,stars);P.unlocked=Math.max(P.unlocked,Math.min(50,lv+1));
 const coins=10+5*stars;P.coins+=coins;saveP();updCoins();updHud();
 if(window.PlayMiniProgress)PlayMiniProgress.reportLevel('memory-match',lv);
 R={type:'win',lv:lv,m:m,par:par,stars:stars,nb:nb,best:P.bestMoves[lv],combo:G.maxCombo,coins:coins,score:G.score};
 showResult();
}
function endRun(){
 if(!G||G.mode!=='endless')return;sfx('ui_tap');gen++;state='over';paused=false;$('pauseOv').classList.add('hide');
 R={type:'endless',boards:G.boards,moves:G.moves,best:P.endlessBest,nb:G.boards>0&&G.boards>G.startBest};showResult();
}

/* ---------- 结算 ---------- */
function showResult(){showOv($('resOv'));renderRes(true);sfx('settle');if(R.type==='win')confetti();}
function renderRes(anim){
 if(!R)return;let h='';
 if(R.type==='win'){
  h='<div class="rt">'+T('winTitle')+'</div><div class="rn">'+T('lvTitle',{n:R.lv,name:T('lv')[R.lv-1]})+'</div>'
   +'<div class="rs">'+[0,1,2].map(i=>ico('star','★','rsi'+((!anim&&i<R.stars)?' lit':''))).join('')+'</div>'
   +'<div class="rl">'+T('movesLine',{m:R.m})+' · '+T('parLine',{p:R.par})+'</div>'
   +'<div class="rl">'+T('bestLine',{b:R.best})+(R.nb?' <span class="nbdg">'+T('newBest')+'</span>':'')+'</div>'
   +'<div class="rl">'+T('maxCombo',{n:R.combo})+' · '+T('score',{s:R.score})+'</div>'
   +'<div class="rc">'+ico('coin','$','')+'<span>'+T('coinsGain',{n:R.coins})+'</span></div>'
   +(R.lv<50?'<button type="button" class="btn gold" data-act="next">'+T('next')+'</button>':'<div class="rl">'+T('allClear')+'</div>')
   +'<button type="button" class="btn wh" data-act="levels">'+T('backLevels')+'</button>';
 }else{
  h='<div class="rt">'+T('endTitle')+'</div>'
   +'<div class="rs">'+ico('trophy','','')+'</div>'
   +'<div class="rl">'+T('boardsCleared',{n:R.boards})+'</div><div class="rl">'+T('totalMoves',{n:R.moves})+'</div>'
   +'<div class="rl">'+T('endBest',{n:R.best})+(R.nb?' <span class="nbdg">'+T('newBest')+'</span>':'')+'</div>'
   +'<button type="button" class="btn gold" data-act="again">'+T('playAgain')+'</button>'
   +'<button type="button" class="btn wh" data-act="levels">'+T('backLevels')+'</button>';
 }
 $('resBody').innerHTML=h;
 if(anim&&R.type==='win'){for(let i=0;i<R.stars;i++)(function(k){setTimeout(()=>{const e=qa('#resBody .rsi')[k];if(e){e.classList.add('lit');sfx('tile_select');}},500+k*400);})(i);}
 if(R.type==='endless')qa('#resBody .rs .ico').forEach(e=>{e.style.width='64px';e.style.height='64px';});
}
function confetti(){
 const cs=['#ffd24a','#ffc933','#9fcf8f','#ff7a45','#fffdf5','#c3dccd'],fx=$('fx');
 for(let i=0;i<46;i++){const d=document.createElement('div');d.className='cf';
  d.style.left=(Math.random()*100)+'%';d.style.background=cs[i%cs.length];d.style.width=(6+Math.random()*6)+'px';d.style.height=(9+Math.random()*8)+'px';
  d.style.animationDuration=(2.2+Math.random()*1.8)+'s';d.style.animationDelay=(Math.random()*.8)+'s';fx.appendChild(d);
  setTimeout(()=>{if(d.parentNode)d.remove();},5200);}
}

/* ---------- 道具 ---------- */
function clearHint(){clearTimeout(hintTimer);cardEls.forEach(e=>e.classList.remove('hint'));}
function canHint(){return !!G&&state==='playing'&&!paused&&G.hintsUsed<HINT_MAX&&P.coins>=HINT_COST&&G.matched<G.pairs&&!G.cards.every(c=>c.done);}
function faceDown(){const r=[];G.cards.forEach((c,i)=>{if(!c.open&&!c.done)r.push(i);});return r;}
function canShuffle(){
 if(!G||state!=='playing'||paused||G.shufflesUsed>=SHUF_MAX||P.coins<SHUF_COST)return false;
 const f=faceDown();if(f.length<2)return false;const v=G.cards[f[0]].v;return f.some(i=>G.cards[i].v!==v);
}
function updItems(){
 if(!G)return;const hl=HINT_MAX-G.hintsUsed,sl=SHUF_MAX-G.shufflesUsed;
 $('hintBtn').disabled=!canHint();$('shufBtn').disabled=!canShuffle();
 $('hintBtn').classList.toggle('poor',P.coins<HINT_COST||hl<=0);$('shufBtn').classList.toggle('poor',P.coins<SHUF_COST||sl<=0);
 $('hintLeft').textContent='· '+T('left',{n:hl});$('shufLeft').textContent='· '+T('left',{n:sl});
}
function doHint(){
 if(!canHint())return;let v;
 if(G.first!==null)v=G.cards[G.first].v;
 else{const vs=[];G.cards.forEach(c=>{if(!c.done&&vs.indexOf(c.v)<0)vs.push(c.v);});v=vs[Math.floor(Math.random()*vs.length)];}
 clearHint();P.coins-=HINT_COST;G.hintsUsed++;saveP();updCoins();sfx('ui_tap');
 G.cards.forEach((c,i)=>{if(c.v===v&&!c.done)cardEls[i].classList.add('hint');});
 const g=gen;hintTimer=setTimeout(()=>{if(g===gen)clearHint();},2000);updItems();
}
function doShuffle(){
 if(!canShuffle())return;
 const idx=faceDown(),old=idx.map(i=>G.cards[i].v);let nw=old.slice();
 for(let k=0;k<12;k++){nw=shuf(old.slice());if(nw.some((v,j)=>v!==old[j]))break;}
 clearHint();P.coins-=SHUF_COST;G.shufflesUsed++;saveP();updCoins();
 idx.forEach((i,j)=>{G.cards[i].v=nw[j];setFace(i);cardEls[i].classList.add('wob');});
 sfx('shuffle');setTimeout(()=>{idx.forEach(i=>{if(cardEls[i])cardEls[i].classList.remove('wob');});},600);updItems();
}

/* ---------- 暂停 / 帮助 ---------- */
function openPause(){if(state!=='playing'||paused)return;paused=true;$('endBtn').classList.toggle('hide',!(G&&G.mode==='endless'));showOv($('pauseOv'));updFocus();}
function openHelp(){if(state!=='playing')return;paused=true;$('pauseOv').classList.add('hide');showOv($('helpOv'));updFocus();}
function resume(){paused=false;$('pauseOv').classList.add('hide');$('helpOv').classList.add('hide');updItems();}

/* ---------- 动作分发（弹窗按钮带 250ms 守卫） ---------- */
function act(a,b){
 switch(a){
  case 'lv':sfx('ui_tap');startLevel(Number(b.dataset.lv));break;
  case 'endless':sfx('ui_tap');startEndless();break;
  case 'pause':sfx('ui_tap');openPause();break;
  case 'help':sfx('ui_tap');openHelp();break;
  case 'resume':sfx('ui_tap');resume();break;
  case 'restart':sfx('ui_tap');restart();break;
  case 'levels':goLevels();break;
  case 'end':endRun();break;
  case 'next':sfx('ui_tap');if(R)startLevel(R.lv+1);break;
  case 'again':sfx('ui_tap');startEndless();break;
  case 'hint':doHint();break;
  case 'shuffle':doShuffle();break;
  case 'mute':{const on=A.music||A.sound;A.music=A.sound=!on;saveA();audioUI();musicSync();if(A.sound)sfx('ui_tap');break;}
  case 'music':A.music=!A.music;saveA();audioUI();musicSync();sfx('ui_tap');break;
  case 'sound':A.sound=!A.sound;saveA();audioUI();sfx('ui_tap');break;
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest&&e.target.closest('[data-act]');if(!b)return;
 if(b.closest('.ov')&&Date.now()-modalAt<250)return;
 act(b.dataset.act,b);
});

/* ---------- 棋盘输入：点击、滑动吞 click、键盘 ---------- */
let pd=null;
board.addEventListener('pointerdown',e=>{pd={x:e.clientX,y:e.clientY};},{passive:true});
board.addEventListener('pointermove',e=>{if(pd&&Math.hypot(e.clientX-pd.x,e.clientY-pd.y)>12)swipeAt=Date.now();},{passive:true});
board.addEventListener('pointerup',e=>{if(pd&&Math.hypot(e.clientX-pd.x,e.clientY-pd.y)>12)swipeAt=Date.now();pd=null;},{passive:true});
board.addEventListener('pointercancel',()=>{pd=null;},{passive:true});
board.addEventListener('click',e=>{
 if(Date.now()-swipeAt<400)return;
 const c=e.target.closest('.card');if(!c||!G)return;
 G.kb=false;updFocus();flip(Number(c.dataset.i));c.blur();
});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if($('gmScreen').classList.contains('hide'))return;
 const k=e.key,tg=e.target,isBtn=tg&&tg.tagName==='BUTTON'&&!(tg.classList&&tg.classList.contains('card'));
 const resOpen=!$('resOv').classList.contains('hide');
 if(k==='Escape'){if(resOpen)return;e.preventDefault();if(paused)resume();else openPause();return;}
 if(resOpen)return;
 if(paused){if((k===' '||k==='Enter')&&!isBtn){e.preventDefault();resume();}return;}
 if(state!=='playing'||!G)return;
 if(k===' '){e.preventDefault();openPause();return;}
 let mv=true,c=G.focus%G.cols,r=Math.floor(G.focus/G.cols);
 if(k==='ArrowRight')c=(c+1)%G.cols;else if(k==='ArrowLeft')c=(c+G.cols-1)%G.cols;
 else if(k==='ArrowDown')r=(r+1)%G.rows;else if(k==='ArrowUp')r=(r+G.rows-1)%G.rows;else mv=false;
 if(mv){e.preventDefault();G.focus=r*G.cols+c;G.kb=true;updFocus();return;}
 if(k==='Enter'&&!isBtn){e.preventDefault();G.kb=true;flip(G.focus);updFocus();}
});
document.addEventListener('keyup',e=>{if(e.key===' '&&!$('gmScreen').classList.contains('hide'))e.preventDefault();});

/* ---------- 图片兜底 ---------- */
function imgFail(img){
 if(!img||img.tagName!=='IMG')return;
 if(img.classList.contains('cimg')){img.style.display='none';if(img.parentNode)img.parentNode.classList.add('noimg');return;}
 if(img.classList.contains('ico')){
  const p=img.parentNode;if(!p)return;
  if(p.querySelector(':scope>.fbt')){p.classList.add('noimg');img.style.display='none';return;}
  const sp=document.createElement('span');sp.className='fbi '+img.className.replace('ico','').trim();sp.textContent=img.getAttribute('data-fb')||'';img.replaceWith(sp);
 }
}
document.addEventListener('error',e=>imgFail(e.target),true);

/* ---------- 语言 ---------- */
function refreshDyn(){
 renderLevels();audioUI();updCoins();
 if(G){setTitle();updGoal();updHud();updItems();
  $('how2').textContent=T('how2',{p:G.pairs,s:DL[G.pairs]});
  G.cards.forEach((c,i)=>{updCard(i);const f=cardEls[i]&&cardEls[i].querySelector('.fr');if(f)f.dataset.fb=T('ani')[c.v].charAt(0);});
 }else $('how2').textContent=T('how2',{p:6,s:'3×4'});
 if(!$('resOv').classList.contains('hide'))renderRes(false);
}
function applyLang(){
 const l=getLang(),d=I18N[l];
 document.documentElement.lang=l==='zh'?'zh-CN':'en';document.title=d.pageTitle;
 const m=document.querySelector('meta[name="description"]');if(m)m.setAttribute('content',d.metaDesc);
 qa('[data-i18n]').forEach(el=>{const v=d[el.getAttribute('data-i18n')];if(typeof v==='string')el.textContent=v;});
 qa('[data-i18n-aria]').forEach(el=>{const v=d[el.getAttribute('data-i18n-aria')];if(typeof v==='string')el.setAttribute('aria-label',v);});
 applyAuth(l);refreshDyn();
}

/* ---------- 初始化：第一屏就是关卡页 ---------- */
function syncProgressFromServer(){
 if(!window.PlayMiniProgress)return;
 try{
  const p=PlayMiniProgress.getLevel('memory-match');
  if(p&&typeof p.then==='function'){
   p.then(function(res){
    if(res&&res.ok){
     /* server max_level = highest level cleared; local P.unlocked = highest playable (= cleared + 1) */
     const m=Math.min(50,Math.max(1,(Number(res.max_level)||0)+1));
     if(m>P.unlocked){P.unlocked=m;saveP();renderLevels();}
    }
   }).catch(function(){});
  }
 }catch(e){}
}
applyLang();showScreen('levels');syncProgressFromServer();
qa('img.ico').forEach(i=>{if(i.complete&&i.naturalWidth===0)imgFail(i);});
window.addEventListener('storage',e=>{if(e.key===LANG_KEY)applyLang();});
window.addEventListener('pageshow',e=>{if(e.persisted)applyLang();});
const authRoot=document.querySelector('.auth-area');
if(authRoot&&window.MutationObserver)new MutationObserver(()=>applyAuth(getLang())).observe(authRoot,{childList:true,subtree:true,characterData:true});
})();
