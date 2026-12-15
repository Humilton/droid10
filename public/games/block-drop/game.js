(function(){
'use strict';
const $=id=>document.getElementById(id);
const cv=$('cv'),ctx=cv.getContext('2d'),hc=$('holdCv'),nc=$('nextCv');
const SH=[[[1,1,1,1]],[[1,1],[1,1]],[[0,1,0],[1,1,1]],[[1,0,0],[1,1,1]],[[0,0,1],[1,1,1]],[[1,1,0],[0,1,1]],[[0,1,1],[1,1,0]]];
const CO=['#22d3ee','#facc15','#a78bfa','#f97316','#3b82f6','#4ade80','#f87171'];
const TN=['cyan','yellow','purple','orange','blue','green','red'];
const TI=[[5,900],[6,850],[7,780],[8,700],[10,620],[12,540],[14,460],[16,380],[18,300],[20,240]];
const FONT='"PingFang SC","Microsoft YaHei",Arial,sans-serif';
const PK='block-drop-progress-v1';

/* ---------- i18n ---------- */
const I18N={
en:{docTitle:'Block Drop — PlayMini',metaDesc:'Drop falling blocks, complete full rows, and keep the stack from reaching the top.',
 back:'‹ All games',title:'Block Drop',endless:'Endless Mode',best:'Best {n}',goal:'Clear {n} lines · {ms}ms',
 lvT:'Level {n} · {name}',endT:'Endless',bestL:'Best',score:'Score',lines:'Lines',next:'Next',hold:'Hold',
 togo:'Clear {n} more',speed:'Drop {n}ms',start:'Start',paused:'Paused',resume:'Resume',restart:'Restart',toLv:'Back to Levels',
 music:'Music',sound:'Sound',pClear:'Clear Row',pSlow:'Slow-Mo 10s',slowOn:'Slow {n}s',
 hint:'Swipe or arrows move · double-tap/↑ rotate · Space drop · C hold · P pause',
 win:'Level Clear!',lose:'Game Over',newBest:'New best!',coinsGain:'Coins +{n}',linesOf:'Lines {a}/{b}',nextLv:'Next Level',retry:'Retry',again:'Play Again',
 totalLines:'Lines cleared {n}',recL:'Best lines {n}',recS:'Best score {n}',combo:'Combo ×{n}',tetris:'TETRIS!',
 helpTitle:'How to play',gotIt:'Got it',
 h1:'Goal: clear {n} lines. The block drops every {ms}ms; it gets faster on later levels.',
 h1e:'Endless: no goal. Start at 800ms; every 10 lines the drop gets 30ms faster. Play until the stack hits the top.',
 h2:'Hold (C) stores the current block, once per block. Next shows the following block. The faded ghost shows where it will land.',
 h3:'Power-ups cost 15 coins each, once per game: Clear Row removes the bottom filled row; Slow-Mo slows the drop for 10 seconds.',
 h4:'Keys: ← → move, ↓ soft drop, ↑/X rotate, Space hard drop, P pause. Touch: swipe to move, swipe down to soft drop, double-tap to rotate, or use the buttons.',
 aPause:'Pause',aHelp:'How to play',aMute:'Mute',boardLabel:'Block Drop board',aL:'Move left',aR:'Move right',aRot:'Rotate',aD:'Soft drop',aDrop:'Hard drop'},
zh:{docTitle:'方块下落 — PlayMini',metaDesc:'摆放下落的方块，填满整行即可消除。别让方块堆到顶。',
 back:'‹ 所有游戏',title:'方块下落',endless:'无尽模式',best:'最高 {n}',goal:'消除 {n} 行 · {ms}ms',
 lvT:'第 {n} 关 · {name}',endT:'无尽模式',bestL:'最高分',score:'得分',lines:'消行',next:'下一个',hold:'暂存',
 togo:'还差 {n} 行',speed:'下落 {n}ms',start:'开始',paused:'已暂停',resume:'继续',restart:'重新开始',toLv:'返回关卡',
 music:'音乐',sound:'音效',pClear:'清除底行',pSlow:'慢速 10 秒',slowOn:'慢速 {n} 秒',
 hint:'滑动或方向键移动 · 双击/↑ 旋转 · 空格硬降 · C 暂存 · P 暂停',
 win:'过关！',lose:'游戏结束',newBest:'新纪录！',coinsGain:'金币 +{n}',linesOf:'消行 {a}/{b}',nextLv:'下一关',retry:'再试一次',again:'再玩一次',
 totalLines:'共消除 {n} 行',recL:'最高行数 {n}',recS:'最高得分 {n}',combo:'连击 ×{n}',tetris:'四行同消！',
 helpTitle:'玩法说明',gotIt:'知道了',
 h1:'目标：消除 {n} 行。方块每 {ms}ms 下落一格，越往后的关卡越快。',
 h1e:'无尽模式：没有目标。从 800ms 开始，每消 10 行下落加快 30ms，堆到顶为止。',
 h2:'暂存（C）可存放当前方块，每块限换 1 次。“下一个”显示接下来的方块。半透明的幽灵方块显示落点。',
 h3:'道具每次 15 金币、每局各限 1 次：清除底行会消掉最底下一行非空行；慢速让下落变慢 10 秒。',
 h4:'键盘：← → 移动，↓ 软降，↑/X 旋转，空格硬降，P 暂停。触屏：滑动移动，下滑软降，双击旋转，也可用下方按钮。',
 aPause:'暂停',aHelp:'玩法说明',aMute:'静音',boardLabel:'方块下落棋盘',aL:'向左移动',aR:'向右移动',aRot:'旋转',aD:'软降',aDrop:'硬降'}};
const LN={
en:'Meadow Morning|Little Barn|Sunny Path|Hay Bale Hop|Seedling Start|Haystack Row|Wooden Fence|Apple Basket|Stone Wall|Garden Gate|Busy Bee|Quick Carrot|Hopping Rabbit|Windmill Spin|Egg Dash|Row Rustler|Tractor Trail|Pumpkin Patch|Corn Maze|Fox Chase|Breezy Hill|Rolling Cart|Dandelion Dash|River Rush|Kite Day|Berry Chain|Honey Combo|Sunflower Streak|Clover Cascade|Harvest Chain|Tight Squeeze|Foggy Lane|Creek Crossing|Last Haystack|Close Call|Rocket Rooster|Storm Barn|Lightning Hay|Gale Orchard|Thunder Trot|Silo Builder|Tower of Hay|Golden Granary|Cloud Stacker|Barn Master|Field Champion|Golden Harvest|Rainbow Farm|Starlit Meadow|Legendary Stacker'.split('|'),
zh:'清晨草地|小谷仓|阳光小路|草垛跳跳|种子起步|草垛成行|木栅栏|苹果篮|石头墙|花园小门|忙碌蜜蜂|快手胡萝卜|蹦跳兔|风车旋转|鸡蛋冲刺|行列牧人|拖拉机小道|南瓜地|玉米迷宫|追狐狸|微风山坡|滚动小车|蒲公英冲刺|小河急流|放风筝日|浆果连锁|蜂蜜连击|向日葵连串|三叶草瀑布|丰收连锁|挤得紧紧|雾中小巷|过小溪|最后草垛|惊险一刻|火箭公鸡|风暴谷仓|闪电干草|大风果园|雷霆奔跑|筒仓建造师|草垛高塔|金色粮仓|云端堆叠|谷仓大师|田野冠军|金色丰收|彩虹农场|星光草地|传奇堆叠师'.split('|')};
const TIERN={en:['First Drop','Steady Stack','Quick Hands','Line Hunter','Speed Up','Combo Time','Narrow Escape','Turbo Drop','Master Stacker','Block Legend'],
 zh:['初次下落','稳稳堆叠','手速初练','消行猎手','速度提升','连锁时刻','险中求胜','疾速下落','堆叠大师','方块传奇']};
let lang='en';
function rl(){try{const v=localStorage.getItem('playmini_lang');return v&&String(v).toLowerCase().indexOf('zh')===0?'zh':'en';}catch(e){return 'en';}}
function T(k,p){let s=(I18N[lang]&&I18N[lang][k])||I18N.en[k]||k;if(p)for(const n in p)s=s.split('{'+n+'}').join(String(p[n]));return s;}
const AUTH=[['登录','Log in'],['注册','Sign up'],['退出','Log out']];
function applyAuth(l){const r=document.querySelector('.auth-area');if(!r)return;const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT,null);let n;
 while((n=w.nextNode())){const x=n.nodeValue.trim();if(!x)continue;for(let j=0;j<AUTH.length;j++){const p=AUTH[j];if(x===p[0]||x===p[1]){const g=l==='zh'?p[0]:p[1];if(x!==g)n.nodeValue=n.nodeValue.replace(x,g);break;}}}}

/* ---------- image fallback ---------- */
function imgFail(im){if(im.dataset&&im.dataset.ft!=null&&im.parentNode){const s=document.createElement('span');s.textContent=im.dataset.ft;s.className=(im.className?im.className+' ':'')+'ft';im.replaceWith(s);}else im.style.display='none';}
document.addEventListener('error',e=>{if(e.target&&e.target.tagName==='IMG')imgFail(e.target);},true);
const IM=TN.map((n,i)=>{const im=new Image();im.ok=false;im.onload=()=>{im.ok=true;drawPrev();};im.onerror=()=>{im.ok=false;};im.src='images/tile-'+n+'.webp';return im;});

/* ---------- progress ---------- */
let P={unlocked:1,stars:{},bestScore:{},coins:0,endlessBest:{lines:0,score:0}};
function saveP(){try{localStorage.setItem(PK,JSON.stringify(P));}catch(e){}}
function loadP(){try{const r=localStorage.getItem(PK);
 if(r){const o=JSON.parse(r);P.unlocked=Math.max(1,o.unlocked|0);P.stars=o.stars||{};P.bestScore=o.bestScore||{};P.coins=Math.max(0,o.coins|0);P.endlessBest=Object.assign({lines:0,score:0},o.endlessBest||{});}
 else{const b=parseInt(localStorage.getItem('block-drop-best'),10)||0;if(b>0)P.bestScore[1]=b;saveP();}}catch(e){}}

/* ---------- audio ---------- */
let A={m:true,s:true},gest=false,bgm=null;
try{const a=JSON.parse(localStorage.getItem('block-drop-audio'));if(a)A={m:a.m!==false,s:a.s!==false};}catch(e){}
try{bgm=new Audio('/shared/audio/bgm.mp3');bgm.loop=true;bgm.volume=.35;}catch(e){}
const SF={tap:'ui_tap',back:'ui_back',sel:'tile_select',ok:'match_success',fail:'match_fail',shuffle:'shuffle',combo:'combo',settle:'settle',hit:'collision'},AU={};
function sfx(k){if(!A.s)return;try{let a=AU[k];if(!a)a=AU[k]=new Audio('/shared/audio/'+SF[k]+'.mp3');const c=a.cloneNode();c.volume=.6;const p=c.play();if(p&&p.catch)p.catch(()=>{});}catch(e){}}
function syncBgm(){if(!bgm)return;try{if(A.m&&gest&&!document.hidden){const p=bgm.play();if(p&&p.catch)p.catch(()=>{});}else bgm.pause();}catch(e){}}
['pointerdown','keydown','touchstart'].forEach(ev=>document.addEventListener(ev,()=>{if(!gest){gest=true;syncBgm();}},{passive:true}));
function audioUI(){$('swM').classList.toggle('on',A.m);$('swS').classList.toggle('on',A.s);
 const off=!A.m&&!A.s;$('muteBtn').innerHTML='<img src="images/ui/'+(off?'sound-off':'sound-on')+'.webp" alt="" data-ft="'+(off?'🔇':'🔊')+'">';
 try{localStorage.setItem('block-drop-audio',JSON.stringify(A));}catch(e){}syncBgm();}

/* ---------- state ---------- */
/* view: 'lv' = level page (#lv), 'pl' = play page (#pl) */
let view='lv',mode='level',lv=1,grid,cur,ci,cx,cy,nextI,holdI,canHold,score,lines,combo,running,paused,over,acc,clearing,fx=[],used,slowT,shake=0,bag=[],openT=0,swipeT=0,helpP=false,tm=[],lastSec=-1,lastT=0;
let boardC='rgba(255,253,245,.55)',gridC='rgba(90,61,10,.14)';
function readColors(){const s=getComputedStyle(document.documentElement);boardC=s.getPropertyValue('--board').trim()||boardC;gridC=s.getPropertyValue('--grid').trim()||gridC;}
const mq=window.matchMedia?window.matchMedia('(prefers-color-scheme: dark)'):null;
if(mq){const f=()=>readColors();if(mq.addEventListener)mq.addEventListener('change',f);else if(mq.addListener)mq.addListener(f);}
const tier=()=>Math.floor((lv-1)/5),goal=()=>TI[tier()][0];
function baseMs(){return mode==='level'?TI[tier()][1]:Math.max(150,800-30*Math.floor(lines/10));}
const intMs=()=>baseMs()*(slowT>0?1.6:1);

/* ---------- ui ---------- */
function stH(n,c){let h='';for(let i=0;i<3;i++)h+='<img class="'+(c?c+' ':'')+(i<n?'':'off')+'" src="images/ui/star.webp" alt="" data-ft="★">';return h;}
function updCoins(){document.querySelectorAll('.coinN').forEach(e=>{e.textContent=P.coins;});}
function renderLevels(){
 let h='';
 for(let t=0;t<10;t++){
  h+='<h2 class="tier">'+(t+1)+' · '+TIERN[lang][t]+'</h2><div class="grid">';
  for(let j=1;j<=5;j++){const i=t*5+j,lk=i>P.unlocked,b=P.bestScore[i]||0;
   h+='<button type="button" class="lc t'+(t<3?0:t<7?1:2)+(lk?' lk':'')+'" data-l="'+i+'"><b>'+i+'</b><span class="nm">'+LN[lang][i-1]+'</span><span class="st">'+stH(P.stars[i]||0,'')+'</span><small>'+(b?T('best',{n:b}):'&nbsp;')+'</small><small>'+T('goal',{n:TI[t][0],ms:TI[t][1]})+'</small>'+(lk?'<img class="lock" src="images/ui/lock.webp" alt="" data-ft="🔒">':'')+'</button>';
  }
  h+='</div>';
 }
 $('lvGrid').innerHTML=h;
 $('endBest').textContent=P.endlessBest.score>0?T('best',{n:P.endlessBest.score}):'';
}
function setTitle(){$('ptt').textContent=mode==='level'?T('lvT',{n:lv,name:LN[lang][lv-1]}):T('endT');}
function hud(){
 $('sc').textContent=score;
 const b=mode==='level'?(P.bestScore[lv]||0):P.endlessBest.score;$('bs').textContent=Math.max(b,score);
 if(mode==='level'){$('ln').textContent=lines+'/'+goal();$('tg').textContent=T('togo',{n:Math.max(0,goal()-lines)});}
 else{$('ln').textContent=lines;$('tg').textContent=T('speed',{n:Math.round(baseMs())});}
}
function updPow(){
 const rb=$('puRow'),sb=$('puSlow');
 rb.classList.toggle('dis',used.row||P.coins<15);sb.classList.toggle('dis',used.slow||P.coins<15);sb.classList.toggle('act',slowT>0);
 $('puRowT').textContent=T('pClear');$('puSlowT').textContent=slowT>0?T('slowOn',{n:Math.ceil(slowT/1000)}):T('pSlow');
}
function applyLang(){
 lang=rl();document.documentElement.lang=lang==='zh'?'zh-CN':'en';document.title=T('docTitle');
 const md=document.querySelector('meta[name="description"]');if(md)md.setAttribute('content',T('metaDesc'));
 document.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=T(el.dataset.i18n);});
 document.querySelectorAll('[data-i18n-aria]').forEach(el=>{el.setAttribute('aria-label',T(el.dataset.i18nAria));});
 renderLevels();setTitle();updCoins();if(used){hud();updPow();}audioUI();applyAuth(lang);
}
window.addEventListener('storage',e=>{if(e.key==='playmini_lang')applyLang();});

