(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var canvas = $('pacmanCanvas'), ctx = canvas.getContext('2d');
  var scoreEl = $('score'), bestEl = $('best'), levelEl = $('level'), dotsLeftEl = $('dotsLeft'), livesEl = $('lives'), statusEl = $('status');
  var startBtn = $('startBtn'), overBox = $('overBox'), overText = $('overText'), clearPanel = $('clearPanel'), clearText = $('clearText');
  var helpPanel = $('helpPanel'), pauseMenu = $('pauseMenu'), levelScreen = $('levelScreen'), gameScreen = $('gameScreen');
  var MAZE = [
    '###################','#o.......#.......o#','#.##.###.#.###.##.#','#.................#','#.##.#.#####.#.##.#',
    '#....#...#...#....#','####.###.#.###.####','#......#.#.#......#','#.####.#...#.####.#','#.................#',
    '#.##.#.#####.#.##.#','#....#...#...#....#','#.##.###.#.###.##.#','#o.......#.......o#','###################'];
  var COLS = 19, ROWS = 15, TILE = 24, W = COLS * TILE, H = ROWS * TILE;
  var CH = { x: 9, y: 8 }; // cherry cell (a '.' junction; (9,7) is a wall in the maze)

  var EN_N = 'First Dot|Warm-Up Lap|Gentle Ghosts|Slow Start|Opening Maze|Quick Bite|Double Turn|Side Corridor|Power Up|Speedy Pac|Red Shadow|Pink Pursuit|Corner Trap|Narrow Escape|Four Hunters|Swift Turns|Long Hall|Crossroads|Loop Around|Steady Pace|Blue Ghosts|Chain Feast|Bright Flash|Double Power|Ghost Hunter|Dark Corners|Silent Steps|Close Call|Sneaky Pink|Night Patrol|Neon Glow|Bright Walls|Electric Maze|Glowing Dots|Midnight Run|Fast Ghosts|No Mercy|Tight Chase|Sharp Eyes|Racing Hearts|Cherry Time|Sweet Bonus|Feast Mode|Golden Dots|Almost There|The Gauntlet|Final Maze|Ghost Storm|Last Dot|Pac Triumph'.split('|');
  var ZH_N = '第一颗豆子|热身一圈|温柔幽灵|缓缓开局|迷宫初现|快速一口|双弯|侧廊|能量提升|疾速吃豆|红色影子|粉色追击|角落陷阱|惊险逃脱|四大猎手|敏捷转弯|长廊|十字路口|环绕一周|稳健步伐|蓝色幽灵|连锁盛宴|明亮闪光|双倍能量|猎手出击|黑暗角落|悄然脚步|千钧一发|狡猾粉红|夜间巡逻|霓虹光芒|明亮墙壁|电光迷宫|发光豆子|午夜狂奔|快速幽灵|毫不留情|紧追不舍|锐利目光|心跳加速|樱桃时刻|甜蜜奖励|盛宴模式|金色豆子|近在咫尺|终极考验|最后迷宫|幽灵风暴|最后一颗豆子|吃豆凯旋'.split('|');
  var EN_T = 'First Bite|Dot Dash|Ghost Chase|Maze Runner|Power Surge|Shadow Hunt|Neon Nights|Phantom Rush|Midnight Feast|Grand Maze'.split('|');
  var ZH_T = '初次品尝|疾风点点|幽灵追逐|迷宫疾行|能量爆发|暗影猎手|霓虹之夜|幻影狂奔|午夜盛宴|终极迷宫'.split('|');

  var I18N = {
    en: {
      back: '‹ All games', title: 'Pac-Man', intro: 'Eat every dot in the maze while four ghosts hunt you down. Grab a power pellet to turn the tables and eat the ghosts for 200, 400, 800, then 1600 points.',
      score: 'Score', best: 'Best', level: 'Level {n}', dots: 'Dots left', start: 'Start', endless: 'Endless', endlessLock: 'Clear Level 50 to unlock', endlessMsg: 'Clear Level 50 first!',
      tot: '★ {s}/150 · Coins {c}', paused: 'Paused', resume: 'Resume', restart: 'Restart', toLevels: 'Back to Levels', music: 'Music: {v}', sfx: 'Sound: {v}', on: 'On', off: 'Off',
      next: 'Next level', replay: 'Replay', helpTitle: 'How to play', gotIt: 'Got it',
      r1: 'Steer with arrow keys / WASD, or swipe / drag. Ghost step 0.22−(L−1)×0.0025 s, Pac step 0.14−(L−1)×0.0006 s, fright 7−(L−1)×0.1 s; 50 levels + Endless.',
      r2: 'Dots 10 points, power pellets 50; ghosts you eat while blue score 200, 400, 800, 1600.',
      r3: 'At 70 dots eaten a cherry appears for 8 s: +500 points, +25 coins.',
      r4: 'Clear the maze for 500 × level bonus.', r5: 'Clearing a level with 3/2/1 lives left earns 3/2/1 stars; stars and best scores are kept per level (old best moved to overall best).',
      r6: '3 lives; touching a ghost costs one.', r7: 'Coins: dot +1, pellet +5, ghost +10/+20/+40/+80, cherry +25, clear +20, each first star +5.', r8: 'Press R to restart the level, Esc / P to pause.',
      pressStart: 'Press Start', go: 'Eat all the dots! Power pellets let you hunt the ghosts.', power: 'Power pellet! Hunt the ghosts!', ghost: 'Ghost eaten! +{n} points!',
      caught: 'Caught! Lives left: {n}. Keep eating!', cherry: 'Cherry +500', clearedStatus: 'Maze cleared! Level {n} — ghosts get faster!', cleared: 'Maze cleared!',
      clear: 'Level clear!', over: 'Game over', sc: 'Score: {n}', bs: 'Best: {n}', rec: 'New record!', endUnlock: 'Endless mode unlocked!',
      cDot: 'Dots +{n}', cPow: 'Pellets +{n}', cGh: 'Ghosts +{n}', cCh: 'Cherry +{n}', cClr: 'Clear +{n}', cStar: 'Stars +{n}', cStar0: 'Stars 0',
      overNew: 'New round', overClose: 'Close', overStatus: 'Game over. Start a new round or press R.', lvName: 'Level {n} · {s}', endName: 'Endless {n} · {s}'
    },
    zh: {
      back: '‹ 全部游戏', title: '吃豆人', intro: '在迷宫里吃光所有豆子，同时躲开幽灵，吃到能量豆后可以反击。',
      score: '分数', best: '最好成绩', level: '第 {n} 关', dots: '剩余', start: '开始', endless: '无尽', endlessLock: '打通第 50 关解锁', endlessMsg: '请先打通第 50 关！',
      tot: '★ {s}/150 · 金币 {c}', paused: '已暂停', resume: '继续', restart: '重新开始', toLevels: '返回关卡', music: '音乐：{v}', sfx: '音效：{v}', on: '开', off: '关',
      next: '下一关', replay: '重玩', helpTitle: '玩法说明', gotIt: '知道了',
      r1: '用方向键 / WASD 转向，或滑动 / 拖拽。幽灵间隔 0.22−(关号−1)×0.0025 秒，吃豆人间隔 0.14−(关号−1)×0.0006 秒，惊吓 7−(关号−1)×0.1 秒；共 50 关 + 无尽模式。',
      r2: '小豆子 10 分，能量豆 50 分；惊吓内吃幽灵连吃得 200、400、800、1600 分。', r3: '吃到 70 颗豆子时出现樱桃，8 秒消失，吃到 +500 分 +25 金币。',
      r4: '吃光迷宫得 500 × 关号的奖励分。', r5: '过关时剩 3/2/1 条命得 3/2/1 颗星；每关星星与最好成绩分开记，旧版最好成绩已迁入总最好成绩。',
      r6: '共 3 条命，被幽灵碰到丢一条命。', r7: '金币：小豆子 +1、能量豆 +5、吃幽灵 +10/+20/+40/+80、樱桃 +25、过关 +20、每颗星首次获得 +5。', r8: '按 R 重开本关，Esc / P 暂停。',
      pressStart: '点击开始', go: '吃光所有豆子！能量豆能让你反击幽灵。', power: '能量豆！去追幽灵吧！', ghost: '吃掉幽灵！+{n} 分！',
      caught: '被抓住了！剩余命数：{n}。继续吃！', cherry: '樱桃 +500', clearedStatus: '过关！第 {n} 关——幽灵更快了！', cleared: '过关！',
      clear: '过关！', over: '游戏结束', sc: '得分：{n}', bs: '最好成绩：{n}', rec: '刷新纪录！', endUnlock: '无尽模式已解锁！',
      cDot: '小豆子 +{n}', cPow: '能量豆 +{n}', cGh: '幽灵 +{n}', cCh: '樱桃 +{n}', cClr: '过关 +{n}', cStar: '星星 +{n}', cStar0: '星星 0 颗',
      overNew: '新局', overClose: '关闭', overStatus: '游戏结束。开始新局或按 R 键。', lvName: '第 {n} 关 · {s} 分', endName: '无尽 {n} · {s} 分'
    }
  };
  var AUTH = { en: 'Log in', zh: '登录' };
  function curLang() { try { return String(localStorage.getItem('playmini_lang') || '').indexOf('zh') === 0 ? 'zh' : 'en'; } catch (e) { return 'en'; } }
  function t(k, p) {
    var s = I18N[curLang()][k]; if (s == null) s = I18N.en[k] || k;
    if (p) for (var n in p) s = s.split('{' + n + '}').join(p[n]);
    return s;
  }
  function lvName(n) { return (curLang() === 'zh' ? ZH_N : EN_N)[n - 1]; }
  function applyAuth() {
    var area = document.querySelector('.auth-area'); if (!area) return;
    var els = area.querySelectorAll('button,a');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], act = el.getAttribute('data-auth-action'), cur = el.textContent.trim();
      if (act === 'register') continue;
      if ((act === 'login' || cur === '登录' || cur === 'Log in') && cur !== AUTH[curLang()]) el.textContent = AUTH[curLang()];
    }
  }
  function applyLang() {
    var lang = curLang(), i, els;
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = lang === 'zh' ? '吃豆人 — PlayMini' : 'Pac-Man — PlayMini';
    els = document.querySelectorAll('[data-i18n]');
    for (i = 0; i < els.length; i++) els[i].textContent = t(els[i].getAttribute('data-i18n'));
    els = document.querySelectorAll('[data-i18n-aria]');
    for (i = 0; i < els.length; i++) els[i].setAttribute('aria-label', t(els[i].getAttribute('data-i18n-aria')));
    applyAuth(); renderLevels(); renderStatus(); updateHud(); renderAudioBtns();
    if (!overBox.hidden) renderOver(); if (!clearPanel.hidden) renderClear();
  }

  /* ---------- progress ---------- */
  var PKEY = 'pac-man-progress-v1', prog = { coins: 0, stars: {}, best: {}, bestOverall: 0, unlocked: 1 };
  function loadProgress() {
    try { var p = JSON.parse(localStorage.getItem(PKEY)); if (p) { prog.coins = p.coins | 0; prog.stars = p.stars || {}; prog.best = p.best || {}; prog.bestOverall = p.bestOverall | 0; prog.unlocked = p.unlocked || 1; } } catch (e) {}
    migrateBest();
  }
  function saveProgress() { try { localStorage.setItem(PKEY, JSON.stringify(prog)); } catch (e) {} }
  function migrateBest() {
    try { var o = localStorage.getItem('pac-man-best'); if (o !== null) { var v = parseInt(o, 10) || 0; if (v > prog.bestOverall) prog.bestOverall = v; localStorage.removeItem('pac-man-best'); saveProgress(); } } catch (e) {}
  }
  function totalStars() { var s = 0; for (var k in prog.stars) s += prog.stars[k]; return s; }

  /* ---------- audio ---------- */
  var musicOn = true, sfxOn = true, SND = {}, bgm = null, gestured = false;
  ['ui_tap', 'ui_back', 'tile_select', 'match_success', 'match_fail', 'combo', 'settle', 'collision'].forEach(function (n) { try { SND[n] = new Audio('/shared/audio/' + n + '.mp3'); SND[n].preload = 'auto'; } catch (e) {} });
  try { bgm = new Audio('/shared/audio/bgm.mp3'); bgm.loop = true; bgm.volume = 0.35; } catch (e) {}
  function play(n) { if (!sfxOn || !SND[n]) return; try { var a = SND[n].cloneNode(); a.volume = 0.7; var p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
  function syncMusic() { if (!bgm) return; try { if (musicOn && gestured) { var p = bgm.play(); if (p && p.catch) p.catch(function () {}); } else bgm.pause(); } catch (e) {} }
  function renderAudioBtns() {
    $('musicBtn').textContent = t('music', { v: t(musicOn ? 'on' : 'off') }); $('sfxBtn').textContent = t('sfx', { v: t(sfxOn ? 'on' : 'off') });
    var m = $('muteBtn'); m.innerHTML = '';
    var im = new Image(); im.src = 'images/ui/' + (musicOn || sfxOn ? 'sound-on' : 'sound-off') + '.webp'; im.alt = musicOn || sfxOn ? '♪' : '×'; m.appendChild(im);
  }
  document.addEventListener('pointerdown', function () { if (!gestured) { gestured = true; syncMusic(); } }, true);
  document.addEventListener('keydown', function () { if (!gestured) { gestured = true; syncMusic(); } }, true);

  /* ---------- images ---------- */
  var IM = {}, tints = {};
  function loadImg(k, src, cb) { var i = new Image(); i.onload = function () { IM[k] = i; if (cb) cb(i); }; i.src = src; }
  function tint(img, col) { var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'); x.drawImage(img, 0, 0, 64, 64); x.globalCompositeOperation = 'source-atop'; x.fillStyle = col; x.fillRect(0, 0, 64, 64); return c; }
  loadImg('bg', 'images/bg-maze.webp?v=4'); loadImg('pac', 'images/pac.webp'); loadImg('cherry', 'images/cherry.webp');
  ['blinky', 'pinky', 'inky', 'clyde'].forEach(function (n) { loadImg(n, 'images/ghost-' + n + '.webp', function (i) { tints[n] = tint(i, '#2563eb'); tints[n + 'w'] = tint(i, '#e5e7eb'); }); });

  /* ---------- state ---------- */
  var running = false, gameOver = false, started = false, helpOpen = false, paused = false, endless = false, pacHidden = false, guard = 0;
  var score = 0, lives = 3, level = 1, pelletsLeft = 0, pelletsTotal = 0, pellets = {}, cherry = null, cherryDone = false, recordBroken = false;
  var pac, ghosts = [], frightTimer = 0, frightChain = 0, ghostTick = 0, pacTick = 0, lastTime = 0, dying = null;
  var parts = [], floats = [], flashT = 0, bannerT = 0, run = { dot: 0, power: 0, ghost: 0, cherry: 0 };
  var statusMsg = { k: 'pressStart', p: null }, clearData = null, overData = null, timers = [];
  var GHOST_DEFS = [
    { name: 'Blinky', img: 'blinky', color: '#ef4444', x: 9, y: 3, style: 'chase' }, { name: 'Pinky', img: 'pinky', color: '#f472b6', x: 8, y: 3, style: 'ahead' },
    { name: 'Inky', img: 'inky', color: '#38bdf8', x: 10, y: 3, style: 'offset' }, { name: 'Clyde', img: 'clyde', color: '#fb923c', x: 7, y: 3, style: 'shy' }];

  function ghostInterval() { return Math.max(0.12, 0.22 - (level - 1) * 0.0025); }
  function pacInterval() { return Math.max(0.11, 0.14 - (level - 1) * 0.0006); }
  function frightDuration() { return Math.max(3, 7 - (level - 1) * 0.1); }
  function isWall(x, y) { if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return true; return MAZE[y][x] === '#'; }
  function resetPellets() {
    pellets = {}; pelletsTotal = 0;
    for (var y = 0; y < ROWS; y++) for (var x = 0; x < COLS; x++) { var c = MAZE[y][x]; if (c === '.') { pellets[x + ',' + y] = 'dot'; pelletsTotal++; } else if (c === 'o') { pellets[x + ',' + y] = 'power'; pelletsTotal++; } }
    pelletsLeft = pelletsTotal; cherry = null; cherryDone = false;
  }
  function resetActors() {
    pac = { x: 9, y: 9, dir: { x: -1, y: 0 }, next: { x: -1, y: 0 }, mouth: 0 };
    ghosts = GHOST_DEFS.map(function (g) { return { name: g.name, img: g.img, color: g.color, style: g.style, x: g.x, y: g.y, dir: { x: 1, y: 0 }, eaten: false, home: { x: g.x, y: g.y } }; });
    frightTimer = 0; frightChain = 0;
  }
  function curBest() { return Math.max(score, endless ? prog.bestOverall : (prog.best[level] || 0)); }
  function updateHud() {
    scoreEl.textContent = score; bestEl.textContent = curBest();
    levelEl.textContent = endless ? t('endless') + ' ' + level : lvName(level);
    dotsLeftEl.textContent = pelletsLeft;
    $('levelName').textContent = t(endless ? 'endName' : 'lvName', { n: level, s: score });
    $('coinVal').textContent = prog.coins;
    var d = livesEl.children; for (var i = 0; i < d.length; i++) d[i].className = i < lives ? '' : 'off';
  }
  function renderStatus() { statusEl.textContent = t(statusMsg.k, statusMsg.p); }
  function setStatus(k, p) { statusMsg = { k: k, p: p || null }; renderStatus(); }
  function syncUi() { startBtn.hidden = started; helpPanel.hidden = !helpOpen; pauseMenu.hidden = !paused; }
  function saveBest() {
    if (score > prog.bestOverall) { prog.bestOverall = score; if (endless) recordBroken = true; }
    if (!endless && score > (prog.best[level] || 0)) { prog.best[level] = score; recordBroken = true; }
    saveProgress();
  }
  function addScore(n) { score += n; saveBest(); }
  function awardCoins(kind, n) { prog.coins += n; run[kind] += n; saveProgress(); $('coinVal').textContent = prog.coins; }
  function openHelp() { helpOpen = true; guard = Date.now() + 250; syncUi(); }
  function closeHelp() { helpOpen = false; syncUi(); }
  function openPause() { if (screen !== 'game' || paused) return; paused = true; guard = Date.now() + 250; syncUi(); }
  function closePause() { paused = false; syncUi(); }

  /* ---------- effects ---------- */
  function burst(gx, gy, color, n, speed) {
    var cx = gx * TILE + TILE / 2, cy = gy * TILE + TILE / 2;
    for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, s = speed * (0.4 + Math.random() * 0.8); parts.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 0, t: 0, life: 0.35 + Math.random() * 0.3, size: 1.4 + Math.random() * 1.4, color: color, rect: false }); }
  }
  function spawnParticles(gx, gy, c, n, s) { burst(gx, gy, c, n, s); }
  function confetti() { var cols = ['#ef4444', '#f472b6', '#38bdf8', '#fb923c', '#facc15', '#4ade80']; for (var i = 0; i < 46; i++) parts.push({ x: Math.random() * W, y: -10 - Math.random() * 40, vx: (Math.random() - 0.5) * 70, vy: 60 + Math.random() * 120, g: 90, t: 0, life: 1.4 + Math.random() * 0.5, size: 3 + Math.random() * 3, color: cols[i % 6], rect: true }); }
  function floater(gx, gy, text, col) { floats.push({ x: gx * TILE + TILE / 2, y: gy * TILE + TILE / 2 - 6, text: text, t: 0, col: col || '#ffe58a' }); }
  function stepFx(dt) {
    var i, p;
    for (i = 0; i < parts.length; i++) { p = parts[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; }
    parts = parts.filter(function (q) { return q.t < q.life; });
    for (i = 0; i < floats.length; i++) { floats[i].t += dt; floats[i].y -= 26 * dt; }
    floats = floats.filter(function (f) { return f.t < 0.9; });
    if (flashT > 0) flashT -= dt; if (bannerT > 0) bannerT -= dt;
  }
  function clearFx() { parts = []; floats = []; flashT = 0; bannerT = 0; dying = null; timers.forEach(clearTimeout); timers = []; }

  /* ---------- flow ---------- */
  var screen = 'levels';
  function showScreen(s) { screen = s; levelScreen.hidden = s !== 'levels'; gameScreen.hidden = s !== 'game'; window.scrollTo(0, 0); if (s === 'levels') renderLevels(); }
  function selectLevel(n) {
    level = n; endless = n > 50; score = 0; lives = 3; recordBroken = false; run = { dot: 0, power: 0, ghost: 0, cherry: 0 };
    pacTick = ghostTick = 0; pacHidden = false; clearFx(); resetPellets(); resetActors();
    running = false; gameOver = false; started = false; helpOpen = false; paused = false;
    overBox.hidden = true; clearPanel.hidden = true; guard = Date.now() + 250;
    showScreen('game'); updateHud(); syncUi(); setStatus('pressStart');
  }
  function startGame() { if (started) return; started = true; running = true; guard = Date.now() + 250; syncUi(); setStatus('go'); }
  function newRound() { selectLevel(level); startGame(); }
  function endGame() {
    running = false; gameOver = true; pacHidden = true; saveBest(); updateHud();
    overData = { s: score, b: curBest(), nb: recordBroken, r: run }; renderOver(); overBox.hidden = false; guard = Date.now() + 250; setStatus('overStatus');
  }
  function coinLines(r, extra) {
    var s = '<p>' + t('cDot', { n: r.dot }) + ' · ' + t('cPow', { n: r.power }) + '</p><p>' + t('cGh', { n: r.ghost }) + ' · ' + t('cCh', { n: r.cherry }) + '</p>';
    return s + (extra || '');
  }
  function renderOver() {
    var d = overData; if (!d) return;
    overText.innerHTML = '<h2>' + t('over') + '</h2><p>' + t('sc', { n: d.s }) + '</p><p>' + t('bs', { n: d.b }) + (d.nb ? ' <span class="gold">' + t('rec') + '</span>' : '') + '</p>' + coinLines(d.r, endless ? '' : '<p>' + t('cStar0') + '</p>');
  }
  function finishLevel() {
    running = false;
    var stars = Math.max(1, lives), prev = prog.stars[level] || 0, add = Math.max(0, stars - prev);
    var bonus = 20 + 5 * add; prog.coins += bonus; if (stars > prev) prog.stars[level] = stars;
    prog.unlocked = Math.max(prog.unlocked, level + 1); saveBest(); saveProgress(); updateHud();
    if (window.PlayMiniProgress) PlayMiniProgress.reportLevel('pac-man', level);
    clearData = { s: score, b: curBest(), nb: recordBroken, r: run, stars: stars, prev: prev, add: add, last: level === 50 };
    bannerT = 1.8; confetti(); play('settle'); if (recordBroken) play('combo');
    renderClear(); clearPanel.hidden = false; guard = Date.now() + 250;
  }
  function renderClear() {
    var d = clearData; if (!d) return; var i, st = '';
    for (i = 0; i < 3; i++) st += '<img alt="" src="images/ui/' + (i < d.prev ? 'star' : 'star-empty') + '.webp">';
    clearText.innerHTML = '<h2>' + t('clear') + '</h2><div class="pm-stars">' + st + '</div><p>' + t('sc', { n: d.s }) + '</p><p>' + t('bs', { n: d.b }) + (d.nb ? ' <span class="gold">' + t('rec') + '</span>' : '') + '</p>' + coinLines(d.r, '<p>' + t('cClr', { n: 20 }) + ' · ' + t('cStar', { n: 5 * d.add }) + '</p>') + (d.last ? '<p class="gold">' + t('endUnlock') + '</p>' : '');
    var imgs = clearText.querySelectorAll('.pm-stars img');
    for (i = d.prev; i < d.stars; i++) (function (k) { timers.push(setTimeout(function () { if (imgs[k]) imgs[k].src = 'images/ui/star.webp'; if (k === d.stars - 1) { } }, [500, 900, 1300][k])); })(i);
  }
  function nextLevel() { // endless: keep going; (500*level is added before level++)
    level++; resetPellets(); resetActors(); bannerT = 1.8; confetti(); play('settle'); setStatus('clearedStatus', { n: level }); updateHud();
  }
  function spawnCherry() { cherry = { x: CH.x, y: CH.y, t: 8, born: Date.now() }; cherryDone = true; }
  function updateCherry(dt) { if (cherry) { cherry.t -= dt; if (cherry.t <= 0) cherry = null; } }
  function tryMove(a, d) { var nx = a.x + d.x, ny = a.y + d.y; if (isWall(nx, ny)) return false; a.x = nx; a.y = ny; return true; }
  function stepPac() {
    if (!isWall(pac.x + pac.next.x, pac.y + pac.next.y)) pac.dir = pac.next;
    tryMove(pac, pac.dir); pac.mouth = (pac.mouth + 1) % 6;
    var key = pac.x + ',' + pac.y;
    if (pellets[key] === 'dot') { delete pellets[key]; pelletsLeft--; addScore(10); awardCoins('dot', 1); play('tile_select'); burst(pac.x, pac.y, '#f59e0b', 4, 45); }
    else if (pellets[key] === 'power') { delete pellets[key]; pelletsLeft--; addScore(50); awardCoins('power', 5); play('match_success'); frightTimer = frightDuration(); frightChain = 0; flashT = 0.4; burst(pac.x, pac.y, '#f59e0b', 16, 90); setStatus('power'); }
    if (!cherryDone && pelletsTotal - pelletsLeft >= 70) spawnCherry();
    if (cherry && cherry.x === pac.x && cherry.y === pac.y) { cherry = null; addScore(500); awardCoins('cherry', 25); play('combo'); floater(pac.x, pac.y, t('cherry')); burst(pac.x, pac.y, '#facc15', 14, 90); }
    if (pelletsLeft === 0) { addScore(500 * level); if (endless) nextLevel(); else finishLevel(); }
  }
  function ghostTarget(g) {
    var tx = pac.x, ty = pac.y;
    if (g.style === 'ahead') { tx = pac.x + pac.dir.x * 4; ty = pac.y + pac.dir.y * 4; }
    else if (g.style === 'offset') { tx = pac.x + pac.dir.x * 2 - 2; ty = pac.y + pac.dir.y * 2 - 2; }
    else if (g.style === 'shy') { if (Math.abs(pac.x - g.x) + Math.abs(pac.y - g.y) < 8) { tx = 1; ty = 13; } }
    return { x: tx, y: ty };
  }
  function stepGhost(g) {
    var dirs = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
    if (g.eaten) {
      var hx = g.home.x, hy = g.home.y, bestDir = null, bestD = 1e9;
      dirs.forEach(function (d) { if (isWall(g.x + d.x, g.y + d.y)) return; var dd = Math.abs(g.x + d.x - hx) + Math.abs(g.y + d.y - hy); if (dd < bestD) { bestD = dd; bestDir = d; } });
      if (bestDir) { g.x += bestDir.x; g.y += bestDir.y; g.dir = bestDir; }
      if (g.x === hx && g.y === hy) g.eaten = false;
      return;
    }
    var options = dirs.filter(function (d) { if (isWall(g.x + d.x, g.y + d.y)) return false; if (frightTimer <= 0 && d.x === -g.dir.x && d.y === -g.dir.y) return false; return true; });
    if (!options.length) options = dirs.filter(function (d) { return !isWall(g.x + d.x, g.y + d.y); });
    if (!options.length) return;
    var chosen;
    if (frightTimer > 0) chosen = options[Math.floor(Math.random() * options.length)];
    else { var tg = ghostTarget(g); chosen = options[0]; var bd = 1e9; options.forEach(function (d) { var dd = Math.abs(g.x + d.x - tg.x) + Math.abs(g.y + d.y - tg.y); if (dd < bd) { bd = dd; chosen = d; } }); }
    g.x += chosen.x; g.y += chosen.y; g.dir = chosen;
  }
  function startDeathAnim() { dying = { t: 0, dur: 1.2, burst: false }; play('collision'); play('match_fail'); }
  function checkCollisions() {
    for (var i = 0; i < ghosts.length; i++) {
      var g = ghosts[i];
      if (g.x === pac.x && g.y === pac.y && !g.eaten) {
        if (frightTimer > 0) {
          g.eaten = true; frightChain++; var pts = 200 * Math.pow(2, frightChain - 1);
          addScore(pts); awardCoins('ghost', 5 * Math.pow(2, frightChain)); play('combo'); floater(g.x, g.y, '+' + pts, '#7dd3fc'); burst(g.x, g.y, '#7dd3fc', 12, 80); setStatus('ghost', { n: pts });
        } else { lives--; updateHud(); startDeathAnim(); if (lives > 0) setStatus('caught', { n: lives }); return; }
      }
    }
  }
  function updateDying(dt) {
    dying.t += dt;
    if (!dying.burst && dying.t > 0.75) { dying.burst = true; burst(pac.x, pac.y, '#facc15', 18, 100); }
    if (dying.t >= dying.dur) { dying = null; pacTick = 0; ghostTick = 0; if (lives <= 0) endGame(); else resetActors(); }
  }
  function update(dt) {
    pacTick += dt; ghostTick += dt; if (frightTimer > 0) frightTimer -= dt; updateCherry(dt);
    var pi = pacInterval();
    while (pacTick >= pi) { pacTick -= pi; if (!running) break; pac.ox = pac.x; pac.oy = pac.y; stepPac(); if (!running) break; }
    var gi = ghostInterval();
    while (ghostTick >= gi) { ghostTick -= gi; if (!running) break; ghosts.forEach(function (g) { g.ox = g.x; g.oy = g.y; stepGhost(g); }); }
    if (running) checkCollisions(); updateHud();
  }

  /* ---------- drawing ---------- */
  var wallLayer = document.createElement('canvas'); wallLayer.width = W; wallLayer.height = H;
  (function () {
    var c = wallLayer.getContext('2d'), x, y; c.fillStyle = '#1e3a8a';
    for (y = 0; y < ROWS; y++) for (x = 0; x < COLS; x++) if (MAZE[y][x] === '#') c.fillRect(x * TILE, y * TILE, TILE, TILE);
    function edges() {
      c.beginPath();
      for (y = 0; y < ROWS; y++) for (x = 0; x < COLS; x++) {
        if (MAZE[y][x] !== '#') continue;
        var X = x * TILE, Y = y * TILE, L = isWall(x - 1, y), R = isWall(x + 1, y), U = isWall(x, y - 1), D = isWall(x, y + 1);
        if (!U) { c.moveTo(X + (L ? 0 : 2), Y + 2); c.lineTo(X + TILE - (R ? 0 : 2), Y + 2); }
        if (!D) { c.moveTo(X + (L ? 0 : 2), Y + TILE - 2); c.lineTo(X + TILE - (R ? 0 : 2), Y + TILE - 2); }
        if (!L) { c.moveTo(X + 2, Y + (U ? 0 : 2)); c.lineTo(X + 2, Y + TILE - (D ? 0 : 2)); }
        if (!R) { c.moveTo(X + TILE - 2, Y + (U ? 0 : 2)); c.lineTo(X + TILE - 2, Y + TILE - (D ? 0 : 2)); }
      }
      c.stroke();
    }
    c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#3b82f6'; c.lineWidth = 4; c.shadowColor = '#3b82f6'; c.shadowBlur = 10; edges();
    c.shadowBlur = 0; c.strokeStyle = '#93c5fd'; c.lineWidth = 1.6; edges();
  })();
  var dotSpr = document.createElement('canvas'); dotSpr.width = dotSpr.height = 16;
  (function () { var c = dotSpr.getContext('2d'), g = c.createRadialGradient(8, 8, 1, 8, 8, 8); g.addColorStop(0, 'rgba(217,119,6,.5)'); g.addColorStop(1, 'rgba(217,119,6,0)'); c.fillStyle = g; c.fillRect(0, 0, 16, 16); c.fillStyle = '#d97706'; c.beginPath(); c.arc(8, 8, 3, 0, 6.283); c.fill(); })();
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function drawPac() {
    if (pacHidden) return;
    var f = (running && !dying) ? Math.min(1, pacTick / pacInterval()) : 1;
    var ox = pac.ox == null ? pac.x : pac.ox, oy = pac.oy == null ? pac.y : pac.oy;
    var cx = (ox + (pac.x - ox) * f) * TILE + TILE / 2, cy = (oy + (pac.y - oy) * f) * TILE + TILE / 2, angle = Math.atan2(pac.dir.y, pac.dir.x), p = 0;
    if (dying) { if (dying.t > 0.9) return; p = dying.t / 0.9; }
    if (IM.pac) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle); ctx.globalAlpha = 1 - p * 0.7; var s = 24 * (1 - 0.5 * p);
      ctx.shadowColor = '#facc15'; ctx.shadowBlur = 8; ctx.drawImage(IM.pac, -s / 2, -s / 2, s, s); ctx.restore(); return;
    }
    var open = pac.mouth < 3 ? 0.35 : 0.1, r = 10;
    if (dying) { open = 0.35 + p * (Math.PI - 0.35); r = 10 * (1 - 0.35 * p); }
    var g = ctx.createRadialGradient(cx - 3, cy - 3, 1, cx, cy, r + 1); g.addColorStop(0, '#fef08a'); g.addColorStop(1, '#facc15');
    ctx.save(); ctx.shadowColor = '#facc15'; ctx.shadowBlur = 10; ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, angle + open, angle + Math.PI * 2 - open); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function drawGhost(g, i, now, gf) {
    var ox = g.ox == null ? g.x : g.ox, oy = g.oy == null ? g.y : g.oy;
    var x = (ox + (g.x - ox) * gf) * TILE + TILE / 2, y = (oy + (g.y - oy) * gf) * TILE + TILE / 2, fr = frightTimer > 0 && !g.eaten;
    if (fr) { x += Math.sin(now / 30 + i * 2) * 1.3; y += Math.cos(now / 37 + i) * 0.8; }
    var useImg = IM[g.img] && tints[g.img];
    if (useImg && !g.eaten) {
      var im = fr ? (frightTimer < 2 && Math.floor(now / 200) % 2 === 0 ? tints[g.img + 'w'] : tints[g.img]) : IM[g.img];
      ctx.save(); ctx.shadowColor = fr ? '#2563eb' : g.color; ctx.shadowBlur = 8; ctx.drawImage(im, x - 12, y - 12, 24, 24); ctx.restore(); return;
    }
    ctx.save(); ctx.translate(x, y);
    if (!g.eaten) {
      var col = fr ? (frightTimer < 2 && Math.floor(now / 200) % 2 === 0 ? '#e5e7eb' : '#2563eb') : g.color;
      ctx.shadowColor = col; ctx.shadowBlur = 8; ctx.fillStyle = col; var k = Math.floor(now / 140) % 2;
      ctx.beginPath(); ctx.arc(0, -2, 9, Math.PI, 0); ctx.lineTo(9, 8);
      for (var j = 0; j < 3; j++) ctx.quadraticCurveTo(9 - 6 * j - 3, ((j + k) % 2) ? 13 : 7, 9 - 6 * (j + 1), 8);
      ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
    }
    var ey = g.eaten ? -2 : -3; ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-3.5, ey, fr ? 1.8 : 2.8, 0, 6.283); ctx.arc(3.5, ey, fr ? 1.8 : 2.8, 0, 6.283); ctx.fill();
    if (!fr) { ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.arc(-3.5 + g.dir.x * 1.5, ey + g.dir.y * 1.5, 1.4, 0, 6.283); ctx.arc(3.5 + g.dir.x * 1.5, ey + g.dir.y * 1.5, 1.4, 0, 6.283); ctx.fill(); }
    ctx.restore();
  }
  function draw() {
    var now = Date.now(), i;
    ctx.clearRect(0, 0, W, H);
    if (IM.bg) { var sh = 720 / (W / H); ctx.drawImage(IM.bg, 0, 360 + (720 - sh) / 2, 720, sh, 0, 0, W, H); } else { ctx.fillStyle = '#fdf8ec'; ctx.fillRect(0, 0, W, H); }
    ctx.drawImage(wallLayer, 0, 0);
    var on = Math.floor(now / 250) % 2 === 0;
    for (var key in pellets) {
      if (!Object.prototype.hasOwnProperty.call(pellets, key)) continue;
      var pp = key.split(','), cx = +pp[0] * TILE + TILE / 2, cy = +pp[1] * TILE + TILE / 2;
      if (pellets[key] === 'dot') ctx.drawImage(dotSpr, cx - 8, cy - 8);
      else { ctx.save(); ctx.globalAlpha = on ? 1 : 0.3; ctx.shadowColor = '#f59e0b'; ctx.shadowBlur = 12; ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, 6.283); ctx.fill(); ctx.restore(); }
    }
    if (cherry) {
      var chx = cherry.x * TILE + TILE / 2, chy = cherry.y * TILE + TILE / 2 + Math.sin(now / 200) * 2;
      ctx.save(); ctx.shadowColor = '#ffd24a'; ctx.shadowBlur = 14;
      if (IM.cherry) ctx.drawImage(IM.cherry, chx - 12, chy - 12, 24, 24);
      else { ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(chx, chy + 3, 6, 0, 6.283); ctx.fill(); ctx.strokeStyle = '#16a34a'; ctx.beginPath(); ctx.moveTo(chx, chy - 3); ctx.lineTo(chx + 4, chy - 10); ctx.stroke(); }
      ctx.restore();
    }
    drawPac();
    var gf = (running && !dying) ? Math.min(1, ghostTick / ghostInterval()) : 1;
    ghosts.forEach(function (g, idx) { drawGhost(g, idx, now, gf); });
    for (i = 0; i < parts.length; i++) { var p = parts[i]; ctx.globalAlpha = Math.max(0, 1 - p.t / p.life); ctx.fillStyle = p.color; if (p.rect) ctx.fillRect(p.x, p.y, p.size, p.size * 0.6); else { ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 6.283); ctx.fill(); } }
    ctx.globalAlpha = 1; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (i = 0; i < floats.length; i++) { var f = floats[i]; ctx.globalAlpha = Math.max(0, 1 - f.t / 0.9); ctx.font = 'bold ' + (16 + Math.max(0, 0.2 - f.t) * 30) + 'px -apple-system,sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#050816'; ctx.strokeText(f.text, f.x, f.y); ctx.fillStyle = f.col; ctx.fillText(f.text, f.x, f.y); }
    ctx.globalAlpha = 1;
    if (flashT > 0) { ctx.fillStyle = 'rgba(147,197,253,' + (flashT / 0.4 * 0.35).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
    if (bannerT > 0) {
      var pr = 1 - bannerT / 1.8, sc = pr < 0.2 ? 0.6 + 0.4 * (pr / 0.2) : 1;
      ctx.save(); ctx.translate(W / 2, 40); ctx.scale(sc, sc); ctx.globalAlpha = bannerT < 0.3 ? bannerT / 0.3 : 1;
      rr(-120, -26, 240, 52, 18); ctx.fillStyle = 'rgba(37,99,235,.93)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#facc15'; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 22px -apple-system,sans-serif'; ctx.fillText(t('cleared'), 0, 1); ctx.restore();
    }
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  }
  function loop(now) {
    var dt = Math.min(0.05, (now - lastTime) / 1000); lastTime = now;
    if (screen === 'game') {
      if (!helpOpen && !paused) { stepFx(dt); if (dying) updateDying(dt); else if (running && !gameOver) update(dt); }
      draw();
    }
    requestAnimationFrame(loop);
  }
  function setDir(x, y) { if (paused || helpOpen || screen !== 'game') return; pac.next = { x: x, y: y }; }

  /* ---------- level screen ---------- */
  function tierColor(n) { return n <= 10 ? '#6fcf97' : n <= 25 ? '#ffc933' : n <= 40 ? '#ff7a45' : '#e0594b'; }
  function renderLevels() {
    var g = $('levelGrid'), h = '', n, i;
    for (n = 1; n <= 50; n++) {
      var open = n <= prog.unlocked, s = prog.stars[n] || 0, st = '';
      for (i = 0; i < 3; i++) st += '<img alt="" src="images/ui/' + (i < s ? 'star' : 'star-empty') + '.webp">';
      h += '<div class="pm-lv' + (open ? '' : ' lock') + '" data-n="' + n + '" style="--c:' + tierColor(n) + '" role="button" tabindex="0"><b>' + n + '</b>' +
        (open ? '<small>' + lvName(n) + '</small><span class="st">' + st + '</span><em>' + (prog.best[n] ? prog.best[n] : '—') + '</em>' : '<img class="lk" alt="🔒" src="images/ui/lock.webp"><small></small>') + '</div>';
    }
    g.innerHTML = h;
    var eb = $('endlessBtn'), locked = prog.unlocked < 51;
    eb.innerHTML = locked ? '<img src="images/ui/lock.webp" alt="" style="width:18px;height:18px;vertical-align:-3px"> ' + t('endlessLock') : t('endless');
    $('totals').textContent = t('tot', { s: totalStars(), c: prog.coins });
    var cn = document.querySelectorAll('.coinNum'); for (i = 0; i < cn.length; i++) cn[i].textContent = prog.coins;
  }
  $('levelGrid').addEventListener('click', function (e) {
    var c = e.target.closest('.pm-lv'); if (!c || c.classList.contains('lock')) return;
    play('tile_select'); selectLevel(+c.getAttribute('data-n'));
  });
  $('endlessBtn').addEventListener('click', function () {
    if (prog.unlocked < 51) { play('ui_tap'); var b = $('endlessBtn'); b.textContent = t('endlessMsg'); setTimeout(renderLevels, 1600); return; }
    play('tile_select'); selectLevel(51);
  });

  /* ---------- input ---------- */
  function G(fn) { return function () { if (Date.now() < guard) return; fn(); }; }
  function toLevels() { play('ui_back'); paused = false; running = false; clearFx(); overBox.hidden = clearPanel.hidden = true; syncUi(); showScreen('levels'); }
  startBtn.addEventListener('click', function () { play('ui_tap'); startGame(); });
  $('restartBtn').addEventListener('click', function () { play('ui_tap'); selectLevel(level); });
  $('pauseRestartBtn').addEventListener('click', G(function () { play('ui_tap'); selectLevel(level); }));
  $('pauseBtn').addEventListener('click', function () { play('ui_tap'); openPause(); });
  $('resumeBtn').addEventListener('click', G(function () { play('ui_tap'); closePause(); }));
  $('pauseLevelsBtn').addEventListener('click', G(toLevels));
  $('levelsBtn').addEventListener('click', G(toLevels));
  $('nextBtn').addEventListener('click', G(function () { play('ui_tap'); selectLevel(Math.min(level + 1, 51)); }));
  $('replayBtn').addEventListener('click', G(function () { play('ui_tap'); selectLevel(level); }));
  $('overNew').addEventListener('click', G(function () { play('ui_tap'); newRound(); }));
  $('overClose').addEventListener('click', G(function () { play('ui_back'); overBox.hidden = true; }));
  $('helpBtn').addEventListener('click', function () { play('ui_tap'); if (helpOpen) closeHelp(); else openHelp(); });
  $('helpClose').addEventListener('click', G(function () { play('ui_back'); closeHelp(); }));
  $('musicBtn').addEventListener('click', G(function () { play('ui_tap'); musicOn = !musicOn; syncMusic(); renderAudioBtns(); }));
  $('sfxBtn').addEventListener('click', G(function () { sfxOn = !sfxOn; play('ui_tap'); renderAudioBtns(); }));
  $('muteBtn').addEventListener('click', function () { var m = musicOn || sfxOn; musicOn = sfxOn = !m; syncMusic(); renderAudioBtns(); play('ui_tap'); });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button,.pm-lv'); if (b && b.blur) b.blur(); });
  document.addEventListener('keydown', function (ev) {
    if (screen !== 'game') return;
    var k = ev.key;
    if (k === 'Escape') { if (helpOpen) closeHelp(); else if (paused) closePause(); else openPause(); return; }
    if (k === 'p' || k === 'P') { if (paused) closePause(); else openPause(); return; }
    if (paused || helpOpen) return;
    if (k === 'ArrowUp' || k === 'w' || k === 'W') { setDir(0, -1); ev.preventDefault(); }
    if (k === 'ArrowDown' || k === 's' || k === 'S') { setDir(0, 1); ev.preventDefault(); }
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') { setDir(-1, 0); ev.preventDefault(); }
    if (k === 'ArrowRight' || k === 'd' || k === 'D') { setDir(1, 0); ev.preventDefault(); }
    if ((k === 'r' || k === 'R') && !ev.ctrlKey && !ev.metaKey && !ev.altKey) selectLevel(level);
  });
  var startX = 0, startY = 0;
  function swipe(dx, dy, m) { if (Math.abs(dx) < m && Math.abs(dy) < m) return false; if (Math.abs(dx) > Math.abs(dy)) setDir(dx > 0 ? 1 : -1, 0); else setDir(0, dy > 0 ? 1 : -1); return true; }
  /* steering listens on the whole document: swipes starting anywhere on the game screen (HUD, blank area below the maze) must steer, not just swipes on the canvas */
  document.addEventListener('touchstart', function (ev) { var tt = ev.touches[0]; startX = tt.clientX; startY = tt.clientY; }, { passive: true });
  document.addEventListener('touchmove', function (ev) { var tt = ev.touches[0]; if (swipe(tt.clientX - startX, tt.clientY - startY, 20)) { startX = tt.clientX; startY = tt.clientY; } }, { passive: true });
  document.addEventListener('touchend', function (ev) { var tt = ev.changedTouches[0]; swipe(tt.clientX - startX, tt.clientY - startY, 20); }, { passive: true });
  document.addEventListener('pointerdown', function (ev) { if (ev.pointerType !== 'mouse') return; startX = ev.clientX; startY = ev.clientY; });
  document.addEventListener('pointerup', function (ev) { if (ev.pointerType !== 'mouse') return; swipe(ev.clientX - startX, ev.clientY - startY, 10); });

  window.addEventListener('storage', function (e) { if (e.key === 'playmini_lang') applyLang(); });
  var authArea = document.querySelector('.auth-area');
  if (authArea && window.MutationObserver) new MutationObserver(applyAuth).observe(authArea, { childList: true, subtree: true, characterData: true });

  /* ---------- init ---------- */
  for (var li = 0; li < 3; li++) { var hi = new Image(); hi.src = 'images/ui/heart.webp'; hi.alt = '♥'; livesEl.appendChild(hi); }
  loadProgress();
  // 跨设备同步：服务端最高关与本地取大值解锁（不阻塞启动；未登录/失败时只用本地进度）
  if (window.PlayMiniProgress) {
    PlayMiniProgress.getLevel('pac-man').then(function (r) {
      if (r && r.ok && r.max_level) {
        var m = Math.min(51, Math.max(prog.unlocked, r.max_level + 1));
        if (m > prog.unlocked) { prog.unlocked = m; saveProgress(); renderLevels(); }
      }
    }).catch(function () {});
  }
  resetPellets(); resetActors(); showScreen('levels'); applyLang(); syncUi();
  lastTime = performance.now(); requestAnimationFrame(loop);
})();
