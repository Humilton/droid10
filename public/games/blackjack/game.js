const $=id=>document.getElementById(id);
const scoreEl=$('score'),statusEl=$('status');
const dealerHandEl=$('dealerHand'),playerHandEl=$('playerHand');
const dealerTotalEl=$('dealerTotal'),playerTotalEl=$('playerTotal');
const dealerNoteEl=$('dealerNote'),playerNoteEl=$('playerNote');
const startBtn=$('startBtn'),restartBtn=$('restartBtn');
const hitBtn=$('hitBtn'),standBtn=$('standBtn'),dealBtn=$('dealBtn');
const helpBtn=$('helpBtn'),helpEl=$('help'),helpOk=$('helpOk');
const ovEl=$('overlay'),ovTitle=$('ovTitle'),ovDelta=$('ovDelta'),ovTotal=$('ovTotal'),ovNew=$('ovNew'),ovClose=$('ovClose');
const ovVs=$('ovVs'),ovStars=$('ovStars'),ovStreak=$('ovStreak');
const chipsN=$('chipsN'),winsN=$('winsN'),lossN=$('lossN'),pushN=$('pushN');
const tablesView=$('tablesView'),playView=$('playView'),tableList=$('tableList');
const totalCoinN=$('totalCoinN'),starTot=$('starTot'),coinN=$('coinN'),playTitle=$('playTitle');
const pauseBtn=$('pauseBtn'),soundBtn=$('soundBtn'),pmEl=$('pause'),pmResume=$('pmResume'),pmRestart=$('pmRestart'),pmBack=$('pmBack');
const musicSw=$('musicSw'),soundSw=$('soundSw'),howBtn=$('howBtn'),fxEl=$('bjFx'),burstEl=$('bjBurst');
const SUITS=[{s:'♠',red:false},{s:'♥',red:true},{s:'♦',red:true},{s:'♣',red:false}];
const RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const KEY='blackjack-progress-v1',OLD='blackjack-score',AKEY='blackjack-audio';
const IMG='images/ui/';
// Tables: all numbers derive from the bet (start = 10x, blackjack = 1.5x, double goal = 20x)
const TB=[{id:'casual',bet:50,cls:'easy',d:'dEasy',en:'Casual',zh:'休闲桌'},{id:'classic',bet:100,cls:'normal',d:'dNormal',en:'Classic',zh:'经典桌'},{id:'high',bet:250,cls:'hard',d:'dHard',en:'High Roller',zh:'豪客桌'}]
.map(T=>Object.assign(T,{start:10*T.bet,bj:1.5*T.bet,goal:20*T.bet}));
let P=null,cur=1,view='tables';
let deck=[],player=[],dealer=[],holeHidden=true,playerTurn=false,roundOver=true,dealerActive=false,pending=null;
let timer=null,last=null,statusState=null,dismissed=false;
let helpOpen=false,pauseOpen=false,paused=false,startTap=0,ovAt=0,helpAt=0,pmAt=0;
let lastDT='',lastPT='',starTimers=[];
let aud={music:true,sfx:true},gesture=false,bgm=null;

