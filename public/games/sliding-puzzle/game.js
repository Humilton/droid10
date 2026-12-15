const $=id=>document.getElementById(id);
const board=$('board'),lvScreen=$('lvScreen'),plScreen=$('plScreen'),md=$('md'),mc=$('mc');
const PK='sliding-puzzle-progress-v1',AK='sliding-puzzle-audio-v1';
// ---------- i18n ----------
const L={
en:{title:'Sliding Puzzle',back:'‹ All games',endless:'Endless Mode',endlessTitle:'Endless',levelTitle:'Level {n} · {name}',moves:'Moves',best:'Best',bestN:'Best {n} moves',goalL:'Put 1–{m} in order, blank last',goalE:'Round {r} · put 1–15 in order, blank last',start:'Start',hint:'Hint',reshuffle:'Reshuffle',free:'Free',left:'{n} left',tip:'Tap or swipe a tile into the gap · arrow keys work too',paused:'Paused',resume:'Resume',restart:'Restart',backLv:'Back to Levels',music:'Music',sound:'Sound',on:'On',off:'Off',solved:'Solved!',newBest:'New best!',used:'Moves',reward:'Coins',next:'Next Level',again:'Play Again',endTitle:'Endless Result',solvedCnt:'Puzzles solved',totalMoves:'Total moves',bestSingle:'Best single puzzle',helpTitle:'How to play',h1:'Tap a tile next to the empty space to slide it in. Or swipe anywhere on the board: left slides in the tile on the right of the gap, right the tile on its left, up the tile below, down the tile above. Arrow keys work the same way.',h2:'Put the numbers in order with the empty space last. Fewer moves earn more stars: at or under par is 3 stars.',h3:'Hint costs 10 coins (up to 3 per level) and highlights a tile you can move. Reshuffle is free and restarts your move count.',h4:'Endless Mode: 4×4 puzzles that get harder every round. Pause and choose Back to Levels to see your result.',gotIt:'Got it',goalSmall:'{n}×{n} · {t} tiles',pauseAria:'Pause',muteAria:'Sound on/off',helpAria:'How to play',docTitle:'Sliding Puzzle — PlayMini',desc:'Play Sliding Puzzle: put the numbers in order.',
tier:['First Sprout','Tender Shoot','Garden Path','Blooming Field','Busy Bees','Harvest Sun','Windmill Turn','Harvest Moon','Ancient Oak','Puzzle Master'],
lv:['Seedling','Sprout','First Leaf','Morning Dew','Garden Gate','Little Fence','Sunny Patch','Ladybug','Butterfly','Honeybee','Clover Field','Daisy Chain','Wooden Bridge','Stream Stone','Berry Bush','Apple Tree','Pear Blossom','Peach Garden','Plum Rain','Wheat Sprout','Corn Row','Pumpkin Patch','Sunflower','Scarecrow','Windmill','Mill Stream','Hay Bale','Barn Door','Farm Cat','Farm Dog','Golden Wheat','Moonlit Barn','Autumn Leaf','Acorn','Old Oak','Forest Path','Pine Cone','Mushroom','Firefly','Starry Night','Snowflake','Winter Barn','Spring Thaw','Rainbow','Brook Song','Mountain View','Sunrise','Sunset Field','Dream Garden',"Master's Garden"]},
zh:{title:'滑块拼图',back:'‹ 全部游戏',endless:'无尽模式',endlessTitle:'无尽模式',levelTitle:'第 {n} 关 · {name}',moves:'步数',best:'最佳',bestN:'最少 {n} 步',goalL:'把 1–{m} 按顺序排好，空格在最后',goalE:'第 {r} 题 · 把 1–15 按顺序排好，空格在最后',start:'开始',hint:'提示',reshuffle:'重排',free:'免费',left:'剩 {n} 次',tip:'点按或滑动方块滑进空格 · 方向键同样可用',paused:'已暂停',resume:'继续',restart:'重新开始',backLv:'返回关卡',music:'音乐',sound:'音效',on:'开',off:'关',solved:'完成！',newBest:'新纪录！',used:'所用步数',reward:'金币奖励',next:'下一关',again:'再玩一次',endTitle:'无尽结算',solvedCnt:'解出题数',totalMoves:'总步数',bestSingle:'单题最少步数',helpTitle:'玩法说明',h1:'点按空格相邻的方块，把它滑进空格。也可在棋盘任意处滑动：左滑让空格右边的块滑进来，右滑是左边的块，上滑是下边的块，下滑是上边的块。方向键同样映射。',h2:'把数字按顺序排好，空格在最后。步数越少星星越多：不超过目标步数得 3 颗星。',h3:'提示 10 金币/次（每关最多 3 次），高亮一个可移动的方块；重排免费，步数清零重计。',h4:'无尽模式：4×4 棋盘连续解题，每轮更难。暂停后选“返回关卡”即可结算。',gotIt:'知道了',goalSmall:'{n}×{n} · {t} 块',pauseAria:'暂停',muteAria:'声音开关',helpAria:'玩法说明',docTitle:'滑块拼图 — PlayMini',desc:'玩滑块拼图：把数字按顺序排好。',
tier:['初芽','嫩苗','田间小径','花开田野','勤劳蜜蜂','丰收阳光','风车转动','丰收月','古橡树','拼图大师'],
lv:['小种子','小嫩芽','第一片叶','晨露','田园小门','小篱笆','阳光小块','小瓢虫','小蝴蝶','小蜜蜂','三叶草田','雏菊花环','小木桥','溪边石','浆果丛','苹果树','梨花','桃园','梅雨','麦苗','玉米行','南瓜地','向日葵','稻草人','小风车','磨坊溪','干草垛','谷仓门','农场猫','农场狗','金色麦浪','月下谷仓','秋叶','小橡子','老橡树','林间小路','小松果','小蘑菇','小萤火虫','星空夜','小雪花','冬日谷仓','春融','彩虹','溪流之歌','远山','日出','晚霞田野','梦幻花园','大师花园']}
};
const AUTH={en:'Log in',zh:'登录'};
function getLang(){let l='en';try{l=localStorage.getItem('playmini_lang')||'en';}catch(e){}return String(l).toLowerCase().indexOf('zh')===0?'zh':'en';}
let lang=getLang();
function T(k,p){let s=L[lang][k];if(s===undefined)s=L.en[k];if(s===undefined)s=k;if(p)for(const a in p)s=s.split('{'+a+'}').join(String(p[a]));return s;}
const img=(n,fb,cls)=>'<img src="images/ui/'+n+'.webp" data-fb="'+fb+'" alt=""'+(cls?' class="'+cls+'"':'')+'>';
document.addEventListener('error',e=>{const el=e.target;if(el&&el.tagName==='IMG'&&el.dataset.fb!==undefined){const s=document.createElement('span');s.className='fb '+(el.className||'');s.textContent=el.dataset.fb;el.replaceWith(s);}},true);

