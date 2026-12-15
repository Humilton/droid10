(function(){
'use strict';
const $=id=>document.getElementById(id);
const lsGet=(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:v;}catch(e){return d;}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
const I18N={
 en:{
  tiers:['First Drop','Gentle Start','Quick Eyes','Steady Mind','Sharp Thinker','Clever Fox','Board Master','Deep Thought','Grand Master','Connect Legend'],
  lv:['Seedling','Morning Dew','Little Sprout','Tiny Acorn','Sunny Patch','Garden Gate','Clover Path','Buttercup','Duck Pond','Hay Bale','Sparrow','Busy Bee','Dragonfly','Firefly','Hummingbird','Old Oak','Stone Wall','Windmill','Mossy Bridge','Slow Snail','Pumpkin Patch','Corn Maze','Apple Orchard','Berry Bush','Carrot Row','Red Fox','Sly Burrow','Moonlit Hen','Fox Trot','Den Door','Barn Dance','Tractor Race','Market Day','Harvest Fair','Scarecrow','Old Owl','Quiet Lake','Starry Night','Old Well','Hilltop','Golden Wheat','Lantern Hill','Silver Brook','Rainbow Barn','Crown Meadow','Sunrise Farm','Grand Harvest','Four Winds','Golden Crown','Farm Legend'],
  back:'‹ All games',title:'Connect Four',desc:'Drop discs and line up four in a row before your opponent does. Play against the computer or a friend.',
  endless:'Endless Mode',friend:'Play with a Friend',goal:'Beat the CPU · Tier {n}',bestM:'Best {n} moves',
  playLevel:'Level {n} · {name}',playEndless:'Endless',playFriend:'Friend Match',
  turnYou:'Your turn (red)',turnCpu:'CPU thinking…',turnRed:'Red to play',turnYel:'Yellow to play',turnStart:'Press Start',turnOver:'Game over',
  moves:'Moves: {n}',goalLvl:'Goal: beat the Tier {n} CPU',goalEnd:'Streak {s} · Tier {n}',goalFr:'Goal: connect four first',
  start:'Start',pause:'Pause',paused:'Paused',resume:'Resume',restart:'Restart',toLevels:'Back to Levels',music:'Music',sound:'Sound',on:'On',off:'Off',mute:'Sound',
  hint:'Hint',undo:'Undo',left:'{n} left',tip:'Tap a column to drop · ← → choose · Enter drop · Space pause',
  help:'How to play',h1:'Drop discs into a column. First to connect four in a row, column or diagonal wins; a full board is a draw.',
  h2:'Tap a column to drop. Keyboard: ← → choose, Enter drop, Space pause.',
  h3Cpu:'Opponent: Tier {n} · {tier}. Hint and Undo cost 10 coins each (max 3 hints and 2 undos per game).',
  h3Fr:'Friend Match: red goes first, take turns on one screen. Undo costs 10 coins; no stars or coins are earned.',
  gotIt:'Got it',youWin:'You win!',cpuWins:'CPU wins!',redWins:'Red wins!',yellowWins:'Yellow wins!',draw:'Draw!',
  resWin:'Level cleared!',resLose:'Defeated',resDraw:'Draw',resEnd:'Endless over',
  usedMoves:'Moves: {n}',bestRec:'Best: {n} moves',newBest:'New best!',coinsGot:'+{n} coins',nextLvl:'Next Level',retry:'Retry',playAgain:'Play Again',againE:'Play Again',
  streakN:'Win streak: {n}',totalMoves:'Total moves: {n}',bestStreak:'Best streak: {n}',streakFloat:'Streak {n}!',docTitle:'Connect Four — PlayMini'},
 zh:{
  tiers:['初次投子','温柔开局','眼明手快','稳扎稳打','棋思敏锐','狡猾小狐','棋盘高手','深谋远虑','棋坛大师','四子传奇'],
  lv:['小种子','晨露','嫩芽','小橡果','向阳地','花园门','三叶草径','毛茛花','鸭子池塘','干草垛','麻雀','小蜜蜂','蜻蜓','萤火虫','蜂鸟','老橡树','石头墙','小风车','苔藓桥','慢蜗牛','南瓜地','玉米迷宫','苹果园','莓果丛','胡萝卜垄','红狐狸','狡猾洞穴','月下母鸡','狐步舞','洞门口','谷仓舞会','拖拉机赛','赶集日','丰收集市','稻草人','老猫头鹰','静静湖','星空夜','古井','山顶','金麦田','灯笼山','银溪','彩虹仓','王冠草甸','日出农场','大丰收','四方风','黄金冠','农场传说'],
  back:'‹ 全部游戏',title:'四子棋',desc:'轮流投放棋子，率先把四颗同色棋子连成一线者获胜。',
  endless:'无尽模式',friend:'双人对战',goal:'战胜电脑 · 第 {n} 档',bestM:'最少 {n} 步',
  playLevel:'第 {n} 关 · {name}',playEndless:'无尽模式',playFriend:'双人对战',
  turnYou:'轮到你（红）',turnCpu:'电脑思考中…',turnRed:'红方落子',turnYel:'黄方落子',turnStart:'点击开始',turnOver:'本局结束',
  moves:'步数：{n}',goalLvl:'目标：战胜第 {n} 档电脑',goalEnd:'连胜 {s} · 第 {n} 档',goalFr:'目标：率先连成四子',
  start:'开始',pause:'暂停',paused:'已暂停',resume:'继续',restart:'重新开始',toLevels:'返回关卡',music:'音乐',sound:'音效',on:'开',off:'关',mute:'静音',
  hint:'提示',undo:'悔棋',left:'剩 {n} 次',tip:'点按某一列投子 · ← → 选列 · Enter 投子 · 空格暂停',
  help:'玩法说明',h1:'向某一列投放棋子，横、竖、斜率先连成四子者获胜；棋盘下满则为和棋。',
  h2:'点按某一列投放。键盘：← → 选列，Enter 投放，空格暂停。',
  h3Cpu:'对手：第 {n} 档 · {tier}。提示与悔棋各需 10 金币（每局最多提示 3 次、悔棋 2 次）。',
  h3Fr:'双人对战：红方先行，在同一设备上轮流落子。悔棋需 10 金币；本模式不得星星与金币。',
  gotIt:'知道了',youWin:'你赢了！',cpuWins:'电脑获胜！',redWins:'红方获胜！',yellowWins:'黄方获胜！',draw:'和棋！',
  resWin:'过关！',resLose:'挑战失败',resDraw:'和棋',resEnd:'无尽模式结算',
  usedMoves:'所用步数：{n}',bestRec:'最少步数：{n}',newBest:'新纪录！',coinsGot:'金币 +{n}',nextLvl:'下一关',retry:'再试一次',playAgain:'再来一局',againE:'再玩一次',
  streakN:'连胜场数：{n}',totalMoves:'总步数：{n}',bestStreak:'最高连胜：{n}',streakFloat:'{n} 连胜！',docTitle:'四子棋 — PlayMini'}
};
const AUTH={en:'Log in',zh:'登录'};
const getLang=()=>/^zh/i.test(lsGet('playmini_lang','en'))?'zh':'en';
let lang=getLang();
const t=k=>(I18N[lang][k]!==undefined?I18N[lang][k]:(I18N.en[k]!==undefined?I18N.en[k]:k));
const T=(k,v)=>{let s=String(t(k));if(v)for(const x in v)s=s.split('{'+x+'}').join(String(v[x]));return s;};
/* every UI icon <img> carries class "icimg" (CSS gives it a 20px default, never natural 128px) */
const ico=(n,fb)=>'<img class="icimg" src="images/ui/'+n+'.webp" alt="" draggable="false" onerror="this.replaceWith(document.createTextNode(\''+fb+'\'))">';
const tierOf=n=>Math.ceil(n/5),parOf=tr=>10+tr;

/* ---------- progress ---------- */
const PK='connect-four-progress-v1';
function loadP(){
 const p={unlocked:1,stars:{},bestMoves:{},coins:0,endlessBest:{streak:0}};
 try{
  const raw=lsGet(PK,null);
  if(raw){const o=JSON.parse(raw);if(o&&typeof o==='object'){
   p.unlocked=Math.min(50,Math.max(1,(parseInt(o.unlocked,10)||1)));
   p.stars=o.stars||{};p.bestMoves=o.bestMoves||{};p.coins=Math.max(0,parseInt(o.coins,10)||0);
   p.endlessBest={streak:Math.max(0,parseInt(o.endlessBest&&o.endlessBest.streak,10)||0)};}}
  else{p.endlessBest.streak=parseInt(lsGet('connect-four-best','0'),10)||0;lsSet(PK,JSON.stringify(p));}
 }catch(e){}
 return p;
}
const P=loadP();
const save=()=>lsSet(PK,JSON.stringify(P));

/* ---------- audio (shared library) ---------- */
const SN=['ui_tap','ui_back','tile_select','match_success','match_fail','shuffle','combo','settle','collision'];
const AU={};SN.forEach(n=>{try{const a=new Audio('/shared/audio/'+n+'.mp3');a.preload='auto';AU[n]=a;}catch(e){}});
let bgm=null;try{bgm=new Audio('/shared/audio/bgm.mp3');bgm.loop=true;bgm.volume=.3;}catch(e){}
let aset={music:true,sound:true};
try{const o=JSON.parse(lsGet('connect-four-audio','{}'));if(o&&typeof o==='object')aset={music:o.music!==false,sound:o.sound!==false};}catch(e){}
const saveA=()=>lsSet('connect-four-audio',JSON.stringify(aset));
function sfx(n){if(!aset.sound||!AU[n])return;try{const a=AU[n].cloneNode();a.volume=.7;const p=a.play();if(p&&p.catch)p.catch(()=>{});}catch(e){}}
let gesture=false;
function bgmSync(){if(!bgm)return;try{if(aset.music&&gesture){const p=bgm.play();if(p&&p.catch)p.catch(()=>{});}else bgm.pause();}catch(e){}}
['pointerdown','keydown'].forEach(ev=>addEventListener(ev,()=>{if(!gesture){gesture=true;bgmSync();}},true));

/* ---------- board logic & AI ---------- */
const ORDER=[3,2,4,1,5,0,6];
const emptyG=()=>Array.from({length:6},()=>Array(7).fill(0));
const cp=g=>g.map(r=>r.slice());
function rowFor(g,c){for(let r=5;r>=0;r--)if(!g[r][c])return r;return -1;}
function winAt(g,r,c){
 const p=g[r][c];if(!p)return null;
 for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){
  const fw=[[r,c]],bk=[];
  for(let k=1;k<4;k++){const y=r+dr*k,x=c+dc*k;if(y<0||y>5||x<0||x>6||g[y][x]!==p)break;fw.push([y,x]);}
  for(let k=1;k<4;k++){const y=r-dr*k,x=c-dc*k;if(y<0||y>5||x<0||x>6||g[y][x]!==p)break;bk.push([y,x]);}
  const i=bk.length,all=bk.reverse().concat(fw);
  if(all.length>=4){const s=Math.max(0,Math.min(i,all.length-4));return all.slice(s,s+4);}
 }
 return null;
}
function pw(g,p){let n=0;for(let c=0;c<7;c++){const r=rowFor(g,c);if(r<0)continue;g[r][c]=p;if(winAt(g,r,c))n++;g[r][c]=0;}return n;}
function winCol(g,p){for(let c=0;c<7;c++){const r=rowFor(g,c);if(r<0)continue;g[r][c]=p;const w=!!winAt(g,r,c);g[r][c]=0;if(w)return c;}return -1;}
function evalG(g,me,dt){
 const op=3-me;let s=0;
 for(let r=0;r<6;r++){if(g[r][3]===me)s+=3;else if(g[r][3]===op)s-=3;}
 const W=(r,c,dr,dc)=>{let m=0,o=0;for(let k=0;k<4;k++){const v=g[r+dr*k][c+dc*k];if(v===me)m++;else if(v===op)o++;}
  if(m&&o)return 0;if(m===3)return 50;if(m===2)return 10;if(o===3)return -60;if(o===2)return -10;return 0;};
 for(let r=0;r<6;r++)for(let c=0;c<4;c++)s+=W(r,c,0,1);
 for(let r=0;r<3;r++)for(let c=0;c<7;c++)s+=W(r,c,1,0);
 for(let r=0;r<3;r++)for(let c=0;c<4;c++)s+=W(r,c,1,1);
 for(let r=3;r<6;r++)for(let c=0;c<4;c++)s+=W(r,c,-1,1);
 if(dt){if(pw(g,me)>=2)s+=3000;if(pw(g,op)>=2)s-=3000;}
 return s;
}
function ab(g,d,al,be,p,me,dt){
 const max=p===me;let best=max?-Infinity:Infinity,any=false;
 for(const c of ORDER){
  const r=rowFor(g,c);if(r<0)continue;any=true;g[r][c]=p;let s;
  if(winAt(g,r,c))s=(max?1:-1)*(1e5+d);
  else if(d<=1)s=evalG(g,me,dt);
  else s=ab(g,d-1,al,be,3-p,me,dt);
  g[r][c]=0;
  if(max){if(s>best)best=s;if(best>al)al=best;}else{if(s<best)best=s;if(best<be)be=best;}
  if(al>=be)break;
 }
 return any?best:0;
}
function pickMM(g,p,depth,dt){
 let best=-Infinity,bc=[];
 for(const c of ORDER){
  const r=rowFor(g,c);if(r<0)continue;g[r][c]=p;let s;
  if(winAt(g,r,c))s=1e6;else s=depth<=1?evalG(g,p,dt):ab(g,depth-1,-Infinity,Infinity,3-p,p,dt);
  g[r][c]=0;
  if(s>best){best=s;bc=[c];}else if(s===best)bc.push(c);
 }
 return bc.length?bc[Math.floor(Math.random()*bc.length)]:-1;
}
const rnd=a=>a[Math.floor(Math.random()*a.length)];
function cpuPick(g0,tier){
 const g=cp(g0),cols=[0,1,2,3,4,5,6].filter(c=>g[0][c]===0);
 if(tier>=3){const w=winCol(g,2);if(w>=0)return w;}
 if(tier>=2){const b=winCol(g,1);if(b>=0)return b;}
 if(tier<=3)return rnd(cols);
 if(tier===4){
  const safe=cols.filter(c=>{const r=rowFor(g,c);g[r][c]=2;let bad=false;if(r>0){g[r-1][c]=1;bad=!!winAt(g,r-1,c);g[r-1][c]=0;}g[r][c]=0;return !bad;});
  const pool=safe.length?safe:cols,m=Math.min(...pool.map(c=>Math.abs(c-3)));
  return rnd(pool.filter(c=>Math.abs(c-3)===m));
 }
 if(tier===9&&!g.some(row=>row.some(v=>v===2))&&g[0][3]===0)return 3;
 const depth=[0,0,0,0,0,2,2,3,4,4,5][tier],m=pickMM(g,2,depth,tier>=6);
 return m>=0?m:rnd(cols);
}

/* ---------- state ---------- */
let mode='level',level=1,streak=0,eTotal=0,screen='lv';
let g=emptyG(),hist=[],turn=1,over=false,started=false,paused=false,moves=0,hintsUsed=0,undosUsed=0,hintCol=-1,col=3;
let cpuT=null,cpuDue=0,cpuRem=0,cpuPend=false,endT=null,starsLit=0,res=null,lastTap=0,ovOpened=0,openOv=null;
const board=$('board'),pre=$('pre'),stage=$('stage'),startBtn=$('startBtn');
const cells=[],pv=[];
const curTier=()=>mode==='level'?tierOf(level):mode==='endless'?Math.min(10,streak+1):0;

function disc(v){const i=document.createElement('img');i.src=v===1?'images/disc-red.webp':'images/disc-yellow.webp';i.alt='';i.draggable=false;
 i.onerror=()=>{const s=document.createElement('span');s.className='dot d'+v;i.replaceWith(s);};return i;}
function buildBoard(){
 for(let c=0;c<7;c++){const i=document.createElement('i');pre.appendChild(i);pv.push(i);}
 for(let r=0;r<6;r++){cells.push([]);for(let c=0;c<7;c++){const d=document.createElement('div');d.className='cell';d.dataset.c=c;board.appendChild(d);cells[r].push(d);}}
}
function paintCell(r,c,anim){
 const el=cells[r][c],v=g[r][c];el.innerHTML='';el.classList.remove('win');if(!v)return;
 const w=document.createElement('div');w.className='dw';
 if(anim){w.classList.add('fall');w.style.setProperty('--d',String(r+1.4));w.style.setProperty('--dur',(150+r*20)+'ms');}
 w.appendChild(disc(v));el.appendChild(w);
}
const paintAll=()=>{for(let r=0;r<6;r++)for(let c=0;c<7;c++)paintCell(r,c,false);};
function updSel(){
 const show=started&&!over&&!paused&&(mode==='friend'||turn===1);
 for(let c=0;c<7;c++){
  const on=show&&c===col;pv[c].classList.toggle('on',on);
  if(on&&pv[c].dataset.v!==String(turn)){pv[c].dataset.v=String(turn);pv[c].innerHTML='';pv[c].appendChild(disc(turn));}
  for(let r=0;r<6;r++){cells[r][c].classList.toggle('sel',on);cells[r][c].classList.toggle('hint',c===hintCol&&!over);}
 }
}
function floatTxt(s){const d=document.createElement('div');d.className='fl';d.textContent=s;stage.appendChild(d);setTimeout(()=>d.remove(),1700);}

/* ---------- HUD ---------- */
const turnKey=()=>!started?'turnStart':over?'turnOver':mode==='friend'?(turn===1?'turnRed':'turnYel'):(turn===1?'turnYou':'turnCpu');
function updCoins(){document.querySelectorAll('.coinNum').forEach(e=>{e.textContent=P.coins;});}
function updHud(){
 const ct=$('chTurn');ct.innerHTML='';
 if(started&&!over)ct.appendChild(disc(turn));
 ct.appendChild(document.createTextNode(T(turnKey())));
 $('chMoves').textContent=T('moves',{n:moves});
 const tn=curTier(),TN=I18N[lang].tiers;
 $('chGoal').textContent=mode==='level'?T('goalLvl',{n:tn}):mode==='endless'?T('goalEnd',{s:streak,n:tn}):T('goalFr');
 $('plTitle').textContent=mode==='level'?T('playLevel',{n:level,name:I18N[lang].lv[level-1]}):mode==='endless'?T('playEndless'):T('playFriend');
 $('h3').textContent=mode==='friend'?T('h3Fr'):T('h3Cpu',{n:tn,tier:TN[tn-1]});
}
function updItems(){
 const el=$('items');
 const mk=(id,lab,used,max)=>{const off=used>=max||P.coins<10;
  return '<button type="button" class="it'+(off?' off':'')+'" data-it="'+id+'"><span class="l">'+lab+'<small>'+T('left',{n:Math.max(0,max-used)})+'</small></span><span class="pr">'+ico('coin','●')+'10</span></button>';};
 el.innerHTML=(mode==='friend'?'':mk('hint',T('hint'),hintsUsed,3))+mk('undo',T('undo'),undosUsed,2);
}
function updMute(){const on=aset.music||aset.sound;$('muteBtn').innerHTML=ico(on?'sound-on':'sound-off',on?'♪':'×');$('muteBtn').setAttribute('aria-label',T('mute'));}
function updToggles(){
 $('tgM').textContent=T(aset.music?'on':'off');$('tgS').textContent=T(aset.sound?'on':'off');
 document.querySelector('[data-act="tgMusic"]').classList.toggle('o',!aset.music);document.querySelector('[data-act="tgSound"]').classList.toggle('o',!aset.sound);
 updMute();
}
function updAll(){updHud();updSel();updItems();updCoins();}

/* ---------- levels page ---------- */
function renderLevels(){
 const L=I18N[lang].lv,TN=I18N[lang].tiers,out=[];
 for(let tr=1;tr<=10;tr++){
  const cls=tr<=3?'t-easy':tr<=7?'t-mid':'t-hard';
  out.push('<h2 class="tier"><span class="tb '+cls+'">'+tr+'</span>'+TN[tr-1]+'</h2><div class="lg">');
  for(let i=1;i<=5;i++){
   const n=(tr-1)*5+i,lk=n>P.unlocked,s=P.stars[n]||0,bm=P.bestMoves[n];
   const mid=lk?'<span class="lkr">'+ico('lock','🔒')+'</span>':'<span class="sr">'+[0,1,2].map(k=>'<span class="st'+(k<s?' lit':'')+'">'+ico('star','★')+'</span>').join('')+'</span>';
   out.push('<button type="button" class="lc '+cls+(lk?' lk':'')+'" data-l="'+n+'"><b>'+n+'</b><span class="nm">'+L[n-1]+'</span>'+mid+'<small>'+(bm?T('bestM',{n:bm}):'&nbsp;')+'</small><small class="gl">'+T('goal',{n:tr})+'</small></button>');
  }
  out.push('</div>');
 }
 $('lvGrid').innerHTML=out.join('');
}
function showScreen(s){
 screen=s;$('lv').hidden=s!=='lv';$('pl').hidden=s!=='pl';
 document.documentElement.classList.toggle('playing',s==='pl');window.scrollTo(0,0);
}

/* ---------- game flow ---------- */
function clearTimers(){clearTimeout(cpuT);clearTimeout(endT);cpuT=null;endT=null;cpuPend=false;}
function hideOv(){['pauseOv','helpOv','resOv'].forEach(i=>{$(i).hidden=true;});openOv=null;}
function resetBoard(){
 clearTimers();hideOv();g=emptyG();hist=[];turn=1;over=false;paused=false;moves=0;hintsUsed=0;undosUsed=0;hintCol=-1;res=null;paintAll();
}
function newGame(startNow){resetBoard();started=startNow;startBtn.hidden=startNow;updAll();}
function enterPlay(m,l){
 mode=m;level=l||1;if(m==='endless'){streak=0;eTotal=0;}
 showScreen('pl');col=3;newGame(false);
}
function goLevels(){clearTimers();hideOv();paused=false;started=false;renderLevels();updCoins();showScreen('lv');}
function startGame(){if(started||paused)return;sfx('ui_tap');started=true;startBtn.hidden=true;updAll();}

function place(c){
 const r=rowFor(g,c);if(r<0)return false;
 const p=turn;g[r][c]=p;hist.push([r,c,p]);hintCol=-1;
 if(mode==='friend'||p===1)moves++;
 paintCell(r,c,true);sfx('tile_select');
 setTimeout(()=>sfx('collision'),150+r*20);
 try{if(navigator.vibrate)navigator.vibrate(12);}catch(e){}
 const w=winAt(g,r,c);
 if(w){finish('win',p,w);return true;}
 if(g[0].every(v=>v)){finish('draw',0,null);return true;}
 turn=3-p;
 if(mode!=='friend'&&turn===2)schedCpu(400+Math.floor(Math.random()*301));
 updAll();return true;
}
function humanDrop(c){
 if(!started||over||paused)return false;
 if(mode!=='friend'&&(turn!==1||cpuPend))return false;
 return place(c);
}
function tapDrop(c){const n=Date.now();if(n-lastTap<400)return;if(humanDrop(c))lastTap=n;}
function schedCpu(d){cpuPend=true;cpuDue=Date.now()+d;clearTimeout(cpuT);cpuT=setTimeout(cpuMove,d);}
function cpuMove(){
 cpuT=null;if(paused||over||turn!==2){return;}
 cpuPend=false;const c=cpuPick(g,curTier());place(c);
}
function pauseOn(){if(paused)return;paused=true;if(cpuPend&&cpuT){clearTimeout(cpuT);cpuT=null;cpuRem=Math.max(0,cpuDue-Date.now());}updSel();}
function resume(){if(!paused)return;paused=false;if(cpuPend&&!cpuT)cpuT=setTimeout(cpuMove,cpuRem||0);updSel();}

function starsFor(mv,tr){const par=parOf(tr);return mv<=par?3:mv<=par+4?2:1;}
function finish(kind,p,w){
 over=true;hintCol=-1;
 if(w)w.forEach(([r,c])=>cells[r][c].classList.add('win'));
 const outcome=kind==='draw'?'draw':mode==='friend'?'friend':(p===1?'win':'lose');
 const fk=outcome==='draw'?'draw':outcome==='friend'?(p===1?'redWins':'yellowWins'):outcome==='win'?'youWin':'cpuWins';
 floatTxt(T(fk));
 sfx(outcome==='win'||outcome==='friend'?'match_success':'match_fail');
 res={outcome,p,mode,level,moves};
 if(mode==='level'&&outcome==='win'){
  const tr=tierOf(level),s=starsFor(moves,tr),prev=P.bestMoves[level];
  res.stars=s;res.coins=10+5*s;
  /* first win (no previous record) also counts as a new best, consistent with endless mode */
  res.isBest=(prev===undefined||moves<prev);
  if(res.isBest)P.bestMoves[level]=moves;
  P.stars[level]=Math.max(P.stars[level]||0,s);P.unlocked=Math.max(P.unlocked,Math.min(50,level+1));P.coins+=res.coins;save();
  if (window.PlayMiniProgress) PlayMiniProgress.reportLevel('connect-four', level);
 }
 if(mode==='endless'){
  const prevBest=P.endlessBest.streak;
  if(outcome==='win'){streak++;P.coins+=10;if(streak>P.endlessBest.streak)P.endlessBest.streak=streak;save();if(streak>=2)setTimeout(()=>sfx('combo'),350);}
  eTotal+=moves;res.streak=streak;res.total=eTotal;res.best=P.endlessBest.streak;res.isBest=streak>prevBest;
  if(outcome==='win'){updAll();endT=setTimeout(()=>{newGame(true);floatTxt(T('streakFloat',{n:streak}));},1700);return;}
 }
 updAll();
 endT=setTimeout(showResult,1300);
}
function litStars(){document.querySelectorAll('#resStars .st').forEach((el,i)=>el.classList.toggle('lit',i<starsLit));}
function showResult(){
 if(!res)return;const my=res;starsLit=0;renderResult();openOverlay('resOv',true);
 if(my.outcome==='win'||my.outcome==='friend')sfx('settle');
 if(my.stars)[500,900,1300].forEach((ms,i)=>{if(i<my.stars)setTimeout(()=>{if(res===my&&openOv==='resOv'){starsLit=i+1;litStars();}},ms);});
}
function renderResult(){
 const r=res,h=[];if(!r)return;
 const btn=(a,k,pri)=>'<button type="button" class="btn '+(pri?'bp':'bw')+'" data-act="'+a+'">'+T(k)+'</button>';
 const ln=s=>'<div class="ln">'+s+'</div>';
 if(r.mode==='endless'){
  h.push('<h2>'+T('resEnd')+'</h2>',ln(T('streakN',{n:r.streak})),ln(T('totalMoves',{n:r.total})),
   ln(T('bestStreak',{n:r.best})+(r.isBest?' <span class="nb">'+T('newBest')+'</span>':'')),btn('again','againE',1),btn('levels','toLevels',0));
 }else if(r.outcome==='win'){
  h.push('<div class="cfx">'+Array.from({length:28},(_,i)=>'<i style="left:'+(Math.random()*100).toFixed(0)+'%;background:'+['#ffd24a','#9fcf8f','#ff7a45','#fffdf5','#c3dccd'][i%5]+';animation-delay:'+(Math.random()*2).toFixed(2)+'s"></i>').join('')+'</div>');
  h.push('<h2>'+T('resWin')+'</h2>','<div id="resStars" class="stars">'+[0,1,2].map(i=>'<span class="st'+(i<starsLit?' lit':'')+'">'+ico('star','★')+'</span>').join('')+'</div>',
   ln(T('usedMoves',{n:r.moves})),ln(T('bestRec',{n:P.bestMoves[r.level]})+(r.isBest?' <span class="nb">'+T('newBest')+'</span>':'')),
   ln(ico('coin','●')+T('coinsGot',{n:r.coins})));
  if(r.level<50)h.push(btn('next','nextLvl',1));
  h.push(btn('levels','toLevels',r.level>=50));
 }else if(r.outcome==='lose'){
  h.push('<h2>'+T('resLose')+'</h2>',ln(T('usedMoves',{n:r.moves})),btn('retry','retry',1),btn('levels','toLevels',0));
 }else if(r.outcome==='draw'){
  h.push('<h2>'+T('resDraw')+'</h2>',btn('again','playAgain',1),btn('levels','toLevels',0));
 }else{
  h.push('<h2>'+T(r.p===1?'redWins':'yellowWins')+'</h2>',btn('again','playAgain',1),btn('levels','toLevels',0));
 }
 $('resCard').innerHTML=h.join('');
}

/* ---------- overlays ---------- */
function openOverlay(id,noPause){hideOv();$(id).hidden=false;ovOpened=Date.now();openOv=id;if(!noPause)pauseOn();updToggles();}
function closeOverlay(){const was=openOv;hideOv();if(was!=='resOv')resume();}
function act(a){
 if(a==='resume'||a==='helpClose'){sfx('ui_tap');closeOverlay();}
 else if(a==='restart'||a==='retry'||a==='again'){sfx('ui_tap');hideOv();paused=false;if(mode==='endless'){streak=0;eTotal=0;}newGame(true);}
 else if(a==='next'){sfx('ui_tap');hideOv();enterPlay('level',level+1);}
 else if(a==='levels'){sfx('ui_back');goLevels();}
 else if(a==='tgMusic'){aset.music=!aset.music;saveA();bgmSync();sfx('ui_tap');updToggles();}
 else if(a==='tgSound'){aset.sound=!aset.sound;saveA();sfx('ui_tap');updToggles();}
}
$('ovs').addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return;
 if(Date.now()-ovOpened<250)return;
 act(b.dataset.act);
});

