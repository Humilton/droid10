(()=>{
const $=id=>document.getElementById(id);
const boardEl=$('board'),statusEl=$('status'),wrap=$('wrap'),wline=$('wline'),startWrap=$('startWrap'),endBox=$('endBox'),endTitle=$('endTitle'),endStars=$('endStars'),endRw=$('endRw'),pauseBox=$('pauseBox'),helpBox=$('helpBox');
const I18N={
en:{back:'‹ All games',title:'Tic-Tac-Toe',pageTitle:'Tic Tac Toe Game — Play Tic Tac Toe Online Free | Droid10',seoTitle:'Play Tic Tac Toe Online',seoText:'This free tic tac toe game lets you play tic tac toe online against the computer or a friend on the same device. Get three X or O marks in a row, column or diagonal to win. No download or sign-up needed — it runs right in your browser on phone and PC.',intro:'Get three in a row, column, or diagonal before your opponent does.',wins:'Wins',losses:'Losses',draws:'Draws',streak:'Streak',restart:'Restart',mode:'Switch mode',help:'Help',pause:'Pause',mute:'Sound on/off',start:'Start',again:'Play Again',backModes:'Back to Modes',resume:'Resume',rst:'Restart',paused:'Paused',music:'Music',sound:'Sound',howTo:'How to play',helpTitle:'How to play',gotIt:'Got it',
h1:'You play X. Place marks in turn; the first to get three in a row, column or diagonal wins.',h2:'↻ starts a new round and keeps the score; ⇄ switches mode. On desktop you can also use the arrow keys and Enter.',h3:'AI levels: Easy plays randomly, Normal wins or blocks when it can, Hard uses minimax and never loses.',h4:'Stars & coins: Easy 1 star, Normal 2, Hard 3. A win gives +10 coins, your first win adds +5 per star, a draw gives +2. 2 Players mode earns no stars or coins.',h5:'Streak: win 3 or more in a row in the same mode for combo sound and an On fire! pop-up.',
easy:'Easy',normal:'Normal',hard:'Hard','2p':'2 Players',rule_easy:'Computer plays random moves',rule_normal:'Wins and blocks, otherwise random',rule_hard:'Perfect play — never loses',rule_2p:'Take turns with a friend',
t_easy:'Easy · vs Computer',t_normal:'Normal · vs Computer',t_hard:'Hard · vs Computer',t_2p:'2 Players',best:'Best streak',noReward:'No stars or coins',
sq:'Square ',press:'Press Start',yourTurn:'Your turn (X)',thinking:'Computer thinking…',youWin:'You win!',compWins:'Computer wins!',oWins:'O wins!',xWins:'X wins!',draw:"It's a draw!",xMove:'X to move',oMove:'O to move',fire:'On fire!',coinsLine:'+{n} coins',firstLine:'First-win bonus +{n} coins',streakLine:'Win streak: {n}'},
zh:{back:'‹ 所有游戏',title:'井字棋',pageTitle:'井字棋 — Droid10',seoTitle:'在线玩井字棋',seoText:'免费在线井字棋：和电脑对战，或与朋友在同一台设备上轮流落子，先把三个 X 或 O 连成一线获胜。免下载、免注册，手机和电脑浏览器直接玩。',intro:'在 3×3 棋盘上轮流落子，先连成一线的一方获胜。',wins:'胜',losses:'负',draws:'平',streak:'连胜',restart:'重开',mode:'切换模式',help:'帮助',pause:'暂停',mute:'声音开/关',start:'开始',again:'再来一局',backModes:'返回模式选择',resume:'继续',rst:'重新开始',paused:'已暂停',music:'音乐',sound:'音效',howTo:'玩法说明',helpTitle:'玩法',gotIt:'知道了',
h1:'你执 X，双方轮流落子，先连成行、列或对角线的一方获胜。',h2:'↻ 开新一局（计分保留），⇄ 切换模式。桌面端可用方向键移动、Enter 落子。',h3:'AI 三档：简单随机落子；普通能赢就赢、能堵就堵；困难使用 minimax，永不输。',h4:'星星与金币：简单 1 星、普通 2 星、困难 3 星；胜 +10 金币，首胜另加 5×星数，平局 +2；双人模式不计星星与金币。',h5:'连胜：同一模式连胜 3 场以上，有连胜音效和飘字反馈。',
easy:'简单',normal:'普通',hard:'困难','2p':'双人对战',rule_easy:'电脑随机落子',rule_normal:'能赢就赢、能堵就堵，否则随机',rule_hard:'完美对弈，永不输',rule_2p:'和朋友轮流落子',
t_easy:'简单 · 人机对战',t_normal:'普通 · 人机对战',t_hard:'困难 · 人机对战',t_2p:'双人对战',best:'最佳连胜',noReward:'不计星星与金币',
sq:'第',press:'点击开始',yourTurn:'轮到你了（X）',thinking:'电脑思考中…',youWin:'你赢了！',compWins:'电脑获胜！',oWins:'O 获胜！',xWins:'X 获胜！',draw:'平局！',xMove:'X 落子',oMove:'O 落子',fire:'连胜中！',coinsLine:'+{n} 金币',firstLine:'首胜奖励 +{n} 金币',streakLine:'当前连胜：{n}'}};
const AUTH={en:{login:'Log in'},zh:{login:'登录'}};
function lang(){let l='en';try{l=(localStorage.getItem('playmini_lang')||'en').toLowerCase().startsWith('zh')?'zh':'en';}catch(e){}return l;}
function T(k,v){let s=I18N[lang()][k];if(s===undefined)s=I18N.en[k]!==undefined?I18N.en[k]:k;if(v)for(const n in v)s=s.split('{'+n+'}').join(v[n]);return s;}

/* ---------- progress ---------- */
const PK='tic-tac-toe-progress-v1',MODES=['easy','normal','hard','2p'],STARS={easy:1,normal:2,hard:3};
function num(v){v=+v;return isFinite(v)&&v>0?Math.floor(v):0;}
function loadP(){const p={coins:0,stars:{easy:0,normal:0,hard:0},wins:0,losses:0,draws:0,streak:{easy:0,normal:0,hard:0},bestStreak:{easy:0,normal:0,hard:0}};let raw=null;try{raw=localStorage.getItem(PK);}catch(e){}
if(raw){try{const o=JSON.parse(raw)||{};p.coins=num(o.coins);p.wins=num(o.wins);p.losses=num(o.losses);p.draws=num(o.draws);['easy','normal','hard'].forEach(k=>{p.stars[k]=o.stars&&o.stars[k]?1:0;p.streak[k]=num(o.streak&&o.streak[k]);p.bestStreak[k]=num(o.bestStreak&&o.bestStreak[k]);});}catch(e){}}
else{try{const s=JSON.parse(localStorage.getItem('tic-tac-toe-score')||'null');if(s){p.wins=num(s.w);p.losses=num(s.l);p.draws=num(s.d);}}catch(e){}}
return p;}
const P=loadP();
function saveP(){try{localStorage.setItem(PK,JSON.stringify(P));}catch(e){}}

/* ---------- audio (shared library) ---------- */
const AF={tap:'ui_tap.mp3',back:'ui_back.mp3',place:'tile_select.mp3',win:'match_success.mp3',lose:'match_fail.mp3',draw:'settle.mp3',settle:'settle.mp3',combo:'combo.mp3'};
const AC={};let aud={music:true,sound:true},gest=false,bgm=null;
try{const a=JSON.parse(localStorage.getItem('tic-tac-toe-audio')||'null');if(a){aud.music=a.music!==false;aud.sound=a.sound!==false;}}catch(e){}
try{bgm=new Audio('/shared/audio/bgm.mp3');bgm.loop=true;bgm.volume=.35;}catch(e){}
function sfx(k){if(!aud.sound)return;try{const a=AC[k]||(AC[k]=new Audio('/shared/audio/'+AF[k]));a.currentTime=0;const p=a.play();if(p&&p.catch)p.catch(()=>{});}catch(e){}}
function syncMusic(){if(!bgm)return;try{if(aud.music&&gest&&!document.hidden){const p=bgm.play();if(p&&p.catch)p.catch(()=>{});}else bgm.pause();}catch(e){}}
function saveAud(){try{localStorage.setItem('tic-tac-toe-audio',JSON.stringify(aud));}catch(e){}}
function audUI(){const any=aud.music||aud.sound;[['swMusic','music'],['swSound','sound']].forEach(([id,k])=>{$(id).classList.toggle('on',aud[k]);$(id).setAttribute('aria-checked',aud[k]?'true':'false');});$('muteImg').src=any?'images/ui/sound-on.webp':'images/ui/sound-off.webp';$('muteFb').textContent=any?'🔊':'🔇';}
function firstGesture(){gest=true;['click','keydown','touchend'].forEach(ev=>document.removeEventListener(ev,firstGesture,true));syncMusic();}
['click','keydown','touchend'].forEach(ev=>document.addEventListener(ev,firstGesture,true));
document.addEventListener('visibilitychange',syncMusic);

/* ---------- state ---------- */
const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let board=Array(9).fill(''),turn='X',over=true,mode='hard',scr='modes',sel=4,started=false,keyUsed=false,last=-1,popIdx=-1,statusKey='press',winLine=null,res=null;
let cpuTimer=0,cpuPending=false,endTimer=0,popAt=0,ignoreUntil=0,starTimers=[];
const G=fn=>e=>{if(Date.now()-popAt<250)return;fn(e);};
function frozen(){return !pauseBox.hidden||!helpBox.hidden;}
function freeze(){if(cpuTimer){clearTimeout(cpuTimer);cpuTimer=0;cpuPending=true;}}
function thaw(){if(!frozen()&&cpuPending){cpuPending=false;schedCpu();}}
function schedCpu(){clearTimeout(cpuTimer);cpuTimer=setTimeout(()=>{cpuTimer=0;computerMove();},350);}

/* ---------- logic ---------- */
function winner(b){for(const line of lines){const[a,c,d]=line;if(b[a]&&b[a]===b[c]&&b[a]===b[d])return{player:b[a],line};}return null;}
function full(b){return b.every(v=>v);}
function emptyCells(b){return b.map((v,i)=>v?'':i).filter(v=>v!=='');}
function rnd(a){return a[Math.floor(Math.random()*a.length)];}
function minimax(b,player){const w=winner(b);if(w)return w.player==='O'?10:-10;if(full(b))return 0;let best=player==='O'?-Infinity:Infinity;for(const i of emptyCells(b)){b[i]=player;const s=minimax(b,player==='O'?'X':'O');b[i]='';best=player==='O'?Math.max(best,s):Math.min(best,s);}return best;}
function aiPick(){const cells=emptyCells(board);
if(mode==='easy')return rnd(cells);
if(mode==='normal'){for(const i of cells){board[i]='O';const w=winner(board);board[i]='';if(w)return i;}for(const i of cells){board[i]='X';const w=winner(board);board[i]='';if(w)return i;}return rnd(cells);}
let best=-Infinity,move=cells[0];for(const i of cells){board[i]='O';const s=minimax(board,'X');board[i]='';if(s>best){best=s;move=i;}}return move;}
function computerMove(){if(over||!started)return;if(frozen()){cpuPending=true;return;}if(!emptyCells(board).length)return;const m=aiPick();board[m]='O';last=m;popIdx=m;sfx('place');finishTurn();}
function play(i){if(over||board[i]||!started||frozen()||Date.now()<ignoreUntil)return;if(mode!=='2p'&&turn!=='X')return;sfx('place');board[i]=turn;last=i;popIdx=i;finishTurn();}
function setStatus(k){statusKey=k;statusEl.textContent=T(k);}
function finishTurn(){const w=winner(board),ai=mode!=='2p';
if(w){over=true;winLine=w.line;res={type:'win',coins:0,bonus:0,first:false,streak:0};
if(w.player==='X'){P.wins++;sfx('win');setStatus(ai?'youWin':'xWins');
if(ai){res.coins=10;P.coins+=10;if(!P.stars[mode]){res.first=true;res.bonus=5*STARS[mode];P.coins+=res.bonus;P.stars[mode]=1;}
P.streak[mode]++;res.streak=P.streak[mode];if(P.streak[mode]>P.bestStreak[mode])P.bestStreak[mode]=P.streak[mode];
if(res.streak>=3)setTimeout(()=>{sfx('combo');floatTxt(T('fire'),18);},750);}}
else{P.losses++;res.type=ai?'lose':'win';sfx(ai?'lose':'win');setStatus(ai?'compWins':'oWins');if(ai)P.streak[mode]=0;}
floatTxt(T(statusKey),35);afterEnd();return;}
if(full(board)){over=true;res={type:'draw',coins:0,bonus:0,first:false,streak:0};P.draws++;sfx('draw');if(ai){P.coins+=2;res.coins=2;P.streak[mode]=0;}setStatus('draw');floatTxt(T('draw'),35);afterEnd();return;}
turn=turn==='X'?'O':'X';setStatus(ai?(turn==='X'?'yourTurn':'thinking'):(turn==='X'?'xMove':'oMove'));render();if(ai&&turn==='O')schedCpu();}
function afterEnd(){saveP();updateHud();render();showEnd();}

/* ---------- render ---------- */
function cellLabel(i,v){return lang()==='zh'?T('sq')+(i+1)+'格'+(v?' '+v:''):T('sq')+(i+1)+(v?' '+v:'');}
function render(){boardEl.innerHTML='';const w=winner(board),wl=w?w.line:null;
board.forEach((v,i)=>{const b=document.createElement('button');b.type='button';
b.className='ttt-cell'+(v==='X'?' x':v==='O'?' o':'')+(i===last?' last':'')+(i===popIdx?' pop':'')+(wl&&wl.includes(i)?' win':'')+(keyUsed&&started&&!over&&i===sel?' sel':'');
if(v){const s=document.createElement('span');s.className='m';s.textContent=v;b.appendChild(s);}
b.disabled=over||!!v;b.setAttribute('aria-label',cellLabel(i,v));b.addEventListener('click',()=>play(i));boardEl.appendChild(b);});
popIdx=-1;if(wl){winLine=wl;placeLine();}else{wline.setAttribute('hidden','');wline.classList.remove('go');}}
function placeLine(){const l=winLine;if(!l)return;const a=boardEl.children[l[0]],b=boardEl.children[l[2]];if(!a||!b)return;
let x1=a.offsetLeft+a.offsetWidth/2,y1=a.offsetTop+a.offsetHeight/2,x2=b.offsetLeft+b.offsetWidth/2,y2=b.offsetTop+b.offsetHeight/2;
const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,e=a.offsetWidth*.28;x1-=dx/len*e;y1-=dy/len*e;x2+=dx/len*e;y2+=dy/len*e;
['wl1','wl2'].forEach(id=>{const n=$(id);n.setAttribute('x1',x1);n.setAttribute('y1',y1);n.setAttribute('x2',x2);n.setAttribute('y2',y2);});
if(wline.hasAttribute('hidden')){wline.removeAttribute('hidden');wline.classList.remove('go');void wline.getBoundingClientRect();wline.classList.add('go');}}
window.addEventListener('resize',()=>{if(over&&winLine&&!wline.hasAttribute('hidden'))placeLine();});
function floatTxt(s,top){const d=document.createElement('div');d.className='ttt-float';d.textContent=s;d.style.top=top+'%';wrap.appendChild(d);setTimeout(()=>d.remove(),1600);}
function updateHud(){$('sw').textContent=P.wins;$('sl').textContent=P.losses;$('sd').textContent=P.draws;$('stk').textContent=mode==='2p'?'–':P.streak[mode];updateCoins();}
function updateCoins(){document.querySelectorAll('.coinN').forEach(e=>{e.textContent=P.coins;});}
function applyTitle(){$('gTitle').textContent=T('t_'+mode);}
const starHTML=c=>'<span class="ttt-sico '+c+'"><img src="images/ui/star.webp" alt="" onerror="this.replaceWith(\'★\')"></span>';

/* ---------- end card ---------- */
function rwHTML(){if(mode==='2p')return T('noReward');if(!res)return '';let h='';
if(res.type==='win'){h+='<div><b>'+T('coinsLine',{n:res.coins})+'</b></div>';if(res.first)h+='<div><b>'+T('firstLine',{n:res.bonus})+'</b></div>';h+='<div>'+T('streakLine',{n:res.streak})+'</div>';}
else if(res.type==='draw')h+='<div><b>'+T('coinsLine',{n:res.coins})+'</b></div>';
return h;}
function showEnd(){clearTimeout(endTimer);endTimer=setTimeout(()=>{if(!over||!started)return;
endTitle.textContent=T(statusKey);endRw.innerHTML=rwHTML();endStars.innerHTML='';
endBox.classList.toggle('top',!!(winLine&&winLine.some(i=>i>=6)));
if(mode!=='2p'&&res&&res.type==='win'){const n=STARS[mode],anim=res.first;for(let i=0;i<n;i++){const d=document.createElement('span');d.className='ttt-bs'+(!anim&&i<n?' lit':'');d.innerHTML='<img src="images/ui/star.webp" alt="" onerror="this.replaceWith(\'★\')">';endStars.appendChild(d);}
if(anim)[500,900,1300].slice(0,n).forEach((ms,i)=>starTimers.push(setTimeout(()=>{const el=endStars.children[i];if(el)el.classList.add('lit');},ms)));}
popAt=Date.now();endBox.hidden=false;if(!res||res.type!=='draw')sfx('settle');},1000);}

/* ---------- rounds & screens ---------- */
function resetBoard(){clearTimeout(cpuTimer);cpuTimer=0;cpuPending=false;clearTimeout(endTimer);starTimers.forEach(clearTimeout);starTimers=[];board=Array(9).fill('');turn='X';over=false;last=-1;sel=4;popIdx=-1;winLine=null;res=null;endBox.hidden=true;wline.setAttribute('hidden','');wline.classList.remove('go');}
function beginRound(){resetBoard();started=true;startWrap.hidden=true;setStatus(mode==='2p'?'xMove':'yourTurn');updateHud();render();}
function openMode(m){mode=m;resetBoard();started=false;startWrap.hidden=false;ignoreUntil=Date.now()+250;setStatus('press');show('game');applyTitle();updateHud();render();}
function show(s){scr=s;$('modeScreen').hidden=s!=='modes';$('gameScreen').hidden=s!=='game';window.scrollTo(0,0);if(s==='modes'){renderCards();}}
function backToModes(){pauseBox.hidden=true;helpBox.hidden=true;resetBoard();started=false;over=true;show('modes');}
function renderCards(){$('cards').innerHTML=MODES.map(m=>{const ai=m!=='2p';let st='',bt;
if(ai){for(let i=0;i<STARS[m];i++)st+=starHTML(P.stars[m]?'':'dim');bt='<img src="images/ui/trophy.webp" alt="" onerror="this.replaceWith(\'🏆\')">'+T('best')+': '+P.bestStreak[m];}else{st='';bt=T('noReward');}
return '<button type="button" class="ttt-mc ttt-m-'+m+'" data-mode="'+m+'"><b class="ttt-mn">'+T(m)+'</b><span class="ttt-mr">'+T('rule_'+m)+'</span><span class="ttt-ms">'+st+'</span><span class="ttt-mb">'+bt+'</span></button>';}).join('');
let n=0;['easy','normal','hard'].forEach(k=>{n+=P.stars[k]*STARS[k];});$('totStars').textContent=n+'/6';}
$('cards').addEventListener('click',e=>{const c=e.target.closest('[data-mode]');if(!c)return;sfx('tap');openMode(c.dataset.mode);});

/* ---------- pause / help ---------- */
function openPause(){popAt=Date.now();pauseBox.hidden=false;freeze();}
function closePause(){pauseBox.hidden=true;thaw();}
function openHelp(){popAt=Date.now();helpBox.hidden=false;freeze();}
function closeHelp(){helpBox.hidden=true;thaw();}

/* ---------- events ---------- */
$('startBtn').addEventListener('click',()=>{sfx('tap');ignoreUntil=Date.now()+250;beginRound();});
$('restartBtn').addEventListener('click',()=>{sfx('tap');beginRound();});
$('modeBtn').addEventListener('click',()=>{sfx('tap');mode=MODES[(MODES.indexOf(mode)+1)%4];applyTitle();beginRound();});
$('helpBtn').addEventListener('click',()=>{sfx('tap');openHelp();});
$('howBtn').addEventListener('click',()=>{sfx('tap');openHelp();});
$('pauseBtn').addEventListener('click',()=>{sfx('tap');if(pauseBox.hidden)openPause();});
$('resumeBtn').addEventListener('click',G(()=>{sfx('tap');closePause();}));
$('pRestart').addEventListener('click',G(()=>{sfx('tap');pauseBox.hidden=true;beginRound();}));
$('pBack').addEventListener('click',G(()=>{sfx('back');backToModes();}));
$('againBtn').addEventListener('click',G(()=>{sfx('tap');beginRound();}));
$('endBack').addEventListener('click',G(()=>{sfx('back');backToModes();}));
$('helpOk').addEventListener('click',G(()=>{sfx('tap');closeHelp();}));
$('swMusic').addEventListener('click',G(()=>{aud.music=!aud.music;saveAud();audUI();syncMusic();sfx('tap');}));
$('swSound').addEventListener('click',G(()=>{aud.sound=!aud.sound;saveAud();audUI();sfx('tap');}));
$('muteBtn').addEventListener('click',()=>{const any=aud.music||aud.sound;aud.music=aud.sound=!any;saveAud();audUI();syncMusic();sfx('tap');});
document.addEventListener('keydown',e=>{
if(e.key==='Escape'){if(!helpBox.hidden){closeHelp();return;}if(scr!=='game')return;if(!pauseBox.hidden){closePause();return;}if(!endBox.hidden)return;openPause();return;}
if(scr!=='game'||frozen()||!started||over)return;
if(e.key==='Enter'&&keyUsed&&(e.target===document.body||(e.target.classList&&e.target.classList.contains('ttt-cell')))){e.preventDefault();play(sel);return;}
if(e.key==='ArrowRight')sel=(sel+1)%9;else if(e.key==='ArrowLeft')sel=(sel+8)%9;else if(e.key==='ArrowDown')sel=(sel+3)%9;else if(e.key==='ArrowUp')sel=(sel+6)%9;else return;
e.preventDefault();keyUsed=true;render();});

/* ---------- language ---------- */
function applyAuth(){const l=lang();document.querySelectorAll('.auth-area [data-auth-action="login"]').forEach(el=>{if(el.textContent!==AUTH[l].login)el.textContent=AUTH[l].login;});}
function applyLang(){const l=lang();document.documentElement.lang=l==='zh'?'zh-CN':'en';document.title=T('pageTitle');
document.querySelectorAll('[data-i18n]').forEach(e=>{e.textContent=T(e.dataset.i18n);});
document.querySelectorAll('[data-i18n-aria]').forEach(e=>e.setAttribute('aria-label',T(e.dataset.i18nAria)));
applyTitle();statusEl.textContent=T(statusKey);if(!endBox.hidden){endTitle.textContent=T(statusKey);endRw.innerHTML=rwHTML();}
renderCards();render();applyAuth();}
window.addEventListener('storage',e=>{if(e.key==='playmini_lang')applyLang();});
const authArea=document.querySelector('.auth-area');if(authArea)new MutationObserver(applyAuth).observe(authArea,{childList:true,subtree:true,characterData:true});

/* ---------- init ---------- */
saveP();audUI();updateHud();setStatus('press');applyLang();show('modes');
})();
