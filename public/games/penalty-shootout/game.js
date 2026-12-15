(function(){
'use strict';
/* ================= CORE (pure logic, no DOM) ================= */
const ZONES=[];for(let i=0;i<9;i++){const r=i/3|0,c=i%3;ZONES.push({i,r,c,cls:i===4?'centre':(r%2===0&&c%2===0)?'corner':'edge',x:(c+.5)/3,y:(r+.5)/3});}
const KEEPER={read:L=>+(0.2+0.01*L).toFixed(2),save:{corner:.35,edge:.55,centre:.8},goodBonus:.15,weak:.95,weakWrong:.5,cap:.95};
const WIND={mag:L=>L<21?0:+Math.min(0.02*(L-20),0.06).toFixed(2)};
const POWER={sweep:L=>+(1.1-0.006*L).toFixed(3),perfect:[65,90],boost:[55,95],weak:45,over:97};
const GOLDS=[0,2,6,8];
const ZN={0:'top-left',2:'top-right',6:'bottom-left',8:'bottom-right'};
const W_EN=['Community Ground','City Stadium','Continental Cup','Champions League','World Cup Final'];
const W_ZH=['社区球场','城市体育场','洲际杯','冠军联赛','世界杯决赛'];
const N_EN=['First Kick','Corner Lot','Jumper Goalposts','After School','Neighbourhood Derby','Puddle Pitch','Dusk Kickabout','Fence Shot','Last Light','Block Champion',
'Turnstiles','Home Crowd','Matchday Chants','Floodlights On','Derby Night','Season Opener','Cup Quarter','Tunnel Walk','Roaring Terrace','City Hero',
'Passport Stamp','Away Day','Crosswind Arena','Sea Breeze','Group Decider','Desert Gusts','Knockout Draw','Mountain Stadium','Semi-Final Storm','Continental Crown',
'Anthem Night','Starball Glow','Group of Giants','Last Sixteen','Midnight Fixture','Quarter-Final Nerves','Two-Leg Tension','Semi-Final Silence','Eve of the Final','Big Ears Dream',
'Opening Whistle','Billion Eyes','Golden Boot Race','Extra Time','Sudden Death','Final Walk','Stadium Hush','Fifth Kick','One to Glory','The Final Kick'];
const N_ZH=['第一脚','街角空地','书包门柱','放学之后','街坊德比','水洼球场','黄昏对踢','栅栏边射门','最后的天光','街区冠军',
'旋转闸门','主场球迷','比赛日的歌声','灯光亮起','德比之夜','赛季揭幕','杯赛八强','球员通道','沸腾看台','城市英雄',
'护照盖章','客场之旅','侧风球场','海风徐来','小组出线战','沙漠阵风','淘汰赛抽签','高原球场','半决赛风暴','洲际王冠',
'凯歌之夜','星球之光','巨星小组','十六强','午夜对决','八强紧张','双回合煎熬','半决赛的寂静','决赛前夜','大耳朵杯之梦',
'开场哨响','十亿目光','金靴之争','加时赛','突然死亡','决赛之路','全场屏息','第五脚','荣耀一步之遥','最后一脚'];
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function makeKickPlan(L,att,n){n=n||5;const r=mulberry32((L*7919+att*104729+12345)>>>0);const golden=GOLDS[r()*4|0];const a=KEEPER.read(L);const kicks=[];
 for(let i=0;i<n;i++)kicks.push({read:r()<a,rand:r()*9|0,windDir:r()<.5?-1:1,roll:r()});return{golden,kicks};}
const LEVELS=[];for(let n=1;n<=50;n++)LEVELS.push({n,world:(n-1)/10|0,diff:n<=10?'easy':n<=30?'medium':'hard',read:KEEPER.read(n),wind:WIND.mag(n),sweep:POWER.sweep(n),golden:ZN[makeKickPlan(n,0).golden],winBonus:10+n,en:N_EN[n-1],zh:N_ZH[n-1]});
function powerClass(p,boot){if(p>97)return'over';if(p<45)return'weak';const pr=boot?POWER.boost:POWER.perfect;return(p>=pr[0]&&p<=pr[1])?'perfect':'good';}
function saveRate(zc,pc,top){if(pc==='weak')return KEEPER.weak;let r=KEEPER.save[zc]+(pc==='good'?KEEPER.goodBonus:0);if(top&&zc==='corner')r/=2;return Math.min(r,KEEPER.cap);}
function resolveKick(L,k,golden,aim,power,o){o=o||{};const pc=powerClass(power,o.boost),z=ZONES[aim],w=WIND.mag(L)*k.windDir;
 const out={pc,lx:z.x+w,ly:z.y,land:-1,dive:k.read?aim:k.rand,res:'',pts:0};
 if(pc==='over'){out.res='miss';out.ly=-.35;return out;}
 if(out.lx<0||out.lx>1){out.res='miss';return out;}
 const land=z.r*3+Math.min(2,out.lx*3|0);out.land=land;let saved=false;
 if(out.dive===land)saved=k.roll<saveRate(ZONES[land].cls,pc,o.top);else if(pc==='weak')saved=k.roll<KEEPER.weakWrong;
 out.res=saved?'saved':'goal';
 if(!saved)out.pts=100+{corner:50,edge:25,centre:0}[ZONES[land].cls]+(land===golden?150:0);return out;}
const starsFor=g=>g>=5?3:g===4?2:g===3?1:0;
function simulateLevel(L,att){att=att||0;const p=makeKickPlan(L,att),aim=p.golden<3?p.golden:0;let goals=0,score=0;const log=[];
 for(const k of p.kicks){const o=resolveKick(L,k,p.golden,aim,75,{});if(o.res==='goal'){goals++;score+=o.pts;}log.push(o.res);}
 return{level:L,attempt:att,win:goals>=3,goals,score,stars:starsFor(goals),log};}
function simulateEndless(n,att){att=att||0;let goals=0,score=0,misses=0,i=0,plan;for(;i<n&&misses<3;i++){if(i%5===0)plan=makeKickPlan(50,att*1000+(i/5|0));
 const aim=plan.golden<3?plan.golden:0,o=resolveKick(50,plan.kicks[i%5],plan.golden,aim,75,{});if(o.res==='goal'){goals++;score+=o.pts;}else misses++;}
 return{kicks:i,goals,score,misses};}
function verifyLevels(){let pass=0;const out=[];for(let L=1;L<=50;L++){let r=null;for(let a=0;a<5;a++){const s=simulateLevel(L,a);if(s.win){r=s;break;}}
 const line='SELFTEST L'+L+' '+(r?'PASS attempt='+r.attempt+' goals='+r.goals:'FAIL attempt=- goals=-');if(r)pass++;out.push({L,pass:!!r,attempt:r&&r.attempt,goals:r&&r.goals});console.log(line);}
 console.log('SELFTEST SUMMARY '+pass+'/50 PASS');return out;}
const API={LEVELS,ZONES,KEEPER,WIND,POWER,makeKickPlan,simulateLevel,simulateEndless,verifyLevels,resolveKick};
if(typeof module!=='undefined')module.exports=API;
if(typeof document==='undefined')return;
window.__penaltyShootout=API;

/* ================= i18n ================= */
const lang=localStorage.getItem('playmini_lang')==='zh'?'zh':'en';
const I={en:{allgames:'‹ All games',title:'Penalty Shootout',sub:'Pick a corner, time the power, beat the keeper.',endless:'Endless',endlessSub:'Runs until 3 misses',shoot:'Shoot',lock:'Lock power!',cont:'Continue',restart:'Restart',back:'Back to levels',next:'Next Level',replay:'Replay',retry:'Retry',music:'Music',sound:'Sound',on:'On',off:'Off',score:'Score',goals:'Goals',paused:'Paused',goal:'GOAL!',saved:'SAVED',miss:'MISS',gold:'Golden zone +150!',win:'Level Clear!',fail:'Level Failed',over:'Run Over',earned:'Coins earned',best:'Best score',bestG:'Most goals',locked:'Clear the previous level first',elocked:'Clear level 50 to unlock Endless',keys:'Arrows aim · Space shoot · Esc pause · M mute',tip:'Corners are hardest to save, the middle is easiest.',wind:'Wind',easy:'Easy',medium:'Medium',hard:'Hard',next_:'Next kick:',
 slow:'Slow-Mo',slow_d:'Power bar twice as slow',top:'Top Corner',top_d:'Corner saves halved',boot:'Power Boot',boot_d:'Wider PERFECT zone',w:W_EN,n:N_EN},
 zh:{allgames:'‹ 全部游戏',title:'点球大战',sub:'选好角度,看准力量,击败门将。',endless:'无尽模式',endlessSub:'失误 3 次结束',shoot:'射门',lock:'锁定力量!',cont:'继续',restart:'重新开始',back:'返回关卡',next:'下一关',replay:'重玩',retry:'重试',music:'音乐',sound:'音效',on:'开',off:'关',score:'得分',goals:'进球',paused:'已暂停',goal:'进球!',saved:'被扑出',miss:'射偏',gold:'金色区域 +150!',win:'过关!',fail:'挑战失败',over:'本轮结束',earned:'获得金币',best:'最高分',bestG:'最多进球',locked:'请先通关上一关',elocked:'通关第 50 关后解锁无尽模式',keys:'方向键瞄准 · 空格射门 · Esc 暂停 · M 静音',tip:'角落最难扑,正中最容易。',wind:'风',easy:'简单',medium:'中等',hard:'困难',next_:'下一脚:',
 slow:'慢动作',slow_d:'力量条速度减半',top:'死角瞄准',top_d:'角落扑救率减半',boot:'大力金靴',boot_d:'完美力量区变宽',w:W_ZH,n:N_ZH}};
const t=k=>I[lang][k]!==undefined?I[lang][k]:k;

/* ================= progress ================= */
const KEY='penalty-shootout.progress.v1';
function load(){let p={};try{p=JSON.parse(localStorage.getItem(KEY))||{};}catch(e){}
 const d={unlocked:1,stars:Array(50).fill(0),best:0,endlessBest:0,endlessBestGoals:0,coins:30,music:true,sfx:true};
 for(const k in d)if(typeof p[k]!==typeof d[k])p[k]=d[k];if(!Array.isArray(p.stars)||p.stars.length!==50)p.stars=d.stars;return p;}
const P=load();const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P));}catch(e){}};
function recordWin(L,stars,score){P.stars[L-1]=Math.max(P.stars[L-1]||0,stars);if(P.unlocked===L)P.unlocked=L+1;P.best=Math.max(P.best,score);save();}