/* ---------- drawing ---------- */
function rr(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);}
function tile(c,x,y,s,i,a){const im=IM[i];c.globalAlpha=a;if(im&&im.ok)c.drawImage(im,x,y,s,s);else{c.fillStyle=CO[i];rr(c,x+1,y+1,s-2,s-2,s*.22);c.fill();}c.globalAlpha=1;}
function pvDraw(c,i){const x=c.getContext('2d');x.clearRect(0,0,80,48);if(i<0)return;const s=SH[i],w=s[0].length*18,h=s.length*18,ox=(80-w)/2,oy=(48-h)/2;
 s.forEach((r,y)=>r.forEach((v,q)=>{if(v)tile(x,ox+q*18,oy+y*18,18,i,1);}));}
function drawPrev(){if(!used)return;pvDraw(hc,holdI);pvDraw(nc,nextI);}
function draw(){
 const c=ctx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,240,480);
 if(shake>0){c.translate((Math.random()-.5)*shake*6,(Math.random()-.5)*shake*6);shake=Math.max(0,shake-.08);}
 c.fillStyle=boardC;c.fillRect(0,0,240,480);
 c.strokeStyle=gridC;c.lineWidth=1;c.beginPath();
 for(let i=0;i<=10;i++){const x=Math.min(i*24+.5,239.5);c.moveTo(x,0);c.lineTo(x,480);}
 for(let i=0;i<=20;i++){const y=Math.min(i*24+.5,479.5);c.moveTo(0,y);c.lineTo(240,y);}
 c.stroke();
 grid.forEach((r,y)=>r.forEach((v,x)=>{if(v)tile(c,x*24,y*24,24,v-1,1);}));
 if(cur&&running&&!over&&!clearing){
  let gy=cy;while(!coll(cur,cx,gy+1))gy++;
  if(gy!==cy)cur.forEach((r,y)=>r.forEach((v,x)=>{if(v)tile(c,(cx+x)*24,(gy+y)*24,24,ci,.35);}));
  cur.forEach((r,y)=>r.forEach((v,x)=>{if(v&&cy+y>=0)tile(c,(cx+x)*24,(cy+y)*24,24,ci,1);}));
 }
 if(clearing){const p=clearing.t/320,a=.85*(1-p*.5)*(.55+.45*Math.sin(p*20));c.fillStyle='rgba(255,240,170,'+a+')';clearing.rows.forEach(y=>c.fillRect(0,y*24,240,24));}
 fx.forEach(f=>{
  if(f.flash!=null){c.fillStyle='rgba(255,240,170,'+(.8*(1-f.t/f.life))+')';c.fillRect(0,f.flash*24,240,24);return;}
  const p=f.t/f.life,lh=f.size+4;c.globalAlpha=p<.7?1:1-(p-.7)/.3;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  const y0=Math.max(f.size,f.y-p*28)-(f.lines.length-1)*lh/2;
  f.lines.forEach((s,i)=>{c.font='900 '+(i?Math.round(f.size*.72):f.size)+'px '+FONT;c.lineWidth=5;c.strokeStyle='rgba(90,61,10,.9)';c.shadowColor=f.glow||'transparent';c.shadowBlur=f.glow?12:0;
   c.strokeText(s,120,y0+i*lh);c.fillStyle=f.color;c.fillText(s,120,y0+i*lh);});
  c.shadowBlur=0;c.globalAlpha=1;});
}
function addFx(rows,lines2,big){const y=(rows.reduce((a,b)=>a+b,0)/rows.length+.5)*24;fx.push({y:y,lines:lines2,size:big?32:22,color:big?'#ffd24a':'#fff8dc',glow:big?'#ffc933':null,t:0,life:big?1300:950});}

