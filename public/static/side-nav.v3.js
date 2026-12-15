// 工具/机型/指南页（Next.js 构建产物）侧边栏顶部统一导航：
// 首页 / 游戏 / 工具 / 漏洞库 / 登录 + 分割线，下面保留原有详细分类。
// 由 functions/_middleware.js 注入到 /tools/、/devices/、/guides/ 的 HTML；
// 样式复用构建产物已有的 .nav-link / .nav-icon-spacer，与原侧边栏保持一致。
// 不改构建产物的 DOM 结构与 URL，避免 React 注水失败；等 React 挂载后插入。
(function () {
  'use strict';
  function lang() {
    try {
      var v = localStorage.getItem('droid10_lang') || localStorage.getItem('playmini_lang');
      if (v === 'zh' || v === 'en') return v;
    } catch (e) { /* localStorage 不可用时按浏览器语言 */ }
    return /^zh/i.test(navigator.language || '') ? 'zh' : 'en';
  }
  var L = lang() === 'zh'
    ? ['首页', '游戏', '工具', '漏洞库', '登录']
    : ['Home', 'Games', 'Tools', 'CVE', 'Sign in'];
  var HREFS = ['/', '/games', '/tools', '/cve', '/login'];
  var ICONS = ['home', 'games', 'tools', 'cve', 'login'];
  function icon(name) {
    var img = document.createElement('img');
    img.src = '/assets/droidtools-icon-' + name + '.png';
    img.alt = '';
    img.width = 26;
    img.height = 26;
    img.className = 'nav-icon';
    return img;
  }
  // 原详细分类里：去掉与顶部重复的 Home，给 Devices / Guides 补图标
  // （与已有四个工具图标同风格），末尾加手机体检中心入口，其余不动。
  function fixDetailNav(nav) {
    nav.querySelectorAll('a').forEach(function (a) {
      var href = a.getAttribute('href');
      if (href === '/') { a.remove(); return; }
      var name = href === '/devices/' ? 'devices' : href === '/guides/' ? 'guides' : null;
      if (!name || a.querySelector('img')) return;
      var sp = a.querySelector('.nav-icon-spacer');
      if (sp) sp.replaceWith(icon(name));
      else a.insertBefore(icon(name), a.firstChild);
    });
    if (!nav.querySelector('a[href="/tests/"]')) {
      var a = document.createElement('a');
      a.href = '/tests/';
      a.className = 'nav-link';
      a.appendChild(icon('tests'));
      a.appendChild(document.createTextNode(
        lang() === 'zh' ? '手机体检中心' : 'Phone Tests'));
      nav.appendChild(a);
    }
  }
  function insert() {
    var aside = document.getElementById('site-nav');
    if (!aside || document.getElementById('hub-side-top')) return !!aside;
    var nav = aside.querySelector('nav');
    if (!nav) return false;
    fixDetailNav(nav);
    var wrap = document.createElement('div');
    wrap.id = 'hub-side-top';
    var top = document.createElement('nav');
    top.setAttribute('aria-label', 'Site');
    top.className = 'flex flex-col gap-1';
    HREFS.forEach(function (href, i) {
      var a = document.createElement('a');
      a.href = href;
      a.className = 'nav-link';
      if (href === '/tools') a.setAttribute('aria-current', 'page');
      a.appendChild(icon(ICONS[i]));
      a.appendChild(document.createTextNode(L[i]));
      top.appendChild(a);
    });
    var sep = document.createElement('div');
    sep.setAttribute('aria-hidden', 'true');
    sep.style.cssText = 'border-top:1px solid var(--line);margin-top:1.25rem';
    wrap.appendChild(top);
    wrap.appendChild(sep);
    aside.insertBefore(wrap, nav);
    return true;
  }
  // React 注水可能重渲染侧边栏并冲掉插入节点：先插一次，再观察 5 秒，
  // 发现被冲掉就补插；5 秒后停止观察（此后侧边栏不再重渲染）。
  insert();
  var mo = new MutationObserver(function () {
    if (!document.getElementById('hub-side-top')) insert();
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });
  setTimeout(function () { mo.disconnect(); insert(); }, 5000);
})();
