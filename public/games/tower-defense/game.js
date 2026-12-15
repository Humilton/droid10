(()=>{
'use strict';
const $=id=>document.getElementById(id),LS=localStorage;
const PK='playmini_towerdefense_progress',BK='playmini_towerdefense_best',MK='playmini_towerdefense_music',SK='playmini_towerdefense_sfx',EK='playmini_towerdefense_endless_best';
const LG=(LS.getItem('playmini_lang')||'en').toLowerCase().startsWith('zh')?'zh':'en';
const LVL={en:['First Farm','Veggie Patch','By the Fence','Orchard','Harvest Time','The Barn','Cornfield','Sunflower Field','Big Windmill','Farm Defense','Pumpkin Patch','Berry Bush','The Pond','Haystack Hill','Chicken Coop','Apple Grove','Wheat Field','The Old Oak','Berry Lane','Harvest Moon','Green Pasture','The Mill','Berry Hill','Corn Maze','Autumn Harvest','The Vineyard','Pumpkin Hollow','The Apiary','Berry Woods','Harvest Festival','The Orchard Gate','Golden Wheat','The Berry Patch','Harvest Home','The Big Barn','Sunflower Hill','The Berry Farm','Harvest Ridge','The Pumpkin King','Golden Harvest','The Last Orchard','Berry Storm','The Harvest Guard','Pumpkin Fortress','The Great Harvest','The Final Barn','Berry Kingdom','The Harvest Throne','Pumpkin Empire','Farm Legend'],
zh:['初识农场','小菜园','篱笆边','果树林','丰收季','谷仓','玉米地','向日葵田','大风车','农场保卫战','南瓜田','浆果丛','池塘边','干草堆','鸡舍','苹果园','麦田','老橡树','浆果巷','丰收月','绿牧场','磨坊','浆果山','玉米迷宫','秋收','葡萄园','南瓜谷','蜂场','浆果林','丰收节','果园门','金麦田','浆果地','丰收家园','大谷仓','向日葵山','浆果农场','丰收岭','南瓜王','金色丰收','最后的果园','浆果风暴','丰收守卫','南瓜要塞','大丰收','最后的谷仓','浆果王国','丰收王座','南瓜帝国','农场传说']};
const DIF={en:['Rookie','Easy','Medium','Tricky','Hard','Elite','Expert','Master','Legend','Mythic'],zh:['新手','简单','中等','较难','困难','精英','专家','大师','传奇','神话']};
const TX={en:{title:'Farm Defense',sub:'Build towers, stop the pests, guard the windmill!',help:'Tap a plot to build · Q W E cast skills',best:'Best',endless:'Endless',endd:'Endless · infinite waves',home:'‹ All games',wave:'Wave',defeated:'Defeated',next:'next in {n}s',goal:'Survive {n} waves',pause:'Paused',cont:'Continue',restart:'Restart',levels:'Back to levels',music:'Music',sfx:'SFX',on:'on',off:'off',nxt:'Next level',replay:'Replay',win:'Victory!',lose:'Farm lost!',score:'Score',boss:'Boar King incoming!',wv:'Wave {n}',clr:'Wave cleared! +{g}',build:'Build a tower',up:'Upgrade',sell:'Sell +{n}',max:'MAX',lv:'Level {n}',nb:'New best!',ew:'Wave reached'},
zh:{title:'农场塔防',sub:'建塔防线，赶走害虫，守护风车！',help:'点击空地建塔 · Q W E 释放技能',best:'最高分',endless:'无尽模式',endd:'无尽模式 · 无限波次',home:'‹ 全部游戏',wave:'第',defeated:'已击败',next:'{n} 秒后下一波',goal:'坚持 {n} 波',pause:'已暂停',cont:'继续',restart:'重新开始',levels:'返回关卡',music:'音乐',sfx:'音效',on:'开',off:'关',nxt:'下一关',replay:'重玩',win:'胜利！',lose:'农场失守！',score:'得分',boss:'野猪王来袭！',wv:'第 {n} 波',clr:'本波清除！+{g}',build:'建造塔',up:'升级',sell:'出售 +{n}',max:'已满级',lv:'第 {n} 关',nb:'新纪录！',ew:'到达波数'}};
const t=(k,o)=>{let s=TX[LG][k]||k;if(o)for(const q in o)s=s.replace('{'+q+'}',o[q]);return s};
const TN={en:['Scarecrow','Corn Cannon','Ice Watermelon','Sunflower','Berry Sniper','Honey Bee'],zh:['稻草人','玉米炮','冰西瓜','向日葵','浆果狙击手','蜂巢']};
const TD={en:['Fast shots','Splash damage','Slows pests','Bounty on kills','Long range, crits','Hits 3, poisons'],zh:['射速快','范围溅射','减速害虫','击杀赏金','超远射程，会暴击','打 3 个目标，中毒']};
const SN={en:['Frost Nova','Meteor Rain','Golden Harvest'],zh:['冰霜新星','流星火雨','金色丰收']};
const SD={en:['Freeze all enemies 3s','120 damage to all enemies','Double gold 15s'],zh:['冻结全场敌人 3 秒','全场敌人受 120 点伤害','15 秒内金币翻倍']};
const TW=[
{img:'scarecrow',c:50,r:[120,138,156],d:[8,13,20],i:[.5,.44,.36]},
{img:'corn-cannon',c:100,r:[100,112,124],d:[26,42,64],i:[1.5,1.4,1.3],sp:[46,56,68]},
{img:'ice-watermelon',c:75,r:[96,108,120],d:[4,7,11],i:[1.1,1.1,1.1],sl:[.35,.48,.6]},
{img:'sunflower',c:60,r:[110,120,130],d:[5,8,12],i:[.8,.7,.6],b:[2,3,4]},
{img:'berry-sniper',c:120,r:[180,200,220],d:[30,50,80],i:[1.8,1.7,1.6]},
{img:'honey-bee',c:90,r:[110,122,134],d:[6,9,13],i:[.7,.62,.55]}];
const ED=[{img:'field-mouse',hp:40,sp:52,v:5,g:10},{img:'speedy-rabbit',hp:24,sp:92,v:4,g:15},{img:'armored-beetle',hp:120,sp:36,v:10,g:20},{img:'crow',hp:30,sp:100,v:6,g:15},{img:'firefly',hp:50,sp:45,v:8,g:20},{img:'boar-king',hp:420,sp:30,v:40,g:100}];
const SKI=['frost-nova','meteor-rain','golden-harvest'],SKC=[30,45,60],SKK=['Q','W','E'];
const PA=[[1,15],[1,13],[5,13],[5,10],[2,10],[2,7],[5,7],[5,5],[3,5],[3,2]],PB=[[6,15],[6,12],[1,12],[1,9],[6,9],[6,6],[2,6],[2,2]],PC=[[3,15],[3,13],[6,13],[6,11],[1,11],[1,8],[6,8],[6,5],[4,5],[4,2]];
const IM=(p)=>{const i=new Image();i.src='images/'+p+'.webp';return i};
const TI=TW.map(o=>IM('towers/'+o.img)),EI=ED.map(o=>IM('enemies/'+o.img));
const flag=(k)=>{const v=LS.getItem(k);return !(v==='0'||v==='off'||v==='false')};
let mo=flag(MK),so=flag(SK);
const SF={tap:'ui_tap',back:'ui_back',sel:'tile_select',ok:'match_success',fail:'match_fail',skill:'combo',settle:'settle',hit:'collision'},AU={};let lh=0;
const bgm=new Audio('/shared/audio/bgm.mp3');bgm.loop=true;bgm.volume=.35;
function sfx(n){if(!so)return;if(n==='hit'){const x=performance.now();if(x-lh<90)return;lh=x}try{const a=AU[n]||(AU[n]=new Audio('/shared/audio/'+SF[n]+'.mp3'));const c=a.cloneNode();c.volume=.6;c.play().catch(()=>{})}catch(e){}}
function music(){if(mo){bgm.play().catch(()=>{})}else bgm.pause()}
function setAud(m,s){mo=m;so=s;LS.setItem(MK,m?'1':'0');LS.setItem(SK,s?'1':'0');music();audUI()}
function audUI(){$('i-mute').src='images/ui/'+(mo||so?'sound-on':'sound-off')+'.webp';$('p-m').textContent=t('music')+' '+t(mo?'on':'off');$('p-s').textContent=t('sfx')+' '+t(so?'on':'off')}
addEventListener('pointerdown',()=>{if(mo&&bgm.paused)bgm.play().catch(()=>{})},{once:true});
// progress
let P=(()=>{try{const p=JSON.parse(LS.getItem(PK));if(p&&typeof p==='object')return{u:+(p.unlocked||p.u)||1,s:p.stars||p.s||{}}}catch(e){}return{u:1,s:{}}})();
const sv=()=>LS.setItem(PK,JSON.stringify({unlocked:P.u,stars:P.s}));
// 跨设备同步：服务端最高关与本地取大值解锁（不阻塞启动；未登录/失败时只用本地进度）
if(window.PlayMiniProgress){PlayMiniProgress.getLevel('tower-defense').then(function(r){if(r&&r.ok&&r.max_level){var m=Math.max(P.u,Math.min(50,r.max_level+1));if(m>P.u){P.u=m;sv();renderMap()}}}).catch(function(){})}
const nb=k=>+LS.getItem(k)||0;
// map
function renderMap(){
 $('m-title').textContent=t('title');$('m-sub').textContent=t('sub');$('m-help').textContent=t('help');$('back-home').textContent=t('home');
 let st=0;for(const k in P.s)st+=P.s[k]|0;$('m-stars').textContent=st+' / 150';
 $('m-best').textContent='🏆 '+t('best')+': '+nb(BK);
 $('endless').textContent='♾ '+t('endd')+(nb(EK)?' · '+nb(EK):'');
 let h='';
 for(let L=1;L<=50;L++){const tier=Math.floor((L-1)/5),cls='e'+(tier<2?1:tier<4?2:tier<6?3:4),lk=L>P.u,s=P.s[L]|0;
  if(lk)h+=`<button class="fd-lc lk" type="button" disabled><img src="images/ui/lock.webp" alt=""><em>${LVL[LG][L-1]}</em><span class="d">${DIF[LG][tier]}</span></button>`;
  else h+=`<button class="fd-lc ${cls}" type="button" data-l="${L}"><b>${L}</b><em>${LVL[LG][L-1]}</em><span class="d">${DIF[LG][tier]}</span><div class="s">${[1,2,3].map(i=>`<img src="images/ui/star${i<=s?'':'-empty'}.webp" alt="">`).join('')}</div></button>`}
 $('grid').innerHTML=h}
$('grid').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b){sfx('tap');start(+b.dataset.l,false)}});
$('endless').addEventListener('click',()=>{sfx('tap');start(1,true)});
// path & scene
let G=null,PT=[],CL=[],PLEN=0,ROAD=new Set(),PLOTS=[],bg=null,Q=1,S=1,wx=0;
const cv=$('cv'),ctx=cv.getContext('2d'),gm=$('gm'),stage=$('stage');
const pathFor=L=>L<=15?PA:L<=30?PB:PC;
function mkPath(wp){
 const P=[[wp[0][0]*60+30,990],...wp.map(([c,r])=>[c*60+30,r*60+30])],o=[P[0]];
 for(let i=1;i<P.length-1;i++){const a=P[i-1],b=P[i],c=P[i+1],l1=Math.hypot(b[0]-a[0],b[1]-a[1]),l2=Math.hypot(c[0]-b[0],c[1]-b[1]),r=Math.min(56,l1/2,l2/2);
  const e=[b[0]+(a[0]-b[0])/l1*r,b[1]+(a[1]-b[1])/l1*r],x=[b[0]+(c[0]-b[0])/l2*r,b[1]+(c[1]-b[1])/l2*r];
  for(let k=0;k<=10;k++){const u=k/10,v=1-u;o.push([v*v*e[0]+2*u*v*b[0]+u*u*x[0],v*v*e[1]+2*u*v*b[1]+u*u*x[1]])}}
 o.push(P[P.length-1]);PT=o;CL=[0];for(let i=1;i<o.length;i++)CL.push(CL[i-1]+Math.hypot(o[i][0]-o[i-1][0],o[i][1]-o[i-1][1]));PLEN=CL[CL.length-1];
 ROAD=new Set();const w2=[[wp[0][0],16],...wp];
 for(let i=1;i<w2.length;i++){const[a,b]=w2[i-1],[c,d]=w2[i];for(let x=Math.min(a,c);x<=Math.max(a,c);x++)for(let y=Math.min(b,d);y<=Math.max(b,d);y++)ROAD.add(x+','+y)}
 PLOTS=[];for(let r=4;r<16;r++)for(let c=0;c<8;c++){if(ROAD.has(c+','+r))continue;let n=false;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)if(ROAD.has((c+dx)+','+(r+dy)))n=true;if(n)PLOTS.push([c,r])}
 wx=wp[wp.length-1][0]*60+30}
