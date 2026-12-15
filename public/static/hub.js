// 安卓第十站 hub 前端：语言切换、登录状态、游戏预览（数据来自 /games.json，不编造）。
(function () {
  'use strict';
  var ZH = {
    nav_games: '游戏', nav_tools: '工具', nav_cve: '漏洞库', nav_apps: '应用',
    login: '登录', search_ph: '搜游戏、工具、漏洞…', search_btn: '搜索',
    hero_title: 'Android 玩、工具、安全、应用，一站搞定',
    hero_sub: '安卓第十站是 droid10 的 Android 总站：41 款免费休闲游戏、Android 屏幕与 DPI 工具、6657 条 CVE 漏洞库、Android 应用系列。',
    modules_title: '先去哪里', modules_sub: '四个模块，都在本站子目录下',
    games_card: '41 款免费休闲游戏，手机电脑都能玩',
    tools_card: 'Android 屏幕密度、DPI 与分辨率工具',
    cve_card: 'Android 安全公告漏洞库，6657 条，2015-08 至今',
    apps_card: 'Android 应用系列，APK 下载',
    go: '进去看看 →',
    games_title: '热门游戏', games_sub: '先玩这几款，全部 41 款在游戏列表里',
    all_games: '全部 41 款游戏 →',
    tools_title: '工具', tools_sub: '算得快，不上传任何东西',
    cve_title: '漏洞库', cve_sub: '只列公开的已知漏洞，不挖 0day',
    apps_title: '应用', apps_sub: '第一款是音乐 App',
    faq_title: '常见问题',
    faq_q1: '安卓第十站是什么？', faq_a1: '安卓第十站（droid10）是 Android 总站：游戏、工具、漏洞库和应用都收在本站的子目录下，不用再记多个子域名。',
    faq_q2: '玩游戏要登录吗？', faq_a2: '不用。游客可以直接玩；登录后可以跨设备同步关卡进度和分数。',
    faq_q3: '漏洞库里的数据从哪来？', faq_a3: '来自 Android 官方每月安全公告（ASB）、OSV 与 NVD 的公开数据，共 6657 条，覆盖 2015-08 至今的 131 个月。',
    faq_q4: '这里的账号和 AI智子通用吗？', faq_a4: '不通用。droid10 与 aizhizi（AI智子）是两个独立站点，账号各自注册、互不关联；新站上线后，旧账号需要重新注册。',
    foot_note: '游戏、工具、漏洞库、应用都在本站子目录下。',
    load_fail: '游戏列表暂时加载不出来，点下面进游戏列表看看。'
  };
  var EN = {
    nav_games: 'Games', nav_tools: 'Tools', nav_cve: 'CVE Library', nav_apps: 'Apps',
    login: 'Sign in', search_ph: 'Search games, tools, CVEs…', search_btn: 'Search',
    hero_title: 'Play, tools, security and apps for Android — in one place',
    hero_sub: 'droid10 is the Android hub: 41 free casual games, Android screen and DPI tools, a 6,657-entry CVE library, and an Android app series.',
    modules_title: 'Where to first', modules_sub: 'Four sections, all under this domain',
    games_card: '41 free casual games, for phone and PC',
    tools_card: 'Android screen density, DPI and resolution tools',
    cve_card: 'Android security bulletin CVE library, 6,657 entries since 2015-08',
    apps_card: 'Android app series with APK downloads',
    go: 'Open →',
    games_title: 'Popular games', games_sub: 'Start with these; all 41 games are in the list',
    all_games: 'All 41 games →',
    tools_title: 'Tools', tools_sub: 'Fast, and nothing is uploaded',
    cve_title: 'CVE Library', cve_sub: 'Public known vulnerabilities only — no 0days',
    apps_title: 'Apps', apps_sub: 'The first app is Music',
    faq_title: 'FAQ',
    faq_q1: 'What is droid10?', faq_a1: 'droid10 is the Android hub: games, tools, the CVE library and apps all live in subdirectories here, so there is no need to remember several subdomains.',
    faq_q2: 'Do I need to sign in to play?', faq_a2: 'No. Guests can play right away; signing in syncs level progress and scores across devices.',
    faq_q3: 'Where does the CVE data come from?', faq_a3: 'Public data from the Android Security Bulletin (ASB), OSV and NVD: 6,657 entries across 131 months, from 2015-08 to today.',
    faq_q4: 'Does this account work on aizhizi?', faq_a4: 'No. droid10 and aizhizi (AI智子) are separate sites with separate accounts; after the new site launches, old accounts need to register again.',
    foot_note: 'Games, tools, the CVE library and apps all live in subdirectories here.',
    load_fail: 'The game list did not load. Open the games list below.'
  };
  var lang = 'zh';
  try { var s = localStorage.getItem('droid10_lang'); if (s === 'en' || s === 'zh') lang = s; } catch (e) {}
  var q = new URLSearchParams(location.search).get('lang');
  if (q === 'en' || q === 'zh') { lang = q; try { localStorage.setItem('droid10_lang', lang); } catch (e) {} }
  function t(k) { var d = lang === 'en' ? EN : ZH; return d[k] !== undefined ? d[k] : ZH[k]; }
  function applyLang() {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    document.querySelectorAll('[data-i]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i')); });
    document.querySelectorAll('[data-i-ph]').forEach(function (el) { el.setAttribute('placeholder', t(el.getAttribute('data-i-ph'))); });
    var h = document.querySelector('[data-i-title]'); if (h) document.title = t(h.getAttribute('data-i-title'));
  }
  var langBtn = document.getElementById('lang');
  if (langBtn) langBtn.addEventListener('click', function () {
    lang = lang === 'zh' ? 'en' : 'zh';
    try { localStorage.setItem('droid10_lang', lang); } catch (e) {}
    applyLang();
  });
  var hamb = document.getElementById('hamb');
  if (hamb) hamb.addEventListener('click', function () {
    var nav = document.getElementById('nav'); if (nav) nav.classList.toggle('open');
  });
  // 登录状态：只显示名字（username 或邮箱 @ 前缀），不显示“你好，”
  fetch('/api/auth/me', { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    if (!d || !d.user) return;
    var btn = document.getElementById('login-btn'); if (!btn) return;
    var u = d.user.username || (d.user.email || '').split('@')[0];
    btn.textContent = u; btn.href = '/login';
  }).catch(function () {});
  // 搜索：游戏列表页按 ?q= 过滤
  var sf = document.getElementById('search-form');
  if (sf) sf.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = (document.getElementById('search-input') || {}).value || '';
    location.href = '/games' + (v.trim() ? '?q=' + encodeURIComponent(v.trim()) : '');
  });
  // 游戏预览：取 /games.json 的前 12 款（真实数据）
  var grid = document.getElementById('games-preview');
  if (grid) {
    fetch('/games.json', { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (list) {
      if (!Array.isArray(list) || !list.length) throw new Error('empty');
      grid.innerHTML = '';
      list.slice(0, 12).forEach(function (g) {
        var a = document.createElement('a');
        a.className = 'game-card'; a.href = '/games/' + g.slug + '/';
        // origin images live at /images/<file> on the games origin; /images/* is proxied
        var img = g.image ? ('/images/' + g.image.split('/').pop()) : '';
        a.innerHTML = '<img loading="lazy" alt="" src="' + img + '"><div class="g-body"><span class="cat">' + (g.category || '') + '</span><h3></h3><p></p></div>';
        a.querySelector('h3').textContent = g.title || g.slug;
        a.querySelector('p').textContent = g.description || '';
        grid.appendChild(a);
      });
    }).catch(function () {
      grid.innerHTML = '<p class="notice">' + t('load_fail') + '</p>';
    });
  }
  applyLang();
})();