/* ================= audio ================= */
const SND={tap:'ui_tap.mp3',back:'ui_back.mp3',sel:'tile_select.mp3',kick:'collision.mp3',goal:'match_success.mp3',fail:'match_fail.mp3',buy:'combo.mp3',settle:'settle.mp3'};
const aud={};function sfx(k){if(!P.sfx)return;try{const a=(aud[k]||(aud[k]=new Audio('/shared/audio/'+SND[k]))).cloneNode();a.volume=.7;const pr=a.play();if(pr)pr.catch(()=>{});}catch(e){}}
const bgm=new Audio('/shared/audio/bgm.mp3');bgm.loop=true;bgm.volume=.35;let gest=false;
function syncBgm(){try{if(P.music&&gest){const pr=bgm.play();if(pr)pr.catch(()=>{});}else bgm.pause();}catch(e){}}
document.addEventListener('pointerdown',()=>{gest=true;syncBgm();},{once:true});
document.addEventListener('keydown',()=>{if(!gest){gest=true;syncBgm();}});

/* ================= UI ================= */
const $=id=>document.getElementById(id),IMG='images/',rm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const IM={};['bg-stadium.webp','ball.webp','keeper.webp','icon-star.webp'].forEach(n=>{const i=new Image();i.src=IMG+n;IM[n]=i;});
const ok=i=>i&&i.complete&&i.naturalWidth;
const PUS=[{id:'slow',price:30,icon:'icon-clock.webp'},{id:'top',price:40,icon:'icon-target.webp'},{id:'boot',price:25,icon:'icon-boot.webp'}];
const cv=$('ps-cv'),ctx=cv.getContext('2d');let cw=0,ch=0,dpr=1,G=null,ovT=0;const RT={};
const lvName=n=>t('n')[n-1],diffName=n=>t(LEVELS[n-1].diff);
function toast(m){const e=$('ps-toast');e.textContent=m;e.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(()=>e.hidden=true,1800);}
function resize(){const r=$('ps-stage').getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);cw=r.width;ch=r.height;cv.width=cw*dpr;cv.height=ch*dpr;cv.style.width=cw+'px';cv.style.height=ch+'px';}
window.addEventListener('resize',()=>{if(!$('ps-game').hidden)resize();});