function posAt(d){let i=1;while(i<CL.length-1&&CL[i]<d)i++;const u=(d-CL[i-1])/((CL[i]-CL[i-1])||1),a=PT[i-1],b=PT[i];return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]}
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function drawBg(){
 bg=document.createElement('canvas');bg.width=480*Q|0;bg.height=960*Q|0;const x=bg.getContext('2d');x.scale(Q,Q);const R=rng(G.end?7:G.L*13+5);
 for(let r=0;r<16;r++)for(let c=0;c<8;c++){x.fillStyle=(r+c)%2?'#bfdfa8':'#c9e6b3';x.fillRect(c*60,r*60,60,60)}
 const pl=new Set(PLOTS.map(p=>p[0]+','+p[1]));
 for(let r=0;r<16;r++)for(let c=0;c<8;c++){if(ROAD.has(c+','+r)||pl.has(c+','+r))continue;const n=R()*3|0;for(let k=0;k<n;k++){const px=c*60+8+R()*44,py=r*60+8+R()*44;if(R()<.5){x.strokeStyle='#8fbf7f';x.lineWidth=2;x.beginPath();x.moveTo(px-3,py+4);x.lineTo(px-4,py-3);x.moveTo(px,py+4);x.lineTo(px,py-5);x.moveTo(px+3,py+4);x.lineTo(px+4,py-3);x.stroke()}else{x.fillStyle=['#fff','#ffe58a','#ffb3a0'][R()*3|0];for(let j=0;j<5;j++){x.beginPath();x.arc(px+Math.cos(j*1.26)*3,py+Math.sin(j*1.26)*3,2,0,7);x.fill()}x.fillStyle='#ffc933';x.beginPath();x.arc(px,py,1.6,0,7);x.fill()}}}
 x.lineCap=x.lineJoin='round';const line=(w,c)=>{x.beginPath();PT.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.lineWidth=w;x.strokeStyle=c;x.stroke()};
 line(58,'#b88a55');line(46,'#d2ab74');
 for(let d=0;d<PLEN;d+=17){const p=posAt(d),a=R()*6;x.fillStyle=['#f3e3c3','#ecd5aa','#f8ecd2'][R()*3|0];x.beginPath();x.ellipse(p[0]+(R()-.5)*26,p[1]+(R()-.5)*26,7,5,a,0,7);x.fill()}
 x.setLineDash([12,14]);line(3,'rgba(255,255,255,.85)');x.setLineDash([]);
 // windmill body
 const b=196;x.fillStyle='#8c5a2b';x.beginPath();x.ellipse(wx,b+2,36,8,0,0,7);x.fill();
 x.fillStyle='#fbf0d6';x.strokeStyle='#8c5a2b';x.lineWidth=3;x.beginPath();x.moveTo(wx-32,b);x.lineTo(wx-20,122);x.lineTo(wx+20,122);x.lineTo(wx+32,b);x.closePath();x.fill();x.stroke();
 x.lineWidth=1.5;for(let y=134;y<b;y+=13){x.beginPath();x.moveTo(wx-30+(y-122)*.19,y);x.lineTo(wx+30-(y-122)*.19,y);x.stroke()}
 x.fillStyle='#8c5a2b';x.beginPath();x.moveTo(wx-26,108);x.lineTo(wx,84);x.lineTo(wx+26,108);x.closePath();x.fill();
 x.fillStyle='#ffd24a';x.beginPath();x.moveTo(wx-9,b);x.lineTo(wx-9,b-16);x.arc(wx,b-16,9,Math.PI,0);x.lineTo(wx+9,b);x.fill();x.stroke();
 x.fillRect(wx-5,138,10,10);x.strokeRect(wx-5,138,10,10);
 for(let i=-1;i<=1;i+=2){x.fillStyle=['#ff9fb0','#fff','#ffe58a'][i+1];x.beginPath();x.arc(wx+i*40,b+4,4,0,7);x.fill();x.fillStyle='#8fbf7f';x.beginPath();x.arc(wx+i*46,b+6,4,0,7);x.fill()}}
