const $=id=>document.getElementById(id);
const boardEl=$('board'),scoreEl=$('score'),statusEl=$('status'),blkEl=$('blkN'),whtEl=$('whtN'),recEl=$('record');
const startWrap=$('startWrap'),helpPanel=$('helpPanel'),helpBtn=$('helpBtn'),ovl=$('overlay'),modeBtn=$('modeBtn'),pauseMenu=$('pauseMenu'),modePage=$('modePage'),gamePage=$('gamePage'),boardWrap=$('boardWrap');
let board,turn,over=true,started=false,mode='easy',sel=19,gen=0,kbd=false,result=null,statusFn=null,fl=[],lastIdx=-1,pend=-1;
let paused=false,page='mode',tOpen=0,startAt=0,pauseOpen=false,helpOpen=false;
const DIRS=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const EMPTY=0,BLACK=1,WHITE=2;
const MODES=['easy','normal','hard','2p'],STAR={easy:1,normal:2,hard:3},NK={easy:'mEasy',normal:'mNormal',hard:'mHard','2p':'m2p'},DK={easy:'dEasy',normal:'dNormal',hard:'dHard','2p':'d2p'};

/* ---------- i18n ---------- */
const I18N={
en:{title:'Reversi',back:'‹ All games',desc:"Outflank your opponent and flip their discs on the 8x8 board. Play against the computer or a friend; the most discs at the end wins.",
howTo:'How to play',start:'Start',gotIt:'Got it',again:'Play Again',backModes:'Back to Modes',resume:'Resume',restart:'Restart',paused:'Paused',music:'Music',sound:'Sound',
pauseAria:'Pause',muteAria:'Sound on/off',restartAria:'New game',helpAria:'Help',modeAria:'Switch mode',boardAria:'Reversi board',vsComp:'vs Computer',
mEasy:'Easy',mNormal:'Normal',mHard:'Hard',m2p:'2 Players',
dEasy:'Random legal moves',dNormal:'Corners +20, edges +3, flips',dHard:'Looks two moves ahead',d2p:'Take turns on one screen',noStar:'No stars',best:'Best streak {n}',
rec:'Wins {w} · Losses {l} · Draws {d}',
h1:"Place a disc so it traps your opponent's discs in a line — every trapped disc flips to your colour.",h2:'Yellow dots show legal moves. If you have no move, your turn is skipped.',h3:'When neither side can move, the side with more discs wins. You play Black.',
h4:'↻ starts a new game (scores are kept); ⇄ switches mode. PC: use the arrow keys to move and Enter to place.',
h5:'AI: Easy plays random legal moves; Normal prefers corners (+20), edges (+3), avoids squares next to corners (−8) and flips many; Hard looks two steps ahead.',
h6:'Stars: Easy 1, Normal 2, Hard 3 (first win only). Coins: win +10, first win another +5 per star, draw +2. 2 Players earns no stars or coins.',
h7:'Win 3 or more games in a row in one mode for a combo cheer.',
pressStart:'Press Start',yourTurn:'Your turn (Black)',thinking:'Computer thinking…',blackMove:'Black to move',whiteMove:'White to move',
passMsg:'{who} had no move — turn passes.',whoYou:'You',whoComp:'Computer',whoBlack:'Black',whoWhite:'White',
noMoves:'No moves for either side.',gameOver:'Game over: ',bw:'Black wins {bl}–{wh}!',ww:'White wins {wh}–{bl}!',dr:'Draw {bl}–{wh}!',
ovWin:'You win!',ovLose:'You lose',ovDraw:'Draw',ovBlack:'Black wins!',ovWhite:'White wins!',
coinWin:'Win +{n} coins',coinFirst:'First win bonus +{n}',coinDraw:'Draw +{n} coins',coinNone:'No coins this time',streak:'Win streak: {n}',fire:'On fire!',
sq:'Square',black:'Black',white:'White',legal:'legal move'},
zh:{title:'黑白棋',back:'‹ 全部游戏',desc:'夹住对手的棋子并翻转它们，最后棋盘上颜色更多的一方获胜。可以挑战电脑，也可以和朋友对战。',
howTo:'玩法说明',start:'开始',gotIt:'知道了',again:'再来一局',backModes:'返回模式选择',resume:'继续',restart:'重新开始',paused:'已暂停',music:'音乐',sound:'音效',
pauseAria:'暂停',muteAria:'声音开关',restartAria:'新一局',helpAria:'帮助',modeAria:'切换模式',boardAria:'黑白棋棋盘',vsComp:'电脑对战',
mEasy:'简单',mNormal:'普通',mHard:'困难',m2p:'双人对战',
dEasy:'随机合法落子',dNormal:'角+20、边+3、翻子多优先',dHard:'向前看两步',d2p:'同屏轮流落子',noStar:'不计星',best:'最佳连胜 {n}',
rec:'胜 {w} · 负 {l} · 平 {d}',
h1:'落子时要在某个方向上夹住对手的棋子，被夹住的棋子都会翻成你的颜色。',h2:'黄色圆点表示可落子的位置。无子可下时，自动跳过回合。',h3:'双方都无子可下时，棋子多的一方获胜。你执黑。',
h4:'↻ 开新一局（计分保留）；⇄ 切换模式。电脑端可用方向键移动、回车落子。',
h5:'AI：简单随机落子；普通优先占角（+20）、占边（+3），避开角旁（−8），翻子多优先；困难会向前看两步。',
h6:'星星：简单 1 颗、普通 2 颗、困难 3 颗（仅首胜）。金币：胜 +10，首胜另加每颗星 +5，平局 +2。双人对战不计星星与金币。',
h7:'同一模式连胜 3 场以上，会有连胜音效和提示。',
pressStart:'点击开始',yourTurn:'轮到你了（黑）',thinking:'电脑思考中…',blackMove:'轮到黑方',whiteMove:'轮到白方',
passMsg:'{who}无子可下，跳过回合。',whoYou:'你',whoComp:'电脑',whoBlack:'黑方',whoWhite:'白方',
noMoves:'双方都无子可下。',gameOver:'游戏结束：',bw:'黑方胜 {bl}–{wh}！',ww:'白方胜 {wh}–{bl}！',dr:'平局 {bl}–{wh}！',
ovWin:'你赢了！',ovLose:'你输了',ovDraw:'平局',ovBlack:'黑方获胜！',ovWhite:'白方获胜！',
coinWin:'获胜 +{n} 金币',coinFirst:'首胜奖励 +{n}',coinDraw:'平局 +{n} 金币',coinNone:'本局无金币',streak:'连胜：{n}',fire:'连胜中！',
sq:'格',black:'黑',white:'白',legal:'可落子'}
};
function lang(){try{return String(localStorage.getItem('playmini_lang')||'en').toLowerCase().indexOf('zh')===0?'zh':'en';}catch(e){return 'en';}}
function T(k){const d=I18N[lang()];return d[k]!==undefined?d[k]:I18N.en[k];}
function F(k,o){return T(k).replace(/\{(\w+)\}/g,(m,x)=>o[x]);}
function setStatus(fn){statusFn=fn;statusEl.textContent=fn();}

