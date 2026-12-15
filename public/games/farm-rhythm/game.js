/* Farm Rhythm 节奏农场 — game.js */
(function(){'use strict';
const WP=.08,WG=.16,LX=[.125,.375,.625,.875],HY=.82,COL=['#ffc933','#6fbf73','#4aa3e8','#f58ab4'],COST={slow:25,dbl:40,shield:30};
const NM=`Rooster's Wake-Up|公鸡起床号
Dewdrop Drums|露珠鼓点
Barn Door Boogie|谷仓门舞曲
Milk Pail Melody|牛奶桶旋律
Hay Bale Hum|干草堆哼唱
Sunrise Strum|日出扫弦
Meadow Whistle|草地口哨
Duckpond Doo-Wop|鸭塘和声
Fence Post Funk|篱笆放克
Breakfast Bell|早餐钟声
Clover Clap|三叶草拍手
Scarecrow Swing|稻草人摇摆
Butterfly Beat|蝴蝶节拍
Windmill Waltz|风车华尔兹
Sunflower Shuffle|向日葵舞步
Tractor Tempo|拖拉机节奏
Bumblebee Boogie|蜜蜂布吉
Pasture Polka|牧场波尔卡
Hilltop Hoedown|山头乡村舞
Golden Noon|金色正午
Pumpkin Parade|南瓜大游行
Apple Cart Rock|苹果车摇滚
Corn Maze Jam|玉米迷宫即兴
Pie Contest Pop|馅饼大赛流行
Market Day Mambo|赶集曼波
Cider Swirl|苹果酒旋律
Ribbon Rumble|彩带轰鸣
Haystack Hustle|草垛快舞
Lantern Lane|灯笼小巷
Fair Finale|集市压轴
Dusk Overture|黄昏序曲
Firefly Fugue|萤火虫赋格
Moonlit Meadow|月光草地
Starry Strings|星空琴弦
Owl's Midnight Mix|猫头鹰午夜混音
Comet Chorus|彗星合唱
Silver Barn Dance|银色谷仓舞会
Aurora Anthem|极光颂歌
Galaxy Gallop|银河飞奔
Starlight Encore|星光安可
Curtain Rise|大幕升起
Spotlight Sprint|聚光灯冲刺
Thunder Hooves|雷霆蹄声
Golden Gramophone|金色留声机
Stampede Solo|狂奔独奏
Rooster Rhapsody|公鸡狂想曲
Barnstorm Blitz|谷仓风暴
Hall of Legends|传奇殿堂
Final Fanfare|终极号角
The Farm's Grand Finale|农场大终章`.split('\n');
const WN=[['Morning Farm','晨光农场'],['Sunny Field','阳光田野'],['Harvest Fair','丰收集市'],['Starlight Concert','星光音乐会'],['Legend Stage','传奇舞台']];
const PARAMS=[],LEVELS=[];
for(let L=1;L<=50;L++){const P={bpm:90+2*(L-1),d:+(.5+.01*L).toFixed(2),n:30+L,T:+(2.4-.016*L).toFixed(3)};PARAMS.push(P);const nm=NM[L-1].split('|');LEVELS.push({id:L,en:nm[0],zh:nm[1],world:Math.ceil(L/10)-1,diff:L<=10?0:L<=30?1:2,bpm:P.bpm,d:P.d,n:P.n,T:P.T})}
/* ---------- chart + scoring (pure) ---------- */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function genNotes(P,r,count,i0,last){const B=60/P.bpm,sp=B/P.d,q=B/4,base=Math.ceil(1.5/B)*B,out=[];
 for(let k=0;k<count;k++){const i=i0+k;let t=base+i*sp+(i?(r()*2-1)*.25*sp:0);t=Math.round(t/q)*q;let lane=Math.floor(r()*4);
  for(let a=0;a<4&&t-last[lane]<.12;a++)lane=(lane+1)%4;last[lane]=t;out.push({t,lane,j:0})}
 return out.sort((a,b)=>a.t-b.t)}
function makeLevelChart(L,att){const P=PARAMS[L-1],r=mulberry32(L*1000+att*7919+12345);return{level:L,attempt:att,P,notes:genNotes(P,r,P.n,0,[-9,-9,-9,-9])}}
function pickNote(notes,lane,now){let b=null,bd=1e9;for(const n of notes)if(!n.j&&n.lane===lane){const d=Math.abs(now-n.t);if(d<bd){bd=d;b=n}}return b}
const kindOf=dt=>{const a=Math.abs(dt);return a<=WP+1e-9?'p':a<=WG+1e-9?'g':null};
const newStats=()=>({p:0,g:0,m:0,score:0,combo:0,maxC:0,coins:0});
function register(st,k,mult,shield){if(k==='m'){st.m++;if(!shield)st.combo=0;return 0}
 st[k]++;st.combo++;if(st.combo>st.maxC)st.maxC=st.combo;st.coins+=k==='p'?5:2;
 const pts=((k==='p'?300:100)+(st.combo>1?Math.min(100,10*(st.combo-1)):0))*mult;st.score+=pts;return pts}
const accOf=(st,N)=>N?(st.p+.6*st.g)/N:1,starsOf=a=>a>=.92?3:a>=.8?2:a>=.65?1:0;
function simulateLevel(L,att,jit){jit=jit||0;const c=makeLevelChart(L,att),st=newStats(),rr=mulberry32(att*31+L+99),N=c.notes.length;
 for(const n of c.notes){if(n.j)continue;const tap=n.t+(jit?(rr()*2-1)*jit:0),pk=pickNote(c.notes,n.lane,tap),k=pk?kindOf(tap-pk.t):null;
  if(pk&&k){pk.j=1;register(st,k,1,false)}else{n.j=1;register(st,'m',1,false)}}
 for(const n of c.notes)if(!n.j){n.j=1;register(st,'m',1,false)}
 const acc=accOf(st,N),stars=starsOf(acc);return{win:stars>0,acc,stars,p:st.p,g:st.g,m:st.m,n:N,score:st.score}}
function verifyLevels(){const res=[];let fails=0;
 for(let L=1;L<=50;L++){let ok=null;for(let a=0;a<5&&!ok;a++){const r=simulateLevel(L,a),j=simulateLevel(L,a,.05);if(r.win&&j.win)ok={a,r}}
  const line=ok?`SELFTEST L${L} PASS attempt=${ok.a} acc=${ok.r.acc.toFixed(3)} perfect=${ok.r.p}/${ok.r.n}`:`SELFTEST L${L} FAIL attempt=- acc=0 perfect=0/${PARAMS[L-1].n}`;
  if(!ok)fails++;res.push({L,pass:!!ok,attempt:ok&&ok.a,acc:ok&&ok.r.acc,p:ok&&ok.r.p,n:PARAMS[L-1].n});console.log(line)}
 console.log(`SELFTEST SUMMARY ${50-fails}/50 PASS, ${fails} FAIL`);return res}
/* ---------- live engine (no DOM) ---------- */
function newRun(mode,L,att,prog){const endless=mode==='endless',P=PARAMS[(endless?50:L)-1],B=60/P.bpm;
 const R={endless,L:endless?0:L,P,B,notes:[],g:-4*B-.02,st:newStats(),judged:0,total:0,pu:null,puLeft:0,done:false,win:false,hearts:3,streak:0,hits:0,nextH:-8,rate:1,prog,emit:null};
 if(endless){R.rng=mulberry32(777+att*13);R.last=[-9,-9,-9,-9];R.idx=0;genMore(R)}else{R.notes=makeLevelChart(L,att).notes;R.total=R.notes.length}
 return R}
function genMore(R){R.notes=R.notes.concat(genNotes(R.P,R.rng,40,R.idx,R.last));R.idx+=40}
const em=(R,o)=>{if(R.emit)R.emit(o)};
function finish(R){R.done=true;if(!R.endless){R.acc=accOf(R.st,R.total);R.stars=starsOf(R.acc);R.win=R.stars>0}em(R,{type:'end'})}
function onMiss(R,n){const sh=R.pu==='shield';register(R.st,'m',1,sh);R.judged++;em(R,{type:'miss',lane:n.lane});
 if(R.endless){R.streak++;if(R.streak>=3){R.streak=0;R.hearts--;em(R,{type:'heart'});if(R.hearts<=0)finish(R)}}}
function stepRun(R,dt){if(R.done)return;R.rate=R.pu==='slow'?.6:1;R.g+=dt*R.rate;
 if(R.pu){R.puLeft-=dt;if(R.puLeft<=0){R.pu=null;R.puLeft=0}}
 for(const n of R.notes)if(!n.j&&R.g-n.t>WG){n.j=2;onMiss(R,n);if(R.done)return}
 R.notes=R.notes.filter(n=>!(n.j&&R.g-n.t>.9));
 if(R.endless&&R.notes.filter(n=>n.t>R.g).length<25)genMore(R);
 if(!R.endless&&R.judged>=R.total)finish(R)}
function tapRun(R,lane){if(R.done)return null;const n=pickNote(R.notes,lane,R.g),k=n?kindOf(R.g-n.t):null;
 if(!k){em(R,{type:'tap',lane});return null}
 n.j=1;const pts=register(R.st,k,R.pu==='dbl'?2:1,false);R.judged++;R.hits++;R.streak=0;R.prog.coins+=k==='p'?5:2;
 em(R,{type:'hit',k,lane,pts,combo:R.st.combo});if(!R.endless&&R.judged>=R.total)finish(R);return k}
function buyPU(R,k){if(R.done||R.pu||R.prog.coins<COST[k])return false;R.prog.coins-=COST[k];R.pu=k;R.puLeft=10;return true}
function runBot(L,att,jit){const prog={coins:30},R=newRun('level',L,att||0,prog),rr=mulberry32(5+L);let q=R.notes.map(n=>({n,t:n.t+(jit?(rr()*2-1)*jit:0)})),g=0;
 while(!R.done&&g++<400000){stepRun(R,1/120);for(const o of q)if(!o.n.j&&R.g>=o.t)tapRun(R,o.n.lane);q=q.filter(o=>!o.n.j)}
 return{level:L,win:R.win,stars:R.stars,acc:+R.acc.toFixed(4),p:R.st.p,g:R.st.g,m:R.st.m,score:R.st.score,maxCombo:R.st.maxC,coins:R.st.coins+(R.win?10+L+10*R.stars:0)}}
function runEndlessBot(sec){const prog={coins:30},R=newRun('endless',0,0,prog);let g=0,err=null;
 try{while(!R.done&&R.g<sec&&g++<400000){stepRun(R,1/120);for(const n of R.notes.slice())if(!n.j&&R.g>=n.t)tapRun(R,n.lane)}}catch(e){err=String(e)}
 return{simSeconds:+R.g.toFixed(2),hits:R.hits,misses:R.st.m,hearts:R.hearts,score:R.st.score,error:err}}
const api={LEVELS,PARAMS,makeLevelChart,simulateLevel,verifyLevels,newRun,stepRun,tapRun,runBot,runEndlessBot};
if(typeof document==='undefined'){if(typeof module!=='undefined')module.exports=api;return}
window.__farmRhythm=api;
/* ---------- UI ---------- */
const $=id=>document.getElementById(id);
const LANG=((localStorage.getItem('playmini_lang')||'en')+'').toLowerCase().indexOf('zh')===0?'zh':'en';
const TT={en:{sub:'Tap the animal notes on the beat',gname:'Farm <span>Rhythm</span>',back:'‹ All games',endless:'Endless',diff:['Easy','Medium','Hard'],tLock:'Clear the previous level first',tEnd:'Clear level 50 to unlock Endless',cont:'Continue',restart:'Restart',toMap:'Back to levels',music:'Music',sound:'Sound',on:'On',off:'Off',next:'Next Level',replay:'Replay',retry:'Retry',acc:'Acc',accuracy:'Accuracy',score:'Score',combo:'Combo',coins:'Coins',perfect:'Perfect',good:'Good',miss:'Miss',maxc:'Max combo',coinsE:'Coins earned',ready:'Ready…',paused:'Paused',win:'Level Clear!',fail:'Try Again',failSub:'Reach 65% accuracy to pass.',over:'Run Over',hits:'Notes hit',best:'Best',buy:'Buy',keys:'D F J K · or 1 2 3 4 · Esc pause · M mute',endName:'Endless',
 pu:{slow:['Slow-Mo','Notes fall 40% slower for 10 s'],dbl:['Double Score','Points ×2 for 10 s'],shield:['Shield','Misses keep your combo for 10 s']}},
 zh:{sub:'跟着节拍点亮动物音符',gname:'节奏<span>农场</span>',back:'‹ 所有游戏',endless:'无尽模式',diff:['简单','中等','困难'],tLock:'请先通关上一关',tEnd:'通关第 50 关后解锁无尽模式',cont:'继续',restart:'重新开始',toMap:'返回关卡',music:'音乐',sound:'音效',on:'开',off:'关',next:'下一关',replay:'重玩',retry:'重试',acc:'准确率',accuracy:'准确率',score:'得分',combo:'连击',coins:'金币',perfect:'完美',good:'不错',miss:'失误',maxc:'最大连击',coinsE:'获得金币',ready:'准备…',paused:'已暂停',win:'过关！',fail:'再试一次',failSub:'准确率达到 65% 即可过关。',over:'挑战结束',hits:'命中音符',best:'最佳',buy:'购买',keys:'D F J K · 或 1 2 3 4 · Esc 暂停 · M 静音',endName:'无尽模式',
 pu:{slow:['慢动作','音符下落减速 40%，持续 10 秒'],dbl:['双倍分','10 秒内得分 ×2'],shield:['护盾','10 秒内失误不断连击']}}};
const T=TT[LANG],ICON={slow:'icon-clock.webp',dbl:'icon-x2.webp',shield:'icon-shield.webp'},KEY='farm-rhythm.progress.v1';
const lvName=L=>LEVELS[L-1][LANG];
let prog=(function(){let p=null;try{p=JSON.parse(localStorage.getItem(KEY))}catch(e){}
 p=Object.assign({unlocked:1,stars:[],best:0,endlessBest:0,endlessBestHits:0,coins:30,music:true,sfx:true,bests:[]},p||{});
 for(let i=0;i<50;i++){p.stars[i]=p.stars[i]|0;p.bests[i]=p.bests[i]|0}return p})();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(prog))}catch(e){}};