// state
const rnd=(a,b)=>a+Math.random()*(b-a);
function start(L,end){
 G={L,end,tot:end?0:Math.min(12,5+Math.floor((L-1)/5)),gold:150,lives:20,w:0,tw:[],en:[],pr:[],fx:[],score:0,kills:0,q:[],sp:0,st:'cd',cd:10,ck:[0,0,0],gh:0,paused:false,over:false,sel:null,shake:0,flash:0,t:0,hv:null,lg:-1};
 mkPath(end?PA:pathFor(L));$('map').hidden=true;stage.hidden=false;$('pause').hidden=true;$('settle').hidden=true;closePP();rs();
 banner(end?t('endless'):t('goal',{n:G.tot}));music()}
function rs(){const W=innerWidth,H=innerHeight;S=Math.min(W/480,H/960);gm.style.width=480*S+'px';gm.style.height=960*S+'px';gm.style.fontSize=Math.max(10,Math.min(20,16*S*1.15))+'px';Q=Math.min(3,(devicePixelRatio||1)*S);cv.width=480*Q|0;cv.height=960*Q|0;if(G)drawBg()}
addEventListener('resize',rs);
function banner(s){const b=$('bn');b.textContent=s;b.classList.remove('go');void b.offsetWidth;b.classList.add('go')}
function pick(w){const L=G.L;let m;
 if(G.end)m=[40,w>=2?30:0,w>=3?30:0,w>=5?20:0,w>=7?15:0];
 else if(L==1)m=[1];else if(L<=3)m=[70,w>=2?30:0];else if(L<=15)m=[45,28,w>=3?27:0];else if(L<=20)m=[30,30,20,20];else if(L<=30)m=[25,25,20,20,10];else m=[20,25,20,20,15];
 let r=Math.random()*m.reduce((a,b)=>a+b,0);for(let i=0;i<m.length;i++)if((r-=m[i])<0)return i;return 0}