// ---------- progress / settings ----------
let P={unlocked:1,stars:{},bestMoves:{},coins:0,endlessBest:null};
function savePrg(){try{localStorage.setItem(PK,JSON.stringify(P));}catch(e){}}
try{const r=localStorage.getItem(PK);if(r){Object.assign(P,JSON.parse(r));}else{const b=parseInt(localStorage.getItem('sliding-puzzle-best'),10);if(b>0)P.endlessBest=b;savePrg();}}catch(e){}
let set={music:true,sound:true};
try{const r=JSON.parse(localStorage.getItem(AK));if(r)set={music:r.music!==false,sound:r.sound!==false};}catch(e){}
function coins(){document.querySelectorAll('.coinN').forEach(e=>{e.textContent=P.coins;});}

// ---------- audio (shared library) ----------
const DIR='/shared/audio/',A={},FILES={tap:'ui_tap.mp3',back:'ui_back.mp3',move:'tile_select.mp3',win:'match_success.mp3',fail:'match_fail.mp3',shuffle:'shuffle.mp3',settle:'settle.mp3'};
for(const k in FILES){try{A[k]=new Audio(DIR+FILES[k]);A[k].preload='auto';}catch(e){}}
let bgm=null,gestured=false;
try{bgm=new Audio(DIR+'bgm.mp3');bgm.loop=true;bgm.volume=.35;}catch(e){}
function sfx(k){if(!set.sound||!A[k])return;try{A[k].currentTime=0;const p=A[k].play();if(p&&p.catch)p.catch(()=>{});}catch(e){}}
function syncAudio(){
 try{localStorage.setItem(AK,JSON.stringify(set));}catch(e){}
 if(bgm){if(set.music&&gestured){const p=bgm.play();if(p&&p.catch)p.catch(()=>{});}else bgm.pause();}
 $('muteBtn').innerHTML=(set.music||set.sound)?img('sound-on','♪'):img('sound-off','×');
 updToggles();
}
['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,()=>{if(!gestured){gestured=true;syncAudio();}}));

// ---------- level config ----------
function cfg(n){const N=n<=10?3:n<=30?4:5;const par=n<=10?20+2*(n-1):n<=30?40+3*(n-11):80+4*(n-31);return{N,par};}
const nb=(b,N)=>{const x=b%N,y=Math.floor(b/N),o=[];if(x>0)o.push(b-1);if(x<N-1)o.push(b+1);if(y>0)o.push(b-N);if(y<N-1)o.push(b+N);return o;};

// ---------- game state ----------
const G={mode:'level',lvl:1,N:3,par:20,tiles:[],blank:0,moves:0,started:false,over:false,paused:false,hints:0,round:1,solved:0,total:0,els:{},token:0,enteredAt:0};
let modalKind=null,openedAt=0,starTimers=[],hintTimer=0,lastSwipe=0;

function buildLevels(){
 let h='';
 for(let t=0;t<10;t++){
  const c=cfg(t*5+1),k=t<2?1:t<6?2:3;
  h+='<div class="tier">'+L[lang].tier[t]+'<span>'+c.N+'×'+c.N+'</span></div><div class="grid">';
  for(let n=t*5+1;n<=t*5+5;n++){
   const ok=n<=P.unlocked,s=P.stars[n]||0,bm=P.bestMoves[n];
   const stars=[0,1,2].map(i=>img('star','★',i<s?'on':'')).join('');
   h+='<div class="lv c'+k+(ok?'':' lock')+'"'+(ok?' data-lv="'+n+'"':'')+'>'+(ok?'':img('lock','×','lk'))+'<b>'+n+'</b><div class="nm">'+L[lang].lv[n-1]+'</div><div class="st">'+stars+'</div><small>'+T('goalSmall',{n:c.N,t:c.N*c.N-1})+'</small><small>'+(bm?T('bestN',{n:bm}):'')+'</small></div>';
  }
  h+='</div>';
 }
 $('lvList').innerHTML=h;
}
function setTitle(){$('plTitle').textContent=G.mode==='endless'?T('endlessTitle'):T('levelTitle',{n:G.lvl,name:L[lang].lv[G.lvl-1]});}
function hud(){
 $('moves').textContent=G.moves;
 const b=G.mode==='endless'?P.endlessBest:P.bestMoves[G.lvl];$('best').textContent=b?b:'–';
 $('goal').textContent=G.mode==='endless'?T('goalE',{r:G.round}):T('goalL',{m:G.N*G.N-1});
 const afford=P.coins>=10&&G.hints<3;
 $('hintBtn').disabled=!afford||!G.started||G.over;
 $('hintPrice').className='price'+(afford?'':' bad');
 $('hintPrice').innerHTML=img('coin','●')+'10 · '+T('left',{n:Math.max(0,3-G.hints)});
 $('shufBtn').disabled=!G.started||G.over;
}
function buildBoard(){
 const N=G.N;board.innerHTML='';board.style.setProperty('--n',N);G.els={};
 for(let i=0;i<N*N;i++){const c=document.createElement('div');c.className='cell';board.appendChild(c);}
 for(let v=1;v<N*N;v++){
  const e=document.createElement('div');e.className='tile';e.style.width=e.style.height=(100/N)+'%';
  e.innerHTML='<div class="tf">'+v+'</div>';
  e.addEventListener('click',()=>tryMove(G.tiles.indexOf(v),true));
  board.appendChild(e);G.els[v]=e;
 }
}
function position(){
 const N=G.N;
 G.tiles.forEach((v,i)=>{if(!v)return;const e=G.els[v];e.style.transform='translate('+(i%N)*100+'%,'+Math.floor(i/N)*100+'%)';e.firstChild.classList.toggle('ok',v===i+1);});
}
const solvedNow=()=>G.tiles.every((v,i)=>i===G.N*G.N-1?v===0:v===i+1);
function newPuzzle(){
 const N=G.N,n=N*N;
 G.par=G.mode==='endless'?40+10*(G.round-1):cfg(G.lvl).par;
 do{
  G.tiles=[];for(let i=1;i<n;i++)G.tiles.push(i);G.tiles.push(0);G.blank=n-1;let prev=-1;
  for(let k=0;k<G.par;k++){ // legal random moves from the solved state: always solvable
   let o=nb(G.blank,N).filter(x=>x!==prev);if(!o.length)o=nb(G.blank,N);
   const m=o[Math.floor(Math.random()*o.length)];
   [G.tiles[G.blank],G.tiles[m]]=[G.tiles[m],G.tiles[G.blank]];prev=G.blank;G.blank=m;
  }
 }while(solvedNow());
 G.moves=0;G.over=false;clearHint();position();hud();
}
function enterPlay(mode,lvl){
 G.token++;G.mode=mode;G.lvl=lvl||1;G.N=mode==='endless'?4:cfg(G.lvl).N;G.round=1;G.solved=0;G.total=0;
 G.started=false;G.over=false;G.paused=false;G.hints=0;G.enteredAt=Date.now();G.moves=0;
 closeModal();buildBoard();
 G.tiles=[];for(let i=1;i<G.N*G.N;i++)G.tiles.push(i);G.tiles.push(0);G.blank=G.N*G.N-1;
 G.par=mode==='endless'?40:cfg(G.lvl).par;
 position();setTitle();hud();$('startOv').hidden=false;
 lvScreen.hidden=true;plScreen.hidden=false;
}
function goLevels(){G.token++;closeModal();G.started=false;plScreen.hidden=true;lvScreen.hidden=false;buildLevels();coins();}
function tryMove(i,tap){
 if(!G.started||G.over||G.paused)return;
 const N=G.N;if(i<0||i>=N*N||i===G.blank)return;
 const adj=Math.abs(i%N-G.blank%N)+Math.abs(Math.floor(i/N)-Math.floor(G.blank/N))===1;
 if(!adj){if(tap)sfx('fail');return;}
 clearHint();
 [G.tiles[i],G.tiles[G.blank]]=[G.tiles[G.blank],G.tiles[i]];G.blank=i;G.moves++;
 sfx('move');position();hud();
 if(solvedNow())win();
}
function dirMove(d){const b=G.blank,N=G.N;tryMove({left:b+1,right:b-1,up:b+N,down:b-N}[d],false);}
function clearHint(){clearTimeout(hintTimer);board.querySelectorAll('.hint').forEach(e=>e.classList.remove('hint'));}
function useHint(){
 if(!G.started||G.over||G.paused||G.hints>=3||P.coins<10)return;
 let pool=nb(G.blank,G.N).filter(i=>G.tiles[i]!==i+1);if(!pool.length)pool=nb(G.blank,G.N);
 const i=pool[Math.floor(Math.random()*pool.length)];
 P.coins-=10;G.hints++;savePrg();coins();sfx('tap');
 clearHint();G.els[G.tiles[i]].firstChild.classList.add('hint');
 hintTimer=setTimeout(clearHint,1500);hud();
}
function reshuffle(){if(!G.started||G.over||G.paused)return;sfx('shuffle');newPuzzle();}
function win(){
 G.over=true;clearHint();sfx('win');confetti();floatTxt(T('solved'));hud();
 const tk=G.token;
 if(G.mode==='endless'){
  G.solved++;G.total+=G.moves;
  if(P.endlessBest==null||G.moves<P.endlessBest)P.endlessBest=G.moves;
  P.coins+=10;savePrg();coins();hud();
  setTimeout(()=>{if(tk!==G.token||G.mode!=='endless')return;G.round++;newPuzzle();setTitle();},1000);
  return;
 }
 const par=G.par,s=G.moves<=par?3:G.moves<=Math.ceil(par*1.5)?2:1,reward=10+5*s;
 const prev=P.bestMoves[G.lvl],isNew=prev==null||G.moves<prev;
 if(isNew)P.bestMoves[G.lvl]=G.moves;
 P.stars[G.lvl]=Math.max(P.stars[G.lvl]||0,s);
 P.unlocked=Math.min(50,Math.max(P.unlocked,G.lvl+1));
 P.coins+=reward;savePrg();coins();hud();
 if (window.PlayMiniProgress) PlayMiniProgress.reportLevel('sliding-puzzle', G.lvl); // report the level just cleared (1-based); server keeps the max
 setTimeout(()=>{if(tk!==G.token)return;sfx('settle');showModal('win',{s,reward,isNew});},500);
}
function confetti(){
 const c=$('cf'),cols=['#ffd24a','#9fcf8f','#ff7a45','#c3dccd','#e0594b'];
 for(let i=0;i<36;i++){const e=document.createElement('i');e.style.left=Math.random()*100+'%';e.style.background=cols[i%5];e.style.animationDelay=Math.random()*.5+'s';e.style.animationDuration=1.5+Math.random()+'s';c.appendChild(e);setTimeout(()=>e.remove(),3200);}
}
function floatTxt(t){const e=document.createElement('div');e.className='flt';e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),1300);}