const I18N={
en:{back:'‹ All games',title:'Blackjack',intro:'Get closer to 21 than the dealer without going bust. Pick a table, place your bet, and beat the dealer — Blackjack pays 3 to 2.',
pick:'Choose your table',howTo:'How to play',dEasy:'Easy',dNormal:'Normal',dHard:'Hard',
betLine:'Bet {0}',startLine:'Start {0}',chipsLine:'Chips {0}',best:'Best streak {0}',goal:'Goal: win a hand · double your chips to {0} · win 3 in a row',playTitle:'{0} · {1} chips',
chips:'Chips',wins:'Wins',losses:'Losses',pushes:'Pushes',restart:'Restart',help:'Help',pause:'Pause',sound:'Sound',
paused:'Paused',resume:'Resume',restartBtn:'Restart',backTables:'Back to Tables',music:'Music',on:'On',off:'Off',
dealer:'Dealer',you:'Your hand',start:'Start',hit:'Hit',stand:'Stand',newRound:'New round',
helpTitle:'How to play',
help1:'Get closer to 21 than the dealer without going over. Ace counts 11 or 1; J, Q, K count 10.',
help2:'Each round bets your table\'s amount: Casual 50, Classic 100, High Roller 250. Blackjack (Ace + a 10-value card) pays 1.5×.',
help3:'The dealer hits until 17. A tie is a push and no chips change.',
help4:'Keys: H hit · S stand · N new round · Esc pause menu / close this panel.',
help5:'Three tables: Casual bets 50 (start 500), Classic 100 (start 1000), High Roller 250 (start 2500). Blackjack pays 75 / 150 / 375.',
help6:'Each table has 3 stars: first win, double your chips, win 3 in a row. Win +bet, Blackjack +1.5× bet, loss −bet, push no change. At 0 chips press Restart to refill this table; your record stays.',
help7:'Win several hands in a row at one table: 3+ gives a combo cheer. A push does not break your streak.',
gotIt:'Got it',
press:'Press Start to deal',fresh:'Fresh {0} chips. Press Start to deal.',outDeal:'Out of chips — press Restart for fresh chips.',dealing:'Dealing…',
turn:'Your turn: Hit or Stand?',total:'Your total is {0}. Hit or Stand?',dealerPlays:'Dealer plays…',
bust:'Bust! You went over 21 with {0}. -{1} chips.',dealerBust:'Dealer busts with {0}. You win {1} chips!',winMsg:'You win {0} to {1}! +{2} chips.',loseMsg:'Dealer wins {0} to {1}. -{2} chips.',pushMsg:'Push at {0}. No chips change hands.',
bjBoth:'Both have Blackjack — push.',bjWin:'Blackjack! You win {0} chips!',bjDealer:'Dealer has Blackjack. -{0} chips.',
again:'Press New round to play again.',out:'Out of chips — press Restart to refill.',
hole:'Dealer hole card hidden',bjNote:'Blackjack!',bustNote:'Bust!',
r_win:'You win!',r_blackjack:'Blackjack!',r_lose:'You lose',r_push:'Push',ovVs:'You {0} – Dealer {1}',ovDelta:'Chips {0}',ovTotal:'Table chips: {0}',ovStreak:'Win streak: {0}',ovNew:'New round',ovFresh:'Restart with fresh chips',ovClose:'Close',
onFire:'On fire!',bustFx:'BUST!',bjFx:'BLACKJACK!'},
zh:{back:'‹ 全部游戏',title:'二十一点',intro:'点数尽量接近 21 但不能爆牌，并且要比庄家更大。选一张牌桌下注，Blackjack 赔 1.5 倍。',
pick:'选择牌桌',howTo:'玩法说明',dEasy:'简单',dNormal:'普通',dHard:'困难',
betLine:'下注 {0}',startLine:'起始 {0}',chipsLine:'筹码 {0}',best:'最佳连胜 {0}',goal:'目标：赢一局 · 筹码翻倍到 {0} · 3 连胜',playTitle:'{0} · {1} 筹码',
chips:'筹码',wins:'胜',losses:'负',pushes:'平局',restart:'重新开始',help:'帮助',pause:'暂停',sound:'声音',
paused:'已暂停',resume:'继续',restartBtn:'重新开始',backTables:'返回牌桌选择',music:'音乐',on:'开',off:'关',
dealer:'庄家',you:'你的牌',start:'开始',hit:'要牌',stand:'停牌',newRound:'新一局',
helpTitle:'玩法说明',
help1:'点数尽量接近 21 但不能超过，并且要比庄家大。A 算 11 或 1，J、Q、K 算 10。',
help2:'每局下注额按牌桌走：休闲 50、经典 100、豪客 250；Blackjack（A + 10 点牌）赔 1.5 倍。',
help3:'庄家点数不足 17 必须继续要牌；点数相同为平局，筹码不变。',
help4:'键盘：H 要牌 · S 停牌 · N 新一局 · Esc 暂停菜单 / 关闭本面板。',
help5:'三张牌桌：休闲 下注 50（起始 500）、经典 100（起始 1000）、豪客 250（起始 2500）；Blackjack 赔 75 / 150 / 375。',
help6:'每桌 3 颗星：首胜、筹码翻倍、3 连胜。胜 +下注，Blackjack +1.5×下注，负 −下注，平局不变；筹码归零点重新开始即补满本桌筹码，战绩保留。',
help7:'同一牌桌连胜 3 场以上有连胜反馈；平局不中断连胜。',
gotIt:'知道了',
press:'点击开始发牌',fresh:'筹码已补满为 {0}。点击开始发牌。',outDeal:'筹码已归零——请按重新开始领取新筹码。',dealing:'发牌中…',
turn:'轮到你了：要牌还是停牌？',total:'你的点数是 {0}，要牌还是停牌？',dealerPlays:'庄家行动中…',
bust:'爆牌！你的点数 {0} 超过了 21，-{1} 筹码。',dealerBust:'庄家爆牌（{0} 点），你赢 {1} 筹码！',winMsg:'你以 {0} 比 {1} 获胜！+{2} 筹码。',loseMsg:'庄家以 {0} 比 {1} 获胜。-{2} 筹码。',pushMsg:'双方都是 {0} 点，平局，筹码不变。',
bjBoth:'双方都是 Blackjack，平局。',bjWin:'Blackjack！你赢 {0} 筹码！',bjDealer:'庄家 Blackjack，-{0} 筹码。',
again:'点击“新一局”继续。',out:'筹码已归零——请按重新开始补满筹码。',
hole:'庄家暗牌未亮',bjNote:'Blackjack！',bustNote:'爆牌！',
r_win:'你赢了！',r_blackjack:'Blackjack！',r_lose:'你输了',r_push:'平局',ovVs:'你 {0} – 庄家 {1}',ovDelta:'筹码 {0}',ovTotal:'本桌筹码：{0}',ovStreak:'连胜：{0}',ovNew:'新一局',ovFresh:'领新筹码再玩',ovClose:'关闭',
onFire:'连胜中！',bustFx:'爆牌！',bjFx:'BLACKJACK！'}
};
function getLang(){let l='en';try{l=localStorage.getItem('playmini_lang')||'en';}catch(e){}return String(l).toLowerCase().indexOf('zh')===0?'zh':'en';}
let lang=getLang();
function t(k,...a){let s=(I18N[lang]||I18N.en)[k];if(s==null)s=I18N.en[k];if(s==null)s=k;a.forEach((v,i)=>{s=s.split('{'+i+'}').join(v);});return s;}
function setStatus(key,args,suffix){statusState={key,args:args||[],suffix:suffix||''};statusEl.textContent=t(key,...statusState.args)+(statusState.suffix?' '+t(statusState.suffix):'');}

