var cv=document.getElementById('cv'),ctx=cv.getContext('2d');
function $(i){return document.getElementById(i)}
function qa(s){return Array.prototype.slice.call(document.querySelectorAll(s))}
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,String(v))}catch(e){}}
var LANG_KEY='playmini_lang',PK='breakout-progress-v1',AK='breakout-audio';
function getLang(){return lsGet(LANG_KEY)==='zh'?'zh':'en'}
var I18N={en:{
pageTitle:'Breakout — PlayMini',metaDesc:'Play Breakout: smash every brick.',title:'Breakout',back:'‹ All games',endless:'Endless Mode',endTitle:'Endless',
lvl:'Level {n}',rows:'{r} rows · 7 cols',best:'Best {b}',sc:'Score {s}',score:'Score',bestL:'Best',launch:'Launch',fire:'Fire',iWide:'Wide Paddle',iLife:'Extra Life',
hint:'Drag or ←/→ to move · Space fires laser · Catch drops',
paused:'Paused',resume:'Resume',restart:'Restart',toLevels:'Back to Levels',music:'Music',sound:'Sound',on:'On',off:'Off',
win:'Level Clear!',lose:'Out of lives',endOver:'Game over',retry:'Retry',next:'Next Level',again:'Play Again',newBest:'New best!',
coinsGot:'+{c} coins',boards:'Boards cleared: {n}',rec:'Record: {b} boards · {p} pts',boardN:'Board {n}',howTitle:'How to play',close:'Close',
how1:'Drag, use the mouse or ←/→ to move the paddle. Tap or press Space to launch.',
how2:'Normal brick 10 pts · cracked brick takes 2 hits (5 + 10) · gold brick 30 pts + 2 coins. This level: {r} rows.',
how3:'Catch drops: Multiball, Wide, Laser (Space fires), Slow, Life. Spend coins on Wide Paddle or Extra Life.',
how4:'You have {l} lives. Lose one when every ball drops. Clear all bricks to win.',
pu_multi:'Multiball',pu_wide:'Wide',pu_laser:'Laser',pu_slow:'Slow',pu_life:'Life',
tiers:'First Bounce|Warm-Up Rally|Steady Smash|Fast Ball|Brick Wall|Golden Bricks|Narrow Paddle|Speed Storm|Master Breaker|Breakout Legend',
names:'Sunny Meadow|Little Daisy|Hay Bale Hop|Puddle Jump|Chick Parade|Barn Door|Clover Patch|Duck Pond|Scarecrow Step|Apple Orchard|Pumpkin Crack|Cornfield Maze|Muddy Boots|Wheelbarrow|Sheep Fold|Wind Gust|Bouncy Bunny|Zippy Bee|Kite Field|Swift Swallow|Stone Fence|Windmill Wall|Haystack Fort|Cobble Lane|Farm Wall|Honey Gold|Buttercup Vault|Golden Egg|Sunflower Hoard|Treasure Barn|Tight Gate|Narrow Lane|Needle Path|Slim Bridge|Pinch Point|Thunder Barn|Gale Hill|Twister Field|Lightning Rod|Storm Cellar|Harvest Master|Iron Plow|Orchard King|Golden Scythe|Grand Granary|Rooster Crown|Farmland Legend|Rainbow Harvest|Moonlit Meadow|Final Bounce'},
zh:{
pageTitle:'打砖块 — PlayMini',metaDesc:'玩打砖块：用挡板接住小球，击碎所有砖块。手机和电脑都能玩。',title:'打砖块',back:'‹ 全部游戏',endless:'无尽模式',endTitle:'无尽模式',
lvl:'第 {n} 关',rows:'{r} 排 · 7 列',best:'最高 {b}',sc:'得分 {s}',score:'得分',bestL:'最高分',launch:'发球',fire:'发射',iWide:'加宽挡板',iLife:'额外生命',
hint:'拖动或 ←/→ 移动 · 空格发射激光 · 接住掉落道具',
paused:'已暂停',resume:'继续',restart:'重新开始',toLevels:'返回关卡',music:'音乐',sound:'音效',on:'开',off:'关',
win:'过关！',lose:'命用完了',endOver:'游戏结束',retry:'再试一次',next:'下一关',again:'再玩一次',newBest:'新纪录！',
coinsGot:'+{c} 金币',boards:'清掉砖阵：{n}',rec:'纪录：{b} 阵 · {p} 分',boardN:'第 {n} 阵',howTitle:'玩法',close:'关闭',
how1:'拖动手指、鼠标或 ←/→ 移动挡板。点一下或按空格发球。',
how2:'普通砖 10 分 · 裂纹砖需击中两次（5 + 10）· 金砖 30 分 + 2 金币。本关：{r} 排。',
how3:'接住掉落道具：三分球、加宽、激光（空格发射）、慢速、加命。金币可买加宽挡板或额外生命。',
how4:'你有 {l} 条命，所有球都掉下去才少一条。击碎全部砖块就过关。',
pu_multi:'三分球',pu_wide:'加宽挡板',pu_laser:'激光',pu_slow:'慢速球',pu_life:'额外生命',
tiers:'初次弹跳|热身回合|稳步击碎|快速来球|砖墙阵|金砖奖励|窄挡板|速度风暴|击碎大师|打砖传奇',
names:'晴朗草地|小雏菊|草垛跳跳|水洼小跳|小鸡游行|谷仓门|三叶草地|鸭子池塘|稻草人步|苹果果园|南瓜裂缝|玉米迷宫|泥靴小路|独轮手推车|羊圈|一阵疾风|蹦蹦兔|飞快蜜蜂|风筝田|轻快燕子|石头篱笆|风车墙|草垛堡垒|鹅卵石巷|农夫围墙|蜂蜜金|毛茛宝库|金蛋|向日葵宝藏|宝藏谷仓|窄门|窄巷|针尖小径|细长小桥|夹缝|雷鸣谷仓|狂风山丘|旋风田|避雷针|暴风地窖|丰收大师|铁犁|果园之王|金镰刀|大粮仓|公鸡王冠|田野传说|彩虹丰收|月光草地|终极弹跳'}};
function T(k,o){var s=I18N[getLang()][k];if(s==null)s=I18N.en[k];if(s==null)s=k;if(o)for(var p in o)s=s.split('{'+p+'}').join(o[p]);return s}
function L(k){return T(k).split('|')}
var AUTH=[['登录','Log in'],['注册','Sign up'],['退出','Log out']];
function applyAuth(l){var root=document.querySelector('.auth-area');if(!root)return;var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),n;
 while((n=w.nextNode())){var tx=n.nodeValue.trim();if(!tx)continue;for(var j=0;j<AUTH.length;j++){var p=AUTH[j];if(tx===p[0]||tx===p[1]){var g=l==='zh'?p[0]:p[1];if(tx!==g)n.nodeValue=n.nodeValue.replace(tx,g);break}}}}
