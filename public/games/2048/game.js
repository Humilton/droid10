(function(){
'use strict';
/* ---------- 语言：只读 playmini_lang，默认英文 ---------- */
const LANG_KEY='playmini_lang';
const TIERS={
 en:['First Steps','Double Trouble','Rising Numbers','Power of Two','Thousand Club','Road to 2048','Golden Tile','Master Moves','Number Wizard','Tile Legend'],
 zh:['第一步','成双成对','数字攀升','二的幂次','千分俱乐部','通往 2048','金色方块','大师手速','数字巫师','方块传奇']};
const NAMES={
 en:['First Merge','Two by Two','Tiny Seeds','Little Sprout','Gentle Slide',
  'Twin Tiles','Pair Parade','Double Dip','Mirror Match','Echo Garden',
  'Climbing Vines','Step Up','Number Hill','Beanstalk','Sunny Ascent',
  'Square Roots','Binary Brook','Doubling Meadow','Exponent Orchard','Power Pond',
  'Club Entrance','Kilo Cottage','Silver Gate','Thousand Steps','Four-Digit Fair',
  'Long Road','Mile Marker','Windy Path','Hilltop Inn','Almost There',
  'Golden Dawn','Honey Glow','Gilded Garden','Sunbeam Square','Midas Touch',
  'Swift Swipe','Quick Fingers','Clever Slide','Sharp Strategy','Grandmaster Glide',
  'Apprentice Spell','Cipher Cauldron','Rune Tiles','Starlit Sums','Archmage Math',
  'Tale Begins','Epic Tiles','Hall of Fame','Mythic Merge','Legend of 2048'],
 zh:['第一次合并','两两相加','小小种子','嫩绿新芽','轻轻一滑',
  '成双方块','配对游行','双倍乐趣','镜像对对碰','回声花园',
  '攀爬藤蔓','步步高升','数字小丘','豆茎直上','阳光攀升',
  '平方之根','二进溪流','加倍草地','指数果园','幂次池塘',
  '俱乐部入口','千分小屋','银色大门','千步之遥','四位数集市',
  '漫漫长路','里程碑','蜿蜒小径','山顶客栈','就快到了',
  '金色黎明','蜂蜜微光','镀金花园','阳光方块','点石成金',
  '迅捷一滑','灵巧手指','巧妙滑动','精明策略','宗师之滑',
  '学徒咒语','密码大锅','符文方块','星光算术','大法师算术',
  '传说序章','史诗方块','名人堂','神话合并','2048 传奇']};
const D={
 en:{pageTitle:'2048 Game — Play 2048 Online Free | Droid10',metaDesc:'Play 2048 online free — slide and merge tiles to reach the 2048 tile in this classic puzzle game. No download, works on phone and PC.',seoTitle:'Play 2048 Online',seoText:'Play 2048 online free in your browser: swipe or use the arrow keys to slide tiles, merge matching numbers and build your way up to the 2048 tile. No download needed — this 2048 game works on phone and PC, and your best score is saved on your device.',back:'‹ All games',endless:'Endless Mode',
  target:'Target',max:'Max',score:'Score',best:'Best',moves:'Moves',undo:'Undo',shuffle:'Shuffle',hint:'Swipe to merge · Arrow keys / WASD',
  paused:'Paused',resume:'Resume',restart:'Restart',toLevels:'Back to Levels',music:'Music',sound:'Sound',on:'On',off:'Off',
  lvlTitle:'Level {n} · {name}',endTitle:'Endless · Endless Mode',cleared:'Level Cleared!',over:'Game Over',newBest:'New best!',
  maxTile:'Biggest tile',coins:'Coins',next:'Next Level',keep:'Keep Playing',retry:'Try Again',toast:'2048! Keep going!',
  pauseA:'Pause',muteA:'Sound on/off',boardLabel:'2048 game board',tgtSmall:'Target {n}'},
 zh:{pageTitle:'2048 — Droid10',seoTitle:'在线玩 2048',seoText:'免费在线 2048：滑动或用方向键移动方块，合并相同数字，一路拼出 2048。免下载，手机和电脑都能玩，最高分保存在本机。',metaDesc:'玩 2048：滑动合并方块，拼出 2048。手机和电脑都能玩。',back:'‹ 全部游戏',endless:'无尽模式',
  target:'目标',max:'最大',score:'得分',best:'最高分',moves:'步数',undo:'悔棋',shuffle:'洗牌',hint:'滑动合并 · 方向键 / WASD',
  paused:'已暂停',resume:'继续',restart:'重新开始',toLevels:'返回关卡',music:'音乐',sound:'音效',on:'开',off:'关',
  lvlTitle:'第 {n} 关 · {name}',endTitle:'无尽 · 无尽模式',cleared:'过关啦！',over:'游戏结束',newBest:'新纪录！',
  maxTile:'最大方块',coins:'金币',next:'下一关',keep:'继续玩',retry:'再试一次',toast:'拼出 2048！继续冲！',
  pauseA:'暂停',muteA:'声音开/关',boardLabel:'2048 棋盘',tgtSmall:'目标 {n}'}};
const AUTH=[['登录','Log in'],['注册','Sign up'],['退出','Log out']];
function lang(){try{return localStorage.getItem(LANG_KEY)==='zh'?'zh':'en';}catch(e){return 'en';}}
function t(k,v){let s=D[lang()][k];if(typeof s!=='string')return k;if(v)for(const x in v)s=s.replace('{'+x+'}',v[x]);return s;}
function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,String(v));}catch(e){}}
const $=id=>document.getElementById(id);
const qa=s=>Array.prototype.slice.call(document.querySelectorAll(s));