// ---------- modals ----------
function modalHTML(kind,d){
 if(kind==='pause')return '<h2>'+T('paused')+'</h2><button class="b pri" data-act="resume">'+T('resume')+'</button><button class="b sec" data-act="restart">'+T('restart')+'</button><button class="b sec" data-act="back">'+T('backLv')+'</button><div class="sw"><span>'+T('music')+'</span><button class="tg" data-act="music" id="tgM"></button></div><div class="sw"><span>'+T('sound')+'</span><button class="tg" data-act="sound" id="tgS"></button></div>';
 if(kind==='help')return '<h2>'+T('helpTitle')+'</h2><ul><li>'+T('h1')+'</li><li>'+T('h2')+'</li><li>'+T('h3')+'</li><li>'+T('h4')+'</li></ul><button class="b pri" data-act="helpClose">'+T('gotIt')+'</button>';
 if(kind==='win')return '<h2>'+T('solved')+'</h2><div class="rs">'+[0,1,2].map(()=>img('star','★')).join('')+'</div>'
  +'<div class="stat"><span>'+T('used')+'</span><b>'+G.moves+'</b></div>'
  +'<div class="stat"><span>'+T('best')+'</span><b>'+P.bestMoves[G.lvl]+(d.isNew?' <span class="nbest">'+T('newBest')+'</span>':'')+'</b></div>'
  +'<div class="stat"><span>'+T('reward')+'</span><b>+'+d.reward+' '+img('coin','●')+'</b></div>'
  +(G.lvl<50?'<button class="b pri" data-act="next">'+T('next')+'</button>':'')
  +'<button class="b '+(G.lvl<50?'sec':'pri')+'" data-act="toLv">'+T('backLv')+'</button>';
 if(kind==='endless')return '<h2>'+T('endTitle')+'</h2>'
  +'<div class="stat"><span>'+T('solvedCnt')+'</span><b>'+G.solved+'</b></div>'
  +'<div class="stat"><span>'+T('totalMoves')+'</span><b>'+G.total+'</b></div>'
  +'<div class="stat"><span>'+T('bestSingle')+'</span><b>'+(P.endlessBest||'–')+'</b></div>'
  +'<button class="b pri" data-act="again">'+T('again')+'</button><button class="b sec" data-act="toLv">'+T('backLv')+'</button>';
 return '';
}
function showModal(kind,d){
 modalKind=kind;openedAt=Date.now();mc.innerHTML=modalHTML(kind,d);md.hidden=false;updToggles();
 if(kind==='win'){starTimers.forEach(clearTimeout);starTimers=[];
  const ims=mc.querySelectorAll('.rs img,.rs .fb');
  for(let i=0;i<d.s;i++)starTimers.push(setTimeout(()=>{if(modalKind==='win'&&ims[i])ims[i].classList.add('on');sfx('tap');},500+400*i));}
}
function closeModal(){modalKind=null;md.hidden=true;starTimers.forEach(clearTimeout);starTimers=[];}
function updToggles(){
 const m=$('tgM'),s=$('tgS');
 if(m){m.textContent=set.music?T('on'):T('off');m.classList.toggle('on',set.music);}
 if(s){s.textContent=set.sound?T('on'):T('off');s.classList.toggle('on',set.sound);}
}
function pause(){if(G.over||modalKind)return;G.paused=true;sfx('tap');showModal('pause');}
function resume(){closeModal();G.paused=false;}
function startRun(){newPuzzle();}
md.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');
 if(!b||Date.now()-openedAt<250)return; // ignore the finger that opened the popup
 const a=b.dataset.act;
 if(a==='music'){set.music=!set.music;sfx('tap');syncAudio();return;}
 if(a==='sound'){set.sound=!set.sound;syncAudio();sfx('tap');return;}
 sfx(a==='back'||a==='toLv'?'back':'tap');
 if(a==='resume'||a==='helpClose'){resume();}
 else if(a==='restart'){closeModal();G.paused=false;G.hints=0;G.round=1;G.solved=0;G.total=0;G.started=true;$('startOv').hidden=true;G.par=G.mode==='endless'?40:cfg(G.lvl).par;newPuzzle();sfx('shuffle');}
 else if(a==='back'){if(G.mode==='endless'){G.over=true;G.paused=false;showModal('endless');}else goLevels();}
 else if(a==='toLv'){goLevels();}
 else if(a==='next'){enterPlay('level',G.lvl+1);}
 else if(a==='again'){enterPlay('endless');}
});