function recordWin(L,stars,score){prog.stars[L-1]=Math.max(prog.stars[L-1],stars);if(L===prog.unlocked)prog.unlocked++;prog.best=Math.max(prog.best,score);prog.bests[L-1]=Math.max(prog.bests[L-1],score);save()}
/* audio */
const sc={};function sfx(n){if(!prog.sfx)return;try{const a=sc[n]||(sc[n]=new Audio('/shared/audio/'+n+'.mp3')),c=a.cloneNode();c.volume=.7;c.play().catch(()=>{})}catch(e){}}
let ac=null,mg=null,nb=null;
function initAudio(){if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();mg=ac.createGain();mg.gain.value=.55;mg.connect(ac.destination);
 nb=ac.createBuffer(1,ac.sampleRate*.3,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 if(ac.state==='suspended')ac.resume()}
function osc(t,type,f0,f1,dur,v){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur*.6);
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(mg);o.start(t);o.stop(t+dur+.02)}
function nz(t,dur,hp,v){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;f.type='highpass';f.frequency.value=hp;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(mg);s.start(t);s.stop(t+dur)}
const ROOT=[130.8,98,110,87.3];
function sched(R){if(!ac||ac.state!=='running')return;const hb=R.B/2;
 while(R.nextH*hb<R.g+.12*R.rate){const h=R.nextH++,when=ac.currentTime+Math.max(0,(h*hb-R.g)/R.rate);if(!prog.music)continue;
  if(h<0){if(h%2===0)osc(when,'sine',1100,0,.06,.5);continue}
  if(h%2){nz(when,.03,7000,.22);continue}
  const k=h/2;osc(when,'sine',150,50,.22,.9);if(k%4===1||k%4===3){nz(when,.12,1500,.45);osc(when,'triangle',180,120,.1,.3)}
  osc(when,'triangle',ROOT[(k>>2)%4],0,R.B*.9/R.rate,.4)}}