/* static texts */
$('ps-home').textContent=t('allgames');$('ps-t').textContent=t('title');$('ps-s').textContent=t('sub');$('ps-keys').textContent=t('keys');
document.documentElement.lang=lang==='zh'?'zh-CN':'en';

/* ---- map ---- */
function stars(n,cls){let h='';for(let i=0;i<3;i++)h+='<img class="'+(i<n?'on':'')+'" src="'+IMG+'icon-star.webp" alt="">';return'<span class="'+cls+'">'+h+'</span>';}
function renderMap(){
 $('ps-mc').innerHTML='<img src="'+IMG+'icon-coin.webp" alt=""><b>'+P.coins+'</b>';
 const eu=P.unlocked>50;$('ps-endless').className='ps-btn ps-primary'+(eu?'':' ps-dim');
 $('ps-endless').innerHTML='<img src="'+IMG+'trophy.webp" alt=""><span>'+t('endless')+'<small>'+(eu?t('best')+' '+P.endlessBest+' · '+t('bestG')+' '+P.endlessBestGoals:t('endlessSub'))+'</small></span>';
 let h='';for(let w=0;w<5;w++){h+='<h2 class="ps-h">'+(w+1)+'. '+t('w')[w]+'</h2><div class="ps-grid">';
  for(let j=1;j<=10;j++){const n=w*10+j,lk=n>P.unlocked,L=LEVELS[n-1];
   h+='<button class="ps-lv ps-'+L.diff+(lk?' ps-lock':'')+'" data-l="'+n+'"><b>'+n+'</b><em>'+lvName(n)+'</em><small>'+diffName(n)+'</small>'+(lk?'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>':stars(P.stars[n-1],'ps-st'))+'</button>';}
  h+='</div>';}
 $('ps-worlds').innerHTML=h;}