const AUTH={en:'Log in',zh:'登录'};
function applyAuth(){document.querySelectorAll('.auth-area [data-auth-action="login"]').forEach(b=>{if(b.textContent.trim()!==AUTH[lang])b.textContent=AUTH[lang];});}

/* ---------- progress ---------- */
const tb=()=>TB[cur];
const cc=()=>P.chips[tb().id];
function defP(){const o={chips:{},stars:{},wins:{},losses:{},pushes:{},streak:{},bestStreak:{}};TB.forEach(T=>{o.chips[T.id]=T.start;o.stars[T.id]=[false,false,false];['wins','losses','pushes','streak','bestStreak'].forEach(k=>{o[k][T.id]=0;});});return o;}
const okN=v=>typeof v==='number'&&isFinite(v)&&v>=0;
function load(){P=defP();let got=false;
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&typeof s==='object'){got=true;
TB.forEach(T=>{const id=T.id;
if(s.chips&&okN(s.chips[id]))P.chips[id]=Math.floor(s.chips[id]);
if(s.stars&&Array.isArray(s.stars[id]))P.stars[id]=[0,1,2].map(i=>!!s.stars[id][i]);
['wins','losses','pushes','streak','bestStreak'].forEach(k=>{if(s[k]&&okN(s[k][id]))P[k][id]=Math.floor(s[k][id]);});});}}catch(e){}
if(!got){try{const o=JSON.parse(localStorage.getItem(OLD));if(o&&typeof o==='object'){
if(okN(o.chips))P.chips.classic=Math.floor(o.chips);if(okN(o.wins))P.wins.classic=Math.floor(o.wins);if(okN(o.losses))P.losses.classic=Math.floor(o.losses);if(okN(o.pushes))P.pushes.classic=Math.floor(o.pushes);save();}}catch(e){}}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(P));}catch(e){}}
function starCount(){let n=0;TB.forEach(T=>P.stars[T.id].forEach(v=>{if(v)n++;}));return n;}

