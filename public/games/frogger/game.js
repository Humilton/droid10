(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var canvas = $('froggerCanvas');
  var ctx = canvas.getContext('2d');
  var modeScreen = $('modeScreen'), gameScreen = $('gameScreen');
  var startBtn = $('startBtn'), restartBtn = $('restartBtn'), helpBtn = $('helpBtn'), helpPanel = $('helpPanel'), helpClose = $('helpClose');
  var overPanel = $('overPanel'), overTextEl = $('overText'), againBtn = $('againBtn'), modesBtn = $('modesBtn');
  var pauseBtn = $('pauseBtn'), pauseMenu = $('pauseMenu'), muteBtn = $('muteBtn'), resumeBtn = $('resumeBtn');
  var pauseRestartBtn = $('pauseRestartBtn'), pauseModesBtn = $('pauseModesBtn'), musicSw = $('musicSw'), soundSw = $('soundSw');
  var scoreEl = $('score'), bestEl = $('best'), statusEl = $('status'), levelEl = $('levelTxt'), homesEl = $('homesTxt'), heartsEl = $('hearts');
  var timeValEl = $('timeVal'), timePill = $('timePill'), frTitle = $('frTitle'), modeList = $('modeList'), totalsTxt = $('totalsTxt');

  var CELL = 40, COLS = 11, ROWS = 13, W = 440, H = 520;
  var HOME_ROW = 0, SAFE_ROW = 5, START_ROW = 12, START_COL = 5;
  var HOME_COLS = [1, 3, 5, 7, 9];
  var KEYS = ['easy', 'normal', 'hard'];
  var DEATH_MS = 900, HURT_MS = 450, HOP_MS = 150;

  /* ---------- state ---------- */
  var screen = 'modes';          // modes | game
  var state = 'ready';           // ready | playing | dying | over
  var paused = false;
  var mode = 1, P = params(1);
  var score = 0, lives = 3, round = 1, timeLeft = 45;
  var frog = { col: START_COL, row: START_ROW, cx: START_COL * CELL + CELL / 2, dir: 0, hopT: 0 };
  var maxRowReached = START_ROW;
  var homes = [false, false, false, false, false];
  var lanes = [];
  var hurt = null, dying = null, celeb = null;
  var floaters = [], rings = [];
  var runHome = 0, runRound = 0;
  var lastOver = { score: 0, best: 0, record: false, prevStars: 0, stars: 0, newStars: 0, homeCoins: 0, roundCoins: 0, starCoins: 0 };
  var statusKey = 'ready', statusParams = {};
  var popupAt = 0, ignoreTapUntil = 0, lastTouchEnd = 0;
  var starTimers = [];

  function params(m) {
    return {
      carMul: 0.8 + 0.2 * m, logMul: 0.9 + 0.1 * m, cars: 2 + m, logs: 3,
      time: 60 - 15 * m, lives: 4 - m, rowPts: 5 + 5 * m, homePts: 25 + 25 * m, bonus: 250 + 250 * m,
      thr: [150 + 150 * m, 400 + 400 * m, 600 + 600 * m]
    };
  }

  /* ---------- progress ---------- */
  function num(v) { v = Number(v); return isFinite(v) && v > 0 ? Math.floor(v) : 0; }
  function saveProg() { try { window.localStorage.setItem('frogger-progress-v1', JSON.stringify(prog)); } catch (e) {} }
  function loadProg() {
    var p = { coins: 0, stars: { easy: 0, normal: 0, hard: 0 }, best: { easy: 0, normal: 0, hard: 0 } };
    try {
      var raw = window.localStorage.getItem('frogger-progress-v1');
      if (raw) {
        var o = JSON.parse(raw);
        if (o && typeof o === 'object') {
          p.coins = num(o.coins);
          for (var i = 0; i < KEYS.length; i++) {
            var k = KEYS[i];
            p.stars[k] = Math.min(3, num(o.stars && o.stars[k]));
            p.best[k] = num(o.best && o.best[k]);
          }
        }
      }
    } catch (e) {}
    try {
      var old = window.localStorage.getItem('frogger-best');
      if (old !== null) {
        var ov = parseInt(old, 10) || 0;
        if (ov > p.best.normal) p.best.normal = ov;
        window.localStorage.removeItem('frogger-best');
        window.localStorage.setItem('frogger-progress-v1', JSON.stringify(p));
      }
    } catch (e) {}
    return p;
  }
  var prog = loadProg();
  function setCoins() {
    var a = document.querySelectorAll('.fr-coinnum');
    for (var i = 0; i < a.length; i++) a[i].textContent = String(prog.coins);
  }
  function addCoins(n) { prog.coins += n; saveProg(); setCoins(); }
  function totalStars() { var n = 0; for (var i = 0; i < KEYS.length; i++) n += prog.stars[KEYS[i]]; return n; }

  /* ---------- audio (shared library) ---------- */
  var SFX_SRC = {
    tap: '/shared/audio/ui_tap.mp3', back: '/shared/audio/ui_back.mp3', select: '/shared/audio/tile_select.mp3',
    success: '/shared/audio/match_success.mp3', fail: '/shared/audio/match_fail.mp3', combo: '/shared/audio/combo.mp3',
    settle: '/shared/audio/settle.mp3', collision: '/shared/audio/collision.mp3'
  };
  var sfxEls = {}, bgm = null, musicUnlocked = false;
  var aset = { music: true, sound: true };
  try {
    var as = JSON.parse(window.localStorage.getItem('frogger-audio-v1') || 'null');
    if (as) { aset.music = as.music !== false; aset.sound = as.sound !== false; }
  } catch (e) {}
  function saveAudio() { try { window.localStorage.setItem('frogger-audio-v1', JSON.stringify(aset)); } catch (e) {} }
  try {
    for (var sk in SFX_SRC) { if (Object.prototype.hasOwnProperty.call(SFX_SRC, sk)) { var ae = new Audio(SFX_SRC[sk]); ae.preload = 'auto'; sfxEls[sk] = ae; } }
    bgm = new Audio('/shared/audio/bgm.mp3'); bgm.loop = true; bgm.volume = 0.35; bgm.preload = 'auto';
  } catch (e) {}
  function sfx(name) {
    if (!aset.sound || !sfxEls[name]) return;
    try {
      var c = sfxEls[name].cloneNode(); c.volume = 0.7;
      var pr = c.play(); if (pr && pr.catch) pr.catch(function () {});
    } catch (e) {}
  }
  function syncMusic() {
    if (!bgm) return;
    try {
      if (aset.music && musicUnlocked) { var pr = bgm.play(); if (pr && pr.catch) pr.catch(function () {}); }
      else bgm.pause();
    } catch (e) {}
  }
  function unlockAudio() { if (musicUnlocked) return; musicUnlocked = true; syncMusic(); }
  document.addEventListener('pointerdown', unlockAudio, { once: false });
  document.addEventListener('keydown', unlockAudio, { once: false });
  document.addEventListener('touchstart', unlockAudio, { passive: true });
  function setMuteIcon() {
    var on = aset.music || aset.sound;
    var img = muteBtn.querySelector('img');
    if (img) img.src = on ? 'images/ui/sound-on.webp' : 'images/ui/sound-off.webp';
    else muteBtn.textContent = on ? '♪' : '×';
    muteBtn.setAttribute('aria-pressed', on ? 'false' : 'true');
    musicSw.setAttribute('aria-checked', aset.music ? 'true' : 'false');
    soundSw.setAttribute('aria-checked', aset.sound ? 'true' : 'false');
  }

  /* ---------- images ---------- */
  var IMG = {};
  function load(k, src) { var i = new Image(); i.src = src; IMG[k] = i; }
  load('scene', 'images/scene-frogger.webp');
  load('frog1', 'images/frog-1.webp'); load('frog2', 'images/frog-2.webp');
  load('carRed', 'images/car-red.webp'); load('carBlue', 'images/car-blue.webp'); load('carGreen', 'images/car-green.webp');
  load('truckY', 'images/truck-yellow.webp'); load('truckP', 'images/truck-purple.webp');
  load('log', 'images/log.webp'); load('pad', 'images/pad.webp');
  function ok(i) { return !!(i && i.complete && i.naturalWidth > 0); }
  var CAR_IMG = { 6: 'carRed', 7: 'truckY', 8: 'carBlue', 9: 'truckP', 10: 'carGreen' };
  var CAR_FALLBACK = { 6: '#ef4444', 7: '#f59e0b', 8: '#3b82f6', 9: '#a855f7', 10: '#22c55e' };

  /* ---------- i18n ---------- */
  var I18N = {
    en: {
      back: '‹ All games', title: 'Frogger',
      tagline: 'Dodge the traffic, ride the logs across the river, and fill all five home pads. Three lives — cars, water, and the clock all cost one.',
      modeEasy: 'Easy', modeNormal: 'Normal', modeHard: 'Hard',
      traffic0: 'Slow traffic', traffic1: 'Normal traffic', traffic2: 'Fast traffic',
      livesN: '{n} lives', secs: '{n}s', sec: 's',
      best: 'Best', totals: '★ {n}/9 · Coins {c}',
      start: 'Start', score: 'Score',
      pauseAria: 'Pause', muteAria: 'Sound on/off', restartAria: 'Restart', helpAria: 'Help', canvasAria: 'Frogger game canvas',
      aLeft: 'Hop left', aUp: 'Hop up', aDown: 'Hop down', aRight: 'Hop right',
      livesAria: 'Lives: {n}', round: 'Round {n}', homes: 'Homes {n}/5',
      paused: 'Paused', resume: 'Resume', restart: 'Restart', backModes: 'Back to Modes', music: 'Music', sound: 'Sound',
      helpTitle: 'How to play',
      h1: 'Arrow keys / WASD, swipe, or the on-screen arrows to hop; tap the canvas or press Space to hop up one row.',
      h2: 'Each new row reached scores points (5 / 10 / 15 by mode).',
      h3: 'Reaching a home pad: +25 / 50 / 75.',
      h4: 'All five pads filled: +250 / 500 / 750 bonus and faster traffic.',
      h5: 'Lives — a car, the water, drifting off the edge, or running out of time each cost one. The clock is 60 / 45 / 30 s per attempt.',
      h6: 'Modes — traffic speed ×0.8 / 1.0 / 1.2, lives 4 / 3 / 2, time 60 / 45 / 30 s. Stars by single-run score: 1★ 150 / 300 / 450, 2★ 400 / 800 / 1200, 3★ 600 / 1200 / 1800 (Easy / Normal / Hard).',
      h7: 'Coins — +5 for each home, +10 for each full round, +5 for each star the first time you earn it.',
      h8: 'Progress — stars and best score are saved separately for each mode; your old best score moved to Normal.',
      gotIt: 'Got it',
      overTitle: 'Game over', newRecord: 'New record!', coinsTitle: 'Coins earned',
      cHomes: 'Homes reached +{n}', cRounds: 'Rounds cleared +{n}', cStars: 'New stars +{n}', bestLine: 'Best {n}',
      playAgain: 'Play again',
      ready: 'Press Start', playing: 'Playing — hop to a home pad!',
      r_river: 'swept away in the river', r_edge: 'drifted off the edge', r_traffic: 'hit by traffic', r_time: 'ran out of time',
      ouch: 'Ouch — {r}. {l} Keep hopping!', left1: '1 life left.', leftN: '{n} lives left.',
      dying: 'Oh no — {r}!',
      notPad: 'That spot is not a home pad — try one of the five pads!',
      filledPad: 'That home is already filled — pick another pad!',
      home: 'Home! +{p}. {n}/5 pads filled.',
      allHome: 'All five homes filled! +{b} bonus. Round {n} — faster traffic!',
      over: 'Game over — score {s}, best {b}.'
    },
    zh: {
      back: '‹ 全部游戏', title: '青蛙过河',
      tagline: '躲开来往的车辆，跳过河上的原木，平安把青蛙送到对岸的家。撞车、落水、超时都要命。',
      modeEasy: '简单', modeNormal: '普通', modeHard: '困难',
      traffic0: '慢速车流', traffic1: '普通车流', traffic2: '快速车流',
      livesN: '{n} 条命', secs: '{n} 秒', sec: '秒',
      best: '最好成绩', totals: '★ {n}/9 · 金币 {c}',
      start: '开始', score: '分数',
      pauseAria: '暂停', muteAria: '声音开关', restartAria: '重新开始', helpAria: '帮助', canvasAria: '青蛙过河游戏画布',
      aLeft: '向左跳', aUp: '向上跳', aDown: '向下跳', aRight: '向右跳',
      livesAria: '剩余命数：{n}', round: '第 {n} 轮', homes: '到家 {n}/5',
      paused: '已暂停', resume: '继续', restart: '重新开始', backModes: '返回模式选择', music: '音乐', sound: '音效',
      helpTitle: '玩法',
      h1: '方向键 / WASD、滑动或屏幕方向键跳跃；轻点画布或按空格向上跳一格。',
      h2: '每到达一个新行得分（简单 5 / 普通 10 / 困难 15）。',
      h3: '跳进一个家：+25 / 50 / 75 分。',
      h4: '五个家全满：奖励 +250 / 500 / 750，车流更快。',
      h5: '命数——撞车、掉进河里、被原木带出边缘或时间到了各丢 1 条。每次限时 60 / 45 / 30 秒。',
      h6: '三种模式——车速 ×0.8 / 1.0 / 1.2，命数 4 / 3 / 2，限时 60 / 45 / 30 秒。星星按单局总分给：1★ 150 / 300 / 450，2★ 400 / 800 / 1200，3★ 600 / 1200 / 1800（简单 / 普通 / 困难）。',
      h7: '金币——每到一个家 +5，五家全满 +10，每颗星首次获得 +5。',
      h8: '进度——各模式星星与最好成绩分开记；旧版最好成绩已迁入普通模式。',
      gotIt: '知道了',
      overTitle: '游戏结束', newRecord: '刷新纪录！', coinsTitle: '获得金币',
      cHomes: '到家 +{n}', cRounds: '完成回合 +{n}', cStars: '新得星星 +{n}', bestLine: '最好成绩 {n}',
      playAgain: '再玩一次',
      ready: '点击开始', playing: '进行中——跳向终点的家！',
      r_river: '被河水冲走了', r_edge: '被带出了边缘', r_traffic: '被车撞了', r_time: '时间到了',
      ouch: '哎呀——{r}。{l}继续跳！', left1: '还剩 1 条命。', leftN: '还剩 {n} 条命。',
      dying: '糟了——{r}！',
      notPad: '那里不是家——请跳向五个家之一！',
      filledPad: '这个家已经满了——换一个吧！',
      home: '到家了！+{p}。已满 {n}/5。',
      allHome: '五个家全满！奖励 +{b}。第 {n} 轮——车流更快！',
      over: '游戏结束——得分 {s}，最好成绩 {b}。'
    }
  };
  var AUTH = { en: 'Log in', zh: '登录' };
  var lang = 'en';

  function getLang() {
    try {
      var v = window.localStorage.getItem('playmini_lang') || '';
      return v.indexOf('zh') === 0 ? 'zh' : 'en';
    } catch (e) { return 'en'; }
  }
  function T(key, p) {
    var d = I18N[lang] || I18N.en;
    var s = d[key];
    if (s === undefined) s = I18N.en[key];
    if (s === undefined) s = key;
    if (p) { for (var k in p) { if (Object.prototype.hasOwnProperty.call(p, k)) s = s.split('{' + k + '}').join(String(p[k])); } }
    return s;
  }
  function applyAuth() {
    var area = document.querySelector('.auth-area');
    if (!area) return;
    var els = area.querySelectorAll('[data-auth-action="login"]');
    if (!els.length) els = area.querySelectorAll('button,a');
    for (var i = 0; i < els.length; i++) {
      var t = (els[i].textContent || '').trim();
      if ((t === AUTH.en || t === AUTH.zh) && t !== AUTH[lang]) els[i].textContent = AUTH[lang];
    }
  }
  function applyLang() {
    lang = getLang();
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = lang === 'zh' ? '青蛙过河 — PlayMini' : 'Frogger — PlayMini';
    var a, i;
    a = document.querySelectorAll('[data-i18n]');
    for (i = 0; i < a.length; i++) a[i].textContent = T(a[i].getAttribute('data-i18n'));
    a = document.querySelectorAll('[data-i18n-aria]');
    for (i = 0; i < a.length; i++) a[i].setAttribute('aria-label', T(a[i].getAttribute('data-i18n-aria')));
    renderModes();
    refreshTexts();
    if (!overPanel.hidden) renderOver(false);
    applyAuth();
  }

  /* ---------- mode screen ---------- */
  function modeName(m) { return T(['modeEasy', 'modeNormal', 'modeHard'][m]); }
  function starImg() { return '<img src="images/ui/star.webp" alt="" onerror="this.parentNode.textContent=\'★\'">'; }
  function renderModes() {
    var html = '';
    for (var m = 0; m < 3; m++) {
      var k = KEYS[m], pp = params(m), st = prog.stars[k], b = prog.best[k];
      html += '<button type="button" class="fr-mode ' + k + '" data-mode="' + m + '">' +
        '<span class="fr-mode-main"><span class="fr-mode-name">' + modeName(m) + '</span>' +
        '<span class="fr-mode-desc">' + T('traffic' + m) + ' · ' + T('livesN', { n: pp.lives }) + ' · ' + T('secs', { n: pp.time }) + '</span></span>' +
        '<span class="fr-mode-side"><span class="fr-stars">';
      for (var i = 0; i < 3; i++) html += '<span class="fr-star' + (i < st ? '' : ' off') + '">' + starImg() + '</span>';
      html += '</span><span class="fr-mode-best"><img src="images/ui/trophy.webp" alt="" onerror="this.style.display=\'none\'">' + T('best') + ' ' + (b > 0 ? b : '—') + '</span></span></button>';
    }
    modeList.innerHTML = html;
    var cards = modeList.querySelectorAll('.fr-mode');
    for (var j = 0; j < cards.length; j++) {
      cards[j].addEventListener('click', (function (el) {
        return function () { selectMode(parseInt(el.getAttribute('data-mode'), 10)); try { el.blur(); } catch (e) {} };
      })(cards[j]));
    }
    totalsTxt.textContent = T('totals', { n: totalStars(), c: prog.coins });
  }

  function showModes() {
    closePauseSilent();
    helpPanel.hidden = true; syncPaused();
    screen = 'modes';
    gameScreen.hidden = true; modeScreen.hidden = false;
    renderModes(); setCoins();
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  function selectMode(m) {
    mode = m; P = params(m);
    screen = 'game';
    modeScreen.hidden = true; gameScreen.hidden = false;
    ignoreTapUntil = Date.now() + 250;
    sfx('tap');
    resetGame();
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  /* ---------- game ---------- */
  function speedFactor() { return 1 + (round - 1) * 0.18; }

  function buildLanes() {
    var defs = [
      { row: 1, kind: 'log', dir: 1, speed: 0.9, len: 3, color: '#92400e' },
      { row: 2, kind: 'log', dir: -1, speed: 1.2, len: 4, color: '#78350f' },
      { row: 3, kind: 'log', dir: 1, speed: 1.0, len: 3, color: '#92400e' },
      { row: 4, kind: 'log', dir: -1, speed: 1.5, len: 3, color: '#78350f' },
      { row: 6, kind: 'car', dir: -1, speed: 1.4, len: 1, color: '#ef4444' },
      { row: 7, kind: 'car', dir: 1, speed: 1.1, len: 2, color: '#f59e0b' },
      { row: 8, kind: 'car', dir: -1, speed: 1.7, len: 1, color: '#3b82f6' },
      { row: 9, kind: 'car', dir: 1, speed: 1.3, len: 2, color: '#a855f7' },
      { row: 10, kind: 'car', dir: -1, speed: 1.9, len: 1, color: '#22c55e' }
    ];
    lanes = defs.map(function (d) {
      var items = [];
      var count = d.kind === 'car' ? P.cars : P.logs;
      for (var i = 0; i < count; i++) items.push({ x: i * (W / count) + (d.dir === 1 ? 0 : 40) });
      return { row: d.row, kind: d.kind, dir: d.dir, speed: d.speed, len: d.len, color: d.color, items: items };
    });
  }
  function laneSpeed(l) { return l.speed * (l.kind === 'car' ? P.carMul : P.logMul) * speedFactor(); }

  function resetFrog() {
    frog.col = START_COL; frog.row = START_ROW; frog.cx = START_COL * CELL + CELL / 2;
    frog.dir = 0; frog.hopT = 0;
    maxRowReached = START_ROW;
  }

  function resetGame() {
    state = 'ready';
    helpPanel.hidden = true; pauseMenu.hidden = true; overPanel.hidden = true;
    helpBtn.setAttribute('aria-expanded', 'false');
    clearStarTimers();
    syncPaused();
    P = params(mode);
    score = 0; lives = P.lives; round = 1; timeLeft = P.time;
    homes = [false, false, false, false, false];
    hurt = null; dying = null; celeb = null; floaters = []; rings = [];
    runHome = 0; runRound = 0;
    buildLanes();
    resetFrog();
    updateBar('ready');
    updateTime();
    render();
  }

  function start() {
    if (state !== 'ready') return;
    state = 'playing';
    timeLeft = P.time;
    ignoreTapUntil = Date.now() + 250;
    sfx('tap');
    updateBar('playing');
  }

  function restartNow() { resetGame(); start(); }

  function filledCount() {
    var n = 0;
    for (var i = 0; i < homes.length; i++) { if (homes[i]) n++; }
    return n;
  }

  function statusText() {
    var p = statusParams || {};
    switch (statusKey) {
      case 'ouch': return T('ouch', { r: T('r_' + p.r), l: T(p.n === 1 ? 'left1' : 'leftN', { n: p.n }) });
      case 'dying': return T('dying', { r: T('r_' + p.r) });
      case 'over': return T('over', { s: lastOver.score, b: lastOver.best });
      case 'home': return T('home', { n: p.n, p: p.p });
      case 'allHome': return T('allHome', { n: p.n, b: p.b });
      default: return T(statusKey);
    }
  }

  function refreshTexts() {
    levelEl.textContent = T('round', { n: round });
    homesEl.textContent = T('homes', { n: filledCount() });
    heartsEl.setAttribute('aria-label', T('livesAria', { n: lives }));
    var hh = '';
    for (var i = 0; i < P.lives; i++) hh += '<i class="' + (i < lives ? 'on' : '') + '">♥</i>';
    heartsEl.innerHTML = hh;
    statusEl.textContent = statusText();
    frTitle.textContent = lang === 'zh' ? (modeName(mode) + ' · ' + score + ' 分') : (modeName(mode) + ' · ' + score);
    startBtn.hidden = !(screen === 'game' && state === 'ready');
    setMuteIcon();
  }

  function updateBar(key, p) {
    if (key) { statusKey = key; statusParams = p || {}; }
    scoreEl.textContent = String(score);
    bestEl.textContent = String(Math.max(prog.best[KEYS[mode]], 0));
    setCoins();
    refreshTexts();
  }

  function updateTime() {
    var s = Math.max(0, Math.ceil(timeLeft));
    timeValEl.textContent = String(s);
    if (timeLeft <= 10 && state === 'playing') timePill.classList.add('low'); else timePill.classList.remove('low');
  }

  function tickTimer(dt) {
    timeLeft -= dt / 1000;
    updateTime();
    if (timeLeft <= 0) { timeLeft = 0; loseLife('time'); }
  }

  function addFloat(x, y, text, size) { floaters.push({ x: x, y: y, text: text, t: 0, size: size || 20 }); }

  function finalizeRun() {
    var key = KEYS[mode];
    var record = score > prog.best[key];
    var prev = prog.stars[key];
    var earned = 0;
    for (var i = 0; i < 3; i++) if (score >= P.thr[i]) earned = i + 1;
    var stars = Math.max(prev, earned);
    var newStars = Math.max(0, earned - prev);
    if (record) prog.best[key] = score;
    prog.stars[key] = stars;
    var starCoins = newStars * 5;
    prog.coins += starCoins;
    saveProg(); setCoins();
    lastOver = { score: score, best: prog.best[key], record: record, prevStars: prev, stars: stars, newStars: newStars, homeCoins: runHome, roundCoins: runRound, starCoins: starCoins };
  }

  function startDeathAnim(reason) {
    finalizeRun();
    state = 'dying';
    dying = { t: 0, kind: reason === 'traffic' ? 'star' : 'splash', reason: reason };
    updateTime();
    updateBar('dying', { r: reason });
  }

  function loseLife(reason) {
    lives--;
    sfx('collision'); sfx('fail');
    var cy = frog.row * CELL + CELL / 2;
    if (lives <= 0) { startDeathAnim(reason); return; }
    hurt = { t: HURT_MS, kind: reason === 'traffic' ? 'star' : 'splash', x: frog.cx, y: cy };
    updateBar('ouch', { r: reason, n: lives });
  }

  function reachHome() {
    var idx = HOME_COLS.indexOf(frog.col);
    if (idx === -1) {
      resetFrog(); timeLeft = P.time; updateTime();
      updateBar('notPad');
      return;
    }
    if (homes[idx]) {
      resetFrog(); timeLeft = P.time; updateTime();
      updateBar('filledPad');
      return;
    }
    homes[idx] = true;
    score += P.homePts;
    runHome += 5; addCoins(5);
    sfx('success');
    addFloat(HOME_COLS[idx] * CELL + CELL / 2, 30, '+' + P.homePts, 22);
    var filled = filledCount();
    resetFrog(); timeLeft = P.time; updateTime();
    if (filled === 5) {
      score += P.bonus;
      runRound += 10; addCoins(10);
      round++;
      celeb = { t: 0 };
      addFloat(W / 2, 120, '+' + P.bonus, 32);
      sfx('combo');
      homes = [false, false, false, false, false];
      buildLanes();
      updateBar('allHome', { n: round, b: P.bonus });
    } else {
      updateBar('home', { n: filled, p: P.homePts });
    }
  }

  function move(dx, dy) {
    if (screen !== 'game' || state !== 'playing' || paused || hurt) return;
    var nc = frog.col + dx;
    var nr = frog.row + dy;
    if (nc < 0 || nc >= COLS || nr < 0 || nr >= ROWS) return;
    frog.dir = dx > 0 ? 1 : (dx < 0 ? 3 : (dy > 0 ? 2 : 0));
    frog.hopT = HOP_MS;
    frog.col = nc; frog.row = nr;
    frog.cx = nc * CELL + CELL / 2;
    if (nr !== HOME_ROW) sfx('select');
    if (nr < maxRowReached) {
      score += (maxRowReached - nr) * P.rowPts;
      maxRowReached = nr;
    }
    if (nr === HOME_ROW) { reachHome(); return; }
    updateBar('playing');
  }

  function laneForRow(row) {
    for (var i = 0; i < lanes.length; i++) { if (lanes[i].row === row) return lanes[i]; }
    return null;
  }

  function moveLanes(k) {
    for (var li = 0; li < lanes.length; li++) {
      var lane = lanes[li];
      var v = lane.dir * laneSpeed(lane) * k;
      var w = lane.len * CELL;
      for (var ii = 0; ii < lane.items.length; ii++) {
        var it = lane.items[ii];
        it.x += v;
        if (lane.dir === 1 && it.x > W + 40) it.x = -w - 60;
        if (lane.dir === -1 && it.x + w < -40) it.x = W + 60;
      }
    }
  }

  function updateFx(dt) {
    var i;
    if (frog.hopT > 0) frog.hopT -= dt;
    for (i = floaters.length - 1; i >= 0; i--) { floaters[i].t += dt; if (floaters[i].t > 900) floaters.splice(i, 1); }
    for (i = rings.length - 1; i >= 0; i--) { rings[i].t += dt; if (rings[i].t > 600) rings.splice(i, 1); }
    if (celeb) { celeb.t += dt; if (celeb.t > 1100) celeb = null; }
  }

  function step(dt) {
    if (paused) return;
    dt = dt || 16.667;
    var k = dt / 16.667;
    updateFx(dt);
    if (state === 'ready' || state === 'over') return;
    moveLanes(k);
    if (state === 'dying') {
      dying.t += dt;
      if (dying.t >= DEATH_MS) showOver();
      return;
    }
    if (hurt) {
      hurt.t -= dt;
      if (hurt.t <= 0) { hurt = null; resetFrog(); timeLeft = P.time; updateTime(); updateBar('playing'); }
      return;
    }
    var laneNow = laneForRow(frog.row);
    if (laneNow && laneNow.kind === 'log') {
      var riding = null;
      for (var j = 0; j < laneNow.items.length; j++) {
        var lg = laneNow.items[j];
        if (frog.cx >= lg.x && frog.cx <= lg.x + laneNow.len * CELL) { riding = lg; break; }
      }
      if (!riding) { loseLife('river'); return; }
      frog.cx += laneNow.dir * laneSpeed(laneNow) * k;
      frog.col = Math.floor(frog.cx / CELL);
      if (frog.cx < 0 || frog.cx > W) { loseLife('edge'); return; }
    }
    if (laneNow && laneNow.kind === 'car') {
      for (var c = 0; c < laneNow.items.length; c++) {
        var car = laneNow.items[c];
        var carL = car.x + 4, carR = car.x + laneNow.len * CELL - 4;
        if (frog.cx > carL && frog.cx < carR) { loseLife('traffic'); return; }
      }
    }
    tickTimer(dt);
  }

  /* ---------- rendering ---------- */
  function drawFallbackScene() {
    for (var r = 0; r < ROWS; r++) {
      var y = r * CELL;
      if (r === HOME_ROW) ctx.fillStyle = '#166534';
      else if (r >= 1 && r <= 4) ctx.fillStyle = '#2563eb';
      else if (r === SAFE_ROW || r === 11 || r === START_ROW) ctx.fillStyle = '#15803d';
      else ctx.fillStyle = '#374151';
      ctx.fillRect(0, y, W, CELL);
      if (r >= 6 && r <= 10) {
        ctx.fillStyle = '#9ca3af';
        for (var d = 0; d < COLS; d++) ctx.fillRect(d * CELL + 12, y + CELL / 2 - 1, 16, 2);
      }
    }
  }

  function drawFrogAt(cx, cy, ang, scale, alpha, hop) {
    var img = hop ? IMG.frog2 : IMG.frog1;
    if (!ok(img)) img = ok(IMG.frog1) ? IMG.frog1 : (ok(IMG.frog2) ? IMG.frog2 : null);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy); ctx.rotate(ang); ctx.scale(scale, scale);
    if (img) ctx.drawImage(img, -20, -20, 40, 40);
    else {
      ctx.fillStyle = '#22c55e';
      ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#052e16';
      ctx.beginPath(); ctx.arc(-6, -8, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(6, -8, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawStarShape(x, y, r, rot) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var rr = i % 2 === 0 ? r : r * 0.45;
      var a = rot - Math.PI / 2 + i * Math.PI / 5;
      var px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = '#ffd24a'; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = '#5a3d0a'; ctx.stroke();
  }

  function drawBurst(kind, x, y, p) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - p * 0.8);
    if (kind === 'splash') {
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath(); ctx.arc(x, y, 8 + p * 30, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(96,165,250,0.85)';
      ctx.beginPath(); ctx.arc(x, y, 4 + p * 20, 0, Math.PI * 2); ctx.stroke();
    } else {
      for (var i = 0; i < 5; i++) {
        var a = i * Math.PI * 2 / 5 + p * 2;
        drawStarShape(x + Math.cos(a) * (6 + p * 26), y + Math.sin(a) * (6 + p * 26), 7, p * 4);
      }
    }
    ctx.restore();
  }

  function render() {
    if (screen !== 'game') return;
    var i, ii, li;
    ctx.clearRect(0, 0, W, H);
    if (ok(IMG.scene)) ctx.drawImage(IMG.scene, 0, 0, W, H); else drawFallbackScene();

    // Home pads
    for (var h = 0; h < HOME_COLS.length; h++) {
      var hx = HOME_COLS[h] * CELL;
      var filled = homes[h] || (celeb && celeb.t >= h * 160);
      if (celeb && celeb.t >= h * 160) {
        var gp = Math.min(1, (celeb.t - h * 160) / 300);
        ctx.save(); ctx.globalAlpha = 0.55 * (1 - Math.max(0, (celeb.t - 800) / 300));
        ctx.fillStyle = '#ffd24a';
        ctx.beginPath(); ctx.arc(hx + CELL / 2, CELL / 2, 14 + gp * 8, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      if (ok(IMG.pad)) ctx.drawImage(IMG.pad, hx + 4, 4, 32, 32);
      else { ctx.fillStyle = '#16a34a'; ctx.beginPath(); ctx.arc(hx + CELL / 2, CELL / 2, 14, 0, Math.PI * 2); ctx.fill(); }
      if (filled) {
        if (ok(IMG.frog1)) ctx.drawImage(IMG.frog1, hx + 6, 6, 28, 28);
        else { ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(hx + CELL / 2, CELL / 2, 10, 0, Math.PI * 2); ctx.fill(); }
      }
    }

    // Lanes
    for (li = 0; li < lanes.length; li++) {
      var lane = lanes[li];
      var ly = lane.row * CELL;
      for (ii = 0; ii < lane.items.length; ii++) {
        var it = lane.items[ii];
        if (lane.kind === 'log') {
          if (ok(IMG.log)) ctx.drawImage(IMG.log, it.x, ly + 6, lane.len * CELL, CELL - 12);
          else { ctx.fillStyle = '#92400e'; ctx.fillRect(it.x, ly + 6, lane.len * CELL, CELL - 12); }
        } else {
          var img = IMG[CAR_IMG[lane.row]];
          var w = lane.len === 1 ? 48 : 88, ch = 29;
          var x = it.x + (lane.len * CELL - w) / 2, y = ly + (CELL - ch) / 2;
          if (ok(img)) {
            if (lane.dir === -1) {
              ctx.save(); ctx.translate(x + w, 0); ctx.scale(-1, 1);
              ctx.drawImage(img, 0, y, w, ch);
              ctx.restore();
            } else ctx.drawImage(img, x, y, w, ch);
          } else {
            ctx.fillStyle = CAR_FALLBACK[lane.row] || lane.color;
            ctx.fillRect(it.x, ly + 7, lane.len * CELL, CELL - 14);
          }
        }
      }
    }

    // Frog
    var cy = frog.row * CELL + CELL / 2;
    var baseAng = frog.dir * Math.PI / 2;
    if (state === 'dying' && dying) {
      var p = Math.min(1, dying.t / DEATH_MS);
      drawFrogAt(frog.cx, cy, baseAng + p * Math.PI * 6, Math.max(0.05, 1 - p), 1 - p * 0.3, false);
      drawBurst(dying.kind, frog.cx, cy, p);
    } else if (hurt) {
      var fl = Math.floor(hurt.t / 75) % 2 ? 0.3 : 1;
      drawFrogAt(frog.cx, cy, baseAng, 1, fl, false);
      drawBurst(hurt.kind, hurt.x, hurt.y, 1 - hurt.t / HURT_MS);
    } else {
      drawFrogAt(frog.cx, cy, baseAng, 1, 1, frog.hopT > 0);
    }

    // Floaters
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (i = 0; i < floaters.length; i++) {
      var f = floaters[i], q = f.t / 900;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - q * q);
      ctx.font = '900 ' + f.size + 'px -apple-system,Segoe UI,Arial,sans-serif';
      ctx.lineWidth = 4; ctx.strokeStyle = '#5a3d0a'; ctx.lineJoin = 'round';
      var fy = f.y - q * 36;
      ctx.strokeText(f.text, f.x, fy);
      ctx.fillStyle = '#ffd24a';
      ctx.fillText(f.text, f.x, fy);
      ctx.restore();
    }
  }

  var lastTs = 0;
  function loop(ts) {
    var dt = lastTs ? Math.min(ts - lastTs, 50) : 16.667;
    lastTs = ts;
    step(dt);
    render();
    requestAnimationFrame(loop);
  }

  /* ---------- game over panel ---------- */
  function clearStarTimers() { while (starTimers.length) clearTimeout(starTimers.pop()); }
  function lightStar(i, ms) {
    starTimers.push(setTimeout(function () {
      var el = overTextEl.querySelector('.fr-ostar[data-i="' + i + '"]');
      if (el) el.classList.add('on');
      sfx('select');
    }, ms));
  }
  function coinRow(text) {
    return '<div><img src="images/ui/coin.webp" alt="" onerror="this.style.display=\'none\'">' + text + '</div>';
  }
  function renderOver(anim) {
    var o = lastOver, i;
    clearStarTimers();
    var html = '';
    if (o.record) html += '<div class="fr-rec">' + T('newRecord') + '</div>';
    html += '<div class="fr-orow"><span class="fr-oscore">' + o.score + '</span><span class="fr-ostars">';
    for (i = 0; i < 3; i++) {
      var lit = i < o.prevStars || (!anim && i < o.stars);
      html += '<span class="fr-ostar' + (lit ? ' on' : '') + '" data-i="' + i + '">' + starImg() + '</span>';
    }
    html += '</span></div>' +
      '<div class="fr-ocoins">' +
      coinRow(T('cHomes', { n: o.homeCoins })) +
      coinRow(T('cRounds', { n: o.roundCoins })) +
      coinRow(T('cStars', { n: o.starCoins })) +
      '</div>' +
      '<div class="fr-obest"><img src="images/ui/trophy.webp" alt="" onerror="this.style.display=\'none\'"> ' + T('bestLine', { n: o.best }) + '</div>';
    overTextEl.innerHTML = html;
    if (anim) {
      var delays = [500, 900, 1300];
      for (i = o.prevStars; i < o.stars; i++) lightStar(i, delays[i]);
    }
  }
  function showOver() {
    state = 'over';
    dying = null;
    popupAt = Date.now();
    overPanel.hidden = false;
    renderOver(true);
    updateBar('over');
    sfx('settle');
    if (lastOver.record) setTimeout(function () { sfx('combo'); }, 250);
  }

  /* ---------- help / pause ---------- */
  function syncPaused() { paused = !pauseMenu.hidden || !helpPanel.hidden; }
  function openHelp() {
    if (screen !== 'game' || !helpPanel.hidden) return;
    popupAt = Date.now();
    helpPanel.hidden = false;
    helpBtn.setAttribute('aria-expanded', 'true');
    syncPaused();
  }
  function closeHelp() {
    helpPanel.hidden = true;
    helpBtn.setAttribute('aria-expanded', 'false');
    syncPaused();
  }
  function openPause() {
    if (screen !== 'game' || state === 'over' || !pauseMenu.hidden || !helpPanel.hidden) return;
    popupAt = Date.now();
    pauseMenu.hidden = false;
    syncPaused();
  }
  function closePauseSilent() { pauseMenu.hidden = true; syncPaused(); }
  function closePause() { closePauseSilent(); }
  function togglePause() { if (!pauseMenu.hidden) closePause(); else openPause(); }

  /* ---------- input ---------- */
  function guarded(btn, fn) {
    btn.addEventListener('click', function (e) {
      if (Date.now() - popupAt < 250) return;
      fn(e);
      try { btn.blur(); } catch (er) {}
    });
  }
  function plain(btn, fn) {
    btn.addEventListener('click', function (e) { fn(e); try { btn.blur(); } catch (er) {} });
  }
  plain(startBtn, start);
  plain(restartBtn, function () { sfx('tap'); resetGame(); });
  plain(helpBtn, function () { sfx('tap'); openHelp(); });
  plain(pauseBtn, function () { sfx('tap'); openPause(); });
  plain(muteBtn, function () {
    var on = aset.music || aset.sound;
    aset.music = !on; aset.sound = !on;
    saveAudio(); syncMusic(); setMuteIcon();
    if (!on) sfx('tap');
  });
  guarded(helpClose, function () { sfx('tap'); closeHelp(); });
  guarded(resumeBtn, function () { sfx('tap'); closePause(); });
  guarded(pauseRestartBtn, function () { sfx('tap'); resetGame(); });
  guarded(pauseModesBtn, function () { sfx('back'); showModes(); });
  guarded(musicSw, function () { aset.music = !aset.music; saveAudio(); syncMusic(); setMuteIcon(); sfx('tap'); });
  guarded(soundSw, function () { aset.sound = !aset.sound; saveAudio(); setMuteIcon(); sfx('tap'); });
  guarded(againBtn, function () { sfx('tap'); restartNow(); });
  guarded(modesBtn, function () { sfx('back'); showModes(); });

  var dp = { dpadUp: [0, -1], dpadDown: [0, 1], dpadLeft: [-1, 0], dpadRight: [1, 0] };
  Object.keys(dp).forEach(function (id) {
    var b = $(id);
    b.addEventListener('click', function () { move(dp[id][0], dp[id][1]); try { b.blur(); } catch (e) {} });
  });

  var touchX = null, touchY = null;
  canvas.addEventListener('touchstart', function (e) {
    var t = e.changedTouches[0];
    touchX = t.clientX; touchY = t.clientY;
  }, { passive: true });
  canvas.addEventListener('touchcancel', function () { touchX = null; touchY = null; }, { passive: true });
  canvas.addEventListener('touchend', function (e) {
    if (touchX === null) return;
    var t = e.changedTouches[0];
    var dx = t.clientX - touchX, dy = t.clientY - touchY;
    touchX = null; touchY = null;
    lastTouchEnd = Date.now();
    if (state !== 'playing' || paused) return;
    if (Date.now() < ignoreTapUntil) return;
    if (Math.abs(dx) < 24 && Math.abs(dy) < 24) { move(0, -1); return; }
    if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : -1, 0);
    else move(0, dy > 0 ? 1 : -1);
  }, { passive: true });
  canvas.addEventListener('click', function (e) {
    if (Date.now() - lastTouchEnd < 400) { e.preventDefault(); e.stopPropagation(); return; }
    if (Date.now() < ignoreTapUntil) return;
    move(0, -1);
  });

  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (screen !== 'game') return;
    var a = document.activeElement;
    if ((e.code === 'Space' || e.code === 'Enter') && a && a.tagName === 'BUTTON') return;
    if (e.key === 'Escape') { e.preventDefault(); if (!helpPanel.hidden) closeHelp(); else togglePause(); return; }
    if (e.code === 'KeyP') { e.preventDefault(); if (helpPanel.hidden) togglePause(); return; }
    if (paused) return;
    if (e.code === 'KeyR') { e.preventDefault(); resetGame(); return; }
    if (e.code === 'Space') {
      e.preventDefault();
      if (state === 'ready') start(); else move(0, -1);
      return;
    }
    var map = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
    var m = map[e.code];
    if (!m) return;
    e.preventDefault();
    move(m[0], m[1]);
  });

  /* ---------- language sync ---------- */
  window.addEventListener('storage', function (e) { if (e.key === 'playmini_lang') applyLang(); });
  var authArea = document.querySelector('.auth-area');
  if (authArea && window.MutationObserver) {
    new MutationObserver(applyAuth).observe(authArea, { childList: true, subtree: true, characterData: true });
  }

  lang = getLang();
  P = params(mode);
  buildLanes();
  setCoins();
  applyLang();
  requestAnimationFrame(loop);
})();