$('ps-worlds').addEventListener('click',e=>{const b=e.target.closest('.ps-lv');if(!b)return;const n=+b.dataset.l;if(n>P.unlocked){toast(t('locked'));return;}sfx('tap');start('level',n,false);});
$('ps-endless').addEventListener('click',()=>{if(P.unlocked<=50){toast(t('elocked'));return;}sfx('tap');start('endless',50,false);});
function toMap(){G=null;$('ps-game').hidden=true;$('ps-map').hidden=false;$('ps-pause').hidden=true;$('ps-res').hidden=true;renderMap();}

/* ---- game flow ---- */
function start(mode,L,bump){const key=mode==='endless'?'E':L;if(bump)RT[key]=(RT[key]||0)+1;const att=RT[key]||0;
 G={mode,L,att,plans:{},kick:0,goals:0,score:0,res:[],aim:-1,phase:'aim',pending:null,shot:null,paused:false,over:false,misses:0,earned:0,trail:[],parts:[],flashT:0,lastAct:0,cfg:{}};
 $('ps-pause').hidden=true;$('ps-res').hidden=true;$('ps-map').hidden=true;$('ps-game').hidden=false;resize();newKick();}
function getKick(){const i=G.kick,ch_=i/5|0;if(!G.plans[ch_])G.plans[ch_]=makeKickPlan(G.L,G.mode==='level'?G.att:G.att*1000+ch_);return{k:G.plans[ch_].kicks[i%5],golden:G.plans[ch_].golden};}
function newKick(){G.aim=-1;G.phase='aim';G.shot=null;G.trail=[];G.cur=getKick();ui();}
function ui(){
 $('ps-lvn').textContent=G.mode==='endless'?t('endless'):G.L+' · '+lvName(G.L);
 const nd=G.mode==='endless'?3:5;let d='';for(let i=0;i<nd;i++){let c='';if(G.mode==='endless'){if(i<G.misses)c='miss';}else if(G.res[i])c=G.res[i]==='goal'?'goal':'miss';d+='<i class="'+c+'"></i>';}
 $('ps-dots').innerHTML=d;$('ps-score').textContent=G.score;$('ps-coins').textContent=P.coins;
 const w=WIND.mag(G.L),we=$('ps-wind');if(w>0){we.hidden=false;we.textContent=(G.cur.k.windDir<0?'◀ ':'▶ ')+t('wind')+' '+Math.round(w*100)+'%';}else we.hidden=true;
 const aim=G.phase==='aim';
 $('ps-pus').innerHTML=PUS.map(p=>{const dis=!aim||(G.pending&&G.pending!==p.id)||(G.pending!==p.id&&P.coins<p.price);
  return'<button class="ps-pu'+(G.pending===p.id?' on':'')+(dis?' dis':'')+'" data-p="'+p.id+'" title="'+t(p.id+'_d')+'"><img src="'+IMG+p.icon+'" alt=""><span><b>'+t(p.id)+'</b><u class="'+(P.coins<p.price&&G.pending!==p.id?'bad':'')+'"><img src="'+IMG+'icon-coin.webp" alt="">'+p.price+'</u></span></button>';}).join('');
 $('ps-pend').textContent=G.pending&&aim?t('next_')+' '+t(G.pending+'_d'):(aim?t('tip'):'');
 const sh=$('ps-shoot');sh.textContent=G.phase==='power'?t('lock'):t('shoot');sh.disabled=!((aim&&G.aim>=0)||G.phase==='power');
 const boot=G.phase==='power'?G.cfg.boot:G.pending==='boot',pr=boot?POWER.boost:POWER.perfect;
 $('ps-bar').style.background='linear-gradient(90deg,#e0594b 0 45%,#f2c230 45% '+pr[0]+'%,#4cc46a '+pr[0]+'% '+pr[1]+'%,#f2c230 '+pr[1]+'% 97%,#e0594b 97% 100%)';
 $('ps-bar').style.opacity=G.phase==='power'?1:.55;if(G.phase!=='power')$('ps-mk').style.left='0%';}