/* ---------- auth button i18n ---------- */
const AUTH={en:{login:'Log in'},zh:{login:'登录'}};
function applyAuth(){const a=document.querySelector('.auth-area');if(!a)return;const L=lang();a.querySelectorAll('button,a').forEach(el=>{const t=(el.textContent||'').trim();if(el.getAttribute('data-auth-action')==='login'||t==='登录'||t==='Log in'){if(el.textContent!==AUTH[L].login)el.textContent=AUTH[L].login;}});}

/* ---------- progress ---------- */
const PK='reversi-progress-v1';let P;
function defP(){return{coins:0,stars:{easy:0,normal:0,hard:0},wins:0,losses:0,draws:0,streak:{easy:0,normal:0,hard:0},bestStreak:{easy:0,normal:0,hard:0}};}
function saveP(){try{localStorage.setItem(PK,JSON.stringify(P));}catch(e){}}
function loadP(){P=defP();let raw=null;try{raw=localStorage.getItem(PK);}catch(e){}
if(raw){try{const s=JSON.parse(raw);P.coins=+s.coins||0;P.wins=+s.wins||0;P.losses=+s.losses||0;P.draws=+s.draws||0;
for(const m of['easy','normal','hard']){P.stars[m]=s.stars&&s.stars[m]?1:0;P.streak[m]=+(s.streak&&s.streak[m])||0;P.bestStreak[m]=+(s.bestStreak&&s.bestStreak[m])||0;}}catch(e){}}
else{try{const o=JSON.parse(localStorage.getItem('reversi-score')||'{}');P.wins=+o.wins||0;P.losses=+o.losses||0;P.draws=+o.draws||0;}catch(e){}saveP();}}
function setCoins(){document.querySelectorAll('.rv-cn').forEach(e=>{e.textContent=P.coins;});}
function totalStars(){let n=0;for(const m of['easy','normal','hard'])if(P.stars[m])n+=STAR[m];return n;}