function startWave(){const g=G,w=++g.w,n=Math.min(36,4+Math.floor(w*.9)+Math.floor((g.end?10:g.L)/3));g.q=[];for(let i=0;i<n;i++)g.q.push(pick(w));
 if(g.end?w%5==0:(w==g.tot&&(g.L%5==0||g.L>=41)))g.q.push(5);g.st='wave';g.sp=0;banner(t('wv',{n:w}))}
function spawn(k){const g=G,w=g.w,hs=g.end?1+.08*w:1+.1*(g.L-1)+.05*w,ss=g.end?1+.02*w:1+.05*(g.L-1),d=ED[k];
 const e={k,hp:d.hp*hs,mhp:d.hp*hs,sp:d.sp*ss,d:0,x:PT[0][0],y:PT[0][1],sl:1,slT:0,fz:0,po:0,id:Math.random()*9,dead:false};g.en.push(e);
 if(k==5){g.shake=10;banner(t('boss'));sfx('fail')}}
function text(x,y,s,c,sz){G.fx.push({k:'tx',x,y,s,c,sz:sz||14,l:1,vy:-34})}
function hit(e,n,cr){if(e.dead)return;e.hp-=n;text(e.x+rnd(-8,8),e.y-18,Math.round(n)+(cr?'!':''),'#e0443b',cr?19:14);if(e.hp<=0)die(e)}
function die(e){const g=G,d=ED[e.k];e.dead=true;g.kills++;const pts=d.v*10;g.score+=pts;let gd=d.g*(g.gh>0?2:1);
 for(const tw of g.tw)if(tw.k==3&&Math.hypot(tw.x-e.x,tw.y-e.y)<=TW[3].r[tw.lv-1])gd+=TW[3].b[tw.lv-1];
 g.gold+=gd;text(e.x,e.y-30,'+'+pts,'#3fa34d',13);text(e.x+4,e.y-46,'+'+gd,'#d99a00',15);
 for(let i=0;i<6;i++)g.fx.push({k:'sp',x:e.x,y:e.y,vx:rnd(-80,80),vy:rnd(-90,30),l:1,c:'#ffd24a'})}