function pick(i){if(!G||G.phase!=='aim'||G.paused)return;G.aim=i;G.lastAct=performance.now();sfx('sel');ui();}
function buy(id){if(!G||G.phase!=='aim'||G.paused||G.pending)return;const p=PUS.find(x=>x.id===id);if(P.coins<p.price)return;P.coins-=p.price;G.pending=id;G.lastAct=performance.now();save();sfx('buy');ui();}
function startBar(){if(!G||G.phase!=='aim'||G.aim<0||G.paused)return;const now=performance.now();
 G.cfg={slow:G.pending==='slow',top:G.pending==='top',boot:G.pending==='boot'};G.pending=null;G.phase='power';G.pStart=now;G.T=POWER.sweep(G.L)*(G.cfg.slow?2:1);sfx('tap');ui();}
const curPower=now=>{const f=((now-G.pStart)/1000/G.T)%2;return 100*(f<1?f:2-f);};
function lock(ptr){if(!G||G.phase!=='power'||G.paused)return;const now=performance.now();if(ptr&&now-G.pStart<250)return;
 const p=curPower(now),out=resolveKick(G.L,G.cur.k,G.cur.golden,G.aim,p,{boost:G.cfg.boot,top:G.cfg.top});
 G.phase='shot';G.shot={t0:now,out,p};sfx('kick');ui();const tok=G;setTimeout(()=>land(tok),rm()?0:450);}
function geo(){const s=Math.max(cw/720,ch/1440),iw=720*s,ih=1440*s,ix=(cw-iw)/2,iy=ch-ih;return{ix,iy,iw,ih,M:{x:ix+.11*iw,y:iy+.28*ih,w:.78*iw,h:.22*ih},sp:{x:ix+.5*iw,y:iy+.68*ih}};}
const zr=(M,i)=>{const z=ZONES[i];return{x:M.x+z.c*M.w/3,y:M.y+z.r*M.h/3,w:M.w/3,h:M.h/3};};
function land(tok){if(G!==tok)return;const o=G.shot.out,g=geo();G.phase='result';G.res.push(o.res);
 if(o.res==='goal'){G.goals++;G.score+=o.pts;P.coins+=10;G.earned+=10;sfx('goal');G.flashT=performance.now();if(!rm())for(let i=0;i<34;i++){const a=Math.random()*6.28,v=60+Math.random()*220;G.parts.push({x:g.M.x+o.lx*g.M.w,y:g.M.y+o.ly*g.M.h,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,l:1});}}
 else{sfx('fail');if(G.mode==='endless')G.misses++;}
 save();const b=$('ps-banner');b.className='ps-banner '+(o.res==='goal'?'goal':'bad');b.innerHTML=t(o.res==='goal'?'goal':o.res)+(o.res==='goal'&&o.land===G.cur.golden?'<small>'+t('gold')+'</small>':'');b.hidden=false;ui();
 setTimeout(()=>{b.hidden=true;next(tok);},900);}