/* ---------- game logic ---------- */
function coll(s,x,y){for(let r=0;r<s.length;r++)for(let q=0;q<s[r].length;q++)if(s[r][q]){const X=x+q,Y=y+r;if(X<0||X>9||Y>19||(Y>=0&&grid[Y][X]))return true;}return false;}
function pull(){if(!bag.length){bag=[0,1,2,3,4,5,6];for(let i=6;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=bag[i];bag[i]=bag[j];bag[j]=t;}}return bag.pop();}
function place(i){ci=i;cur=SH[i].map(r=>r.slice());cx=Math.floor((10-cur[0].length)/2);cy=0;if(coll(cur,cx,cy)){lose();return false;}return true;}
function spawn(){const i=nextI;nextI=pull();canHold=true;place(i);drawPrev();}
function reset(){
 grid=Array.from({length:20},()=>Array(10).fill(0));cur=null;bag=[];nextI=pull();holdI=-1;canHold=true;score=0;lines=0;combo=0;
 running=false;paused=false;over=false;acc=0;clearing=null;fx=[];used={row:false,slow:false};slowT=0;shake=0;lastSec=-1;helpP=false;
 closeAll();$('startOv').hidden=false;hud();drawPrev();updPow();}
function startGame(){if(running)return;running=true;$('startOv').hidden=true;spawn();sfx('tap');}
function restartNow(){reset();startGame();}
function stepDown(){cy++;if(coll(cur,cx,cy)){cy--;lock();}}
function lock(){
 cur.forEach((r,y)=>r.forEach((v,x)=>{if(v&&cy+y>=0)grid[cy+y][cx+x]=ci+1;}));cur=null;
 const rows=[];for(let y=0;y<20;y++)if(grid[y].every(v=>v))rows.push(y);
 if(!rows.length){combo=0;spawn();return;}
 combo++;const n=rows.length,pts=[0,100,300,500,800][n],extra=combo>=2?50*combo:0;
 score+=pts+extra;hud();clearing={rows:rows,t:0};sfx('ok');if(combo>=2)setTimeout(()=>sfx('combo'),160);
 const l=[];if(n===4)l.push(T('tetris'));l.push('+'+(pts+extra));if(combo>=2)l.push(T('combo',{n:combo}));
 addFx(rows,l,n===4);if(n===4)shake=.8;
}
function finishClear(){
 const rs=clearing.rows;clearing=null;
 for(let i=rs.length-1;i>=0;i--)grid.splice(rs[i],1);
 for(let i=0;i<rs.length;i++)grid.unshift(Array(10).fill(0));
 lines+=rs.length;hud();
 if(mode==='level'&&lines>=goal()){win();return;}
 spawn();
}
function act(a){
 if(view!=='pl'||!running||paused||over||clearing||!cur)return;
 if(a==='hold'){hold();return;}
 if(a==='left'||a==='right'){const d=a==='left'?-1:1;cx+=d;if(coll(cur,cx,cy))cx-=d;else sfx('sel');}
 else if(a==='down'){cy++;if(coll(cur,cx,cy)){cy--;lock();}else{score++;hud();}acc=0;}
 else if(a==='rot'){const n=cur[0].map((_,i)=>cur.map(r=>r[i]).reverse());for(const d of [0,-1,1,-2,2]){if(!coll(n,cx+d,cy)){cur=n;cx+=d;sfx('sel');break;}}}
 else if(a==='drop'){let n=0;while(!coll(cur,cx,cy+1)){cy++;n++;}score+=2*n;shake=1;sfx('hit');hud();lock();}
}
function hold(){
 if(!running||paused||over||clearing||!cur||!canHold)return;sfx('shuffle');
 if(holdI<0){holdI=ci;spawn();}else{const h=holdI;holdI=ci;place(h);}
 canHold=false;drawPrev();}