/* ---------- 关卡数据 ---------- */
const tgtOf=n=>n<=5?64:n<=10?128:n<=15?256:n<=20?512:n<=25?1024:2048;
const parOf=n=>n<=5?120:n<=10?200:n<=15?300:n<=20?450:n<=25?600:900;
const lvName=n=>NAMES[lang()][n-1];

/* ---------- 进度存档 ---------- */
let P={unlocked:50,stars:{},coins:0,endlessBest:0};
try{const o=JSON.parse(lsGet('2048-progress-v1')||'null');
 if(o&&typeof o==='object'){P.unlocked=50;P.stars=(o.stars&&typeof o.stars==='object')?o.stars:{};P.coins=Math.max(0,+o.coins||0);P.endlessBest=Math.max(0,+o.endlessBest||0);}}catch(e){}
function saveP(){lsSet('2048-progress-v1',JSON.stringify(P));}
let levelBest=Number(lsGet('2048-best'))||0;

/* ---------- 音频：复用 /shared/audio ---------- */
const A={music:true,sound:true};
try{const o=JSON.parse(lsGet('2048-audio')||'null');if(o){A.music=o.music!==false;A.sound=o.sound!==false;}}catch(e){}
const SFXN={tap:'ui_tap',back:'ui_back',move:'tile_select',merge:'match_success',combo:'combo',shuffle:'shuffle',settle:'settle'};
const cache={};
function sfx(n,rate){
 if(!A.sound||!SFXN[n])return;
 try{let b=cache[n];if(!b){b=cache[n]=new Audio('/shared/audio/'+SFXN[n]+'.mp3');}
  const a=b.cloneNode();a.volume=.8;if(rate){a.preservesPitch=false;a.mozPreservesPitch=false;a.webkitPreservesPitch=false;a.playbackRate=rate;}
  const p=a.play();if(p&&p.catch)p.catch(()=>{});}catch(e){}
}
let bgm=null,gesture=false;
function syncMusic(){
 try{if(!bgm){bgm=new Audio('/shared/audio/bgm.mp3');bgm.loop=true;bgm.volume=.35;}
  if(A.music&&gesture&&!document.hidden){const p=bgm.play();if(p&&p.catch)p.catch(()=>{});}else bgm.pause();}catch(e){}
}
function saveA(){lsSet('2048-audio',JSON.stringify(A));}
['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,()=>{if(!gesture){gesture=true;syncMusic();}},{passive:true}));
document.addEventListener('visibilitychange',syncMusic);

/* ---------- 图标（带文字兜底） ---------- */
const FB={star:'★',coin:'●',lock:'🔒',trophy:'🏆',pause:'II',play:'▶','sound-on':'♪','sound-off':'×'};
function ico(name,cls){
 const i=new Image();i.src='images/ui/'+name+'.webp';i.alt='';i.draggable=false;i.className='ic '+(cls||'');
 i.onerror=function(){const s=document.createElement('span');s.className='ic fbk '+(cls||'');s.textContent=FB[name]||'';if(i.parentNode)i.replaceWith(s);};
 return i;
}

/* ---------- 状态 ---------- */
let G=null,lastSwipe=0,openAt=0,curRes=null,lastLv=1,toastT=0;
const lv=$('lv'),pl=$('pl'),board=$('board'),fx=$('fx'),bw=$('bw'),pauseOv=$('pauseOv'),resOv=$('resOv');
const LINES={left:[0,1,2,3].map(i=>[0,1,2,3].map(c=>[i,c])),right:[0,1,2,3].map(i=>[3,2,1,0].map(c=>[i,c])),
 up:[0,1,2,3].map(i=>[0,1,2,3].map(r=>[r,i])),down:[0,1,2,3].map(i=>[3,2,1,0].map(r=>[r,i]))};
const copy=g=>g.map(r=>r.slice());
const maxOf=g=>Math.max.apply(null,g.reduce((a,r)=>a.concat(r),[]));
const bestVal=()=>G&&G.mode==='endless'?P.endlessBest:levelBest;

function screen(which){lv.classList.toggle('on',which==='lv');pl.classList.toggle('on',which==='pl');}
function hideOv(){pauseOv.classList.remove('show');resOv.classList.remove('show');curRes=null;}

/* ---------- 关卡页 ---------- */
function renderCoins(){qa('.cv').forEach(e=>{e.textContent=P.coins;});}
function renderMap(){
 const map=$('map');map.innerHTML='';
 for(let ti=0;ti<10;ti++){
  const h=document.createElement('div');h.className='tier glow';h.textContent=TIERS[lang()][ti];
  const sm=document.createElement('small');sm.textContent=t('tgtSmall',{n:tgtOf(ti*5+1)});h.appendChild(sm);map.appendChild(h);
  const gr=document.createElement('div');gr.className='grid';
  for(let k=1;k<=5;k++){
   const n=ti*5+k,locked=n>P.unlocked;
   const b=document.createElement('button');b.type='button';b.className='lc'+(locked?' lk':'');b.dataset.n=n;
   b.style.setProperty('--bc',ti<3?'#c3dccd':ti<7?'#ffc933':'#ff7a45');
   const num=document.createElement('b');num.textContent=n;b.appendChild(num);
   const nm=document.createElement('span');nm.className='nm';nm.textContent=lvName(n);b.appendChild(nm);
   if(locked){b.appendChild(ico('lock'));b.setAttribute('aria-disabled','true');}
   else{
    const st=document.createElement('span');st.className='st';const s=P.stars[n]||0;
    for(let j=1;j<=3;j++)st.appendChild(ico('star',j<=s?'':'dim'));
    b.appendChild(st);const sm2=document.createElement('small');sm2.textContent=t('tgtSmall',{n:tgtOf(n)});b.appendChild(sm2);
    b.addEventListener('click',()=>{sfx('tap');newGame('level',n);});
   }
   gr.appendChild(b);
  }
  map.appendChild(gr);
 }
 renderCoins();
}
function toLevels(){
 hideOv();sfx('back');G=null;screen('lv');renderMap();
 const c=document.querySelector('.lc[data-n="'+Math.min(lastLv,P.unlocked)+'"]');if(c&&c.scrollIntoView)c.scrollIntoView({block:'center'});
}

/* ---------- 开局 ---------- */
function spawn(){
 const e=[];for(let r=0;r<4;r++)for(let c=0;c<4;c++)if(!G.g[r][c])e.push([r,c]);
 if(!e.length)return null;const p=e[Math.floor(Math.random()*e.length)];G.g[p[0]][p[1]]=Math.random()<.9?2:4;return p;
}
function newGame(mode,n){
 hideOv();
 G={mode,lvl:n||0,g:[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]],score:0,moves:0,won:false,over:false,paused:false,locked:false,ud:0,sh:0,hist:[],f2048:false};
 G.startBest=bestVal();if(mode==='level')lastLv=n;
 spawn();spawn();fx.innerHTML='';screen('pl');render();
}