/* ---------- items ---------- */
function doHint(){
 if(mode==='friend'||!started||over||paused||turn!==1||cpuPend||hintsUsed>=3||P.coins<10)return;
 P.coins-=10;hintsUsed++;save();sfx('shuffle');
 const c=pickMM(cp(g),1,4,true);if(c>=0){hintCol=c;col=c;}updAll();
}
function doUndo(){
 if(!started||over||paused||undosUsed>=2||P.coins<10||hist.length<2)return;
 if(mode!=='friend'&&(turn!==1||cpuPend))return;
 P.coins-=10;undosUsed++;save();sfx('shuffle');
 hist.splice(-2).forEach(([r,c])=>{g[r][c]=0;paintCell(r,c,false);});
 moves=Math.max(0,mode==='friend'?moves-2:moves-1);hintCol=-1;updAll();
}
$('items').addEventListener('click',e=>{const b=e.target.closest('[data-it]');if(!b)return;if(b.dataset.it==='hint')doHint();else doUndo();});

/* ---------- input ---------- */
function colFromEvent(e){
 const cell=e.target.closest&&e.target.closest('.cell');if(cell)return +cell.dataset.c;
 const rc=board.getBoundingClientRect();return Math.max(0,Math.min(6,Math.floor((e.clientX-rc.left)/rc.width*7)));
}
board.addEventListener('click',e=>{const c=colFromEvent(e);col=c;updSel();tapDrop(c);});
board.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const c=colFromEvent(e);if(c!==col){col=c;updSel();}});
startBtn.addEventListener('click',startGame);
$('pauseBtn').addEventListener('click',()=>{if(over||openOv)return;sfx('ui_tap');openOverlay('pauseOv');});
$('helpBtn').addEventListener('click',()=>{if(openOv)return;sfx('ui_tap');openOverlay('helpOv',over);});
$('muteBtn').addEventListener('click',()=>{const on=aset.music||aset.sound;aset.music=aset.sound=!on;saveA();bgmSync();sfx('ui_tap');updToggles();});
$('endBtn').addEventListener('click',()=>{sfx('ui_tap');enterPlay('endless');});
$('frBtn').addEventListener('click',()=>{sfx('ui_tap');enterPlay('friend');});
document.querySelector('.back').addEventListener('click',()=>sfx('ui_back'));
$('lvGrid').addEventListener('click',e=>{
 const b=e.target.closest('.lc');if(!b)return;const n=+b.dataset.l;
 if(n>P.unlocked){b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');return;}
 sfx('ui_tap');enterPlay('level',n);
});
document.addEventListener('keydown',e=>{
 if(screen!=='pl')return;
 if(openOv==='resOv')return;
 if(e.key==='Escape'){if(openOv==='pauseOv'||openOv==='helpOv')closeOverlay();else if(!openOv&&!over)openOverlay('pauseOv');return;}
 if(e.key===' '){e.preventDefault();if(e.repeat)return;if(openOv==='pauseOv'||openOv==='helpOv')closeOverlay();else if(!openOv&&started&&!over)openOverlay('pauseOv');return;}
 if(paused){if(e.key==='Enter'&&openOv==='pauseOv'&&!(e.target.closest&&e.target.closest('button'))){closeOverlay();}return;}
 if(!started||over)return;
 if(e.key==='ArrowLeft'){col=(col+6)%7;e.preventDefault();sfx('tile_select');updSel();}
 else if(e.key==='ArrowRight'){col=(col+1)%7;e.preventDefault();sfx('tile_select');updSel();}
 else if(e.key==='Enter'&&!e.repeat&&!(e.target.closest&&e.target.closest('button,a'))){humanDrop(col);}
});

/* ---------- language ---------- */
function applyAuth(){
 document.querySelectorAll('.auth-area [data-auth-action="login"],.auth-area a,.auth-area button').forEach(el=>{
  const s=el.textContent.trim();if(s===AUTH.zh||s===AUTH.en){if(s!==AUTH[lang])el.textContent=AUTH[lang];}
 });
}
function applyLang(){
 lang=getLang();document.documentElement.lang=lang==='zh'?'zh-CN':'en';document.title=t('docTitle');
 const md=document.querySelector('meta[name="description"]');if(md)md.setAttribute('content',t('desc'));
 document.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=t(el.dataset.i18n);});
 document.querySelectorAll('[data-i18n-aria]').forEach(el=>{el.setAttribute('aria-label',t(el.dataset.i18nAria));});
 renderLevels();updAll();updToggles();if(res&&openOv==='resOv')renderResult();applyAuth();
}
window.addEventListener('storage',e=>{if(e.key==='playmini_lang')applyLang();});
const authArea=document.querySelector('.auth-area');
if(authArea)new MutationObserver(applyAuth).observe(authArea,{childList:true,subtree:true,characterData:true});

/* ---------- init ---------- */
document.querySelectorAll('[data-ico]').forEach(el=>{const [n,fb]=el.dataset.ico.split(':');el.innerHTML=ico(n,fb);});
buildBoard();screen='lv';applyLang();
/* cross-device level sync: server stores the highest level cleared (1-based);
   local P.unlocked is the highest level playable (= cleared + 1), so convert
   max_level -> max_level + 1 before taking the max. Async, non-blocking;
   on failure / not logged in, local progress is used as-is. */
if (window.PlayMiniProgress) PlayMiniProgress.getLevel('connect-four').then(function(r){
 if (r && r.ok && r.max_level) {
  var u=Math.min(50, Math.max(1, parseInt(r.max_level, 10) || 0) + 1);
  if (u > P.unlocked) { P.unlocked=u; save(); if (screen==='lv') renderLevels(); }
 }
}).catch(function(){});
})();