function buy(k){
 if(!running||paused||over||clearing||used[k]||P.coins<15)return;
 if(k==='row'){let y=19;while(y>=0&&grid[y].every(v=>!v))y--;if(y<0)return;
  grid.splice(y,1);grid.unshift(Array(10).fill(0));while(cy>0&&coll(cur,cx,cy))cy--;
  fx.push({flash:y,t:0,life:450});fx.push({y:(y+.5)*24,lines:[T('pClear')],size:20,color:'#fff8dc',t:0,life:900});sfx('ok');}
 else{slowT=10000;sfx('shuffle');}
 P.coins-=15;used[k]=true;saveP();updCoins();updPow();}

/* ---------- end states ---------- */
function recBest(){let nb=false;
 if(mode==='level'){if(score>0&&score>(P.bestScore[lv]||0)){P.bestScore[lv]=score;nb=true;}}
 else{if(score>0&&score>P.endlessBest.score){P.endlessBest.score=score;nb=true;}if(lines>P.endlessBest.lines)P.endlessBest.lines=lines;}
 return nb;}
function win(){over=true;running=false;sfx('settle');
 if(window.PlayMiniProgress&&mode==='level')PlayMiniProgress.reportLevel('block-drop',lv);
 showResult(true);}
function lose(){over=true;running=false;sfx('fail');setTimeout(()=>{if(over&&view==='pl')showResult(false);},500);}
function showResult(w){
 const nb=recBest();let stars=0,gain=0;
 if(w){const par=goal()*100;stars=score>=par*2?3:score>=par*1.2?2:1;gain=10+5*stars;P.coins+=gain;P.stars[lv]=Math.max(P.stars[lv]||0,stars);P.unlocked=Math.min(50,Math.max(P.unlocked,lv+1));}
 saveP();updCoins();updPow();hud();
 const bestV=mode==='level'?(P.bestScore[lv]||0):P.endlessBest.score,h=[];
 if(w){let c='';const cs=['#ffd24a','#6f8a64','#ff7a45','#c3dccd','#e0594b'];for(let i=0;i<36;i++)c+='<i style="left:'+(Math.random()*100).toFixed(1)+'%;background:'+cs[i%5]+';animation-delay:'+(Math.random()*.9).toFixed(2)+'s"></i>';h.push('<div class="conf">'+c+'</div>');}
 h.push('<h2>'+T(w?'win':'lose')+'</h2>');
 if(w)h.push('<div class="rs">'+stH(0,'sa')+'</div>');
 h.push('<div class="rl">'+T('score')+' <b>'+score+'</b></div>');
 if(nb)h.push('<div class="nbd">'+T('newBest')+'</div>');
 if(mode==='level'){h.push('<div class="rl">'+T('bestL')+' <b>'+bestV+'</b></div>');
  if(w)h.push('<div class="rl"><img src="images/ui/coin.webp" alt="" data-ft="●"> '+T('coinsGain',{n:gain})+'</div>');
  else h.push('<div class="rl">'+T('linesOf',{a:lines,b:goal()})+'</div>');}
 else{h.push('<div class="rl">'+T('totalLines',{n:lines})+'</div>');h.push('<div class="rl">'+T('recL',{n:P.endlessBest.lines})+' · '+T('recS',{n:P.endlessBest.score})+'</div>');}
 if(w&&lv<50)h.push('<button type="button" class="b1" data-act="next">'+T('nextLv')+'</button>');
 else if(w)h.push('<button type="button" class="b1" data-act="back">'+T('toLv')+'</button>');
 else h.push('<button type="button" class="b1" data-act="restart">'+T(mode==='level'?'retry':'again')+'</button>');
 if(!(w&&lv>=50))h.push('<button type="button" class="b2" data-act="back">'+T('toLv')+'</button>');
 $('resBox').innerHTML=h.join('');openOv($('resOv'));
 if(w)[500,900,1300].forEach((ms,i)=>{if(i<stars)tm.push(setTimeout(()=>{const el=$('resBox').querySelectorAll('.rs .sa')[i];if(el){el.classList.remove('off');el.classList.add('on');}sfx('sel');},ms));});
}