/* ---------- 渲染 ---------- */
function render(o){
 o=o||{};board.innerHTML='';
 for(let r=0;r<4;r++)for(let c=0;c<4;c++){
  const v=G.g[r][c],d=document.createElement('div');d.className='c';
  if(v){d.className='c t'+(v<=2048?v:'x');d.dataset.v=v;d.dataset.d=String(v).length;d.textContent=v;
   if(o.nw&&o.nw[0]===r&&o.nw[1]===c)d.classList.add('new');
   if(o.pop&&o.pop.some(p=>p[0]===r&&p[1]===c))d.classList.add('pop');}
  board.appendChild(d);
 }
 renderHud();
}
function renderHud(){
 if(!G)return;
 const mx=maxOf(G.g);
 $('sc').textContent=G.score;$('bs').textContent=bestVal();$('mv').textContent=G.moves;
 $('plTitle').textContent=G.mode==='endless'?t('endTitle'):t('lvlTitle',{n:G.lvl,name:lvName(G.lvl)});
 if(G.mode==='level'){const tg=tgtOf(G.lvl);$('tgtT').textContent=t('target')+' '+tg+' · '+t('max')+' '+mx;$('tgtB').style.width=Math.min(100,Math.round(Math.log2(mx)/Math.log2(tg)*100))+'%';}
 else{$('tgtT').textContent=t('max')+' '+mx;$('tgtB').style.width=Math.min(100,Math.round(Math.log2(mx)/11*100))+'%';}
 const uB=$('undoBtn'),sB=$('shufBtn');
 uB.disabled=!G.hist.length||G.ud>=3||P.coins<10;sB.disabled=G.sh>=2||P.coins<15;
 uB.querySelector('.pr').classList.toggle('bad',P.coins<10);sB.querySelector('.pr').classList.toggle('bad',P.coins<15);
 uB.querySelector('.left').textContent='×'+(3-G.ud);sB.querySelector('.left').textContent='×'+(2-G.sh);
 renderCoins();
}
function fl(r,c,txt){const d=document.createElement('div');d.className='fl';d.textContent=txt;d.style.left=(c*25+12.5)+'%';d.style.top=(r*25+12.5)+'%';fx.appendChild(d);setTimeout(()=>d.remove(),900);}
function ring(r,c){const d=document.createElement('div');d.className='ring';d.style.left=(c*25+12.5)+'%';d.style.top=(r*25+12.5)+'%';fx.appendChild(d);setTimeout(()=>d.remove(),1000);}
function flash(){const d=document.createElement('div');d.className='flash';fx.appendChild(d);setTimeout(()=>d.remove(),1000);}
function confetti(){
 const box=$('confetti'),cols=['#ffd24a','#ffc933','#9fcf8f','#c3dccd','#ff7a45','#fff'];
 for(let i=0;i<44;i++){const e=document.createElement('i');e.textContent=i%3?'■':'★';e.style.left=Math.random()*100+'%';e.style.color=cols[i%cols.length];
  e.style.animationDelay=(Math.random()*.6)+'s';e.style.animationDuration=(1.8+Math.random()*1.2)+'s';e.style.fontSize=(12+Math.random()*12)+'px';box.appendChild(e);}
 setTimeout(()=>{box.innerHTML='';},3400);
}
function toast(s){const e=$('toast');e.textContent=s;e.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('show'),1800);}
function shake(){bw.classList.remove('shake');void bw.offsetWidth;bw.classList.add('shake');}