/* ---------- audio (shared library) ---------- */
const SFXF={tap:'ui_tap',back:'ui_back',deal:'tile_select',shuffle:'shuffle',win:'match_success',lose:'match_fail',bj:'combo',combo:'combo',settle:'settle'};
const sfxCache={};
function sfx(k){if(!aud.sfx)return;try{const f=SFXF[k];let a=sfxCache[f];if(!a)a=sfxCache[f]=new Audio('/shared/audio/'+f+'.mp3');const b=a.cloneNode();b.volume=.7;const p=b.play();if(p&&p.catch)p.catch(()=>{});}catch(e){}}
function bgmUpdate(){try{if(!bgm&&aud.music&&gesture){bgm=new Audio('/shared/audio/bgm.mp3');bgm.loop=true;bgm.volume=.35;}
if(bgm){if(aud.music&&gesture&&!document.hidden){const p=bgm.play();if(p&&p.catch)p.catch(()=>{});}else bgm.pause();}}catch(e){}}
function loadAudio(){try{const a=JSON.parse(localStorage.getItem(AKEY));if(a){aud.music=a.music!==false;aud.sfx=a.sfx!==false;}}catch(e){}}
function saveAudio(){try{localStorage.setItem(AKEY,JSON.stringify(aud));}catch(e){}}
function setSw(b,on){b.setAttribute('aria-checked',on?'true':'false');b.classList.toggle('on',on);b.textContent=t(on?'on':'off');}
function updAudioUI(){const on=aud.music||aud.sfx;
soundBtn.innerHTML='<img class="bj-ico" src="'+IMG+(on?'sound-on':'sound-off')+'.webp" alt="" data-fb="'+(on?'♪':'×')+'" onerror="imgFail(this)">';
setSw(musicSw,aud.music);setSw(soundSw,aud.sfx);}
function firstGesture(){if(gesture)return;gesture=true;bgmUpdate();}
['pointerdown','keydown','touchstart'].forEach(ev=>document.addEventListener(ev,firstGesture,{capture:true}));
document.addEventListener('visibilitychange',bgmUpdate);