function next(tok){if(G!==tok)return;G.kick++;if(G.mode==='level'){if(G.kick>=5)finish();else newKick();}else{if(G.misses>=3)finish();else newKick();}}
function openOv(el,html){el.innerHTML=html;el.hidden=false;ovT=performance.now();}
function finish(){G.over=true;G.phase='done';const g=G.goals;let h;
 if(G.mode==='endless'){P.endlessBest=Math.max(P.endlessBest,G.score);P.endlessBestGoals=Math.max(P.endlessBestGoals,g);save();
  h='<div class="ps-card"><img class="ps-tr" src="'+IMG+'trophy.webp" alt=""><h2>'+t('over')+'</h2><p>'+t('goals')+' <b>'+g+'</b> · '+t('score')+' <b>'+G.score+'</b></p><p>'+t('best')+' '+P.endlessBest+' · '+t('bestG')+' '+P.endlessBestGoals+'</p><p>'+t('earned')+' <b>+'+G.earned+'</b></p><button class="ps-btn ps-primary" data-a="retry">'+t('retry')+'</button><button class="ps-btn ps-sec" data-a="map">'+t('back')+'</button></div>';openOv($('ps-res'),h);return;}
 const st=starsFor(g),win=g>=3;
 if(win){const bonus=10+G.L+st*10;P.coins+=bonus;G.earned+=bonus;recordWin(G.L,st,G.score);
  if (window.PlayMiniProgress) PlayMiniProgress.reportLevel('penalty-shootout', G.L);}save();
 h='<div class="ps-card">'+(win?'<img class="ps-tr" src="'+IMG+'trophy.webp" alt="">':'')+'<h2>'+t(win?'win':'fail')+'</h2>'+(win?stars(0,'ps-bigst'):'')+'<p>'+t('goals')+' <b>'+g+'/5</b> · '+t('score')+' <b>'+G.score+'</b></p><p>'+t('earned')+' <b>+'+G.earned+'</b></p>'+
  (win?(G.L<50?'<button class="ps-btn ps-primary" data-a="next">'+t('next')+'</button>':'')+'<button class="ps-btn '+(G.L<50?'ps-sec':'ps-primary')+'" data-a="retry">'+t('replay')+'</button>':'<button class="ps-btn ps-primary" data-a="retry">'+t('retry')+'</button>')+'<button class="ps-btn ps-sec" data-a="map">'+t('back')+'</button></div>';
 openOv($('ps-res'),h);
 if(win){const imgs=$('ps-res').querySelectorAll('.ps-bigst img'),tok=G;for(let i=0;i<st;i++)setTimeout(()=>{if(G!==tok)return;imgs[i].classList.add('on');sfx('settle');},rm()?0:300*(i+1));}}
$('ps-res').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||performance.now()-ovT<250)return;const a=b.dataset.a;sfx('tap');
 if(a==='next')start('level',G.L+1,false);else if(a==='retry')start(G.mode,G.L,true);else{sfx('back');toMap();}});