/* ---------- 移动 ---------- */
function playing(){return pl.classList.contains('on')&&G&&!G.over&&!G.paused&&!G.locked;}
function canMove(){const g=G.g;for(let y=0;y<4;y++)for(let x=0;x<4;x++){if(!g[y][x])return true;if(x<3&&g[y][x]===g[y][x+1])return true;if(y<3&&g[y][x]===g[y+1][x])return true;}return false;}
function move(dir){
 if(!playing())return;
 const before=JSON.stringify(G.g),snap={g:copy(G.g),score:G.score,moves:G.moves};
 let gain=0,merged=[],big=0;
 LINES[dir].forEach(line=>{
  const a=line.map(p=>G.g[p[0]][p[1]]).filter(Boolean),out=[],mp=[];
  for(let i=0;i<a.length;i++){if(a[i]===a[i+1]){const v=a[i]*2;out.push(v);mp.push(out.length-1);gain+=v;if(v>big)big=v;i++;}else out.push(a[i]);}
  while(out.length<4)out.push(0);
  line.forEach((p,k)=>{G.g[p[0]][p[1]]=out[k];});
  mp.forEach(k=>merged.push(line[k]));
 });
 if(JSON.stringify(G.g)===before)return; /* 无效滑动：静默 */
 G.hist.push(snap);if(G.hist.length>5)G.hist.shift();
 G.score+=gain;G.moves++;
 const sp=spawn();
 if(G.mode==='level'){if(G.score>levelBest){levelBest=G.score;lsSet('2048-best',levelBest);}}
 else if(G.score>P.endlessBest){P.endlessBest=G.score;saveP();}
 render({nw:sp,pop:merged});
 merged.forEach(p=>fl(p[0],p[1],'+'+G.g[p[0]][p[1]]));
 sfx('move');if(merged.length)sfx(big>=128?'combo':'merge');
 check(merged);
}
function check(merged){
 const mx=maxOf(G.g);
 if(G.mode==='level'&&!G.won&&mx>=tgtOf(G.lvl)){win(merged);return;}
 if(G.mode==='endless'&&!G.f2048&&mx>=2048){G.f2048=true;toast(t('toast'));confetti();flash();}
 if(!canMove()){G.over=true;sfx('settle',.6);shake();setTimeout(()=>{if(G&&G.over)showRes('over');},650);}
}
function win(merged){
 G.won=true;G.locked=true;
 const n=G.lvl,par=parOf(n),s=G.moves<=par?3:G.moves<=par*1.5?2:1,old=P.stars[n]||0;
 const coins=(old?0:10)+5*Math.max(0,s-old);
 P.coins+=coins;P.stars[n]=Math.max(old,s);P.unlocked=Math.max(P.unlocked,Math.min(50,n+1));saveP();
 if (window.PlayMiniProgress) PlayMiniProgress.reportLevel('2048', n); /* cross-device: level just cleared, 1-based; win() only runs in level mode, endless excluded */
 G.res={stars:s,coins:coins};
 const tg=tgtOf(n);let pos=merged&&merged[0];
 for(let r=0;r<4;r++)for(let c=0;c<4;c++)if(G.g[r][c]>=tg)pos=[r,c];
 if(pos)ring(pos[0],pos[1]);flash();confetti();sfx('combo');renderHud();
 setTimeout(()=>{if(G&&G.won)showRes('win');},850);
}