/* state */
const gameEl=$('frGame'),cv=$('frCv'),x=cv.getContext('2d'),pn=$('frPanel'),RT={};
const IM={};['bg-stage.webp','note-chicken.webp','note-cow.webp','note-sheep.webp','note-pig.webp'].forEach((f,i)=>{const im=new Image();im.src='images/'+f;IM[i?i-1:'bg']=im});
const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
let G={R:null,parts:[],pops:[],rip:[0,0,0,0],badge:{n:0,t:0,big:0},paused:false,openT:0,ended:false,mode:'level',L:1},W=390,H=844,dpr=1,last=0,ckey='';
const LOCK='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
function toast(m){const d=document.createElement('div');d.className='fr-toast';d.textContent=m;document.body.appendChild(d);setTimeout(()=>d.remove(),1800)}
function renderMap(){$('frName').innerHTML=T.gname;$('frBack').textContent=T.back;$('frSub').textContent=T.sub;$('frEnd').textContent='♪ '+T.endless;$('frEnd').classList.toggle('lock',prog.unlocked<=50);$('frCoinM').textContent=prog.coins;
 let h='';for(let w=0;w<5;w++){h+=`<h2 class="fr-sec">${WN[w][LANG==='zh'?1:0]}</h2><div class="fr-grid">`;
  for(let i=1;i<=10;i++){const L=w*10+i,lv=LEVELS[L-1],lk=L>prog.unlocked,s=prog.stars[L-1];
   h+=`<button type="button" class="fr-lv ${['easy','mid','hard'][lv.diff]}${lk?' lock':''}" data-l="${L}"><b>${lk?LOCK:L}</b><em>${lv[LANG]}</em><span>${[0,1,2].map(k=>`<img src="images/icon-star.webp" alt="" class="${k<s?'':'dim'}">`).join('')}</span><small>${T.diff[lv.diff]}</small></button>`}
  h+='</div>'}$('frMap').innerHTML=h}
