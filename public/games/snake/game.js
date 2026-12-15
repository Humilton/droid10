(function () {
  'use strict';
  var LK = 'playmini_lang', PK = 'snake-progress-v1';
  var NM = ['First Bite|第一口', 'Green Sprout|嫩芽', 'Grass Trail|草径', 'Dewdrop|露珠', 'Clover Hop|三叶草',
    'Sunny Start|晴空', 'Buttercup|毛茛', 'Bee Buzz|蜜蜂', 'Warm Breeze|暖风', 'Meadow Run|草甸跑',
    'Red Apple|红苹果', 'Apple Pie|苹果派', 'Orchard Gate|果园门', 'Fallen Fruit|落果', 'Cider Time|苹果酒',
    'Blue Berry|蓝莓', 'Jam Jar|果酱罐', 'Bramble|荆棘丛', 'Berry Basket|浆果篮', 'Purple Patch|紫莓地',
    'Cherry Pop|樱桃', 'Pink Blossom|粉花', 'Twin Cherries|双樱桃', 'Grove Walk|林间步', 'Petal Rain|花瓣雨',
    'Golden Wheat|金麦', 'Hay Bale|干草垛', 'Scarecrow|稻草人', 'Corn Maze|玉米迷', 'Amber Waves|琥珀浪',
    'Tulip Turn|郁金香', 'Daisy Chain|雏菊链', 'Rose Hedge|玫瑰篱', 'Lily Pond|睡莲池', 'Sunflower|向日葵',
    'Pebble Path|卵石径', 'Stone Bridge|石桥', 'Rocky Bend|岩弯', 'Mossy Rock|苔石', 'Cobblestone|鹅卵石',
    'Harvest Moon|丰收月', 'Pumpkin Patch|南瓜田', 'Feast Table|盛宴', 'Lantern Night|灯笼夜', 'Fireworks|烟花',
    'Slither On|蜿蜒', 'Long Tail|长尾巴', 'Tight Squeeze|窄缝', 'Garden King|花园王', 'Snake Master|蛇王'];
  var TR = ['Green Garden|绿草地', 'Sunny Meadow|阳光草甸', 'Apple Orchard|苹果园', 'Berry Patch|浆果丛', 'Cherry Grove|樱桃林',
    'Golden Field|金色田野', 'Flower Maze|花丛迷宫', 'Stone Path|石板小路', 'Harvest Festival|丰收节', 'Snake Master|贪吃蛇大师'];
  function sp(a, i) { return a.map(function (s) { return s.split('|')[i]; }); }
  var T = {
    en: {
      pageTitle: 'Snake — PlayMini', metaDesc: "Play Snake: eat, grow, don't crash. Works on phone and PC.",
      back: '‹ All games', title: 'Snake', endless: 'Endless Mode', endTitle: 'Endless Mode',
      lvl: 'Level {n} · {name}', score: 'Score', best: 'Best', goal: 'Apples {a}/{t}', eaten: 'Eaten {a}',
      hint: 'Swipe or use arrow keys / WASD to turn', paused: 'Paused', resume: 'Resume', restart: 'Restart',
      toLevels: 'Back to Levels', music: 'Music', sound: 'Sound', wrap: 'Wall wrap',
      cleared: 'Level Clear!', over: 'Game Over', next: 'Next Level', retry: 'Try Again', revive: 'Revive',
      newBest: 'New best!', stats: 'Score {s} · Best {b}', endStats: 'Score {s} · Best {b} · Eaten {e}', coins: 'Coins +{n}',
      pause: 'Pause', mute: 'Sound on/off', names: sp(NM, 0), tiers: sp(TR, 0)
    },
    zh: {
      pageTitle: '贪吃蛇 — PlayMini', metaDesc: '玩贪吃蛇：吃食物、变长，别撞墙。手机和电脑都能玩。',
      back: '‹ 全部游戏', title: '贪吃蛇', endless: '无尽模式', endTitle: '无尽模式',
      lvl: '第 {n} 关 · {name}', score: '得分', best: '最高分', goal: '苹果 {a}/{t}', eaten: '已吃 {a}',
      hint: '滑动或用方向键 / WASD 转向', paused: '已暂停', resume: '继续', restart: '重新开始',
      toLevels: '返回关卡', music: '音乐', sound: '音效', wrap: '穿墙模式',
      cleared: '过关！', over: '游戏结束', next: '下一关', retry: '再试一次', revive: '续命',
      newBest: '新纪录！', stats: '得分 {s} · 最高分 {b}', endStats: '得分 {s} · 最高分 {b} · 吃掉 {e}', coins: '金币 +{n}',
      pause: '暂停', mute: '开关声音', names: sp(NM, 1), tiers: sp(TR, 1)
    }
  };
  var AUTH = [['登录', 'Log in'], ['注册', 'Sign up'], ['退出', 'Log out']];
  function lang() { try { return localStorage.getItem(LK) === 'zh' ? 'zh' : 'en'; } catch (e) { return 'en'; } }
  function D() { return T[lang()]; }
  function f(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); }
  function $(i) { return document.getElementById(i); }
  function qa(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }
  function icon(src, fb) { return '<img src="images/ui/' + src + '" alt="" draggable="false" data-fb="' + fb + '" onerror="this.replaceWith(document.createTextNode(this.dataset.fb))">'; }
  function applyAuth(l) {
    var root = document.querySelector('.auth-area'); if (!root) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, j;
    while ((n = w.nextNode())) {
      var tx = n.nodeValue.trim(); if (!tx) continue;
      for (j = 0; j < AUTH.length; j++) {
        var p = AUTH[j];
        if (tx === p[0] || tx === p[1]) { var tg = l === 'zh' ? p[0] : p[1]; if (tx !== tg) n.nodeValue = n.nodeValue.replace(tx, tg); break; }
      }
    }
  }
  /* ---------- progress ---------- */
  var P = loadP();
  function loadP() {
    var p; try { p = JSON.parse(lsGet(PK)); } catch (e) {}
    p = p && typeof p === 'object' ? p : {};
    return { unlocked: Math.min(50, Math.max(1, +p.unlocked || 1)), stars: p.stars || {}, coins: +p.coins || 0 };
  }
  function saveP() { lsSet(PK, JSON.stringify(P)); }
  /* cross-device sync: server keeps the highest CLEARED level; local
     P.unlocked is the highest PLAYABLE level, so unlocked = max_level + 1.
     Async, never blocks startup; no-op when logged out or on failure. */
  function syncServerProgress() {
    try {
      if (!window.PlayMiniProgress) return;
      var r = PlayMiniProgress.getLevel('snake');
      if (!r || !r.then) return;
      r.then(function (res) {
        if (!res || !res.ok) return;
        var unlocked = Math.min(50, Math.max(1, (+res.max_level || 0) + 1));
        if (unlocked > P.unlocked) {
          P.unlocked = unlocked; saveP();
          if ($('lv').classList.contains('show')) buildPath();
        }
      }).catch(function () {});
    } catch (e) {}
  }
  var best = Number(lsGet('snake-best')) || 0;
  /* ---------- audio (shared library) ---------- */
  var musicOn = lsGet('snake-music') !== '0', sndOn = lsGet('snake-sound') !== '0', wrapOn = lsGet('snake-wrap') !== '0';
  var AU = {}, bgm = null, gest = false;
  function sfx(n) {
    if (!sndOn) return;
    try { var b = AU[n] || (AU[n] = new Audio('/shared/audio/' + n + '.mp3')), a = b.cloneNode(); a.volume = .7; var p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }
  function bgmSync() {
    try {
      if (!bgm) { bgm = new Audio('/shared/audio/bgm.mp3'); bgm.loop = true; bgm.volume = .35; }
      if (musicOn && gest) { var p = bgm.play(); if (p && p.catch) p.catch(function () {}); } else bgm.pause();
    } catch (e) {}
  }
  function onGesture() { if (!gest) { gest = true; bgmSync(); } }
  document.addEventListener('pointerdown', onGesture); document.addEventListener('keydown', onGesture);
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('button,a[data-sfx]') : null;
    if (b && !b.disabled) sfx(b.getAttribute('data-sfx') === 'back' ? 'ui_back' : 'ui_tap');
  });
  /* ---------- images ---------- */
  var IM = {};
  ['apple', 'gold-apple', 'strawberry', 'cherries'].forEach(function (k) {
    var im = new Image(); im.onload = function () { im.ok = true; }; im.onerror = function () { im.ok = false; }; im.src = 'images/' + k + '.webp'; IM[k] = im;
  });
  var FOODIM = { apple: 'apple', straw: 'strawberry', cherry: 'cherries', gold: 'gold-apple' };
  var FBCOL = { apple: '#ff3b30', straw: '#e0405a', cherry: '#a3123a', gold: '#ffd60a' };
  var PTS = { apple: 10, straw: 30, cherry: 20, gold: 50 };
  /* ---------- state ---------- */
  var cv = $('cv'), ctx = cv.getContext('2d'), cd = $('cd');
  var N = 20, GOLD_MS = 8000;
  var OPP = { up: 'down', down: 'up', left: 'right', right: 'left' }, VEC = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  var G = null, paused = false, openAt = 0;
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : { matches: false };
  function guarded(fn) { return function () { if (now() - openAt < 250) return; fn(); }; }
  function showM(el) { openAt = now(); el.classList.add('show'); }
  function hideM(el) { el.classList.remove('show'); }
  function modalOpen() { return $('pauseM').classList.contains('show') || $('resM').classList.contains('show'); }
  function addCoins(n) { P.coins += n; saveP(); if (G) G.coinsGot += n; renderCoins(); }
  function renderCoins() {
    var h = icon('coin.webp', '●') + '<b>' + P.coins + '</b>';
    $('lvCoin').innerHTML = h; $('gCoin').innerHTML = h;
  }
  /* ---------- level page ---------- */
  function buildPath() {
    var d = D(), h = '', t, i, n, st, lock, cur, s;
    for (t = 0; t < 10; t++) {
      h += '<div class="grp"><div class="tier">' + d.tiers[t] + ' · ' + (t * 5 + 1) + '–' + (t * 5 + 5) + '</div>';
      for (i = 0; i < 5; i++) {
        n = t * 5 + i + 1; st = P.stars[n] || 0; lock = n > P.unlocked; cur = n === P.unlocked && !P.stars[n];
        s = lock ? icon('lock.webp', '🔒') : [1, 2, 3].map(function (k) {
          return k <= st ? icon('star.webp', '★') : '<span class="off">' + icon('star.webp', '★') + '</span>';
        }).join('');
        h += '<button type="button" class="card z' + (i % 2) + (lock ? ' lock' : '') + (cur ? ' cur' : '') + '" data-n="' + n + '"><span class="num">' + n +
          '</span><span class="nm">' + d.names[n - 1] + '</span><span class="sts">' + s + '</span></button>';
      }
      h += '</div>';
    }
    $('path').innerHTML = h;
  }
  $('path').addEventListener('click', function (e) {
    var c = e.target.closest ? e.target.closest('.card') : null;
    if (!c || c.classList.contains('lock')) return;
    startGame('level', +c.getAttribute('data-n'));
  });
  $('endBtn').addEventListener('click', function () { startGame('endless', 50); });
  function show(s) {
    $('lv').classList.toggle('show', s === 'lv'); $('gm').classList.toggle('show', s === 'gm');
    if (s === 'lv') {
      buildPath(); renderCoins();
      var c = document.querySelector('.card[data-n="' + P.unlocked + '"]'); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'center' });
    } else resize();
  }
  /* ---------- game setup ---------- */
  function isTaken(x, y) {
    var g = G, i, k;
    for (i = 0; i < g.snake.length; i++) if (g.snake[i].x === x && g.snake[i].y === y) return true;
    for (i = 0; i < g.rocks.length; i++) if (g.rocks[i].x === x && g.rocks[i].y === y) return true;
    for (k in g.foods) if (g.foods[k] && g.foods[k].x === x && g.foods[k].y === y) return true;
    return !!(g.gold && g.gold.x === x && g.gold.y === y);
  }
  function spawn() {
    var free = [], x, y;
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) if (!isTaken(x, y)) free.push({ x: x, y: y });
    return free.length ? free[Math.floor(Math.random() * free.length)] : null;
  }
  function newGame(mode, lv) {
    var L = mode === 'endless' ? 50 : lv, g = { mode: mode, lv: lv, target: mode === 'level' ? 4 + lv : 0, eaten: 0, score: 0, coinsGot: 0, goldEaten: 0,
      revived: false, snake: [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }], dir: 'right', queue: [], rocks: [], foods: {}, gold: null,
      goldEnd: 0, goldRemain: 0, floats: [], state: 'count', newBest: false, tm: 0, cdT: 0, stars: 0 }, i, n, c, tries;
    G = g;
    if (mode === 'level' && lv >= 11) {
      n = Math.min(12, 2 + 2 * (Math.floor((lv - 1) / 5) - 2)); tries = 0;
      while (g.rocks.length < n && tries++ < 500) {
        c = spawn(); if (c && Math.max(Math.abs(c.x - 10), Math.abs(c.y - 10)) > 3) g.rocks.push(c);
      }
    }
    g.foods.apple = spawn();
    if (L >= 6) g.foods.straw = spawn();
    if (L >= 11) g.foods.cherry = spawn();
  }
  function startGame(mode, lv) {
    clearTimeout(G && G.tm); clearTimeout(G && G.cdT);
    paused = false; hideM($('pauseM')); hideM($('resM'));
    newGame(mode, lv); show('gm'); renderTitle(); hud(); startCount();
  }
  function startCount() {
    var g = G, n = 3; g.state = 'count'; cd.textContent = n; cd.classList.add('show');
    (function tk() {
      g.cdT = setTimeout(function () {
        if (G !== g) return;
        n--;
        if (n <= 0) { cd.classList.remove('show'); g.state = 'play'; sched(); } else { cd.textContent = n; tk(); }
      }, 700);
    })();
  }
  function speed() { var g = G; return g.mode === 'level' ? Math.max(60, Math.round(300 - (g.lv - 1) * 4.5)) : Math.max(60, 220 - Math.floor(g.eaten / 5) * 15); }
  function sched() {
    var g = G; clearTimeout(g.tm);
    g.tm = setTimeout(function () {
      if (G !== g || g.state !== 'play' || paused) return;
      step(); if (G === g && g.state === 'play' && !paused) sched();
    }, speed());
  }
  function goldLeft() { return paused ? G.goldRemain : G.goldEnd - now(); }
  function queueDir(d) {
    var g = G; if (!g || paused || modalOpen() || (g.state !== 'play' && g.state !== 'count') || !VEC[d]) return;
    var last = g.queue.length ? g.queue[g.queue.length - 1] : g.dir;
    if (d === last || OPP[d] === last) return;
    if (g.queue.length < 2) { g.queue.push(d); sfx('tile_select'); }
  }
  function step() {
    var g = G, h, i, k, ate = null;
    if (g.gold && goldLeft() <= 0) g.gold = null;
    if (g.queue.length) g.dir = g.queue.shift();
    h = { x: g.snake[0].x + VEC[g.dir][0], y: g.snake[0].y + VEC[g.dir][1] };
    if (wrapOn) { h.x = (h.x + N) % N; h.y = (h.y + N) % N; }
    else if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N) { die(); return; }
    for (i = 0; i < g.snake.length; i++) if (g.snake[i].x === h.x && g.snake[i].y === h.y) { die(); return; }
    for (i = 0; i < g.rocks.length; i++) if (g.rocks[i].x === h.x && g.rocks[i].y === h.y) { die(); return; }
    g.snake.unshift(h);
    for (k in g.foods) if (g.foods[k] && g.foods[k].x === h.x && g.foods[k].y === h.y) ate = k;
    if (!ate && g.gold && g.gold.x === h.x && g.gold.y === h.y) ate = 'gold';
    if (ate) {
      g.score += PTS[ate]; g.eaten++;
      g.floats.push({ x: h.x, y: h.y, t: now(), txt: '+' + PTS[ate] });
      if (ate === 'gold') { g.gold = null; g.goldEaten++; addCoins(5); }
      else { g.foods[ate] = spawn(); if (ate === 'apple' && !g.gold && Math.random() < (g.mode === 'level' ? .25 : .4)) { var c = spawn(); if (c) { g.gold = c; g.goldEnd = now() + GOLD_MS; } } }
      sfx(ate === 'apple' ? 'match_success' : 'combo'); hud();
      if (g.mode === 'level' && g.eaten >= g.target) { win(); return; }
    } else g.snake.pop();
    draw();
  }
  function saveBest() {
    var g = G; if (g.score > best) { best = g.score; lsSet('snake-best', best); g.newBest = true; }
  }
  function die() {
    var g = G; clearTimeout(g.tm); g.state = 'dead'; g.gold = null;
    sfx('collision'); setTimeout(function () { sfx('match_fail'); }, 220);
    saveBest(); $('bw').classList.remove('shake'); void $('bw').offsetWidth; $('bw').classList.add('shake');
    if (navigator.vibrate) try { navigator.vibrate(120); } catch (e) {}
    draw(); setTimeout(function () { if (G === g && g.state === 'dead') result(false); }, 450);
  }
  function win() {
    var g = G, st = 1; clearTimeout(g.tm); g.state = 'won'; g.gold = null;
    if (g.goldEaten >= 1) st++;
    if (g.score >= g.target * 10 + 50) st++;
    g.stars = st; saveBest();
    P.stars[g.lv] = Math.max(P.stars[g.lv] || 0, st); P.unlocked = Math.max(P.unlocked, Math.min(50, g.lv + 1));
    if (g.mode === 'level' && window.PlayMiniProgress) PlayMiniProgress.reportLevel('snake', g.lv);
    addCoins(10 + 5 * st); sfx('settle'); draw(); setTimeout(function () { result(true); }, 350);
  }
  /* ---------- result ---------- */
  function result(w) {
    var d = D(), g = G, i, h = '', cf = '', cols = ['#ffd24a', '#ff7a45', '#6fbf5f', '#e0594b', '#ffffff'];
    $('rT').textContent = w ? d.cleared : d.over;
    var strs = $('rS'); strs.style.display = w ? 'flex' : 'none';
    for (i = 0; i < 3; i++) h += '<span>' + icon('star.webp', '★') + '</span>';
    strs.innerHTML = h;
    if (w) for (i = 0; i < g.stars; i++) (function (k) { setTimeout(function () { var s = strs.children[k]; if (s) s.className = 'on'; sfx('tile_select'); }, 350 * (k + 1)); })(i);
    $('rSc').textContent = g.mode === 'endless' ? f(d.endStats, { s: g.score, b: Math.max(best, g.score), e: g.eaten }) : f(d.stats, { s: g.score, b: Math.max(best, g.score) });
    $('rCo').textContent = g.coinsGot ? f(d.coins, { n: g.coinsGot }) : '';
    $('rNb').textContent = d.newBest; $('rNb').hidden = !g.newBest;
    $('rMain').textContent = w ? (g.lv >= 50 ? d.toLevels : d.next) : d.retry;
    var rv = $('rRev'), poor = P.coins < 20;
    rv.style.display = (!w && !g.revived) ? 'flex' : 'none';
    rv.disabled = poor;
    rv.innerHTML = d.revive + ' <span class="pr' + (poor ? ' red' : '') + '">20</span>' + icon('coin.webp', '●');
    if (w) for (i = 0; i < 36; i++) cf += '<i style="left:' + Math.round(Math.random() * 100) + '%;background:' + cols[i % 5] + ';animation-delay:' + (Math.random() * .8).toFixed(2) + 's"></i>';
    $('conf').innerHTML = cf; showM($('resM'));
  }
  $('rMain').addEventListener('click', guarded(function () {
    var g = G;
    if (g.state === 'won') { if (g.lv >= 50) toLevels(); else startGame('level', g.lv + 1); } else startGame(g.mode, g.lv);
  }));
  $('rRev').addEventListener('click', guarded(function () {
    var g = G; if (g.state !== 'dead' || g.revived || P.coins < 20) return;
    P.coins -= 20; saveP(); renderCoins(); g.revived = true; g.snake = g.snake.slice(0, 3); g.queue = []; g.gold = null;
    g.newBest = false; hideM($('resM')); sfx('combo'); draw(); startCount();
  }));
  $('rBack').addEventListener('click', guarded(toLevels));
  function toLevels() { if (G) { clearTimeout(G.tm); clearTimeout(G.cdT); G.state = 'idle'; } paused = false; hideM($('pauseM')); hideM($('resM')); cd.classList.remove('show'); show('lv'); }
  /* ---------- pause ---------- */
  function pause() {
    var g = G; if (!g || paused || (g.state !== 'play' && g.state !== 'count') || !$('gm').classList.contains('show')) return;
    paused = true; clearTimeout(g.tm); clearTimeout(g.cdT); g.goldRemain = g.gold ? g.goldEnd - now() : 0; syncSw(); showM($('pauseM'));
  }
  function resume() {
    if (!paused) return;
    paused = false; hideM($('pauseM'));
    if (G.state === 'play') { if (G.gold) G.goldEnd = now() + G.goldRemain; sched(); } else if (G.state === 'count') startCount();
  }
  $('pauseBtn').addEventListener('click', pause);
  $('pResume').addEventListener('click', guarded(resume));
  $('pRestart').addEventListener('click', guarded(function () { startGame(G.mode, G.lv); }));
  $('pBack').addEventListener('click', guarded(toLevels));
  function syncSw() { $('swMus').checked = musicOn; $('swSnd').checked = sndOn; $('swWrap').checked = wrapOn; renderMute(); }
  $('swMus').addEventListener('change', function () { musicOn = this.checked; lsSet('snake-music', musicOn ? 1 : 0); bgmSync(); renderMute(); });
  $('swSnd').addEventListener('change', function () { sndOn = this.checked; lsSet('snake-sound', sndOn ? 1 : 0); renderMute(); });
  $('swWrap').addEventListener('change', function () { wrapOn = this.checked; lsSet('snake-wrap', wrapOn ? 1 : 0); });
  $('muteBtn').addEventListener('click', function () {
    var on = !(musicOn || sndOn); musicOn = sndOn = on; lsSet('snake-music', on ? 1 : 0); lsSet('snake-sound', on ? 1 : 0); bgmSync(); syncSw();
  });
  function renderMute() { $('muteBtn').innerHTML = (musicOn || sndOn) ? icon('sound-on.webp', '♪') : icon('sound-off.webp', '×'); }
  /* ---------- HUD / text ---------- */
  function renderTitle() {
    var d = D(), g = G; if (!g) return;
    $('gTitle').textContent = g.mode === 'endless' ? d.endTitle : f(d.lvl, { n: g.lv, name: d.names[g.lv - 1] });
  }
  function hud() {
    var d = D(), g = G; if (!g) return;
    $('score').textContent = g.score;
    $('goal').textContent = g.mode === 'level' ? f(d.goal, { a: g.eaten, t: g.target }) : f(d.eaten, { a: g.eaten });
    $('gfill').style.width = g.mode === 'level' ? Math.min(100, g.eaten / g.target * 100) + '%' : '0';
    $('gbar') && 0;
    renderCoins();
  }
  function applyLang() {
    var l = lang(), d = T[l];
    document.documentElement.lang = l === 'zh' ? 'zh-CN' : 'en'; document.title = d.pageTitle;
    var m = document.querySelector('meta[name="description"]'); if (m) m.setAttribute('content', d.metaDesc);
    qa('[data-i18n]').forEach(function (el) { var v = d[el.getAttribute('data-i18n')]; if (typeof v === 'string') el.textContent = v; });
    $('pauseBtn').setAttribute('aria-label', d.pause); $('muteBtn').setAttribute('aria-label', d.mute);
    $('pauseBtn').innerHTML = icon('pause.webp', 'II');
    applyAuth(l); buildPath(); renderTitle(); hud(); syncSw(); renderCoins();
  }
  /* ---------- drawing ---------- */
  function rr(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function food(k, p, c) {
    var im = IM[FOODIM[k]];
    if (im && im.ok) ctx.drawImage(im, p.x * c - c * .06, p.y * c - c * .06, c * 1.12, c * 1.12);
    else { ctx.fillStyle = FBCOL[k]; ctx.beginPath(); ctx.arc((p.x + .5) * c, (p.y + .5) * c, c * .32, 0, 7); ctx.fill(); }
  }
  function draw() {
    var g = G; if (!g) return;
    var w = cv.width, c = w / N, dk = mq.matches, x, y, i, k, t = now();
    ctx.clearRect(0, 0, w, w);
    ctx.fillStyle = dk ? 'rgba(18,22,14,.5)' : 'rgba(255,253,245,.36)'; ctx.fillRect(0, 0, w, w);
    ctx.fillStyle = dk ? 'rgba(70,90,50,.35)' : 'rgba(159,207,143,.42)';
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) if ((x + y) % 2) ctx.fillRect(x * c, y * c, c, c);
    for (i = 0; i < g.rocks.length; i++) {
      var r = g.rocks[i]; ctx.fillStyle = '#8f8a80'; rr(r.x * c + c * .06, r.y * c + c * .08, c * .88, c * .86, c * .32); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc((r.x + .38) * c, (r.y + .36) * c, c * .13, 0, 7); ctx.fill();
    }
    for (k in g.foods) if (g.foods[k]) food(k, g.foods[k], c);
    if (g.gold) {
      var left = goldLeft();
      if (left > 0 && !(left <= 2000 && Math.floor(left / 160) % 2)) {
        var cx = (g.gold.x + .5) * c, cy = (g.gold.y + .5) * c;
        ctx.lineWidth = Math.max(2, c * .13); ctx.strokeStyle = 'rgba(255,210,74,.3)'; ctx.beginPath(); ctx.arc(cx, cy, c * .66, 0, 7); ctx.stroke();
        ctx.strokeStyle = '#ffc933'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, c * .66, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, left / GOLD_MS)); ctx.stroke(); ctx.lineCap = 'butt';
        ctx.save(); ctx.shadowColor = 'rgba(255,210,74,.95)'; ctx.shadowBlur = c * .6; food('gold', g.gold, c); ctx.restore();
      }
    }
    var ins = c * .07, rad = c * .3, p, v;
    for (i = g.snake.length - 1; i >= 0; i--) {
      p = g.snake[i]; ctx.fillStyle = i === 0 ? (dk ? '#a6e89a' : '#3f8f3a') : (dk ? '#7fd36b' : '#5fae4f');
      rr(p.x * c + ins, p.y * c + ins, c - ins * 2, c - ins * 2, rad); ctx.fill();
    }
    var hd = g.snake[0], hx = (hd.x + .5) * c, hy = (hd.y + .5) * c, s; v = VEC[g.dir];
    for (s = -1; s <= 1; s += 2) {
      var ex = hx + v[0] * c * .16 + (-v[1]) * s * c * .19, ey = hy + v[1] * c * .16 + v[0] * s * c * .19;
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, c * .105, 0, 7); ctx.fill();
      ctx.fillStyle = '#2a2418'; ctx.beginPath(); ctx.arc(ex + v[0] * c * .03, ey + v[1] * c * .03, c * .05, 0, 7); ctx.fill();
    }
    g.floats = g.floats.filter(function (o) { return t - o.t < 800; });
    g.floats.forEach(function (o) {
      var a = (t - o.t) / 800, fx = Math.min(w - c, Math.max(c, (o.x + .5) * c)), fy = (o.y + .5) * c - a * c * 1.3;
      ctx.globalAlpha = 1 - a; ctx.strokeStyle = '#ffc933'; ctx.lineWidth = c * .1;
      ctx.beginPath(); ctx.arc((o.x + .5) * c, (o.y + .5) * c, c * (.4 + a * .9), 0, 7); ctx.stroke();
      ctx.font = '900 ' + Math.round(c * .75) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = c * .16; ctx.strokeStyle = 'rgba(255,253,245,.95)'; ctx.strokeText(o.txt, fx, fy);
      ctx.fillStyle = '#b87400'; ctx.fillText(o.txt, fx, fy); ctx.globalAlpha = 1;
    });
  }
  function resize() {
    var col = document.querySelector('.col'); if (!col || !col.clientWidth) return;
    var w = Math.max(200, Math.min(col.clientWidth - 20, window.innerHeight - 190));
    cv.style.width = cv.style.height = w + 'px';
    var px = Math.round(w * (window.devicePixelRatio || 1)); if (cv.width !== px) { cv.width = px; cv.height = px; }
    draw();
  }
  function frame() { if (G && $('gm').classList.contains('show') && !paused) { if (G.gold && G.state === 'play' && goldLeft() <= 0) G.gold = null; draw(); } requestAnimationFrame(frame); }
  /* ---------- input ---------- */
  var KM = { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' };
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || !$('gm').classList.contains('show')) return;
    var k = (e.key || '').toLowerCase(), tg = e.target;
    if (tg && (tg.tagName === 'INPUT' || tg.isContentEditable)) { if (k !== 'escape') return; }
    if (k === 'escape') { if ($('pauseM').classList.contains('show')) { if (now() - openAt > 250) resume(); } else if (!modalOpen()) pause(); return; }
    if (KM[k]) { e.preventDefault(); queueDir(KM[k]); return; }
    if ((k === ' ' || k === 'enter') && !(tg && (tg.tagName === 'BUTTON' || tg.tagName === 'A')) && !$('resM').classList.contains('show')) {
      e.preventDefault(); if (paused) { if (now() - openAt > 250) resume(); } else pause();
    }
  });
  var tx = 0, ty = 0, gm = $('gm');
  gm.addEventListener('touchstart', function (e) { var t = e.touches[0]; tx = t.clientX; ty = t.clientY; }, { passive: true });
  gm.addEventListener('touchmove', function (e) {
    var t = e.touches[0], dx = t.clientX - tx, dy = t.clientY - ty;
    if (Math.abs(dx) > 24 || Math.abs(dy) > 24) { queueDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); tx = t.clientX; ty = t.clientY; }
    e.preventDefault();
  }, { passive: false });
  /* ---------- init ---------- */
  applyLang(); show('lv'); syncServerProgress(); resize(); requestAnimationFrame(frame);
  window.addEventListener('resize', resize);
  if (mq.addEventListener) mq.addEventListener('change', draw); else if (mq.addListener) mq.addListener(draw);
  document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
  window.addEventListener('storage', function (e) { if (e.key === LK) applyLang(); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) applyLang(); });
  var ar = document.querySelector('.auth-area');
  if (ar && window.MutationObserver) new MutationObserver(function () { applyAuth(lang()); }).observe(ar, { childList: true, subtree: true, characterData: true });
})();