/* ---------- 道具 ---------- */
function undo(){
 if(!playing()||!G.hist.length||G.ud>=3||P.coins<10)return;
 const s=G.hist.pop();P.coins-=10;saveP();G.ud++;G.g=s.g;G.score=s.score;G.moves=s.moves;sfx('tap');render();
}
function shuffle(){
 if(!playing()||G.sh>=2||P.coins<15)return;
 const vals=[],g=G.g;g.forEach(r=>r.forEach(v=>{if(v)vals.push(v);}));
 if(vals.length<2)return;
 G.hist.push({g:copy(g),score:G.score,moves:G.moves});if(G.hist.length>5)G.hist.shift();
 P.coins-=15;saveP();G.sh++;
 const cells=[];for(let i=0;i<16;i++)cells.push(i);
 for(let i=15;i>0;i--){const j=Math.floor(Math.random()*(i+1));const x=cells[i];cells[i]=cells[j];cells[j]=x;}
 G.g=[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]];
 vals.forEach((v,i)=>{G.g[cells[i]>>2][cells[i]&3]=v;});
 sfx('shuffle');render({pop:vals.map((v,i)=>[cells[i]>>2,cells[i]&3])});
}

/* ---------- 暂停 / 结算 ---------- */
function guarded(fn){return e=>{if(Date.now()-openAt<250)return;fn(e);};}
function openPause(){if(!G||G.over||G.locked)return;G.paused=true;openAt=Date.now();sfx('tap');syncToggles();pauseOv.classList.add('show');}
function closePause(){if(!G)return;G.paused=false;pauseOv.classList.remove('show');sfx('tap');}
function togglePause(){if(!G)return;G.paused?closePause():openPause();}
function row(l,v,cls){const d=document.createElement('div');d.className='row';const a=document.createElement('span');a.textContent=l;const b=document.createElement('b');b.textContent=v;if(cls)b.className=cls;d.appendChild(a);d.appendChild(b);return d;}
function mkBtn(label,cls,fn){const b=document.createElement('button');b.type='button';b.className='btn '+cls;const s=document.createElement('span');s.textContent=label;b.appendChild(s);b.addEventListener('click',guarded(fn));return b;}
function showRes(kind){
 if(!G)return;curRes=kind;openAt=Date.now();
 const T=$('resT'),S=$('resS'),R=$('resR'),B=$('resB');S.innerHTML='';R.innerHTML='';B.innerHTML='';
 if(kind==='win'){
  T.textContent=t('cleared');sfx('settle');
  const stars=[];for(let i=0;i<3;i++){const s=ico('star','dim');S.appendChild(s);stars.push(s);}
  stars.forEach((s,i)=>{if(i<G.res.stars)setTimeout(()=>{s.classList.remove('dim');s.classList.add('lit');sfx('tap');},350+i*350);});
  R.appendChild(row(t('score'),G.score));R.appendChild(row(t('moves'),G.moves));
  const cr=row(t('coins'),'+'+G.res.coins);R.appendChild(cr);
  if(G.lvl<50)B.appendChild(mkBtn(t('next'),'pri',()=>{sfx('tap');newGame('level',G.lvl+1);}));
  B.appendChild(mkBtn(t('keep'),'sec',()=>{sfx('tap');resOv.classList.remove('show');curRes=null;G.locked=false;if(!canMove()){G.over=true;showRes('over');}}));
  B.appendChild(mkBtn(t('toLevels'),G.lvl<50?'sec':'pri',toLevels));
 }else{
  T.textContent=t('over');
  R.appendChild(row(t('score'),G.score));R.appendChild(row(t('best'),bestVal()));
  R.appendChild(row(t('maxTile'),maxOf(G.g)));
  if(G.score>0&&G.score>G.startBest){const d=document.createElement('div');d.className='nb';d.textContent=t('newBest');R.appendChild(d);}
  B.appendChild(mkBtn(t('retry'),'pri',()=>{sfx('tap');newGame(G.mode,G.lvl);}));
  B.appendChild(mkBtn(t('toLevels'),'sec',toLevels));
 }
 resOv.classList.add('show');
}

