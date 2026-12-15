/* P0 匿名测量 v3：只记事件类型/路径/匿名访客 ID，不收集个人信息。
   尊重 Do Not Track。改动须升版本号文件名（/static/* immutable 缓存）。 */
(function () {
  try {
    if (navigator.doNotTrack === '1') return;
    function id(store, key) {
      var v = store.getItem(key);
      if (!v) {
        v = (crypto.randomUUID ? crypto.randomUUID()
          : Date.now().toString(36) + Math.random().toString(36).slice(2, 12));
        store.setItem(key, v);
      }
      return v;
    }
    var visitor = id(localStorage, 'droid10_vid');
    var session = id(sessionStorage, 'droid10_sid');
    var lang = (localStorage.getItem('droid10_lang') || localStorage.getItem('playmini_lang') || '');
    if (lang !== 'zh' && lang !== 'en') lang = (navigator.language || '').indexOf('zh') === 0 ? 'zh' : 'en';
    var ref = '';
    try { if (document.referrer) ref = new URL(document.referrer).hostname; } catch (e) {}
    if (ref === location.hostname) ref = '';

    function send(type, meta) {
      var payload = JSON.stringify({
        type: type, path: location.pathname, visitor: visitor,
        session: session, ref: ref, lang: lang, meta: meta || null
      });
      fetch('/api/events', { method: 'POST', body: payload, keepalive: true,
        headers: { 'Content-Type': 'application/json' } }).catch(function () {});
    }

    var path = location.pathname;
    var isGame = /^\/games\/[^/]+\/?$/.test(path);
    var isTest = /^\/tests\/[^/]+\/?$/.test(path);
    send(isGame ? 'game_play' : 'pageview');

    if (isGame) {
      var gameStart = Date.now();
      addEventListener('pagehide', function () {
        send('game_done', { duration_s: Math.round((Date.now() - gameStart) / 1000) });
      });
    }

    if (isTest) {
      var started = 0;
      document.addEventListener('click', function (e) {
        if (started) return;
        if (e.target.closest && e.target.closest('button')) {
          started = Date.now();
          send('test_start');
        }
      }, true);
      addEventListener('pagehide', function () {
        if (started) send('test_done', { duration_s: Math.round((Date.now() - started) / 1000) });
      });
    }

    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a');
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (href.indexOf('/login') === 0) send('login_click');
      if (/share|intent|sharer/.test(href)) send('share_click');
    }, true);
  } catch (e) { /* 测量失败不影响页面 */ }
})();