const rangeOf=tw=>TW[tw.k].r[tw.lv-1];
function upd(dt){
 const g=G;g.t+=dt;g.gh=Math.max(0,g.gh-dt);for(let i=0;i<3;i++)g.ck[i]=Math.max(0,g.ck[i]-dt);g.shake=Math.max(0,g.shake-dt*20);g.flash=Math.max(0,g.flash-dt*2.5);
 if(g.st=='cd'){g.cd-=dt;if(g.cd<=0)startWave()}
 else if(g.st=='wave'){g.sp-=dt;if(g.q.length&&g.sp<=0){spawn(g.q.shift());g.sp=Math.max(.35,.85-g.L*.01)}
  if(!g.q.length&&!g.en.length){const bn=15+5*g.w;g.score+=100*g.w;g.gold+=bn;sfx('ok');if(!g.end&&g.w>=g.tot){finish(true)}else{banner(t('clr',{g:bn}));g.st='cd';g.cd=5}}}
 for(const e of g.en){if(e.fz>0)e.fz-=dt;if(e.slT>0)e.slT-=dt;else e.sl=1;if(e.po>0){e.po-=dt;e.hp-=3*dt;if(e.hp<=0)die(e)}
  if(e.dead)continue;if(e.k==4)for(const o of g.en)if(o!==e&&!o.dead&&Math.hypot(o.x-e.x,o.y-e.y)<60)o.hp=Math.min(o.mhp,o.hp+4*dt);
  e.d+=(e.fz>0?0:e.sp*e.sl)*dt;const p=posAt(Math.min(e.d,PLEN));e.x=p[0];e.y=p[1];
  if(e.d>=PLEN){e.dead=true;g.lives-=e.k==5?5:1;g.flash=1;g.shake=6;sfx('fail');if(g.lives<=0){g.lives=0;finish(false)}}}
 g.en=g.en.filter(e=>!e.dead);
 for(const tw of g.tw){tw.cd-=dt;if(tw.cd>0)continue;const T=TW[tw.k],i=tw.lv-1,r=T.r[i];
  const tg=g.en.filter(e=>Math.hypot(e.x-tw.x,e.y-tw.y)<=r).sort((a,b)=>b.d-a.d);if(!tg.length)continue;tw.cd=T.i[i];
  if(tw.k==2){for(const e of tg){hit(e,T.d[i]);if(e.k!=3){e.sl=1-T.sl[i];e.slT=1.5}}g.fx.push({k:'rg',x:tw.x,y:tw.y,r:10,mr:r,l:1,c:'#7fd3ff'});continue}
  const n=tw.k==5?Math.min(3,tg.length):1;for(let j=0;j<n;j++){const cr=tw.k==4&&Math.random()<.2;g.pr.push({x:tw.x,y:tw.y-8,e:tg[j],tx:tg[j].x,ty:tg[j].y,k:tw.k,d:T.d[i]*(cr?2:1),cr,sp:tw.k==4?640:400,spl:T.sp?T.sp[i]:0,tr:[]})}}
 for(const p of g.pr){if(p.e&&!p.e.dead){p.tx=p.e.x;p.ty=p.e.y}p.tr.push([p.x,p.y]);if(p.tr.length>5)p.tr.shift();
  const dx=p.tx-p.x,dy=p.ty-p.y,dd=Math.hypot(dx,dy),st=p.sp*dt;
  if(dd<=st+4){p.done=true;const live=p.e&&!p.e.dead;
   if(p.spl){g.fx.push({k:'rg',x:p.tx,y:p.ty,r:6,mr:p.spl,l:1,c:'#ffd24a'});for(const e of g.en)if(Math.hypot(e.x-p.tx,e.y-p.ty)<=p.spl)hit(e,p.d);sfx('hit')}
   else if(live){hit(p.e,p.d,p.cr);if(p.k==5)p.e.po=2;sfx('hit')}}
  else{p.x+=dx/dd*st;p.y+=dy/dd*st}}
 g.pr=g.pr.filter(p=>!p.done);g.en=g.en.filter(e=>!e.dead)}
function updFx(dt){const g=G;for(const f of g.fx){if(f.k=='tx'){f.l-=dt*.9;f.y+=f.vy*dt}else if(f.k=='rg'){f.l-=dt*2.2;f.r+=(f.mr-f.r)*dt*7}else if(f.k=='mt'){f.l-=dt*1.6;if(f.l<.7&&!f.hit){f.hit=1;g.fx.push({k:'rg',x:f.x,y:f.y,r:6,mr:50,l:1,c:'#ff7a45'})}}else{f.l-=dt*1.4;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=(f.k=='cf'?220:150)*dt}}g.fx=g.fx.filter(f=>f.l>0)}
function finish(win){const g=G;g.over=true;g.st='over';let s=0;
 if(win){g.score+=g.lives*50;s=g.lives>=20?3:g.lives>=12?2:1;P.s[g.L]=Math.max(P.s[g.L]|0,s);P.u=Math.max(P.u,Math.min(50,g.L+1));sv();if(window.PlayMiniProgress)PlayMiniProgress.reportLevel('tower-defense',g.L);for(let i=0;i<90;i++)g.fx.push({k:'cf',x:rnd(0,480),y:rnd(-200,0),vx:rnd(-40,40),vy:rnd(20,120),l:rnd(1.5,3),c:['#ffd24a','#ff7a45','#9fcf8f','#fff'][i%4]})}
 g.s=s;g.nb=false;if(g.score>nb(BK)){LS.setItem(BK,g.score)}if(g.end&&g.score>nb(EK)){LS.setItem(EK,g.score);g.nb=true}
 sfx('settle');setTimeout(settle,win?900:600)}