/* ---- pause ---- */
function pauseHtml(){return'<div class="ps-card"><h2>'+t('paused')+'</h2><button class="ps-btn ps-primary" data-a="cont">'+t('cont')+'</button><button class="ps-btn ps-sec" data-a="restart">'+t('restart')+'</button><button class="ps-btn ps-sec" data-a="map">'+t('back')+'</button><div class="ps-tg"><button class="ps-btn ps-sec" data-a="music">♪ '+t('music')+': '+t(P.music?'on':'off')+'</button><button class="ps-btn ps-sec" data-a="sfx">'+t('sound')+': '+t(P.sfx?'on':'off')+'</button></div></div>';}
function pause(){if(!G||G.paused||G.over||(G.phase!=='aim'&&G.phase!=='power'))return;G.paused=true;G.pauseAt=performance.now();openOv($('ps-pause'),pauseHtml());}
function resume(){if(!G||!G.paused)return;if(G.phase==='power')G.pStart+=performance.now()-G.pauseAt;G.paused=false;$('ps-pause').hidden=true;}
function toggle(k){P[k]=!P[k];save();if(k==='music')syncBgm();if(!$('ps-pause').hidden)$('ps-pause').innerHTML=pauseHtml();}
$('ps-pause').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||performance.now()-ovT<250)return;const a=b.dataset.a;
 if(a==='cont'){sfx('tap');resume();}else if(a==='restart'){sfx('tap');start(G.mode,G.L,true);}else if(a==='map'){sfx('back');toMap();}else if(a==='music')toggle('music');else{toggle('sfx');sfx('tap');}});
$('ps-pausebtn').addEventListener('click',()=>{sfx('tap');pause();});
$('ps-mute').addEventListener('click',()=>{const on=P.music||P.sfx;P.music=!on;P.sfx=!on;save();syncBgm();$('ps-mute').textContent=on?'🔇':'🔊';});

/* ---- input ---- */
$('ps-pus').addEventListener('click',e=>{const b=e.target.closest('.ps-pu');if(!b||b.classList.contains('dis'))return;buy(b.dataset.p);});
$('ps-shoot').addEventListener('click',()=>{if(!G)return;if(G.phase==='aim'){if(performance.now()-G.lastAct<250)return;startBar();}else lock(true);});
cv.addEventListener('pointerdown',e=>{if(!G||G.paused)return;if(G.phase==='power'){lock(true);return;}if(G.phase!=='aim')return;
 const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,M=geo().M;if(x<M.x||x>M.x+M.w||y<M.y||y>M.y+M.h)return;
 pick(Math.min(2,(y-M.y)/M.h*3|0)*3+Math.min(2,(x-M.x)/M.w*3|0));});