/* ---------- cards ---------- */
function newDeck(){const d=[];for(const suit of SUITS)for(const rank of RANKS)d.push({rank,suit:suit.s,red:suit.red});for(let i=d.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const x=d[i];d[i]=d[j];d[j]=x;}return d;}
function value(hand){let total=0,aces=0;for(const c of hand){if(c.rank==='A'){aces++;total+=11;}else if(c.rank==='K'||c.rank==='Q'||c.rank==='J'){total+=10;}else{total+=parseInt(c.rank,10);}}while(total>21&&aces>0){total-=10;aces--;}return total;}
function isBlackjack(hand){return hand.length===2&&value(hand)===21;}
function cardEl(c,hidden){const d=document.createElement('div');d.className='bj-card'+(c.red&&!hidden?' red':'')+(hidden?' back':'');if(hidden){d.innerHTML='<span class="suit">?</span>';}else{d.innerHTML='<span class="rank">'+c.rank+'</span><span class="suit">'+c.suit+'</span>';}return d;}
function slotEl(){const d=document.createElement('div');d.className='bj-card slot';return d;}
// cached node per card: only brand-new cards animate (slide-in + gold mark), a revealed hole card flips
function cardNode(c,hidden){
if(c._el&&c._h===hidden)return c._el;
const el=cardEl(c,hidden),first=!c._seen,dl=c._d||0;c._el=el;c._h=hidden;c._seen=1;
if(c._f&&!hidden){el.classList.add('flip');c._f=0;}
else if(first){el.classList.add('deal');el.style.animationDelay=dl+'ms';}
if(c._m&&first){el.classList.add('new');setTimeout(()=>el.classList.remove('new'),600+dl);}
return el;}
function sync(box,nodes){Array.from(box.children).forEach(ch=>{if(nodes.indexOf(ch)<0)box.removeChild(ch);});nodes.forEach((n,i)=>{if(box.children[i]!==n)box.insertBefore(n,box.children[i]||null);});}
function setTotal(el,txt,isD){const prev=isD?lastDT:lastPT;if(isD)lastDT=txt;else lastPT=txt;
if(el.textContent!==txt)el.textContent=txt;
if(txt&&txt!==prev){el.classList.remove('pulse');void el.offsetWidth;el.classList.add('pulse');}}
function reveal(){if(holeHidden&&dealer[1])dealer[1]._f=1;holeHidden=false;}