/* ---------- overlays / navigation ---------- */
function openOv(el){el.hidden=false;openT=Date.now();}
function closeAll(){$('pauseOv').hidden=true;$('resOv').hidden=true;$('helpOv').hidden=true;tm.forEach(clearTimeout);tm=[];}
function pause(){if(over||paused||view!=='pl'||!$('resOv').hidden)return;paused=true;openOv($('pauseOv'));sfx('tap');}
function resume(){paused=false;$('pauseOv').hidden=true;}
function openHelp(){if(view!=='pl'||over)return;helpP=running&&!paused;if(helpP)paused=true;
 $('hlp').innerHTML='<p>'+(mode==='level'?T('h1',{n:goal(),ms:baseMs()}):T('h1e'))+'</p><p>'+T('h2')+'</p><p>'+T('h3')+'</p><p>'+T('h4')+'</p>';openOv($('helpOv'));sfx('tap');}
function closeHelp(){$('helpOv').hidden=true;if(helpP){paused=false;helpP=false;}}
function show(v){view=v;$('lv').hidden=v!=='lv';$('pl').hidden=v!=='pl';if(v==='lv'){renderLevels();updCoins();}}
function enter(l){mode=l==='e'?'endless':'level';lv=mode==='level'?l:0;show('pl');setTitle();reset();}
function toLevels(){closeAll();running=false;paused=false;over=true;sfx('back');show('lv');}
function doAct(a){
 if(a==='resume'){sfx('tap');resume();}
 else if(a==='restart'){sfx('tap');restartNow();}
 else if(a==='again'){sfx('tap');restartNow();}
 else if(a==='back')toLevels();
 else if(a==='next'){sfx('tap');enter(Math.min(50,lv+1));startGame();}
 else if(a==='tm'){A.m=!A.m;sfx('tap');audioUI();}
 else if(a==='ts'){A.s=!A.s;if(A.s)sfx('tap');audioUI();}
 else if(a==='closeHelp'){sfx('tap');closeHelp();}
}

