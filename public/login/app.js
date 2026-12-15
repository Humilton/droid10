// 安卓第十站登录前端：原生 JS，无框架、无外部依赖。改编自 vjob-login 的 app.js。
// 已去掉：SSO 授权页、嵌入模式（embed.js / iframe）、一次性登出凭证（sso_codes 不存在）。
// 登录会话只走本站 Cookie（Path=/，SameSite=Lax），不跨站。
(function () {
  'use strict';
  var ZH = {
    brand: '安卓第十站', nav_login: '登录', nav_register: '注册',
    title_login: '登录 · 安卓第十站', title_register: '注册 · 安卓第十站', title_reset: '找回密码 · 安卓第十站',
    login_title: '登录', login_sub: '一个账号，通行安卓第十站',
    email: '邮箱', password: '密码', confirm: '确认密码', new_password: '新密码（至少 8 位）',
    btn_login: '登录', forgot: '忘记密码？', signed_as: '已登录：', btn_logout: '退出登录',
    reg_title: '注册', reg_sub: '填邮箱、设密码，过图形验证码就能注册', btn_register: '注册',
    reset_title: '找回密码', reset_sub: '重置成功后，其它设备上的登录会全部退出', btn_reset: '重置密码',
    cap_label: '图形验证码', cap_refresh: '看不清？换一张', send_code: '发送邮箱验证码',
    email_code: '邮箱验证码（6 位）', wait: '{n} 秒后可重发',
    auth_register: '没有账号？去注册',
    m_sent: '验证码已发送，请查收邮件（10 分钟内有效）。图形验证码已换新，提交时请再输入一次。',
    m_busy: '请稍候…',
    e_need_fields: '请填写完整', e_need_cap: '请先输入图形验证码', e_mismatch: '两次输入的密码不一致',
    e_bad_email: '邮箱格式不正确', e_weak_password: '密码至少 8 位', e_bad_captcha: '图形验证码错误或已过期，已为你换了一张',
    e_bad_email_code: '邮箱验证码错误或已失效', e_email_exists: '该邮箱已注册', e_invalid_credentials: '邮箱或密码错误',
    e_rate_limited: '操作太频繁，请稍后再试', e_send_failed: '邮件发送失败，请稍后再试',
    e_server_error: '服务出错，请稍后再试', e_network: '网络不通，请检查后重试', e_bad_request: '请求有误，请刷新页面重试',
    e_unauthorized: '未登录，请刷新页面后重试',
    username_label: '显示名字', username_hint: '各站登录后显示这个名字；留空则显示邮箱 @ 前面的部分',
    btn_save_username: '保存显示名字', m_username_saved: '显示名字已保存',
    e_bad_username: '显示名字 2–20 字，只能用中文、字母、数字、_、-', e_username_taken: '这个显示名字已被占用'
  };
  var EN = {
    brand: 'droid10', nav_login: 'Sign in', nav_register: 'Sign up',
    title_login: 'Sign in · droid10', title_register: 'Sign up · droid10', title_reset: 'Reset password · droid10',
    login_title: 'Sign in', login_sub: 'One account for droid10',
    email: 'Email', password: 'Password', confirm: 'Confirm password', new_password: 'New password (8+ characters)',
    btn_login: 'Sign in', forgot: 'Forgot password?', signed_as: 'Signed in as ', btn_logout: 'Sign out',
    reg_title: 'Sign up', reg_sub: 'Enter your email and password, pass the image check to sign up', btn_register: 'Sign up',
    reset_title: 'Reset password', reset_sub: 'After a reset, every other device is signed out', btn_reset: 'Reset password',
    cap_label: 'Image code', cap_refresh: "Can't read it? New image", send_code: 'Send email code',
    email_code: 'Email code (6 digits)', wait: 'Resend in {n}s',
    auth_register: 'No account? Sign up',
    m_sent: 'Code sent. Check your inbox (valid for 10 minutes). The image code was refreshed, so enter it again when you submit.',
    m_busy: 'One moment…',
    e_need_fields: 'Please fill in every field', e_need_cap: 'Enter the image code first', e_mismatch: 'The two passwords do not match',
    e_bad_email: 'That email address looks wrong', e_weak_password: 'Password needs at least 8 characters',
    e_bad_captcha: 'Image code is wrong or expired. A new one is shown.',
    e_bad_email_code: 'Email code is wrong or no longer valid', e_email_exists: 'This email is already registered',
    e_invalid_credentials: 'Wrong email or password', e_rate_limited: 'Too many attempts. Please try again later.',
    e_send_failed: 'Could not send the email. Please try again later.', e_server_error: 'Something went wrong. Please try again later.',
    e_network: 'Network problem. Check your connection and retry.', e_bad_request: 'Bad request. Refresh the page and retry.',
    e_unauthorized: 'You are not signed in. Refresh the page and try again.',
    username_label: 'Display name', username_hint: 'Shown after sign-in on every site; leave blank to show the part before @ in your email',
    btn_save_username: 'Save display name', m_username_saved: 'Display name saved',
    e_bad_username: 'Display name must be 2–20 chars: Chinese, letters, digits, _, -', e_username_taken: 'That display name is taken'
  };
  var page = document.body.getAttribute('data-page');
  var lang = 'zh';
  try { var saved = localStorage.getItem('droid10_lang'); if (saved === 'en' || saved === 'zh') lang = saved; } catch (e) {}
  var qLang = new URLSearchParams(location.search).get('lang');
  if (qLang === 'en' || qLang === 'zh') { lang = qLang; try { localStorage.setItem('droid10_lang', lang); } catch (e) {} }
  function $(id) { return document.getElementById(id); }
  function qa(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function t(key, vars) {
    var s = (lang === 'en' ? EN : ZH)[key];
    if (s === undefined) s = ZH[key] !== undefined ? ZH[key] : key;
    if (vars) for (var k in vars) s = s.replace('{' + k + '}', vars[k]);
    return s;
  }
  var curMsg = null;
  function setMsg(key, kind, vars) { curMsg = key ? { key: key, kind: kind, vars: vars } : null; renderMsg(); }
  function renderMsg() {
    var el = $('msg'); if (!el) return;
    el.textContent = curMsg ? t(curMsg.key, curMsg.vars) : '';
    el.className = 'msg' + (curMsg ? ' ' + curMsg.kind : '');
  }
  function errKey(r) {
    var code = r && r.data && r.data.code;
    if (r && r.status === 0) return 'e_network';
    return ('e_' + code) in ZH ? 'e_' + code : 'e_server_error';
  }
  var countdown = 0;
  function applyLang() {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    qa('[data-i]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i')); });
    document.title = t('title_' + page);
    renderMsg();
    if (countdown > 0) renderCountdown();
  }
  $('lang').addEventListener('click', function () {
    lang = lang === 'zh' ? 'en' : 'zh';
    try { localStorage.setItem('droid10_lang', lang); } catch (e) {}
    applyLang();
  });
  function api(path, body, token) {
    var init = { credentials: 'same-origin', headers: {} };
    if (token) init.headers['Authorization'] = 'Bearer ' + token;
    if (body) { init.method = 'POST'; init.headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(body); }
    else if (body === null) { init.method = 'POST'; }
    return fetch(path, init).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) { return { status: r.status, data: d }; });
    }, function () { return { status: 0, data: { code: 'network' } }; });
  }
  function val(id) { var el = $(id); return el ? el.value.trim() : ''; }
  // 登录成功后的回跳：只接受本站相对路径（/ 开头、不含反斜杠），不接受跨站地址。
  function nextPath() {
    var n = new URLSearchParams(location.search).get('next') || '';
    return /^\/[^\/\\]/.test(n) || n === '/' ? n : '/';
  }
  var capId = '';
  function loadCaptcha() {
    var box = $('cap-img'); if (!box) return;
    var inp = $('cap'); if (inp) inp.value = '';
    api('/api/captcha').then(function (r) {
      if (r.status === 200 && r.data.svg) { capId = r.data.id; box.innerHTML = r.data.svg; }
      else { box.textContent = ''; setMsg(errKey(r), 'err'); }
    });
  }
  function renderCountdown() { $('send-code').textContent = t('wait', { n: countdown }); }
  function startCountdown(sec) {
    var btn = $('send-code'); countdown = sec; btn.disabled = true; renderCountdown();
    var timer = setInterval(function () {
      countdown--;
      if (countdown <= 0) { clearInterval(timer); countdown = 0; btn.disabled = false; btn.textContent = t('send_code'); }
      else renderCountdown();
    }, 1000);
  }
  function sendCode(purpose) {
    var email = val('email'), cap = val('cap');
    if (!email) return setMsg('e_need_fields', 'err');
    if (!cap) return setMsg('e_need_cap', 'err');
    var btn = $('send-code'); btn.disabled = true; setMsg('m_busy', 'ok');
    api('/api/auth/send-code', { email: email, captcha_id: capId, captcha_text: cap, purpose: purpose }).then(function (r) {
      if (r.status === 200) { setMsg('m_sent', 'ok'); startCountdown(60); }
      else { setMsg(errKey(r), 'err'); btn.disabled = false; }
      loadCaptcha();
    });
  }
  function initRegisterOrReset(purpose) {
    loadCaptcha();
    $('cap-refresh').addEventListener('click', loadCaptcha);
    // 注册页已去掉邮箱验证码（用户令：直接接受注册邮箱），没有发码按钮时不绑事件；
    // 找回密码页仍有发码按钮与验证码框，逻辑不变。
    var scBtn = $('send-code');
    if (scBtn) scBtn.addEventListener('click', function () { sendCode(purpose); });
    $('f-' + purpose).addEventListener('submit', function (e) {
      e.preventDefault();
      var email = val('email'), code = val('code'), pw = $('pw').value, pw2 = $('pw2').value, cap = val('cap');
      if (!email || (purpose !== 'register' && !code) || !pw || !pw2) return setMsg('e_need_fields', 'err');
      if (pw.length < 8) return setMsg('e_weak_password', 'err');
      if (pw !== pw2) return setMsg('e_mismatch', 'err');
      if (!cap) return setMsg('e_need_cap', 'err');
      var btn = $('btn-submit'); btn.disabled = true; setMsg('m_busy', 'ok');
      var body = { email: email, captcha_id: capId, captcha_text: cap };
      if (purpose === 'register') body.password = pw;
      else { body.email_code = code; body.new_password = pw; }
      api('/api/auth/' + purpose, body).then(function (r) {
        if (r.status === 200 && r.data.ok) { location.replace(nextPath()); return; }
        setMsg(errKey(r), 'err'); btn.disabled = false; loadCaptcha();
      });
    });
  }
  var usernameToken = null;
  function fillUsername() {
    api('/api/auth/me', undefined, usernameToken).then(function (r) {
      if (r.status === 200 && r.data.user) {
        var inp = $('username-input'); if (inp) inp.value = r.data.user.username || '';
      }
    });
  }
  function showMe(email) {
    $('me-email').textContent = email;
    $('me-panel').hidden = false; $('f-login').hidden = true;
    var aux = document.querySelector('.aux'); if (aux) aux.hidden = true;
    fillUsername();
  }
  function initLogin() {
    $('f-login').addEventListener('submit', function (e) {
      e.preventDefault();
      var email = val('email'), pw = $('pw').value;
      if (!email || !pw) return setMsg('e_need_fields', 'err');
      var btn = $('btn-login'); btn.disabled = true; setMsg('m_busy', 'ok');
      api('/api/auth/login', { email: email, password: pw }).then(function (r) {
        btn.disabled = false;
        if (r.status === 200 && r.data.ok) { location.replace(nextPath()); return; }
        else setMsg(errKey(r), 'err');
      });
    });
    if (page === 'login') {
      api('/api/auth/me').then(function (r) { if (r.status === 200 && r.data.user) showMe(r.data.user.email); });
      $('btn-logout').addEventListener('click', function () {
        // 登出走 GET（同站 Cookie 随请求发出），服务端删该账号全部会话；没删掉报 401，不假装已退出。
        api('/api/auth/logout', undefined, usernameToken).then(function (r) {
          if (r.status === 200 && r.data.ok) {
            usernameToken = null;
            $('me-panel').hidden = true; $('f-login').hidden = false;
            var aux = document.querySelector('.aux'); if (aux) aux.hidden = false;
            $('pw').value = '';
            setMsg(null);
          } else {
            var m = $('msg-username');
            if (m) { m.textContent = t(errKey(r)); m.className = 'msg err'; }
          }
        });
      });
      var btnU = $('btn-username');
      if (btnU) btnU.addEventListener('click', function () {
        var inp = $('username-input');
        var v = inp ? inp.value.trim() : '';
        var m = $('msg-username');
        if (m) { m.textContent = t('m_busy'); m.className = 'msg ok'; }
        btnU.disabled = true;
        api('/api/auth/username', { username: v }, usernameToken).then(function (r) {
          btnU.disabled = false;
          if (!m) return;
          if (r.status === 200 && r.data.ok) { m.textContent = t('m_username_saved'); m.className = 'msg ok'; }
          else { m.textContent = t(errKey(r)); m.className = 'msg err'; }
        });
      });
    }
  }
  applyLang();
  if (page === 'login') initLogin();
  else if (page === 'register') initRegisterOrReset('register');
  else if (page === 'reset') initRegisterOrReset('reset');
})();