/* ---------- 存档 ---------- */
var P={unlocked:1,stars:{},bestScore:{},coins:0,endlessBest:{boards:0,score:0}};
function sv(){lsSet(PK,JSON.stringify(P))}
(function(){try{var s=JSON.parse(lsGet(PK));if(s&&typeof s==='object'){for(var k in s)P[k]=s[k]}else{var o=Number(lsGet('breakout-best'));if(o>0){P.bestScore[1]=o;sv()}}}catch(e){}
 P.coins=+P.coins||0;P.unlocked=+P.unlocked||1;P.stars=P.stars||{};P.bestScore=P.bestScore||{};P.endlessBest=P.endlessBest||{boards:0,score:0}})();
/* ---------- 跨设备进度同步（服务端存的是已通关的最高关，本地 unlocked 是下一可玩关，故 +1） ---------- */
if(window.PlayMiniProgress)PlayMiniProgress.getLevel('breakout').then(function(r){
 if(r&&r.ok&&typeof r.max_level==='number'&&r.max_level+1>P.unlocked){P.unlocked=Math.min(50,r.max_level+1);sv();if(state==='levels')renderLv()}
}).catch(function(){});
/* ---------- 音频（共享库） ---------- */
var A={m:1,s:1},AU={},bgm=null,lastC=0;
try{var a0=JSON.parse(lsGet(AK));if(a0)A=a0}catch(e){}
function snd(n){if(!A.s)return;try{var a=AU[n]||(AU[n]=new Audio('/shared/audio/'+n+'.mp3')),c=a.cloneNode();c.volume=.6;var p=c.play();if(p&&p.catch)p.catch(function(){})}catch(e){}}
function sw(){var t=Date.now();if(t-lastC>90){lastC=t;snd('collision')}}
function bgmOn(){try{if(!bgm){bgm=new Audio('/shared/audio/bgm.mp3');bgm.loop=true;bgm.volume=.35}if(A.m){var p=bgm.play();if(p&&p.catch)p.catch(function(){})}else bgm.pause()}catch(e){}}
function g1(){document.removeEventListener('pointerdown',g1);document.removeEventListener('keydown',g1);bgmOn()}
document.addEventListener('pointerdown',g1);document.addEventListener('keydown',g1);
function saveA(){lsSet(AK,JSON.stringify(A))}
function setMute(){var off=!A.m&&!A.s;$('muteB').innerHTML='<img class="ic" src="images/ui/'+(off?'sound-off':'sound-on')+'.webp" alt="'+(off?'🔇':'🔊')+'">'}
/* ---------- 图片 ---------- */
var IM={},SRC={red:'brick-red',orange:'brick-orange',yellow:'brick-yellow',green:'brick-green',blue:'brick-blue',purple:'brick-purple',gold:'brick-gold',crack:'brick-cracked',paddle:'paddle',ball:'ball',multi:'power-multiball',wide:'power-wide',laser:'power-laser',slow:'power-slow',life:'power-life',star:'ui/star'};
Object.keys(SRC).forEach(function(k){var i=new Image();i.onload=function(){i.ok=1};i.src='images/'+SRC[k]+'.webp';IM[k]=i});
document.addEventListener('error',function(e){var t=e.target;if(t&&t.tagName==='IMG'&&t.classList.contains('ic')){var s=document.createElement('span');s.className=t.className.replace('ic','')+' fb';s.textContent=t.alt;t.parentNode.replaceChild(s,t)}},true);
var CN=['red','orange','yellow','green','blue','purple'],CF=['#e0594b','#ff9a3c','#ffd24a','#7fc36b','#5b9bd5','#9b7fd1'];
/* ---------- 关卡配置：[排数, 球速, 挡板宽, 裂纹%, 金砖%] ---------- */
var TR=[[4,3,80,0,0],[5,3,80,0,0],[5,3.6,76,22,0],[6,3.6,76,0,0],[6,4.2,72,30,0],[7,4.2,72,0,14],[7,4.8,64,18,12],[8,5.4,64,0,0],[8,6,58,20,12],[8,6.6,58,25,14]];
function lcfg(n){var t=TR[Math.floor((n-1)/5)];return{rows:t[0],sp:t[1],pw:t[2],cr:t[3],gd:t[4]}}
function ecfg(k){return{rows:Math.min(8,4+k),sp:3*Math.pow(1.05,k),pw:Math.max(52,80-4*k),cr:k>=2?20:0,gd:k>=3?10:0}}
function build(c,seed){var a=[];for(var r=0;r<c.rows;r++)for(var k=0;k<7;k++){var h=(r*73+k*41+seed*19+r*k*11)%100,t='n';if(h<c.gd)t='g';else if(h>=100-c.cr)t='c';a.push({x:10+k*58,y:10+r*26,w:58,h:26,t:t,hp:t==='c'?2:1,ci:r%6,alive:true})}return a}
/* ---------- 状态 ---------- */
var mode='level',lvl=1,board=0,cfg=lcfg(1),state='levels',paused=false,px=170,balls=[],bricks=[],drops=[],lasers=[],pts=[],fls=[];
var score=0,lives=3,runCoins=0,usedWide=false,usedLife=false,boughtWide=false,wideT=0,laserT=0,slowT=0,shake=0,lf0=0,Lk=false,Rk=false,hudT=0,modalT=0,mOpen=null,tms=[];
var PU=['multi','wide','laser','slow','life'];
function PW(){return cfg.pw*((boughtWide||wideT>0)?1.5:1)}
function stuck(){return{x:px+PW()/2,y:284,vx:cfg.sp,vy:-cfg.sp,st:1}}
function updCoins(){qa('.cn').forEach(function(e){e.textContent=P.coins})}
function updHud(){$('sc').textContent=score;$('bs').textContent=Math.max(score,mode==='endless'?P.endlessBest.score:(P.bestScore[lvl]||0));$('lf').textContent=lives;updCoins();
 $('bWide').classList.toggle('off',usedWide||P.coins<15);$('bLife').classList.toggle('off',usedLife||P.coins<20);
 $('bGo').hidden=state!=='ready'||paused;$('bFire').hidden=!(laserT>0&&state==='playing')}