document.addEventListener('keydown',e=>{if($('ps-game').hidden||!G)return;const k=e.key;
 if(k==='m'||k==='M'){$('ps-mute').click();return;}
 if(k==='Escape'){if(G.paused)resume();else pause();e.preventDefault();return;}
 if(G.paused||G.over||!$('ps-res').hidden)return;
 if(k===' '||k==='Spacebar'){e.preventDefault();if(G.phase==='aim')startBar();else if(G.phase==='power')lock(false);return;}
 const d={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[k];if(!d||G.phase!=='aim')return;e.preventDefault();
 if(G.aim<0){pick(4);return;}const z=ZONES[G.aim];pick(Math.max(0,Math.min(2,z.r+d[0]))*3+Math.max(0,Math.min(2,z.c+d[1])));});

/* ---- render ---- */
let lastT=0;
function draw(now){if(!cw)return;const dt=Math.min(.05,(now-(lastT||now))/1000);lastT=now;const g=geo(),M=g.M;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,cw,ch);
 if(ok(IM['bg-stadium.webp']))ctx.drawImage(IM['bg-stadium.webp'],g.ix,g.iy,g.iw,g.ih);else{ctx.fillStyle='#0d3b22';ctx.fillRect(0,0,cw,ch);}
 const gr=ctx.createLinearGradient(0,0,0,120);gr.addColorStop(0,'rgba(4,12,30,.82)');gr.addColorStop(1,'rgba(4,12,30,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,cw,120);
 if(!G||!G.cur)return;
 ctx.lineWidth=1;ctx.strokeStyle='rgba(255,255,255,.3)';ctx.fillStyle='rgba(255,255,255,.04)';
 for(let i=0;i<9;i++){const r=zr(M,i);ctx.fillRect(r.x,r.y,r.w,r.h);ctx.strokeRect(r.x,r.y,r.w,r.h);}
 const gz=zr(M,G.cur.golden),ss=Math.min(gz.w,gz.h)*.55;if(ok(IM['icon-star.webp']))ctx.drawImage(IM['icon-star.webp'],gz.x+gz.w/2-ss/2,gz.y+gz.h/2-ss/2,ss,ss);
 if(G.aim>=0&&G.phase!=='result'&&G.phase!=='done'){const r=zr(M,G.aim);ctx.save();ctx.shadowColor='#ffd24a';ctx.shadowBlur=14;ctx.fillStyle='rgba(255,210,74,.36)';ctx.strokeStyle='#ffd24a';ctx.lineWidth=5;ctx.fillRect(r.x+3,r.y+3,r.w-6,r.h-6);ctx.strokeRect(r.x+3,r.y+3,r.w-6,r.h-6);ctx.restore();}
 /* keeper */
 const kh=M.h*.78,cx=M.x+M.w/2+(G.shot?0:Math.sin(now/450)*.04*M.w),fy=M.y+M.h;let kx=cx,ky=fy-kh/2,rot=0;
 if(G.shot){const tt=rm()?1:Math.min(1,(now-G.shot.t0)/450),e=1-(1-tt)*(1-tt),dz=ZONES[G.shot.out.dive];kx=cx+(M.x+dz.x*M.w-cx)*e;ky=fy-kh/2+[-.2,0,.05][dz.r]*M.h*e;rot=(dz.c-1)*.9*e;}
 if(ok(IM['keeper.webp'])){ctx.save();ctx.translate(kx,ky);ctx.rotate(rot);ctx.drawImage(IM['keeper.webp'],-kh/2,-kh/2,kh,kh);ctx.restore();}
 /* ball */
 const bs=g.iw*.11;let bx=g.sp.x,by=g.sp.y,sz=bs;
 if(G.shot){const o=G.shot.out,tt=rm()?1:Math.min(1,(now-G.shot.t0)/450),tx=M.x+o.lx*M.w,ty=M.y+o.ly*M.h;bx=g.sp.x+(tx-g.sp.x)*tt;by=g.sp.y+(ty-g.sp.y)*tt;sz=bs*(1-.5*tt);
  if(tt<1&&!rm())G.trail.push({x:bx,y:by,s:sz});}
 G.trail.slice(-9).forEach((p,i,a)=>{ctx.fillStyle='rgba(255,255,255,'+(.08+.22*i/a.length)+')';ctx.beginPath();ctx.arc(p.x,p.y,p.s*.3,0,6.3);ctx.fill();});
 if(ok(IM['ball.webp']))ctx.drawImage(IM['ball.webp'],bx-sz/2,by-sz/2,sz,sz);
 /* net flash + burst */
 if(G.flashT&&!rm()){const u=(now-G.flashT)/400;if(u<1){ctx.save();ctx.translate(M.x+M.w/2,M.y+M.h/2);const sc=1+.05*Math.sin(u*Math.PI);ctx.scale(sc,sc);ctx.fillStyle='rgba(255,255,255,'+.45*(1-u)+')';ctx.fillRect(-M.w/2,-M.h/2,M.w,M.h);ctx.restore();}}
 G.parts=G.parts.filter(p=>p.l>0);G.parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=380*dt;p.l-=dt*1.3;ctx.fillStyle='rgba(255,210,74,'+Math.max(0,p.l)+')';ctx.beginPath();ctx.arc(p.x,p.y,3.5,0,6.3);ctx.fill();});
 if(G.phase==='power'&&!G.paused)$('ps-mk').style.left=curPower(now)+'%';}
function frame(now){requestAnimationFrame(frame);if(!$('ps-game').hidden)draw(now);}
requestAnimationFrame(frame);
$('ps-mute').textContent=(P.music||P.sfx)?'🔊':'🔇';
renderMap();
/* cross-device progress: merge server max_level with local unlocked (take the higher).
   Async, never blocks startup; not logged in / request fails -> local progress only.
   Server stores highest CLEARED level, local P.unlocked is the next playable level,
   so server-unlocked = max_level + 1 (capped at 51 = all 50 cleared). */
if (window.PlayMiniProgress) {
  PlayMiniProgress.getLevel('penalty-shootout').then(function (r) {
    if (r && r.ok && typeof r.max_level === 'number' && r.max_level >= 1) {
      var unlocked = Math.min(51, r.max_level + 1);
      if (unlocked > P.unlocked) { P.unlocked = unlocked; save(); if (!$('ps-map').hidden) renderMap(); }
    }
  }).catch(function () {});
}
if(/[?&]selftest=1/.test(location.search))verifyLevels();
})();
