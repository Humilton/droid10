(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  var canvas = $('invadersCanvas');
  var ctx = canvas.getContext('2d');
  var W = 480, H = 640;
  var scoreEl = $('score'), bestEl = $('best'), statusEl = $('status');
  var startBtn = $('startBtn'), restartBtn = $('restartBtn'), helpBtn = $('helpBtn');
  var helpPanel = $('helpPanel'), helpClose = $('helpClose'), gotItBtn = $('gotItBtn');
  var endOverlay = $('endOverlay'), endText = $('endText'), newBtn = $('newBtn'), closeBtn = $('closeBtn');
  var livesEl = $('lives'), levelEl = $('level'), levelNameEl = $('levelName'), leftEl = $('invadersLeft');
  var levelScreen = $('levelScreen'), gameScreen = $('gameScreen');
  var pauseBtn = $('pauseBtn'), pauseMenu = $('pauseMenu'), muteBtn = $('muteBtn');
  var resumeBtn = $('resumeBtn'), pauseRestartBtn = $('pauseRestartBtn'), pauseLevelsBtn = $('pauseLevelsBtn');
  var musicSw = $('musicSw'), soundSw = $('soundSw');
  var clearPanel = $('clearPanel'), clearText = $('clearText');
  var nextBtn = $('nextBtn'), replayBtn = $('replayBtn'), levelsBtn = $('levelsBtn');
  var endlessBtn = $('endlessBtn'), gameTitleEl = $('gameTitle'), toastEl = $('toast');

  /* ---------- i18n ---------- */
  var TIERS = {
    en: ['First Contact', 'Starfall', 'Meteor Storm', 'Nebula Crossing', 'Orbit Defense', 'Void Swarm', 'Galactic Siege', 'Dark Horizon', 'Final Frontier', 'Apex Invasion'],
    zh: ['初次接触', '星落', '流星风暴', '穿越星云', '环轨防御', '虚空蜂群', '银河围攻', '黑暗地平线', '最后边疆', '巅峰入侵']
  };
  var NAMES = {
    en: ['First Signal', 'Green Skies', 'Slow Descent', 'Opening Shots', 'Quiet Sky',
      'Falling Stars', 'Twin Rows', 'Flanking Fire', 'Dust Trail', 'Sharp Descent',
      'Rock Shower', 'Heavy Barrage', 'Wild Circuit', 'Broken Path', 'Speed Run',
      'Violet Veil', 'Thick Fog', 'Iron Shell', 'Blink', 'Far Reaches',
      'High Orbit', 'Storm Fleet', 'Whirlpool', 'Shooting Stars', 'Under Pressure',
      'The Swarm', 'No Way Out', 'Tight Ranks', 'Edge Walker', 'Blackened Sky',
      'Under Siege', 'Turmoil', 'Coil', 'Shadow Fleet', 'Pull of Gravity',
      'Dark Sector', 'Hushed Space', 'The Horizon', 'The Deep', 'Starlight Years',
      'Last Stand', 'Closing In', 'Heroes Rise', 'Nova Burst', 'Endless Night',
      'The Apex', 'Grand Armada', 'Countdown', 'Final Hope', 'Triumph'],
    zh: ['第一信号', '绿色天空', '缓缓降落', '首轮射击', '寂静天空',
      '坠星', '双行', '侧翼火力', '尘迹', '急速下降',
      '落石雨', '猛烈弹雨', '狂野环绕', '碎石之路', '疾速通道',
      '紫色面纱', '浓雾', '铁壳', '一瞬', '遥远深处',
      '高轨', '风暴舰队', '漩涡', '流星划过', '重压之下',
      '蜂群来袭', '无路可逃', '严密阵型', '边缘行者', '漆黑天空',
      '围城', '动荡', '盘旋', '影子舰队', '引力牵引',
      '黑暗区域', '寂静空间', '地平线', '深渊', '星光之年',
      '最后一战', '步步逼近', '英雄崛起', '新星爆发', '无尽之夜',
      '巅峰', '宏伟舰队', '倒计时', '最后希望', '凯旋']
  };
  var I18N = {
    en: {
      docTitle: 'Space Invaders — PlayMini',
      back: '‹ All games', title: 'Space Invaders', nameA: 'Space ', nameB: 'Invaders',
      intro: 'Move your cannon, shoot down the descending alien fleet, hide behind the shields, and clear every wave. Watch for the red bonus UFO!',
      endless: 'Endless mode', endlessLock: 'Clear Level 50 to unlock',
      endlessToast: 'Clear Level 50 first to unlock Endless mode.',
      tierHead: 'Levels {a}–{b} · {name}',
      foot: '★ {n}/150 · {c} coins',
      lvAria: 'Level {n}: {name}', lvLocked: 'Level {n} (locked)',
      score: 'Score', best: 'Best', restart: 'Restart', help: 'Help', pause: 'Pause', mute: 'Sound on/off',
      livesAria: 'Lives: {n}', leftPre: 'Invaders left', leftPost: '',
      levelFmt: 'Level {n}', titleFmt: 'Level {n} · {s}', endlessName: 'Endless',
      canvasLabel: 'Space Invaders game canvas', controlsLabel: 'On-screen controls',
      left: 'Move left', fireAria: 'Fire', right: 'Move right', fire: '● Fire',
      start: 'Start', endAria: 'Game result', clearAria: 'Level clear', newRound: 'New round', close: 'Close',
      pausedTitle: 'Paused', resume: 'Resume', pRestart: 'Restart', toLevels: 'Back to Levels',
      music: 'Music', sound: 'Sound', on: 'On', off: 'Off',
      clearTitle: 'Level clear!', overTitle: 'Game over', overLanded: 'The fleet landed!',
      scoreLine: 'Score {s}', bestLine: 'Best {b}', record: 'New record!',
      cKill: 'Kills +{n}', cUfo: 'UFO +{n}', cClear: 'Clear +{n}', cStars: 'Stars +{n}',
      endlessUnlocked: 'Endless mode unlocked!',
      next: 'Next level', replay: 'Replay', endlessGo: 'Endless mode',
      helpTitle: 'How to play',
      h1: 'Move: ← / → or A / D, or drag on the canvas.',
      h1b: 'The ◀ Fire ▶ buttons below the canvas work too.',
      h2: 'Fire: Space or tap the canvas (max 3 shots on screen). Press R to restart the level.',
      h2b: 'A red UFO crosses the top at random: shoot it for +100 points and +50 coins.',
      h3: 'Top row 30 points, middle rows 20, bottom rows 10.',
      h3b: 'Coins: top row +5, middle +3, bottom +2, UFO +50, level clear +20, +5 for each new star.',
      h4: 'Clear all 50 aliens to finish the level — the fleet gets faster.',
      h4b: 'Level rules: step gap 750−(level−1)×12 ms, enemy shot gap 1.05−level×0.012 s, shot speed 170+level×12. 50 levels + Endless mode.',
      h5: 'The 4 shields block shots, but they wear out.',
      h6: '3 lives. Game over if the fleet lands or your lives run out.',
      h6b: 'Stars: a cleared level earns 1–3 stars by lives left (3 lives left = 3★).',
      h6c: 'Progress: stars and best score are saved per level; your old best score moved into your overall best.',
      gotIt: 'Got it',
      stPress: 'Press Start', stGo: 'Clear all 50 aliens before they land!',
      stWave: 'Wave cleared! Level {n} — faster fleet!',
      stHit: 'Hit! Lives left: {n}. Keep shooting!',
      stClear: 'Level cleared!', stOver: 'Game over — score {s}.',
      waveCleared: 'Wave cleared!', bannerSub: 'Level {n} · +{b} bonus',
      combo: 'Combo ×{n}', ufoFloat: 'UFO +100'
    },
    zh: {
      docTitle: '太空入侵者 — PlayMini',
      back: '‹ 全部游戏', title: '太空入侵者', nameA: '太空', nameB: '入侵者',
      intro: '操控炮台击落一波波入侵的外星人，别让它们落到地面。留意红色奖励飞碟！',
      endless: '无尽模式', endlessLock: '打通第 50 关解锁',
      endlessToast: '先打通第 50 关，解锁无尽模式。',
      tierHead: '第 {a}–{b} 关 · {name}',
      foot: '★ {n}/150 · 金币 {c}',
      lvAria: '第 {n} 关：{name}', lvLocked: '第 {n} 关（未解锁）',
      score: '分数', best: '最好成绩', restart: '重新开始', help: '帮助', pause: '暂停', mute: '声音开关',
      livesAria: '剩余命数：{n}', leftPre: '剩余', leftPost: ' 只',
      levelFmt: '第 {n} 关', titleFmt: '第 {n} 关 · {s} 分', endlessName: '无尽',
      canvasLabel: '太空入侵者游戏画布', controlsLabel: '屏幕操作按钮',
      left: '向左移动', fireAria: '开火', right: '向右移动', fire: '● 开火',
      start: '开始', endAria: '游戏结果', clearAria: '过关结算', newRound: '新局', close: '关闭',
      pausedTitle: '已暂停', resume: '继续', pRestart: '重新开始', toLevels: '返回关卡',
      music: '音乐', sound: '音效', on: '开', off: '关',
      clearTitle: '过关！', overTitle: '游戏结束', overLanded: '舰队落地了！',
      scoreLine: '得分 {s}', bestLine: '最好成绩 {b}', record: '刷新纪录！',
      cKill: '击落 +{n}', cUfo: '飞碟 +{n}', cClear: '过关 +{n}', cStars: '星星 +{n}',
      endlessUnlocked: '无尽模式已解锁！',
      next: '下一关', replay: '重玩', endlessGo: '无尽模式',
      helpTitle: '玩法说明',
      h1: '移动：← / → 或 A / D，也可在画布上拖拽炮台。',
      h1b: '画布下方的 ◀ 开火 ▶ 三个按钮也能操作。',
      h2: '开火：空格键或点按画布（同屏最多 3 颗子弹）。按 R 重新开始本关。',
      h2b: '红色飞碟随机横穿顶部，击落 +100 分、+50 金币。',
      h3: '得分：顶行 30 分，中间两行 20 分，下面两行 10 分。',
      h3b: '金币：顶行 +5、中行 +3、下行 +2、飞碟 +50、过关 +20、每颗星首次获得 +5。',
      h4: '清光本关全部 50 只外星人即过关，舰队会更快。',
      h4b: '关卡规则：步进间隔 750−(关号−1)×12 毫秒，敌弹间隔 1.05−关号×0.012 秒，敌弹速 170+关号×12。共 50 关 + 无尽模式。',
      h5: '4 座护盾能挡住子弹，但会被打坏。',
      h6: '共 3 条命；舰队落地或命用完，游戏结束。',
      h6b: '星星：过关按剩余命数给 1–3 颗星（剩 3 条命 = 3★）。',
      h6c: '进度：星星与最好成绩按关分别记录；旧版最好成绩已迁入总最好成绩。',
      gotIt: '知道了',
      stPress: '点击开始', stGo: '在外星人落地前全部击落！',
      stWave: '清光一波！第 {n} 关，舰队更快！',
      stHit: '被击中！剩余命数 {n}，继续射击！',
      stClear: '过关！', stOver: '游戏结束——得分 {s}。',
      waveCleared: '本波清光！', bannerSub: '第 {n} 关 · 奖励 +{b}',
      combo: '连击 ×{n}', ufoFloat: '飞碟 +100'
    }
  };
  var AUTH = { en: { login: 'Log in' }, zh: { login: '登录' } };
  function curLang() {
    var v = null;
    try { v = window.localStorage.getItem('playmini_lang'); } catch (e) { v = null; }
    return v && String(v).toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en';
  }
  var lang = curLang();
  function t(k) { return (I18N[lang] || I18N.en)[k]; }
  function fmt(s, v) {
    return String(s).replace(/\{(\w+)\}/g, function (m, k) { return v && v[k] != null ? v[k] : m; });
  }
  var statusKey = 'stPress', statusVars = {};
  function renderStatus() { statusEl.textContent = fmt(t(statusKey), statusVars); }
  function setStatus(key, vars) { statusKey = key; statusVars = vars || {}; renderStatus(); }

  function applyAuth() {
    var area = document.querySelector('.auth-area');
    if (!area) return;
    var want = AUTH[lang].login;
    var els = area.querySelectorAll('[data-auth-action="login"]');
    if (!els.length) {
      var all = area.querySelectorAll('button,a'), tmp = [];
      for (var i = 0; i < all.length; i++) {
        var tx = (all[i].textContent || '').trim();
        if (tx === '登录' || tx === 'Log in' || tx === 'Login') tmp.push(all[i]);
      }
      els = tmp;
    }
    for (var j = 0; j < els.length; j++) { if (els[j].textContent !== want) els[j].textContent = want; }
  }
  function applyLang() {
    lang = curLang();
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = t('docTitle');
    var n = document.querySelectorAll('[data-i18n]'), i, v;
    for (i = 0; i < n.length; i++) { v = t(n[i].getAttribute('data-i18n')); if (v != null) n[i].textContent = v; }
    n = document.querySelectorAll('[data-i18n-aria]');
    for (i = 0; i < n.length; i++) { v = t(n[i].getAttribute('data-i18n-aria')); if (v != null) n[i].setAttribute('aria-label', v); }
    renderStatus(); renderLevels(); renderEnd(); renderClear(); refreshAudioUi(); updateHud(true);
    if (!clearPanel.hidden) nextBtn.textContent = t(level >= 50 ? 'endlessGo' : 'next');
    applyAuth();
  }

  /* ---------- images (with fallbacks) ---------- */
  function loadImg(src) {
    var o = { el: new Image(), ok: false };
    o.el.onload = function () { o.ok = o.el.naturalWidth > 0; };
    o.el.onerror = function () { o.ok = false; };
    o.el.src = src;
    return o;
  }
  var IMG = {
    bg: loadImg('images/bg-space.webp'), cannon: loadImg('images/cannon.webp'),
    squid: loadImg('images/alien-squid.webp'), crab: loadImg('images/alien-crab.webp'),
    octopus: loadImg('images/alien-octopus.webp'), ufo: loadImg('images/ufo.webp')
  };
  var ALIEN_IMG = [IMG.squid, IMG.crab, IMG.octopus];
  // <img data-fb="x"> that fails to load turns into plain text
  document.addEventListener('error', function (ev) {
    var el = ev.target;
    if (el && el.tagName === 'IMG' && el.getAttribute('data-fb') != null) {
      var sp = document.createElement('span');
      sp.className = el.className; sp.textContent = el.getAttribute('data-fb');
      if (el.parentNode) el.parentNode.replaceChild(sp, el);
    }
  }, true);
  function imgTag(src, fb, cls) {
    return '<img src="' + src + '"' + (cls ? ' class="' + cls + '"' : '') + ' data-fb="' + fb + '" alt="">';
  }

  /* ---------- audio ---------- */
  var SND = {
    ui_tap: .5, ui_back: .5, tile_select: .6, match_success: .6, match_fail: .6,
    combo: .6, settle: .6, collision: .5
  };
  var SKEY = 'space-invaders-settings-v1';
  var musicOn = true, soundOn = true;
  try {
    var sv = JSON.parse(window.localStorage.getItem(SKEY) || 'null');
    if (sv) { musicOn = sv.music !== false; soundOn = sv.sound !== false; }
  } catch (e) {}
  var sndCache = {}, bgm = null, bgmStarted = false;
  function saveSettings() { try { window.localStorage.setItem(SKEY, JSON.stringify({ music: musicOn, sound: soundOn })); } catch (e) {} }
  function sfx(name) {
    if (!soundOn || !SND[name]) return;
    try {
      var base = sndCache[name] || (sndCache[name] = new Audio('/shared/audio/' + name + '.mp3'));
      var a = base.cloneNode(true); a.volume = SND[name];
      var p = a.play(); if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }
  function tryBgm() {
    if (!musicOn) return;
    try {
      if (!bgm) { bgm = new Audio('/shared/audio/bgm.mp3'); bgm.loop = true; bgm.volume = 0.35; }
      var p = bgm.play();
      if (p && p.then) p.then(function () { bgmStarted = true; }).catch(function () {});
      else bgmStarted = true;
    } catch (e) {}
  }
  function setMusic(on) {
    musicOn = on; saveSettings();
    if (on) tryBgm(); else if (bgm) { try { bgm.pause(); } catch (e) {} }
    refreshAudioUi();
  }
  function setSound(on) { soundOn = on; saveSettings(); refreshAudioUi(); }
  function refreshAudioUi() {
    var allOff = !musicOn && !soundOn;
    muteBtn.innerHTML = imgTag(allOff ? 'images/ui/sound-off.webp' : 'images/ui/sound-on.webp', allOff ? '✕' : '♪');
    musicSw.textContent = t('music') + ': ' + t(musicOn ? 'on' : 'off');
    musicSw.setAttribute('aria-checked', musicOn ? 'true' : 'false');
    soundSw.textContent = t('sound') + ': ' + t(soundOn ? 'on' : 'off');
    soundSw.setAttribute('aria-checked', soundOn ? 'true' : 'false');
  }
  function firstGesture() { if (!bgmStarted) tryBgm(); }
  ['pointerdown', 'keydown', 'touchend'].forEach(function (n) { document.addEventListener(n, firstGesture, { passive: true }); });

  /* ---------- progress ---------- */
  var PKEY = 'space-invaders-progress-v1', OLD_KEY = 'space-invaders-best';
  var prog = { coins: 0, stars: {}, best: {}, bestOverall: 0, unlocked: 1 };
  function loadProgress() {
    var p = { coins: 0, stars: {}, best: {}, bestOverall: 0, unlocked: 1 };
    try {
      var raw = window.localStorage.getItem(PKEY);
      if (raw) {
        var o = JSON.parse(raw), k, v;
        p.coins = Math.max(0, parseInt(o.coins, 10) || 0);
        p.bestOverall = Math.max(0, parseInt(o.bestOverall, 10) || 0);
        p.unlocked = Math.min(51, Math.max(1, parseInt(o.unlocked, 10) || 1));
        if (o.stars) for (k in o.stars) { v = parseInt(o.stars[k], 10) || 0; if (v > 0) p.stars[k] = Math.min(3, v); }
        if (o.best) for (k in o.best) { v = parseInt(o.best[k], 10) || 0; if (v > 0) p.best[k] = v; }
      }
    } catch (e) {}
    return p;
  }
  function saveProgress() { try { window.localStorage.setItem(PKEY, JSON.stringify(prog)); } catch (e) {} }
  function migrateBest() {
    try {
      var raw = window.localStorage.getItem(OLD_KEY);
      if (raw === null) return;
      var old = parseInt(raw, 10) || 0;
      if (old > prog.bestOverall) prog.bestOverall = old;
      window.localStorage.removeItem(OLD_KEY);
      saveProgress();
    } catch (e) {}
  }
  prog = loadProgress(); migrateBest();
  // 跨设备同步：服务端最高关与本地取大值解锁（不阻塞启动；未登录/失败时只用本地进度）
  if (window.PlayMiniProgress) {
    PlayMiniProgress.getLevel('space-invaders').then(function (r) {
      if (r && r.ok && r.max_level) {
        var m = Math.min(51, Math.max(prog.unlocked, r.max_level + 1));
        if (m > prog.unlocked) { prog.unlocked = m; saveProgress(); renderLevels(); }
      }
    }).catch(function () {});
  }
  function totalStars() { var s = 0, k; for (k in prog.stars) s += prog.stars[k]; return s; }
  function renderCoins() {
    $('coinVal').textContent = prog.coins; $('coinVal2').textContent = prog.coins;
  }

  /* ---------- state ---------- */
  var screen = 'levels';
  var running = false, gameOver = false, paused = false, helpOpen = false, pauseOpen = false, cleared = false;
  var endless = false;
  var score = 0, lives = 3, level = 1;
  var recordBroken = false, prevBest = 0, runKill = 0, runUfo = 0;
  var player = { x: W / 2 - 18, y: 600, w: 36, h: 18, speed: 280 };
  var keys = { left: false, right: false, fire: false };
  var bullets = [], enemyBullets = [], invaders = [], shields = [];
  var invDir = 1, stepTimer = 0, enemyFireTimer = 0, fireCooldown = 0;
  var lastTime = 0, rafId = 0;
  var animFrame = 0, particles = [], floaters = [];
  var muzzle = 0, hitFlash = 0, shakeT = 0, banner = null, shieldGlow = 0;
  var ufo = null, ufoTimer = 10;
  var comboN = 0, comboT = 0;
  var dying = null;        // { t, fatal, kind }
  var pending = null;      // { t, fn }
  var popupAt = 0, ignoreCanvasUntil = 0, lvScroll = 0;
  var endState = null, clearState = null, clearLit = 0, clearTimers = [];

  function pop() { popupAt = performance.now(); }
  function g(fn) { return function (ev) { if (performance.now() - popupAt < 250) return; fn(ev); }; }
  function now() { return performance.now(); }

  /* ---------- sprites (fallback only) ---------- */
  var SPRITES = [
    [
      ['...##...', '..####..', '.######.', '##e##e##', '########', '..#..#..', '.#.##.#.', '#.#..#.#'],
      ['...##...', '..####..', '.######.', '##e##e##', '########', '.#.##.#.', '#......#', '.#....#.']
    ],
    [
      ['..#.....#..', '...#...#...', '..#######..', '.##e###e##.', '###########', '#.#######.#', '#.#.....#.#', '...##.##...'],
      ['..#.....#..', '#..#...#..#', '#.#######.#', '###e###e###', '###########', '.#########.', '..#.....#..', '.#.......#.']
    ],
    [
      ['...#....#...', '....#..#....', '..########..', '.##########.', '##ee####ee##', '############', '...##..##...', '..##.##.##..'],
      ['...#....#...', '....#..#....', '..########..', '.##########.', '##ee####ee##', '############', '..##....##..', '.##......##.']
    ]
  ];
  function typeForRow(row) { return row === 0 ? 0 : (row === 1 || row === 2 ? 1 : 2); }
  function pointsForRow(row) { if (row === 0) return 30; if (row === 1 || row === 2) return 20; return 10; }
  function colorForRow(row) { if (row === 0) return '#f472b6'; if (row === 1 || row === 2) return '#38bdf8'; return '#a3e635'; }
  function coinsForRow(row) { if (row === 0) return 5; if (row === 1 || row === 2) return 3; return 2; }

  function buildInvaders() {
    invaders = [];
    var cols = 10, rows = 5, iw = 28, ih = 20, hGap = 16, vGap = 18;
    var totalW = cols * iw + (cols - 1) * hGap;
    var startX = (W - totalW) / 2;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        invaders.push({ x: startX + c * (iw + hGap), y: 60 + r * (ih + vGap), w: iw, h: ih, row: r, alive: true });
      }
    }
    invDir = 1; stepTimer = 0;
  }
  function buildShields() {
    shields = [];
    var positions = [52, 152, 252, 352];
    for (var i = 0; i < positions.length; i++) shields.push({ x: positions[i], y: 510, w: 64, h: 22, hp: 4 });
  }
  function aliveCount() {
    var a = 0;
    for (var i = 0; i < invaders.length; i++) if (invaders[i].alive) a++;
    return a;
  }
  function stepInterval() {
    var base = Math.max(150, 750 - (level - 1) * 12 - (50 - aliveCount()) * 8);
    return base / 1000;
  }
  function enemyGap() { return Math.max(0.45, 1.05 - level * 0.012); }
  function enemySpeed() { return 170 + level * 12; }
  function levelNameOf(n) { return n > 50 ? t('endlessName') : NAMES[lang][n - 1]; }
  function curBest() { return endless ? prog.bestOverall : (prog.best[level] || 0); }

  var hudCache = '';
  function updateHud(force) {
    var b = Math.max(curBest(), score);
    var key = [score, b, level, lives, aliveCount(), lang, endless].join('|');
    if (!force && key === hudCache) return;
    hudCache = key;
    scoreEl.textContent = score;
    bestEl.textContent = b;
    levelEl.textContent = fmt(t('levelFmt'), { n: level });
    levelNameEl.textContent = levelNameOf(level);
    leftEl.textContent = aliveCount();
    gameTitleEl.textContent = fmt(t('titleFmt'), { n: level, s: score });
    var hs = livesEl.children;
    for (var i = 0; i < hs.length; i++) {
      var on = i < lives, cls = hs[i].className.replace(/\s*\boff\b/, '');
      hs[i].className = on ? cls : cls + ' off';
    }
    livesEl.setAttribute('aria-label', fmt(t('livesAria'), { n: lives }));
  }
  function saveBest() {
    var changed = false;
    if (score > 0 && score > prevBest) recordBroken = true;
    if (!endless && score > (prog.best[level] || 0)) { prog.best[level] = score; changed = true; }
    if (score > prog.bestOverall) { prog.bestOverall = score; changed = true; }
    if (changed) saveProgress();
  }
  function awardCoins(n, kind) {
    if (n <= 0) return;
    prog.coins += n;
    if (kind === 'kill') runKill += n; else if (kind === 'ufo') runUfo += n;
    saveProgress(); renderCoins();
  }

  /* ---------- effects ---------- */
  function resetFx() {
    particles = []; floaters = [];
    muzzle = 0; hitFlash = 0; shakeT = 0; banner = null; animFrame = 0; shieldGlow = 0;
  }
  function spawnParticles(x, y, color, n, speed, life) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, sp = speed * (0.35 + Math.random() * 0.65);
      var l = (life || 0.4) * (0.75 + Math.random() * 0.5);
      particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 140, life: l, max: l, color: color, size: 2 + Math.random() * 2.2, star: false });
    }
  }
  function celebrate() {
    var cols = ['#fde047', '#f9a8d4', '#7dd3fc', '#bef264', '#ffffff'];
    for (var i = 0; i < 36; i++) {
      var l = 0.9 + Math.random() * 0.7;
      particles.push({ x: Math.random() * W, y: 140 + Math.random() * 380, vx: (Math.random() - 0.5) * 30, vy: -20 - Math.random() * 40, g: 10, life: l, max: l, color: cols[i % cols.length], size: 3 + Math.random() * 2.5, star: true });
    }
  }
  function floatText(x, y, text, color, size, life) {
    floaters.push({ x: x, y: y, text: text, color: color, size: size || 16, life: life || 0.9, max: life || 0.9 });
  }
  function updateFx(dt) {
    var i;
    for (i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt;
    }
    for (i = floaters.length - 1; i >= 0; i--) {
      var f = floaters[i];
      f.life -= dt;
      if (f.life <= 0) { floaters.splice(i, 1); continue; }
      f.y -= 38 * dt;
    }
    if (muzzle > 0) muzzle -= dt;
    if (hitFlash > 0) hitFlash -= dt;
    if (shakeT > 0) shakeT -= dt;
    if (shieldGlow > 0) shieldGlow -= dt;
    if (banner) { banner.t += dt; if (banner.t >= banner.dur) banner = null; }
  }

  /* ---------- UFO ---------- */
  function spawnUfo() {
    var fromLeft = Math.random() < 0.5;
    ufo = { x: fromLeft ? -32 : W + 32, y: 34, dir: fromLeft ? 1 : -1, speed: 120 };
  }
  function updateUfo(dt) {
    ufo.x += ufo.dir * ufo.speed * dt;
    if ((ufo.dir > 0 && ufo.x > W + 40) || (ufo.dir < 0 && ufo.x < -40)) {
      ufo = null; ufoTimer = 12 + Math.random() * 8;
    }
  }

  /* ---------- game flow ---------- */
  function clearTimersFn() { for (var i = 0; i < clearTimers.length; i++) clearTimeout(clearTimers[i]); clearTimers = []; }
  function prepareLevel(focusStart) {
    if (endless) level = 51;
    score = 0; lives = 3; recordBroken = false; prevBest = curBest();
    runKill = 0; runUfo = 0;
    player.x = W / 2 - 18;
    bullets = []; enemyBullets = [];
    buildInvaders(); buildShields(); resetFx();
    ufo = null; ufoTimer = 8 + Math.random() * 7; comboN = 0; comboT = 0;
    dying = null; pending = null; clearTimersFn();
    running = false; gameOver = false; cleared = false;
    paused = false; helpOpen = false; pauseOpen = false;
    helpPanel.hidden = true; pauseMenu.hidden = true; helpBtn.setAttribute('aria-expanded', 'false');
    keys.left = keys.right = keys.fire = false;
    startBtn.hidden = false; endOverlay.hidden = true; clearPanel.hidden = true;
    endState = null; clearState = null;
    enemyFireTimer = 1.0; fireCooldown = 0;
    updateHud(true); setStatus('stGo');
    if (focusStart) { try { startBtn.focus({ preventScroll: true }); } catch (e) {} }
  }
  function startGame() {
    prepareLevel(false);
    running = true;
    startBtn.hidden = true;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    ignoreCanvasUntil = now() + 250;
    lastTime = performance.now();
  }
  function startLoop() { cancelAnimationFrame(rafId); lastTime = performance.now(); rafId = requestAnimationFrame(loop); }
  function selectLevel(n, isEnd) {
    sfx('tile_select');
    if (screen === 'levels') lvScroll = window.scrollY || 0;
    screen = 'game';
    levelScreen.hidden = true; gameScreen.hidden = false;
    endless = !!isEnd; level = isEnd ? 51 : n;
    ignoreCanvasUntil = now() + 250;
    prepareLevel(true);
    renderCoins();
    startLoop();
  }
  function goLevels() {
    screen = 'levels';
    running = false; paused = false; pauseOpen = false; helpOpen = false;
    pauseMenu.hidden = true; helpPanel.hidden = true; clearTimersFn(); pending = null;
    keys.left = keys.right = keys.fire = false;
    gameScreen.hidden = true; levelScreen.hidden = false;
    renderLevels(); renderCoins();
    window.scrollTo(0, lvScroll);
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }
  function endGame(kind) {
    running = false; gameOver = true; dying = null;
    saveBest(); updateHud(true);
    var rec = recordBroken && score > 0;
    endState = { kind: kind, score: score, best: Math.max(curBest(), score), rec: rec, kills: runKill, ufo: runUfo };
    setStatus('stOver', { s: score });
    sfx('settle'); if (rec) setTimeout(function () { sfx('combo'); }, 450);
    showOver();
  }
  function showOver() { pop(); renderEnd(); endOverlay.hidden = false; }
  function nextLevel() { // endless: next wave
    level++;
    bullets = []; enemyBullets = [];
    buildInvaders(); buildShields();
    animFrame = 0;
    banner = { t: 0, dur: 1.7, level: level, bonus: 100 * (level - 1) };
    celebrate(); sfx('settle');
    setStatus('stWave', { n: level });
    updateHud(true);
  }
  function showClear() { // normal level cleared
    running = false; cleared = true;
    bullets = []; enemyBullets = []; keys.left = keys.right = keys.fire = false;
    shieldGlow = 0.9; celebrate();
    floatText(W / 2, 330, t('waveCleared'), '#fde047', 30, 1.5);
    sfx('settle');
    var runStars = Math.max(1, Math.min(3, lives));
    var prevStars = prog.stars[level] || 0;
    var newStars = Math.max(0, runStars - prevStars);
    if (runStars > prevStars) prog.stars[level] = runStars;
    awardCoins(20, 'clear'); awardCoins(newStars * 5, 'star');
    prog.unlocked = Math.min(51, Math.max(prog.unlocked, level + 1));
    saveBest(); saveProgress(); updateHud(true);
    if (window.PlayMiniProgress) PlayMiniProgress.reportLevel('space-invaders', level);
    var rec = recordBroken && score > 0;
    clearState = { score: score, best: Math.max(curBest(), score), rec: rec, kills: runKill, ufo: runUfo, clear: 20, starCoins: newStars * 5, runStars: runStars, prevStars: prevStars, unlockEnd: level >= 50 };
    clearLit = 0;
    setStatus('stClear');
    pending = { t: 0.9, fn: revealClear };
  }
  function revealClear() {
    pop(); renderClear(); clearPanel.hidden = false;
    nextBtn.textContent = t(level >= 50 ? 'endlessGo' : 'next');
    var s = clearState ? clearState.runStars : 0;
    for (var i = 0; i < s; i++) {
      (function (idx) {
        clearTimers.push(setTimeout(function () { clearLit = idx + 1; renderClear(); sfx('tile_select'); }, 500 + 400 * idx));
      })(i);
    }
    if (clearState && clearState.rec) clearTimers.push(setTimeout(function () { sfx('combo'); }, 300));
  }
  function fire() {
    if (!running || gameOver || paused || dying) return;
    if (fireCooldown > 0 || bullets.length >= 3) return;
    bullets.push({ x: player.x + player.w / 2 - 2, y: player.y - 10, w: 4, h: 12, speed: 430 });
    fireCooldown = 0.25; muzzle = 0.09;
  }
  function enemyFire() {
    var shooters = [];
    for (var i = 0; i < invaders.length; i++) {
      if (!invaders[i].alive) continue;
      var below = false;
      for (var j = 0; j < invaders.length; j++) {
        if (invaders[j].alive && invaders[j].x === invaders[i].x && invaders[j].y > invaders[i].y) { below = true; break; }
      }
      if (!below) shooters.push(invaders[i]);
    }
    if (!shooters.length) return;
    var s = shooters[Math.floor(Math.random() * shooters.length)];
    enemyBullets.push({ x: s.x + s.w / 2 - 2, y: s.y + s.h, w: 4, h: 12, speed: enemySpeed() });
  }
  function hit(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
  function startDeathAnim(kind, fatal) {
    var cx = player.x + player.w / 2, cy = player.y + 8;
    dying = { t: fatal ? 0.9 : 0.45, fatal: fatal, kind: kind };
    spawnParticles(cx, cy, '#facc15', 18, 170, fatal ? 0.8 : 0.5);
    spawnParticles(cx, cy, '#f87171', 14, 140, fatal ? 0.8 : 0.5);
    spawnParticles(cx, cy, '#a3e635', 8, 110, fatal ? 0.8 : 0.5);
    hitFlash = 0.5; shakeT = 0.3;
    keys.left = keys.right = keys.fire = false;
  }
  function loseLife(kind) {
    lives--;
    sfx('collision'); sfx('match_fail');
    bullets = []; enemyBullets = [];
    startDeathAnim(kind || 'over', lives <= 0);
    updateHud(true);
    if (lives > 0) setStatus('stHit', { n: lives });
  }
  function finishDeath() {
    var d = dying; dying = null;
    if (d.fatal) endGame(d.kind);
    else { player.x = W / 2 - 18; bullets = []; enemyBullets = []; }
  }
  function killAlien(inv) {
    inv.alive = false;
    var pts = pointsForRow(inv.row), col = colorForRow(inv.row);
    score += pts; saveBest();
    awardCoins(coinsForRow(inv.row), 'kill');
    var cx = inv.x + inv.w / 2, cy = inv.y + inv.h / 2;
    spawnParticles(cx, cy, col, 14, 150, 0.4);
    floatText(cx, cy - 6, '+' + pts, col, 18, 0.9);
    sfx('match_success');
    comboN = comboT > 0 ? comboN + 1 : 1; comboT = 1.5;
    if (comboN >= 3) {
      sfx('combo');
      floatText(cx, cy - 26, fmt(t('combo'), { n: comboN }), '#fde047', 16, 1.0);
    }
  }
  function update(dt) {
    var i;
    if (dying) { dying.t -= dt; if (dying.t <= 0) { finishDeath(); if (!running) return; } }
    var canAct = !dying;
    if (canAct) {
      if (keys.left) player.x -= player.speed * dt;
      if (keys.right) player.x += player.speed * dt;
      if (player.x < 0) player.x = 0;
      if (player.x > W - player.w) player.x = W - player.w;
    }
    if (fireCooldown > 0) fireCooldown -= dt;
    if (comboT > 0) comboT -= dt;
    if (canAct && keys.fire) fire();

    if (!ufo) { ufoTimer -= dt; if (ufoTimer <= 0) spawnUfo(); } else updateUfo(dt);

    var frozen = dying && dying.kind === 'landed';
    if (!frozen) {
      stepTimer += dt;
      if (stepTimer >= stepInterval()) {
        stepTimer = 0;
        animFrame = animFrame ? 0 : 1;
        var hitEdge = false;
        for (i = 0; i < invaders.length; i++) {
          if (!invaders[i].alive) continue;
          if ((invDir > 0 && invaders[i].x + invaders[i].w + 12 > W) || (invDir < 0 && invaders[i].x - 12 < 0)) { hitEdge = true; break; }
        }
        for (var k = 0; k < invaders.length; k++) {
          if (!invaders[k].alive) continue;
          if (hitEdge) invaders[k].y += 18; else invaders[k].x += invDir * 12;
          if (invaders[k].y + invaders[k].h >= player.y) {
            sfx('collision');
            bullets = []; enemyBullets = [];
            startDeathAnim('landed', true);
            return;
          }
        }
        if (hitEdge) invDir = -invDir;
      }
    }

    if (canAct) enemyFireTimer -= dt;
    if (canAct && enemyFireTimer <= 0) { enemyFire(); enemyFireTimer = enemyGap(); }

    for (var b = bullets.length - 1; b >= 0; b--) {
      bullets[b].y -= bullets[b].speed * dt;
      if (bullets[b].y + bullets[b].h < 0) { bullets.splice(b, 1); continue; }
      var consumed = false;
      for (var s = 0; s < shields.length; s++) {
        if (shields[s].hp > 0 && hit(bullets[b], shields[s])) { shields[s].hp--; bullets.splice(b, 1); consumed = true; break; }
      }
      if (consumed) continue;
      if (ufo && hit(bullets[b], { x: ufo.x - 32, y: ufo.y - 16, w: 64, h: 32 })) {
        score += 100; saveBest(); awardCoins(50, 'ufo');
        spawnParticles(ufo.x, ufo.y, '#fde047', 20, 170, 0.5);
        spawnParticles(ufo.x, ufo.y, '#fbbf24', 12, 120, 0.5);
        floatText(ufo.x, ufo.y + 18, t('ufoFloat'), '#fde047', 18, 1.1);
        sfx('match_success');
        ufo = null; ufoTimer = 12 + Math.random() * 8;
        bullets.splice(b, 1); continue;
      }
      for (var m = 0; m < invaders.length; m++) {
        if (invaders[m].alive && hit(bullets[b], invaders[m])) {
          killAlien(invaders[m]);
          bullets.splice(b, 1); consumed = true; break;
        }
      }
    }
    if (aliveCount() === 0) {
      score += 100 * level; saveBest();
      if (endless) nextLevel(); else showClear();
      updateHud(true);
      return;
    }

    for (var e = enemyBullets.length - 1; e >= 0; e--) {
      enemyBullets[e].y += enemyBullets[e].speed * dt;
      if (enemyBullets[e].y > H) { enemyBullets.splice(e, 1); continue; }
      var blocked = false;
      for (var q = 0; q < shields.length; q++) {
        if (shields[q].hp > 0 && hit(enemyBullets[e], shields[q])) { shields[q].hp--; enemyBullets.splice(e, 1); blocked = true; break; }
      }
      if (blocked) continue;
      if (canAct && hit(enemyBullets[e], player)) {
        enemyBullets.splice(e, 1);
        loseLife('over');
        break;
      }
    }
    updateHud();
  }

  /* ---------- drawing ---------- */
  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function hash(a, b, c) {
    var v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453;
    return v - Math.floor(v);
  }
  function drawAlienFallback(inv) {
    var spr = SPRITES[typeForRow(inv.row)][animFrame ? 1 : 0];
    var rows = spr.length, cols = spr[0].length;
    var cell = Math.min(inv.w / cols, inv.h / rows);
    var ox = inv.x + (inv.w - cols * cell) / 2, oy = inv.y + (inv.h - rows * cell) / 2;
    var r, c, ch;
    ctx.fillStyle = colorForRow(inv.row);
    for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) {
      ch = spr[r].charAt(c);
      if (ch === '#' || ch === 'e') ctx.fillRect(ox + c * cell, oy + r * cell, cell + 0.4, cell + 0.4);
    }
    for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) {
      if (spr[r].charAt(c) !== 'e') continue;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ox + c * cell, oy + r * cell, cell + 0.4, cell + 0.4);
      ctx.fillStyle = '#050816';
      ctx.fillRect(ox + c * cell + cell * 0.3, oy + r * cell + cell * 0.4, cell * 0.55, cell * 0.6);
    }
  }
  function drawAlien(inv) {
    var im = ALIEN_IMG[typeForRow(inv.row)];
    if (!im.ok) { drawAlienFallback(inv); return; }
    var cx = inv.x + 14, cy = inv.y + 10;
    if (animFrame) {
      ctx.save(); ctx.translate(cx, 0); ctx.scale(-1, 1);
      ctx.drawImage(im.el, -14, cy - 14, 28, 28);
      ctx.restore();
    } else ctx.drawImage(im.el, cx - 14, cy - 14, 28, 28);
  }
  function drawUfo() {
    if (IMG.ufo.ok) { ctx.drawImage(IMG.ufo.el, ufo.x - 32, ufo.y - 16, 64, 32); return; }
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.ellipse(ufo.x, ufo.y, 30, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fde047';
    for (var i = -2; i <= 2; i++) ctx.fillRect(ufo.x + i * 10 - 2, ufo.y - 2, 5, 5);
  }
  function drawShield(sh, idx) {
    if (sh.hp <= 0) return;
    var col = sh.hp >= 3 ? '#22c55e' : (sh.hp === 2 ? '#84cc16' : '#f59e0b');
    var cols = 16, rows = 5, cw = sh.w / cols, chh = sh.h / rows;
    var thr = (4 - sh.hp) * 0.17;
    ctx.save();
    rr(sh.x, sh.y, sh.w, sh.h, 9);
    ctx.clip();
    for (var j = 0; j < rows; j++) {
      for (var i = 0; i < cols; i++) {
        if (i >= 6 && i <= 9 && j >= 3) continue;
        if (thr > 0 && hash(idx, i, j) < thr) continue;
        ctx.fillStyle = col;
        ctx.fillRect(sh.x + i * cw, sh.y + j * chh, cw + 0.5, chh + 0.5);
        if (j === 0) { ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(sh.x + i * cw, sh.y + j * chh, cw + 0.5, chh * 0.45); }
      }
    }
    ctx.restore();
    if (shieldGlow > 0) {
      var a = Math.min(1, shieldGlow / 0.5);
      ctx.save();
      ctx.shadowColor = 'rgba(253,224,71,' + a + ')'; ctx.shadowBlur = 14;
      ctx.strokeStyle = 'rgba(253,224,71,' + a + ')'; ctx.lineWidth = 3;
      rr(sh.x, sh.y, sh.w, sh.h, 9); ctx.stroke();
      ctx.restore();
    }
  }
  function drawPlayer() {
    if (dying && dying.fatal) return;
    if (dying && Math.floor(dying.t * 20) % 2 === 0) return; // blink during explosion
    var x = player.x, y = player.y, cx = x + player.w / 2;
    var hurt = hitFlash > 0 && Math.floor(hitFlash * 24) % 2 === 0;
    if (IMG.cannon.ok) {
      ctx.save();
      if (hurt) ctx.globalAlpha = 0.45;
      ctx.drawImage(IMG.cannon.el, cx - 18, y + 9 - 18, 36, 36);
      ctx.restore();
      return;
    }
    var main = hurt ? '#f87171' : '#facc15', dark = hurt ? '#b91c1c' : '#ca8a04', light = hurt ? '#fecaca' : '#fef08a';
    ctx.fillStyle = dark; rr(x, y + 10, 36, 8, 3); ctx.fill();
    ctx.fillStyle = main; rr(x + 1, y + 8, 34, 7, 3); ctx.fill();
    rr(x + 9, y + 4, 18, 6, 3); ctx.fill();
    rr(cx - 2, y, 4, 7, 1.5); ctx.fill();
    ctx.fillStyle = light;
    ctx.fillRect(cx - 1, y - 1, 2, 2);
    ctx.fillRect(x + 4, y + 9, 10, 1.5);
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.arc(cx, y + 10, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  function drawBg() {
    if (IMG.bg.ok) {
      var nw = IMG.bg.el.naturalWidth, nh = IMG.bg.el.naturalHeight;
      var sh = Math.min(nh, nw * 4 / 3), sy = Math.max(0, (nh - sh) / 2);
      ctx.drawImage(IMG.bg.el, 0, sy, nw, sh, 0, 0, W, H);
    } else {
      ctx.fillStyle = '#050816';
      ctx.fillRect(-12, -12, W + 24, H + 24);
    }
  }
  function draw() {
    var i;
    ctx.save();
    if (shakeT > 0) {
      var m = 6 * Math.min(1, shakeT / 0.3);
      ctx.translate((Math.random() * 2 - 1) * m, (Math.random() * 2 - 1) * m);
    }
    drawBg();
    for (i = 0; i < 40; i++) {
      var sx = (i * 97) % W, sy2 = (i * 53) % H;
      ctx.fillStyle = i % 7 === 0 ? '#64748b' : '#334155';
      ctx.fillRect(sx, sy2, 2, 2);
    }
    ctx.fillStyle = 'rgba(148,163,184,0.22)';
    ctx.fillRect(0, 628, W, 2);

    for (i = 0; i < invaders.length; i++) if (invaders[i].alive) drawAlien(invaders[i]);
    if (ufo) drawUfo();
    for (i = 0; i < shields.length; i++) drawShield(shields[i], i);
    drawPlayer();

    if (muzzle > 0) {
      var ma = Math.min(1, muzzle / 0.09), mx = player.x + player.w / 2, my = player.y - 2;
      ctx.fillStyle = 'rgba(253,224,71,' + (0.5 * ma) + ')';
      ctx.beginPath(); ctx.arc(mx, my, 9 * (0.6 + 0.4 * ma), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,' + (0.9 * ma) + ')';
      ctx.beginPath(); ctx.arc(mx, my, 4, 0, Math.PI * 2); ctx.fill();
    }
    for (i = 0; i < bullets.length; i++) {
      var bu = bullets[i];
      ctx.fillStyle = 'rgba(253,224,71,0.3)';
      ctx.fillRect(bu.x + 1, bu.y + bu.h, bu.w - 2, 10);
      ctx.fillStyle = '#fde047';
      rr(bu.x, bu.y, bu.w, bu.h, 2); ctx.fill();
    }
    for (i = 0; i < enemyBullets.length; i++) {
      var eb = enemyBullets[i];
      ctx.fillStyle = 'rgba(248,113,113,0.3)';
      ctx.fillRect(eb.x + 1, eb.y - 8, eb.w - 2, 8);
      ctx.fillStyle = '#f87171';
      rr(eb.x, eb.y, eb.w, eb.h, 2); ctx.fill();
    }
    for (i = 0; i < particles.length; i++) {
      var p = particles[i];
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      if (p.star) {
        ctx.fillRect(p.x - p.size, p.y - 0.8, p.size * 2, 1.6);
        ctx.fillRect(p.x - 0.8, p.y - p.size, 1.6, p.size * 2);
      } else ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    if (floaters.length) {
      ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(5,8,22,0.9)';
      for (i = 0; i < floaters.length; i++) {
        var f = floaters[i];
        ctx.globalAlpha = Math.max(0, Math.min(1, f.life / f.max * 1.4));
        ctx.font = '800 ' + f.size + 'px -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif';
        var fx = Math.max(40, Math.min(W - 40, f.x));
        ctx.strokeText(f.text, fx, f.y);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, fx, f.y);
      }
      ctx.globalAlpha = 1; ctx.textAlign = 'left';
    }
    if (hitFlash > 0) {
      ctx.fillStyle = 'rgba(248,113,113,' + (0.28 * Math.min(1, hitFlash / 0.5)) + ')';
      ctx.fillRect(0, 0, W, H);
    }
    if (banner) {
      var pr = banner.t / banner.dur;
      var sc = pr < 0.15 ? 0.6 + 0.4 * (pr / 0.15) : 1;
      var al = pr > 0.75 ? Math.max(0, (1 - pr) / 0.25) : 1;
      ctx.save();
      ctx.globalAlpha = al;
      ctx.translate(W / 2, 340); ctx.scale(sc, sc);
      ctx.fillStyle = 'rgba(255,201,51,0.96)';
      rr(-140, -38, 280, 76, 20); ctx.fill();
      ctx.fillStyle = '#5a3d0a';
      ctx.textAlign = 'center';
      ctx.font = '800 26px -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif';
      ctx.fillText(t('waveCleared'), 0, -2);
      ctx.font = '600 15px -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif';
      ctx.fillText(fmt(t('bannerSub'), { n: banner.level, b: banner.bonus }), 0, 24);
      ctx.restore();
      ctx.textAlign = 'left';
    }
    ctx.restore();
  }
  function loop(ts) {
    if (screen !== 'game') { rafId = 0; return; }
    var dt = Math.min(0.05, (ts - lastTime) / 1000);
    lastTime = ts;
    if (!paused) {
      if (running && !gameOver) update(dt);
      updateFx(dt);
      if (pending) { pending.t -= dt; if (pending.t <= 0) { var fn = pending.fn; pending = null; fn(); } }
    }
    draw();
    rafId = requestAnimationFrame(loop);
  }

  /* ---------- level page ---------- */
  function diffClass(n) { return n <= 10 ? 'd1' : (n <= 25 ? 'd2' : (n <= 40 ? 'd3' : 'd4')); }
  function renderLevels() {
    var h = '', n, i;
    for (n = 1; n <= 50; n++) {
      if ((n - 1) % 5 === 0) h += '<div class="si-tier">' + fmt(t('tierHead'), { a: n, b: n + 4, name: TIERS[lang][(n - 1) / 5] }) + '</div>';
      var locked = n > prog.unlocked, s = prog.stars[n] || 0, b = prog.best[n];
      var nm = NAMES[lang][n - 1];
      h += '<button type="button" class="si-lv ' + diffClass(n) + (locked ? ' lock' : '') + '" data-level="' + n + '"' + (locked ? ' disabled' : '') +
        ' aria-label="' + fmt(t(locked ? 'lvLocked' : 'lvAria'), { n: n, name: nm }) + '"><b>' + n + '</b><span class="nm">' + nm + '</span><span class="st">';
      for (i = 0; i < 3; i++) h += i < s ? imgTag('images/ui/star.webp', '★') : imgTag('images/ui/star-empty.webp', '☆');
      h += '</span><span class="bs">' + (locked ? imgTag('images/ui/lock.webp', '🔒') : (b ? b : '—')) + '</span></button>';
    }
    $('levelGrid').innerHTML = h;
    $('lvFoot').textContent = fmt(t('foot'), { n: totalStars(), c: prog.coins });
    var open = prog.unlocked >= 51;
    endlessBtn.className = 'si-endless' + (open ? '' : ' lock');
    $('endlessIcon').style.display = open ? 'none' : '';
    $('endlessText').textContent = t(open ? 'endless' : 'endlessLock');
  }
  var toastTimer = 0;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2400);
  }

  /* ---------- result panels ---------- */
  function coinChips(st, showStars) {
    var h = '<div class="si-ov-c"><span>' + fmt(t('cKill'), { n: st.kills }) + '</span><span>' + fmt(t('cUfo'), { n: st.ufo }) + '</span>';
    if (st.clear != null) h += '<span>' + fmt(t('cClear'), { n: st.clear }) + '</span>';
    if (showStars) h += '<span>' + fmt(t('cStars'), { n: st.starCoins || 0 }) + '</span>';
    return h + '</div>';
  }
  function renderEnd() {
    if (!endState) return;
    var st = endState;
    var h = '<div class="si-ov-t">' + t('overTitle') + '</div>';
    if (st.kind === 'landed') h += '<div class="si-ov-s">' + t('overLanded') + '</div>';
    h += '<div class="si-ov-sc">' + fmt(t('scoreLine'), { s: st.score }) + '</div>';
    h += '<div class="si-ov-b">' + fmt(t('bestLine'), { b: st.best }) + (st.rec ? ' <span class="si-rec">' + t('record') + '</span>' : '') + '</div>';
    h += coinChips(st, !endless);
    endText.innerHTML = h;
  }
  function renderClear() {
    if (!clearState) return;
    var st = clearState, i;
    var h = '<div class="si-ov-t">' + t('clearTitle') + '</div>';
    h += '<div class="si-ov-sc">' + fmt(t('scoreLine'), { s: st.score }) + '</div>';
    h += '<div class="si-ov-stars">';
    for (i = 0; i < 3; i++) {
      var lit = i < st.prevStars || i < clearLit;
      var isPop = lit && i === clearLit - 1 && i >= st.prevStars;
      h += imgTag(lit ? 'images/ui/star.webp' : 'images/ui/star-empty.webp', lit ? '★' : '☆', (lit ? '' : 'dim ') + (isPop ? 'pop' : '')).replace('class=" ', 'class="');
    }
    h += '</div>';
    h += '<div class="si-ov-b">' + fmt(t('bestLine'), { b: st.best }) + (st.rec ? ' <span class="si-rec">' + t('record') + '</span>' : '') + '</div>';
    h += coinChips(st, true);
    if (st.unlockEnd) h += '<div class="si-ov-u">' + t('endlessUnlocked') + '</div>';
    clearText.innerHTML = h;
  }

  /* ---------- help / pause ---------- */
  function setHelp(open) {
    if (open === helpOpen) return;
    helpOpen = open;
    helpPanel.hidden = !open;
    paused = open || pauseOpen;
    keys.left = keys.right = keys.fire = false;
    helpBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { pop(); gotItBtn.focus(); }
    else if (helpPanel.contains(document.activeElement)) document.activeElement.blur();
  }
  function openPause() {
    if (screen !== 'game' || pauseOpen || helpOpen) return;
    pauseOpen = true; paused = true; pop();
    keys.left = keys.right = keys.fire = false;
    pauseMenu.hidden = false;
    resumeBtn.focus();
  }
  function closePause() {
    if (!pauseOpen) return;
    pauseOpen = false; paused = helpOpen;
    pauseMenu.hidden = true;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    lastTime = performance.now();
  }

  /* ---------- input ---------- */
  startBtn.addEventListener('click', function () { sfx('ui_tap'); startGame(); });
  restartBtn.addEventListener('click', function () { sfx('ui_tap'); prepareLevel(true); });
  helpBtn.addEventListener('click', function () { sfx('ui_tap'); if (pauseOpen) return; setHelp(!helpOpen); });
  helpClose.addEventListener('click', g(function () { sfx('ui_back'); setHelp(false); }));
  gotItBtn.addEventListener('click', g(function () { sfx('ui_tap'); setHelp(false); }));
  newBtn.addEventListener('click', g(function () { sfx('ui_tap'); startGame(); }));
  closeBtn.addEventListener('click', g(function () { sfx('ui_back'); endOverlay.hidden = true; }));
  pauseBtn.addEventListener('click', function () { sfx('ui_tap'); if (helpOpen) setHelp(false); openPause(); });
  resumeBtn.addEventListener('click', g(function () { sfx('ui_tap'); closePause(); }));
  pauseRestartBtn.addEventListener('click', g(function () { sfx('ui_tap'); closePause(); prepareLevel(true); }));
  pauseLevelsBtn.addEventListener('click', g(function () { sfx('ui_back'); goLevels(); }));
  musicSw.addEventListener('click', g(function () { sfx('ui_tap'); setMusic(!musicOn); }));
  soundSw.addEventListener('click', g(function () { setSound(!soundOn); sfx('ui_tap'); }));
  muteBtn.addEventListener('click', function () {
    var allOff = !musicOn && !soundOn;
    setMusic(allOff); setSound(allOff);
    sfx('ui_tap');
  });
  nextBtn.addEventListener('click', g(function () { sfx('ui_tap'); if (level >= 50) selectLevel(51, true); else selectLevel(level + 1, false); }));
  replayBtn.addEventListener('click', g(function () { sfx('ui_tap'); prepareLevel(true); }));
  levelsBtn.addEventListener('click', g(function () { sfx('ui_back'); goLevels(); }));
  $('levelGrid').addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('[data-level]') : null;
    if (!b || b.disabled) return;
    var n = parseInt(b.getAttribute('data-level'), 10);
    if (n >= 1 && n <= prog.unlocked && n <= 50) selectLevel(n, false);
  });
  endlessBtn.addEventListener('click', function () {
    if (prog.unlocked < 51) { sfx('ui_tap'); toast(t('endlessToast')); return; }
    selectLevel(51, true);
  });
  // drop focus from clicked buttons so Space / arrows keep working
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('button') : null;
    if (b && ev.detail && b.blur) b.blur();
  });

  function isTyping(el) {
    if (!el) return false;
    var tg = el.tagName;
    return tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || el.isContentEditable;
  }
  function overlayShown() { return !endOverlay.hidden || !clearPanel.hidden; }
  document.addEventListener('keydown', function (ev) {
    if (screen !== 'game') return;
    if (ev.key === 'Escape') {
      ev.preventDefault();
      if (helpOpen) setHelp(false);
      else if (pauseOpen) closePause();
      else if (!overlayShown()) openPause();
      return;
    }
    if (isTyping(ev.target)) return;
    if ((ev.key === 'p' || ev.key === 'P') && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
      ev.preventDefault();
      if (helpOpen) setHelp(false);
      else if (pauseOpen) closePause();
      else if (!overlayShown()) openPause();
      return;
    }
    var playing = running && !paused && !dying;
    if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') { if (playing) keys.left = true; ev.preventDefault(); }
    if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') { if (playing) keys.right = true; ev.preventDefault(); }
    if (ev.key === ' ' || ev.code === 'Space') {
      var ae = document.activeElement;
      if (ae && ae.tagName === 'BUTTON') return; // let the focused button handle Space
      if (playing) keys.fire = true;
      ev.preventDefault();
    }
    if ((ev.key === 'r' || ev.key === 'R') && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
      if (helpOpen || pauseOpen) return;
      prepareLevel(true);
    }
  });
  document.addEventListener('keyup', function (ev) {
    if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') keys.left = false;
    if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') keys.right = false;
    if (ev.key === ' ' || ev.code === 'Space') keys.fire = false;
  });
  document.querySelectorAll('[data-key]').forEach(function (btn) {
    var key = btn.getAttribute('data-key');
    function on(ev) {
      ev.preventDefault();
      if (!running || paused || dying) return;
      keys[key] = true;
      if (key === 'fire') fire();
    }
    function off(ev) { ev.preventDefault(); keys[key] = false; if (btn.blur) btn.blur(); }
    btn.addEventListener('pointerdown', on);
    btn.addEventListener('pointerup', off);
    btn.addEventListener('pointerleave', off);
    btn.addEventListener('pointercancel', off);
  });

  function moveTo(ev) {
    var rect = canvas.getBoundingClientRect();
    var scale = W / rect.width;
    player.x = (ev.clientX - rect.left) * scale - player.w / 2;
    if (player.x < 0) player.x = 0;
    if (player.x > W - player.w) player.x = W - player.w;
  }
  canvas.addEventListener('pointerdown', function (ev) {
    if (!running || paused || dying || now() < ignoreCanvasUntil) return;
    moveTo(ev);
    fire();
  });
  canvas.addEventListener('pointermove', function (ev) {
    if (!running || paused || dying || ev.buttons === 0) return;
    moveTo(ev);
  });

  /* ---------- init ---------- */
  window.addEventListener('storage', function (e) { if (e.key === 'playmini_lang') applyLang(); });
  var authArea = document.querySelector('.auth-area');
  if (authArea && window.MutationObserver) {
    new MutationObserver(function () { applyAuth(); }).observe(authArea, { childList: true, subtree: true, characterData: true });
  }
  buildInvaders(); buildShields();
  renderCoins();
  applyLang();
})();