function lvTitle(){return mode==='endless'?T('endTitle'):T('lvl',{n:lvl})+' · '+L('names')[lvl-1]}
/* ---------- 页面切换 ---------- */
function renderLv(){var nm=L('names'),tr=L('tiers'),h='';
 for(var t=0;t<10;t++){h+='<div class="t'+(t<3?0:t<7?1:2)+'"><span class="tl">'+(t+1)+'. '+tr[t]+'</span><div class="gr">';
  for(var j=1;j<=5;j++){var n=t*5+j,c=lcfg(n),lk=n>P.unlocked,s=P.stars[n]||0,b=P.bestScore[n],st='';
   for(var i=0;i<3;i++)st+='<img class="ic'+(i<s?'':' dim')+'" src="images/ui/star.webp" alt="★">';
   h+='<div class="lc'+(lk?' lk':'')+'" data-n="'+n+'"><b>'+n+'</b><span class="nm">'+nm[n-1]+'</span><span>'+st+'</span>'+(b?'<small>'+T('best',{b:b})+'</small>':'')+'<small>'+T('rows',{r:c.rows})+'</small>'+(lk?'<img class="ic lkimg" src="images/ui/lock.webp" alt="🔒">':'')+'</div>'}
  h+='</div></div>'}
 $('lvList').innerHTML=h}