/* ---------- render ---------- */
function render(){
const T=tb();
sync(dealerHandEl,dealer.length?dealer.map((c,i)=>cardNode(c,holeHidden&&i===1)):[slotEl(),slotEl()]);
sync(playerHandEl,player.length?player.map(c=>cardNode(c,false)):[slotEl(),slotEl()]);
setTotal(dealerTotalEl,dealer.length?('— '+(holeHidden?value([dealer[0]])+' + ?':value(dealer))):'',true);
setTotal(playerTotalEl,player.length?('— '+value(player)):'',false);
dealerNoteEl.textContent=holeHidden&&dealer.length?t('hole'):'';
playerNoteEl.textContent=!player.length?'':isBlackjack(player)?t('bjNote'):value(player)>21?t('bustNote'):'';
chipsN.textContent=P.chips[T.id];winsN.textContent=P.wins[T.id];lossN.textContent=P.losses[T.id];pushN.textContent=P.pushes[T.id];
coinN.textContent=P.chips[T.id];
const started=player.length>0;
startBtn.hidden=started;hitBtn.hidden=standBtn.hidden=dealBtn.hidden=!started;
hitBtn.disabled=!playerTurn||paused;standBtn.disabled=!playerTurn||paused;dealBtn.disabled=playerTurn||!!timer||dealerActive||paused;
}
function starsHTML(arr,lit){return arr.map((on,i)=>'<img class="bj-st'+((lit?lit[i]:on)?' on':'')+'" data-i="'+i+'" src="'+IMG+'star.webp" alt="" data-fb="★" onerror="imgFail(this)">').join('');}
function renderTables(){
let sum=0;
tableList.innerHTML=TB.map((T,i)=>{const id=T.id;sum+=P.chips[id];
return '<div class="bj-tcard '+T.cls+'" role="button" tabindex="0" data-i="'+i+'">'+
'<div class="bj-tc-h"><b>'+(lang==='zh'?T.zh:T.en)+' <small style="font-size:12px;font-weight:700;opacity:.7">'+t(T.d)+'</small></b><span class="bj-bet">'+t('betLine',T.bet)+'</span></div>'+
'<div class="bj-tc-m"><span><img class="bj-ico" src="'+IMG+'coin.webp" alt="" data-fb="●" onerror="imgFail(this)">'+t('chipsLine',P.chips[id])+'</span><span>'+t('startLine',T.start)+'</span></div>'+
'<div class="bj-tc-s"><div class="bj-stars">'+starsHTML(P.stars[id])+'</div><span class="bj-best"><img class="bj-ico" src="'+IMG+'trophy.webp" alt="" data-fb="🏆" onerror="imgFail(this)">'+t('best',P.bestStreak[id])+'</span></div>'+
'<div class="bj-tc-g">'+t('goal',T.goal)+'</div></div>';}).join('');
totalCoinN.textContent=sum;starTot.textContent=starCount();
}
function showOverlay(){
starTimers.forEach(clearTimeout);starTimers=[];
ovNew.textContent=(P&&cc()<=0)?t('ovFresh'):t('ovNew');
if(!last||dismissed){ovEl.hidden=true;return;}
const was=!ovEl.hidden;ovEl.hidden=false;if(!was)ovAt=Date.now();
const T=tb(),st=P.stars[T.id];
ovTitle.textContent=t('r_'+last.o);
ovVs.textContent=t('ovVs',last.pv,last.dv);
ovDelta.textContent=t('ovDelta',last.d>0?'+'+last.d:last.d<0?String(last.d):'±0');
ovTotal.textContent=t('ovTotal',cc());
ovStreak.textContent=P.streak[T.id]>0?t('ovStreak',P.streak[T.id]):'';
// old stars lit now; stars earned this round light one by one at 500/900/1300ms
const lit=st.map((on,i)=>on&&last.ns.indexOf(i)<0);
ovStars.innerHTML=starsHTML(st,lit);
last.ns.forEach((idx,k)=>{const delay=[500,900,1300][k]||1300,rem=delay-(Date.now()-last.t0);
const fire=()=>{const el=ovStars.querySelector('[data-i="'+idx+'"]');if(el){el.classList.add('on','pop');}};
if(rem<=0)fire();else starTimers.push(setTimeout(fire,rem));});
}
function fx(key,cls){fxEl.textContent=t(key);fxEl.className='bj-fx '+cls;void fxEl.offsetWidth;fxEl.classList.add('show');}
function burst(){burstEl.classList.remove('show');void burstEl.offsetWidth;burstEl.classList.add('show');}