// ---------- UI wiring ----------
$('lvList').addEventListener('click',e=>{const c=e.target.closest('[data-lv]');if(!c)return;sfx('tap');enterPlay('level',parseInt(c.dataset.lv,10));});
$('endlessBtn').addEventListener('click',()=>{sfx('tap');enterPlay('endless');});
$('startBtn').addEventListener('click',()=>{
 if(Date.now()-G.enteredAt<250)return;
 sfx('tap');G.started=true;$('startOv').hidden=true;newPuzzle();sfx('shuffle');
});
$('pauseBtn').addEventListener('click',pause);
$('helpBtn').addEventListener('click',()=>{if(modalKind)return;sfx('tap');G.paused=G.started&&!G.over;showModal('help');});
$('muteBtn').addEventListener('click',()=>{const on=set.music||set.sound;set.music=set.sound=!on;syncAudio();sfx('tap');});
$('hintBtn').addEventListener('click',useHint);
$('shufBtn').addEventListener('click',reshuffle);
document.addEventListener('keydown',e=>{
 if(plScreen.hidden)return;
 if(e.key==='Escape'){
  if(modalKind==='help')resume();else if(modalKind==='pause')resume();else if(!modalKind)pause();
  return;
 }
 if(e.key===' '||e.key==='Enter'){
  if(modalKind&&modalKind!=='pause')return;
  if(!G.started||G.over)return;
  e.preventDefault();if(modalKind==='pause')resume();else pause();return;
 }
 const d={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[e.key];
 if(d){e.preventDefault();dirMove(d);}
});
// swipe: anywhere on the board, same mapping as the arrow keys
const SWIPE_MIN=24;let sx=0,sy=0,sa=false;
board.addEventListener('touchstart',e=>{if(e.touches.length!==1){sa=false;return;}sx=e.touches[0].clientX;sy=e.touches[0].clientY;sa=true;},{passive:true});
board.addEventListener('touchend',e=>{
 if(!sa)return;sa=false;
 const t0=e.changedTouches[0],dx=t0.clientX-sx,dy=t0.clientY-sy,ax=Math.abs(dx),ay=Math.abs(dy);
 if(Math.max(ax,ay)<SWIPE_MIN)return; // short: a tap, the click handles it
 lastSwipe=Date.now();
 dirMove(ax>=ay?(dx<0?'left':'right'):(dy<0?'up':'down'));
},{passive:true});
board.addEventListener('touchcancel',()=>{sa=false;},{passive:true});
board.addEventListener('click',e=>{if(Date.now()-lastSwipe<400){e.stopPropagation();e.preventDefault();}},true); // swallow the click after a swipe

// ---------- language / auth ----------
function applyAuth(){
 const area=document.querySelector('.auth-area');if(!area)return;
 area.querySelectorAll('button,a').forEach(el=>{
  const act=el.getAttribute('data-auth-action'),txt=el.textContent.trim();
  if(act==='login'||(!act&&(txt===AUTH.zh||txt===AUTH.en))){if(txt!==AUTH[lang])el.textContent=AUTH[lang];}
 });
}
function applyLang(){
 lang=getLang();
 document.documentElement.lang=lang==='zh'?'zh-CN':'en';
 document.title=T('docTitle');
 const md0=document.querySelector('meta[name="description"]');if(md0)md0.setAttribute('content',T('desc'));
 document.querySelectorAll('[data-i18n]').forEach(e=>{e.textContent=T(e.getAttribute('data-i18n'));});
 document.querySelectorAll('[data-i18n-aria]').forEach(e=>{e.setAttribute('aria-label',T(e.getAttribute('data-i18n-aria')));});
 buildLevels();setTitle();hud();syncAudio();coins();applyAuth();
 if(modalKind&&modalKind!=='win'){mc.innerHTML=modalHTML(modalKind);updToggles();}
}
const authArea=document.querySelector('.auth-area');
if(authArea)new MutationObserver(applyAuth).observe(authArea,{childList:true,subtree:true,characterData:true});
window.addEventListener('storage',e=>{if(e.key==='playmini_lang')applyLang();});
applyLang();

// ---------- cross-device progress sync (spec: progress-integration-spec.md) ----------
// Read: async, never blocks startup; on failure / not logged in, local progress is used as-is.
// NOTE: the server stores the highest level *cleared*; local P.unlocked is the highest
// level *playable* (= cleared + 1), so the merge adds 1 to max_level.
if (window.PlayMiniProgress) {
  PlayMiniProgress.getLevel('sliding-puzzle').then(function (r) {
    if (r && r.ok && typeof r.max_level === 'number' && r.max_level >= 1) {
      var merged = Math.min(50, Math.max(P.unlocked, Math.floor(r.max_level) + 1));
      if (merged > P.unlocked) { P.unlocked = merged; savePrg(); buildLevels(); }
    }
  }).catch(function () { /* offline / not logged in: keep local progress */ });
}