function showLevels(){state='levels';paused=false;closeM();$('pl').hidden=true;$('lv').hidden=false;renderLv();updCoins();window.scrollTo(0,0)}
function beginRun(){cfg=mode==='endless'?ecfg(0):lcfg(lvl);board=0;bricks=build(cfg,mode==='endless'?0:lvl);score=0;lives=3;runCoins=0;usedWide=usedLife=boughtWide=false;wideT=laserT=slowT=0;
 drops=[];lasers=[];pts=[];fls=[];shake=0;paused=false;Lk=Rk=false;px=210-PW()/2;balls=[stuck()];state='ready';closeM();
 $('lv').hidden=true;$('pl').hidden=false;$('plT').textContent=lvTitle();setMute();updHud();snd('tile_select')}
function startLevel(n){mode='level';lvl=n;beginRun()}
function startEndless(){mode='endless';lvl=0;beginRun()}
/* ---------- 弹窗（打开后 250ms 内忽略按钮点击） ---------- */
var md=$('md'),mc=$('mc');
function openM(h,k){if(mOpen!==k)modalT=Date.now();mc.innerHTML=h;md.hidden=false;mOpen=k}
function closeM(){tms.forEach(clearTimeout);tms=[];md.hidden=true;mOpen=null;qa('.cf').forEach(function(e){e.parentNode.removeChild(e)})}
function bt(a,k,t){return'<button type="button" class="btn '+k+'" data-a="'+a+'">'+T(t)+'</button>'}
function showPause(){openM('<div class="mt">'+T('paused')+'</div>'+bt('resume','gold','resume')+bt('restart','wh','restart')+bt('levels','wh','toLevels')+
 '<div class="tg"><button type="button" class="btn wh'+(A.m?' on':'')+'" data-a="music">'+T('music')+': '+T(A.m?'on':'off')+'</button><button type="button" class="btn wh'+(A.s?' on':'')+'" data-a="sound">'+T('sound')+': '+T(A.s?'on':'off')+'</button></div>','pause')}
