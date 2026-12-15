(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var canvas = $('flappyCanvas');
  var ctx = canvas.getContext('2d');
  var modeScreen = $('modeScreen'), gameScreen = $('gameScreen');
  var startBtn = $('startBtn'), restartBtn = $('restartBtn'), helpBtn = $('helpBtn'), gotItBtn = $('gotItBtn');
  var pauseBtn = $('pauseBtn'), muteBtn = $('muteBtn'), resumeBtn = $('resumeBtn');
  var pauseRestartBtn = $('pauseRestartBtn'), pauseModesBtn = $('pauseModesBtn');
  var musicBtn = $('musicBtn'), soundBtn = $('soundBtn');
  var againBtn = $('againBtn'), modesBtn = $('modesBtn');
  var overlay = $('over'), overText = $('overText');
  var helpPanel = $('help'), pauseMenu = $('pauseMenu');
  var scoreVal = $('scoreVal'), bestVal = $('bestVal'), statusEl = $('status'), gTitle = $('gTitle');
  var modeList = $('modeList'), modeSum = $('modeSum');

  var W = 400, H = 600, GROUND = 549, PIPE_W = 68;
  var GAP = 150, SPEED = 2.4, GRAVITY = 0.45, FLAP = -8.6, SPACING = 180;
  var MK = ['easy', 'normal', 'hard'];
  var PKEY = 'flappy-bird-progress-v1', OLDKEY = 'flappy-best', AKEY = 'flappy-bird-audio-v1';

  /* ---------- i18n ---------- */
  var I18N = {
    en: {
      pageTitle: 'Flappy Bird Game — Play Flappy Bird Online Free | Droid10', seoTitle: 'Play Flappy Bird Online', seoText: 'Play Flappy Bird online free in your browser: tap, click or press Space to flap, thread the gaps between the pipes and beat your best score. Three difficulty modes, stars and coins. No download needed — works on phone and PC.', back: '‹ All games', title: 'Flappy Bird',
      intro: "Tap or press Space to flap, fly through the pipe gaps, and beat your best score. One hit and it's over.",
      bestL: 'Best', pauseAria: 'Pause', muteAria: 'Mute / unmute', restartAria: 'Restart', helpAria: 'Help',
      canvasAria: 'Flappy Bird game canvas', start: 'Start',
      m0: 'Easy', m1: 'Normal', m2: 'Hard',
      d0: 'Wide gaps · Slow pipes', d1: 'Standard gaps · Steady pipes', d2: 'Tight gaps · Fast pipes',
      goal: 'Pipes for ★: {a} · {b} · {c}', starsL: 'Stars', coinsL: 'Coins',
      paused: 'Paused', resume: 'Resume', restartL: 'Restart', backModes: 'Back to Modes',
      music: 'Music', sound: 'Sound', on: 'On', off: 'Off',
      helpTitle: 'How to play',
      help1: 'Press Start, then tap the canvas to flap. On a keyboard use Space, ↑ or W; R restarts.',
      help2: "Each pipe you pass is 1 point. One hit and it's over. Your best score is saved on this device.",
      help3: 'Easy / Normal / Hard: gap 170 / 150 / 130, speed 1.9 / 2.4 / 2.9, gravity 0.40 / 0.45 / 0.50. Stars by pipes passed: ★ 10 / 8 / 6, ★★ 20 / 15 / 10, ★★★ 30 / 25 / 20.',
      help4: 'Coins: +1 for every pipe you pass, +5 the first time you earn each star.',
      help5: 'Stars and best scores are saved per mode. Your old best score was moved to Normal.',
      gotIt: 'Got it',
      overTitle: 'Game over', coinsPipes: 'Pipes passed', coinsStars: 'New stars',
      newRec: 'New record!', playAgain: 'Play again', toModes: 'Back to Modes',
      sReady: 'Press Start', sPlaying: 'Playing — flap!',
      sOver: 'Game over — score {s}, best {b}.', sRecord: 'New record!'
    },
    zh: {
      pageTitle: '飞扬小鸟 — Droid10', seoTitle: '在线玩飞扬小鸟', seoText: '免费在线飞扬小鸟：点按、点击或按空格扇翅膀，穿过水管缝隙，刷新你的最高分。三种难度、星级与金币。免下载，手机和电脑都能玩。', back: '‹ 全部游戏', title: '飞扬小鸟',
      intro: '点击让小鸟拍翅膀，穿过管道缝隙，撞上就结束。',
      bestL: '最好', pauseAria: '暂停', muteAria: '静音 / 取消静音', restartAria: '重新开始', helpAria: '帮助',
      canvasAria: '飞扬小鸟游戏画布', start: '开始',
      m0: '简单', m1: '普通', m2: '困难',
      d0: '宽缝隙 · 慢速', d1: '标准缝隙 · 中速', d2: '窄缝隙 · 快速',
      goal: '得星所需管数：{a} · {b} · {c}', starsL: '星星', coinsL: '金币',
      paused: '已暂停', resume: '继续', restartL: '重新开始', backModes: '返回模式选择',
      music: '音乐', sound: '音效', on: '开', off: '关',
      helpTitle: '玩法',
      help1: '点“开始”后点击画布拍翅膀。键盘可用空格、↑ 或 W，R 重开。',
      help2: '每穿过一根管道得 1 分，撞上就结束。最好成绩保存在本机。',
      help3: '简单 / 普通 / 困难：管缝 170 / 150 / 130，速度 1.9 / 2.4 / 2.9，重力 0.40 / 0.45 / 0.50。星星按过管数：1★ 10 / 8 / 6，2★ 20 / 15 / 10，3★ 30 / 25 / 20。',
      help4: '金币：每过一根管 +1，每颗星首次获得 +5。',
      help5: '各模式的星星与最好成绩分开记录，旧版最好成绩已迁入普通模式。',
      gotIt: '知道了',
      overTitle: '游戏结束', coinsPipes: '过管奖励', coinsStars: '新得星星',
      newRec: '刷新纪录！', playAgain: '再玩一次', toModes: '返回模式选择',
      sReady: '点击开始', sPlaying: '游戏中——拍翅膀！',
      sOver: '游戏结束——得分 {s}，最好成绩 {b}。', sRecord: '刷新纪录！'
    }
  };
  var AUTH = { en: { login: 'Log in' }, zh: { login: '登录' } };

  function readLang() {
    try {
      var v = window.localStorage.getItem('playmini_lang');
      return v && String(v).toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en';
    } catch (e) { return 'en'; }
  }
  var lang = readLang();
  function t(k) { return I18N[lang][k]; }
  function fmt(s, o) {
    for (var k in o) { if (o.hasOwnProperty(k)) s = s.split('{' + k + '}').join(String(o[k])); }
    return s;
  }
  function curLang() { return lang; }

  function applyAuth() {
    var area = document.querySelector('.auth-area');
    if (!area) return;
    var els = area.querySelectorAll('button, a');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var act = el.getAttribute('data-auth-action');
      if (act === 'register') continue;
      var txt = (el.textContent || '').trim();
      var isLogin = act === 'login' || txt === '登录' || txt === 'Log in' || txt === 'Login';
      if (!isLogin || el.children.length) continue;
      if (txt !== AUTH[lang].login) el.textContent = AUTH[lang].login;
    }
  }

  function applyLang() {
    lang = readLang();
    var i, els;
    els = document.querySelectorAll('[data-i18n]');
    for (i = 0; i < els.length; i++) {
      var k = els[i].getAttribute('data-i18n');
      if (I18N[lang][k] != null) els[i].textContent = I18N[lang][k];
    }
    els = document.querySelectorAll('[data-i18n-aria]');
    for (i = 0; i < els.length; i++) {
      var ka = els[i].getAttribute('data-i18n-aria');
      if (I18N[lang][ka] != null) els[i].setAttribute('aria-label', I18N[lang][ka]);
    }
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = t('pageTitle');
    renderModes();
    updateBar(statusKey);
    updateAudioUI();
    if (!overlay.hidden) renderOver();
    applyAuth();
  }

  /* ---------- progress ---------- */
  function ni(v, max) { v = parseInt(v, 10); return isFinite(v) && v > 0 ? Math.min(v, max || 1e9) : 0; }
  function loadProg() {
    var p = { coins: 0, stars: { easy: 0, normal: 0, hard: 0 }, best: { easy: 0, normal: 0, hard: 0 } };
    var dirty = false;
    try {
      var raw = window.localStorage.getItem(PKEY);
      if (raw) {
        var o = JSON.parse(raw) || {};
        p.coins = ni(o.coins);
        for (var i = 0; i < 3; i++) {
          p.stars[MK[i]] = ni(o.stars && o.stars[MK[i]], 3);
          p.best[MK[i]] = ni(o.best && o.best[MK[i]]);
        }
      }
    } catch (e) {}
    try {
      var old = window.localStorage.getItem(OLDKEY);
      if (old !== null) {
        var ov = ni(old);
        if (ov > p.best.normal) p.best.normal = ov;
        window.localStorage.removeItem(OLDKEY);
        dirty = true;
      }
    } catch (e) {}
    if (dirty) { try { window.localStorage.setItem(PKEY, JSON.stringify(p)); } catch (e) {} }
    return p;
  }
  var prog = loadProg();
  function saveProg() { try { window.localStorage.setItem(PKEY, JSON.stringify(prog)); } catch (e) {} }
  function starsFor(s, m) {
    if (s >= 30 - 5 * m) return 3;
    if (s >= 20 - 5 * m) return 2;
    if (s >= 10 - 2 * m) return 1;
    return 0;
  }
  function totalStars() { return prog.stars.easy + prog.stars.normal + prog.stars.hard; }

  /* ---------- images ---------- */
  var IMG = {};
  function loadImg(k, src) { var im = new Image(); im.src = src; IMG[k] = im; }
  loadImg('bg', 'images/bg-flappy-bird.webp');
  loadImg('b1', 'images/bird-1.webp'); loadImg('b2', 'images/bird-2.webp'); loadImg('b3', 'images/bird-3.webp');
  loadImg('pipe', 'images/pipe.webp'); loadImg('ground', 'images/ground.webp');
  function ok(k) { var im = IMG[k]; return !!(im && im.complete && im.naturalWidth > 0); }

  (function bindIcons() {
    var els = document.querySelectorAll('img[data-ic]');
    for (var i = 0; i < els.length; i++) {
      (function (im) {
        var par = im.parentNode;
        im.addEventListener('error', function () { par.classList.add('fb-noimg'); });
        im.addEventListener('load', function () { par.classList.remove('fb-noimg'); });
        if (im.complete && im.naturalWidth === 0) par.classList.add('fb-noimg');
      })(els[i]);
    }
  })();

  /* ---------- audio (shared library only) ---------- */
  var NAMES = ['ui_tap', 'ui_back', 'tile_select', 'match_success', 'match_fail', 'combo', 'settle', 'collision'];
  var aud = {}, bgm = null, musicOn = true, soundOn = true, unlocked = false;
  try {
    var as = JSON.parse(window.localStorage.getItem(AKEY) || '{}');
    if (as.music === false) musicOn = false;
    if (as.sound === false) soundOn = false;
  } catch (e) {}
  try {
    for (var ni_ = 0; ni_ < NAMES.length; ni_++) { var a0 = new Audio('/shared/audio/' + NAMES[ni_] + '.mp3'); a0.preload = 'auto'; aud[NAMES[ni_]] = a0; }
    bgm = new Audio('/shared/audio/bgm.mp3'); bgm.loop = true; bgm.volume = 0.35; bgm.preload = 'auto';
  } catch (e) {}
  function sfx(n) {
    if (!soundOn || !aud[n]) return;
    try { var a = aud[n].cloneNode(); a.volume = 0.7; var p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }
  function playBgm() {
    if (!bgm || !musicOn || !unlocked) return;
    try { var p = bgm.play(); if (p && p.catch) p.catch(function () { unlocked = false; }); } catch (e) {}
  }
  function saveAudio() { try { window.localStorage.setItem(AKEY, JSON.stringify({ music: musicOn, sound: soundOn })); } catch (e) {} }
  function updateAudioUI() {
    musicBtn.textContent = t('music') + ': ' + (musicOn ? t('on') : t('off'));
    soundBtn.textContent = t('sound') + ': ' + (soundOn ? t('on') : t('off'));
    musicBtn.classList.toggle('off', !musicOn);
    soundBtn.classList.toggle('off', !soundOn);
    var muted = !musicOn && !soundOn;
    $('muteImg').src = muted ? 'images/ui/sound-off.webp' : 'images/ui/sound-on.webp';
    $('muteFb').textContent = muted ? '✕' : '♪';
    if (bgm) { if (musicOn) playBgm(); else { try { bgm.pause(); } catch (e) {} } }
  }
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    playBgm();
  }
  ['pointerdown', 'touchstart', 'keydown', 'click'].forEach(function (ev) { document.addEventListener(ev, unlock, { passive: true }); });

  /* ---------- game state ---------- */
  var mode = 1;
  var state = 'ready'; // ready | playing | dying | over
  var paused = false, newRecord = false, statusKey = 'ready';
  var birdY = 260, vel = 0, pipes = [], score = 0, frame = 0, floaters = [];
  var last = { score: 0, stars: 0, prev: 0, gained: 0 };
  var guardUntil = 0, popOpenedAt = 0, litCount = 0, litTimers = [];

  function applyMode() {
    var m = mode, r = function (x) { return Math.round(x * 100) / 100; };
    GAP = 170 - 20 * m; SPEED = r(1.9 + 0.5 * m); GRAVITY = r(0.40 + 0.05 * m);
    FLAP = r(-8.2 - 0.4 * m); SPACING = 190 - 10 * m;
  }
  function modeName(m) { return t('m' + m); }
  function guarded() { return Date.now() < guardUntil; }
  function hoverY() { return 260 + Math.sin(Date.now() / 280) * 8; }
  function updateCoins() {
    var els = document.querySelectorAll('.fb-coinN');
    for (var i = 0; i < els.length; i++) els[i].textContent = prog.coins;
  }

  function reset() {
    state = 'ready';
    newRecord = false;
    birdY = 260; vel = 0; pipes = []; score = 0; frame = 0; floaters = [];
    hideOver();
    startBtn.hidden = false;
    updateBar('ready');
    updateCoins();
    render();
  }

  function start() {
    if (state !== 'ready') return;
    state = 'playing';
    birdY = hoverY();
    vel = FLAP;
    startBtn.hidden = true;
    startBtn.blur();
    sfx('tile_select');
    updateBar('playing');
  }

  function restart() {
    if (!helpPanel.hidden) closeHelp();
    if (!pauseMenu.hidden) closePause();
    reset();
  }

  function flap() {
    if (paused || gameScreen.hidden) return;
    if (state === 'ready') { start(); return; }
    if (state !== 'playing') return;
    vel = FLAP;
    sfx('tile_select');
  }

  function die() {
    if (state !== 'playing') return;
    state = 'dying';
    if (vel < 0) vel = 0;
    var k = MK[mode], prev = prog.stars[k], st = starsFor(score, mode);
    newRecord = score > prog.best[k];
    if (newRecord) prog.best[k] = score;
    var gained = st > prev ? st - prev : 0;
    if (st > prev) prog.stars[k] = st;
    prog.coins += gained * 5;
    saveProg();
    updateCoins();
    last = { score: score, stars: st, prev: prev, gained: gained };
    sfx('collision'); sfx('match_fail');
    updateBar('over');
  }

  function overMsg() {
    return fmt(t('sOver'), { s: score, b: prog.best[MK[mode]] }) + (newRecord ? ' ' + t('sRecord') : '');
  }

  function updateBar(key) {
    if (key) statusKey = key;
    scoreVal.textContent = score;
    bestVal.textContent = prog.best[MK[mode]];
    gTitle.textContent = lang === 'zh' ? modeName(mode) + ' · ' + score + ' 分' : modeName(mode) + ' · ' + score;
    statusEl.textContent = statusKey === 'over' ? overMsg() : (statusKey === 'playing' ? t('sPlaying') : t('sReady'));
  }

  function spawnPipe() {
    var minTop = 60, maxTop = GROUND - GAP - 60;
    var top = minTop + Math.random() * (maxTop - minTop);
    pipes.push({ x: W + 10, top: top, scored: false });
  }

  function step() {
    if (paused) return;
    if (state === 'dying') {
      vel += GRAVITY; birdY += vel;
      if (birdY + 17 >= GROUND) { birdY = GROUND - 17; state = 'over'; showOver(); }
      return;
    }
    if (state !== 'playing') return;
    frame++;
    vel += GRAVITY;
    birdY += vel;
    if (pipes.length === 0 || pipes[pipes.length - 1].x < W - SPACING) spawnPipe();
    for (var i = 0; i < pipes.length; i++) {
      var p = pipes[i];
      p.x -= SPEED;
      if (!p.scored && p.x + PIPE_W < 80) {
        p.scored = true; score++;
        prog.coins++; saveProg(); updateCoins();
        floaters.push({ x: 80, y: p.top + GAP / 2, t: Date.now() });
        sfx('match_success');
        updateBar('playing');
      }
    }
    if (pipes.length && pipes[0].x + PIPE_W < -10) pipes.shift();
    // collisions: ground, ceiling, pipes
    if (birdY + 17 >= GROUND || birdY - 17 <= 0) { birdY = Math.min(birdY, GROUND - 17); die(); return; }
    for (var j = 0; j < pipes.length; j++) {
      var q = pipes[j];
      if (80 + 17 > q.x && 80 - 17 < q.x + PIPE_W) {
        if (birdY - 17 < q.top || birdY + 17 > q.top + GAP) { die(); return; }
      }
    }
  }

  /* ---------- rendering ---------- */
  function drawBird() {
    var by = state === 'ready' ? hoverY() : birdY;
    var rot = state === 'ready' ? 0 : Math.max(-0.4, Math.min(1.2, vel * 0.06));
    ctx.save();
    ctx.translate(80, by);
    ctx.rotate(rot);
    var key = vel > 6 && state !== 'ready' ? 'b3' : 'b' + (Math.floor(Date.now() / 90) % 3 + 1);
    if (ok(key)) {
      ctx.drawImage(IMG[key], -24, -24, 48, 48);
    } else {
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.beginPath(); ctx.moveTo(14, -2); ctx.lineTo(26, 2); ctx.lineTo(14, 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.beginPath(); ctx.arc(6, -5, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.ellipse(-4, 6, 9, 5, -0.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function render() {
    ctx.clearRect(0, 0, W, H);
    if (ok('bg')) {
      var s = Math.max(W / 1120, H / 2240), dw = 1120 * s, dh = 2240 * s;
      ctx.drawImage(IMG.bg, (W - dw) / 2, H - dh, dw, dh); // cover, bottom-aligned
    } else {
      ctx.fillStyle = '#fffdf5'; ctx.fillRect(0, 0, W, H);
    }
    var i, p, h;
    for (i = 0; i < pipes.length; i++) {
      p = pipes[i];
      var bx = p.x - 3, by2 = p.top + GAP;
      h = GROUND - by2;
      if (ok('pipe')) {
        ctx.drawImage(IMG.pipe, bx, by2, PIPE_W + 6, h);            // bottom pipe, as is
        ctx.save();                                                  // top pipe, flipped vertically
        ctx.translate(bx, p.top); ctx.scale(1, -1);
        ctx.drawImage(IMG.pipe, 0, 0, PIPE_W + 6, p.top);
        ctx.restore();
      } else {
        ctx.fillStyle = '#16a34a';
        ctx.fillRect(p.x, 0, PIPE_W, p.top);
        ctx.fillRect(p.x, by2, PIPE_W, h);
      }
    }
    if (ok('ground')) {
      ctx.drawImage(IMG.ground, 0, GROUND, W, H - GROUND);
    } else {
      ctx.fillStyle = '#8a5a1b'; ctx.fillRect(0, GROUND, W, H - GROUND);
      ctx.fillStyle = '#9fcf8f'; ctx.fillRect(0, GROUND, W, 8);
    }
    drawBird();
    var now = Date.now();
    for (i = floaters.length - 1; i >= 0; i--) {
      var f = floaters[i], age = now - f.t;
      if (age > 900) { floaters.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = 1 - age / 900;
      ctx.font = '900 34px -apple-system,"Segoe UI",sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.strokeStyle = '#5a3d0a';
      ctx.strokeText('+1', f.x + 40, f.y - age * 0.05);
      ctx.fillStyle = '#ffc933';
      ctx.fillText('+1', f.x + 40, f.y - age * 0.05);
      ctx.restore();
    }
  }

  var lastT = 0, acc = 0;
  function loop(ts) {
    if (!lastT) lastT = ts || 0;
    acc += Math.min(100, (ts || 0) - lastT);
    lastT = ts || 0;
    while (acc >= 16.667) { step(); acc -= 16.667; }
    render();
    requestAnimationFrame(loop);
  }

  /* ---------- mode select ---------- */
  function starHtml(on) {
    return '<span class="fb-star ' + (on ? 'on' : 'off') + '"><img src="images/ui/star.webp" alt="" onerror="this.replaceWith(\'★\')"></span>';
  }
  function trophyHtml() {
    return '<img src="images/ui/trophy.webp" alt="" onerror="this.replaceWith(\'★\')">';
  }
  function renderModes() {
    var h = '';
    for (var m = 0; m < 3; m++) {
      var k = MK[m], st = prog.stars[k], b = prog.best[k];
      h += '<button type="button" class="fb-mcard fb-m' + m + '" data-m="' + m + '">'
        + '<span class="fb-mi"><span class="fb-mn">' + t('m' + m) + '</span>'
        + '<span class="fb-md">' + t('d' + m) + '</span>'
        + '<span class="fb-mg">' + fmt(t('goal'), { a: 10 - 2 * m, b: 20 - 5 * m, c: 30 - 5 * m }) + '</span></span>'
        + '<span class="fb-mr"><span class="fb-stars">' + starHtml(st >= 1) + starHtml(st >= 2) + starHtml(st >= 3) + '</span>'
        + '<span class="fb-mb">' + trophyHtml() + '<span>' + t('bestL') + ' ' + (b > 0 ? b : '—') + '</span></span></span>'
        + '</button>';
    }
    modeList.innerHTML = h;
    modeSum.textContent = '★ ' + totalStars() + '/9  ·  ' + t('coinsL') + ' ' + prog.coins;
  }

  function showModes() {
    paused = false;
    pauseMenu.hidden = true; helpPanel.hidden = true;
    hideOver();
    state = 'ready';
    gameScreen.hidden = true;
    modeScreen.hidden = false;
    renderModes();
    updateCoins();
    window.scrollTo(0, 0);
  }

  function selectMode(m) {
    mode = m;
    applyMode();
    paused = false;
    pauseMenu.hidden = true; helpPanel.hidden = true;
    modeScreen.hidden = true;
    gameScreen.hidden = false;
    guardUntil = Date.now() + 250;
    reset();
    sfx('ui_tap');
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }

  /* ---------- result overlay ---------- */
  function renderOver() {
    var r = last, k = MK[mode], h = '', i;
    h += '<div class="fb-ot">' + t('overTitle') + '</div>';
    h += '<div class="fb-os">' + r.score + '</div>';
    h += '<div class="fb-ostars">';
    for (i = 0; i < 3; i++) h += starHtml(i < litCount);
    h += '</div>';
    h += '<div class="fb-ol"><span><img src="images/ui/coin.webp" alt="" onerror="this.replaceWith(\'●\')">' + t('coinsPipes') + '</span><b>+' + r.score + '</b></div>';
    if (r.gained > 0) {
      h += '<div class="fb-ol"><span><img src="images/ui/star.webp" alt="" onerror="this.replaceWith(\'★\')">' + t('coinsStars') + ' ×' + r.gained + '</span><b>+' + (r.gained * 5) + '</b></div>';
    }
    h += '<div class="fb-ol"><span>' + trophyHtml() + t('bestL') + '</span><b>' + prog.best[k] + '</b></div>';
    if (newRecord) h += '<div class="fb-rec">' + t('newRec') + '</div>';
    overText.innerHTML = h;
  }

  function showOver() {
    var r = last, i;
    litCount = r.prev;
    renderOver();
    overlay.hidden = false;
    popOpenedAt = Date.now();
    sfx('settle');
    if (newRecord) setTimeout(function () { sfx('combo'); }, 300);
    var delays = [500, 900, 1300];
    for (i = r.prev; i < r.stars; i++) {
      (function (idx) {
        litTimers.push(setTimeout(function () {
          litCount = idx + 1;
          if (!overlay.hidden) renderOver();
        }, delays[idx]));
      })(i);
    }
  }

  function hideOver() {
    overlay.hidden = true;
    for (var i = 0; i < litTimers.length; i++) clearTimeout(litTimers[i]);
    litTimers = [];
  }

  /* ---------- pause / help ---------- */
  function openPause() {
    if (!pauseMenu.hidden || state === 'over') return;
    paused = true;
    pauseMenu.hidden = false;
    popOpenedAt = Date.now();
    updateAudioUI();
  }
  function closePause() {
    pauseMenu.hidden = true;
    if (helpPanel.hidden) paused = false;
    var a = document.activeElement;
    if (a && a !== document.body && a.blur) a.blur();
  }
  function togglePause() { if (!pauseMenu.hidden) closePause(); else openPause(); }
  function openHelp() {
    helpPanel.hidden = false;
    paused = true;
    popOpenedAt = Date.now();
    gotItBtn.focus();
  }
  function closeHelp() {
    helpPanel.hidden = true;
    if (pauseMenu.hidden) paused = false;
    var a = document.activeElement;
    if (a && a !== document.body && a.blur) a.blur();
  }

  /* ---------- events ---------- */
  function pg(fn) { return function (e) { if (Date.now() - popOpenedAt < 250) return; fn(e); }; }

  modeList.addEventListener('click', function (e) {
    var c = e.target.closest ? e.target.closest('.fb-mcard') : null;
    if (!c) return;
    selectMode(parseInt(c.getAttribute('data-m'), 10) || 0);
  });
  startBtn.addEventListener('click', function () {
    guardUntil = Date.now() + 250;
    sfx('ui_tap');
    start();
    startBtn.blur();
  });
  restartBtn.addEventListener('click', function () { sfx('ui_tap'); restart(); restartBtn.blur(); });
  helpBtn.addEventListener('click', function () {
    sfx('ui_tap');
    if (helpPanel.hidden) openHelp(); else closeHelp();
  });
  gotItBtn.addEventListener('click', pg(function () { sfx('ui_tap'); closeHelp(); }));
  pauseBtn.addEventListener('click', function () { sfx('ui_tap'); togglePause(); pauseBtn.blur(); });
  muteBtn.addEventListener('click', function () {
    if (musicOn || soundOn) { musicOn = false; soundOn = false; } else { musicOn = true; soundOn = true; }
    saveAudio(); updateAudioUI(); sfx('ui_tap'); muteBtn.blur();
  });
  musicBtn.addEventListener('click', pg(function () { musicOn = !musicOn; saveAudio(); updateAudioUI(); sfx('ui_tap'); musicBtn.blur(); }));
  soundBtn.addEventListener('click', pg(function () { soundOn = !soundOn; saveAudio(); updateAudioUI(); sfx('ui_tap'); soundBtn.blur(); }));
  resumeBtn.addEventListener('click', pg(function () { sfx('ui_tap'); closePause(); }));
  pauseRestartBtn.addEventListener('click', pg(function () { sfx('ui_tap'); restart(); }));
  pauseModesBtn.addEventListener('click', pg(function () { sfx('ui_back'); showModes(); }));
  againBtn.addEventListener('click', pg(function () {
    sfx('ui_tap');
    guardUntil = Date.now() + 250;
    reset();
    start();
    againBtn.blur();
  }));
  modesBtn.addEventListener('click', pg(function () { sfx('ui_back'); showModes(); }));
  var backLink = document.querySelector('.sn-back');
  if (backLink) backLink.addEventListener('click', function () { sfx('ui_back'); });

  // blur any mouse/touch-clicked button so Space/↑/W keep flapping
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (b && e.detail > 0) setTimeout(function () { b.blur(); }, 0);
  });

  canvas.addEventListener('click', function () { if (guarded()) return; flap(); });
  canvas.addEventListener('touchstart', function (e) { e.preventDefault(); if (guarded()) return; flap(); }, { passive: false });

  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var inGame = !gameScreen.hidden;
    if (e.code === 'Escape' || e.key === 'Escape') {
      if (!helpPanel.hidden) { e.preventDefault(); closeHelp(); }
      else if (inGame) { e.preventDefault(); togglePause(); }
      return;
    }
    if (!inGame) return;
    if (e.code === 'KeyP') { if (helpPanel.hidden) togglePause(); return; }
    if (e.code === 'KeyR') { restart(); return; }
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      var a = document.activeElement;
      if (a && a.tagName === 'BUTTON') return; // let focused buttons keep their default behavior
      e.preventDefault();
      if (e.repeat) return;
      flap();
    }
  });

  window.addEventListener('storage', function (e) { if (e.key === 'playmini_lang') applyLang(); });

  var authArea = document.querySelector('.auth-area');
  if (authArea && window.MutationObserver) {
    new MutationObserver(function () { applyAuth(); })
      .observe(authArea, { childList: true, subtree: true, characterData: true });
  }

  applyMode();
  renderModes();
  updateCoins();
  reset();
  applyLang();
  requestAnimationFrame(loop);
})();
