(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  var canvas = $('asteroidsCanvas');
  var ctx = canvas.getContext('2d');
  var W = canvas.width, H = canvas.height;
  var scoreEl = $('score'), bestEl = $('bestVal'), statusEl = $('status');
  var startBtn = $('startBtn'), restartBtn = $('restartBtn'), helpBtn = $('helpBtn');
  var helpPanel = $('helpPanel'), gotItBtn = $('gotItBtn');
  var overEl = $('overEl'), overText = $('overText'), overNew = $('overNew'), overClose = $('overClose');
  var livesEl = $('lives'), levelEl = $('level'), rocksLeftEl = $('rocksLeft'), levelNameEl = $('levelName');
  var levelScreen = $('levelScreen'), gameScreen = $('gameScreen'), levelGrid = $('levelGrid');
  var endlessBtn = $('endlessBtn'), lvFoot = $('lvFoot');
  var coinVal = $('coinVal'), coinValLv = $('coinValLv');
  var pauseBtn = $('pauseBtn'), muteBtn = $('muteBtn'), pauseMenu = $('pauseMenu');
  var resumeBtn = $('resumeBtn'), pauseRestartBtn = $('pauseRestartBtn'), pauseLevelsBtn = $('pauseLevelsBtn');
  var musicSw = $('musicSw'), soundSw = $('soundSw');
  var clearPanel = $('clearPanel'), clearText = $('clearText');
  var nextBtn = $('nextBtn'), againBtn = $('againBtn'), levelsBtn = $('levelsBtn');
  var toastEl = $('toast');

  var ship, bullets = [], rocks = [], keys = {}, particles = [], floats = [], rings = [];
  var score = 0, lives = 3, level = 1, endless = false, runCoins = 0;
  var state = 'ready';            // ready | playing | dying | clearing | cleared | over
  var inGame = false;
  var helpFlag = false, pauseFlag = false, paused = false;
  var gt = 0, TICK = 1000 / 60, last = 0, acc = 0, raf = 0;
  var deathT = 0, deathDur = 450, deathFatal = false, clearT = 0;
  var comboN = 0, lastKillT = -99999;
  var popupAt = 0, canvasBlockUntil = 0;
  var lang = 'en';
  var statusState = { k: 'press', p: {} };
  var overData = null, clearData = null, clearLit = 0, starTimers = [];
  var infoKey = '', rocksKey = -1, toastTimer = 0, runBaseBest = 0;

  /* ---------- 双语 ---------- */
  var NAMES = {
    en: ['First Flight', 'Gentle Rocks', 'Star Dust', 'Slow Drift', 'Calm Field',
      'Rock Rain', 'Double Trouble', 'Crossfire', 'Dust Cloud', 'Sharp Turn',
      'Stone Storm', 'Heavy Rain', 'Wild Spin', 'Rocky Road', 'Fast Lane',
      'Iron Belt', 'Dense Field', 'Hard Rock', 'Split Second', 'Deep Space',
      'Tempest', 'Thunder Rocks', 'Vortex', 'Meteor Rain', 'Pressure',
      'Gauntlet', 'No Escape', 'Tight Squeeze', 'Swarm', 'Edge Runner',
      'Maelstrom', 'Chaos', 'Spiral', 'Black Rocks', 'Gravity Well',
      'Nebula', 'Purple Haze', 'Star Forge', 'Cosmic Dust', 'Light Years',
      'Void', 'Dark Zone', 'Silent Space', 'Event Horizon', 'Abyss',
      'Apex', 'Final Frontier', 'Legend', 'Star Lord', 'Eternal Run'],
    zh: ['首飞', '轻石', '星尘', '缓漂', '静场',
      '石雨', '双重', '交叉火力', '尘云', '急转',
      '石暴', '密雨', '狂转', '石路', '快道',
      '铁带', '密场', '硬石', '瞬息', '深空',
      '狂风', '雷石', '涡旋', '流星雨', '压境',
      '险关', '无处可逃', '夹缝', '蜂群', '刃行者',
      '大漩涡', '混沌', '螺旋', '黑石', '引力井',
      '星云', '紫雾', '星炉', '宇宙尘', '光年',
      '虚空', '暗区', '寂静太空', '视界', '深渊',
      '巅峰', '最后边疆', '传说', '星主', '永恒之旅']
  };
  var TIERS = {
    en: ['Drift', 'Debris', 'Storm', 'Belt', 'Tempest', 'Gauntlet', 'Maelstrom', 'Nebula', 'Void', 'Apex'],
    zh: ['漂流', '碎片', '风暴', '岩带', '狂暴', '险关', '漩涡', '星云', '虚空', '巅峰']
  };
  var I18N = {
    en: {
      doc: 'Asteroids — PlayMini', back: '‹ All games', title: 'Asteroids',
      intro: 'Pilot your ship through a tumbling asteroid field, blast the big rocks into smaller ones, and clear every level. One hit costs a ship — you have three.',
      endless: 'Endless mode', endlessLocked: 'Clear Level 50 to unlock', endlessToast: 'Clear Level 50 to unlock Endless mode',
      tierHead: '{name} · Levels {a}–{b}', endlessName: 'Endless',
      lvAria: 'Level {n}: {name}, {s} of 3 stars', lvLocked: 'Level {n}: locked',
      score: 'Score', best: 'Best',
      restartAria: 'Restart', helpAria: 'Help', pauseAria: 'Pause', muteAria: 'Sound on/off', canvasAria: 'Asteroids game canvas',
      start: 'Start', overNew: 'New round', overClose: 'Close',
      pauseTitle: 'Paused', resume: 'Resume', restart: 'Restart', backLevels: 'Back to levels', replay: 'Replay',
      music: 'Music', sound: 'Sound', on: 'On', off: 'Off',
      helpTitle: 'How to play',
      help1: 'Rotate: ← → or A / D', help2: 'Thrust: ↑ or W', help3: 'Fire: Space or tap the canvas',
      helpBtns: 'The four on-screen buttons below the canvas: rotate left, thrust, rotate right, fire',
      help4: 'Large rock 20 · medium 50 · small 100 points',
      helpSplit: 'Large rocks break into 2 medium rocks, medium rocks into 2 small rocks',
      help5: 'Clear every rock to finish the level',
      helpLevels: 'Each level has 3 + level number rocks, speed factor 0.5 + level × 0.15; 50 levels plus Endless mode',
      help6: 'You have 3 lives — hitting a rock costs 1',
      helpInvuln: 'After losing a life your ship returns to the center with a short flashing invulnerability',
      helpStars: 'Stars: finishing with 3 / 2 / 1 lives left earns 3 / 2 / 1 stars',
      helpCoins: 'Coins: large rock +2, medium +3, small +5, level clear +20, each star earned for the first time +5',
      helpProgress: 'Progress: stars and best score are saved per level; your old best score was moved into your overall best',
      gotIt: 'Got it', ctrlAria: 'On-screen controls', leftAria: 'Rotate left', thrustAria: 'Thrust', rightAria: 'Rotate right', fireAria: 'Fire', fire: '● Fire',
      level: 'Level {n}', topTitle: 'Level {n} · {s}', topTitleEndless: 'Endless · Level {n} · {s}', livesAria: 'Lives {n}', rocksLeft: 'Rocks left {n}',
      hudLevel: '{name} · {tier}', starsTotal: '★ {n}/150',
      stPress: 'Press Start', stGo: 'Level {n} — blast them all!', stLost: 'Ship lost! {n} left — keep flying.',
      stNext: 'Level {n} — faster rocks ahead!', stClear: 'Level clear!', stOver: 'Game over! Final score: {s}',
      floatClear: 'Level clear!', combo: 'Combo ×{n}',
      clearTitle: 'Level clear!', overTitle: 'Game over', ovScore: 'Score', ovBest: 'Best', newRecord: 'New record!',
      cRocks: 'Rocks smashed', cClear: 'Level clear', cStars: 'New stars', cStarsZero: 'Stars earned', cTotal: 'Coins',
      endlessUnlocked: 'Endless mode unlocked!', next: 'Next level', endlessGo: 'Play Endless'
    },
    zh: {
      doc: '小行星 — PlayMini', back: '‹ 全部游戏', title: '小行星',
      intro: '驾驶飞船穿过翻滚的小行星带，把大石头打碎成小石头，清光每一关。撞上一次丢一条命——一共三条。',
      endless: '无尽模式', endlessLocked: '打通第 50 关解锁', endlessToast: '打通第 50 关后解锁无尽模式',
      tierHead: '{name} · 第 {a}–{b} 关', endlessName: '无尽',
      lvAria: '第 {n} 关：{name}，{s}/3 颗星', lvLocked: '第 {n} 关：未解锁',
      score: '分数', best: '最好',
      restartAria: '重开', helpAria: '帮助', pauseAria: '暂停', muteAria: '声音开/关', canvasAria: '小行星游戏画布',
      start: '开始', overNew: '新局', overClose: '关闭',
      pauseTitle: '已暂停', resume: '继续', restart: '重新开始', backLevels: '返回关卡', replay: '重玩',
      music: '音乐', sound: '音效', on: '开', off: '关',
      helpTitle: '玩法',
      help1: '旋转：← → 或 A / D', help2: '推进：↑ 或 W', help3: '开火：空格或点击画布',
      helpBtns: '画布下方的四个屏幕按钮：左旋、推进、右旋、开火',
      help4: '大 20 分 · 中 50 分 · 小 100 分',
      helpSplit: '大石碎成 2 颗中石，中石碎成 2 颗小石',
      help5: '清光全部小行星即可过关',
      helpLevels: '每关石数 3 + 关号，速度系数 0.5 + 关号 × 0.15；共 50 关 + 无尽模式',
      help6: '共有 3 条命——撞上小行星丢 1 条',
      helpInvuln: '丢命后飞船回到中央，有短暂的无敌闪烁',
      helpStars: '星星：过关时剩 3 / 2 / 1 条命，得 3 / 2 / 1 颗星',
      helpCoins: '金币：大石 +2、中石 +3、小石 +5、过关 +20、每颗星首次获得 +5',
      helpProgress: '进度：每关的星星与最好成绩分开记录；旧版最好成绩已迁入总最好成绩',
      gotIt: '知道了', ctrlAria: '屏幕操作按钮', leftAria: '左旋', thrustAria: '推进', rightAria: '右旋', fireAria: '开火', fire: '● 开火',
      level: '第 {n} 关', topTitle: '第 {n} 关 · {s} 分', topTitleEndless: '无尽 · 第 {n} 关 · {s} 分', livesAria: '命数 {n}', rocksLeft: '剩余 {n} 颗',
      hudLevel: '{name} · {tier}', starsTotal: '★ {n}/150',
      stPress: '点击开始', stGo: '第 {n} 关 — 全部击碎！', stLost: '飞船被毁！还剩 {n} 条命，继续飞。',
      stNext: '第 {n} 关 — 小行星更快了！', stClear: '过关！', stOver: '游戏结束！最终得分：{s}',
      floatClear: '过关！', combo: '连击 ×{n}',
      clearTitle: '过关！', overTitle: '游戏结束', ovScore: '得分', ovBest: '最好', newRecord: '刷新纪录！',
      cRocks: '击碎小行星', cClear: '过关奖励', cStars: '新得星星', cStarsZero: '获得星星', cTotal: '金币',
      endlessUnlocked: '无尽模式已解锁！', next: '下一关', endlessGo: '进入无尽模式'
    }
  };
  var AUTH = { en: 'Log in', zh: '登录' };

  function getLang() {
    try { return /^zh/i.test(localStorage.getItem('playmini_lang') || '') ? 'zh' : 'en'; } catch (e) { return 'en'; }
  }
  function T(k, p) {
    var s = I18N[lang] && I18N[lang][k];
    if (typeof s !== 'string') s = I18N.en[k];
    if (typeof s !== 'string') return k;
    if (p) {
      for (var key in p) {
        if (Object.prototype.hasOwnProperty.call(p, key)) s = s.split('{' + key + '}').join(String(p[key]));
      }
    }
    return s;
  }
  function lvName(n) { return NAMES[lang][n - 1] || ''; }
  function tierIdx(n) { return Math.min(9, Math.floor((n - 1) / 5)); }
  function tierName(n) { return n > 50 ? T('endlessName') : TIERS[lang][tierIdx(n)]; }
  function diffClass(n) { return n <= 10 ? 'as-d-g' : n <= 25 ? 'as-d-y' : n <= 40 ? 'as-d-o' : 'as-d-r'; }
  function imgHTML(name, cls, fb) {
    return '<img class="' + cls + '" src="images/ui/' + name + '.webp" alt="" data-fb="' + fb + '" onerror="asImgFail(this)">';
  }

  /* ---------- 图片 ---------- */
  var IMG = {};
  function loadImg(key, src) {
    var o = { img: new Image(), ok: false };
    o.img.onload = function () { o.ok = true; };
    o.img.onerror = function () { o.ok = false; };
    o.img.src = src;
    IMG[key] = o;
  }
  loadImg('bg', 'images/bg-space.webp');
  loadImg('ship', 'images/ship.webp');
  loadImg('rockL', 'images/rock-large.webp');
  loadImg('rockM', 'images/rock-medium.webp');
  loadImg('rockS', 'images/rock-small.webp');

  /* ---------- 音频（共享音频库） ---------- */
  var SND = '/shared/audio/';
  var audioPrefs = { music: true, sound: true };
  try {
    var ap = JSON.parse(localStorage.getItem('asteroids-audio-v1') || 'null');
    if (ap && typeof ap === 'object') { audioPrefs.music = ap.music !== false; audioPrefs.sound = ap.sound !== false; }
  } catch (e) {}
  function saveAudio() { try { localStorage.setItem('asteroids-audio-v1', JSON.stringify(audioPrefs)); } catch (e) {} }
  var sfxBase = {};
  ['ui_tap', 'ui_back', 'tile_select', 'match_success', 'match_fail', 'combo', 'settle', 'collision'].forEach(function (n) {
    try { var a = new Audio(SND + n + '.mp3'); a.preload = 'auto'; sfxBase[n] = a; } catch (e) {}
  });
  function sfx(n, vol) {
    if (!audioPrefs.sound) return;
    var b = sfxBase[n];
    if (!b) return;
    try {
      var a = b.cloneNode(); a.volume = vol == null ? 0.7 : vol;
      var p = a.play(); if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }
  var bgm = null, gestured = false;
  try { bgm = new Audio(SND + 'bgm.mp3'); bgm.loop = true; bgm.volume = 0.35; } catch (e) {}
  function syncBgm() {
    if (!bgm) return;
    try {
      if (audioPrefs.music && gestured && !document.hidden) { var p = bgm.play(); if (p && p.catch) p.catch(function () {}); }
      else bgm.pause();
    } catch (e) {}
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    document.addEventListener(ev, function () { if (!gestured) { gestured = true; syncBgm(); } }, { passive: true });
  });
  document.addEventListener('visibilitychange', syncBgm);
  function renderAudio() {
    var anyOn = audioPrefs.music || audioPrefs.sound;
    pauseBtn.innerHTML = imgHTML('pause', 'as-pi', 'II');
    muteBtn.innerHTML = imgHTML(anyOn ? 'sound-on' : 'sound-off', 'as-mi', anyOn ? '♪' : '✕');
    musicSw.textContent = T(audioPrefs.music ? 'on' : 'off');
    soundSw.textContent = T(audioPrefs.sound ? 'on' : 'off');
    musicSw.className = 'as-swbtn' + (audioPrefs.music ? ' on' : '');
    soundSw.className = 'as-swbtn' + (audioPrefs.sound ? ' on' : '');
    musicSw.setAttribute('aria-checked', audioPrefs.music ? 'true' : 'false');
    soundSw.setAttribute('aria-checked', audioPrefs.sound ? 'true' : 'false');
  }

  /* ---------- 进度 ---------- */
  var PKEY = 'asteroids-progress-v1', OLDKEY = 'asteroidsBest';
  var progress = { coins: 0, stars: {}, best: {}, bestOverall: 0, unlocked: 1 };
  function saveProgress() { try { localStorage.setItem(PKEY, JSON.stringify(progress)); } catch (e) {} }
  function migrateBest() {
    try {
      var o = localStorage.getItem(OLDKEY);
      if (o !== null) {
        var v = parseInt(o, 10) || 0;
        if (v > progress.bestOverall) progress.bestOverall = v;
        localStorage.removeItem(OLDKEY);
        saveProgress();
      }
    } catch (e) {}
  }
  function loadProgress() {
    var p = null;
    try { p = JSON.parse(localStorage.getItem(PKEY) || 'null'); } catch (e) { p = null; }
    if (!p || typeof p !== 'object') p = {};
    progress = {
      coins: Math.max(0, +p.coins || 0),
      stars: (p.stars && typeof p.stars === 'object') ? p.stars : {},
      best: (p.best && typeof p.best === 'object') ? p.best : {},
      bestOverall: Math.max(0, +p.bestOverall || 0),
      unlocked: Math.min(51, Math.max(1, +p.unlocked || 1))
    };
    migrateBest();
  }
  function updateCoins() {
    coinVal.textContent = String(progress.coins);
    coinValLv.textContent = String(progress.coins);
  }
  function totalStars() {
    var t = 0;
    for (var i = 1; i <= 50; i++) t += Math.min(3, Math.max(0, progress.stars[i] | 0));
    return t;
  }

  /* ---------- 状态行 / 文案 ---------- */
  var STATUS_KEY = { press: 'stPress', go: 'stGo', lost: 'stLost', next: 'stNext', clear: 'stClear', over: 'stOver' };
  function renderStatus() {
    statusEl.textContent = T(STATUS_KEY[statusState.k] || 'stPress', statusState.p);
  }
  function setStatus(k, p) { statusState = { k: k, p: p || {} }; renderStatus(); }

  function applyAuth() {
    var area = document.querySelector('.auth-area');
    if (!area) return;
    var txt = AUTH[lang];
    var els = area.querySelectorAll('button,a');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var cur = (el.textContent || '').trim();
      if (el.getAttribute('data-auth-action') === 'login' || cur === '登录' || cur === 'Log in') {
        if (cur !== txt) el.textContent = txt;
      }
    }
  }

  function applyLang() {
    lang = getLang();
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = T('doc');
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = T(el.getAttribute('data-i18n'));
      if (typeof v === 'string') el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      el.setAttribute('aria-label', T(el.getAttribute('data-i18n-aria')));
    });
    renderStatus();
    renderOver();
    renderClear();
    renderInfo(true);
    renderLevels();
    renderAudio();
    updateHud();
    applyAuth();
  }

  /* ---------- 关卡页 ---------- */
  function renderLevels() {
    var h = '';
    for (var tier = 0; tier < 10; tier++) {
      h += '<div class="as-tier">' + T('tierHead', { name: TIERS[lang][tier], a: tier * 5 + 1, b: tier * 5 + 5 }) + '</div>';
      for (var j = 1; j <= 5; j++) {
        var n = tier * 5 + j;
        var open = n <= progress.unlocked;
        var st = Math.min(3, Math.max(0, progress.stars[n] | 0));
        var bs = progress.best[n];
        var nm = lvName(n);
        if (open) {
          h += '<button type="button" class="as-lv ' + diffClass(n) + '" data-lv="' + n + '" aria-label="' + T('lvAria', { n: n, name: nm, s: st }) + '">' +
            '<span class="as-lv-n">' + n + '</span><span class="as-lv-name">' + nm + '</span><span class="as-lv-stars">';
          for (var s = 0; s < 3; s++) h += s < st ? imgHTML('star', 'as-st', '★') : imgHTML('star-empty', 'as-st', '☆');
          h += '</span><span class="as-lv-best">' + (bs ? bs : '—') + '</span></button>';
        } else {
          h += '<button type="button" class="as-lv ' + diffClass(n) + ' locked" disabled aria-label="' + T('lvLocked', { n: n }) + '">' +
            '<span class="as-lv-n">' + n + '</span><span class="as-lv-name">' + nm + '</span>' +
            imgHTML('lock', 'as-lv-lock', '🔒') + '<span class="as-lv-best">&nbsp;</span></button>';
        }
      }
    }
    levelGrid.innerHTML = h;
    var unlockedEndless = progress.unlocked >= 51;
    endlessBtn.className = 'as-endless' + (unlockedEndless ? '' : ' locked');
    endlessBtn.innerHTML = unlockedEndless ? T('endless') : imgHTML('lock', 'as-lk', '🔒') + '<span>' + T('endlessLocked') + '</span>';
    lvFoot.innerHTML = '<span>' + T('starsTotal', { n: totalStars() }) + '</span><span>' + imgHTML('coin', 'as-fc', '●') + ' ' + progress.coins + '</span>';
    updateCoins();
  }

  function showToast(msg) {
    toastEl.textContent = msg; toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2200);
  }
  function blurActive() { try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {} }
  function blockCanvas() { canvasBlockUntil = performance.now() + 250; }

  function showScreen(which) {
    inGame = which === 'game';
    levelScreen.hidden = inGame;
    gameScreen.hidden = !inGame;
    if (!inGame) { pauseFlag = false; helpFlag = false; pauseMenu.hidden = true; helpPanel.hidden = true; syncPaused(); }
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  function selectLevel(n, isEndless) {
    if (isEndless) { if (progress.unlocked < 51) return; }
    else if (n > progress.unlocked || n < 1 || n > 50) return;
    endless = !!isEndless;
    level = n;
    sfx('tile_select');
    showScreen('game');
    newGame();
    blockCanvas();
    blurActive();
  }

  function backToLevels() {
    cancelClearTimers();
    hideOver(); hideClear();
    pauseFlag = false; pauseMenu.hidden = true; helpFlag = false; helpPanel.hidden = true; syncPaused();
    state = 'ready';
    renderLevels();
    showScreen('levels');
  }

  /* ---------- 游戏逻辑（核心保持不变） ---------- */
  function rand(a, b) { return a + Math.random() * (b - a); }
  function dist(x1, y1, x2, y2) { var dx = x2 - x1, dy = y2 - y1; return Math.sqrt(dx * dx + dy * dy); }

  function makeRock(x, y, size) {
    var r = size === 3 ? 52 : size === 2 ? 30 : 16;
    var verts = [];
    for (var i = 0; i < 11; i++) verts.push(rand(0.75, 1.15));
    return { x: x, y: y, vx: rand(-1, 1) * (0.5 + level * 0.15), vy: rand(-1, 1) * (0.5 + level * 0.15), r: r, size: size, verts: verts, rot: rand(0, Math.PI * 2), vr: rand(-0.03, 0.03) };
  }

  function spawnLevel() {
    rocks = [];
    var count = 3 + level;
    for (var i = 0; i < count; i++) {
      var x, y;
      do { x = rand(0, W); y = rand(0, H); } while (dist(x, y, ship.x, ship.y) < 160);
      rocks.push(makeRock(x, y, 3));
    }
  }

  function resetShip() {
    ship = { x: W / 2, y: H / 2, vx: 0, vy: 0, angle: -Math.PI / 2, r: 14, invuln: 120 };
  }

  function newGame() {
    cancelClearTimers();
    score = 0; lives = 3; bullets = []; keys = {}; particles = []; floats = []; rings = [];
    runCoins = 0; comboN = 0; lastKillT = -99999; overData = null; clearData = null;
    runBaseBest = endless ? progress.bestOverall : (progress.best[level] || 0);
    pauseFlag = false; helpFlag = false; pauseMenu.hidden = true; helpPanel.hidden = true; syncPaused();
    hideOver(); hideClear();
    resetShip(); spawnLevel();
    state = 'ready';
    startBtn.hidden = false;
    setStatus('press');
    infoKey = ''; rocksKey = -1;
    updateHud();
  }

  function renderInfo(force) {
    var key = lang + '|' + lives + '|' + level + '|' + endless;
    if (key === infoKey && !force) return;
    infoKey = key;
    var h = '';
    for (var i = 0; i < 3; i++) h += imgHTML('heart', 'as-heart' + (i < lives ? '' : ' off'), '♥');
    livesEl.innerHTML = h;
    livesEl.setAttribute('aria-label', T('livesAria', { n: Math.max(0, lives) }));
    levelEl.textContent = endless ? T('endlessName') + ' · ' + T('level', { n: level }) : T('hudLevel', { name: lvName(level), tier: tierName(level) });
    rocksKey = -1;
  }

  function currentBest() {
    var b = endless ? progress.bestOverall : (progress.best[level] || 0);
    return Math.max(b, score);
  }

  function updateHud() {
    var b = currentBest();
    if (scoreEl.textContent !== String(score)) scoreEl.textContent = score;
    if (bestEl.textContent !== String(b)) bestEl.textContent = b;
    var tt = T(endless ? 'topTitleEndless' : 'topTitle', { n: level, s: score });
    if (levelNameEl.textContent !== tt) levelNameEl.textContent = tt;
    var rl = rocks ? rocks.length : 0;
    if (rl !== rocksKey) { rocksKey = rl; rocksLeftEl.textContent = T('rocksLeft', { n: rl }); }
    renderInfo(false);
  }

  function fire() {
    if (state !== 'playing' || paused) return;
    if (bullets.length >= 6) return;
    bullets.push({ x: ship.x + Math.cos(ship.angle) * 18, y: ship.y + Math.sin(ship.angle) * 18, vx: Math.cos(ship.angle) * 8 + ship.vx, vy: Math.sin(ship.angle) * 8 + ship.vy, life: 55 });
  }

  /* 粒子 / 飘字 / 光环 */
  function spawnParticles(x, y, n, kind) {
    for (var i = 0; i < n; i++) {
      var a = rand(0, Math.PI * 2), sp = kind === 'boom' ? rand(1, 5) : rand(1.5, 4);
      var col = kind === 'boom' ? ['#ffffff', '#7dd3fc', '#fbbf24', '#ff7a45'][i % 4] : (i % 3 === 0 ? '#fff3b0' : '#ffd24a');
      particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t0: gt, life: kind === 'boom' ? rand(600, 900) : 400, color: col, size: kind === 'boom' ? rand(2, 5) : rand(2, 4.5) });
    }
  }
  function addFloat(x, y, text, color, size) {
    floats.push({ x: Math.max(44, Math.min(W - 44, x)), y: Math.max(26, y), text: text, color: color, size: size, t0: gt, life: 900 });
  }
  function addRing(x, y, life, r0, r1, color, flick) {
    rings.push({ x: x, y: y, t0: gt, life: life, r0: r0, r1: r1, color: color, flick: !!flick });
  }
  function drawParticles() {
    particles.forEach(function (p) {
      var k = (gt - p.t0) / p.life; if (k >= 1) return;
      ctx.globalAlpha = 1 - k; ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    });
    rings.forEach(function (g) {
      var k = (gt - g.t0) / g.life; if (k >= 1) return;
      if (g.flick && Math.floor((gt - g.t0) / 60) % 2 === 1) return;
      var r = g.r0 + (g.r1 - g.r0) * k;
      ctx.globalAlpha = (1 - k) * 0.35; ctx.fillStyle = g.color;
      ctx.beginPath(); ctx.arc(g.x, g.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1 - k; ctx.strokeStyle = g.color; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(g.x, g.y, r, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    floats.forEach(function (f) {
      var k = (gt - f.t0) / f.life; if (k >= 1) return;
      ctx.globalAlpha = 1 - k * k;
      ctx.font = '800 ' + f.size + 'px -apple-system,Helvetica,Arial,sans-serif';
      var y = f.y - 34 * k;
      ctx.lineWidth = 4; ctx.strokeStyle = '#5a3d0a'; ctx.strokeText(f.text, f.x, y);
      ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, y);
    });
    ctx.globalAlpha = 1;
  }
  function updateFx() {
    var i;
    for (i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.x += p.vx; p.y += p.vy; p.vx *= 0.97; p.vy *= 0.97;
      if (gt - p.t0 >= p.life) particles.splice(i, 1);
    }
    for (i = floats.length - 1; i >= 0; i--) if (gt - floats[i].t0 >= floats[i].life) floats.splice(i, 1);
    for (i = rings.length - 1; i >= 0; i--) if (gt - rings[i].t0 >= rings[i].life) rings.splice(i, 1);
  }

  function splitRock(rock, idx) {
    var pts = rock.size === 3 ? 20 : rock.size === 2 ? 50 : 100;
    var coins = rock.size === 3 ? 2 : rock.size === 2 ? 3 : 5;
    score += pts;
    if (!endless && score > (progress.best[level] || 0)) progress.best[level] = score;
    if (score > progress.bestOverall) progress.bestOverall = score;
    progress.coins += coins; runCoins += coins; saveProgress(); updateCoins();
    rocks.splice(idx, 1);
    if (rock.size > 1) {
      rocks.push(makeRock(rock.x, rock.y, rock.size - 1));
      rocks.push(makeRock(rock.x, rock.y, rock.size - 1));
    }
    spawnParticles(rock.x, rock.y, 12, 'gold');
    addFloat(rock.x, rock.y, '+' + pts, '#ffd24a', rock.size === 1 ? 26 : rock.size === 2 ? 23 : 21);
    sfx('match_success');
    if (gt - lastKillT <= 1500) comboN += 1; else comboN = 1;
    lastKillT = gt;
    if (comboN >= 3) {
      sfx('combo');
      addFloat(rock.x, rock.y - 26, T('combo', { n: comboN }), '#ff9a5a', 20);
    }
  }

  function showOver() {
    renderOver();
    overEl.hidden = false;
    popupAt = performance.now();
  }
  function hideOver() { overEl.hidden = true; }
  function renderOver() {
    if (!overData) { overText.innerHTML = ''; return; }
    var d = overData;
    overText.innerHTML = '<div class="as-ovt">' + T('overTitle') + '</div>' +
      '<div class="as-ovl">' + T('ovScore') + ' <b>' + d.s + '</b></div>' +
      '<div class="as-ovl">' + T('ovBest') + ' <b>' + d.b + '</b>' + (d.rec ? '<span class="as-new">' + T('newRecord') + '</span>' : '') + '</div>' +
      '<ul class="as-ovcoins"><li><span>' + T('cRocks') + '</span><b>+' + d.c + '</b></li>' +
      '<li><span>' + T('cStarsZero') + '</span><b>0 ★</b></li></ul>';
  }

  function startDeathAnim(fatal) {
    state = 'dying'; deathT = gt; deathFatal = fatal; deathDur = fatal ? 900 : 450;
    bullets = []; keys = {};
    spawnParticles(ship.x, ship.y, fatal ? 40 : 26, 'boom');
    addRing(ship.x, ship.y, deathDur, 8, fatal ? 70 : 48, fatal ? '#ffd24a' : '#fbbf24', true);
  }

  function loseLife() {
    lives -= 1;
    sfx('collision'); sfx('match_fail');
    var fatal = lives <= 0;
    startDeathAnim(fatal);
    if (!fatal) setStatus('lost', { n: lives });
    updateHud();
  }

  function finishDeath() {
    if (deathFatal) {
      state = 'over';
      var rec = score > runBaseBest;
      if (!endless && score > (progress.best[level] || 0)) progress.best[level] = score;
      if (score > progress.bestOverall) progress.bestOverall = score;
      saveProgress();
      overData = { s: score, b: Math.max(endless ? progress.bestOverall : (progress.best[level] || 0), score), rec: rec, c: runCoins };
      setStatus('over', { s: score });
      sfx(rec ? 'combo' : 'settle');
      showOver();
    } else {
      resetShip();
      state = 'playing';
    }
    updateHud();
  }

  function onLevelClear() {
    if (endless) {
      level += 1;
      sfx('settle');
      addFloat(ship.x, ship.y - 30, T('floatClear'), '#ffd24a', 26);
      addRing(ship.x, ship.y, 700, 10, 90, '#ffd24a', false);
      spawnLevel();
      setStatus('next', { n: level });
      infoKey = ''; rocksKey = -1;
      return;
    }
    state = 'clearing'; clearT = gt;
    sfx('settle');
    setStatus('clear');
    spawnParticles(ship.x, ship.y, 36, 'gold');
    addRing(ship.x, ship.y, 800, 10, 110, '#ffd24a', false);
    addRing(ship.x, ship.y, 1000, 6, 160, '#fff3b0', false);
    addFloat(ship.x, ship.y - 30, T('floatClear'), '#ffd24a', 28);
    finalizeClear();
  }

  function finalizeClear() {
    var prevStars = progress.stars[level] | 0;
    var s = Math.max(1, Math.min(3, lives));
    var newStars = Math.max(0, s - prevStars);
    var starCoins = newStars * 5;
    progress.stars[level] = Math.max(prevStars, s);
    var rec = score > runBaseBest;
    if (rec) progress.best[level] = score;
    if (score > progress.bestOverall) progress.bestOverall = score;
    progress.coins += 20 + starCoins;
    progress.unlocked = Math.min(51, Math.max(progress.unlocked, level + 1));
    saveProgress(); updateCoins();
    if (window.PlayMiniProgress) PlayMiniProgress.reportLevel('asteroids', level);
    clearData = { level: level, s: score, stars: progress.stars[level], rec: rec, b: progress.best[level], kc: runCoins, cc: 20, sc: starCoins, unl: level === 50 };
  }

  function showClear() {
    cancelClearTimers();
    clearLit = 0;
    renderClear();
    clearPanel.hidden = false;
    popupAt = performance.now();
    if (!clearData) return;
    for (var i = 0; i < clearData.stars; i++) {
      (function (i) {
        starTimers.push(setTimeout(function () { clearLit = i + 1; renderClear(); sfx('ui_tap', 0.45); }, 500 + i * 400));
      })(i);
    }
    if (clearData.rec) starTimers.push(setTimeout(function () { sfx('combo'); }, 300));
  }
  function cancelClearTimers() { starTimers.forEach(clearTimeout); starTimers = []; }
  function hideClear() { cancelClearTimers(); clearPanel.hidden = true; }

  function renderClear() {
    if (!clearData) { return; }
    var d = clearData, st = '';
    for (var i = 0; i < 3; i++) {
      var lit = i < clearLit;
      st += lit ? imgHTML('star', 'as-st' + (i === clearLit - 1 ? ' pop' : ''), '★') : imgHTML('star-empty', 'as-st', '☆');
    }
    clearText.innerHTML = '<div class="as-ovt">' + T('clearTitle') + '</div>' +
      '<div class="as-ovl">' + T('ovScore') + ' <b>' + d.s + '</b></div>' +
      '<div class="as-ovstars">' + st + '</div>' +
      '<ul class="as-ovcoins"><li><span>' + T('cRocks') + '</span><b>+' + d.kc + '</b></li>' +
      '<li><span>' + T('cClear') + '</span><b>+' + d.cc + '</b></li>' +
      '<li><span>' + T('cStars') + '</span><b>+' + d.sc + '</b></li></ul>' +
      '<div class="as-ovl">' + T('ovBest') + ' <b>' + d.b + '</b>' + (d.rec ? '<span class="as-new">' + T('newRecord') + '</span>' : '') + '</div>' +
      (d.unl ? '<div class="as-unl">' + T('endlessUnlocked') + '</div>' : '');
    nextBtn.textContent = d.unl ? T('endlessGo') : T('next');
  }

  /* 固定步长更新（每步 = 一帧 60Hz，常量沿用原帧制数值） */
  function step() {
    gt += TICK;
    updateFx();
    if (state === 'ready' || state === 'over' || state === 'cleared') return;

    if (state === 'playing') {
      if (keys.left) ship.angle -= 0.09;
      if (keys.right) ship.angle += 0.09;
      if (keys.thrust) { ship.vx += Math.cos(ship.angle) * 0.18; ship.vy += Math.sin(ship.angle) * 0.18; }
    }
    if (state !== 'dying') {
      ship.vx *= 0.99; ship.vy *= 0.99;
      ship.x = (ship.x + ship.vx + W) % W;
      ship.y = (ship.y + ship.vy + H) % H;
      if (ship.invuln > 0) ship.invuln -= 1;
    }

    bullets = bullets.filter(function (b) {
      b.x = (b.x + b.vx + W) % W; b.y = (b.y + b.vy + H) % H; b.life -= 1;
      return b.life > 0;
    });

    if (state === 'playing') {
      for (var i = bullets.length - 1; i >= 0; i--) {
        var hit = false;
        for (var j = rocks.length - 1; j >= 0; j--) {
          if (dist(bullets[i].x, bullets[i].y, rocks[j].x, rocks[j].y) < rocks[j].r) {
            splitRock(rocks[j], j); hit = true; break;
          }
        }
        if (hit) bullets.splice(i, 1);
      }
    }

    rocks.forEach(function (r) {
      r.x = (r.x + r.vx + W) % W; r.y = (r.y + r.vy + H) % H; r.rot += r.vr;
    });

    if (state === 'playing' && ship.invuln === 0) {
      for (var k = 0; k < rocks.length; k++) {
        if (dist(ship.x, ship.y, rocks[k].x, rocks[k].y) < rocks[k].r + ship.r - 2) { loseLife(); break; }
      }
    }

    if (state === 'playing' && rocks.length === 0) onLevelClear();
    if (state === 'dying' && gt - deathT >= deathDur) finishDeath();
    if (state === 'clearing' && gt - clearT >= 1100) { state = 'cleared'; showClear(); }
    updateHud();
  }

  /* ---------- 绘制 ---------- */
  function drawBg() {
    var b = IMG.bg;
    if (b.ok && b.img.naturalWidth) {
      var iw = b.img.naturalWidth, ih = b.img.naturalHeight;
      var s = Math.max(W / iw, H / ih), sw = W / s, sh = H / s;
      ctx.drawImage(b.img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, W, H);
    } else {
      ctx.fillStyle = '#050816'; ctx.fillRect(0, 0, W, H);
    }
  }

  function drawShip() {
    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.angle + Math.PI / 2);
    if (ship.invuln > 0 && Math.floor(ship.invuln / 8) % 2 === 0) ctx.globalAlpha = 0.35;
    if (keys.thrust && state === 'playing') {
      ctx.fillStyle = '#fbbf24'; ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(-5, 16); ctx.lineTo(0, 30 + Math.random() * 8); ctx.lineTo(5, 16); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    if (IMG.ship.ok) {
      ctx.drawImage(IMG.ship.img, -24, -24, 48, 48);
    } else {
      ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(0, -18); ctx.lineTo(12, 14); ctx.lineTo(0, 7); ctx.lineTo(-12, 14); ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    drawBg();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    for (var s = 0; s < 60; s++) ctx.fillRect((s * 97) % W, (s * 53) % H, 2, 2);
    rocks.forEach(function (r) {
      var o = r.size === 3 ? IMG.rockL : r.size === 2 ? IMG.rockM : IMG.rockS;
      var d = r.r * 2;
      ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.rot);
      if (o.ok) {
        ctx.drawImage(o.img, -d / 2, -d / 2, d, d);
      } else {
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 2; ctx.beginPath();
        for (var i = 0; i < r.verts.length; i++) {
          var a = (i / r.verts.length) * Math.PI * 2, rr = r.r * r.verts[i];
          if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        ctx.closePath(); ctx.stroke();
      }
      ctx.restore();
    });
    ctx.fillStyle = '#fde68a';
    bullets.forEach(function (b) { ctx.beginPath(); ctx.arc(b.x, b.y, 3, 0, Math.PI * 2); ctx.fill(); });
    if (state !== 'dying' && state !== 'over') drawShip();
    drawParticles();
  }

  function frame(ts) {
    raf = requestAnimationFrame(frame);
    if (!last) last = ts;
    var dt = Math.min(100, ts - last); last = ts;
    if (!inGame) { acc = 0; return; }
    if (!paused) {
      acc += dt;
      while (acc >= TICK) { step(); acc -= TICK; }
    }
    draw();
  }

  /* ---------- 帮助 / 暂停 ---------- */
  function syncPaused() { paused = helpFlag || pauseFlag; }
  function helpOpen() { return !helpPanel.hidden; }
  function openHelp() {
    helpPanel.hidden = false;
    helpFlag = true; syncPaused();
    keys = {};
    popupAt = performance.now();
    helpBtn.setAttribute('aria-expanded', 'true');
  }
  function closeHelp() {
    if (!helpOpen()) return;
    helpPanel.hidden = true;
    helpFlag = false; syncPaused();
    helpBtn.setAttribute('aria-expanded', 'false');
  }
  function pauseOpen() { return !pauseMenu.hidden; }
  function openPause() {
    if (!inGame || state === 'over' || state === 'cleared' || pauseOpen()) return;
    pauseMenu.hidden = false;
    pauseFlag = true; syncPaused();
    keys = {};
    popupAt = performance.now();
    sfx('ui_tap');
  }
  function closePause() {
    if (!pauseOpen()) return;
    pauseMenu.hidden = true;
    pauseFlag = false; syncPaused();
    keys = {};
  }

  function startRound() {
    closeHelp(); closePause(); hideOver(); hideClear();
    if (state !== 'ready') newGame();
    startBtn.hidden = true;
    state = 'playing';
    keys = {};
    setStatus('go', { n: level });
    blockCanvas();
    updateHud();
  }

  /* ---------- 输入 ---------- */
  function guarded(fn) {
    return function (e) { if (performance.now() - popupAt < 250) return; fn(e); };
  }
  var KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'thrust', KeyW: 'thrust', Space: 'fire' };
  document.addEventListener('keydown', function (e) {
    if (!inGame) return;
    if (e.code === 'Escape') {
      e.preventDefault();
      if (helpOpen()) closeHelp();
      else if (pauseOpen()) closePause();
      else openPause();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'KeyP') {
      if (helpOpen()) return;
      if (pauseOpen()) closePause(); else openPause();
      return;
    }
    if (e.code === 'KeyR') {
      if (helpOpen() || pauseOpen()) return;
      newGame();
      return;
    }
    var k = KEYMAP[e.code];
    if (!k) return;
    var ae = document.activeElement;
    if (k === 'fire' && ae && ae.tagName === 'BUTTON') return; // 空格焦点在按钮上：放行默认行为
    e.preventDefault();
    if (helpOpen() || pauseOpen()) return;
    if (k === 'fire' && !keys.fire) fire();
    keys[k] = true;
  });
  document.addEventListener('keyup', function (e) {
    var k = KEYMAP[e.code];
    if (k) keys[k] = false;
  });

  document.querySelectorAll('.controls button').forEach(function (btn) {
    var k = btn.getAttribute('data-key');
    function down(e) {
      e.preventDefault();
      if (!inGame || paused) return;
      if (k === 'fire') { fire(); return; }
      keys[k] = true;
    }
    function up(e) {
      e.preventDefault();
      keys[k] = false;
      if (e.type === 'mouseup') btn.blur();
    }
    btn.addEventListener('touchstart', down, { passive: false });
    btn.addEventListener('touchend', up, { passive: false });
    btn.addEventListener('touchcancel', up, { passive: false });
    btn.addEventListener('mousedown', down);
    btn.addEventListener('mouseup', up);
    btn.addEventListener('mouseleave', up);
    btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });

  function canvasFire() { if (state === 'playing' && !paused && performance.now() >= canvasBlockUntil) fire(); }
  canvas.addEventListener('click', canvasFire);
  canvas.addEventListener('touchstart', function (e) { e.preventDefault(); canvasFire(); }, { passive: false });

  /* 按钮后统一 blur，避免焦点挡住空格 / 方向键 */
  document.addEventListener('click', function (e) {
    if (e.detail > 0 && e.target && e.target.closest) {
      var b = e.target.closest('button');
      if (b) b.blur();
    }
  });

  levelGrid.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button.as-lv') : null;
    if (!b || b.disabled) return;
    selectLevel(parseInt(b.getAttribute('data-lv'), 10), false);
  });
  endlessBtn.addEventListener('click', function () {
    if (progress.unlocked < 51) { sfx('ui_tap', 0.5); showToast(T('endlessToast')); return; }
    selectLevel(51, true);
  });

  startBtn.addEventListener('click', function () { sfx('ui_tap'); blockCanvas(); startRound(); });
  restartBtn.addEventListener('click', function () { sfx('ui_tap'); newGame(); });
  pauseBtn.addEventListener('click', function () { openPause(); });
  muteBtn.addEventListener('click', function () {
    var anyOn = audioPrefs.music || audioPrefs.sound;
    audioPrefs.music = audioPrefs.sound = !anyOn;
    saveAudio(); renderAudio(); syncBgm();
    sfx('ui_tap', 0.5);
  });
  helpBtn.addEventListener('click', function () {
    sfx('ui_tap');
    if (helpOpen()) closeHelp(); else openHelp();
  });
  gotItBtn.addEventListener('click', guarded(function () { sfx('ui_tap'); closeHelp(); }));

  resumeBtn.addEventListener('click', guarded(function () { sfx('ui_tap'); closePause(); blockCanvas(); }));
  pauseRestartBtn.addEventListener('click', guarded(function () { sfx('ui_tap'); closePause(); newGame(); }));
  pauseLevelsBtn.addEventListener('click', guarded(function () { sfx('ui_back'); backToLevels(); }));
  musicSw.addEventListener('click', guarded(function () { audioPrefs.music = !audioPrefs.music; saveAudio(); renderAudio(); syncBgm(); sfx('ui_tap', 0.5); }));
  soundSw.addEventListener('click', guarded(function () { audioPrefs.sound = !audioPrefs.sound; saveAudio(); renderAudio(); sfx('ui_tap', 0.5); }));

  overNew.addEventListener('click', guarded(function () { sfx('ui_tap'); newGame(); startRound(); }));
  overClose.addEventListener('click', guarded(function () { sfx('ui_tap'); hideOver(); }));
  nextBtn.addEventListener('click', guarded(function () {
    sfx('ui_tap');
    var d = clearData;
    if (d && d.unl) { hideClear(); selectLevel(51, true); return; }
    hideClear();
    level = Math.min(50, level + 1);
    newGame();
    blockCanvas();
  }));
  againBtn.addEventListener('click', guarded(function () { sfx('ui_tap'); hideClear(); newGame(); blockCanvas(); }));
  levelsBtn.addEventListener('click', guarded(function () { sfx('ui_back'); backToLevels(); }));

  /* ---------- 初始化 ---------- */
  loadProgress();
  // 跨设备同步：服务端最高关与本地取大值解锁（不阻塞启动；未登录/失败时只用本地进度）
  if (window.PlayMiniProgress) {
    PlayMiniProgress.getLevel('asteroids').then(function (r) {
      if (r && r.ok && r.max_level) {
        var m = Math.min(51, Math.max(progress.unlocked, r.max_level + 1));
        if (m > progress.unlocked) { progress.unlocked = m; saveProgress(); renderLevels(); }
      }
    }).catch(function () {});
  }
  level = 1; endless = false;
  resetShip(); rocks = [];
  newGame();
  applyLang();
  showScreen('levels');
  raf = requestAnimationFrame(frame);

  var authArea = document.querySelector('.auth-area');
  if (authArea && window.MutationObserver) {
    new MutationObserver(function () { applyAuth(); }).observe(authArea, { childList: true, subtree: true, characterData: true });
  }
  window.addEventListener('storage', function (e) { if (e.key === 'playmini_lang') applyLang(); });
})();