function showHelp(){openM('<div class="mt">'+T('howTitle')+'</div><ul class="how"><li>'+T('how1')+'</li><li>'+T('how2',{r:cfg.rows})+'</li><li>'+T('how3')+'</li><li>'+T('how4',{l:3})+'</li></ul>'+bt('close','gold','close'),'help')}
function pause(){if(paused||(state!=='ready'&&state!=='playing'))return;paused=true;Lk=Rk=false;showPause();updHud()}
function resume(){paused=false;closeM();updHud()}
mc.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(!b||Date.now()-modalT<250)return;act(b.getAttribute('data-a'))});
function act(a){
 if(a==='restart'||a==='next'){if(a==='next')lvl++;beginRun();return}
 snd(a==='levels'?'ui_back':'ui_tap');
 if(a==='resume'||a==='close')resume();
 else if(a==='levels')showLevels();
 else if(a==='music'){A.m=A.m?0:1;saveA();bgmOn();setMute();showPause()}
 else if(a==='sound'){A.s=A.s?0:1;saveA();setMute();showPause()}}
/* ---------- 特效 ---------- */
function fl(x,y,t){fls.push({x:x,y:y,t:t,a:1})}
function pt(x,y,n){for(var i=0;i<n;i++){var a=Math.random()*6.28,s=1+Math.random()*2.5;pts.push({x:x,y:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,a:1,r:Math.random()*6})}}
/* ---------- 击中砖块（动画都落在被击中砖块正中心） ---------- */
function hit(b){var cx=b.x+b.w/2,cy=b.y+b.h/2;
 if(b.t==='c'&&b.hp===2){b.hp=1;score+=5;fl(cx,cy,'+5');pt(cx,cy,4);snd('match_success');return}
 b.alive=false;var p=b.t==='g'?30:10;score+=p;if(b.t==='g')runCoins+=2;
 fl(cx,cy,'+'+p);pt(cx,cy,b.t==='g'?12:8);snd('match_success');
 if(Math.random()<.12)drops.push({x:cx,y:cy,k:PU[Math.floor(Math.random()*5)],r:0});
 updHud()}
function cleared(){for(var i=0;i<bricks.length;i++)if(bricks[i].alive)return false;return true}
function catchP(d){snd('combo');fl(d.x,d.y,'+'+T('pu_'+d.k));var k=d.k;
 if(k==='wide')wideT=15000;else if(k==='laser')laserT=10000;else if(k==='slow')slowT=10000;else if(k==='life')lives++;
 else if(k==='multi'&&balls.length&&balls.length<3){var b=balls[0],n=3-balls.length;for(var i=0;i<n&&i<2;i++)balls.push({x:b.x,y:b.y,vx:(i?1:-1)*Math.abs(b.vx||cfg.sp),vy:-Math.abs(b.vy||cfg.sp),st:0})}
 updHud()}
function loseLife(){lives--;shake=14;snd('match_fail');drops=[];lasers=[];
 if(lives<=0){finish(false);return}
 state='ready';balls=[stuck()];updHud()}
