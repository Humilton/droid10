// PlayMini shared progress client — for every game to call.
// Records the highest level reached (and the preferred language) for the
// LOGGED-IN user only, via /api/progress and /api/language.
// Anonymous / unregistered users: every call is a no-op — nothing is sent,
// nothing is stored server-side. Local progress still lives in localStorage
// (each game's own progress key), as before.
//
// Usage in a game (after the player clears a level):
//   <script src="/shared/progress.js"></script>
//   PlayMiniProgress.reportLevel('blast-burst', level);
//   // resolves { ok:true, max_level } when logged in,
//   // { ok:false, error:'not-logged-in' } when anonymous (safe to ignore).
// Language (call when the player switches language while logged in):
//   PlayMiniProgress.setLanguage('es');
(function () {
  var TOKEN_KEY = 'playmini_session_token';
  function token() { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } }
  function post(path, body) {
    return fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token() },
      body: JSON.stringify(body)
    }).then(function (r) { return r.json().catch(function () { return {}; }); });
  }
  function get(path) {
    return fetch(path, { headers: { 'Authorization': 'Bearer ' + token() } })
      .then(function (r) { return r.json().catch(function () { return {}; }); });
  }
  window.PlayMiniProgress = {
    // Report a newly reached level. Server keeps only the max; a lower
    // level never overwrites a higher one.
    reportLevel: function (gameSlug, level) {
      
      return post('/api/progress', { game_slug: gameSlug, level: level });
    },
    getLevel: function (gameSlug) {
      
      return get('/api/progress?game_slug=' + encodeURIComponent(gameSlug));
    },
    getAllLevels: function () {
      
      return get('/api/progress');
    },
    setLanguage: function (lang) {
      
      return post('/api/language', { lang: lang });
    },
    getLanguage: function () {
      
      return get('/api/language');
    }
  };
})();