function settle(){const g=G;if(!g||!g.over)return;let h=`<div class="fd-card"><h2>${g.end?t('endless'):g.s?t('win'):t('lose')}</h2>`;
 if(!g.end)h+=`<div class="fd-sts">${[1,2,3].map(i=>`<img src="images/ui/star${i<=g.s?'':'-empty'}.webp" alt="">`).join('')}</div>`;else h+=`<div>${t('ew')}: ${g.w}</div>`;
 h+=`<div class="fd-sc">${t('score')}: ${g.score}${g.nb?' · '+t('nb'):''}</div>`;
 if(!g.end&&g.s&&g.L<50)h+=`<button class="fd-btn fd-pri" data-a="next" type="button">${t('nxt')}</button>`;
 h+=`<button class="fd-btn ${!g.end&&g.s&&g.L<50?'fd-sec':'fd-pri'}" data-a="re" type="button">${t('replay')}</button><button class="fd-btn fd-sec" data-a="lv" type="button">${t('levels')}</button></div>`;
 const o=$('settle');o.innerHTML=h;o.hidden=false}
$('settle').addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(!a)return;sfx('tap');const k=a.dataset.a;if(k=='next')start(G.L+1,false);else if(k=='re')start(G.L,G.end);else toMap()});
function toMap(){sfx('back');G=null;stage.hidden=true;$('pause').hidden=true;$('settle').hidden=true;$('map').hidden=false;renderMap()}
// skills
const sk=$('sk');SKI.forEach((n,i)=>{const b=document.createElement('button');b.type='button';b.className='fd-sk';b.title=SN[LG][i]+' – '+SD[LG][i];b.innerHTML=`<img src="images/skills/${n}.webp" alt=""><i>${SKK[i]}</i><u></u>`;b.addEventListener('click',()=>cast(i));sk.appendChild(b)});
function cast(i){const g=G;if(!g||g.over||g.paused||stage.hidden||g.ck[i]>0)return;g.ck[i]=SKC[i];sfx('skill');
 if(i==0){for(const e of g.en)if(e.k!=3)e.fz=3;g.fx.push({k:'rg',x:240,y:480,r:10,mr:620,l:1.2,c:'#9fe3ff'})}
 else if(i==1){for(const e of g.en){g.fx.push({k:'mt',x:e.x,y:e.y,l:1});hit(e,120)}g.shake=8}
 else{g.gh=15;g.fx.push({k:'rg',x:240,y:480,r:10,mr:500,l:1.2,c:'#ffd24a'})}}
// popups
const pp=$('pp');let ppAt=0;
function closePP(){pp.hidden=true;pp.innerHTML='';if(G)G.sel=null}
function openBuild(c,r){const g=G;g.sel={k:'p',c,r,x:c*60+30,y:r*60+30,ti:0};ppAt=performance.now();pp.className='fd-pp '+(r<8?'bot':'top');pp.hidden=false;fillBuild();sfx('sel')}
function fillBuild(){const g=G;if(!g.sel||g.sel.k!='p')return;let h=`<h3>${t('build')}</h3>`;TW.forEach((T,i)=>{h+=`<button class="fd-row${g.gold<T.c?' no':''}" data-b="${i}" type="button"><span class="ic"><img src="images/towers/${T.img}.webp" alt=""></span><span class="tx"><b>${i+1}. ${TN[LG][i]}</b><i>${TD[LG][i]}</i></span><span class="pr"><img src="images/ui/coin.webp" alt="">${T.c}</span></button>`});pp.innerHTML=h}
function openTower(tw){const g=G;g.sel={k:'t',tw};ppAt=performance.now();pp.className='fd-pp '+(tw.y<480?'bot':'top');pp.hidden=false;fillTower();sfx('sel')}
function fillTower(){const g=G,tw=g.sel&&g.sel.tw;if(!tw)return;const T=TW[tw.k],mx=tw.lv>=3,uc=tw.lv==1?50:75,sl=Math.floor(tw.inv*.7);
 pp.innerHTML=`<h3>${TN[LG][tw.k]}</h3><div class="fd-dots">${[1,2,3].map(i=>`<span class="${i<=tw.lv?'f':''}"></span>`).join('')}</div><p class="fd-pd">${TD[LG][tw.k]}</p><div class="fd-two"><button class="fd-btn fd-pri${mx||g.gold<uc?' no':''}" data-u="1" type="button">${mx?t('max'):t('up')+' <img src="images/ui/coin.webp" alt="" style="width:1em;height:1em;vertical-align:-2px">'+uc}</button><button class="fd-btn fd-sec" data-s="1" type="button">${t('sell',{n:sl})}</button></div>`}
pp.addEventListener('click',e=>{if(performance.now()-ppAt<250)return;const g=G;if(!g||g.over)return;
 const b=e.target.closest('[data-b]');if(b&&g.sel&&g.sel.k=='p')return build(+b.dataset.b);
 const tw=g.sel&&g.sel.tw;if(!tw)return;
 if(e.target.closest('[data-u]')){const uc=tw.lv==1?50:75;if(tw.lv>=3||g.gold<uc){sfx('fail');return}g.gold-=uc;tw.inv+=uc;tw.lv++;sfx('ok');fillTower()}
 else if(e.target.closest('[data-s]')){g.gold+=Math.floor(tw.inv*.7);g.tw=g.tw.filter(x=>x!==tw);sfx('ok');closePP()}});