function nextBoard(){board++;cfg=ecfg(board);bricks=build(cfg,board);drops=[];lasers=[];balls=[stuck()];state='ready';snd('settle');fl(210,200,T('boardN',{n:board+1}));updHud()}
/* ---------- 结算 ---------- */
function finish(win){state='over';Lk=Rk=false;var stars=0,gain=runCoins,nb=false;
 if(mode==='endless'){var eb=P.endlessBest;if(board>eb.boards){eb.boards=board;nb=true}if(score>eb.score){eb.score=score;nb=true}}
 else{var o=P.bestScore[lvl]||0;if(score>o){P.bestScore[lvl]=score;nb=true}
  if(win){stars=Math.max(1,Math.min(3,lives));gain+=10+5*stars;P.stars[lvl]=Math.max(P.stars[lvl]||0,stars);P.unlocked=Math.max(P.unlocked,Math.min(50,lvl+1));
   if(window.PlayMiniProgress)PlayMiniProgress.reportLevel('breakout',lvl)}}
 P.coins+=gain;sv();snd(win?'settle':'match_fail');updHud();
 var h='<div class="mt">'+(mode==='endless'?T('endOver'):win?T('win'):T('lose'))+'</div>';
 if(win)h+='<div class="stars">'+'<img class="ic stl" src="images/ui/star.webp" alt="★">'.repeat(3)+'</div>';
 h+='<div class="ln">'+T('sc',{s:score})+'</div>';
 if(mode==='endless')h+='<div class="ln">'+T('boards',{n:board})+'</div><div class="ln">'+T('rec',{b:P.endlessBest.boards,p:P.endlessBest.score})+'</div>';
 else h+='<div class="ln">'+T('best',{b:P.bestScore[lvl]||0})+'</div>';
 if(nb)h+='<div class="nb">'+T('newBest')+'</div>';
 if(gain)h+='<div class="ln"><img class="ic" src="images/ui/coin.webp" alt="$"> '+T('coinsGot',{c:gain})+'</div>';
 if(mode==='endless')h+=bt('restart','gold','again');
 else if(win&&lvl<50)h+=bt('next','gold','next');
 else if(!win)h+=bt('restart','gold','retry');
 h+=bt('levels','wh','toLevels');
 openM(h,'over');
 if(win&&mode!=='endless'){[500,900,1300].forEach(function(ms,i){tms.push(setTimeout(function(){var e=qa('#mc .stl')[i];if(e&&i<stars)e.classList.add('on')},ms))});
  for(var i=0;i<30;i++){var s=document.createElement('span');s.className='cf';s.style.left=Math.random()*100+'%';s.style.background=CF[i%6];s.style.animationDelay=Math.random()*1.2+'s';md.appendChild(s)}}}
/* ---------- 主循环 ---------- */
function step(dt){
 for(var i=pts.length-1;i>=0;i--){var q=pts[i];q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=.12*dt;q.a-=.03*dt;q.r+=.2*dt;if(q.a<=0)pts.splice(i,1)}
 for(i=fls.length-1;i>=0;i--){var f=fls[i];f.y-=.6*dt;f.a-=.018*dt;if(f.a<=0)fls.splice(i,1)}
 if(shake>0)shake=Math.max(0,shake-dt);
 if(state!=='ready'&&state!=='playing')return;
 if(Lk)px-=6*dt;if(Rk)px+=6*dt;var pw=PW();px=Math.max(0,Math.min(420-pw,px));
 if(state==='ready'){balls[0].x=px+pw/2;return}
 var ms=dt*16.67;wideT=Math.max(0,wideT-ms);laserT=Math.max(0,laserT-ms);slowT=Math.max(0,slowT-ms);var sf=slowT>0?.7:1;
 for(i=balls.length-1;i>=0;i--){var B=balls[i];B.x+=B.vx*sf*dt;B.y+=B.vy*sf*dt;
  if(B.x<8){B.x=8;B.vx=Math.abs(B.vx);sw()}else if(B.x>412){B.x=412;B.vx=-Math.abs(B.vx);sw()}
  if(B.y<8){B.y=8;B.vy=Math.abs(B.vy);sw()}
  if(B.vy>0&&B.y>292&&B.y<308&&B.x>px&&B.x<px+pw){B.vy=-Math.abs(B.vy);sw()}
  for(var j=0;j<bricks.length;j++){var b=bricks[j];if(b.alive&&B.x>b.x&&B.x<b.x+b.w&&B.y>b.y&&B.y<b.y+b.h){hit(b);B.vy*=-1;break}}
  if(B.y>320)balls.splice(i,1)}
 for(i=lasers.length-1;i>=0;i--){var l=lasers[i];l.y-=9*dt;var gone=l.y<0;
  for(j=0;j<bricks.length&&!gone;j++){b=bricks[j];if(b.alive&&l.x>b.x&&l.x<b.x+b.w&&l.y<b.y+b.h&&l.y>b.y-8){hit(b);gone=true}}
  if(gone)lasers.splice(i,1)}
 for(i=drops.length-1;i>=0;i--){var d=drops[i];d.y+=2*dt;d.r+=.06*dt;
  if(d.y>296&&d.y<316&&d.x>px-6&&d.x<px+pw+6){catchP(d);drops.splice(i,1)}else if(d.y>340)drops.splice(i,1)}
 if(cleared()){if(mode==='endless')nextBoard();else finish(true);return}
 if(!balls.length)loseLife();
 if(--hudT<0){hudT=8;updHud()}}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