/* ---------- round logic ---------- */
function stopT(){if(timer){clearInterval(timer);timer=null;}}
function startT(){if(!timer)timer=setInterval(step,500);}
function step(){
if(pending){const p=pending;pending=null;stopT();dealerActive=false;settle(...p);return;}
if(value(dealer)>=17){stopT();dealerActive=false;const pv=value(player),dv=value(dealer),B=tb().bet;
if(dv>21)settle('win','dealerBust',dv,B);else if(pv>dv)settle('win','winMsg',pv,dv,B);else if(pv<dv)settle('lose','loseMsg',dv,pv,B);else settle('push','pushMsg',pv);}
else{const c=deck.pop();c._m=1;dealer.push(c);sfx('deal');render();}}
function settle(outcome,key,...args){
stopT();dealerActive=false;pending=null;roundOver=true;playerTurn=false;reveal();
const T=tb(),id=T.id,win=outcome==='win'||outcome==='blackjack';let d=0;
if(outcome==='win'){P.wins[id]++;d=T.bet;}else if(outcome==='blackjack'){P.wins[id]++;d=T.bj;}else if(outcome==='lose'){P.losses[id]++;d=-T.bet;}else{P.pushes[id]++;}
P.chips[id]=Math.max(0,P.chips[id]+d);
if(win){P.streak[id]++;if(P.streak[id]>P.bestStreak[id])P.bestStreak[id]=P.streak[id];}else if(outcome==='lose'){P.streak[id]=0;}
const st=P.stars[id],ns=[];
if(win&&!st[0]){st[0]=true;ns.push(0);}
if(P.chips[id]>=T.goal&&!st[1]){st[1]=true;ns.push(1);}
if(P.streak[id]>=3&&!st[2]){st[2]=true;ns.push(2);}
save();
last={o:outcome,d,pv:value(player),dv:value(dealer),ns,t0:Date.now()};dismissed=false;
setStatus(key,args,P.chips[id]<=0?'out':'again');render();showOverlay();
if(outcome==='blackjack'){sfx('bj');fx('bjFx','gold');burst();}
else if(outcome==='win')sfx('win');
else if(outcome==='lose'){sfx('lose');if(key==='bust')fx('bustFx','red');}
else sfx('settle');
if(win&&P.streak[id]>=3){setTimeout(()=>{if(view==='play'){fx('onFire','gold');if(outcome!=='blackjack')sfx('combo');}},outcome==='blackjack'?900:300);}
}
function dealerPlay(){reveal();dealerActive=true;if(!paused)startT();render();}
function deal(){
if(playerTurn||timer||dealerActive||paused)return;
const T=tb();
if(cc()<=0){setStatus('outDeal');render();return;}
last=null;dismissed=false;showOverlay();
deck=newDeck();sfx('shuffle');
player=[deck.pop(),deck.pop()];dealer=[deck.pop(),deck.pop()];holeHidden=true;roundOver=false;lastDT=lastPT='';
[player[0],dealer[0],player[1],dealer[1]].forEach((c,i)=>{c._d=i*100;if(i===3)c._m=1;setTimeout(()=>sfx('deal'),120+i*100);});
const pb=isBlackjack(player),db=isBlackjack(dealer);
if(pb||db){playerTurn=false;setStatus('dealing');
pending=pb&&db?['push','bjBoth']:pb?['blackjack','bjWin',T.bj]:['lose','bjDealer',T.bet];dealerActive=true;startT();}
else{playerTurn=true;setStatus('turn');}
render();}
function hit(){if(!playerTurn||paused)return;const c=deck.pop();c._m=1;player.push(c);sfx('deal');
if(value(player)>21){settle('lose','bust',value(player),tb().bet);}else{setStatus('total',[value(player)]);render();}}
function stand(){if(!playerTurn||paused)return;playerTurn=false;sfx('tap');setStatus('dealerPlays');render();dealerPlay();}
function resetRound(){stopT();dealerActive=false;pending=null;player=[];dealer=[];holeHidden=true;roundOver=true;playerTurn=false;last=null;dismissed=false;lastDT=lastPT='';}
function restart(){const T=tb(),was=P.chips[T.id];resetRound();
if(was<T.start)P.chips[T.id]=T.start; // top up only; record, stars and streak are kept
save();setStatus(was<T.start?'fresh':'press',was<T.start?[T.start]:[]);render();showOverlay();}

/* ---------- pause / help / views ---------- */
function setPaused(){paused=helpOpen||pauseOpen;if(paused)stopT();else if(dealerActive&&view==='play')startT();render();}
function openPause(){if(view!=='play'||pauseOpen)return;pauseOpen=true;pmEl.hidden=false;pmAt=Date.now();setPaused();}
function closePause(){pauseOpen=false;pmEl.hidden=true;setPaused();}
function openHelp(){helpOpen=true;helpEl.hidden=false;helpAt=Date.now();setPaused();}
function closeHelp(){helpOpen=false;helpEl.hidden=true;setPaused();}
function updTitle(){const T=tb();playTitle.textContent=t('playTitle',lang==='zh'?T.zh:T.en,T.bet);}
function openTable(i){cur=i;resetRound();view='play';startTap=Date.now();tablesView.hidden=true;playView.hidden=false;
setStatus(cc()<=0?'outDeal':'press');updTitle();render();showOverlay();window.scrollTo(0,0);}
function backToTables(){resetRound();pauseOpen=false;pmEl.hidden=true;helpOpen=false;helpEl.hidden=true;paused=false;view='tables';
playView.hidden=true;tablesView.hidden=false;renderTables();window.scrollTo(0,0);}
const recent=(t0)=>Date.now()-t0<250;