$('frMap').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;const L=+b.dataset.l;sfx('ui_tap');if(L>prog.unlocked)return toast(T.tLock);begin('level',L)});
$('frEnd').addEventListener('click',()=>{sfx('ui_tap');if(prog.unlocked<=50)return toast(T.tEnd);begin('endless',0)});
function resize(){const r=gameEl.getBoundingClientRect();if(!r.width)return;W=r.width;H=r.height;dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
window.addEventListener('resize',resize);
function buildCards(){$('frCards').innerHTML=['slow','dbl','shield'].map(k=>`<div class="fr-card" role="button" data-p="${k}" title="${T.pu[k][1]}"><img src="images/${ICON[k]}" alt=""><div><span>${T.pu[k][0]}</span><span class="pr"><img src="images/icon-coin.webp" alt=""><i>${COST[k]}</i></span></div></div>`).join('')}
function begin(mode,L){initAudio();const att=RT[mode+L]||0,R=newRun(mode,L,att,prog);G={R,parts:[],pops:[],rip:[0,0,0,0],badge:{n:0,t:0,big:0},paused:false,openT:0,ended:false,mode,L};R.emit=onEv;
 $('frLevels').hidden=true;gameEl.hidden=false;document.body.classList.add('fr-in');pn.hidden=true;resize();buildCards();ckey='';
 $('frKeys').textContent=T.keys;$('frLv').textContent=mode==='endless'?T.endName:`${L}. ${lvName(L)}`;window.scrollTo(0,0)}
function toMap(){G.R=null;gameEl.hidden=true;pn.hidden=true;$('frLevels').hidden=false;document.body.classList.remove('fr-in');$('status').textContent='';renderMap()}
function panel(h){pn.innerHTML=h;pn.hidden=false;G.openT=performance.now()}
const btn=(a,t,c)=>`<button type="button" class="fr-b ${c}" data-a="${a}">${t}</button>`;
function pauseP(){const o=v=>v?T.on:T.off;panel(`<div class="fr-pc"><h2>${T.paused}</h2>${btn('cont',T.cont,'p')}${btn('restart',T.restart,'s')}${btn('map',T.toMap,'s')}
 <div style="display:flex;gap:8px">${btn('music',T.music+': '+o(prog.music),'g')}${btn('sfx',T.sound+': '+o(prog.sfx),'g')}</div>${['slow','dbl','shield'].map(k=>`<p><b>${T.pu[k][0]}</b> · ${T.pu[k][1]}</p>`).join('')}</div>`)}
function pause(){if(!G.R||G.R.done||G.paused)return;G.paused=true;pauseP()}
function resume(){G.paused=false;pn.hidden=true}
function again(){const k=G.mode+G.L;RT[k]=(RT[k]||0)+1;begin(G.mode,G.L)}
const ACT={cont:()=>{sfx('ui_tap');resume()},restart:()=>{sfx('ui_tap');again()},map:()=>{sfx('ui_back');toMap()},replay:()=>{sfx('ui_tap');again()},retry:()=>{sfx('ui_tap');again()},
 next:()=>{sfx('ui_tap');begin('level',G.L+1)},music:()=>{prog.music=!prog.music;save();sfx('ui_tap');pauseP()},sfx:()=>{prog.sfx=!prog.sfx;save();sfx('ui_tap');pauseP()}};
pn.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||performance.now()-G.openT<250)return;ACT[b.dataset.a]()});
$('frPause').addEventListener('click',()=>{sfx('ui_tap');pause()});
function result(R){const st=R.st,row=(a,b)=>`<span>${a}<b>${b}</b></span>`;
 if(R.endless){const nb1=st.score>prog.endlessBest;prog.endlessBest=Math.max(prog.endlessBest,st.score);prog.endlessBestHits=Math.max(prog.endlessBestHits,R.hits);save();sfx('match_fail');
  panel(`<div class="fr-pc"><h2>${T.over}</h2><div class="fr-st">${row(T.score,st.score)}${row(T.hits,R.hits)}${row(T.maxc,st.maxC)}${row(T.best,prog.endlessBest)}</div>${btn('retry',T.retry,'p')}${btn('map',T.toMap,'g')}</div>`);return}
 const pct=Math.round(R.acc*100),stats=`<p>${T.accuracy} ${pct}%</p><div class="fr-st">${row(T.perfect,st.p)}${row(T.good,st.g)}${row(T.miss,st.m)}${row(T.maxc,st.maxC)}${row(T.score,st.score)}`;
 if(!R.win){sfx('match_fail');panel(`<div class="fr-pc"><h2>${T.fail}</h2>${stats}</div><p>${T.failSub}</p>${btn('retry',T.retry,'p')}${btn('map',T.toMap,'g')}</div>`.replace('</div><p>','</div><p>'));return}
 const bonus=10+R.L+10*R.stars;prog.coins+=bonus;recordWin(R.L,R.stars,st.score);
 if (window.PlayMiniProgress) PlayMiniProgress.reportLevel('farm-rhythm', R.L);
 const sl=[0,1,2].map(i=>`<img src="images/icon-star.webp" alt="" class="${i<R.stars?'pre':'dim'}">`).join('');
 panel(`<div class="fr-pc"><h2>${T.win}</h2><div class="fr-stars">${sl}</div>${stats}${row(T.coinsE,'+'+(st.coins+bonus))}</div>${R.L<50?btn('next',T.next,'p'):''}${btn('replay',T.replay,'s')}${btn('map',T.toMap,'g')}</div>`);
 pn.querySelectorAll('.pre').forEach((im,i)=>setTimeout(()=>{im.classList.remove('pre');sfx('settle')},200+i*300));if(RM||!R.stars)pn.querySelectorAll('.pre').forEach(i=>i.classList.remove('pre'))}