function build(i){const g=G,s=g.sel;if(!s||s.k!='p')return;if(g.tw.some(x=>x.c==s.c&&x.r==s.r))return;const T=TW[i];if(g.gold<T.c){sfx('fail');return}
 g.gold-=T.c;const tw={k:i,c:s.c,r:s.r,x:s.x,y:s.y,lv:1,inv:T.c,cd:0};g.tw.push(tw);sfx('ok');pp.hidden=true;pp.innerHTML='';g.sel={k:'t',tw,show:1}}
// input (bound to the whole stage)
function pt(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*480,(e.clientY-r.top)/r.height*960]}
stage.addEventListener('pointerdown',e=>{const g=G;if(!g||g.over||g.paused)return;if(e.target.closest('button,.fd-pp,.fd-ov'))return;
 const[x,y]=pt(e),c=Math.floor(x/60),r=Math.floor(y/60);if(x<0||y<0||x>=480||y>=960){closePP();return}
 const tw=g.tw.find(o=>o.c==c&&o.r==r);if(tw){openTower(tw);return}
 if(PLOTS.some(p=>p[0]==c&&p[1]==r)){openBuild(c,r);return}closePP()});
stage.addEventListener('pointermove',e=>{const g=G;if(!g)return;const[x,y]=pt(e);g.hv=[Math.floor(x/60),Math.floor(y/60)]});
function togglePause(){const g=G;if(!g||g.over)return;g.paused=!g.paused;$('pause').hidden=!g.paused;if(g.paused){closePP();$('p-t').textContent=t('pause')}sfx('tap')}
$('b-pause').addEventListener('click',togglePause);$('p-c').addEventListener('click',togglePause);
$('p-r').addEventListener('click',()=>{sfx('tap');start(G.L,G.end)});$('p-l').addEventListener('click',toMap);
$('p-m').addEventListener('click',()=>{sfx('tap');setAud(!mo,so)});$('p-s').addEventListener('click',()=>{setAud(mo,!so);sfx('tap')});
$('b-mute').addEventListener('click',()=>{const on=!(mo||so);setAud(on,on);sfx('tap')});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&!G.over&&!G.paused)togglePause()});
addEventListener('keydown',e=>{const g=G;if(!g||stage.hidden)return;const k=e.key.toLowerCase();
 if(k=='escape'){if(!pp.hidden)closePP();else togglePause()}else if(k=='p')togglePause();
 else if(g.paused||g.over)return;
 else if(k=='q')cast(0);else if(k=='w')cast(1);else if(k=='e')cast(2);
 else if(k>='1'&&k<='6'&&g.sel&&g.sel.k=='p'&&!pp.hidden)build(+k-1)});