var dq=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)');
function dBrick(b){var im=IM[b.t==='g'?'gold':(b.t==='c'&&b.hp===1)?'crack':CN[b.ci]];
 if(im&&im.ok){if(b.t==='c'&&b.hp===2)ctx.filter='grayscale(.6)';ctx.drawImage(im,b.x,b.y,b.w,b.h);ctx.filter='none'}
 else{ctx.fillStyle=b.t==='g'?'#ffc933':CF[b.ci];rr(b.x,b.y,b.w,b.h,6);ctx.fill()}}
function draw(){ctx.save();ctx.clearRect(0,0,420,320);ctx.fillStyle=dq&&dq.matches?'rgba(40,34,22,.45)':'rgba(255,253,245,.55)';ctx.fillRect(0,0,420,320);
 if(shake>0)ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
 bricks.forEach(function(b){if(b.alive)dBrick(b)});
 drops.forEach(function(d){var im=IM[d.k];ctx.save();ctx.translate(d.x,d.y);ctx.rotate(Math.sin(d.r)*.3);ctx.shadowColor='#ffd24a';ctx.shadowBlur=12;
  if(im&&im.ok)ctx.drawImage(im,-14,-14,28,28);else{ctx.fillStyle='#ffc933';ctx.beginPath();ctx.arc(0,0,10,0,6.28);ctx.fill()}ctx.restore()});
 ctx.strokeStyle='#ffd24a';ctx.lineWidth=3;lasers.forEach(function(l){ctx.beginPath();ctx.moveTo(l.x,l.y);ctx.lineTo(l.x,l.y+12);ctx.stroke()});
 var pw=PW();ctx.save();if(laserT>0){ctx.shadowColor='#ff7a45';ctx.shadowBlur=10}
 if(IM.paddle.ok)ctx.drawImage(IM.paddle,px,298,pw,16);else{ctx.fillStyle='#ffc933';rr(px,300,pw,12,6);ctx.fill()}ctx.restore();
 balls.forEach(function(B){if(IM.ball.ok)ctx.drawImage(IM.ball,B.x-9,B.y-9,18,18);else{ctx.fillStyle='#ffc933';ctx.beginPath();ctx.arc(B.x,B.y,8,0,6.28);ctx.fill()}});
 pts.forEach(function(q){ctx.save();ctx.globalAlpha=Math.max(0,q.a);ctx.translate(q.x,q.y);ctx.rotate(q.r);
  if(IM.star.ok)ctx.drawImage(IM.star,-6,-6,12,12);else{ctx.fillStyle='#ffd24a';ctx.beginPath();ctx.arc(0,0,3,0,6.28);ctx.fill()}ctx.restore()});
 ctx.textAlign='center';ctx.font='bold 15px sans-serif';ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.fillStyle='#5a3d0a';
 fls.forEach(function(f){ctx.globalAlpha=Math.max(0,f.a);ctx.strokeText(f.t,f.x,f.y);ctx.fillText(f.t,f.x,f.y)});
 ctx.restore()}