/* events */
function onEv(e){const hy=H*HY,px=LX[e.lane]*W,s=W/390;
 if(e.type==='tap'){G.rip[e.lane]=.25;sfx('ui_tap');return}
 if(e.type==='hit'){G.rip[e.lane]=.25;const p=e.k==='p';
  if(!RM)for(let i=0;i<(p?14:7);i++){const a=Math.random()*6.283,v=(60+Math.random()*130)*s;G.parts.push({x:px,y:hy,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40*s,l:.4,m:.4,c:p?'#ffc933':'#fff3c4',r:(p?6:4)*s})}
  G.pops.push({x:px,y:hy-46*s,t:p?T.perfect:T.good,c:p?'#ffb300':'#ffffff',l:.6});sfx(p?'match_success':'tile_select');
  const c=e.combo;if(c>=5){G.badge={n:c,t:.8,big:c%10===0}}if(c%10===0)sfx('combo');return}
 if(e.type==='miss'){G.pops.push({x:px,y:hy-46*s,t:T.miss,c:'#b8635c',l:.6});sfx('match_fail')}}
function tap(l){if(!G.R||G.paused||G.R.done||gameEl.hidden)return;tapRun(G.R,l)}
gameEl.addEventListener('pointerdown',e=>{if(e.target.closest('button,.fr-card,.fr-panel'))return;if(!G.R||G.paused||G.R.done)return;e.preventDefault();
 const r=gameEl.getBoundingClientRect();tap(Math.max(0,Math.min(3,Math.floor((e.clientX-r.left)/r.width*4))))});
