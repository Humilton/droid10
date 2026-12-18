// droid10 hub 版游戏页登录（public/auth.js，只在 hub 下生效，生产原站仍用自己的 auth.js）。
// 与原站 auth.js 的区别：没有 login.vjob.top iframe、没有 SSO 换码。
// 会话就是本站 /login 的 Cookie 会话：进页查一次 /api/auth/me，登着就显示名字，
// 点名字进 /login 改名/退出；没登录就显示“登录”，点它跳 /login。
// 登录入口都带 ?next=当前页：登完回点登录的那页，不是一律回首页（用户 2026-12-11 10:24 纠正）。
// shared/progress.js 的 token 守门已由 hub 中间件在代理时删掉（服务端认 Cookie），
// 这里仍写一个 'hub' 标记占位；退出或会话失效时清掉。旧账号数据不迁移：只认本站新注册的账号。
(function () {
  var TOKEN_KEY = 'playmini_session_token';
  var TOKEN_MARK = 'hub';

  function getToken() { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } }
  function setToken(t) { try { localStorage.setItem(TOKEN_KEY, t); } catch (e) {} }
  function clearToken() { try { localStorage.removeItem(TOKEN_KEY); } catch (e) {} }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function renderLoggedOut() {
    document.querySelectorAll('.auth-area').forEach(function (el) {
      el.innerHTML = '<button type="button" class="auth-btn" data-auth-action="login">登录</button>';
    });
  }
  // 显示名：没设显示名就取邮箱 @ 前面那截，不加“你好，”前缀；点名字进 /login 改名/退出。
  function displayName(email, username) {
    if (username) return username;
    var at = String(email || '').indexOf('@');
    return at > 0 ? String(email).slice(0, at) : (email || '');
  }
  function renderLoggedIn(email, username) {
    var name = displayName(email, username);
    document.querySelectorAll('.auth-area').forEach(function (el) {
      el.innerHTML = '<a class="auth-greeting" href="/login?next=' + encodeURIComponent(location.pathname + location.search) + '" title="修改显示名字" data-auth-action="account">' + escapeHtml(name) + '</a>';
    });
  }
  // 把服务端存的语言同步回这台设备：另一台设备上选的语言，到这台也能跟上。
  // 只认 zh/en；刚手动切过语言（15 秒内）时不同步回旧值——点按钮后写回库的请求还
  // 在路上，此时按旧的服务端值重载会把刚切的语言又翻回去，看起来像切换没反应。
  // 服务端还没存过语言时，把本机的语言写上去（以后换设备就能读回）。
  var SYNC_LANGS = ['zh', 'en'];
  function syncLanguageFromServer() {
    try {
      fetch('/api/language')
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (data) {
          if (!data || !data.ok) return;
          var cur = 'en';
          try { cur = localStorage.getItem('playmini_lang') || 'en'; } catch (e) {}
          cur = String(cur).toLowerCase();
          if (!data.lang) {
            if (SYNC_LANGS.indexOf(cur) >= 0) {
              fetch('/api/language', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ lang: cur })
              }).catch(function () {});
            }
            return;
          }
          var l = String(data.lang).toLowerCase();
          if (SYNC_LANGS.indexOf(l) < 0) return;
          var changedAt = 0;
          try { changedAt = parseInt(localStorage.getItem('playmini_lang_changed_at') || '0', 10) || 0; } catch (e) {}
          if (Date.now() - changedAt < 15000) return;
          if (cur !== l) {
            /* 两个 key 一起写：只写 playmini_lang 的话，game-fix 会按 droid10_lang
               把它翻回去，这里再按服务端值重载，两个脚本互相翻 = 页面无限刷新
               （2026-12-18 实测：登录+切语言后所有游戏页循环刷新、进关立刻退回）。
               再加一道保险：同一标签页同一种语言最多自动重载一次。 */
            var guard = '';
            try { guard = sessionStorage.getItem('lang_sync_reloaded') || ''; } catch (e) {}
            try {
              localStorage.setItem('playmini_lang', l);
              localStorage.setItem('droid10_lang', l);
            } catch (e) {}
            if (guard !== l) {
              try { sessionStorage.setItem('lang_sync_reloaded', l); } catch (e) {}
              location.reload();
            }
          }
        })
        .catch(function () {});
    } catch (e) {}
  }

  function refreshSession() {
    fetch('/api/auth/me')
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (data) {
        if (data && data.user && data.user.email) {
          setToken(TOKEN_MARK);
          renderLoggedIn(data.user.email, data.user.username);
          syncLanguageFromServer();
        } else {
          clearToken();
          renderLoggedOut();
        }
      })
      .catch(function () { clearToken(); renderLoggedOut(); });
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-auth-action]');
    if (!btn) return;
    var action = btn.getAttribute('data-auth-action');
    if (action === 'login') { e.preventDefault(); location.href = '/login?next=' + encodeURIComponent(location.pathname + location.search); }
    // account：链接本身就是 /login，不拦，正常跳转。
  });
  document.addEventListener('DOMContentLoaded', refreshSession);
  // 切回游戏标签页时重查一次会话：用户可能刚在 /login 退了登录，
  // 那边退登录会清掉该账号的全部会话；本页不重查就还显示已登录。
  document.addEventListener('visibilitychange', function () { if (!document.hidden) refreshSession(); });
  window.addEventListener('pageshow', function () { refreshSession(); });
  refreshSession();
})();