/* ---------- audio (shared library) ---------- */
const SRC={tap:'ui_tap',back:'ui_back',place:'tile_select',flip:'match_success',combo:'combo',win:'match_success',lose:'match_fail',draw:'settle',settle:'settle'};
const A={music:true,sound:true};try{Object.assign(A,JSON.parse(localStorage.getItem('reversi-audio')||'{}'));}catch(e){}
const pool={};let bgm=null,gesture=false;
function sfx(n){if(!A.sound)return;try{if(!pool[n])pool[n]=new Audio('/shared/audio/'+SRC[n]+'.mp3');const a=pool[n];a.currentTime=0;const p=a.play();if(p&&p.catch)p.catch(()=>{});}catch(e){}}
function syncMusic(){try{if(!bgm){bgm=new Audio('/shared/audio/bgm.mp3');bgm.loop=true;bgm.volume=.35;}if(A.music&&gesture){const p=bgm.play();if(p&&p.catch)p.catch(()=>{});}else bgm.pause();}catch(e){}}
function firstGesture(){if(gesture)return;gesture=true;syncMusic();}
['pointerdown','keydown','touchstart'].forEach(ev=>document.addEventListener(ev,firstGesture,{passive:true}));
function saveA(){try{localStorage.setItem('reversi-audio',JSON.stringify(A));}catch(e){}}
function iconBtn(el,src,fb){el.textContent='';const im=new Image();im.className='rv-ico';im.alt='';im.onerror=()=>{el.textContent=fb;};im.src=src;el.appendChild(im);}
function refreshAudio(){$('swMusic').setAttribute('aria-pressed',String(A.music));$('swSound').setAttribute('aria-pressed',String(A.sound));iconBtn($('muteBtn'),'images/ui/'+((A.music||A.sound)?'sound-on':'sound-off')+'.webp',(A.music||A.sound)?'♪':'✕');}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button,a');if(!b||b.classList.contains('rev-cell')||b.dataset.nosfx)return;sfx('tap');},true);
const G=fn=>e=>{if(Date.now()-tOpen<250)return;fn(e);};

/* ---------- views ---------- */
function starImg(lit,pop){return '<img class="rv-st'+(lit?'':' dim')+(pop?' pop':'')+'" src="images/ui/star.webp" alt="" onerror="imgFb(this,\'★\')">';}
function renderModes(){
let h='';
for(const m of MODES){
let stars=m==='2p'?'<span>'+T('noStar')+'</span>':Array.from({length:STAR[m]},()=>starImg(!!P.stars[m])).join('');
let best=m==='2p'?'':'<img src="images/ui/trophy.webp" alt="" onerror="imgFb(this,\'🏆\')">'+F('best',{n:P.bestStreak[m]});
h+='<button type="button" class="rv-mc rv-m-'+m+'" data-m="'+m+'"><b class="rv-mn">'+T(NK[m])+'</b><span class="rv-md">'+T(DK[m])+'</span><span class="rv-ms">'+stars+'</span><span class="rv-mb">'+best+'</span></button>';}
$('modeGrid').innerHTML=h;$('totStars').textContent=totalStars();setCoins();}
$('modeGrid').addEventListener('click',e=>{const b=e.target.closest('.rv-mc');if(b)enterGame(b.dataset.m);});
function showPage(p){page=p;modePage.hidden=p!=='mode';gamePage.hidden=p!=='game';window.scrollTo(0,0);}
function updateTop(){$('gTitle').textContent=mode==='2p'?T('m2p'):T(NK[mode])+' · '+T('vsComp');}
function refreshMode(){modeBtn.textContent='⇄';const n=mode==='2p'?T('m2p'):T(NK[mode]);modeBtn.setAttribute('aria-label',T('modeAria')+': '+n);modeBtn.title=n;}
function applyLang(){
document.documentElement.lang=lang()==='zh'?'zh-CN':'en';document.title=T('title')+' — PlayMini';
document.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=T(el.getAttribute('data-i18n'));});
document.querySelectorAll('[data-i18n-aria]').forEach(el=>{el.setAttribute('aria-label',T(el.getAttribute('data-i18n-aria')));});
renderModes();updateTop();refreshMode();refreshAudio();if(statusFn)statusEl.textContent=statusFn();fillOverlay();render();applyAuth();}