$('frCards').addEventListener('pointerdown',e=>{const c=e.target.closest('[data-p]');if(!c)return;e.preventDefault();e.stopPropagation();
 if(!G.R||G.paused||G.R.done)return;if(buyPU(G.R,c.dataset.p)){sfx('combo');save()}});
document.addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
 if(gameEl.hidden||!G.R)return;
 if(k==='m'){prog.music=prog.sfx=!(prog.music||prog.sfx);save();return}
 if(k==='escape'){if(G.R.done)return;if(G.paused){if(performance.now()-G.openT>250)resume()}else pause();return}
 if(G.paused||G.R.done||!pn.hidden)return;const l='dfj k'.indexOf(k);const m={d:0,f:1,j:2,k:3,'1':0,'2':1,'3':2,'4':3}[k];if(m!==undefined){e.preventDefault();tap(m)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
/* loop */
function star(cx,cy,r){x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}x.closePath();x.fill()}
function frame(ts){requestAnimationFrame(frame);const dt=Math.min(.05,(ts-last)/1000||0);last=ts;if(gameEl.hidden||!G.R)return;
 const R=G.R;if(!G.paused&&!R.done){stepRun(R,dt);sched(R)}
 if(!G.paused){for(const p of G.parts){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=300*dt}G.parts=G.parts.filter(p=>p.l>0);for(const p of G.pops){p.l-=dt;p.y-=40*dt}G.pops=G.pops.filter(p=>p.l>0);G.badge.t-=dt;for(let i=0;i<4;i++)G.rip[i]=Math.max(0,G.rip[i]-dt)}
 if(R.done&&!G.ended){G.ended=true;setTimeout(()=>{if(G.R===R)result(R)},650)}
 hud(R);draw(R)}