/* ---------- 音频开关 UI ---------- */
function syncToggles(){
 [['musicT','music'],['soundT','sound']].forEach(p=>{const b=$(p[0]);b.textContent=A[p[1]]?t('on'):t('off');b.classList.toggle('on',A[p[1]]);b.setAttribute('aria-checked',A[p[1]]?'true':'false');});
 const m=$('muteBtn');m.innerHTML='';m.appendChild(ico(A.music||A.sound?'sound-on':'sound-off'));
}
function setAudio(){saveA();syncToggles();syncMusic();}

/* ---------- 语言 ---------- */
function applyAuth(l){
 const root=document.querySelector('.auth-area');if(!root)return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null);let n;
 while((n=w.nextNode())){const tx=n.nodeValue.trim();if(!tx)continue;
  for(let j=0;j<AUTH.length;j++){const p=AUTH[j];if(tx===p[0]||tx===p[1]){const tg=l==='zh'?p[0]:p[1];if(tx!==tg)n.nodeValue=n.nodeValue.replace(tx,tg);break;}}}
}
function applyLang(){
 const l=lang(),d=D[l];
 document.documentElement.lang=l==='zh'?'zh-CN':'en';document.title=d.pageTitle;
 const m=document.querySelector('meta[name="description"]');if(m)m.setAttribute('content',d.metaDesc);
 qa('[data-i18n]').forEach(e=>{const v=d[e.getAttribute('data-i18n')];if(typeof v==='string')e.textContent=v;});
 qa('[data-i18n-aria]').forEach(e=>{const v=d[e.getAttribute('data-i18n-aria')];if(typeof v==='string')e.setAttribute('aria-label',v);});
 applyAuth(l);renderMap();syncToggles();if(G)renderHud();
 if(curRes&&resOv.classList.contains('show')){const o=openAt;showRes(curRes);openAt=o;}
}