var last=0;
function loop(t){requestAnimationFrame(loop);var dt=Math.min(2,(t-last)/16.67||1);last=t;if(state==='levels')return;if(!paused)step(dt);draw()}
/* ---------- 输入 ---------- */
function launch(){if(state!=='ready'||paused)return;balls[0].st=0;state='playing';snd('tile_select');updHud()}
function fire(){var n=Date.now();if(state!=='playing'||paused||laserT<=0||n-lf0<260)return;lf0=n;var pw=PW();lasers.push({x:px+pw*.25,y:298},{x:px+pw*.75,y:298});snd('collision')}
function setP(cx){var r=cv.getBoundingClientRect();px=Math.max(0,Math.min(420-PW(),(cx-r.left)/r.width*420-PW()/2))}
var pd=null;
function live(){return !paused&&(state==='ready'||state==='playing')}
cv.addEventListener('pointerdown',function(e){if(!live())return;pd={x:e.clientX,t:Date.now(),m:0};setP(e.clientX);try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',function(e){if(!live())return;if(e.pointerType==='mouse'||pd){setP(e.clientX);if(pd&&Math.abs(e.clientX-pd.x)>8)pd.m=1}});
cv.addEventListener('pointerup',function(){if(pd&&!pd.m&&Date.now()-pd.t<400&&live()){if(state==='ready')launch();else fire()}pd=null});
cv.addEventListener('pointercancel',function(){pd=null});
document.addEventListener('keydown',function(e){if(e.ctrlKey||e.metaKey||e.altKey)return;var k=e.key,tg=e.target,pn=tg&&(tg.tagName==='BUTTON'||tg.tagName==='A');
 if(state==='levels'||state==='over')return;
 if(k==='Escape'||(k==='Enter'&&!pn)){e.preventDefault();if(paused)resume();else pause();return}
 if(paused)return;
 if(k==='ArrowLeft'){e.preventDefault();Lk=true}else if(k==='ArrowRight'){e.preventDefault();Rk=true}
 else if(k===' '&&!pn){e.preventDefault();if(state==='ready')launch();else if(laserT>0)fire();else pause()}});
document.addEventListener('keyup',function(e){if(e.key==='ArrowLeft')Lk=false;if(e.key==='ArrowRight')Rk=false});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button');if(b)b.blur()});
document.addEventListener('visibilitychange',function(){if(document.hidden&&state==='playing')pause()});
$('pauseB').addEventListener('click',function(){snd('ui_tap');pause()});
$('helpB').addEventListener('click',function(){if(paused||(state!=='ready'&&state!=='playing'))return;snd('ui_tap');paused=true;Lk=Rk=false;showHelp()});
$('muteB').addEventListener('click',function(){snd('ui_tap');var on=A.m||A.s;A.m=A.s=on?0:1;saveA();bgmOn();setMute()});
$('bGo').addEventListener('click',launch);
$('bFire').addEventListener('click',fire);
$('bWide').addEventListener('click',function(){if(!live()||usedWide||P.coins<15)return;P.coins-=15;usedWide=boughtWide=true;sv();snd('ui_tap');updHud()});
$('bLife').addEventListener('click',function(){if(!live()||usedLife||P.coins<20)return;P.coins-=20;usedLife=true;lives++;sv();snd('ui_tap');updHud()});
$('endBtn').addEventListener('click',startEndless);
$('lvList').addEventListener('click',function(e){var c=e.target.closest('.lc');if(!c)return;var n=+c.getAttribute('data-n');if(n>P.unlocked)return;startLevel(n)});
/* ---------- 语言 ---------- */
function applyLang(){var l=getLang();document.documentElement.lang=l==='zh'?'zh-CN':'en';document.title=T('pageTitle');
 var m=document.querySelector('meta[name="description"]');if(m)m.setAttribute('content',T('metaDesc'));
 qa('[data-i18n]').forEach(function(el){el.textContent=T(el.getAttribute('data-i18n'))});
 cv.setAttribute('aria-label',T('title'));applyAuth(l);
 if(state==='levels')renderLv();else{$('plT').textContent=lvTitle();if(mOpen==='pause')showPause()}updCoins()}
window.addEventListener('storage',function(e){if(e.key===LANG_KEY)applyLang()});
window.addEventListener('pageshow',function(e){if(e.persisted)applyLang()});
var ar=document.querySelector('.auth-area');if(ar&&window.MutationObserver)new MutationObserver(function(){applyAuth(getLang())}).observe(ar,{childList:true,subtree:true,characterData:true});
setMute();applyLang();requestAnimationFrame(loop);
