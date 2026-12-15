// Fruit Match Farm (乐消消蔬果) — single-file rewrite. Canvas-rendered level page + board.
'use strict';
(function () {
  var KEY = 'shuiguo.match3.native.progress.v1', LK = 'playmini_lang', AK = 'shuiguo.match3.audio.v1';
  var R = 7, C = 7, BROWN = '#5a3d0a', SOFT = 'rgba(90,61,10,.65)';

  /* ================= i18n ================= */
  var lang = 'en';
  try { if (localStorage.getItem(LK) === 'zh') lang = 'zh'; } catch (e) {}
  var FONT_EN = '"Nunito","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif';
  var FONT_ZH = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",sans-serif';
  var LEVEL_NAMES_EN = ['First Farm', 'Strawberry Season', 'Orchard Path', 'Apple Basket', 'Chain Basics', 'By the Fence', 'Carrot Field', 'Clear Practice', 'Barn Front', 'Pumpkin Cart', 'Chain Up', 'Market Day', 'Eggplant Garden', 'Big Sweep', 'Deep Orchard', 'Watermelon Field', 'Chain Expert', 'Harvest Season', 'Strawberry Bounty', 'Farm Master', 'Dewy Garden', 'Full Barn', 'Apple Year', 'Deep Clean', 'Chain Trial', 'Moonlit Farm', 'Pumpkin Store', 'Melon Feast', 'Harvest Finale', 'Farm Legend', 'Morning Dew', 'Carrot Bounty', 'Scarecrow Patrol', 'Windmill Mill', 'Honey Meadow', 'Pumpkin Night', 'Eggplant Yard', 'Barn Sweep', 'Chain Storm', 'Harvest Festival', 'Melon Arena', 'Orchard Maze', 'Starry Ranch', 'Strawberry Kingdom', 'Chain Master', 'Apple King', 'Grand Sweep', 'Pumpkin Throne', 'Rainbow Farm', 'Match Legend'];
  var TILE_NAMES = { en: { 1: 'Strawberry', 2: 'Apple', 3: 'Carrot', 4: 'Pumpkin', 5: 'Eggplant', 6: 'Watermelon' }, zh: { 1: '草莓', 2: '苹果', 3: '胡萝卜', 4: '南瓜', 5: '茄子', 6: '西瓜' } };
  var DICT = {
    en: {
      gameName: 'Fruit Match Farm', homeSubtitle: 'Match 3 · {n} levels', progressTitle: 'Level progress', levelProgress: 'Level {a} / {b}', stars: 'Stars {a} / {b}',
      start: 'Start playing', continueGame: 'Continue', selectLevels: 'Levels', endless: 'Endless', endlessBest: 'Endless best {n}', endlessBadge: 'Endless', movesLeft: '{n} left',
      levelTitle: 'Level {id} · {name}', endlessTitle: 'Endless mode', goalPrefix: 'Goal {goals}', endlessGoal: 'Keep clearing, chase your best score', goalScore: '{n} pts',
      goalCollect: '{tile} {have}/{need}', goalCollectShort: 'Collect {tile} ×{n}', goalCombo: 'Combo x{have}/{need}', goalClear: 'Clear {have}/{need}', scoreLine: 'Score {n}', scoreCleared: 'Score {n} · Cleared {m}',
      hint: 'Hint', hammer: 'Hammer', shuffle: 'Shuffle', claim: '+1', claiming: '…', refillToast: '{tool} +1', refillUsed: 'No refills left this level', hammerHint: 'Tap a tile to smash it · tap Hammer again to cancel',
      pauseTitle: 'Paused', pauseHelp: 'Swap adjacent tiles to match 3 or more. Four in a row makes a line blaster, five makes a rainbow, L/T shapes make a bomb. Longer chains score more.',
      music: 'Music', sfx: 'Sound', language: 'Language', privacy: 'Privacy policy', resume: 'Resume', quitLevel: 'Quit level', quitEndless: 'Quit & settle', settleTitle: 'Summary',
      winTitle: 'Level clear!', failTitle: 'Out of moves', exitTitle: 'Game over', score: 'Score', movesLeftLabel: 'Moves left', clearedLabel: 'Cleared', earned: 'Earned', ok: 'OK', next: 'Next level',
      retry: 'Retry level', levels: 'Levels', home: 'Home', replay: 'Play again', levelSelectTitle: 'Select level', back: '← Back', unlocked: 'Unlocked {a} / {b} · Stars {s}/{max}', locked: 'Locked',
      debugLevel: 'Debug', debugAll: 'Debug on', combo: 'Combo x{n}', comboMultiplier: 'Score ×{n}', missingScore: 'Need {n} more pts', missingCollect: 'Need {n} more {tile}', missingCombo: 'Need {n} more chains',
      missingClear: 'Need {n} more tiles', on: 'ON', off: 'OFF',
      allGames: '‹ All games', diffEasy: 'Easy', diffNormal: 'Normal', diffHard: 'Hard', diffExpert: 'Expert', noMoves: 'No moves left — reshuffling', newBest: 'New best!', chests: 'Chests'
    },
    zh: {
      gameName: '乐消消蔬果', homeSubtitle: '农场三消 · {n} 关', progressTitle: '闯关进度', levelProgress: '第 {a} 关 / {b}', stars: '星 {a} / {b}', start: '开始闯关', continueGame: '继续闯关', selectLevels: '选择关卡',
      endless: '无尽模式', endlessBest: '无尽最高分 {n}', endlessBadge: '无尽', movesLeft: '{n}步', levelTitle: '第 {id} 关 · {name}', endlessTitle: '无尽模式', goalPrefix: '目标 {goals}', endlessGoal: '持续消除，冲击最高分',
      goalScore: '{n} 分', goalCollect: '{tile} {have}/{need}', goalCollectShort: '收集{tile} {n} 个', goalCombo: '连锁 x{have}/{need}', goalClear: '消除 {have}/{need}', scoreLine: '分数 {n}', scoreCleared: '分数 {n} · 消除 {m}',
      hint: '提示', hammer: '锤子', shuffle: '重排', claim: '+1', claiming: '领取中', refillToast: '{tool} +1', refillUsed: '本关道具次数已用完', hammerHint: '点选一个棋子敲掉它 · 再点锤子取消',
      pauseTitle: '已暂停', pauseHelp: '交换相邻蔬果，让三个或更多相同图块连成一线即可消除。4 连生成直线棋子，5 连生成彩虹，L/T 形生成十字炸弹；连锁越多分数倍率越高。',
      music: '音乐', sfx: '音效', language: '语言', privacy: '隐私政策', resume: '继续游戏', quitLevel: '退出本局', quitEndless: '退出并结算', settleTitle: '结算', winTitle: '过关', failTitle: '步数用完了', exitTitle: '本局结束',
      score: '分数', movesLeftLabel: '剩余步数', clearedLabel: '已消除', earned: '获得', ok: '确定', next: '下一关', retry: '重试本关', levels: '关卡列表', home: '首页', replay: '再玩一次', levelSelectTitle: '选择关卡',
      back: '← 返回', unlocked: '已解锁 {a} / {b}　星 {s}/{max}', locked: '未解锁', debugLevel: '调试可进', debugAll: '调试全开', combo: '连击 x{n}', comboMultiplier: '分数 ×{n}', missingScore: '还差 {n} 分',
      missingCollect: '还差 {n} 个{tile}', missingCombo: '还差 {n} 连锁', missingClear: '还差 {n} 个图块', on: '开', off: '关',
      allGames: '‹ 返回首页', diffEasy: '简单', diffNormal: '普通', diffHard: '困难', diffExpert: '专家', noMoves: '无路可走，已重排', newBest: '新纪录！', chests: '宝箱'
    }
  };
  function t(k, v) {
    var s = DICT[lang][k]; if (s == null) s = DICT.en[k]; if (s == null) return k;
    return v ? String(s).replace(/\{(\w+)\}/g, function (m, n) { return v[n] != null ? String(v[n]) : m; }) : s;
  }
  function font(w, s) { return (w || 'normal') + ' ' + s + 'px ' + (lang === 'zh' ? FONT_ZH : FONT_EN); }
  function tname(i) { return TILE_NAMES[lang][i]; }
  function lname(id) { return lang === 'zh' ? LEVELS[id - 1].name : LEVEL_NAMES_EN[id - 1]; }
  function applyChrome() {
    var b = document.getElementById('backLink'), n = document.getElementById('topName');
    if (b) b.textContent = t('allGames'); if (n) n.textContent = t('gameName');
    document.title = t('gameName') + ' – PlayMini'; document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  }
  function setLang(l) { lang = l === 'zh' ? 'zh' : 'en'; try { localStorage.setItem(LK, lang); } catch (e) {} applyChrome(); }

  /* ================= levels (50, unchanged data) ================= */
  function S_(v) { return { type: 'score', value: v }; }
  function K_(tile, n) { return { type: 'collect', tile: tile, count: n }; }
  function B_(v) { return { type: 'combo', value: v }; }
  function X_(v) { return { type: 'clear', value: v }; }
  function L_(id, name, moves, goals, s2, s3, coins, chests) { return { id: id, name: name, moves: moves, goals: goals, star2: s2, star3: s3, reward: { coins: coins, chests: chests } }; }
  var LEVELS = [
    L_(1, '初识农场', 20, [S_(800)], 1200, 1700, 24, 0), L_(2, '草莓季', 20, [K_(1, 13)], 3000, 4200, 28, 0), L_(3, '果园小径', 21, [S_(3000)], 3800, 5000, 32, 0),
    L_(4, '苹果篮', 22, [K_(2, 15)], 3200, 4400, 36, 0), L_(5, '连锁入门', 25, [B_(3)], 2000, 3000, 40, 0), L_(6, '篱笆边', 22, [S_(4000)], 5000, 6500, 44, 0),
    L_(7, '胡萝卜地', 23, [K_(3, 16)], 3400, 4600, 48, 0), L_(8, '清场练习', 22, [X_(75)], 5500, 7000, 52, 0), L_(9, '谷仓前', 23, [S_(5000)], 6000, 7500, 56, 0),
    L_(10, '南瓜车', 24, [K_(4, 18)], 3800, 5200, 60, 1), L_(11, '连锁进阶', 25, [B_(3), S_(4000)], 5500, 7000, 64, 1), L_(12, '集市', 24, [S_(6000)], 7000, 8500, 68, 1),
    L_(13, '茄子园', 25, [K_(5, 19)], 4200, 5600, 72, 1), L_(14, '大扫除', 24, [X_(88)], 6500, 8000, 76, 1), L_(15, '果园深处', 27, [S_(6500)], 7500, 9000, 80, 1),
    L_(16, '西瓜田', 27, [K_(6, 21)], 4500, 6000, 84, 1), L_(17, '连锁高手', 27, [B_(3), S_(5000)], 6500, 8000, 88, 1), L_(18, '丰收季', 29, [S_(7000)], 8000, 9500, 92, 1),
    L_(19, '草莓大丰收', 28, [K_(1, 21), B_(3)], 4800, 6500, 96, 1), L_(20, '农场大师', 29, [S_(7000), B_(3)], 8500, 10000, 120, 2), L_(21, '夜露花圃', 31, [S_(7500)], 8500, 10000, 124, 2),
    L_(22, '草莓满仓', 29, [K_(1, 23)], 5000, 6500, 128, 2), L_(23, '苹果丰年', 30, [K_(2, 24)], 5200, 6800, 132, 2), L_(24, '深度清理', 28, [X_(100)], 7000, 8500, 136, 2),
    L_(25, '连锁试炼', 30, [B_(3), S_(6000)], 7500, 9000, 140, 2), L_(26, '月夜农场', 32, [S_(8000)], 9000, 10500, 144, 2), L_(27, '南瓜仓库', 31, [K_(4, 25)], 5500, 7000, 148, 2),
    L_(28, '西瓜盛宴', 31, [K_(6, 24)], 5800, 7300, 152, 2), L_(29, '丰收终章', 34, [S_(8500), B_(3)], 9500, 11000, 160, 3), L_(30, '农场传奇', 33, [K_(1, 25), B_(3)], 6000, 7500, 180, 3),
    L_(31, '晨露菜园', 32, [S_(12800)], 14000, 15500, 184, 3), L_(32, '胡萝卜大丰收', 31, [K_(3, 33)], 16000, 18000, 188, 3), L_(33, '稻草人巡田', 30, [X_(130)], 15500, 17500, 192, 3),
    L_(34, '风车磨坊', 33, [B_(3), S_(17000)], 18500, 20500, 196, 3), L_(35, '蜂蜜花田', 33, [K_(2, 37), B_(3)], 17000, 19000, 200, 3), L_(36, '南瓜灯夜', 34, [S_(16300)], 17800, 19800, 204, 3),
    L_(37, '茄子满园', 32, [K_(5, 40)], 18500, 20500, 208, 3), L_(38, '谷仓大扫除', 31, [X_(155)], 18000, 20000, 212, 3), L_(39, '连锁风暴', 34, [B_(4)], 9000, 11000, 216, 3),
    L_(40, '农场丰收节', 35, [S_(19800), B_(3)], 21500, 23500, 240, 4), L_(41, '西瓜擂台', 33, [K_(6, 40)], 19000, 21000, 220, 3), L_(42, '果园迷宫', 34, [X_(175), B_(3)], 20500, 22500, 224, 3),
    L_(43, '星夜牧场', 36, [S_(19100)], 20800, 22800, 228, 3), L_(44, '草莓王国', 34, [K_(1, 42), S_(8000)], 19000, 21000, 232, 3), L_(45, '连锁大师', 35, [B_(4), S_(18100)], 19800, 21800, 236, 3),
    L_(46, '苹果树王', 35, [K_(2, 46), B_(3)], 21000, 23000, 240, 4), L_(47, '丰收大扫除', 34, [X_(195)], 23000, 25000, 244, 4), L_(48, '南瓜王座', 36, [K_(4, 50), S_(9000)], 23000, 25000, 248, 4),
    L_(49, '彩虹农场', 37, [S_(22300), B_(4)], 24000, 26000, 252, 4), L_(50, '乐消消传说', 38, [K_(6, 30), B_(4), S_(24000)], 25500, 27500, 300, 5)
  ];
  var GROUPS = [
    { a: 1, b: 10, k: 'diffEasy', bd: '#9fcf8f', tx: '#5f7f54' }, { a: 11, b: 25, k: 'diffNormal', bd: '#ffc933', tx: '#b07a10' },
    { a: 26, b: 40, k: 'diffHard', bd: '#ff7a45', tx: '#d0501f' }, { a: 41, b: 50, k: 'diffExpert', bd: '#e0594b', tx: '#b03a30' }
  ];
  function have(g) { return g.type === 'score' ? S.score : g.type === 'collect' ? S.col[g.tile] : g.type === 'combo' ? S.combos : S.cleared; }
  function need(g) { return g.type === 'collect' ? g.count : g.value; }
  function goalsMet() { return S.lv.goals.every(function (g) { return have(g) >= need(g); }); }

  /* ================= save ================= */
  var save = loadSave();
  // 跨设备同步：服务端最高关与本地取大值解锁（不阻塞启动；未登录/失败时只用本地进度；关卡页每帧重绘，无需手动刷新）
  if (window.PlayMiniProgress) {
    PlayMiniProgress.getLevel('match-3').then(function (r) {
      if (r && r.ok && r.max_level) {
        var m = Math.max(save.unlockedLevel, Math.min(50, r.max_level + 1));
        if (m > save.unlockedLevel) { save.unlockedLevel = m; persist(); }
      }
    }).catch(function () {});
  }
  function loadSave() {
    var d = { unlockedLevel: 1, levelStars: [], totalCoins: 0, totalChests: 0, tools: { hint: 2, hammer: 2, shuffle: 2 }, bestScore: 0, endlessBestScore: 0 }, o = null;
    try { o = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (o && typeof o === 'object') { for (var k in d) { if (o[k] != null) d[k] = o[k]; } }
    var ls = [], src = d.levelStars || [];
    for (var i = 0; i < 50; i++) { var v = Array.isArray(src) ? src[i] : (src[i + 1] != null ? src[i + 1] : src[i]); ls.push(Math.max(0, Math.min(3, +v || 0))); }
    d.levelStars = ls; d.unlockedLevel = Math.max(1, Math.min(50, +d.unlockedLevel || 1));
    for (i = 0; i < 50; i++) { if (ls[i] > 0) d.unlockedLevel = Math.max(d.unlockedLevel, Math.min(50, i + 2)); }
    d.totalCoins = +d.totalCoins || 0; d.totalChests = +d.totalChests || 0; d.bestScore = +d.bestScore || 0; d.endlessBestScore = +d.endlessBestScore || 0;
    return d;
  }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
  function starsTotal() { return save.levelStars.reduce(function (a, b) { return a + b; }, 0); }

  /* ================= audio (shared library) ================= */
  var AU = { m: true, s: true };
  try { var ao = JSON.parse(localStorage.getItem(AK)); if (ao) { AU.m = ao.m !== false; AU.s = ao.s !== false; } } catch (e) {}
  function saveAu() { try { localStorage.setItem(AK, JSON.stringify(AU)); } catch (e) {} }
  var SF = {}; ['ui_tap', 'ui_back', 'tile_select', 'match_success', 'match_fail', 'shuffle', 'combo', 'settle', 'collision'].forEach(function (n) { var a = new Audio('/shared/audio/' + n + '.mp3'); a.preload = 'auto'; SF[n] = a; });
  function sfx(n) { if (!AU.s || !SF[n]) return; try { var a = SF[n].cloneNode(); a.volume = 0.7; var p = a.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
  var bgm = new Audio('/shared/audio/bgm.mp3'); bgm.loop = true; bgm.volume = 0.35;
  var gesture = false, bgmTry = 0;
  function bgmSync() {
    var want = AU.m && gesture && !(S.overlay === 'pause') && !document.hidden;
    if (want && bgm.paused) { var n = performance.now(); if (n - bgmTry > 1500) { bgmTry = n; try { var p = bgm.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} } }
    else if (!want && !bgm.paused) { try { bgm.pause(); } catch (e) {} }
  }

  /* ================= images ================= */
  function li(src) { var i = new Image(); i.src = src; return i; }
  var TI = [null]; ['strawberry', 'apple', 'carrot', 'pumpkin', 'eggplant', 'watermelon'].forEach(function (n) { TI.push(li('images/icons/' + n + '.webp?v=2')); });
  var BG = li('images/bg.webp?v=1'), UI = {};
  ['coin', 'star', 'star-empty', 'lock', 'pause', 'sound-on', 'sound-off', 'heart'].forEach(function (n) { UI[n] = li('images/ui/' + n + '.webp'); });
  function ok(i) { return i && i.complete && i.naturalWidth > 0; }
  var TCOL = [0, '#e0594b', '#d6403a', '#ff8a3d', '#f2a33a', '#8a5cc6', '#5bbf6a'];

  /* ================= canvas + helpers ================= */
  var cv = document.getElementById('game'), ctx = cv.getContext('2d'), W = 0, H = 0, DPR = 1, L = {};
  function resize() { DPR = Math.min(2, window.devicePixelRatio || 1); W = window.innerWidth; H = window.innerHeight; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); layout(); clampScroll(); }
  function layout() {
    L.cw = Math.min(W, 560); L.hx = (W - L.cw) / 2;
    var top = 170, bot = 92, ah = H - top - bot - 16, aw = W - 32, size = Math.max(140, Math.min(aw, ah));
    L.cs = Math.floor(size / C); L.size = L.cs * C; L.bx = Math.round((W - L.size) / 2); L.by = top + 8 + Math.max(0, Math.floor((ah - L.size) / 2));
    L.ty = H - 68 - 14;
  }
  function rp(x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function rr(x, y, w, h, r, f, s, lw) { rp(x, y, w, h, r); if (f) { ctx.fillStyle = f; ctx.fill(); } if (s) { ctx.lineWidth = lw || 2; ctx.strokeStyle = s; ctx.stroke(); } }
  function txt(s, x, y, size, col, al, wt, halo) {
    ctx.font = font(wt || '800', size); ctx.textAlign = al || 'center'; ctx.textBaseline = 'middle';
    if (halo) { ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(3, size / 4); ctx.strokeStyle = 'rgba(255,250,235,.92)'; ctx.strokeText(s, x, y); }
    ctx.fillStyle = col || BROWN; ctx.fillText(s, x, y);
  }
  function mw(s, size, wt) { ctx.font = font(wt || '800', size); return ctx.measureText(s).width; }
  function fit(s, maxW, size, wt) { while (size > 9 && mw(s, size, wt) > maxW) size--; return size; }
  function wrap(s, maxW, size) {
    ctx.font = font('600', size); var out = [], line = '', parts = s.indexOf(' ') >= 0 ? s.split(' ') : s.split(''), sep = s.indexOf(' ') >= 0 ? ' ' : '';
    parts.forEach(function (p) { var tst = line ? line + sep + p : p; if (ctx.measureText(tst).width > maxW && line) { out.push(line); line = p; } else line = tst; });
    if (line) out.push(line); return out;
  }
  function imgc(im, cx, cy, s) { if (ok(im)) ctx.drawImage(im, cx - s / 2, cy - s / 2, s, s); }
  function eo(p) { return 1 - Math.pow(1 - p, 3); }
  function eb(p) { var c = 1.70158; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); }
  var hits = [], T = { x: 0, y: 0, s: 1 };
  function hit(x, y, w, h, fn, snd) { hits.push({ x: T.x + x * T.s, y: T.y + y * T.s, w: w * T.s, h: h * T.s, fn: fn, snd: snd }); }
  function btn(x, y, w, h, label, kind, fn, snd, sz) {
    if (kind === 'p') { rr(x, y + 3, w, h, h / 2, '#c98a12'); var gr = ctx.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#ffd24a'); gr.addColorStop(1, '#ffc933'); rr(x, y, w, h, h / 2, gr); }
    else rr(x, y, w, h, h / 2, '#fff', '#ffc933', 2.5);
    txt(label, x + w / 2, y + h / 2, fit(label, w - 20, sz || 17), BROWN); hit(x, y, w, h, fn, snd || 'ui_tap');
  }
  function bgDraw(veil) {
    if (ok(BG)) { var sc = Math.max(W / BG.naturalWidth, H / BG.naturalHeight), w = BG.naturalWidth * sc, h = BG.naturalHeight * sc; ctx.drawImage(BG, (W - w) / 2, (H - h) / 2, w, h); }
    else { var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fffdf5'); g.addColorStop(1, '#e9e2c0'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    if (veil) { ctx.fillStyle = 'rgba(255,250,235,' + veil + ')'; ctx.fillRect(0, 0, W, H); }
  }

  /* ================= state + tween engine ================= */
  var S = { screen: 'levels', lv: null, endless: false, g: null, score: 0, shown: 0, moves: 0, cleared: 0, col: [0, 0, 0, 0, 0, 0, 0], combos: 0, tools: { hint: 2, hammer: 2, shuffle: 2 }, refill: {}, claim: {}, sel: null, busy: false, hint: null, hammer: false, over: false, overlay: null, ot: 0, oAt: 0, toast: null, pulse: 0, res: null, weights: null, scroll: 0, maxScroll: 0, settled: false };
  var tweens = [], parts = [], fxs = [], floats = [], gid = 0, clock = 0, lastSwipe = 0;
  function tw(d, fn) { return new Promise(function (res) { tweens.push({ d: d, t: 0, fn: fn, res: res }); }); }
  function sleep(d) { return tw(d, null); }
  function stepTweens(dt) {
    var list = tweens.slice();
    list.forEach(function (o) { o.t += dt; var p = Math.min(1, o.t / o.d); if (o.fn) o.fn(p); if (p >= 1) { var i = tweens.indexOf(o); if (i >= 0) tweens.splice(i, 1); o.res(); } });
  }
  function addFx(dur, fn) { fxs.push({ t: 0, max: dur, fn: fn }); }
  function openOverlay(k) { S.overlay = k; S.ot = 0; S.oAt = performance.now(); }
  function toast(s) { S.toast = { s: s, t: 2.2 }; }
  function setScene() { document.body.setAttribute('data-scene', S.screen === 'play' ? 'play' : 'levels'); }

  /* ================= board logic ================= */
  function rnd(n) { return Math.floor(Math.random() * n); }
  function mk(tp, sp, r, c) { return { t: tp, sp: sp || 0, x: c, y: r, sc: 1, a: 1, fl: 0 }; }
  function randType() {
    var w = S.weights; if (!w) return 1 + rnd(6);
    var tot = 0, i; for (i = 0; i < 6; i++) tot += w[i]; var x = Math.random() * tot;
    for (i = 0; i < 6; i++) { x -= w[i]; if (x < 0) return i + 1; } return 6;
  }
  function weightsFor(lv) { if (!lv) return null; var w = [1, 1, 1, 1, 1, 1], any = false; lv.goals.forEach(function (g) { if (g.type === 'collect') { w[g.tile - 1] = 1.5; any = true; } }); return any ? w : null; }
  function runs(g) {
    var out = [], r, c, e, k, cells;
    for (r = 0; r < R; r++) { c = 0; while (c < C) { var t0 = g[r][c] && g[r][c].t; if (!t0) { c++; continue; } e = c; while (e + 1 < C && g[r][e + 1] && g[r][e + 1].t === t0) e++; if (e - c >= 2) { cells = []; for (k = c; k <= e; k++) cells.push(r * C + k); out.push({ d: 'h', t: t0, cells: cells }); } c = e + 1; } }
    for (c = 0; c < C; c++) { r = 0; while (r < R) { var t1 = g[r][c] && g[r][c].t; if (!t1) { r++; continue; } e = r; while (e + 1 < R && g[e + 1][c] && g[e + 1][c].t === t1) e++; if (e - r >= 2) { cells = []; for (k = r; k <= e; k++) cells.push(k * C + c); out.push({ d: 'v', t: t1, cells: cells }); } r = e + 1; } }
    return out;
  }
  function analyze(g, pref) {
    var rs = runs(g); if (!rs.length) return null;
    var set = {}, hs = {}, vs = {}, spawns = {};
    function setSp(k, o, pri) { if (!spawns[k] || spawns[k].pri < pri) { o.pri = pri; spawns[k] = o; } }
    function pick(run) { if (pref) for (var i = 0; i < pref.cells.length; i++) if (run.cells.indexOf(pref.cells[i]) >= 0) return pref.cells[i]; return run.cells[(run.cells.length / 2) | 0]; }
    rs.forEach(function (run) { run.cells.forEach(function (k) { set[k] = 1; (run.d === 'h' ? hs : vs)[k] = 1; }); });
    rs.forEach(function (run) {
      var n = run.cells.length, k;
      if (n >= 5) { k = pick(run); setSp(k, { sp: 'r', t: 0 }, 3); }
      else if (n === 4) { k = pick(run); var sp = run.d; if (pref && pref.cells.indexOf(k) >= 0) sp = pref.dir; setSp(k, { sp: sp, t: run.t }, 1); }
    });
    Object.keys(set).forEach(function (ks) { var k = +ks; if (hs[k] && vs[k]) setSp(k, { sp: 'x', t: g[(k / C) | 0][k % C].t }, 2); });
    return { set: set, spawns: spawns, trig: 0 };
  }
  function matchAt(g, r, c) {
    var t0 = g[r][c] && g[r][c].t; if (!t0) return false; var n = 1, i;
    for (i = c - 1; i >= 0 && g[r][i] && g[r][i].t === t0; i--) n++; for (i = c + 1; i < C && g[r][i] && g[r][i].t === t0; i++) n++; if (n >= 3) return true;
    n = 1; for (i = r - 1; i >= 0 && g[i][c] && g[i][c].t === t0; i--) n++; for (i = r + 1; i < R && g[i][c] && g[i][c].t === t0; i++) n++; return n >= 3;
  }
  function findMoves() {
    var g = S.g, out = [], r, c, d, ds = [[0, 1], [1, 0]];
    for (r = 0; r < R; r++) for (c = 0; c < C; c++) for (d = 0; d < 2; d++) {
      var r2 = r + ds[d][0], c2 = c + ds[d][1]; if (r2 >= R || c2 >= C) continue; var a = g[r][c], b = g[r2][c2]; if (!a || !b) continue;
      if (a.sp === 'r' || b.sp === 'r' || (a.sp && b.sp)) { out.push([r, c, r2, c2]); continue; }
      g[r][c] = b; g[r2][c2] = a; var okm = matchAt(g, r, c) || matchAt(g, r2, c2); g[r][c] = a; g[r2][c2] = b; if (okm) out.push([r, c, r2, c2]);
    }
    return out;
  }
  function initBoard() {
    var tries = 0;
    do {
      var g = []; S.g = g;
      for (var r = 0; r < R; r++) { g[r] = []; for (var c = 0; c < C; c++) { var tp, n = 0; do { tp = randType(); n++; } while (n < 30 && ((c > 1 && g[r][c - 1].t === tp && g[r][c - 2].t === tp) || (r > 1 && g[r - 1][c].t === tp && g[r - 2][c].t === tp))); g[r][c] = mk(tp, 0, r, c); } }
      tries++;
    } while ((runs(S.g).length || !findMoves().length) && tries < 200);
  }
  function resetGame() {
    gid++; tweens.length = 0; parts.length = 0; fxs.length = 0; floats.length = 0;
    S.score = 0; S.shown = 0; S.moves = S.lv ? S.lv.moves : 0; S.cleared = 0; S.col = [0, 0, 0, 0, 0, 0, 0]; S.combos = 0; S.tools = { hint: 2, hammer: 2, shuffle: 2 };
    S.refill = {}; S.claim = {}; S.sel = null; S.hint = null; S.hammer = false; S.over = false; S.busy = false; S.overlay = null; S.res = null; S.settled = false; S.toast = null;
    S.weights = weightsFor(S.lv); initBoard(); S.screen = 'play'; setScene();
  }
  function startLevel(id) { S.lv = LEVELS[id - 1]; S.endless = false; resetGame(); }
  function startEndless() { S.lv = null; S.endless = true; resetGame(); }
  function toLevels() { gid++; tweens.length = 0; parts.length = 0; fxs.length = 0; floats.length = 0; S.screen = 'levels'; S.overlay = null; S.busy = false; S.hammer = false; setScene(); clampScroll(); }

  function swapAnim(t1, t2, p1, p2) {
    return tw(0.2, function (p) { var e = eo(p); t1.x = p1.c + (p2.c - p1.c) * e; t1.y = p1.r + (p2.r - p1.r) * e; t2.x = p2.c + (p1.c - p2.c) * e; t2.y = p2.r + (p1.r - p2.r) * e; });
  }
  function comboJob(ta, tb, pa, pb) {
    var ra = ta.sp === 'r', rb = tb.sp === 'r'; if (!ra && !rb && !(ta.sp && tb.sp)) return null;
    var g = S.g, set = {}, trig = 0, r, c, i;
    set[pa.r * C + pa.c] = 1; set[pb.r * C + pb.c] = 1;
    if (ra && rb) { ta.sp = 0; tb.sp = 0; trig = 2; for (r = 0; r < R; r++) for (c = 0; c < C; c++) set[r * C + c] = 1; }
    else if (ra || rb) {
      var rt = ra ? ta : tb, o = ra ? tb : ta; rt.sp = 0; trig = 1; i = 0;
      for (r = 0; r < R; r++) for (c = 0; c < C; c++) { var tl = g[r][c]; if (tl && tl.t === o.t && tl !== rt) { if (o.sp) tl.sp = o.sp === 'x' ? 'x' : (i++ % 2 ? 'v' : 'h'); set[r * C + c] = 1; } }
    } else { [pa, pb].forEach(function (p) { for (var k = 0; k < C; k++) set[p.r * C + k] = 1; for (k = 0; k < R; k++) set[k * C + p.c] = 1; }); }
    return { set: set, spawns: {}, trig: trig };
  }

  /* ---- fx ---- */
  function cpx(k) { return { x: L.bx + (k % C + 0.5) * L.cs, y: L.by + (((k / C) | 0) + 0.5) * L.cs }; }
  function shards(x, y, col) { for (var i = 0; i < 6; i++) { var a = Math.random() * 6.28, v = 80 + Math.random() * 140; parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 600, life: 0, max: 0.32 + Math.random() * 0.2, col: col, w: 4 + Math.random() * 5, h: 4 + Math.random() * 5, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12, k: 's' }); } }
  function confetti() { var cols = ['#ffd24a', '#ff7a45', '#9fcf8f', '#e0594b', '#8a5cc6', '#6ec1e4']; for (var i = 0; i < 70; i++) parts.push({ x: Math.random() * W, y: -20 - Math.random() * H * 0.3, vx: (Math.random() - 0.5) * 120, vy: 120 + Math.random() * 180, g: 0, life: 0, max: 2.6, col: cols[i % 6], w: 7 + Math.random() * 6, h: 10 + Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10, k: 'c' }); }
  function ringFx(k, col) { var p0 = cpx(k); addFx(0.45, function (p) { ctx.beginPath(); ctx.arc(p0.x, p0.y, L.cs * (0.4 + 1.6 * eo(p)), 0, 6.283); ctx.lineWidth = 5 * (1 - p) + 1; ctx.strokeStyle = 'rgba(255,201,51,' + (1 - p) + ')'; ctx.stroke(); }); }
  function beamFx(b, targets) {
    var p0 = cpx(b.r * C + b.c), jit = null;
    if (b.k === 'r') jit = targets.map(function () { return [(Math.random() - 0.5) * L.cs * 0.6, (Math.random() - 0.5) * L.cs * 0.6, (Math.random() - 0.5) * L.cs * 0.6, (Math.random() - 0.5) * L.cs * 0.6]; });
    addFx(0.4, function (p) {
      var a = 1 - p, cs = L.cs, th = cs * 0.8 * (1 - p * 0.4);
      if (b.k === 'h') { ctx.fillStyle = 'rgba(255,210,74,' + 0.6 * a + ')'; ctx.fillRect(L.bx, p0.y - th / 2, L.size, th); ctx.fillStyle = 'rgba(255,255,255,' + 0.8 * a + ')'; ctx.fillRect(L.bx, p0.y - th / 6, L.size, th / 3); }
      else if (b.k === 'v') { ctx.fillStyle = 'rgba(255,210,74,' + 0.6 * a + ')'; ctx.fillRect(p0.x - th / 2, L.by, th, L.size); ctx.fillStyle = 'rgba(255,255,255,' + 0.8 * a + ')'; ctx.fillRect(p0.x - th / 6, L.by, th / 3, L.size); }
      else {
        targets.forEach(function (k, i) { var q = cpx(k), j = jit[i]; ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p0.x + (q.x - p0.x) * 0.35 + j[0], p0.y + (q.y - p0.y) * 0.35 + j[1]); ctx.lineTo(p0.x + (q.x - p0.x) * 0.7 + j[2], p0.y + (q.y - p0.y) * 0.7 + j[3]); ctx.lineTo(q.x, q.y); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,230,120,' + a + ')'; ctx.stroke(); ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,255,255,' + a + ')'; ctx.stroke(); });
      }
      ctx.beginPath(); ctx.arc(p0.x, p0.y, cs * (0.5 + 1.4 * p), 0, 6.283); ctx.lineWidth = 5 * a + 1; ctx.strokeStyle = 'rgba(255,201,51,' + a + ')'; ctx.stroke();
    });
  }
  function floatTxt(s, x, y, size, col) { floats.push({ s: s, x: x, y: y, life: 0, max: 0.75, col: col, size: size }); }

  /* ---- clear / gravity / chain ---- */
  async function doClear(job, chain, my) {
    var g = S.g, set = job.set, spawns = job.spawns || {}, trig = job.trig || 0, keys = Object.keys(set).map(Number), inSet = {};
    keys.forEach(function (k) { inSet[k] = 1; });
    var q = keys.slice(), done = {}, beams = [];
    function add(k) { if (!inSet[k]) { inSet[k] = 1; keys.push(k); q.push(k); } }
    while (q.length) {
      var k = q.pop(), r = (k / C) | 0, c = k % C, tl = g[r][c]; if (!tl || !tl.sp || done[k]) continue; done[k] = 1; trig++;
      if (tl.sp === 'h' || tl.sp === 'x') { for (var i = 0; i < C; i++) add(r * C + i); beams.push({ k: 'h', r: r, c: c }); }
      if (tl.sp === 'v' || tl.sp === 'x') { for (var j = 0; j < R; j++) add(j * C + c); beams.push({ k: 'v', r: r, c: c }); }
      if (tl.sp === 'x') beams.push({ k: 'o', r: r, c: c });
      if (tl.sp === 'r') {
        var cnt = [0, 0, 0, 0, 0, 0, 0], best = 1, rr_, cc_; for (rr_ = 0; rr_ < R; rr_++) for (cc_ = 0; cc_ < C; cc_++) if (g[rr_][cc_] && g[rr_][cc_].t) cnt[g[rr_][cc_].t]++;
        for (i = 2; i <= 6; i++) if (cnt[i] > cnt[best]) best = i; var tg = [];
        for (rr_ = 0; rr_ < R; rr_++) for (cc_ = 0; cc_ < C; cc_++) if (g[rr_][cc_] && g[rr_][cc_].t === best) { add(rr_ * C + cc_); tg.push(rr_ * C + cc_); }
        beams.push({ k: 'r', r: r, c: c, tg: tg });
      }
    }
    var n = keys.length, mult = Math.min(chain, 5), gain = n * 60 * mult + (chain >= 2 ? 120 : 0) + trig * 150;
    S.score += gain; S.cleared += n; S.pulse = 0.18; if (chain >= 2) S.combos++;
    var sx = 0, sy = 0, items = [];
    keys.forEach(function (kk) { var tl2 = g[(kk / C) | 0][kk % C]; if (tl2) { if (tl2.t > 0) S.col[tl2.t]++; items.push({ k: kk, t: tl2 }); var p = cpx(kk); sx += p.x; sy += p.y; shards(p.x, p.y, TCOL[tl2.t] || '#ffd24a'); tl2.fl = 0.82; } });
    sx /= Math.max(1, keys.length); sy /= Math.max(1, keys.length);
    beams.forEach(function (b) { if (b.k === 'o') ringFx(b.r * C + b.c); else beamFx(b, b.tg); });
    floatTxt('+' + gain, sx, sy, 26, '#c98a12');
    if (chain >= 2) { floatTxt(t('combo', { n: chain }), sx, sy - 30, 22, '#e0594b'); if (mult > 1) floatTxt(t('comboMultiplier', { n: mult }), sx, sy + 30, 17, '#5a3d0a'); }
    sfx(chain >= 2 ? 'combo' : 'match_success'); if (trig > 0) sfx('collision');
    await tw(0.26, function (p) { items.forEach(function (o) { o.t.sc = 1 - eo(p) * 0.92; o.t.a = 1 - p * p; o.t.fl = 0.82 * (1 - p); }); });
    if (my !== gid) return;
    keys.forEach(function (kk) { g[(kk / C) | 0][kk % C] = null; });
    var pops = [];
    Object.keys(spawns).forEach(function (ks) { var kk = +ks, sp = spawns[ks], nt = mk(sp.t, sp.sp, (kk / C) | 0, kk % C); nt.sc = 0.1; g[(kk / C) | 0][kk % C] = nt; pops.push(nt); ringFx(kk); });
    if (pops.length) { await tw(0.18, function (p) { pops.forEach(function (o) { o.sc = Math.max(0.1, eb(p)); }); }); pops.forEach(function (o) { o.sc = 1; }); }
  }
  async function gravity(my) {
    var g = S.g, mv = [], c, r, w, maxd = 0;
    for (c = 0; c < C; c++) {
      w = R - 1; for (r = R - 1; r >= 0; r--) { if (g[r][c]) { if (r !== w) { g[w][c] = g[r][c]; g[r][c] = null; } w--; } }
      var n = w + 1; for (r = w; r >= 0; r--) g[r][c] = mk(randType(), 0, r - n, c);
    }
    for (r = 0; r < R; r++) for (c = 0; c < C; c++) { var tl = g[r][c]; if (Math.abs(tl.y - r) > 0.001) { mv.push({ t: tl, y0: tl.y, y1: r }); maxd = Math.max(maxd, r - tl.y); } }
    if (mv.length) { await tw(0.2 + 0.035 * Math.min(maxd, 8), function (p) { var e = eo(p); mv.forEach(function (o) { o.t.y = o.y0 + (o.y1 - o.y0) * e; }); }); }
    if (my !== gid) return;
    for (r = 0; r < R; r++) for (c = 0; c < C; c++) { g[r][c].x = c; g[r][c].y = r; }
    await sleep(0.06);
  }
  async function runChain(job, my) {
    var chain = 0;
    while (job) { chain++; await doClear(job, chain, my); if (my !== gid) return false; await gravity(my); if (my !== gid) return false; job = analyze(S.g, null); }
    return true;
  }
  async function doShuffle(my) {
    var g = S.g, all = [], r, c, tries = 0; sfx('shuffle');
    for (r = 0; r < R; r++) for (c = 0; c < C; c++) if (g[r][c]) all.push(g[r][c]);
    await tw(0.25, function (p) { all.forEach(function (tl) { tl.sc = 1 - p * 0.6; tl.a = 1 - p * 0.5; }); }); if (my !== gid) return;
    do { for (var i = all.length - 1; i > 0; i--) { var j = rnd(i + 1), tmp = all[i]; all[i] = all[j]; all[j] = tmp; } var n = 0; for (r = 0; r < R; r++) for (c = 0; c < C; c++) { g[r][c] = all[n++]; g[r][c].x = c; g[r][c].y = r; } tries++; } while ((runs(g).length || !findMoves().length) && tries < 300);
    await tw(0.25, function (p) { all.forEach(function (tl) { tl.sc = 0.4 + p * 0.6; tl.a = 0.5 + p * 0.5; }); }); all.forEach(function (tl) { tl.sc = 1; tl.a = 1; });
  }
  async function endTurn(my) {
    if (my !== gid) return;
    if (S.lv) { if (goalsMet()) { await win(my); return; } if (S.moves <= 0) { await fail(my); return; } }
    if (!findMoves().length) { toast(t('noMoves')); await doShuffle(my); if (my !== gid) return; }
    S.busy = false;
  }
  async function win(my) {
    S.over = true; await sleep(0.4); if (my !== gid) return;
    var lv = S.lv, st = 1 + (S.score >= lv.star2 ? 1 : 0) + (S.score >= lv.star3 ? 1 : 0);
    save.levelStars[lv.id - 1] = Math.max(save.levelStars[lv.id - 1], st); save.unlockedLevel = Math.max(save.unlockedLevel, Math.min(50, lv.id + 1));
    save.totalCoins += lv.reward.coins; save.totalChests += lv.reward.chests; save.bestScore = Math.max(save.bestScore, S.score); persist();
    if (window.PlayMiniProgress) PlayMiniProgress.reportLevel('match-3', lv.id);
    S.res = { kind: 'win', stars: st, score: S.score, moves: S.moves, cleared: S.cleared, coins: lv.reward.coins, chests: lv.reward.chests };
    confetti(); sfx('settle'); openOverlay('win'); S.busy = false;
  }
  async function fail(my) {
    S.over = true; await sleep(0.35); if (my !== gid) return;
    S.res = { kind: 'fail', score: S.score, cleared: S.cleared }; sfx('settle'); openOverlay('fail'); S.busy = false;
  }
  function settleEndless() {
    if (S.settled) return; S.settled = true; S.over = true;
    var coins = S.cleared, chests = Math.floor(coins / 120), nb = S.score > save.endlessBestScore;
    save.totalCoins += coins; save.totalChests += chests; if (nb) save.endlessBestScore = S.score; save.bestScore = Math.max(save.bestScore, S.score); persist();
    S.res = { kind: 'endless', score: S.score, cleared: S.cleared, coins: coins, chests: chests, nb: nb }; sfx('settle'); openOverlay('endless');
  }

  async function trySwap(a, b) {
    if (S.busy || S.over || S.overlay) return; S.busy = true; S.sel = null; S.hint = null;
    var my = gid, g = S.g, ta = g[a.r][a.c], tb = g[b.r][b.c]; if (!ta || !tb) { S.busy = false; return; }
    sfx('tile_select'); await swapAnim(ta, tb, a, b); if (my !== gid) return;
    g[a.r][a.c] = tb; g[b.r][b.c] = ta;
    var job = comboJob(ta, tb, b, a);
    if (!job) job = analyze(g, { cells: [a.r * C + a.c, b.r * C + b.c], dir: a.r === b.r ? 'h' : 'v' });
    if (!job) {
      g[a.r][a.c] = ta; g[b.r][b.c] = tb; sfx('match_fail'); await swapAnim(ta, tb, b, a); if (my !== gid) return;
      await tw(0.12, function (p) { ta.sc = tb.sc = 1 + 0.1 * Math.sin(p * Math.PI); }); ta.sc = tb.sc = 1; S.busy = false; return;
    }
    if (S.lv) S.moves--;
    if (await runChain(job, my)) await endTurn(my);
  }
  async function hammerAt(r, c) {
    var my = gid; S.hammer = false; S.tools.hammer--; S.busy = true; S.sel = null; sfx('collision');
    var p0 = cpx(r * C + c); addFx(0.32, function (p) { ctx.save(); ctx.translate(p0.x + L.cs * 0.3, p0.y - L.cs * 0.5); ctx.rotate(-0.9 + p * 1.5); ctx.font = Math.round(L.cs * 0.9) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = 1 - p * 0.4; ctx.fillText('🔨', 0, 0); ctx.restore(); });
    await sleep(0.24); if (my !== gid) return;
    var set = {}; set[r * C + c] = 1; if (await runChain({ set: set, spawns: {}, trig: 0 }, my)) await endTurn(my);
  }
  function tapCell(r, c) {
    if (S.busy || S.over || S.overlay) return;
    if (S.hammer) { hammerAt(r, c); return; }
    if (!S.sel) { S.sel = { r: r, c: c }; sfx('tile_select'); return; }
    if (S.sel.r === r && S.sel.c === c) { S.sel = null; return; }
    if (Math.abs(S.sel.r - r) + Math.abs(S.sel.c - c) === 1) { trySwap(S.sel, { r: r, c: c }); return; }
    S.sel = { r: r, c: c }; sfx('tile_select');
  }
  var TOOLN = { hint: 'hint', hammer: 'hammer', shuffle: 'shuffle' };
  async function claimTool(k) {
    if (S.refill[k]) { toast(t('refillUsed')); return; } if (S.claim[k]) return; S.refill[k] = 1; S.claim[k] = 1; var my = gid;
    await sleep(0.4); if (my !== gid) return; S.tools[k]++; S.claim[k] = 0; toast(t('refillToast', { tool: t(TOOLN[k]) })); sfx('match_success');
  }
  function toolTap(k) {
    if (S.busy || S.over || S.overlay) return;
    if (S.tools[k] <= 0) { if (S.hammer && k === 'hammer') S.hammer = false; claimTool(k); return; }
    if (k === 'hint') { var m = findMoves(); if (!m.length) return; var p = m[rnd(m.length)]; S.tools.hint--; S.hint = { a: { r: p[0], c: p[1] }, b: { r: p[2], c: p[3] }, t: 3.2 }; sfx('tile_select'); }
    else if (k === 'hammer') { S.hammer = !S.hammer; S.sel = null; sfx('ui_tap'); }
    else { S.tools.shuffle--; S.busy = true; S.hammer = false; var my = gid; doShuffle(my).then(function () { if (my === gid) S.busy = false; }); }
  }

  /* ================= drawing: tiles ================= */
  function sym(kind, r) {
    ctx.lineWidth = r * 0.28; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = BROWN; ctx.fillStyle = BROWN; ctx.beginPath();
    if (kind === 'h') { ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(-r * 0.4, -r * 0.55); ctx.lineTo(-r, 0); ctx.lineTo(-r * 0.4, r * 0.55); ctx.moveTo(r * 0.4, -r * 0.55); ctx.lineTo(r, 0); ctx.lineTo(r * 0.4, r * 0.55); }
    else if (kind === 'v') { ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.moveTo(-r * 0.55, -r * 0.4); ctx.lineTo(0, -r); ctx.lineTo(r * 0.55, -r * 0.4); ctx.moveTo(-r * 0.55, r * 0.4); ctx.lineTo(0, r); ctx.lineTo(r * 0.55, r * 0.4); }
    else { ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r); ctx.lineTo(0, r); }
    ctx.stroke();
  }
  function drawTile(tl, x, y, s, extra) {
    ctx.save(); ctx.translate(x + s / 2, y + s / 2); var pulse = tl.sp ? 1 + 0.03 * Math.sin(clock * 5) : 1; ctx.scale(tl.sc * (extra || 1) * pulse, tl.sc * (extra || 1) * pulse); ctx.globalAlpha = Math.max(0, tl.a);
    var u = s * 0.92, h = u / 2, rad = u * 0.22, gr;
    rr(-h, -h + 3, u, u, rad, 'rgba(120,90,30,.25)');
    if (tl.sp === 'r') {
      gr = ctx.createLinearGradient(-h, -h, h, h); ['#ff6b6b', '#ffd24a', '#9fcf8f', '#6ec1e4', '#a78bfa', '#ff6bd6'].forEach(function (c, i) { gr.addColorStop(i / 5, c); }); rr(-h, -h, u, u, rad, gr, '#fff', 2.5);
      ctx.beginPath(); for (var i = 0; i < 10; i++) { var ang = -1.5708 + i * 0.6283, rad2 = i % 2 ? u * 0.13 : u * 0.3; ctx.lineTo(Math.cos(ang) * rad2, Math.sin(ang) * rad2); } ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = BROWN; ctx.stroke();
    } else {
      gr = ctx.createLinearGradient(0, -h, 0, h); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#fff1cc'); rr(-h, -h, u, u, rad, gr, '#fff', 2.5);
      var im = TI[tl.t], ins = u * 0.06, iw = u * 0.88;
      if (ok(im)) { ctx.save(); rp(-h + ins, -h + ins, iw, iw, rad * 0.8); ctx.clip(); ctx.drawImage(im, -h + ins, -h + ins, iw, iw); ctx.restore(); }
      else { ctx.beginPath(); ctx.arc(0, 0, u * 0.3, 0, 6.283); ctx.fillStyle = TCOL[tl.t] || '#ccc'; ctx.fill(); }
      rr(-h + u * 0.14, -h + u * 0.07, u * 0.72, u * 0.12, 999, 'rgba(255,255,255,.38)');
    }
    if (tl.sp && tl.sp !== 'r') {
      ctx.save(); ctx.shadowColor = 'rgba(255,201,51,.9)'; ctx.shadowBlur = 10; rr(-h, -h, u, u, rad, null, '#ffc933', 3.5); ctx.restore();
      var br = u * 0.22, bx = h - br * 0.8, by = h - br * 0.8; ctx.beginPath(); ctx.arc(bx, by, br, 0, 6.283); ctx.fillStyle = '#ffd24a'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
      ctx.save(); ctx.translate(bx, by); sym(tl.sp, br * 0.6); ctx.restore();
    }
    if (tl.fl > 0) rr(-h, -h, u, u, rad, 'rgba(255,255,255,' + tl.fl + ')');
    ctx.restore();
  }

  /* ================= drawing: play screen ================= */
  function circBtn(cx, cy, r, im, fn) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.283); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.stroke(); imgc(im, cx, cy, r * 1.25); hit(cx - r, cy - r, r * 2, r * 2, fn); }
  function drawHud() {
    var x0 = L.hx, cw = L.cw, lv = S.lv, i;
    circBtn(x0 + 34, 30, 22, UI.pause, function () { if (S.overlay || S.over) return; openOverlay('pause'); });
    var snd = AU.m || AU.s;
    circBtn(x0 + cw - 34, 30, 22, snd ? UI['sound-on'] : UI['sound-off'], function () { var on = !(AU.m || AU.s); AU.m = AU.s = on; saveAu(); });
    var cs = String(save.totalCoins), pw = Math.max(92, mw(cs, 18) + 62), px = x0 + cw / 2 - pw / 2, g = ctx.createLinearGradient(0, 14, 0, 46);
    g.addColorStop(0, '#ffe58a'); g.addColorStop(1, '#ffc933'); rr(px, 14, pw, 32, 16, g, '#c98a12', 2.5); imgc(UI.coin, px + 20, 30, 28); txt(cs, px + pw / 2 + 12, 31, 18, BROWN);
    txt(S.endless ? t('endlessTitle') : t('levelTitle', { id: lv.id, name: lname(lv.id) }), x0 + cw / 2, 66, fit(S.endless ? t('endlessTitle') : t('levelTitle', { id: lv.id, name: lname(lv.id) }), cw - 24, 17), BROWN, 'center', '900', true);
    if (S.endless) txt(t('endlessGoal'), x0 + cw / 2, 94, fit(t('endlessGoal'), cw - 24, 13), SOFT, 'center', '700', true);
    else {
      var n = lv.goals.length, avail = cw - 24, wc = (avail - (n - 1) * 6) / n;
      lv.goals.forEach(function (gl, i2) {
        var hv = have(gl), nd = need(gl), done = hv >= nd, cx = x0 + 12 + i2 * (wc + 6), label, shift = 0;
        rr(cx, 79, wc, 28, 14, done ? '#d8ecd2' : 'rgba(255,255,255,.78)', done ? '#6f8a64' : '#ffc933', 2);
        if (gl.type === 'collect') { imgc(TI[gl.tile], cx + 15, 93, 22); label = Math.min(hv, nd) + '/' + nd; shift = 12; }
        else if (gl.type === 'score') { imgc(UI.star, cx + 15, 93, 20); label = Math.min(hv, nd) + '/' + nd; shift = 12; }
        else if (gl.type === 'combo') label = t('goalCombo', { have: Math.min(hv, nd), need: nd }); else label = t('goalClear', { have: Math.min(hv, nd), need: nd });
        txt(label, cx + wc / 2 + shift, 93, fit(label, wc - 14 - shift * 2, 12), done ? '#3d5a34' : BROWN);
      });
    }
    var sp = 1 + S.pulse / 0.18 * 0.08; ctx.save(); ctx.translate(x0 + 14, 124); ctx.scale(sp, sp); txt(t('scoreLine', { n: Math.round(S.shown) }), 0, 0, 20, BROWN, 'left', '900', true); ctx.restore();
    var ml = S.endless ? t('endlessBadge') : t('movesLeft', { n: S.moves }), mwid = mw(ml, 15) + 28; rr(x0 + cw - 14 - mwid, 110, mwid, 28, 14, 'rgba(255,255,255,.8)', '#ffc933', 2); txt(ml, x0 + cw - 14 - mwid / 2, 124.5, 15, S.moves <= 3 && !S.endless ? '#d0501f' : BROWN);
  }
  function drawTools() {
    var col = Math.min(L.cw - 24, 380), w = (col - 20) / 3, x0 = (W - col) / 2, ks = ['hint', 'hammer', 'shuffle'], em = { hint: '💡', hammer: '🔨', shuffle: '🔀' };
    ks.forEach(function (k, i) {
      var x = x0 + i * (w + 10), y = L.ty, act = k === 'hammer' && S.hammer, cnt = S.tools[k];
      rr(x, y, w, 68, 18, 'rgba(255,255,255,.88)', act ? '#ff9a2e' : '#ffc933', act ? 4 : 2.5);
      ctx.font = '26px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(em[k], x + w / 2, y + 26);
      txt(t(k), x + w / 2, y + 54, fit(t(k), w - 12, 13), BROWN);
      var bt = cnt > 0 ? String(cnt) : S.claim[k] ? t('claiming') : S.refill[k] ? '0' : t('claim'), bc = cnt > 0 ? '#ffd24a' : (S.refill[k] || S.claim[k]) ? '#d9d2bd' : '#9fcf8f';
      ctx.beginPath(); ctx.arc(x + w - 10, y + 10, 13, 0, 6.283); ctx.fillStyle = bc; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke(); txt(bt, x + w - 10, y + 10.5, fit(bt, 22, 13), BROWN);
      hit(x, y, w, 68, function () { toolTap(k); });
    });
  }
  function drawBoard() {
    var bx = L.bx, by = L.by, cs = L.cs, s = L.size, g = S.g, r, c;
    rr(bx - 8, by - 8, s + 16, s + 16, 18, 'rgba(255,255,255,.55)', 'rgba(255,255,255,.9)', 2);
    for (r = 0; r < R; r++) for (c = 0; c < C; c++) rr(bx + c * cs + 2, by + r * cs + 2, cs - 4, cs - 4, cs * 0.2, ((r + c) & 1) ? 'rgba(255,244,214,.6)' : 'rgba(255,255,255,.38)');
    ctx.save(); ctx.beginPath(); ctx.rect(bx - 8, by - 8, s + 16, s + 16); ctx.clip();
    for (r = 0; r < R; r++) for (c = 0; c < C; c++) { var tl = g[r][c]; if (!tl) continue; var sel = S.sel && S.sel.r === r && S.sel.c === c, hb = 1; if (S.hint && ((S.hint.a.r === r && S.hint.a.c === c) || (S.hint.b.r === r && S.hint.b.c === c))) hb = 1 + 0.06 * Math.sin(clock * 8); if (sel) hb = 1.07;
      drawTile(tl, bx + tl.x * cs, by + tl.y * cs, cs, hb);
      if (sel) { var cx = bx + (tl.x + 0.5) * cs, cy = by + (tl.y + 0.5) * cs; rr(cx - cs * 0.49, cy - cs * 0.49, cs * 0.98, cs * 0.98, cs * 0.22, null, '#ffc933', 4); } }
    if (S.hint) { [S.hint.a, S.hint.b].forEach(function (p) { var cx = bx + (p.c + 0.5) * cs, cy = by + (p.r + 0.5) * cs, al = Math.min(1, S.hint.t); ctx.save(); ctx.globalAlpha = al; rr(cx - cs * 0.5, cy - cs * 0.5, cs, cs, cs * 0.24, 'rgba(255,210,74,.35)'); ctx.setLineDash([cs * 0.16, cs * 0.09]); ctx.lineDashOffset = -clock * 30; rr(cx - cs * 0.5, cy - cs * 0.5, cs, cs, cs * 0.24, null, '#e0a010', 4.5); ctx.restore(); }); }
    ctx.restore();
  }
  function drawPlay() {
    bgDraw(0); drawHud(); drawBoard();
    fxs.forEach(function (f) { f.fn(Math.min(1, f.t / f.max)); });
    parts.forEach(function (p) { if (p.k === 'c') return; ctx.save(); ctx.globalAlpha = 1 - p.life / p.max; ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); });
    floats.forEach(function (f) { var p = f.life / f.max; ctx.save(); ctx.globalAlpha = p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3; txt(f.s, f.x, f.y - 44 * eo(p), f.size, f.col, 'center', '900', true); ctx.restore(); });
    if (S.hammer) txt(t('hammerHint'), W / 2, 156, fit(t('hammerHint'), W - 24, 13), BROWN, 'center', '800', true);
    else if (S.toast) { var tw_ = mw(S.toast.s, 14) + 28; ctx.save(); ctx.globalAlpha = Math.min(1, S.toast.t * 2); rr((W - tw_) / 2, 143, tw_, 28, 14, 'rgba(90,61,10,.85)'); txt(S.toast.s, W / 2, 157.5, 14, '#fff'); ctx.restore(); }
    drawTools();
  }

  /* ================= drawing: overlays ================= */
  function panelBegin(pw, ph) {
    ctx.fillStyle = 'rgba(60,40,10,.5)'; ctx.fillRect(0, 0, W, H); hit(0, 0, W, H, function () {});
    var pop = 0.88 + 0.12 * eb(Math.min(1, S.ot / 0.22)), sc = Math.min(1, (W - 20) / pw, (H - 20) / ph) * pop;
    T = { x: (W - pw * sc) / 2, y: (H - ph * sc) / 2, s: sc }; ctx.save(); ctx.translate(T.x, T.y); ctx.scale(sc, sc);
    rr(0, 6, pw, ph, 28, 'rgba(120,90,30,.25)'); rr(0, 0, pw, ph, 28, '#fffdf5', '#ffc933', 3);
  }
  function panelEnd() { ctx.restore(); T = { x: 0, y: 0, s: 1 }; }
  function rowToggle(x, y, w, h, label, right, on, fn) {
    rr(x, y, w, h, h / 2, '#fff', '#f1dfae', 2); txt(label, x + 20, y + h / 2, 16, BROWN, 'left');
    if (on === null) txt(right, x + w - 20, y + h / 2, 15, SOFT, 'right');
    else { rr(x + w - 70, y + 8, 54, h - 16, (h - 16) / 2, on ? '#ffd24a' : 'rgba(90,61,10,.15)'); txt(on ? t('on') : t('off'), x + w - 43, y + h / 2, 13, BROWN); }
    hit(x, y, w, h, fn);
  }
  function drawPause() {
    var pw = 340, rowh = H < 620 ? 38 : 44, gap = 8, help = H > 640 ? wrap(t('pauseHelp'), pw - 48, 12) : [], ph = 74 + (help.length ? help.length * 16 + 8 : 0) + 7 * (rowh + gap) + 10, y;
    panelBegin(pw, ph); txt(t('pauseTitle'), pw / 2, 36, 26, BROWN); y = 64;
    help.forEach(function (ln) { txt(ln, pw / 2, y + 8, 12, SOFT, 'center', '600'); y += 16; }); if (help.length) y += 8;
    btn(24, y, pw - 48, rowh, t('resume'), 'p', function () { S.overlay = null; }); y += rowh + gap;
    btn(24, y, pw - 48, rowh, S.endless ? t('replay') : t('retry'), 's', function () { if (S.endless) startEndless(); else startLevel(S.lv.id); }); y += rowh + gap;
    rowToggle(24, y, pw - 48, rowh, t('music'), '', AU.m, function () { AU.m = !AU.m; saveAu(); }); y += rowh + gap;
    rowToggle(24, y, pw - 48, rowh, t('sfx'), '', AU.s, function () { AU.s = !AU.s; saveAu(); }); y += rowh + gap;
    rowToggle(24, y, pw - 48, rowh, t('language'), lang === 'zh' ? '中文' : 'English', null, function () { setLang(lang === 'zh' ? 'en' : 'zh'); }); y += rowh + gap;
    rowToggle(24, y, pw - 48, rowh, t('privacy'), '›', null, function () { try { window.open('privacy-policy.html', '_blank'); } catch (e) {} }); y += rowh + gap;
    btn(24, y, pw - 48, rowh, S.endless ? t('quitEndless') : t('quitLevel'), 's', function () { if (S.endless) { S.overlay = null; settleEndless(); } else toLevels(); }, 'ui_back');
    panelEnd();
  }
  function line(y, label, val, pw) { txt(label, 36, y, 16, SOFT, 'left', '700'); txt(String(val), pw - 36, y, 18, BROWN, 'right', '900'); }
  function earnedRow(y, pw, res) {
    txt(t('earned'), 36, y, 16, SOFT, 'left', '700'); var s1 = String(res.coins), s2 = String(res.chests), rx = pw - 36;
    ctx.font = font('900', 18); var w2 = res.chests > 0 ? ctx.measureText(s2).width + 30 : 0; if (res.chests > 0) { txt(s2, rx, y, 18, BROWN, 'right', '900'); ctx.font = '18px sans-serif'; ctx.textAlign = 'right'; ctx.fillText('🎁', rx - ctx.measureText(s2).width - 4, y); }
    var cx = rx - w2 - (res.chests > 0 ? 8 : 0); txt(s1, cx, y, 18, BROWN, 'right', '900'); imgc(UI.coin, cx - mw(s1, 18, '900') - 16, y, 24);
  }
  function drawResult() {
    var res = S.res, pw = 340, ph, y, k = res.kind;
    if (k === 'win') {
      var hasNext = S.lv.id < 50; ph = 400 + (hasNext ? 58 : 0) - 0; panelBegin(pw, ph); txt(t('winTitle'), pw / 2, 40, 28, BROWN);
      for (var i = 0; i < 3; i++) { var p = Math.max(0, Math.min(1, (S.ot - 0.3 - i * 0.28) / 0.3)), on = i < res.stars; ctx.save(); ctx.translate(pw / 2 + (i - 1) * 70, 104 - (i === 1 ? 8 : 0)); var sc = on ? eb(p) : 1; ctx.scale(sc, sc); if (on && p <= 0) ctx.globalAlpha = 0; imgc(on ? UI.star : UI['star-empty'], 0, 0, 64); ctx.restore(); }
      line(176, t('score'), res.score, pw); line(204, t('movesLeftLabel'), res.moves, pw); line(232, t('clearedLabel'), res.cleared, pw); earnedRow(262, pw, res); y = 292;
      if (hasNext) { btn(24, y, pw - 48, 50, t('next'), 'p', function () { startLevel(S.lv.id + 1); }); y += 58; }
      btn(24, y, (pw - 56) / 2, 44, t('retry'), hasNext ? 's' : 'p', function () { startLevel(S.lv.id); }, 'ui_tap', 15); btn(32 + (pw - 56) / 2, y, (pw - 56) / 2, 44, t('levels'), 's', toLevels, 'ui_back', 15);
    } else if (k === 'fail') {
      var miss = S.lv.goals.filter(function (g) { return have(g) < need(g); }); ph = 250 + miss.length * 26; panelBegin(pw, ph); txt(t('failTitle'), pw / 2, 42, 26, BROWN); y = 84;
      miss.forEach(function (g) { var n = need(g) - have(g), s = g.type === 'score' ? t('missingScore', { n: n }) : g.type === 'collect' ? t('missingCollect', { n: n, tile: tname(g.tile) }) : g.type === 'combo' ? t('missingCombo', { n: n }) : t('missingClear', { n: n }); txt(s, pw / 2, y, fit(s, pw - 48, 17), '#d0501f', 'center', '800'); y += 26; });
      line(y + 14, t('score'), res.score, pw); y += 44; btn(24, y, pw - 48, 50, t('retry'), 'p', function () { startLevel(S.lv.id); }); btn(24, y + 58, pw - 48, 44, t('levels'), 's', toLevels, 'ui_back', 15);
    } else {
      ph = 372; panelBegin(pw, ph); txt(t('exitTitle'), pw / 2, 40, 28, BROWN); txt(t('settleTitle'), pw / 2, 68, 14, SOFT, 'center', '700');
      if (res.nb) txt('★ ' + t('newBest'), pw / 2, 100, 20, '#d0501f'); line(138, t('score'), res.score, pw); line(168, t('clearedLabel'), res.cleared, pw); earnedRow(200, pw, res);
      btn(24, 238, pw - 48, 50, t('replay'), 'p', startEndless); btn(24, 298, pw - 48, 44, t('levels'), 's', toLevels, 'ui_back', 15);
    }
    panelEnd();
  }

  /* ================= drawing: level page ================= */
  function clampScroll() { S.scroll = Math.max(0, Math.min(S.maxScroll, S.scroll)); }
  function drawLevels() {
    bgDraw(0.22);
    var cw = Math.min(W - 24, 600), x0 = (W - cw) / 2, y = 60 - S.scroll, i, unl = save.unlockedLevel;
    rr(x0, y, cw, 94, 22, '#fff', '#f1dfae', 2);
    txt(t('progressTitle'), x0 + 18, y + 20, 13, SOFT, 'left', '700');
    var sTxt = t('stars', { a: starsTotal(), b: 150 }); txt(sTxt, x0 + cw - 18, y + 20, 14, BROWN, 'right', '800'); imgc(UI.star, x0 + cw - 18 - mw(sTxt, 14) - 14, y + 20, 20);
    txt(t('levelProgress', { a: unl, b: 50 }), x0 + 18, y + 46, 20, BROWN, 'left', '900');
    rr(x0 + 18, y + 66, cw - 36, 12, 6, 'rgba(90,61,10,.12)'); var fw = (cw - 36) * unl / 50; var g = ctx.createLinearGradient(x0, 0, x0 + cw, 0); g.addColorStop(0, '#ffd24a'); g.addColorStop(1, '#ffc933'); rr(x0 + 18, y + 66, Math.max(12, fw), 12, 6, g);
    y += 106;
    var cl = Math.min(50, unl); if (y > 44 || true) { var lab = t('continueGame') + ' · ' + t('levelTitle', { id: cl, name: lname(cl) }); rr(x0, y + 3, cw, 54, 27, '#c98a12'); var g2 = ctx.createLinearGradient(0, y, 0, y + 54); g2.addColorStop(0, '#ffd24a'); g2.addColorStop(1, '#ffc933'); rr(x0, y, cw, 54, 27, g2); txt(lab, x0 + cw / 2, y + 27, fit(lab, cw - 28, 17), BROWN); if (y > 40 && y < H) hit(x0, y, cw, 54, function () { startLevel(cl); }); }
    y += 68;
    rr(x0, y, cw, 54, 27, '#fff', '#ffc933', 2.5); var eb_ = t('endlessBest', { n: save.endlessBestScore }); txt(t('endless'), x0 + 22, y + 27, 18, BROWN, 'left', '900'); txt(eb_, x0 + cw - 22, y + 27, fit(eb_, cw * 0.5, 13), SOFT, 'right', '700'); if (y > 40 && y < H) hit(x0, y, cw, 54, startEndless);
    y += 70;
    GROUPS.forEach(function (gp) {
      rr(x0, y + 6, 8, 22, 4, gp.bd); txt(t(gp.k), x0 + 18, y + 17, 18, gp.tx, 'left', '900', true); txt(gp.a + '–' + gp.b, x0 + cw, y + 17, 13, SOFT, 'right', '700', true); y += 38;
      var gap = 10, cwid = (cw - 3 * gap) / 4, ch = cwid * 1.18, idx = 0;
      for (var id = gp.a; id <= gp.b; id++) {
        var col = idx % 4, row = Math.floor(idx / 4), cx = x0 + col * (cwid + gap), cy = y + row * (ch + gap), locked = id > unl, cur = id === unl; idx++;
        if (cy + ch < 44 || cy > H) continue;
        if (locked) { rr(cx, cy, cwid, ch, 18, 'rgba(255,250,235,.6)', 'rgba(90,61,10,.12)', 2); imgc(UI.lock, cx + cwid / 2, cy + ch * 0.5, cwid * 0.42); txt(String(id), cx + cwid / 2, cy + ch * 0.2, 13, 'rgba(90,61,10,.4)'); continue; }
        ctx.save(); if (cur) { ctx.shadowColor = 'rgba(255,201,51,.95)'; ctx.shadowBlur = 14; }
        rr(cx, cy, cwid, ch, 18, '#fff', cur ? '#ffc933' : gp.bd, cur ? 4 : 2.5); ctx.restore();
        txt(String(id), cx + cwid / 2, cy + ch * 0.24, 20, BROWN, 'center', '900');
        var nm = lname(id); txt(nm, cx + cwid / 2, cy + ch * 0.54, fit(nm, cwid - 10, 12, '700'), SOFT, 'center', '700');
        var st = save.levelStars[id - 1], ss = Math.min(16, cwid * 0.24); for (i = 0; i < 3; i++) imgc(i < st ? UI.star : UI['star-empty'], cx + cwid / 2 + (i - 1) * (ss + 1), cy + ch * 0.81, ss);
        hit(cx, cy, cwid, ch, (function (id2) { return function () { startLevel(id2); }; })(id));
      }
      y += Math.ceil((gp.b - gp.a + 1) / 4) * (ch + gap) + 6;
    });
    S.maxScroll = Math.max(0, y + S.scroll + 20 - H);
  }

  /* ================= update + frame ================= */
  function update(dt) {
    if (S.screen === 'levels' && svel !== 0) { S.scroll += svel * dt; var _c = S.scroll; clampScroll(); if (S.scroll !== _c) svel = 0; svel *= Math.pow(0.1, dt); if (Math.abs(svel) < 30) svel = 0; }
    var pdt = S.overlay === 'pause' ? 0 : dt; clock += pdt; stepTweens(pdt);
    for (var i = parts.length - 1; i >= 0; i--) { var p = parts[i]; p.life += pdt; p.x += p.vx * pdt; p.y += p.vy * pdt; p.vy += p.g * pdt; p.rot += p.vr * pdt; if (p.k === 'c') p.vx += Math.sin(clock * 3 + i) * 2; if (p.life >= p.max) parts.splice(i, 1); }
    for (i = fxs.length - 1; i >= 0; i--) { fxs[i].t += pdt; if (fxs[i].t >= fxs[i].max) fxs.splice(i, 1); }
    for (i = floats.length - 1; i >= 0; i--) { floats[i].life += pdt; if (floats[i].life >= floats[i].max) floats.splice(i, 1); }
    S.shown += (S.score - S.shown) * Math.min(1, pdt * 10); if (Math.abs(S.score - S.shown) < 1) S.shown = S.score;
    if (S.pulse > 0) S.pulse = Math.max(0, S.pulse - pdt); if (S.toast) { S.toast.t -= pdt; if (S.toast.t <= 0) S.toast = null; } if (S.hint) { S.hint.t -= pdt; if (S.hint.t <= 0) S.hint = null; }
    if (S.overlay) S.ot += dt; bgmSync();
  }
  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now; update(dt);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H); hits = []; T = { x: 0, y: 0, s: 1 };
    if (S.screen === 'levels') drawLevels();
    else { drawPlay(); if (S.overlay === 'pause') drawPause(); else if (S.overlay) drawResult(); parts.forEach(function (p) { if (p.k !== 'c') return; ctx.save(); ctx.globalAlpha = p.life > p.max * 0.75 ? 1 - (p.life - p.max * 0.75) / (p.max * 0.25) : 1; ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); }); }
    requestAnimationFrame(frame);
  }

  /* ================= input (document-level) ================= */
  var P = null, svel = 0;
  function cellAt(x, y) { var c = Math.floor((x - L.bx) / L.cs), r = Math.floor((y - L.by) / L.cs); return (r >= 0 && r < R && c >= 0 && c < C) ? { r: r, c: c } : null; }
  function canInput() { return S.screen === 'play' && !S.busy && !S.over && !S.overlay && !S.hammer; }
  document.addEventListener('pointerdown', function (e) {
    if (e.target !== cv) return; gesture = true; svel = 0;
    P = { id: e.pointerId, x: e.clientX, y: e.clientY, cell: S.screen === 'play' ? cellAt(e.clientX, e.clientY) : null, swiped: false, drag: false, sc0: S.scroll, ly: e.clientY, lt: performance.now(), vel: 0 };
  });
  document.addEventListener('pointermove', function (e) {
    if (!P || e.pointerId !== P.id) return; var dx = e.clientX - P.x, dy = e.clientY - P.y;
    if (S.screen === 'levels') { if (!P.drag && Math.abs(dy) > 8) P.drag = true; if (P.drag) { var _n = performance.now(), _dt = _n - P.lt; if (_dt > 0) { P.vel = P.vel * 0.7 + ((e.clientY - P.ly) / _dt * 1000) * 0.3; P.ly = e.clientY; P.lt = _n; } S.scroll = P.sc0 - dy; clampScroll(); } return; }
    if (!P.swiped && Math.max(Math.abs(dx), Math.abs(dy)) >= 28) {
      P.swiped = true; if (!canInput()) return; var st = P.cell || S.sel; if (!st) return;
      var tr = Math.abs(dx) >= Math.abs(dy) ? { r: st.r, c: st.c + (dx > 0 ? 1 : -1) } : { r: st.r + (dy > 0 ? 1 : -1), c: st.c };
      if (tr.r < 0 || tr.r >= R || tr.c < 0 || tr.c >= C) return; lastSwipe = performance.now(); trySwap(st, tr);
    }
  });
  function endPtr(e, cancel) {
    if (!P || e.pointerId !== P.id) return; var p = P; P = null;
    if (p.drag && S.screen === 'levels' && Math.abs(p.vel) > 60 && performance.now() - p.lt < 100) { svel = Math.max(-2500, Math.min(2500, -p.vel)); }
    if (cancel || p.drag || p.swiped) return;
    if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > 14) return;
    var now = performance.now(); if (now - lastSwipe < 400) return; if (S.overlay && now - S.oAt < 250) return;
    var x = e.clientX, y = e.clientY;
    for (var i = hits.length - 1; i >= 0; i--) { var h = hits[i]; if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) { if (h.snd) sfx(h.snd); h.fn(); return; } }
    if (S.screen === 'play') { var c = cellAt(x, y); if (c) tapCell(c.r, c.c); }
  }
  document.addEventListener('pointerup', function (e) { endPtr(e, false); });
  document.addEventListener('pointercancel', function (e) { endPtr(e, true); });
  document.addEventListener('wheel', function (e) { if (S.screen === 'levels') { S.scroll += e.deltaY; clampScroll(); } }, { passive: true });
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', function () { if (document.hidden && S.screen === 'play' && !S.overlay && !S.over) openOverlay('pause'); });

  applyChrome(); setScene(); resize(); requestAnimationFrame(frame);
})();