// draw
function card(im,x,y,s){if(!im.complete||!im.naturalWidth)return;const r=s*.22;ctx.save();ctx.beginPath();ctx.roundRect(x-s/2,y-s/2,s,s,r);ctx.fillStyle='#fff';ctx.fill();ctx.shadowColor='transparent';ctx.beginPath();ctx.roundRect(x-s/2+2,y-s/2+2,s-4,s-4,r-2);ctx.clip();ctx.drawImage(im,x-s/2+2,y-s/2+2,s-4,s-4);ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(x-s/2,y-s/2+4,s,s*.16);ctx.restore()}
function range(x,y,r){ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle='rgba(255,201,51,.22)';ctx.fill();ctx.lineWidth=4;ctx.setLineDash([12,9]);ctx.strokeStyle='#ffb800';ctx.stroke();ctx.restore()}
function stroked(s,x,y,c,sz){ctx.font='900 '+sz+'px sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.lineJoin='round';ctx.strokeText(s,x,y);ctx.fillStyle=c;ctx.fillText(s,x,y)}
function draw(){const g=G,x=ctx;x.setTransform(Q,0,0,Q,0,0);x.clearRect(0,0,480,960);x.save();if(g.shake>0)x.translate(rnd(-g.shake,g.shake)*.5,rnd(-g.shake,g.shake)*.5);
 x.drawImage(bg,0,0,480,960);
 // sails
 x.save();x.translate(wx,132);x.rotate(g.t*.5);for(let i=0;i<4;i++){x.rotate(Math.PI/2);x.fillStyle='#fff';x.strokeStyle='#8c5a2b';x.lineWidth=2;x.fillRect(4,-7,34,14);x.strokeRect(4,-7,34,14)}x.fillStyle='#8c5a2b';x.beginPath();x.arc(0,0,6,0,7);x.fill();x.restore();
 // plots
 const occ=new Set(g.tw.map(o=>o.c+','+o.r));
 for(const[c,r]of PLOTS){if(occ.has(c+','+r))continue;const sel=g.sel&&g.sel.k=='p'&&g.sel.c==c&&g.sel.r==r,hv=g.hv&&g.hv[0]==c&&g.hv[1]==r;x.beginPath();x.roundRect(c*60+9,r*60+9,42,42,10);x.fillStyle=sel||hv?'rgba(255,210,74,.5)':'rgba(255,255,255,.14)';x.fill();x.lineWidth=2.5;x.setLineDash([6,5]);x.strokeStyle=sel||hv?'#ffb800':'rgba(255,255,255,.7)';x.stroke();x.setLineDash([])}
 if(g.sel){if(g.sel.k=='p')range(g.sel.x,g.sel.y,TW[g.sel.ti].r[0]);else if(g.sel.tw)range(g.sel.tw.x,g.sel.tw.y,rangeOf(g.sel.tw))}
 for(const tw of g.tw){card(TI[tw.k],tw.x,tw.y,48);for(let i=0;i<tw.lv;i++)stroked('★',tw.x+(i-(tw.lv-1)/2)*13,tw.y-28,'#ffc933',14)}
 for(const e of g.en.slice().sort((a,b)=>a.y-b.y)){const b=e.k==5,s=b?64:38,by=e.y+Math.sin(g.t*8+e.id)*2;card(EI[e.k],e.x,by,s);
  if(e.fz>0){x.fillStyle='rgba(150,220,255,.55)';x.beginPath();x.roundRect(e.x-s/2,by-s/2,s,s,s*.22);x.fill()}else if(e.po>0){x.fillStyle='rgba(70,200,80,.4)';x.beginPath();x.roundRect(e.x-s/2,by-s/2,s,s,s*.22);x.fill()}
  if(e.slT>0&&e.sl<1){x.strokeStyle='#4aa8ff';x.lineWidth=3;x.beginPath();x.arc(e.x,by,s/2+3,0,7);x.stroke()}
  const f=e.hp/e.mhp,h=b?7:4;x.fillStyle='rgba(0,0,0,.35)';x.fillRect(e.x-s/2,by-s/2-9,s,h);x.fillStyle=f>.5?'#4fb84f':f>.25?'#f2a33a':'#e0443b';x.fillRect(e.x-s/2,by-s/2-9,s*Math.max(0,f),h)}
 for(const p of g.pr){x.lineCap='round';p.tr.forEach((q,i)=>{x.strokeStyle='rgba(255,255,255,'+(i/6)+')';x.lineWidth=3;x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(i<p.tr.length-1?p.tr[i+1][0]:p.x,i<p.tr.length-1?p.tr[i+1][1]:p.y);x.stroke()});
  x.fillStyle=['#8c5a2b','#ffd24a','#fff','#6b4a1b','#d6336c','#ffc933'][p.k];x.beginPath();x.arc(p.x,p.y,p.k==1?6:p.k==4?5:4,0,7);x.fill();if(p.k==5){x.fillStyle='#222';x.fillRect(p.x-1,p.y-4,2,8)}}
 for(const f of g.fx){x.globalAlpha=Math.min(1,f.l);if(f.k=='tx')stroked(f.s,f.x,f.y,f.c,f.sz);
  else if(f.k=='rg'){x.lineWidth=5;x.strokeStyle=f.c;x.beginPath();x.arc(f.x,f.y,f.r,0,7);x.stroke();x.fillStyle=f.c;x.globalAlpha=Math.min(1,f.l)*.18;x.fill()}
  else if(f.k=='mt'){const u=Math.max(0,(f.l-.7)/.3);x.strokeStyle='#ff9a3c';x.lineWidth=6;x.beginPath();x.moveTo(f.x+90*u,f.y-260*u);x.lineTo(f.x+90*u-18,f.y-260*u-50);x.stroke();x.fillStyle='#ff5a2b';x.beginPath();x.arc(f.x+90*u,f.y-260*u,9,0,7);x.fill()}
  else{x.fillStyle=f.c;x.fillRect(f.x,f.y,6,6)}}
 x.globalAlpha=1;
 if(g.gh>0){x.strokeStyle='rgba(255,201,51,'+(.35+.15*Math.sin(g.t*6))+')';x.lineWidth=14;x.strokeRect(0,0,480,960)}
 x.restore();if(g.flash>0){x.fillStyle='rgba(224,69,59,'+g.flash*.3+')';x.fillRect(0,0,480,960)}}
function hud(){const g=G;$('h-gold').textContent=g.gold;if(g.gold!==g.lg){g.lg=g.gold;if(!pp.hidden)g.sel&&g.sel.k=='p'?fillBuild():fillTower()}
 $('h-lives').textContent=g.lives;
 const wv=LG=='zh'?`第 ${g.w||1}${g.end?'':'/'+g.tot} 波`:`${t('wave')} ${g.w||1}${g.end?'':'/'+g.tot}`;
 $('h-info').textContent='· '+wv+' · '+t('defeated')+' '+g.kills+(g.st=='cd'?' · '+t('next',{n:Math.ceil(g.cd)}):'');
 [...sk.children].forEach((b,i)=>{const c=g.ck[i],on=i==2&&g.gh>0;b.classList.toggle('cd',c>0);b.classList.toggle('on',on);b.querySelector('u').textContent=c>0?Math.ceil(c):''});}
let last=0;
function loop(ts){requestAnimationFrame(loop);if(!G||stage.hidden){last=ts;return}const dt=Math.min(.05,(ts-last)/1000||0);last=ts;
 if(!G.paused){if(!G.over)upd(dt);updFx(dt)}draw();hud()}
$('p-t').textContent=t('pause');$('p-c').textContent=t('cont');$('p-r').textContent=t('restart');$('p-l').textContent=t('levels');document.documentElement.lang=LG;document.title=LG=='zh'?'农场塔防 – PlayMini':'Farm Defense – PlayMini';
audUI();renderMap();requestAnimationFrame(loop);
})();
