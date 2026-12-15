/* 游戏页修复 v1（中间件注入 head，先于 game.js 运行）：
   1) 语言同步：游戏读 playmini_lang 且默认英文；本站选择在 droid10_lang。
      以本站选择为准同步，没选过跟浏览器语言（中文浏览器默认中文）。
   2) 退出释放声音：登记所有 AudioContext 与 <audio>，页面隐藏/离开时
      挂起并暂停，bfcache 返回时恢复，避免退出后声音还在放。 */
(function () {
  try {
    var site = localStorage.getItem('droid10_lang');
    var lang = (site === 'zh' || site === 'en') ? site
      : ((navigator.language || '').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en');
    localStorage.setItem('playmini_lang', lang);
    if (!site) localStorage.setItem('droid10_lang', lang);
  } catch (e) {}

  var ctxs = [], audios = [];
  var AC = window.AudioContext || window.webkitAudioContext;
  if (AC) {
    var Orig = AC;
    var Wrapped = function () {
      var ctx = new Orig(...arguments);
      ctxs.push(ctx);
      return ctx;
    };
    Wrapped.prototype = Orig.prototype;
    window.AudioContext = Wrapped;
    if (window.webkitAudioContext) window.webkitAudioContext = Wrapped;
  }
  var origPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    if (audios.indexOf(this) < 0) audios.push(this);
    return origPlay.apply(this, arguments);
  };
  function silence() {
    ctxs.forEach(function (c) { if (c.state === 'running') c.suspend().catch(function () {}); });
    audios.forEach(function (a) { try { a.pause(); } catch (e) {} });
    document.querySelectorAll('audio,video').forEach(function (a) { try { a.pause(); } catch (e) {} });
  }
  function resume() {
    ctxs.forEach(function (c) { if (c.state === 'suspended') c.resume().catch(function () {}); });
  }
  addEventListener('pagehide', silence);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) silence();
  });
  addEventListener('pageshow', function (e) { if (e.persisted) resume(); });
})();