/* ---------- game logic ---------- */
function opp(p){return p===BLACK?WHITE:BLACK;}
function onBoard(r,c){return r>=0&&r<8&&c>=0&&c<8;}
function flipsFor(b,r,c,p){if(b[r*8+c]!==EMPTY)return[];const out=[];for(const[dr,dc]of DIRS){const line=[];let nr=r+dr,nc=c+dc;while(onBoard(nr,nc)&&b[nr*8+nc]===opp(p)){line.push(nr*8+nc);nr+=dr;nc+=dc;}if(line.length&&onBoard(nr,nc)&&b[nr*8+nc]===p)out.push(...line);}return out;}
function legalMoves(b,p){const m=[];for(let i=0;i<64;i++){if(flipsFor(b,Math.floor(i/8),i%8,p).length)m.push(i);}return m;}
function counts(b){let bl=0,wh=0;for(const v of b){if(v===BLACK)bl++;else if(v===WHITE)wh++;}return{bl,wh};}
function cpu(){return mode!=='2p';}
function updateScore(){const{bl,wh}=counts(board);blkEl.textContent=bl;whtEl.textContent=wh;scoreEl.setAttribute('aria-label',T('black')+' '+bl+' / '+T('white')+' '+wh);recEl.hidden=!cpu();recEl.textContent=F('rec',{w:P.wins,l:P.losses,d:P.draws});}
function render(){
const human=!over&&started&&(mode==='2p'||turn===BLACK);
const legal=human?new Set(legalMoves(board,turn)):new Set();
const fm=new Map(fl.map((x,k)=>[x,k]));fl=[];const pl=pend;pend=-1;
boardEl.innerHTML='';
board.forEach((v,i)=>{const b=document.createElement('button');b.type='button';
b.className='rev-cell'+((kbd&&started&&!over&&!paused&&i===sel)?' selected':'')+((i===lastIdx&&v)?' last':'');
b.setAttribute('aria-label',T('sq')+' '+(Math.floor(i/8)+1)+','+(i%8+1)+(v===BLACK?' '+T('black'):v===WHITE?' '+T('white'):legal.has(i)?' '+T('legal'):''));
if(v===BLACK||v===WHITE){const s=document.createElement('span');s.className='disc '+(v===BLACK?'black':'white');
if(fm.has(i)){s.className+=' flip';s.style.setProperty('--d',(fm.get(i)*90)+'ms');}else if(i===pl)s.className+=' drop';b.appendChild(s);}
else if(legal.has(i)){const s=document.createElement('span');s.className='hint-dot';b.appendChild(s);}
b.disabled=!legal.has(i);
b.addEventListener('click',()=>{if(paused||Date.now()-startAt<250)return;kbd=false;play(i);});
boardEl.appendChild(b);});
updateScore();}
function floatText(t){const d=document.createElement('div');d.className='rv-float';d.textContent=t;boardWrap.appendChild(d);setTimeout(()=>d.remove(),1400);}
function fillOverlay(){if(!result)return;const r=result;let title;
if(r.mode==='2p')title=T(r.k==='bw'?'ovBlack':r.k==='ww'?'ovWhite':'ovDraw');else title=T(r.k==='bw'?'ovWin':r.k==='ww'?'ovLose':'ovDraw');
$('ovTitle').textContent=title;
$('ovScore').textContent=T('black')+' '+r.bl+' – '+T('white')+' '+r.wh;
const st=$('ovStars');
if(r.mode!=='2p'&&r.k==='bw'){let h='';for(let i=0;i<STAR[r.mode];i++)h+=starImg(!r.newStar&&true||i<r.shown,r.newStar&&i===r.shown-1);st.innerHTML=h;st.hidden=false;}else st.hidden=true;
const c=[];
if(r.mode!=='2p'){if(r.k==='bw'){c.push(F('coinWin',{n:10}));if(r.bonus)c.push(F('coinFirst',{n:r.bonus}));}else if(r.k==='dr')c.push(F('coinDraw',{n:2}));else c.push(T('coinNone'));}
$('ovCoins').innerHTML=c.map(x=>'<div>'+x+'</div>').join('');
$('ovStreak').textContent=(r.mode!=='2p'&&r.k==='bw'&&r.streak>1)?F('streak',{n:r.streak}):'';}
function endGame(reasonKey){
over=true;const g=gen;const{bl,wh}=counts(board);const k=bl>wh?'bw':wh>bl?'ww':'dr';
const r=result={k,bl,wh,mode,reasonKey:reasonKey||null,bonus:0,newStar:false,streak:0,shown:0};
if(cpu()){
if(k==='bw'){P.wins++;P.coins+=10;P.streak[mode]++;if(P.streak[mode]>P.bestStreak[mode])P.bestStreak[mode]=P.streak[mode];
if(!P.stars[mode]){P.stars[mode]=1;r.bonus=5*STAR[mode];P.coins+=r.bonus;r.newStar=true;}r.streak=P.streak[mode];}
else if(k==='ww'){P.losses++;P.streak[mode]=0;}
else{P.draws++;P.streak[mode]=0;P.coins+=2;}
saveP();setCoins();renderModes();}
setStatus(()=>{let s=F(r.k,{bl:r.bl,wh:r.wh});if(r.mode==='2p')s=T('gameOver')+s;return r.reasonKey?T(r.reasonKey)+' '+s:s;});
render();
setTimeout(()=>{if(g!==gen)return;
sfx(k==='dr'?'draw':(cpu()&&k==='ww')?'lose':'win');
if(cpu()&&k==='bw'&&r.streak>=3){floatText(T('fire')+' ×'+r.streak);setTimeout(()=>sfx('combo'),600);}
setTimeout(()=>{if(g!==gen)return;sfx('settle');},300);
fillOverlay();ovl.hidden=false;tOpen=Date.now();
if(r.newStar){[500,900,1300].slice(0,STAR[r.mode]).forEach((ms,i)=>setTimeout(()=>{if(result===r&&g===gen){r.shown=i+1;fillOverlay();}},ms));}
},550);}
function later(g,ms,fn){setTimeout(function f(){if(g!==gen||over)return;if(paused){setTimeout(f,200);return;}fn();},ms);}
function advance(){
const g=gen;const myMoves=legalMoves(board,turn);
if(myMoves.length){const t=turn;setStatus(()=>mode==='2p'?(t===BLACK?T('blackMove'):T('whiteMove')):t===BLACK?T('yourTurn'):T('thinking'));render();
if(cpu()&&turn===WHITE&&!over)later(g,400,computerMove);return;}
const otherMoves=legalMoves(board,opp(turn));
if(!otherMoves.length){endGame('noMoves');return;}
const passed=turn;turn=opp(turn);
setStatus(()=>{const m=mode==='2p'?(passed===BLACK?'whoBlack':'whoWhite'):(passed===BLACK?'whoYou':'whoComp');return F('passMsg',{who:T(m)});});
render();later(g,900,advance);}
function applyMove(i){const r=Math.floor(i/8),c=i%8,flips=flipsFor(board,r,c,turn);if(!flips.length)return false;
board[i]=turn;for(const f of flips)board[f]=turn;fl=flips.slice();lastIdx=i;pend=i;
const n=flips.length;sfx('place');setTimeout(()=>sfx(n>=3?'combo':'flip'),160);
turn=opp(turn);return true;}
function play(i){if(!started||over||paused)return;if(cpu()&&turn!==BLACK)return;if(!applyMove(i))return;advance();}
function heur(b,i,p){const r=Math.floor(i/8),c=i%8;let score=flipsFor(b,r,c,p).length;if((r===0||r===7)&&(c===0||c===7))score+=20;else if(r===0||r===7||c===0||c===7)score+=3;if((r===1||r===6)&&(c===1||c===6))score-=8;return score;}
function sim(b,i,p){const nb=b.slice();const f=flipsFor(b,Math.floor(i/8),i%8,p);nb[i]=p;for(const x of f)nb[x]=p;return nb;}
function computerMove(){if(over||!cpu()||turn!==WHITE)return;const moves=legalMoves(board,WHITE);if(!moves.length){advance();return;}
let best=moves[0];
if(mode==='easy')best=moves[Math.floor(Math.random()*moves.length)];
else{let bestScore=-Infinity;for(const i of moves){let score=heur(board,i,WHITE);
if(mode==='hard'){const nb=sim(board,i,WHITE),om=legalMoves(nb,BLACK);let ob=0;if(om.length){ob=-Infinity;for(const j of om){const v=heur(nb,j,BLACK);if(v>ob)ob=v;}}score-=ob;}
if(score>bestScore){bestScore=score;best=i;}}}
applyMove(best);advance();}
function resetBoard(){board=Array(64).fill(EMPTY);board[27]=WHITE;board[28]=BLACK;board[35]=BLACK;board[36]=WHITE;turn=BLACK;sel=19;kbd=false;result=null;fl=[];lastIdx=-1;pend=-1;}
function newGame(){
gen++;resetBoard();over=false;started=true;closePause();closeHelp();paused=false;
startWrap.hidden=true;ovl.hidden=true;updateTop();refreshMode();
setStatus(()=>mode==='2p'?T('blackMove'):T('yourTurn'));render();}
function enterGame(m){mode=m;gen++;resetBoard();over=true;started=false;pauseOpen=false;helpOpen=false;pauseMenu.hidden=true;helpPanel.hidden=true;paused=false;
startWrap.hidden=false;ovl.hidden=true;showPage('game');updateTop();refreshMode();setStatus(()=>T('pressStart'));render();}
function backToModes(){gen++;over=true;started=false;pauseOpen=false;helpOpen=false;pauseMenu.hidden=true;helpPanel.hidden=true;paused=false;ovl.hidden=true;showPage('mode');renderModes();}