function hud(R){const st=R.st,j=R.endless?R.judged:R.judged;$('score').textContent=st.score;$('frCoin').textContent=prog.coins;
 $('frAcc').textContent=`${T.acc} ${Math.round((j?(st.p+.6*st.g)/j:1)*100)}%`;$('frCombo').textContent=st.combo>1?`${T.combo} ×${st.combo}`:'';
 $('frPU').textContent=R.endless?'♥'.repeat(R.hearts)+'♡'.repeat(3-R.hearts):R.pu?`${T.pu[R.pu][0]} ${Math.ceil(R.puLeft)}s`:'';
 $('status').textContent=R.g<0&&!R.done?T.ready:'';
 const key=[R.pu,prog.coins,Math.ceil(R.puLeft)].join();if(key===ckey)return;ckey=key;
 $('frCards').querySelectorAll('.fr-card').forEach(c=>{const k=c.dataset.p,on=R.pu===k,poor=prog.coins<COST[k];c.classList.toggle('on',on);c.classList.toggle('off',!on&&(!!R.pu||poor));c.classList.toggle('poor',!on&&poor&&!R.pu);c.querySelector('.pr i').textContent=on?Math.ceil(R.puLeft)+'s':COST[k]})}
function draw(R){x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);const s=W/390,hy=H*HY,bg=IM.bg;
 if(bg.complete&&bg.naturalWidth){const k=Math.max(W/bg.naturalWidth,H/bg.naturalHeight),w=bg.naturalWidth*k,h=bg.naturalHeight*k;x.drawImage(bg,(W-w)/2,H-h,w,h)}else{x.fillStyle='#e9b86a';x.fillRect(0,0,W,H)}
 let g=x.createLinearGradient(0,0,0,130);g.addColorStop(0,'rgba(255,248,225,.72)');g.addColorStop(1,'rgba(255,248,225,0)');x.fillStyle=g;x.fillRect(0,0,W,130);
 for(let i=0;i<4;i++){x.globalAlpha=.12;x.fillStyle=COL[i];x.fillRect(i*W/4,hy-90*s,W/4,H);x.globalAlpha=1}
 x.fillStyle='rgba(255,255,255,.1)';for(let i=1;i<4;i++)x.fillRect(W*i/4-1,0,2,H);
 x.save();x.shadowColor='#ffd24a';x.shadowBlur=20*s;x.fillStyle='#ffc933';x.fillRect(0,hy-3*s,W,6*s);x.restore();x.fillStyle='#fff2a8';x.fillRect(0,hy-1*s,W,2*s);
 for(let i=0;i<4;i++){const r=32*s*(1+G.rip[i]*1.2),px=LX[i]*W;x.beginPath();x.arc(px,hy,r,0,6.283);x.fillStyle='rgba(255,255,255,.85)';x.fill();x.lineWidth=4*s;x.strokeStyle='#e0a400';x.stroke();
  x.beginPath();x.arc(px,hy,r-7*s,0,6.283);x.lineWidth=2.5*s;x.strokeStyle=COL[i];x.stroke()}
 const d=56*s,D=hy+d/2;
 for(const n of R.notes){if(n.j===1)continue;const y=hy-(n.t-R.g)/R.P.T*D;if(y<-d||y>H+d)continue;const px=LX[n.lane]*W,im=IM[n.lane];
  if(n.j===2){x.globalAlpha=Math.max(0,1-(R.g-n.t-WG)/.5)*.55;x.beginPath();x.arc(px,y,d/2,0,6.283);x.fillStyle='#888';x.fill()}
  if(im&&im.complete)x.drawImage(im,px-d/2,y-d/2,d,d);x.globalAlpha=1}
 for(const p of G.parts){x.globalAlpha=Math.max(0,p.l/p.m);x.fillStyle=p.c;star(p.x,p.y,p.r);x.globalAlpha=1}
 x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
 for(const p of G.pops){x.globalAlpha=Math.min(1,p.l/.3);x.font=`900 ${20*s}px sans-serif`;x.lineWidth=4*s;x.strokeStyle='rgba(90,61,10,.75)';x.strokeText(p.t,p.x,p.y);x.fillStyle=p.c;x.fillText(p.t,p.x,p.y);x.globalAlpha=1}
 if(G.badge.t>0&&G.badge.n>=5){const sc2=RM?1:G.badge.big?1+Math.min(.5,G.badge.t*.6):1+G.badge.t*.1;x.font=`900 ${(G.badge.big?30:22)*s*sc2}px sans-serif`;const t=`${T.combo} ×${G.badge.n}`,y=hy+62*s;
  x.lineWidth=5*s;x.strokeStyle='rgba(90,61,10,.8)';x.strokeText(t,W/2,y);x.fillStyle=G.badge.big?'#ffd24a':'#fff8e0';x.fillText(t,W/2,y)}}
/* 跨设备同步：启动时读服务端最高关，与本地 unlocked 取大值（异步、不阻塞启动） */
if (window.PlayMiniProgress) PlayMiniProgress.getLevel('farm-rhythm').then(function (r) {
 if (r && r.ok && r.max_level > 0) {
  const remoteUnlocked = Math.min(51, r.max_level + 1);
  if (remoteUnlocked > prog.unlocked) { prog.unlocked = remoteUnlocked; save(); renderMap(); }
 }
}).catch(function () {});
renderMap();requestAnimationFrame(frame);
if(/[?&]selftest=1/.test(location.search))verifyLevels();
})();