/* ---------- events ---------- */
startBtn.addEventListener('click',()=>{startTap=Date.now();deal();});
dealBtn.addEventListener('click',()=>{if(recent(startTap))return;deal();});
hitBtn.addEventListener('click',()=>{if(recent(startTap))return;hit();});
standBtn.addEventListener('click',()=>{if(recent(startTap))return;stand();});
restartBtn.addEventListener('click',()=>{if(paused)return;sfx('tap');restart();});
ovNew.addEventListener('click',()=>{if(recent(ovAt)||paused)return;if(cc()<=0){P.chips[tb().id]=tb().start;save();}deal();});
ovClose.addEventListener('click',()=>{if(recent(ovAt))return;sfx('tap');dismissed=true;showOverlay();});
helpBtn.addEventListener('click',()=>{sfx('tap');if(!helpOpen)openHelp();else if(!recent(helpAt))closeHelp();});
howBtn.addEventListener('click',()=>{sfx('tap');openHelp();});
helpOk.addEventListener('click',()=>{if(recent(helpAt))return;sfx('back');closeHelp();});
pauseBtn.addEventListener('click',()=>{sfx('tap');openPause();});
pmResume.addEventListener('click',()=>{if(recent(pmAt))return;sfx('tap');closePause();});
pmRestart.addEventListener('click',()=>{if(recent(pmAt))return;sfx('tap');closePause();restart();});
pmBack.addEventListener('click',()=>{if(recent(pmAt))return;sfx('back');backToTables();});
musicSw.addEventListener('click',()=>{if(recent(pmAt))return;aud.music=!aud.music;saveAudio();updAudioUI();bgmUpdate();sfx('tap');});
soundSw.addEventListener('click',()=>{if(recent(pmAt))return;aud.sfx=!aud.sfx;saveAudio();updAudioUI();sfx('tap');});
soundBtn.addEventListener('click',()=>{const on=aud.music||aud.sfx;aud.music=aud.sfx=!on;saveAudio();updAudioUI();bgmUpdate();sfx('tap');});
tableList.addEventListener('click',e=>{const c=e.target.closest('.bj-tcard');if(!c)return;sfx('tap');openTable(+c.getAttribute('data-i'));});
tableList.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const c=e.target.closest('.bj-tcard');if(!c)return;e.preventDefault();sfx('tap');openTable(+c.getAttribute('data-i'));});
document.addEventListener('keydown',e=>{
if(e.key==='Escape'){if(helpOpen){closeHelp();e.preventDefault();}else if(view==='play'){if(pauseOpen)closePause();else openPause();e.preventDefault();}return;}
if(e.ctrlKey||e.metaKey||e.altKey)return;
if(view!=='play'||paused)return;
const k=e.key.toLowerCase();if(k==='h')hit();else if(k==='s')stand();else if(k==='n')deal();});
window.addEventListener('storage',e=>{if(e.key==='playmini_lang')applyLang();});
const authArea=document.querySelector('.auth-area');
if(authArea)new MutationObserver(applyAuth).observe(authArea,{childList:true,subtree:true,characterData:true});

function applyLang(){lang=getLang();document.documentElement.lang=lang==='zh'?'zh-CN':'en';document.title=t('title')+' — PlayMini';
document.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=t(el.getAttribute('data-i18n'));});
document.querySelectorAll('[data-i18n-aria]').forEach(el=>{el.setAttribute('aria-label',t(el.getAttribute('data-i18n-aria')));});
if(statusState)setStatus(statusState.key,statusState.args,statusState.suffix);
updTitle();updAudioUI();renderTables();render();showOverlay();applyAuth();}

load();loadAudio();
applyLang();