/* ---------- pause / help ---------- */
function openPause(){if(page!=='game')return;pauseOpen=true;pauseMenu.hidden=false;tOpen=Date.now();paused=true;}
function closePause(){pauseOpen=false;pauseMenu.hidden=true;paused=helpOpen&&page==='game';}
function openHelp(){helpOpen=true;helpPanel.hidden=false;tOpen=Date.now();if(page==='game')paused=true;}
function closeHelp(){helpOpen=false;helpPanel.hidden=true;paused=pauseOpen&&page==='game';}
$('pauseBtn').addEventListener('click',openPause);
$('resumeBtn').addEventListener('click',G(closePause));
$('pRestart').addEventListener('click',G(newGame));
$('pBack').addEventListener('click',G(()=>{sfx('back');backToModes();}));
$('backBtn2').addEventListener('click',G(()=>{sfx('back');backToModes();}));
$('helpBtn').addEventListener('click',openHelp);
$('howBtn').addEventListener('click',openHelp);
$('helpClose').addEventListener('click',G(closeHelp));
$('swMusic').addEventListener('click',()=>{A.music=!A.music;saveA();refreshAudio();syncMusic();});
$('swSound').addEventListener('click',()=>{A.sound=!A.sound;saveA();refreshAudio();});
$('muteBtn').addEventListener('click',()=>{const on=A.music||A.sound;A.music=A.sound=!on;saveA();refreshAudio();syncMusic();});