/* ---------- 输入 ---------- */
document.addEventListener('click',e=>{if(Date.now()-lastSwipe<400){e.stopPropagation();e.preventDefault();}},true);
let sx=0,sy=0,sid=null,sdone=false;
pl.addEventListener('pointerdown',e=>{if(!playing()||(e.target.closest&&e.target.closest('button,a')))return;sid=e.pointerId;sx=e.clientX;sy=e.clientY;sdone=false;});
pl.addEventListener('pointermove',e=>{
 if(sid!==e.pointerId||sdone)return;
 const dx=e.clientX-sx,dy=e.clientY-sy;
 if(Math.max(Math.abs(dx),Math.abs(dy))>=24){sdone=true;lastSwipe=Date.now();move(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));}
});
const pend=e=>{if(sid===e.pointerId){if(sdone)lastSwipe=Date.now();sid=null;}};
pl.addEventListener('pointerup',pend);pl.addEventListener('pointercancel',pend);
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||!G||!pl.classList.contains('on')||resOv.classList.contains('show'))return;
 const tg=e.target,k=(e.key||'').toLowerCase();
 if(k==='escape'||((k===' '||k==='enter')&&!(tg&&(tg.tagName==='BUTTON'||tg.tagName==='A')))){e.preventDefault();togglePause();return;}
 const m={arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right'};
 if(m[k]){e.preventDefault();move(m[k]);}
});

/* ---------- 按钮 ---------- */
$('endlessBtn').addEventListener('click',()=>{sfx('tap');newGame('endless',0);});
$('pauseBtn').addEventListener('click',openPause);
$('muteBtn').addEventListener('click',()=>{const on=A.music||A.sound;A.music=A.sound=!on;setAudio();sfx('tap');});
$('undoBtn').addEventListener('click',undo);
$('shufBtn').addEventListener('click',shuffle);
$('resumeBtn').addEventListener('click',guarded(closePause));
$('restartBtn').addEventListener('click',guarded(()=>{sfx('tap');newGame(G.mode,G.lvl);}));
$('toLvBtn').addEventListener('click',guarded(toLevels));
$('musicT').addEventListener('click',guarded(()=>{A.music=!A.music;setAudio();sfx('tap');}));
$('soundT').addEventListener('click',guarded(()=>{A.sound=!A.sound;setAudio();sfx('tap');}));

/* ---------- 初始化 ---------- */
$('endlessBtn').insertBefore(ico('trophy'),$('endlessBtn').firstChild);
qa('.coin').forEach(c=>c.insertBefore(ico('coin'),c.firstChild));
$('pauseBtn').appendChild(ico('pause'));
$('resumeBtn').insertBefore(ico('play'),$('resumeBtn').firstChild);
qa('.tool .pr').forEach(p=>p.insertBefore(ico('coin'),p.firstChild));
/* cross-device progress: merge server max_level with local unlocks (async, never blocks startup).
   Server stores the highest CLEARED level; local P.unlocked is the next playable level,
   so server-unlocked = min(max_level + 1, 50). Not logged in / request fails -> local only. */
if (window.PlayMiniProgress) {
 PlayMiniProgress.getLevel('2048').then(function (r) {
  if (r && r.ok && typeof r.max_level === 'number' && r.max_level >= 1) {
   var want = Math.min(50, r.max_level + 1);
   if (want > P.unlocked) { P.unlocked = want; saveP(); renderMap(); }
  }
 }).catch(function () {});
}
applyLang();
lastLv=P.unlocked;
setTimeout(()=>{const c=document.querySelector('.lc[data-n="'+P.unlocked+'"]');if(c&&c.scrollIntoView)c.scrollIntoView({block:'center'});},0);
window.addEventListener('storage',e=>{if(e.key===LANG_KEY)applyLang();});
window.addEventListener('pageshow',e=>{if(e.persisted)applyLang();});
const ar=document.querySelector('.auth-area');
if(ar&&window.MutationObserver)new MutationObserver(()=>applyAuth(lang())).observe(ar,{childList:true,subtree:true,characterData:true});
})();
