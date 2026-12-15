document.addEventListener('DOMContentLoaded',()=>{
const $=id=>document.getElementById(id),LS=window.localStorage;
const KP='playmini_zombieshooter_progress',KB='playmini_zombieshooter_best',KM='playmini_zombieshooter_music',KS='playmini_zombieshooter_sfx',KT='playmini_zombieshooter_stats';
const lget=(k,d)=>{try{const v=LS.getItem(k);return v===null?d:v}catch(e){return d}},lset=(k,v)=>{try{LS.setItem(k,v)}catch(e){}};
const I18N={en:{back:'Back',title:'Zombie Shooter',coinsT:'Total coins',killsT:'Total kills',bestT:'Best score',cont:'▶ Continue',endless:'Endless',prog:'Stars',easy:'Easy',normal:'Normal',hard:'Hard',expert:'Expert',paused:'Paused',pause:'Pause',resume:'Resume',restart:'Restart',backMenu:'Back to levels',next:'Next level',replay:'Replay',win:'Level cleared!',lose:'Game over',score:'Score',kills:'Kills',life:'Life left',lvlup:'Level up!',pick:'Pick one',boss:'Boss incoming!',mute:'Mute',music:'Music on',musicoff:'Music off',sfx:'SFX on',sfxoff:'SFX off',pistol:'Pistol',shotgun:'Shotgun',rifle:'Rifle',flame:'Flamethrower',grenade:'Grenade',sniper:'Sniper',hp:'Vitality',hpd:'+20 max life, heal 20',spd:'Swift feet',spdd:'+10% move speed',dmg:'Firepower',dmgd:'+10% damage',mag:'Magnet',magd:'+40 pickup range',med:'Medkit',medd:'Heal 30 life',newW:'New weapon',lvl:'Level',surv:'Survived',endlessT:'Endless'},
zh:{back:'返回',title:'僵尸射手',coinsT:'累计金币',killsT:'总击杀',bestT:'最高分',cont:'▶ 继续闯关',endless:'无尽模式',prog:'星星',easy:'简单',normal:'普通',hard:'困难',expert:'专家',paused:'已暂停',pause:'暂停',resume:'继续',restart:'重新开始',backMenu:'返回关卡选择页',next:'下一关',replay:'重玩',win:'通关！',lose:'游戏结束',score:'分数',kills:'击杀',life:'剩余生命',lvlup:'升级！',pick:'三选一',boss:'Boss 来袭！',mute:'静音',music:'音乐开',musicoff:'音乐关',sfx:'音效开',sfxoff:'音效关',pistol:'手枪',shotgun:'霰弹枪',rifle:'步枪',flame:'火焰喷射器',grenade:'榴弹发射器',sniper:'狙击枪',hp:'强健体魄',hpd:'生命上限 +20，回复 20',spd:'疾步如风',spdd:'移速 +10%',dmg:'火力强化',dmgd:'全武器伤害 +10%',mag:'磁铁',magd:'拾取范围 +40',med:'医疗包',medd:'回复 30 生命',newW:'新武器',lvl:'第',surv:'存活',endlessT:'无尽'}};
let lang='en';const t=k=>(I18N[lang]&&I18N[lang][k])!==undefined?I18N[lang][k]:(I18N.en[k]||k);
const LN='Farm Dawn|农场黎明,Haystack Trouble|干草危机,Garden Guard|菜园守卫,Barn Siege|谷仓围攻,Dirt Road Chase|土路追击,Harvest Defense|丰收保卫,Under the Windmill|风车之下,Fence Line|栅栏防线,Afternoon Horde|午后尸潮,Scarecrow King|稻草人王,Moonlit Graves|墓园月夜,Deadwood|枯树林,Among Tombstones|墓碑之间,Night Fog|夜雾弥漫,The Gravekeeper|守墓人,Moonlight Path|月光小径,Weeping Angel|哭泣天使,Catacombs|地下墓穴,Whispers of the Dead|亡者低语,Grave King|墓穴君王,Corn Entrance|玉米入口,Golden Maze|金色迷宫,Scarecrow Field|稻草人田,Maze Depths|迷宫深处,Corn Tide|玉米浪潮,Lost Harvest|收获迷途,Field Trail|田间小径,Stalk Trap|秸秆陷阱,Maze Heart|迷宫中心,Corn Demon|玉米魔,Swamp Edge|沼泽边缘,Foggy Reeds|雾水芦苇,Deep Mire|泥潭深处,Firefly Night|萤火之夜,Deadwood Swamp|枯木沼泽,Fog Whispers|雾中低语,Toxic Mist|毒雾弥漫,Swamp Heart|沼泽之心,Churning Mire|泥水翻腾,Swamp Beast|沼泽巨怪,Ruined Corner|废墟街角,Wrecked Convoy|残破车队,Broken Walls|断壁残垣,Ember District|余烬街区,Abandoned Station|废弃车站,Rubble Maze|瓦砾迷宫,Last Stand|最后防线,Ruin Night|废墟之夜,Tyrant\'s Eve|暴君前夜,Ruin Tyrant|废墟暴君'.split(',').map(s=>s.split('|'));
const lname=i=>LN[i-1][lang==='zh'?1:0],diff=i=>i<=10?'easy':i<=25?'normal':i<=40?'hard':'expert';
/* ---------- audio (kept from v2) ---------- */
const SFX={shoot:['square',520,.06,.25],hit:['triangle',880,.08,.3],kill:['sine',[660,990],.12,.4],coin:['sine',[880,1320],.12,.4],reload:['triangle',440,.15,.35],wave:['sawtooth',220,.25,.35],win:['sine',[523,659,784,1047],.5,.5],lose:['sawtooth',196,.5,.4],hurt:['sawtooth',150,.15,.4],buy:['triangle',[660,880],.15,.4],heal:['sine',[523,784],.2,.4],click:['sine',600,.05,.3]};
let AC=null,mg=null,musicOn=lget(KM,'1')==='1',sfxOn=lget(KS,'1')==='1',mTimer=0,nextT=0,step=0,lastS={};
const MEL=[392,0,494,0,587,0,494,0,440,0,523,0,659,0,523,0,392,0,494,0,587,0,784,0,659,0,587,0,494,0,440,0],BASS=[98,98,110,110,87,87,98,98];
function tone(type,f,t0,d,v,dest){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+.01);g.gain.exponentialRampToValueAtTime(.0001,t0+d);o.connect(g);g.connect(dest||AC.destination);o.start(t0);o.stop(t0+d+.03)}
function sfx(n){if(!AC||!sfxOn)return;const now=AC.currentTime;if(lastS[n]&&now-lastS[n]<.04)return;lastS[n]=now;const[ty,f,d,v]=SFX[n],fs=Array.isArray(f)?f:[f];fs.forEach((x,i)=>tone(ty,x,now+i*d*.6,d,v*.5))}
function sched(){if(!AC)return;while(nextT<AC.currentTime+.6){const i=step%32;if(MEL[i])tone('triangle',MEL[i],nextT,.22,.5,mg);if(i%4===0)tone('sine',BASS[(i>>2)%8],nextT,.4,.6,mg);nextT+=.22;step++}}
function initAudio(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();mg=AC.createGain();mg.gain.value=musicOn?.12:0;mg.connect(AC.destination)}catch(e){return}}if(AC.state==='suspended')AC.resume();if(!mTimer){nextT=AC.currentTime+.1;mTimer=setInterval(sched,200)}}
function audioUI(){document.querySelectorAll('.mbtn').forEach(b=>b.textContent=t(musicOn?'music':'musicoff'));document.querySelectorAll('.sbtn').forEach(b=>b.textContent=t(sfxOn?'sfx':'sfxoff'));$('muteImg').src='images/'+((musicOn||sfxOn)?'sound-on.webp':'sound-off.webp');if(mg)mg.gain.value=musicOn?.12:0}
function setM(v){musicOn=v;lset(KM,v?'1':'0');audioUI()}function setS(v){sfxOn=v;lset(KS,v?'1':'0');audioUI()}
document.querySelectorAll('.mbtn').forEach(b=>b.onclick=()=>{initAudio();setM(!musicOn)});
document.querySelectorAll('.sbtn').forEach(b=>b.onclick=()=>{initAudio();setS(!sfxOn);sfx('click')});
$('muteBtn').onclick=()=>{initAudio();const on=musicOn||sfxOn;setM(!on);setS(!on);sfx('click')};
/* ---------- data ---------- */
const MP=[{k:'farm',en:'Farm Day',zh:'农场白天',col:'#d9b45a',o:[[.25,.35,.14,.1],[.75,.35,.14,.1],[.28,.68,.14,.1],[.74,.64,.14,.1],[.5,.5,.3,.03],[.5,.84,.22,.03]]},
{k:'graveyard',en:'Graveyard Night',zh:'墓地夜晚',col:'#6c6a85',vg:1,o:[[.2,.3,.07,.1],[.8,.3,.07,.1],[.35,.55,.07,.1],[.65,.55,.07,.1],[.2,.76,.07,.1],[.8,.76,.07,.1],[.5,.32,.1,.1],[.5,.76,.1,.1]]},
{k:'corn',en:'Corn Maze',zh:'玉米迷宫',col:'#d9a93a',o:[[.3,.28,.38,.05],[.7,.46,.38,.05],[.3,.64,.38,.05],[.7,.82,.38,.05],[.5,.55,.06,.06]]},
{k:'swamp',en:'Swamp Fog',zh:'沼泽雾夜',col:'#4d5a3c',vg:1,o:[[.25,.45,.08,.08],[.75,.62,.08,.08]],pd:[[.3,.3,.14],[.7,.45,.15],[.45,.72,.14]]},
{k:'ruins',en:'Town Ruins',zh:'城镇废墟',col:'#7d7466',o:[[.25,.3,.18,.08],[.72,.5,.18,.08],[.35,.76,.18,.08],[.72,.26,.1,.08],[.2,.55,.1,.08],[.78,.82,.1,.08]]}];
const ZT={walker:{hp:30,sp:42,r:13,d:8,v:1,c:1,s:10},runner:{hp:18,sp:80,r:11,d:6,v:1,c:1,s:15},brute:{hp:95,sp:30,r:20,d:15,v:5,c:3,s:30},spitter:{hp:40,sp:40,r:12,d:10,v:5,c:3,s:30},banshee:{hp:35,sp:80,r:12,d:10,v:5,c:3,s:30},colossus:{hp:260,sp:24,r:26,d:25,v:20,c:8,s:80},boss:{hp:400,sp:36,r:30,d:25,v:20,c:50,s:300}};
const ZK=['walker','runner','brute','spitter','banshee','colossus'];
function wN(L){return L<=2?[100,0,0,0,0,0]:L<=5?[70,30,0,0,0,0]:L<=10?[60,30,10,0,0,0]:L<=20?[50,30,12,8,0,0]:L<=30?[40,25,15,10,10,0]:L<=40?[32,22,16,14,10,6]:[30,20,15,13,10,12]}
function weights(L){return L<=2?[100,0,0,0,0,0]:L<=5?[70,30,0,0,0,0]:L<=10?[50,30,20,0,0,0]:L<=20?[40,30,15,15,0,0]:L<=30?[30,25,15,15,15,0]:[25,20,15,15,10,15]}
const WD=[{id:'pistol',img:'pistol',u:1,dmg:[14,18,23,29,36],rate:[.3,.27,.24,.21,.18],n:[1,1,1,2,2],pen:[0,0,0,1,1],sp:.05},
{id:'shotgun',img:'shotgun',u:4,dmg:[11,13,16,19,23],rate:[.85,.78,.72,.66,.6],n:[5,6,7,8,10],pen:[0,0,0,0,0],sp:.7,life:.35},
{id:'rifle',img:'rifle',u:11,dmg:[12,15,18,22,27],rate:[.13,.12,.11,.1,.09],n:[1,1,1,1,1],pen:[1,2,2,3,3],sp:.04},
{id:'flame',img:'flamethrower',u:21,dmg:[8,10,13,16,20],rng:[120,135,150,165,180],ang:[50,55,60,65,70]},
{id:'grenade',img:'grenade',u:31,dmg:[40,50,62,76,92],rate:[1.4,1.3,1.2,1.1,1],rad:[70,80,90,100,115]},
{id:'sniper',img:'sniper',u:41,dmg:[60,75,92,112,135],rate:[1.1,1,.9,.85,.8],n:[1,1,1,1,1],pen:[2,3,3,4,5],sp:0}];
const PATHS=[...MP.map(m=>'images/maps/'+m.k+'.webp?v=2'),...['walker','runner','brute','spitter','banshee','colossus','boss'].map(z=>'images/zombies/'+z+'.webp?v=1'),...WD.map(w=>'images/weapons/'+w.img+'.webp?v=1'),'images/player.webp?v=1'];
const IM={};let imgErr='';
const ready=Promise.all(PATHS.map(p=>new Promise(res=>{const im=new Image();im.onload=res;im.onerror=()=>{imgErr=imgErr||p;res()};im.src=p;IM[p]=im})));
const gi=p=>IM[p+'?v=1'];
let prog={unlocked:1,stars:{}};try{const p=JSON.parse(lget(KP,''));if(p&&p.unlocked)prog=p;if(!prog.stars)prog.stars={}}catch(e){}
// 跨设备同步：服务端最高关与本地取大值解锁（不阻塞启动；未登录/失败时只用本地进度）
if(window.PlayMiniProgress){PlayMiniProgress.getLevel('zombie-shooter').then(function(r){if(r&&r.ok&&r.max_level){var m=Math.max(prog.unlocked,Math.min(50,r.max_level+1));if(m>prog.unlocked){prog.unlocked=m;lset(KP,JSON.stringify(prog));renderMenu()}}}).catch(function(){})}
let ST={coins:0,kills:0,score:0};try{const p=JSON.parse(lget(KT,''));if(p)ST=Object.assign(ST,p)}catch(e){}
const saveST=()=>lset(KT,JSON.stringify(ST));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a);
/* ---------- canvas ---------- */
const cv=$('zsCv'),cx=cv.getContext('2d');let W=300,H=500,S=300,dpr=1,OB=[],PD=[];
let state='idle',scr='menu',openT=0,lvl=1,endless=false,mi=0,T=0,P,Z=[],B=[],EB=[],PA=[],FL=[],GM=[],RG=[],AM=[],own=[],wl=[],wcd=[],flameT=0,flameOn=0,pl=1,xp=0,coins=0,score=0,killed=0,spT=0,boss=null,bossDone=false,tgt=null,shake=0,red=0,sig='';
function mkMap(){const m=MP[mi];OB=m.o.map(o=>({x:o[0]*W-o[2]*S/2,y:o[1]*H-o[3]*S/2,w:o[2]*S,h:o[3]*S}));PD=(m.pd||[]).map(p=>({x:p[0]*W,y:p[1]*H,r:p[2]*S}))}
function rs(){dpr=Math.min(2,window.devicePixelRatio||1);W=window.innerWidth;H=window.innerHeight;S=Math.min(W,H);cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);mkMap();if(P)pushOut(P)}
window.addEventListener('resize',rs);
const inPond=e=>PD.some(p=>Math.hypot(e.x-p.x,e.y-p.y)<p.r);
function pushOut(e){for(const o of OB){const qx=clamp(e.x,o.x,o.x+o.w),qy=clamp(e.y,o.y,o.y+o.h),dx=e.x-qx,dy=e.y-qy,d=Math.hypot(dx,dy);if(d<e.r){if(d<.01){e.y-=e.r;continue}e.x+=dx/d*(e.r-d);e.y+=dy/d*(e.r-d)}}if(!e.free){e.x=clamp(e.x,e.r,W-e.r);e.y=clamp(e.y,e.r+60,H-e.r-52)}}
/* ---------- level flow ---------- */
function banner(s){const e=$('zsBn');e.textContent=s;e.classList.remove('show');void e.offsetWidth;e.classList.add('show')}
async function startLevel(n){initAudio();await ready;if(imgErr){$('errTxt').textContent=imgErr;openP('errPanel');return}
endless=n===0;lvl=endless?50:n;mi=endless?4:Math.floor((lvl-1)/10);rs();T=0;P={x:W/2,y:H*.62,r:14,hp:100,mhp:100,ang:-1.57,inv:0,sm:1,dm:1,mag:60};Z=[];B=[];EB=[];PA=[];FL=[];GM=[];RG=[];own=[0];const _s=endless?{sl:0,pd:1}:startPow(lvl);wl=[_s.sl];P.pd=_s.pd;P.pdSl=_s.sl;wcd=[0];flameT=0;flameOn=0;pl=1;xp=0;coins=0;score=0;killed=0;spT=.5;boss=null;bossDone=false;tgt=null;shake=0;red=0;sig='';
AM=[];for(let i=0;i<22;i++)AM.push({x:rnd(0,W),y:rnd(0,H),r:rnd(2,4),p:rnd(0,6)});
sel=n;state='play';scr='game';$('zsMenu').classList.add('off');$('zsGame').classList.remove('off');hideP();$('zsBoss').classList.add('off');$('zsName').textContent=(endless?t('endlessT'):lname(lvl));banner(endless?t('endlessT'):(lang==='zh'?'第 '+lvl+' 关':'Level '+lvl));hud(true)}
let sel=1;
function toMenu(){saveST();state='idle';scr='menu';PA=[];hideP();$('zsGame').classList.add('off');$('zsMenu').classList.remove('off');renderMenu()}
function startPow(L){const w=wN(L);let a=0;for(let i=0;i<6;i++)a+=w[i]/100*ZT[ZK[i]].hp;const pw=(2.2-.0125*(L-1))*a*(1+(L-1)*.025)/(1.1-(L-1)*.004),p=WD[0],dps=i=>p.dmg[i]*p.n[i]/p.rate[i];let sl=0;for(let i=1;i<3;i++)if(dps(i)<=pw)sl=i;return{sl,pd:pw/dps(sl)}}
function mk(ty,x,y){const sL=endless?1:lvl,d=ZT[ty],hs=(1+(sL-1)*.025)*(endless?1+.05*Math.floor(T/30):1);return{ty,x,y,r:d.r,hp:d.hp*hs,mhp:d.hp*hs,sp:d.sp*(1+Math.min((sL-1)*.01,.3)),fl:0,ph:rnd(0,6),t:rnd(1,2.5),ch:0,cx:0,cy:0}}
function spawn(ty,x,y){if(x===undefined){const s=Math.random()*4|0;x=s===2?-20:s===3?W+20:rnd(0,W);y=s===0?-20:s===1?H+20:rnd(60,H)}if(!ty){const w=endless?weights(Math.min(50,1+Math.floor(T/9))):wN(lvl);let r=Math.random()*100,i=0;while(i<5&&r>=w[i]){r-=w[i];i++}ty=ZK[i]}const z=mk(ty,x,y);z.free=1;Z.push(z);return z}
function spawnBoss(){boss=spawn('boss',W/2,-30);boss.t=4;shake=12;banner(t('boss'));sfx('wave');$('zsBoss').classList.remove('off')}
function special(z){const a=Math.atan2(P.y-z.y,P.x-z.x);if(lvl===10){for(let i=0;i<3;i++)spawn('walker',z.x+rnd(-50,50),z.y+rnd(-50,50));z.t=6}else if(lvl===20){for(let i=-1;i<=1;i++)EB.push({x:z.x,y:z.y,vx:Math.cos(a+i*.3)*180,vy:Math.sin(a+i*.3)*180,d:12,l:1.5});z.t=3}else if(lvl===30){z.ch=.6;z.cx=Math.cos(a);z.cy=Math.sin(a);z.t=5}else if(lvl===40){RG.push({x:P.x,y:P.y,r:70,l:3,k:0});z.t=6}else{for(let i=0;i<2;i++)spawn('brute',z.x+rnd(-50,50),z.y+rnd(-50,50));z.t=8}}
/* ---------- combat ---------- */
function burst(x,y,col,n,sp){for(let i=0;i<n&&PA.length<300;i++){const a=Math.random()*6.283,s=rnd(.3,1)*sp;PA.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:rnd(.3,.6),m:.6,c:col,s:rnd(2,4)})}}
function float(x,y,s,c){FL.push({x,y,s,c,l:1})}
function damage(z,d){d*=P.dm;z.hp-=d;z.fl=.1;sfx('hit');if(z.hp<=0)kill(z)}
function kill(z){const i=Z.indexOf(z);if(i<0)return;Z.splice(i,1);const d=ZT[z.ty];coins+=d.c;ST.coins+=d.c;score+=d.s;killed++;ST.kills++;GM.push({x:z.x,y:z.y,v:d.v,l:10});burst(z.x,z.y,'#8fc97a',10,200);sfx('kill');if(z===tgt)tgt=null;if(z===boss){boss=null;bossDone=true;$('zsBoss').classList.add('off');end(true)}}
function boom(x,y,rad,d){burst(x,y,'#ffb02e',22,260);shake=6;sfx('wave');for(const z of Z.slice())if(Math.hypot(z.x-x,z.y-y)<rad+z.r)damage(z,d);PA.push({x,y,vx:0,vy:0,l:.25,m:.25,c:'rgba(255,170,60,.5)',s:rad})}
function hitB(b){for(const z of Z.slice()){if(b.h.includes(z))continue;if(Math.hypot(z.x-b.x,z.y-b.y)<z.r+4){if(b.g){boom(b.x,b.y,b.g,b.d);return true}b.h.push(z);damage(z,b.d);if(b.pen--<=0)return true}}return false}
function fireW(wi){const w=WD[own[wi]],l=wl[wi],a=P.ang;if(w.id==='grenade'){B.push({x:P.x,y:P.y,vx:Math.cos(a)*360,vy:Math.sin(a)*360,d:w.dmg[l],g:w.rad[l],l:Math.min(1.1,Math.hypot(tgt.x-P.x,tgt.y-P.y)/360),h:[],pen:0,gr:1});sfx('shoot');return}
const n=w.n[l];for(let i=0;i<n;i++){const aa=a+(n>1?(i/(n-1)-.5)*(w.id==='shotgun'?.7:.16):0)+rnd(-w.sp,w.sp),sp=w.id==='sniper'?1100:720;B.push({x:P.x,y:P.y,vx:Math.cos(aa)*sp,vy:Math.sin(aa)*sp,d:w.dmg[l]*(w.id==='pistol'&&l===P.pdSl?P.pd:1),pen:w.pen[l],l:w.life||(w.id==='sniper'?1.2:.9),h:[]})}sfx('shoot')}
function end(win){if(state!=='play')return;state=win?'won':'lost';sfx(win?'win':'lose');ST.score=Math.max(ST.score,score);const st=P.hp>=80?3:P.hp>=50?2:1;let info=t('score')+' '+score+' · '+t('kills')+' '+killed;if(endless)info+=' · '+t('surv')+' '+Math.floor(T)+'s';else if(win){info+=' · '+t('life')+' '+Math.round(P.hp);prog.stars[lvl]=Math.max(prog.stars[lvl]||0,st);if(lvl<50)prog.unlocked=Math.max(prog.unlocked,lvl+1);lset(KP,JSON.stringify(prog));if(window.PlayMiniProgress)PlayMiniProgress.reportLevel('zombie-shooter',lvl);lset(KB,String(Math.max(+lget(KB,0),lvl)))}
$('endTitle').textContent=t(win?'win':'lose');$('endStars').innerHTML=win&&!endless?[1,2,3].map(i=>'<img src="images/'+(i<=st?'star':'star-empty')+'.webp" alt="">').join(''):'';$('endInfo').textContent=info;$('nextBtn').style.display=win&&!endless&&lvl<50?'':'none';saveST();setTimeout(()=>{if(state==='won'||state==='lost')openP('endCard')},win?700:500)}
/* ---------- level up ---------- */
function levelUp(){pl++;state='up';sfx('buy');const pool=[];const mx=endless?50:lvl;WD.forEach((w,i)=>{const o=own.indexOf(i);if(o<0){if(own.length<3&&mx>=w.u)pool.push({k:'w',i})}else if(wl[o]<4)pool.push({k:'u',i,o})});['hp','spd','dmg','mag','med'].forEach(k=>pool.push({k}));
const c=[];while(c.length<3&&pool.length)c.push(pool.splice(Math.random()*pool.length|0,1)[0]);const box=$('zsUps');box.innerHTML='';
c.forEach(o=>{const b=document.createElement('button');b.type='button';b.className='zs-up';let ic,nm,ds,dots='';if(o.k==='w'||o.k==='u'){const w=WD[o.i];ic='<img src="images/weapons/'+w.img+'.webp?v=1" alt="">';nm=t(w.id);const lv=o.k==='u'?wl[o.o]+1:0;ds=o.k==='w'?t('newW'):'Lv'+(lv+1);dots='●'.repeat(lv+1)+'○'.repeat(4-lv)}else{ic=o.k==='hp'||o.k==='med'?'<img src="images/heart.webp" alt="">':({spd:'⚡',dmg:'💥',mag:'🧲'})[o.k];nm=t(o.k);ds=t(o.k+'d')}
b.innerHTML='<span class="ic">'+ic+'</span><b>'+nm+'</b><small>'+ds+'</small><i>'+dots+'</i>';b.onclick=()=>{apply(o);hideP();state='play';sig='';hud(true);if(xp>=5+(pl-1)*5)gainXp(0)};box.appendChild(b)});openP('upPanel',1)}
function apply(o){if(o.k==='w'){own.push(o.i);wl.push(0);wcd.push(0)}else if(o.k==='u')wl[o.o]++;else if(o.k==='hp'){P.mhp+=20;P.hp=Math.min(P.mhp,P.hp+20)}else if(o.k==='spd')P.sm*=1.1;else if(o.k==='dmg')P.dm*=1.1;else if(o.k==='mag')P.mag+=40;else P.hp=Math.min(P.mhp,P.hp+30);sfx('heal')}
function gainXp(v){xp+=v;const need=5+(pl-1)*5;if(xp>=need&&state==='play'){xp-=need;levelUp()}}
/* ---------- panels ---------- */
function openP(id,keep){if(state==='play')state='pause';document.querySelectorAll('.zs-pn').forEach(p=>p.classList.remove('on'));openT=Date.now();$(id).classList.add('on')}
function hideP(){document.querySelectorAll('.zs-pn').forEach(p=>p.classList.remove('on'))}
function resume(){hideP();if(state==='pause')state='play'}
document.querySelectorAll('.zs-pn').forEach(p=>p.addEventListener('click',e=>{if(Date.now()-openT<250){e.stopPropagation();e.preventDefault()}},true));
$('pauseBtn').onclick=()=>{if(state==='play')openP('pausePanel')};$('resBtn').onclick=resume;$('restartBtn').onclick=()=>startLevel(endless?0:lvl);$('backBtn').onclick=toMenu;$('endBack').onclick=toMenu;$('errBack').onclick=toMenu;
$('nextBtn').onclick=()=>startLevel(Math.min(50,lvl+1));$('replayBtn').onclick=()=>startLevel(endless?0:lvl);
$('contBtn').onclick=()=>startLevel(Math.min(prog.unlocked,50));$('endlessBtn').onclick=()=>startLevel(0);
/* ---------- input (document-level) ---------- */
const keys={};let drag=null;
document.addEventListener('pointerdown',e=>{if(scr!=='game'||state!=='play'||e.target.closest('button,.zs-pn'))return;initAudio();drag={id:e.pointerId,sx:e.clientX,sy:e.clientY,cx:e.clientX,cy:e.clientY}});
document.addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id){drag.cx=e.clientX;drag.cy=e.clientY;const m=Math.hypot(drag.cx-drag.sx,drag.cy-drag.sy);if(m>70){drag.sx=drag.cx-(drag.cx-drag.sx)/m*70;drag.sy=drag.cy-(drag.cy-drag.sy)/m*70}}});
['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,e=>{if(drag&&e.pointerId===drag.id)drag=null}));
window.addEventListener('blur',()=>{drag=null;for(const k in keys)keys[k]=false;if(state==='play'&&scr==='game')openP('pausePanel')});
window.addEventListener('keydown',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;keys[k]=true;if(scr==='game'&&k.startsWith('Arrow'))e.preventDefault();if(scr!=='game')return;if(k==='p'||k==='Escape'){if(state==='play')openP('pausePanel');else if(state==='pause'&&$('pausePanel').classList.contains('on'))resume()}});
window.addEventListener('keyup',e=>{keys[e.key.length===1?e.key.toLowerCase():e.key]=false});
/* ---------- update ---------- */
function update(dt){shake=Math.max(0,shake-dt*30);red=Math.max(0,red-dt*1.6);for(let i=PA.length-1;i>=0;i--){const p=PA[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt;if(p.l<=0)PA.splice(i,1)}for(let i=FL.length-1;i>=0;i--){FL[i].y-=40*dt;FL[i].l-=dt*.9;if(FL[i].l<=0)FL.splice(i,1)}
if(state!=='play')return;T+=dt;
let dx=(keys.d||keys.ArrowRight?1:0)-(keys.a||keys.ArrowLeft?1:0),dy=(keys.s||keys.ArrowDown?1:0)-(keys.w||keys.ArrowUp?1:0);if(drag){const vx=drag.cx-drag.sx,vy=drag.cy-drag.sy,mm=Math.hypot(vx,vy);if(mm>10){dx=vx/mm;dy=vy/mm}}
const m=Math.hypot(dx,dy);if(m>0){const sp=175*P.sm*(inPond(P)?.6:1);P.x+=dx/m*sp*dt;P.y+=dy/m*sp*dt;pushOut(P)}P.inv-=dt;
let near=null,nd=1e9;for(const z of Z){const d=Math.hypot(z.x-P.x,z.y-P.y);if(d<nd){nd=d;near=z}}tgt=near;if(near)P.ang=Math.atan2(near.y-P.y,near.x-P.x);
flameOn=Math.max(0,flameOn-dt);
if(near)own.forEach((wi,i)=>{const w=WD[wi],l=wl[i];if(w.id==='flame'){if(nd<w.rng[l]+near.r){flameT-=dt;flameOn=.15;if(flameT<=0){flameT=.25;for(const z of Z.slice()){const d=Math.hypot(z.x-P.x,z.y-P.y);if(d<w.rng[l]+z.r){let da=Math.abs(Math.atan2(z.y-P.y,z.x-P.x)-P.ang);if(da>Math.PI)da=6.283-da;if(da<w.ang[l]*Math.PI/360)damage(z,w.dmg[l])}}}}return}wcd[i]-=dt;if(wcd[i]<=0&&nd<(w.id==='sniper'?1200:w.id==='grenade'?400:440)){wcd[i]=w.rate[l];fireW(i)}});
spT-=dt;if(spT<=0&&Z.length<140){spawn();spT=Math.max(.35,1.1-((endless?1:lvl)-1)*.004-T*.004)}
if(!endless&&lvl%10===0&&!boss&&!bossDone&&T>=60)spawnBoss();
if(!endless&&lvl%10!==0&&T>=75){end(true);return}
for(let i=B.length-1;i>=0;i--){const b=B[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=dt;let dead=b.l<=0||b.x<-20||b.x>W+20||b.y<-20||b.y>H+20;if(!dead)for(const o of OB)if(b.x>o.x&&b.x<o.x+o.w&&b.y>o.y&&b.y<o.y+o.h){dead=true;if(b.g)boom(b.x,b.y,b.g,b.d);break}if(!dead&&hitB(b))dead=true;else if(b.l<=0&&b.g&&!dead)boom(b.x,b.y,b.g,b.d);if(dead)B.splice(i,1)}
for(let i=EB.length-1;i>=0;i--){const b=EB[i];b.x+=b.vx*dt;b.y+=b.vy*dt;b.l-=dt;let dead=b.l<=0||OB.some(o=>b.x>o.x&&b.x<o.x+o.w&&b.y>o.y&&b.y<o.y+o.h);if(!dead&&Math.hypot(b.x-P.x,b.y-P.y)<P.r+5){dead=true;hurt(b.d)}if(dead)EB.splice(i,1)}
for(let i=RG.length-1;i>=0;i--){const g=RG[i];g.l-=dt;g.k-=dt;if(g.k<=0){g.k=.5;if(Math.hypot(P.x-g.x,P.y-g.y)<g.r)hurt(8)}if(g.l<=0)RG.splice(i,1)}
for(const z of Z.slice()){const d=ZT[z.ty];z.fl=Math.max(0,z.fl-dt);const vx=P.x-z.x,vy=P.y-z.y,dd=Math.hypot(vx,vy)||1;let sp=z.sp*(inPond(z)?.6:1),mx=vx/dd,my=vy/dd;
if(z.ty==='banshee'){const s=Math.sin(T*5+z.ph);mx+=-vy/dd*s*.8;my+=vx/dd*s*.8}
if(z.ty==='spitter'){z.t-=dt;if(dd<220){sp=0;if(z.t<=0){z.t=2.2;EB.push({x:z.x,y:z.y,vx:vx/dd*180,vy:vy/dd*180,d:10,l:1.25})}}}
if(z.ty==='boss'){z.t-=dt;if(z.ch>0){z.ch-=dt;mx=z.cx;my=z.cy;sp=240}else if(z.t<=0)special(z)}
z.dir=vx>=0?1:-1;z.x+=mx*sp*dt;z.y+=my*sp*dt;for(const o of Z){if(o===z)continue;const ox=z.x-o.x,oy=z.y-o.y,od=Math.hypot(ox,oy),mn=(z.r+o.r)*.8;if(od>0&&od<mn){z.x+=ox/od*(mn-od)*.3;z.y+=oy/od*(mn-od)*.3}}
if(z.free&&z.x>z.r&&z.x<W-z.r&&z.y>z.r&&z.y<H-z.r)z.free=0;pushOut(z);if(dd<z.r+P.r&&P.inv<=0)hurt(d.d)}
for(let i=GM.length-1;i>=0;i--){const g=GM[i];g.l-=dt;const d=Math.hypot(P.x-g.x,P.y-g.y);if(d<P.mag||g.pull){g.pull=1;g.x+=(P.x-g.x)/d*320*dt;g.y+=(P.y-g.y)/d*320*dt}if(d<P.r+8){GM.splice(i,1);sfx('coin');gainXp(g.v);if(state!=='play')break}else if(g.l<=0)GM.splice(i,1)}
for(const a of AM){a.p+=dt;if(mi===3){a.x+=12*dt;if(a.x>W+60)a.x=-60}else if(mi===4){a.y-=30*dt;if(a.y<0){a.y=H;a.x=rnd(0,W)}}}
hud(false)}
function hurt(d){if(P.inv>0||state!=='play')return;P.hp-=d;P.inv=.8;shake=9;red=.7;sfx('hurt');burst(P.x,P.y,'#e0594b',8,160);if(P.hp<=0){P.hp=0;end(false)}}
/* ---------- draw ---------- */
function rr(x,y,w,h,r){cx.beginPath();cx.roundRect?cx.roundRect(x,y,w,h,r):cx.rect(x,y,w,h)}
function drawZ(z){const r=z.r,s=r*2.7,h=s/2,im=gi('images/zombies/'+z.ty+'.webp');cx.save();cx.translate(z.x,z.y+Math.sin(T*8+z.ph)*1.5);cx.fillStyle='rgba(0,0,0,.25)';cx.beginPath();cx.ellipse(0,r*.9,r*1.1,r*.45,0,0,7);cx.fill();cx.scale(z.dir||1,1);cx.save();rr(-h,-h,s,s,s*.2);cx.clip();cx.fillStyle='#fff';cx.fillRect(-h,-h,s,s);cx.drawImage(im,-h*.9,-h*.9,s*.9,s*.9);if(z.fl>0){cx.fillStyle='rgba(255,255,255,.7)';cx.fillRect(-h,-h,s,s)}cx.fillStyle='rgba(255,255,255,.4)';rr(-h+s*.08,-h+s*.05,s*.84,s*.12,s*.06);cx.fill();cx.restore();cx.strokeStyle='#fff';cx.lineWidth=2.5;rr(-h,-h,s,s,s*.2);cx.stroke();cx.restore();if(z.hp<z.mhp&&z.ty!=='boss'){cx.fillStyle='rgba(0,0,0,.4)';cx.fillRect(z.x-r,z.y-r*1.6-6,r*2,4);cx.fillStyle='#e0594b';cx.fillRect(z.x-r,z.y-r*1.6-6,r*2*Math.max(0,z.hp/z.mhp),4)}}
function draw(){const m=MP[mi];cx.save();cx.clearRect(0,0,W,H);if(shake>0)cx.translate(rnd(-shake,shake)*.5,rnd(-shake,shake)*.5);
const bg=IM['images/maps/'+m.k+'.webp?v=2'],sc=Math.max(W/bg.naturalWidth,H/bg.naturalHeight);cx.drawImage(bg,(W-bg.naturalWidth*sc)/2,(H-bg.naturalHeight*sc)/2,bg.naturalWidth*sc,bg.naturalHeight*sc);
for(const p of PD){cx.fillStyle='rgba(30,55,35,.55)';cx.strokeStyle='rgba(160,200,140,.6)';cx.lineWidth=3;cx.beginPath();cx.ellipse(p.x,p.y,p.r,p.r*.7,0,0,7);cx.fill();cx.stroke()}
for(const g of RG){cx.fillStyle='rgba(120,200,60,.3)';cx.strokeStyle='#9be04a';cx.lineWidth=3;cx.beginPath();cx.arc(g.x,g.y,g.r,0,7);cx.fill();cx.stroke()}
for(const o of OB){cx.fillStyle='rgba(0,0,0,.25)';rr(o.x+3,o.y+5,o.w,o.h,8);cx.fill();cx.fillStyle=m.col;rr(o.x,o.y,o.w,o.h,8);cx.fill();cx.strokeStyle='rgba(40,28,10,.7)';cx.lineWidth=3;cx.stroke();cx.fillStyle='rgba(255,255,255,.25)';rr(o.x+4,o.y+3,Math.max(0,o.w-8),Math.min(6,o.h/3),3);cx.fill()}
for(const g of GM){cx.fillStyle=g.v>=20?'#ffc933':g.v>=5?'#5aa9e6':'#6fd08c';cx.strokeStyle='#fff';cx.lineWidth=2;cx.beginPath();cx.moveTo(g.x,g.y-7);cx.lineTo(g.x+6,g.y);cx.lineTo(g.x,g.y+7);cx.lineTo(g.x-6,g.y);cx.closePath();cx.fill();cx.stroke()}
if(flameOn>0){const w=WD[own[own.findIndex(i=>WD[i].id==='flame')]],l=wl[own.findIndex(i=>WD[i].id==='flame')],a=w.ang[l]*Math.PI/360;cx.fillStyle='rgba(255,140,40,.4)';cx.beginPath();cx.moveTo(P.x,P.y);cx.arc(P.x,P.y,w.rng[l],P.ang-a,P.ang+a);cx.fill()}
if(tgt&&state==='play'){cx.save();cx.setLineDash([10,6]);cx.lineDashOffset=-T*24;cx.lineWidth=5;cx.strokeStyle='#ffc933';cx.fillStyle='rgba(255,210,74,.22)';cx.beginPath();cx.arc(tgt.x,tgt.y,tgt.r*1.5+8,0,7);cx.fill();cx.stroke();cx.restore()}
for(const z of Z)drawZ(z);
cx.lineCap='round';for(const b of B){const l=Math.hypot(b.vx,b.vy);if(b.gr){cx.fillStyle='#5a3d0a';cx.beginPath();cx.arc(b.x,b.y,6,0,7);cx.fill();continue}cx.strokeStyle='rgba(255,210,74,.55)';cx.lineWidth=5;cx.beginPath();cx.moveTo(b.x-b.vx/l*24,b.y-b.vy/l*24);cx.lineTo(b.x,b.y);cx.stroke();cx.strokeStyle='#fff6b0';cx.lineWidth=2.5;cx.beginPath();cx.moveTo(b.x-b.vx/l*12,b.y-b.vy/l*12);cx.lineTo(b.x,b.y);cx.stroke()}
for(const b of EB){cx.fillStyle='#9be04a';cx.strokeStyle='#3d6b1f';cx.lineWidth=2;cx.beginPath();cx.arc(b.x,b.y,6,0,7);cx.fill();cx.stroke()}
cx.save();cx.translate(P.x,P.y);cx.fillStyle='rgba(0,0,0,.25)';cx.beginPath();cx.ellipse(0,10,16,7,0,0,7);cx.fill();cx.rotate(P.ang);cx.globalAlpha=P.inv>0&&Math.floor(T*20)%2===0?.5:1;const _pi=gi('images/player.webp');if(_pi&&_pi.complete&&_pi.naturalWidth>0){cx.save();cx.beginPath();cx.arc(0,0,22,0,7);cx.clip();cx.drawImage(_pi,-26,-26,52,52);cx.restore();cx.strokeStyle='#fff';cx.lineWidth=2.5;cx.beginPath();cx.arc(0,0,22,0,7);cx.stroke()}else{cx.fillStyle='#c98a12';rr(10,-4,20,8,3);cx.fill();cx.fillStyle='#ffc933';cx.strokeStyle='#fff';cx.lineWidth=2.5;cx.beginPath();cx.arc(0,0,14,0,7);cx.fill();cx.stroke();cx.fillStyle='#ffe0b8';cx.beginPath();cx.arc(2,0,8,0,7);cx.fill();cx.fillStyle='#3b2a10';cx.beginPath();cx.arc(6,-3,1.8,0,7);cx.arc(6,3,1.8,0,7);cx.fill();}cx.restore();
for(const p of PA){cx.globalAlpha=Math.max(0,Math.min(1,p.l/(p.m*.6)));cx.fillStyle=p.c;cx.beginPath();cx.arc(p.x,p.y,p.s,0,7);cx.fill()}cx.globalAlpha=1;
cx.font='900 16px sans-serif';cx.textAlign='center';for(const f of FL){cx.globalAlpha=Math.min(1,f.l*1.5);cx.lineWidth=4;cx.strokeStyle='#5a3d0a';cx.strokeText(f.s,f.x,f.y);cx.fillStyle=f.c;cx.fillText(f.s,f.x,f.y)}cx.globalAlpha=1;
if(mi===3){for(const a of AM){cx.fillStyle='rgba(255,255,255,.1)';cx.beginPath();cx.ellipse(a.x,a.y,a.r*30,a.r*14,0,0,7);cx.fill()}}else if(mi===4){cx.fillStyle='#ff8a3a';for(const a of AM){cx.globalAlpha=.5+.4*Math.sin(a.p*3);cx.beginPath();cx.arc(a.x,a.y,a.r*.6,0,7);cx.fill()}cx.globalAlpha=1}else if(mi===1){cx.fillStyle='#e8ffb0';for(const a of AM){cx.globalAlpha=.4+.5*Math.sin(a.p*2);cx.beginPath();cx.arc(a.x+Math.sin(a.p)*8,a.y,a.r*.6,0,7);cx.fill()}cx.globalAlpha=1}
if(m.vg){const g=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'rgba(5,8,25,0)');g.addColorStop(1,'rgba(5,8,25,.65)');cx.fillStyle=g;cx.fillRect(0,0,W,H)}
cx.restore();if(red>0){const g=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'rgba(224,89,75,0)');g.addColorStop(1,'rgba(224,89,75,'+Math.min(.7,red)+')');cx.fillStyle=g;cx.fillRect(0,0,W,H)}}
/* ---------- HUD ---------- */
function hud(f){$('zsHp').textContent=Math.max(0,Math.round(P.hp));$('zsCoin').textContent=coins;const rem=endless?T:Math.max(0,75-T),mm=Math.floor(rem/60),ss=Math.floor(rem%60);$('zsTime').textContent=mm+':'+(ss<10?'0':'')+ss;$('zsXp').style.width=(xp/(5+(pl-1)*5)*100)+'%';if(boss)$('zsBossF').style.width=Math.max(0,boss.hp/boss.mhp*100)+'%';
const s=own.join()+wl.join()+lang;if(!f&&s===sig)return;sig=s;$('zsW').innerHTML=own.map((wi,i)=>{const w=WD[wi];return'<div class="zs-wi"><img src="images/weapons/'+w.img+'.webp?v=1" alt=""><div>'+t(w.id)+'<i>'+'●'.repeat(wl[i]+1)+'○'.repeat(4-wl[i])+'</i></div></div>'}).join('')}
/* ---------- menu ---------- */
function renderMenu(){$('stCoins').textContent=ST.coins;$('stKills').textContent=ST.kills;$('stBest').textContent=ST.score;let sum=0;for(let i=1;i<=50;i++)sum+=prog.stars[i]||0;$('zsPg').textContent=t('prog')+' '+sum+' / 150 · '+Math.min(prog.unlocked,50)+' / 50';$('zsPb').style.width=(Math.min(prog.unlocked,50)-1)/50*100+'%';
const zr=[['easy','1–10'],['normal','11–20'],['normal','21–30'],['hard','31–40'],['expert','41–50']];let h='';zr.forEach((z,zi)=>{h+='<div class="zs-zone"><div class="zs-zt"><span>'+MP[zi][lang==='zh'?'zh':'en']+'</span><small>'+z[1]+'</small></div><div class="zs-g">';for(let i=zi*10+1;i<=zi*10+10;i++){const lk=i>prog.unlocked,s=prog.stars[i]||0;h+='<button type="button" class="zs-lc '+diff(i)+(lk?' lk':'')+'" data-l="'+i+'"><span class="no">'+(lk?'<img class="lkI" src="images/lock.webp" alt="">':i)+'</span><span class="nm">'+lname(i)+'<span class="ss">'+(lk?'':[1,2,3].map(k=>'<img src="images/'+(k<=s?'star':'star-empty')+'.webp" alt="">').join(''))+'</span></span></button>'}h+='</div></div>'});
$('zsZones').innerHTML=h;$('zsZones').querySelectorAll('.zs-lc:not(.lk)').forEach(b=>b.onclick=()=>startLevel(+b.dataset.l))}
/* ---------- loop, lang, auth ---------- */
let last=0;function loop(ts){const dt=Math.min(.05,(ts-last)/1000||0);last=ts;if(scr==='game'&&P&&!imgErr){try{update(dt);draw()}catch(e){console.error(e)}}requestAnimationFrame(loop)}
const AUTH={en:'Log in',zh:'登录'};
function applyAuth(){const a=document.querySelector('.auth-area');if(!a)return;a.querySelectorAll('button,a').forEach(b=>{const s=b.textContent.trim();if(b.getAttribute('data-auth-action')==='register'||s==='注册'||s==='Sign up'||s==='Register')b.style.display='none'});const b=a.querySelector('[data-auth-action="login"]')||a.querySelector('button:not([data-auth-action="register"]),a:not([data-auth-action="register"])');if(b&&b.style.display!=='none'&&!b.children.length){const s=b.textContent.trim();if((s==='登录'||s==='Log in')&&s!==AUTH[lang])b.textContent=AUTH[lang]}}
function applyLang(){lang=lget('playmini_lang','en')==='zh'?'zh':'en';document.documentElement.lang=lang==='zh'?'zh-CN':'en';document.title=t('title');document.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=t(e.dataset.i18n));document.querySelectorAll('[data-i18n-aria]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.i18nAria)));audioUI();renderMenu();if(P&&scr==='game'){$('zsName').textContent=(endless?t('endlessT'):lname(lvl));hud(true)}applyAuth()}
window.addEventListener('storage',e=>{if(e.key==='playmini_lang')applyLang()});
const aa=document.querySelector('.auth-area');if(aa)new MutationObserver(applyAuth).observe(aa,{childList:true,subtree:true,characterData:true});
rs();applyLang();requestAnimationFrame(loop);
});
