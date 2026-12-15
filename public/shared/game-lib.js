/* droid10 游戏共享库 v1（2026-12-15）：新游戏与改版游戏统一用这一份，
   不再每款各写语言/存档/音频/暂停/登录态样板。存量游戏不强制迁移。
   用法：<script src="/shared/game-lib.js?v=1"></script> 放在 game.js 之前。
   API：
     GL.lang()                 -> 'zh' | 'en'（本站选择优先，没选过跟浏览器）
     GL.onLang(fn)             语言变化时回调（跨页 storage + bfcache 返回）
     GL.applyI18n(dict)        按 data-i18n / data-i18n-aria 填充文案，返回当前语言
     GL.store(key, fallback)   读 JSON 存档（坏数据返回 fallback）
     GL.save(key, obj)         写 JSON 存档
     GL.sfx(name, vol)         播 /shared/audio/<name>.mp3（克隆节点，可叠播）
     GL.bgm(on, vol)           背景音乐开关（/shared/audio/bgm.mp3 循环）
     GL.onHide(fn)             切后台/离开页面时回调（暂停游戏用）
     GL.watchAuth(fn)          登录区 DOM 变化时回调（刷新登录按钮文案用）
     GL.fitCanvas(cv, w, h)    按 devicePixelRatio 设置画布分辨率，返回 ctx
*/
(function () {
  'use strict';
  var LK = 'playmini_lang';

  function lang() {
    try {
      var site = localStorage.getItem('droid10_lang');
      if (site === 'zh' || site === 'en') return site;
      var g = localStorage.getItem(LK);
      if (g === 'zh' || g === 'en') return g;
    } catch (e) {}
    return (navigator.language || '').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en';
  }

  function onLang(fn) {
    window.addEventListener('storage', function (e) {
      if (e.key === LK || e.key === 'droid10_lang') fn(lang());
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) fn(lang()); });
  }

  function applyI18n(dict) {
    var l = lang(), d = dict[l] || dict.en || {};
    document.documentElement.lang = l === 'zh' ? 'zh-CN' : 'en';
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = d[el.getAttribute('data-i18n')];
      if (v != null) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var v = d[el.getAttribute('data-i18n-aria')];
      if (v != null) el.setAttribute('aria-label', v);
    });
    return l;
  }

  function store(key, fallback) {
    try {
      var v = localStorage.getItem(key);
      if (v == null) return fallback;
      var parsed = JSON.parse(v);
      return parsed == null ? fallback : parsed;
    } catch (e) { return fallback; }
  }

  function save(key, obj) {
    try { localStorage.setItem(key, JSON.stringify(obj)); } catch (e) {}
  }

  var AU = {}, bgmEl = null;
  function sfx(name, vol) {
    try {
      var base = AU[name] || (AU[name] = new Audio('/shared/audio/' + name + '.mp3'));
      var a = base.cloneNode();
      a.volume = vol == null ? 0.7 : vol;
      var p = a.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }

  function bgm(on, vol) {
    try {
      if (!bgmEl) {
        bgmEl = new Audio('/shared/audio/bgm.mp3');
        bgmEl.loop = true;
        bgmEl.volume = vol == null ? 0.35 : vol;
      }
      if (on) { var p = bgmEl.play(); if (p && p.catch) p.catch(function () {}); }
      else bgmEl.pause();
    } catch (e) {}
  }

  function onHide(fn) {
    document.addEventListener('visibilitychange', function () { if (document.hidden) fn(); });
    window.addEventListener('pagehide', fn);
  }

  function watchAuth(fn) {
    var area = document.querySelector('[data-auth-area], .auth-area, #authArea');
    if (area && window.MutationObserver) {
      new MutationObserver(function () { fn(lang()); })
        .observe(area, { childList: true, subtree: true, characterData: true });
    }
  }

  function fitCanvas(cv, w, h) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    cv.style.width = w + 'px';
    cv.style.height = h + 'px';
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  window.GL = {
    lang: lang, onLang: onLang, applyI18n: applyI18n,
    store: store, save: save, sfx: sfx, bgm: bgm,
    onHide: onHide, watchAuth: watchAuth, fitCanvas: fitCanvas
  };
})();
