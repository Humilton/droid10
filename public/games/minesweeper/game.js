(function(){
'use strict';
var LK='playmini_lang',PK='minesweeper-progress-v1',AK='minesweeper-audio',AD='/shared/audio/';
var $=function(i){return document.getElementById(i)};
var I={
en:{pageTitle:'Minesweeper — PlayMini',title:'Minesweeper',back:'‹ All games',endless:'Endless Mode',endTitle:'Endless Mode',lvl:'Level {n}',minesLeft:'Mines left',time:'Time',flags:'Flags',hint:'Hint',flag:'Flag',tip:'Tap to reveal · Right-click, long-press or Flag mode to flag · F toggles Flag mode',paused:'Paused',resume:'Resume',restart:'Restart',toLevels:'Back to Levels',music:'Music',sound:'Sound',on:'On',off:'Off',howTitle:'How to play',close:'Close',
how1:'Click / tap a square to reveal it. Numbers tell you how many mines touch that square.',how2:'This board is {n}×{n} with {m} mines. Right-click, long-press or Flag mode places a flag.',how3:'Press F to switch Flag mode on and off.',how4:"Clear all safe squares to win. Reveal a mine and it's over.",
spec:'{n}×{n} · {m} mines',best:'Best {t}',win:'Level Clear!',boom:'Boom!',left:'Mines left {m}',tm:'Time {t}',newBest:'New best!',coins:'+{c} coins',next:'Next Level',retry:'Try Again',boards:'Boards cleared: {v}',cells:'Squares opened: {v}',record:'Record: {v}',newRec:'New record!',cleared:'Board cleared!',mute:'Mute',
tiers:'First Steps|Steady Hands|Bigger Field|Sharp Eyes|Wide Sweep|Mine Expert|Deep Field|Master Sweeper|Danger Zone|Mine Legend'},
zh:{pageTitle:'扫雷 — PlayMini',title:'扫雷',back:'‹ 全部游戏',endless:'无尽模式',endTitle:'无尽模式',lvl:'第 {n} 关',minesLeft:'剩余地雷',time:'用时',flags:'已插旗',hint:'提示',flag:'插旗',tip:'点击翻开 · 右键、长按或标记模式插旗 · F 键切换标记模式',paused:'已暂停',resume:'继续',restart:'重新开始',toLevels:'返回关卡',music:'音乐',sound:'音效',on:'开',off:'关',howTitle:'玩法',close:'关闭',
how1:'点一下翻开格子，数字表示周围 8 格里有几颗地雷。',how2:'本关棋盘 {n}×{n}，{m} 颗地雷。右键、长按或标记模式插旗。',how3:'按 F 键开关标记模式。',how4:'翻开所有安全格子就赢了，踩到地雷就结束。',
spec:'{n}×{n} · {m} 颗雷',best:'最快 {t}',win:'过关！',boom:'踩雷了！',left:'剩余地雷 {m}',tm:'用时 {t}',newBest:'新纪录！',coins:'+{c} 金币',next:'下一关',retry:'再试一次',boards:'清掉的棋盘：{v}',cells:'翻开的格子：{v}',record:'最高纪录：{v}',newRec:'新纪录！',cleared:'棋盘清完！',mute:'静音',
tiers:'第一步|稳扎稳打|更大雷区|火眼金睛|大扫荡|排雷专家|深入雷区|扫雷大师|危险地带|扫雷传奇'}};
var LN={en:`First Click|Lucky Start|Dewdrop Path|Daisy Corner|Meadow Gate|Calm Breeze|Clover Patch|Quiet Brook|Straw Hat|Gentle Hill|Wide Meadow|Hay Bale Row|Sunny Orchard|Barn Door|Windmill Lane|Sparrow's View|Dandelion Dots|Fox Trail|Pumpkin Patch|Cornflower Maze|Golden Wheat|Long Fence|Harvest Moon|Scarecrow Row|Creek Crossing|Stone Wall|Thistle Field|Rusty Plow|Mole Hills|Tractor Trail|Fog Meadow|Old Well|Thorn Hedge|Lantern Lane|Hidden Burrow|Silver Sickle|Maple Ridge|Frosty Furrow|Owl Hollow|Raven Rows|Storm Pasture|Ember Barn|Wild Thicket|Lightning Hill|Dusk Fields|Golden Scythe|Starlit Acres|Dragon Meadow|Grand Harvest|Legend's Farm`.split('|'),
zh:`第一次翻开|开门红|露珠小径|雏菊角落|草地大门|微风轻拂|三叶草地|静静小溪|草帽时光|缓缓山坡|宽阔草甸|干草垛行|阳光果园|谷仓大门|风车小巷|麻雀视野|蒲公英点点|狐狸足迹|南瓜田|矢车菊迷宫|金色麦田|长长篱笆|丰收月夜|稻草人行|小溪渡口|石头围墙|蓟草田野|生锈犁头|鼹鼠丘|拖拉机小道|迷雾草甸|古老水井|荆棘树篱|灯笼巷|隐秘地洞|银色镰刀|枫叶山脊|霜冻垄沟|猫头鹰洞|乌鸦田垄|风暴牧场|余烬谷仓|野生灌丛|闪电山丘|黄昏田野|金色大镰|星光田亩|巨龙草甸|大丰收|传奇农场`.split('|')};
var TIERS=[[9,10,60],[9,12,75],[12,20,120],[12,26,150],[14,32,200],[14,40,240],[16,48,300],[16,56,360],[18,65,450],[20,80,540]];
var AUTH=[['登录','Log in'],['注册','Sign up'],['退出','Log out']];
function lang(){try{return localStorage.getItem(LK)==='zh'?'zh':'en'}catch(e){return 'en'}}
function t(k,o){var s=I[lang()][k]||'';if(o)for(var x in o)s=s.split('{'+x+'}').join(o[x]);return s}
function lsG(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsS(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function fmt(s){return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function img(src,fb,cls){return '<img src="'+src+'" alt=""'+(cls?' class="'+cls+'"':'')+' onerror="this.replaceWith(\''+fb+'\')">'}
/* progress */
var P;
function loadP(){var p=null;try{p=JSON.parse(lsG(PK))}catch(e){}
 if(!p||typeof p!=='object'){p={unlocked:1,stars:{},bestTimes:{},coins:0,endlessBest:0};var o=lsG('minesweeper-best');if(o!==null&&o!==''&&isFinite(Number(o)))p.bestTimes[1]=Number(o);lsS(PK,JSON.stringify(p));}
 p.unlocked=p.unlocked||1;p.stars=p.stars||{};p.bestTimes=p.bestTimes||{};p.coins=p.coins||0;p.endlessBest=p.endlessBest||0;return p}
function saveP(){lsS(PK,JSON.stringify(P))}
P=loadP();
/* cross-device progress: merge server max level into local unlocks (async, never blocks startup) */
if (window.PlayMiniProgress) PlayMiniProgress.getLevel('minesweeper').then(function (r) {
 /* server max_level = highest level cleared; local P.unlocked = highest playable (= cleared + 1) */
 if (r && r.ok && r.max_level >= 1) { var u = Math.min(50, r.max_level + 1); if (u > P.unlocked) { P.unlocked = u; saveP(); renderLevels(); } }
}).catch(function () {});
/* audio */
var au={music:true,sound:true};try{var sa=JSON.parse(lsG(AK));if(sa){au.music=sa.music!==false;au.sound=sa.sound!==false}}catch(e){}
var SRC={tap:'ui_tap',back:'ui_back',sel:'tile_select',ok:'match_success',fail:'match_fail',shuf:'shuffle',combo:'combo',settle:'settle',hit:'collision'},cache={};
var bgm=null,gest=false;try{bgm=new Audio(AD+'bgm.mp3');bgm.loop=true;bgm.volume=.3}catch(e){}
function sfx(k){if(!au.sound)return;try{var a=cache[k]||(cache[k]=new Audio(AD+SRC[k]+'.mp3'));var c=a.cloneNode();c.volume=.7;var p=c.play();if(p&&p.catch)p.catch(function(){})}catch(e){}}
function musicSync(){if(!bgm)return;try{if(au.music&&gest){var p=bgm.play();if(p&&p.catch)p.catch(function(){})}else bgm.pause()}catch(e){}}
function saveAu(){lsS(AK,JSON.stringify(au));musicSync();renderToggles()}
['pointerdown','keydown'].forEach(function(ev){document.addEventListener(ev,function f(){gest=true;musicSync();document.removeEventListener(ev,f)})});
/* game state */
var mode='l',lv=1,n=9,m=10,par=60,mine,rev,flg,adj,cells=[],placed=false,over=false,paused=false,flagMode=false;
var running=false,tS=0,tA=0,hints=0,revN=0,fN=0,eCleared=0,eCells=0,openedAt=0,navAt=0,lastRes=null,lastLong=0;
function secs(){return Math.floor((tA+(running?Date.now()-tS:0))/1000)}
function startClock(){if(!running){running=true;tS=Date.now()}}
function stopClock(){if(running){tA+=Date.now()-tS;running=false}}
function nb(c){var x=c%n,y=(c-x)/n,r=[];for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;var a=x+dx,b=y+dy;if(a>=0&&a<n&&b>=0&&b<n)r.push(b*n+a)}return r}
function sym(src,fb){var i=new Image();i.src=src;i.alt='';i.draggable=false;i.onerror=function(){i.replaceWith(document.createTextNode(fb))};return i}
function screen(id){['sLv','sPlay'].forEach(function(s){$(s).classList.toggle('on',s===id)});navAt=Date.now()}
function openOv(id){openedAt=Date.now();$(id).classList.add('on')}
function closeOv(id){$(id).classList.remove('on')}
function toast(s){var e=$('toast');e.textContent=s;e.classList.add('on');setTimeout(function(){e.classList.remove('on')},750)}
/* build */
function newBoard(){
 var N=n*n;mine=[];rev=[];flg=[];adj=[];cells=[];placed=false;over=false;revN=0;fN=0;hints=hints;
 var b=$('board');b.innerHTML='';b.style.setProperty('--n',n);b.style.gridTemplateColumns='repeat('+n+',1fr)';
 for(var i=0;i<N;i++){mine[i]=0;rev[i]=0;flg[i]=0;adj[i]=0;var d=document.createElement('div');d.className='c';d.setAttribute('data-i',i);b.appendChild(d);cells.push(d)}
 hud();
}
function place(first){
 var ex={};nb(first).concat([first]).forEach(function(j){ex[j]=1});var pool=[];
 for(var k=0;k<n*n;k++)if(!ex[k])pool.push(k);
 for(var a=0;a<m;a++){var r=a+Math.floor(Math.random()*(pool.length-a)),tmp=pool[a];pool[a]=pool[r];pool[r]=tmp;mine[pool[a]]=1}
 for(var c=0;c<n*n;c++){var s=0;nb(c).forEach(function(j){s+=mine[j]});adj[c]=s}
}
function setOpen(c,d){var e=cells[c];e.className='c o';e.style.setProperty('--d',(d*.03)+'s');e.innerHTML='';
 if(adj[c]){e.classList.add('n'+adj[c]);var s=document.createElement('span');s.className='t';s.textContent=adj[c];e.appendChild(s)}}
function reveal(i){
 if(over||paused||rev[i]||flg[i])return;
 if(!placed){place(i);placed=true;startClock()}
 if(mine[i]){boom(i);return}
 var q=[i],d={};d[i]=0;rev[i]=1;var h=0;
 while(h<q.length){var c=q[h++];setOpen(c,d[c]);revN++;
  if(!adj[c])nb(c).forEach(function(j){if(!rev[j]&&!flg[j]&&!mine[j]){rev[j]=1;d[j]=d[c]+1;q.push(j)}})}
 sfx('sel');hud();
 if(revN===n*n-m)win();
}
function toggleFlag(i){
 if(over||paused||rev[i])return;
 var e=cells[i];flg[i]=flg[i]?0:1;fN+=flg[i]?1:-1;e.innerHTML='';
 if(flg[i]){e.className='c f';e.appendChild(sym('images/flag.webp','⚑'))}else e.className='c';
 sfx('tap');hud();
}
function boom(i){
 over=true;stopClock();sfx('hit');sfx('fail');
 for(var k=0;k<n*n;k++)if(mine[k]){var e=cells[k];e.className='c m'+(k===i?' b':'');e.innerHTML='';e.appendChild(sym('images/mine.webp','●'))}
 var f=$('flash');f.classList.remove('on');void f.offsetWidth;f.classList.add('on');
 var bx=$('bbox');bx.classList.remove('shake');void bx.offsetWidth;bx.classList.add('shake');
 eCells+=revN;hud();
 setTimeout(function(){showResult(false)},900);
}
function win(){
 over=true;
 if(mode==='e'){eCleared++;eCells+=revN;sfx('combo');toast(t('cleared'));
  setTimeout(function(){if(mode!=='e')return;n=Math.min(20,n+1);m=Math.min(80,m+2);newBoard();renderTitle()},800);return}
 stopClock();var s=secs(),st=s<=par?3:s<=par*1.5?2:1,nbst=!P.bestTimes[lv]||s<P.bestTimes[lv];
 if(nbst)P.bestTimes[lv]=s;P.stars[lv]=Math.max(P.stars[lv]||0,st);P.unlocked=Math.max(P.unlocked,Math.min(50,lv+1));
 var gain=10+5*st;P.coins+=gain;saveP();coins();sfx('ok');sfx('settle');
 if (window.PlayMiniProgress) PlayMiniProgress.reportLevel('minesweeper', lv);
 lastRes={win:true,s:s,st:st,nb:nbst,gain:gain};setTimeout(function(){showResult(true)},600);
}
function hud(){$('mL').textContent=m-fN;$('fl').textContent=fN;$('tm').textContent=fmt(secs());renderTools()}
function coins(){$('coinL').textContent=P.coins;$('coinP').textContent=P.coins}
/* results */
function showResult(w){
 var c=$('resC'),h='';
 if(w||(lastRes&&lastRes.win&&$('resOv').classList.contains('on'))){
  var r=lastRes;h='<h2>'+t('win')+'</h2><div class="stars">';
  for(var k=0;k<3;k++)h+=img('images/ui/star.webp','★','sx'+(k<r.st?' lit':'')).replace('<img','<img style="--k:'+k+'"');
  h+='</div><div class="rl">'+t('tm',{t:fmt(r.s)})+'</div><div class="rl">'+t('best',{t:fmt(P.bestTimes[lv])})+(r.nb?' <span class="nb">'+t('newBest')+'</span>':'')+'</div><div class="rl">'+img('images/ui/coin.webp','●','')+' '+t('coins',{c:r.gain})+'</div>';
  if(lv<50)h+='<button type="button" class="btn" data-act="next">'+t('next')+'</button>';
  h+='<button type="button" class="btn2" data-act="levels">'+t('toLevels')+'</button>';
 }else{
  lastRes={win:false,s:secs()};
  h='<h2>'+t('boom')+'</h2>';
  if(mode==='e'){var rec=eCleared>P.endlessBest;if(rec){P.endlessBest=eCleared;saveP()}
   h+='<div class="rl">'+t('boards',{v:eCleared})+'</div><div class="rl">'+t('cells',{v:eCells})+'</div><div class="rl">'+t('record',{v:P.endlessBest})+(rec&&eCleared>0?' <span class="nb">'+t('newRec')+'</span>':'')+'</div>'}
  else h+='<div class="rl">'+t('left',{m:m-fN})+'</div>';
  h+='<div class="rl">'+t('tm',{t:fmt(lastRes.s)})+'</div><button type="button" class="btn" data-act="restart">'+t('retry')+'</button><button type="button" class="btn2" data-act="levels">'+t('toLevels')+'</button>';
 }
 c.innerHTML=h;openOv('resOv');
 if(w){var cols=['#ffd24a','#9fcf8f','#e0594b','#ff7a45','#c3dccd'];for(var q=0;q<40;q++){var d=document.createElement('i');d.className='cf';d.style.left=Math.random()*100+'%';d.style.background=cols[q%5];d.style.animationDelay=Math.random()*.8+'s';c.appendChild(d)}}
}
/* start */
function resetRun(){tA=0;running=false;hints=0;flagMode=false;paused=false;['pauseOv','helpOv','resOv'].forEach(closeOv)}
function startLevel(k){mode='l';lv=k;var tr=TIERS[Math.floor((k-1)/5)];n=tr[0];m=tr[1];par=tr[2];resetRun();newBoard();renderTitle();coins();screen('sPlay');renderTools()}
function startEndless(){mode='e';n=9;m=10;eCleared=0;eCells=0;resetRun();newBoard();renderTitle();coins();screen('sPlay');renderTools()}
function restart(){if(mode==='e')startEndless();else startLevel(lv)}
function toLevels(){resetRun();stopClock();over=true;renderLevels();coins();screen('sLv')}
function renderTitle(){$('pTitle').textContent=mode==='e'?t('endTitle'):t('lvl',{n:lv})+' · '+LN[lang()][lv-1]}
function renderLevels(){
 var h='',l=lang();
 for(var ti=0;ti<10;ti++){h+='<div class="tier">'+(ti+1)+'. '+I[l].tiers.split('|')[ti]+'</div><div class="grid">';
  for(var j=0;j<5;j++){var k=ti*5+j+1,lk=k>P.unlocked,s=P.stars[k]||0,tr=TIERS[ti];
   h+='<div class="lc'+(lk?' lk':'')+'" '+(lk?'':'data-l="'+k+'" role="button" tabindex="0"')+'><b>'+k+'</b><span class="nm">'+LN[l][k-1]+'</span>';
   if(lk)h+=img('images/ui/lock.webp','🔒','lkI').replace('🔒','⌛');
   else{h+='<div class="st">';for(var z=0;z<3;z++)h+=img('images/ui/star.webp','★',z<s?'':'off');h+='</div><small>'+(P.bestTimes[k]!=null?t('best',{t:fmt(P.bestTimes[k])}):'&nbsp;')+'</small>'}
   h+='<small>'+t('spec',{n:tr[0],m:tr[1]})+'</small></div>'}
  h+='</div>'}
 $('lvList').innerHTML=h;
}
function renderTools(){
 var hb=$('hintB'),dis=hints>=3||P.coins<10;
 hb.disabled=dis||over;hb.innerHTML=t('hint')+' '+img('images/ui/coin.webp','●','')+'<span'+(dis?' class="pr"':'')+'>10</span>';
 var fb=$('flagB');fb.classList.toggle('on',flagMode);fb.innerHTML=img('images/flag.webp','⚑','')+' '+t('flag');
}
function renderToggles(){
 $('musB').textContent=t('music')+': '+t(au.music?'on':'off');$('sndB').textContent=t('sound')+': '+t(au.sound?'on':'off');
 var mu=!au.music&&!au.sound;$('muteB').innerHTML=mu?img('images/ui/sound-off.webp','×',''):img('images/ui/sound-on.webp','♪','');$('muteB').setAttribute('aria-label',t('mute'));
}
function applyAuth(l){var root=document.querySelector('.auth-area');if(!root)return;var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),x;
 while((x=w.nextNode())){var tx=x.nodeValue.trim();if(!tx)continue;for(var j=0;j<AUTH.length;j++){var p=AUTH[j];if(tx===p[0]||tx===p[1]){var tg=l==='zh'?p[0]:p[1];if(tx!==tg)x.nodeValue=x.nodeValue.replace(tx,tg);break}}}}
function applyLang(){
 var l=lang();document.documentElement.lang=l==='zh'?'zh-CN':'en';document.title=t('pageTitle');
 Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'),function(e){e.textContent=t(e.getAttribute('data-i18n'))});
 for(var k=1;k<=4;k++)$('h'+k).textContent=t('how'+k,{n:n,m:m});
 applyAuth(l);renderLevels();renderTitle();renderToggles();hud();coins();
 if($('resOv').classList.contains('on'))showResult(lastRes&&lastRes.win);
}
/* pause / hint */
function setPause(on,id){
 if(over&&on)return;paused=on;
 if(on){stopClock();for(var k=1;k<=4;k++)$('h'+k).textContent=t('how'+k,{n:n,m:m});openOv(id)}
 else{closeOv('pauseOv');closeOv('helpOv');if(placed&&!over)startClock()}
}
function hint(){
 if(over||paused||hints>=3||P.coins<10)return;
 var pick;
 if(!placed)pick=Math.floor(n/2)*n+Math.floor(n/2);
 else{var all=[],pre=[];
  for(var i=0;i<n*n;i++){if(rev[i]||flg[i]||mine[i])continue;all.push(i);
   if(nb(i).some(function(j){if(!rev[j])return false;var f=0;nb(j).forEach(function(q){f+=flg[q]});return f===adj[j]}))pre.push(i)}
  var pl=pre.length?pre:all;if(!pl.length)return;pick=pl[Math.floor(Math.random()*pl.length)]}
 P.coins-=10;hints++;saveP();coins();sfx('shuf');reveal(pick);
}
/* actions (delegated, with popup-ghost-click guard) */
document.addEventListener('click',function(e){
 var el=e.target.closest('[data-act],[data-l]');if(!el)return;
 if(el.closest('.ov')&&Date.now()-openedAt<250)return;
 if(Date.now()-navAt<150&&el.getAttribute('data-l'))return;
 var a=el.getAttribute('data-act'),L=el.getAttribute('data-l');
 if(L){sfx('tap');startLevel(+L);return}
 switch(a){
 case'endless':sfx('tap');startEndless();break;
 case'pause':sfx('tap');setPause(true,'pauseOv');break;
 case'resume':sfx('tap');setPause(false);break;
 case'help':sfx('tap');if(paused)setPause(false);else setPause(true,'helpOv');break;
 case'closeHelp':sfx('tap');setPause(false);break;
 case'restart':case'retry':sfx('tap');restart();break;
 case'next':sfx('tap');startLevel(Math.min(50,lv+1));break;
 case'levels':sfx('back');toLevels();break;
 case'music':au.music=!au.music;sfx('tap');saveAu();break;
 case'sound':au.sound=!au.sound;if(au.sound)sfx('tap');saveAu();break;
 case'mute':var mu=!au.music&&!au.sound;au.music=au.sound=mu;if(au.sound)sfx('tap');saveAu();break;
 case'hint':hint();break;
 case'flagmode':flagMode=!flagMode;sfx('tap');renderTools();break;
 }
});
/* board input: pointer events only (no click on cells) */
var pd=null,lt=null;
var bd=$('board');
bd.addEventListener('pointerdown',function(e){
 if(e.button>0||Date.now()-navAt<300)return;var c=e.target.closest('.c');if(!c)return;
 var i=+c.getAttribute('data-i');pd={i:i,x:e.clientX,y:e.clientY,long:false,moved:false};clearTimeout(lt);
 lt=setTimeout(function(){if(pd&&!pd.moved){pd.long=true;lastLong=Date.now();toggleFlag(pd.i);try{navigator.vibrate&&navigator.vibrate(15)}catch(x){}}},350);
});
bd.addEventListener('pointermove',function(e){if(pd&&Math.abs(e.clientX-pd.x)+Math.abs(e.clientY-pd.y)>10){pd.moved=true;clearTimeout(lt)}});
bd.addEventListener('pointerup',function(e){clearTimeout(lt);var p=pd;pd=null;if(!p||p.long||p.moved||e.button>0)return;if(flagMode)toggleFlag(p.i);else reveal(p.i)});
bd.addEventListener('pointercancel',function(){clearTimeout(lt);pd=null});
bd.addEventListener('contextmenu',function(e){e.preventDefault();if(Date.now()-lastLong<900)return;var c=e.target.closest('.c');if(c)toggleFlag(+c.getAttribute('data-i'))});
$('lvList').addEventListener('keydown',function(e){if(e.key==='Enter'){var c=e.target.closest('[data-l]');if(c)startLevel(+c.getAttribute('data-l'))}});
document.addEventListener('keydown',function(e){
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 var k=(e.key||'').toLowerCase(),tg=e.target,onPlay=$('sPlay').classList.contains('on');
 if(!onPlay)return;
 if(k==='escape'){if(paused)setPause(false);else setPause(true,'pauseOv');return}
 if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'||tg.isContentEditable))return;
 if(k==='f'){flagMode=!flagMode;renderTools();return}
 if((k===' '||k==='enter')&&!(tg&&(tg.tagName==='BUTTON'||tg.tagName==='A'))&&!$('resOv').classList.contains('on')){e.preventDefault();if(paused)setPause(false);else setPause(true,'pauseOv')}
});
setInterval(function(){if($('sPlay').classList.contains('on')&&!paused)$('tm').textContent=fmt(secs())},250);
window.addEventListener('storage',function(e){if(e.key===LK)applyLang()});
window.addEventListener('pageshow',function(e){if(e.persisted)applyLang()});
var ar=document.querySelector('.auth-area');if(ar&&window.MutationObserver)new MutationObserver(function(){applyAuth(lang())}).observe(ar,{childList:true,subtree:true,characterData:true});
n=9;m=10;newBoard();over=true;applyLang();
})();
