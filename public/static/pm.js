/* droid10 hub — language, drawer, game cards from /games.json, search/filter. */
(function(){
'use strict';
var KEY='droid10_lang';
var T={
zh:{
'title.home':'droid10 安卓第十站 · Android 游戏、工具、下载、安全',
'desc.home':'安卓第十站（droid10）是 Android 总站：{n} 款免费休闲游戏、Android 屏幕与 DPI 工具、6657 条 CVE 漏洞库。',
'og.home':'安卓第十站 · Android 游戏、工具、安全，一站搞定',
'ogd.home':'{n} 款免费休闲游戏、Android 屏幕与 DPI 工具、6657 条 CVE 漏洞库。',
'title.games':'游戏 · {n} 款免费休闲小游戏 · droid10 安卓第十站',
'desc.games':'安卓第十站游戏列表：{n} 款免费休闲游戏——贪吃蛇、2048、扫雷、吃豆人、推箱子、21 点等，无需下载，手机和电脑都能玩。',
'og.games':'游戏 · 安卓第十站',
'ogd.games':'{n} 款免费浏览器小游戏，手机和电脑都能玩，无需下载。',
'nav.home':'首页','nav.games':'游戏','nav.tools':'工具','nav.cve':'漏洞库','nav.login':'登录','nav.new':'最新',
'cat.Arcade':'街机','cat.Puzzle':'益智','cat.Strategy':'策略','cat.Memory':'记忆','cat.Word':'文字','cat.Card':'卡牌','cat.Racing':'竞速','cat.Sports':'体育','cat.Music':'音乐',
'search.ph':'搜索游戏，例如 snake、puzzle…','aria.search':'搜索游戏','aria.menu':'打开菜单','aria.close':'关闭菜单','aria.nav':'主菜单',
'toggle':'EN','signin':'登录',
'hero.h1':'Android 游戏、工具、安全，一站搞定',
'hero.p':'{n} 款免费小游戏、屏幕 DPI 工具、6657 条 CVE 漏洞库，都在安卓第十站。',
'hero.btn':'搜索',
'hot':'热门游戏','all':'全部 {n} 款 →','open':'打开 →',
'tools.h':'工具','tools.more':'全部工具 →',
'tools.1t':'屏幕密度查询','tools.1d':'按机型查 DPI 与分辨率，含 Pixel、Galaxy、OnePlus、Redmi 等。',
'tools.2t':'dp / px 换算','tools.2d':'dp、px、sp 互换，调 UI 时直接算。',
'tools.3t':'密度档位换算','tools.3d':'ldpi 到 xxxhdpi 档位换算，另有宽高比工具。',
 'tools.6t':'下载中心','tools.6d':'Android Studio、SDK、Gradle、OpenJDK、scrcpy 等 16 款开发工具最新版，Linux 与 Windows 官方链接。','nav.downloads':'下载','nav.about':'关于','tools.5t':'手机体检中心','tools.5d':'麦克风、摄像头、坏点、触摸屏、电池等 12 项硬件测试，浏览器里直接测。',
 'tools.7t':'我是什么手机','tools.7d':'浏览器直接识别手机型号、屏幕尺寸、分辨率与系统信息。','tools.4t':'Aspect Ratio 宽高比计算器','tools.4d':'把分辨率化简成宽高比，对照常见手机、平板屏幕形状。',
'cve.h':'漏洞库','cve.more':'进入漏洞库 →',
'cve.1t':'按月份浏览','cve.1d':'Android 安全公告 2015-08 至今，共 131 个月、6657 条。',
'cve.2t':'按严重程度筛选','cve.2d':'从严重到低危，快速找出需要优先处理的漏洞。',
'cve.3t':'按编号或关键词搜索','cve.3d':'输入 CVE 编号或组件名，直接看到修复补丁级别。',
'faq.h':'常见问题',
'faq.q1':'安卓第十站是什么？','faq.a1':'安卓第十站（droid10）是 Android 总站：游戏、工具和漏洞库都收在本站的子目录下，不用再记多个子域名。',
'faq.q2':'玩游戏要登录吗？','faq.a2':'不用。游客可以直接玩；登录后可以跨设备同步关卡进度和分数。',
'faq.q3':'漏洞库里的数据从哪来？','faq.a3':'来自 Android 官方每月安全公告（ASB）、OSV 与 NVD 的公开数据，共 6657 条，覆盖 2015-08 至今的 131 个月。',
'games.all':'全部游戏','games.new':'最新游戏','empty':'没有找到匹配的游戏，换个关键词试试。',
'footer.text':'人人免费、安全、快乐用好手机',
},
en:{
'title.home':'droid10 — Android Games, Tools & Security in One Place',
'desc.home':'droid10: {n} free casual games, Android screen & DPI tools, and a 6,657-entry CVE database.',
'og.home':'droid10 — Games, Tools & Security',
'ogd.home':'{n} free casual games, Android screen & DPI tools, and a 6,657-entry CVE database.',
'title.games':'Games — {n} Free Casual Games — droid10',
'desc.games':'Play {n} free casual games in your browser — Snake, 2048, Minesweeper, Pac-Man, Sokoban, Blackjack and more. No downloads, works on phone and PC.',
'og.games':'Games — droid10',
'ogd.games':'{n} free browser games, playable on phone and PC. No downloads.',
'nav.home':'Home','nav.games':'Games','nav.tools':'Tools','nav.cve':'CVE','nav.login':'Sign in','nav.new':'New',
'cat.Arcade':'Arcade','cat.Puzzle':'Puzzle','cat.Strategy':'Strategy','cat.Memory':'Memory','cat.Word':'Word','cat.Card':'Card','cat.Racing':'Racing','cat.Sports':'Sports','cat.Music':'Music',
'search.ph':'Search games, e.g. snake, puzzle…','aria.search':'Search games','aria.menu':'Open menu','aria.close':'Close menu','aria.nav':'Main menu',
'toggle':'中文','signin':'Sign in',
'hero.h1':'Android games, tools & security in one place',
'hero.p':'{n} free games, screen DPI tools and a 6,657-entry CVE database — all at droid10.',
'hero.btn':'Search',
'hot':'Popular games','all':'All {n} games →','open':'Open →',
'tools.h':'Tools','tools.more':'All tools →',
'tools.1t':'Screen density lookup','tools.1d':'Find DPI and resolution by model: Pixel, Galaxy, OnePlus, Redmi and more.',
'tools.2t':'dp / px converter','tools.2d':'Convert between dp, px and sp while tuning your UI.',
'tools.3t':'Density bucket converter','tools.3d':'ldpi to xxxhdpi bucket conversion, plus an aspect-ratio tool.',
 'tools.6t':'Downloads','tools.6d':'Latest Android Studio, SDK, Gradle, OpenJDK, scrcpy and 11 more dev tools for Linux and Windows, official links.','nav.downloads':'Downloads','nav.about':'About','tools.5t':'Phone Test Center','tools.5d':'12 hardware tests in your browser: microphone, camera, dead pixels, touchscreen, battery and more.',
 'tools.7t':'What is my phone','tools.7d':'Identify your phone model, screen size, resolution and system info in the browser.','tools.4t':'Aspect Ratio calculator','tools.4d':'Simplify any resolution to its aspect ratio and compare common phone and tablet shapes.',
'cve.h':'CVE database','cve.more':'Open CVE database →',
'cve.1t':'Browse by month','cve.1d':'Android security bulletins from 2015-08 to today: 131 months, 6,657 entries.',
'cve.2t':'Filter by severity','cve.2d':'From critical to low, spot the issues that need attention first.',
'cve.3t':'Search by ID or keyword','cve.3d':'Enter a CVE ID or component name and see the patch level right away.',
'faq.h':'FAQ',
'faq.q1':'What is droid10?','faq.a1':'droid10 is the main hub for Android: games, tools and the CVE database all live under one domain, so there are no extra subdomains to remember.',
'faq.q2':'Do I need to sign in to play?','faq.a2':'No. Guests can play right away; signing in syncs your level progress and scores across devices.',
'faq.q3':'Where does the CVE data come from?','faq.a3':'Public data from the monthly Android Security Bulletins (ASB), OSV and NVD: 6,657 entries covering 131 months since 2015-08.',
'games.all':'All games','games.new':'New games','empty':'No games match that search. Try another word.',
'footer.text':'Everyone uses their phone free, safe, and happy',
}};
var page=document.body.getAttribute('data-page')||'home';
/* 游戏卡片数据来自 /games.json（静态配置，含 title_zh/category_zh）：
   首页只显示最新 8 款（上新挤掉最前面一款），游戏页显示全部；
   标题与分类按当前语言取，切换语言时重渲染。加新游戏只改 games.json，
   不再改 HTML/pm.js。 */
var GAMES=null,gameCount=null,cards=[];
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function fmt(v){return v==null?v:String(v).replace('{n}',gameCount==null?'{n}':gameCount);}
function hasN(v){return typeof v==='string'&&v.indexOf('{n}')>=0;}
function catName(cat){
  if(lang==='zh'&&GAMES){for(var i=0;i<GAMES.length;i++)if(GAMES[i].category===cat&&GAMES[i].category_zh)return GAMES[i].category_zh;}
  return T[lang]['cat.'+cat]||cat;
}
function cardHTML(g){
  var title=lang==='zh'?(g.title_zh||g.title):g.title;
  var cat=lang==='zh'?(g.category_zh||g.category):g.category;
  var q=(g.title+' '+g.slug+' '+g.category+' '+(g.title_zh||'')+' '+(g.category_zh||'')).toLowerCase();
  return '<a class="pm-card" href="/games/'+esc(g.slug)+'/" data-cat="'+esc(g.category)+'" data-new="'+(g.is_new?'1':'0')+'" data-q="'+esc(q)+'">'
    +'<img src="/'+esc(g.image)+'" alt="'+esc(g.title)+'" width="480" height="270" loading="lazy" decoding="async">'
    +'<div class="pm-card-body"><h3>'+esc(title)+'</h3><div class="pm-meta"><span class="pm-cat">'+esc(cat)+'</span>'
    +(g.is_new?'<span class="pm-badge">NEW</span>':'')+'</div></div></a>';
}
function renderGames(){
  var grid=document.getElementById('grid'); if(!grid||!GAMES)return;
  var list=page==='home'?GAMES.slice(-8):GAMES;
  grid.innerHTML=list.map(cardHTML).join('');
  cards=[].slice.call(grid.querySelectorAll('.pm-card'));
  if(page==='games')filter();
}
function loadGames(){
  fetch('/games.json',{credentials:'same-origin'}).then(function(r){return r.json();}).then(function(list){
    GAMES=Array.isArray(list)?list:(list.games||[]);
    gameCount=GAMES.length;
    renderGames();
    applyLang();
  }).catch(function(){/* games.json 拉不到就保持空网格，不报错 */});
}
function qs(){try{return new URLSearchParams(location.search);}catch(e){return {get:function(){return null;}};}}
function getLang(){
  var p=qs().get('lang'); if(p==='en'||p==='zh')return p;
  try{var v=localStorage.getItem(KEY); if(v==='zh'||v==='en')return v;}catch(e){}
  /* 游戏页读的是 playmini_lang（原游戏站的 key）：本站没存过语言时跟它走，否则游戏页收不到切换。 */
  try{var g=localStorage.getItem('playmini_lang'); if(g==='zh'||g==='en')return g;}catch(e){}
  return (navigator.language||'zh').toLowerCase().indexOf('zh')===0?'zh':'en';
}
/* 切换时两个 key 一起写：本站 UI 读 droid10_lang，代理过来的游戏页读 playmini_lang。 */
function setLang(l){try{localStorage.setItem(KEY,l);localStorage.setItem('playmini_lang',l);}catch(e){}}
var lang=getLang();
setLang(lang);
function meta(sel,val){var m=document.querySelector(sel);if(m)m.setAttribute('content',val);}
function applyLang(){
  var d=T[lang],i,k,els;
  document.documentElement.lang=lang==='zh'?'zh-CN':'en';
  var tt=d['title.'+page]; if(!(hasN(tt)&&gameCount==null))document.title=fmt(tt);
  function setMeta(sel,key){var v=d[key]; if(hasN(v)&&gameCount==null)return; meta(sel,fmt(v));}
  setMeta('meta[name="description"]','desc.'+page);
  setMeta('meta[property="og:title"]','og.'+page); setMeta('meta[property="og:description"]','ogd.'+page);
  setMeta('meta[name="twitter:title"]','og.'+page); setMeta('meta[name="twitter:description"]','ogd.'+page);
  meta('meta[property="og:locale"]',lang==='zh'?'zh_CN':'en_US');
  els=document.querySelectorAll('[data-i18n]');
  for(i=0;i<els.length;i++){k=els[i].getAttribute('data-i18n'); if(d[k]!==undefined&&!(hasN(d[k])&&gameCount==null))els[i].textContent=fmt(d[k]);}
  els=document.querySelectorAll('[data-i18n-placeholder]');
  for(i=0;i<els.length;i++){k=els[i].getAttribute('data-i18n-placeholder'); if(d[k]!==undefined)els[i].setAttribute('placeholder',d[k]);}
  els=document.querySelectorAll('[data-i18n-aria]');
  for(i=0;i<els.length;i++){k=els[i].getAttribute('data-i18n-aria'); if(d[k]!==undefined)els[i].setAttribute('aria-label',d[k]);}
  var b=document.getElementById('lang-toggle'); if(b)b.textContent=d.toggle;
  var logos=document.querySelectorAll('.pm-logo');
  for(i=0;i<logos.length;i++){if(lang==='en')logos[i].textContent='droid10';else logos[i].innerHTML='安卓<span>第十站</span>';}
  renderGames();
}
/* drawer */
var side=document.getElementById('side'),ov=document.getElementById('overlay'),burger=document.getElementById('burger'),closeB=document.getElementById('close');
function drawer(open){
  if(!side)return;
  side.classList.toggle('open',open); ov.classList.toggle('open',open);
  document.body.classList.toggle('nav-open',open);
  if(burger)burger.setAttribute('aria-expanded',open?'true':'false');
  if(open&&closeB)closeB.focus(); else if(!open&&burger&&burger.offsetParent!==null)burger.focus();
}
if(burger)burger.addEventListener('click',function(){drawer(true);});
if(closeB)closeB.addEventListener('click',function(){drawer(false);});
if(ov)ov.addEventListener('click',function(){drawer(false);});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&side&&side.classList.contains('open'))drawer(false);});
if(side)side.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a');if(a&&page==='games'&&a.getAttribute('href').indexOf('/games')===0&&location.pathname.replace(/\/$/,'')==='/games'){drawer(false);}});
/* language button */
var lb=document.getElementById('lang-toggle');
if(lb)lb.addEventListener('click',function(){lang=lang==='zh'?'en':'zh';setLang(lang);applyLang();
try{localStorage.setItem('playmini_lang_changed_at',String(Date.now()));}catch(e){}
/* 手动切换要写回服务端，否则游戏页 auth.js 按服务端旧值同步回来、与本地打架循环刷新。没登录时接口返回未登录，忽略。 */
try{fetch('/api/language',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({lang:lang})}).catch(function(){});}catch(e){}
/* 切换后把地址栏的 ?lang= 也改成新语言：否则带 ?lang=zh 的地址一刷新就按参数翻回中文，像切换没生效。 */
try{var u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u.toString());}catch(e){}});
/* search */
function goSearch(v){v=(v||'').trim();location.href='/games'+(v?'?q='+encodeURIComponent(v):'');}
var sideSearch=document.getElementById('search'),heroForm=document.getElementById('hero-form'),heroInput=document.getElementById('hero-search');
if(page==='home'){
  if(sideSearch)sideSearch.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();goSearch(sideSearch.value);}});
  if(heroForm)heroForm.addEventListener('submit',function(e){e.preventDefault();goSearch(heroInput.value);});
}
/* games filter (cards rendered from /games.json; JS shows/hides) */
function filter(){
  if(page!=='games')return;
  var p=qs(),cat=p.get('category')||'',isNew=p.get('new')==='1',q=(sideSearch?sideSearch.value:(p.get('q')||'')).trim().toLowerCase();
  var n=0,d=T[lang];
  cards.forEach(function(c){
    var ok=(!cat||c.getAttribute('data-cat')===cat)&&(!isNew||c.getAttribute('data-new')==='1')&&(!q||c.getAttribute('data-q').indexOf(q)>=0||(d['cat.'+c.getAttribute('data-cat')]||'').indexOf(q)>=0);
    c.hidden=!ok; if(ok)n++;
  });
  var name=document.getElementById('pm-name'),cnt=document.getElementById('pm-count'),em=document.getElementById('empty');
  if(name)name.textContent=cat?catName(cat):(isNew?d['games.new']:d['games.all']);
  if(cnt)cnt.textContent=n;
  if(em)em.hidden=n>0;
  var key=cat||(isNew?'new':'games'),items=document.querySelectorAll('.pm-nav-item');
  [].forEach.call(items,function(a){var on=a.getAttribute('data-nav')===key;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
}
if(page==='games'&&sideSearch){
  var q0=qs().get('q');if(q0)sideSearch.value=q0;
  sideSearch.addEventListener('input',filter);
  sideSearch.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();drawer(false);filter();}});
}
/* 顶栏登录态：查一次 /api/auth/me（Cookie 同站带上），已登录就把“登录”换成名字
   （显示名，没有就取邮箱 @ 前缀），点名字进 /login 改名/退出；未登录或接口失败
   就保持“登录”。失败时不报错、不改页面。 */
function displayName(u){if(!u)return '';if(u.username)return u.username;var e=u.email||'';var i=e.indexOf('@');return i>0?e.slice(0,i):e;}
function stampLoginLinks(){
  // 登录入口带上回跳地址：从哪页点“登录”，登完就回哪页（用户 2026-12-11 10:24 纠正：
  // 不是一律回首页）。next 由登录页 nextPath() 校验，只认站内路径。
  var n='/login?next='+encodeURIComponent(location.pathname+location.search);
  document.querySelectorAll('a[href="/login"]').forEach(function(a){a.href=n;});
}
function updateAuth(){
  var area=document.querySelector('.auth-area');if(!area)return;
  var link=area.querySelector('.pm-signin');if(!link)return;
  stampLoginLinks();
  fetch('/api/auth/me',{credentials:'same-origin'}).then(function(r){
    if(!r.ok)return null;return r.json();
  }).then(function(d){
    var u=d&&d.user;if(!u)return;
    var a=document.createElement('a');a.className='auth-greeting';a.href='/login';a.textContent=displayName(u);
    area.replaceChild(a,link);
    stampLoginLinks();
  }).catch(function(){/* keep Sign in */});
}
applyLang();
loadGames();
updateAuth();
})();