/* ---------- controls ---------- */
$('startBtn').addEventListener('click',()=>{startAt=Date.now();newGame();});
$('restartBtn').addEventListener('click',newGame);
$('againBtn').addEventListener('click',G(newGame));
modeBtn.addEventListener('click',()=>{mode=MODES[(MODES.indexOf(mode)+1)%MODES.length];newGame();});
document.addEventListener('keydown',e=>{
if(e.key==='Escape'){e.preventDefault();if(helpOpen)closeHelp();else if(page==='game'){if(pauseOpen)closePause();else openPause();}return;}
if(paused||page!=='game'||helpOpen)return;
const tg=e.target&&e.target.tagName;if(tg==='INPUT'||tg==='TEXTAREA')return;
if(!started||over)return;
if(e.key==='ArrowRight'){sel=(sel+1)%64;e.preventDefault();}else if(e.key==='ArrowLeft'){sel=(sel+63)%64;e.preventDefault();}else if(e.key==='ArrowDown'){sel=(sel+8)%64;e.preventDefault();}else if(e.key==='ArrowUp'){sel=(sel+56)%64;e.preventDefault();}else if(e.key==='Enter'||e.key===' '){kbd=true;play(sel);e.preventDefault();}else return;
kbd=true;render();});
window.addEventListener('storage',e=>{if(e.key==='playmini_lang')applyLang();});

/* ---------- init ---------- */
loadP();resetBoard();iconBtn($('pauseBtn'),'images/ui/pause.webp','II');
const authArea=document.querySelector('.auth-area');
if(authArea)new MutationObserver(applyAuth).observe(authArea,{childList:true,subtree:true,characterData:true});
setStatus(()=>T('pressStart'));
applyLang();showPage('mode');