/* ---------- events ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||Date.now()-openT<250)return;doAct(b.dataset.act);});
$('pl').addEventListener('click',e=>{if(Date.now()-swipeT<400){e.stopPropagation();e.preventDefault();}},true);
$('lvGrid').addEventListener('click',e=>{const b=e.target.closest('.lc');if(!b||b.classList.contains('lk'))return;sfx('tap');enter(+b.dataset.l);});
$('endBtn').addEventListener('click',()=>{sfx('tap');enter('e');});
$('startBtn').addEventListener('click',startGame);
$('pauseBtn').addEventListener('click',pause);
$('helpBtn').addEventListener('click',openHelp);
$('muteBtn').addEventListener('click',()=>{const off=!A.m&&!A.s;A.m=A.s=off;if(A.s)sfx('tap');audioUI();});
$('ctl').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b)act(b.dataset.c);});
document.querySelectorAll('[data-p]').forEach(b=>b.addEventListener('click',()=>buy(b.dataset.p)));
document.addEventListener('keydown',e=>{
 if(view!=='pl'||!$('resOv').hidden)return;const tg=e.target&&e.target.tagName;if(tg==='INPUT'||tg==='TEXTAREA')return;
 const k=e.key,atStart=!running&&!over&&!$('startOv').hidden&&$('pauseOv').hidden&&$('helpOv').hidden;
 if(!$('helpOv').hidden){if(k==='Escape'||k==='Enter'||k===' '){e.preventDefault();closeHelp();}return;}
 if(k==='Escape'||k==='p'||k==='P'){e.preventDefault();if(paused)resume();else pause();return;}
 if(k==='Enter'||k===' '){e.preventDefault();if(atStart)startGame();else if(paused)resume();else if(k===' ')act('drop');else if(running)pause();return;}
 const m={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'rot',x:'rot',X:'rot',c:'hold',C:'hold'};
 if(m[k]){e.preventDefault();act(m[k]);}});
let tx=0,ty=0,mv=false,lt=0,lastTouch=0;
cv.addEventListener('touchstart',e=>{const p=e.touches[0];tx=p.clientX;ty=p.clientY;mv=false;},{passive:true});
cv.addEventListener('touchmove',e=>{e.preventDefault();const p=e.touches[0],dx=p.clientX-tx,dy=p.clientY-ty,ax=Math.abs(dx),ay=Math.abs(dy);
 if(ax>10||ay>10)mv=true;if(Math.max(ax,ay)<24)return;
 if(ax>=ay)act(dx>0?'right':'left');else if(dy>0)act('down');
 swipeT=Date.now();tx=p.clientX;ty=p.clientY;},{passive:false});
cv.addEventListener('touchend',()=>{const n=Date.now();lastTouch=n;if(mv){lt=0;return;}if(n-lt<320){act('rot');lt=0;}else lt=n;},{passive:true});
cv.addEventListener('dblclick',()=>{if(Date.now()-lastTouch<800)return;act('rot');});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running&&!paused&&!over&&view==='pl')pause();syncBgm();});

/* ---------- loop ---------- */
function loop(ts){
 requestAnimationFrame(loop);const dt=Math.min(50,ts-(lastT||ts));lastT=ts;
 if(view!=='pl')return;
 if(!paused){
  fx.forEach(f=>{f.t+=dt;});fx=fx.filter(f=>f.t<f.life);
  if(running&&!over){
   if(slowT>0){slowT-=dt;const s=Math.ceil(Math.max(0,slowT)/1000);if(s!==lastSec){lastSec=s;updPow();}}
   if(clearing){clearing.t+=dt;if(clearing.t>=320)finishClear();}
   else if(cur){acc+=dt;if(acc>=intMs()){acc=0;stepDown();}}
  }
 }
 draw();
}
loadP();
/* cross-device level sync: server keeps the highest cleared level (1-based);
   local P.unlocked is that level + 1. Take the max, never block startup. */
if(window.PlayMiniProgress){try{PlayMiniProgress.getLevel('block-drop').then(function(r){
 if(r&&r.ok&&typeof r.max_level==='number'&&r.max_level>0){
  const merged=Math.min(50,Math.max(P.unlocked,r.max_level+1));
  if(merged>P.unlocked){P.unlocked=merged;saveP();renderLevels();}
 }
}).catch(function(){});}catch(e){}}
readColors();applyLang();show('lv');
document.querySelectorAll('img').forEach(i=>{if(i.complete&&!i.naturalWidth)imgFail(i);});
requestAnimationFrame(loop);
const authRoot=document.querySelector('.auth-area');
if(authRoot&&window.MutationObserver)new MutationObserver(()=>applyAuth(rl())).observe(authRoot,{childList:true,subtree:true,characterData:true});
})();
