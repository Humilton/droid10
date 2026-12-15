/* Rope Cut Farm – game.js (PlayMini). Part 1: deterministic physics + level generator (also runs headless in Node). */
(function (root) {
'use strict';
var W = 360, H = 640, G = 900, DT = 1 / 60, SEG = 14, AR = 16, MOUTHY = 562, WA = 0.5, LIFT = 240;
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function anc(r, t) { return { x: r.ax + (r.amp ? r.amp * Math.sin(r.spd * t + r.ph) : 0), y: r.ay }; }
function msToTick(ms) { return Math.round(ms * 0.06); }

/* ---------- simulation (fixed step 1/60 s, verlet ropes, 3 relaxation iterations) ---------- */
function mkSim(L) {
  var s = { L: L, tick: 0, state: 'play', why: '', got: 0, gotF: L.stars.map(function () { return 0; }), ropes: [], att: -1, near: false, slow: 0, stuck: false, ev: [],
    bub: L.bubbles.map(function () { return { a: -1, used: 0 }; }), ap: { x: L.apple.x, y: L.apple.y, px: L.apple.x, py: L.apple.y } };
  L.ropes.forEach(function (r) {
    var a = anc(r, 0), dx = L.apple.x - a.x, dy = L.apple.y - a.y, len = Math.hypot(dx, dy), n = Math.max(3, Math.round(len / SEG)), nd = [];
    for (var k = 0; k < n; k++) { var x = a.x + dx * k / n, y = a.y + dy * k / n; nd.push({ x: x, y: y, px: x, py: y }); }
    s.ropes.push({ nd: nd, n: n, seg: len / n, cut: -2, r: r, age: 0 });
  });
  return s;
}
function lnk(a, wa, b, wb, len) {
  var dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, f = (d - len) / d / (wa + wb);
  a.x += dx * f * wa; a.y += dy * f * wa; b.x -= dx * f * wb; b.y -= dy * f * wb;
}
function solveRope(s, R, rev) {
  var A = s.ap, n = R.n, nd = R.nd, j;
  function one(j) {
    if (j === R.cut) return;
    if (j === n - 1) { if (R.cut < 0) lnk(nd[j], 1, A, WA, R.seg); return; }
    lnk(nd[j], j === 0 ? 0 : 1, nd[j + 1], 1, R.seg);
  }
  if (rev) for (j = n - 1; j >= 0; j--) one(j); else for (j = 0; j < n; j++) one(j);
}
function plankHit(s, P) {
  var A = s.ap, c = Math.cos(P.a), sn = Math.sin(P.a), dx = A.x - P.x, dy = A.y - P.y, lx = dx * c + dy * sn, ly = -dx * sn + dy * c;
  var cx = Math.max(-P.hw, Math.min(P.hw, lx)), cy = Math.max(-P.hh, Math.min(P.hh, ly)), ex = lx - cx, ey = ly - cy, d = Math.hypot(ex, ey), nx, ny, pen;
  if (d >= AR) return;
  if (d > 1e-6) { nx = ex / d; ny = ey / d; pen = AR - d; } else { nx = 0; ny = ly < 0 ? -1 : 1; pen = AR + P.hh - Math.abs(ly); }
  var wx = nx * c - ny * sn, wy = nx * sn + ny * c, vx = A.x - A.px, vy = A.y - A.py;
  A.x += wx * pen; A.y += wy * pen;
  var vn = vx * wx + vy * wy;
  if (vn < 0) {
    vx -= 1.3 * vn * wx; vy -= 1.3 * vn * wy;
    var vn2 = vx * wx + vy * wy, tx = vx - vn2 * wx, ty = vy - vn2 * wy;
    vx = vn2 * wx + tx * 0.985; vy = vn2 * wy + ty * 0.985;
    if (-vn * 60 > 70) s.ev.push({ t: 'plank', x: A.x, y: A.y });
  }
  A.px = A.x - vx; A.py = A.y - vy;
}
function step(s) {
  var L = s.L, t = s.tick / 60, g = G * DT * DT, A = s.ap, i, k;
  s.tick++;
  s.ropes.forEach(function (R) {
    var a = anc(R.r, t), n0 = R.nd[0]; n0.x = n0.px = a.x; n0.y = n0.py = a.y; R.age++;
    for (k = 1; k < R.n; k++) { var p = R.nd[k], vx = (p.x - p.px) * .99, vy = (p.y - p.py) * .99; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + g * .6; }
  });
  var vx = A.x - A.px, vy = A.y - A.py, ay = g;
  if (s.att >= 0) { vx *= .95; vy *= .95; ay = g - 1090 * DT * DT; } else { vx *= .9995; vy *= .9995; }
  A.px = A.x; A.py = A.y; A.x += vx; A.y += vy + ay;
  for (i = 0; i < 3; i++) { s.ropes.forEach(function (R) { solveRope(s, R, false); }); s.ropes.slice().reverse().forEach(function (R) { solveRope(s, R, true); }); }
  L.planks.forEach(function (P) { plankHit(s, P); });
  if (A.y < 14) { A.y = 14; if (A.py < A.y) A.py = A.y; }
  // bubbles
  L.bubbles.forEach(function (B, bi) {
    var b = s.bub[bi]; if (b.used) return;
    if (s.att < 0 && b.a < 0 && Math.hypot(A.x - B.x, A.y - B.y) < 46) { b.a = s.tick; s.att = bi; s.ev.push({ t: 'bubble' }); }
    else if (s.att === bi && s.tick - b.a >= LIFT) popBubble(s);
  });
  L.stars.forEach(function (S, si) { if (!s.gotF[si] && Math.hypot(A.x - S.x, A.y - S.y) < 26) { s.gotF[si] = 1; s.got++; s.ev.push({ t: 'star', x: S.x, y: S.y }); } });
  var sp = Math.hypot(A.x - A.px, A.y - A.py) * 60;
  if (sp < 5) { if (++s.slow === 150) { s.stuck = true; s.ev.push({ t: 'stuck' }); } } else s.slow = 0;
  if (L.piglet) s.near = Math.hypot(A.x - L.piglet.x, A.y - MOUTHY) < 90;
  for (i = 0; i < L.spikes.length; i++) { var K = L.spikes[i]; if (Math.abs(A.x - K.x) < 26 && Math.abs(A.y - K.y) < 22) { s.state = 'fail'; s.why = 'spike'; s.ev.push({ t: 'fail', x: A.x, y: A.y }); return; } }
  if (L.piglet && Math.abs(A.x - L.piglet.x) < 22 && Math.abs(A.y - MOUTHY) < 24) { s.state = 'win'; s.ev.push({ t: 'win' }); return; }
  if (A.y > H + 60 || A.x < -50 || A.x > W + 50) { s.state = 'fail'; s.why = 'lost'; s.ev.push({ t: 'fail', x: Math.max(10, Math.min(W - 10, A.x)), y: Math.min(A.y, H - 20) }); }
}
function popBubble(s) { if (s.att < 0) return false; var b = s.bub[s.att]; b.used = 1; s.ev.push({ t: 'pop', x: s.ap.x, y: s.ap.y }); s.att = -1; return true; }
function cutRope(s, ri, k) {
  var R = s.ropes[ri]; if (!R || R.cut !== -2) return false;
  R.cut = Math.max(0, Math.min(k, R.n - 1));
  for (var j = R.cut + 1; j < R.n; j++) R.nd[j].py = R.nd[j].y + 4; // recoil flick
  var p = R.nd[Math.min(R.cut, R.n - 1)]; s.ev.push({ t: 'cut', x: p.x, y: p.y, rope: ri });
  return true;
}
function applyCuts(s, sol) { sol.forEach(function (e) { if (msToTick(e.delayMs) === s.tick) cutRope(s, e.rope, 1); }); }
function replay(L) { var s = mkSim(L); for (var i = 0; i < 1500 && s.state === 'play'; i++) { applyCuts(s, L.sol); step(s); } return { won: s.state === 'win', stars: s.got, tick: s.tick }; }
function runPath(L, max) {
  var s = mkSim(L), out = [];
  for (var i = 0; i < max && s.state === 'play'; i++) {
    applyCuts(s, L.sol); step(s);
    out.push({ x: s.ap.x, y: s.ap.y, vy: s.ap.y - s.ap.py, t: s.tick, att: s.att >= 0, used: s.bub.some(function (b) { return b.used; }) });
    if (s.ap.y > H + 60) break;
  }
  return { s: s, path: out };
}

/* ---------- levels ---------- */
function worldOf(n) { return Math.ceil(n / 10); }
function diffOf(n) { return n <= 10 ? 0 : n <= 25 ? 1 : n <= 40 ? 2 : 3; }
function params(n) {
  var w = worldOf(n);
  return { n: n, world: w, diff: diffOf(n),
    ropes: w === 1 ? 1 : w === 2 ? (n >= 16 ? 2 : 1) : w === 3 ? 2 : w === 4 ? (n >= 36 ? 3 : 2) : 3,
    stars: w === 1 ? (n <= 5 ? 1 : 2) : w === 2 ? 2 : w === 3 ? (n <= 25 ? 2 : 3) : 3,
    bubbles: (n >= 14 && (n % 2 === 0 || n >= 41)) ? 1 : 0,
    planks: (n >= 23 && (n % 3 !== 0 || n >= 41)) ? 1 : 0,
    spikes: n < 26 ? 0 : n < 29 ? 1 : n < 31 ? 2 : n < 41 ? 2 : 3,
    movers: n < 33 ? 0 : n < 41 ? 1 : 2,
    margin: n >= 41 ? 40 : 70 };
}
function endlessParams(i) {
  var r = Math.min(3, 1 + Math.floor(i / 3));
  return { n: 100 + i, world: 0, diff: Math.min(3, Math.floor(i / 4)), ropes: r, stars: Math.min(3, 1 + Math.floor(i / 2)),
    bubbles: i >= 3 && i % 2 === 1 ? 1 : 0, planks: i >= 4 && i % 3 !== 2 ? 1 : 0, spikes: i < 5 ? 0 : Math.min(3, 1 + Math.floor((i - 5) / 3)),
    movers: i < 8 ? 0 : Math.min(2, 1 + Math.floor((i - 8) / 5)), margin: Math.max(40, 70 - i * 3) };
}
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function attempt(p, R) {
  function rr(a, b) { return a + (b - a) * R(); }
  var apple = { x: rr(130, 230), y: rr(290, 350) }, nR = p.ropes, ropes = [], offs, i, k;
  var sg = R() < .5 ? -1 : 1;
  offs = nR === 1 ? [sg * rr(50, 100)] : nR === 2 ? [-rr(60, 100), rr(60, 100)] : [-rr(70, 105), rr(-15, 15), rr(70, 105)];
  for (i = 0; i < nR; i++) ropes.push({ ax: clamp(apple.x + offs[i], 30, 330), ay: rr(105, 150), amp: 0, spd: 0, ph: 0 });
  for (i = 0; i < p.movers && i < nR; i++) { ropes[i].amp = rr(22, 38); ropes[i].spd = rr(.8, 1.4); ropes[i].ph = rr(0, 6.283); }
  var order = ropes.map(function (_, j) { return j; });
  for (i = order.length - 1; i > 0; i--) { k = Math.floor(R() * (i + 1)); var tmp = order[i]; order[i] = order[k]; order[k] = tmp; }
  var T = 0, sol = [];
  order.forEach(function (ri, j) { T += Math.round(j ? rr(18, 70) : rr(20, 70)); sol.push({ rope: ri, delayMs: Math.round(T * 1000 / 60) }); });
  var lastT = T, L = { n: p.n, world: p.world, diff: p.diff, ropes: ropes, apple: apple, piglet: null, stars: [], bubbles: [], spikes: [], planks: [], sol: sol, margin: p.margin }, run, c, s;
  function pick(arr) { return arr[Math.floor(R() * arr.length)]; }
  if (p.bubbles) {
    run = runPath(L, 900);
    c = run.path.filter(function (q) { return q.t > lastT + 8 && q.y >= 230 && q.y <= 350 && q.vy > 1.5 && q.x > 50 && q.x < 310; });
    if (!c.length) return null; s = pick(c); L.bubbles.push({ x: s.x, y: s.y });
  }
  if (p.planks) {
    run = runPath(L, 900);
    c = run.path.filter(function (q) { return q.t > lastT + 8 && !q.att && (!p.bubbles || q.used) && q.y >= 340 && q.y <= 430 && q.vy > 1.5 && q.x > 70 && q.x < 290; });
    if (!c.length) return null; s = pick(c);
    L.planks.push({ x: s.x, y: s.y + 30, a: (R() < .5 ? -1 : 1) * rr(.3, .5), hw: 50, hh: 8 });
  }
  run = runPath(L, 900);
  c = run.path.filter(function (q) { return q.t > lastT + 8 && !q.att && q.y >= MOUTHY && q.vy > 0 && q.x > 55 && q.x < 305; });
  if (!c.length) return null;
  L.piglet = { x: Math.round(c[0].x * 10) / 10 };
  run = runPath(L, 900);
  if (run.s.state !== 'win') return null;
  var path = run.path, winT = run.s.tick;
  c = path.filter(function (q) { return q.t > lastT + 5 && q.t < winT - 12 && !q.att && q.y > 140 && q.y < 505 && q.x > 24 && q.x < 336 &&
    L.bubbles.every(function (b) { return Math.hypot(q.x - b.x, q.y - b.y) > 52; }) && L.planks.every(function (b) { return Math.hypot(q.x - b.x, q.y - b.y) > 60; }); });
  if (c.length < p.stars * 3) return null;
  for (i = 0; i < p.stars; i++) {
    var tg = Math.floor((i + .5) * c.length / p.stars), ok = false;
    for (var o = 0; o < c.length && !ok; o++) for (var sgn = -1; sgn <= 1 && !ok; sgn += 2) {
      var q = c[tg + sgn * o]; if (!q) continue;
      if (L.stars.every(function (S) { return Math.hypot(q.x - S.x, q.y - S.y) >= 50; })) { L.stars.push({ x: q.x, y: q.y }); ok = true; }
    }
    if (!ok) return null;
  }
  var tries = 0, pg = L.piglet;
  function far(x, y, d) { return path.every(function (q) { return Math.hypot(q.x - x, q.y - y) >= d; }); }
  while (L.spikes.length < p.spikes) {
    if (++tries > 200) return null;
    var x, y; if (!L.spikes.length && tries < 40) { x = pg.x + (R() < .5 ? -1 : 1) * rr(75, 115); y = rr(580, 610); } else { x = rr(30, 330); y = rr(250, 610); }
    if (x < 30 || x > 330) continue;
    if (far(x, y, p.margin) && Math.hypot(x - pg.x, y - MOUTHY) > 60 && L.stars.every(function (S) { return Math.hypot(x - S.x, y - S.y) > 50; }) &&
      L.bubbles.every(function (b) { return Math.hypot(x - b.x, y - b.y) > 60; }) && L.planks.every(function (b) { return Math.hypot(x - b.x, y - b.y) > 80; }) &&
      L.spikes.every(function (b) { return Math.hypot(x - b.x, y - b.y) > 70; })) L.spikes.push({ x: x, y: y });
  }
  var rp = replay(L);
  return rp.won && rp.stars === p.stars ? L : null;
}
var cache = {};
function build(p, seedBase) {
  for (var k = 0; k < 600; k++) { var L = attempt(p, mulberry32(seedBase + k * 104729 + 1)); if (L) { L.attempts = k + 1; L.stars_n = L.stars.length; return L; } }
  throw new Error('no level for ' + p.n);
}
function genLevel(n) { return cache[n] || (cache[n] = build(params(n), n * 7919)); }
function genEndless(i) { var p = endlessParams(i), L = build(p, 900001 + i * 7919); L.endless = i; return L; }

var API = { W: W, H: H, G: G, AR: AR, MOUTHY: MOUTHY, mulberry32: mulberry32, anc: anc, mkSim: mkSim, step: step, cutRope: cutRope, popBubble: popBubble, applyCuts: applyCuts, msToTick: msToTick,
  replay: replay, genLevel: genLevel, genEndless: genEndless, params: params, worldOf: worldOf, diffOf: diffOf };
if (typeof module !== 'undefined' && module.exports) module.exports = API;
root.RCCore = API;
})(typeof window !== 'undefined' ? window : globalThis);

/* ===================== Part 2: UI, rendering, input, i18n, progress ===================== */
(function () {
if (typeof document === 'undefined') return;
var C = window.RCCore, W = C.W, H = C.H, KEY = 'rope-cut.progress.v1';
function $(id) { return document.getElementById(id); }
var lang = 'en'; try { lang = (localStorage.getItem('playmini_lang') || 'en').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en'; } catch (e) {}
document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
if (lang === 'zh') document.title = '割绳子农场 – PlayMini';

/* ---------- i18n ---------- */
var NAMES = [
 ['First Cut','Gentle Swing','Two Stars','Long Rope','Little Bounce','High Apple','Slow Drop','Star Pair','Meadow Wind','Meadow Master'],
 ['Orchard Gate','Sweet Branch','Bubble Breeze','Cider Swing','Orchard Dew','Ripe Drop','Bubble Lift','Orchard Pair','Orchard Basket','Orchard Master'],
 ['Barn Door','Hay Bale','Plank Bounce','Barn Swing','Loft Drop','Thorny Corner','Barn Dance','Hayloft Star','Barn Windmill','Barn Master'],
 ['Pond Edge','Lily Pad','Pond Ripple','Sliding Rail','Duck Dive','Pond Breeze','Reed Swing','Pond Moon','Frog Leap','Pond Master'],
 ['Harvest Dusk','Lantern Swing','Harvest Moon','Scarecrow Watch','Night Orchard','Firefly Path','Harvest Wind','Starlit Barn','Final Feast','Harvest Master']];
var NAMES_ZH = [
 ['第一次割绳','轻柔摇摆','双星','长绳','小弹跳','高苹果','缓缓落下','星星一对','草地微风','草地大师'],
 ['果园大门','甜甜枝头','泡泡微风','苹果酒摇摆','果园露珠','熟果落下','泡泡升空','果园双星','果园篮子','果园大师'],
 ['谷仓门','干草垛','木板弹跳','谷仓摇摆','阁楼落下','荆棘角落','谷仓舞会','干草棚星星','谷仓风车','谷仓大师'],
 ['池塘边','睡莲叶','池塘涟漪','滑轨','小鸭潜水','池塘微风','芦苇摇摆','池塘月影','青蛙跳跃','池塘大师'],
 ['丰收黄昏','灯笼摇摆','丰收月亮','稻草人守望','夜色果园','萤火虫小路','丰收晚风','星光谷仓','最后盛宴','丰收大师']];
var I18N = {
 en: { title: 'Rope Cut Farm', back: '‹ All games', endless: 'Endless', best: 'Best', cont: 'Continue', restart: 'Restart', backLevels: 'Back to levels', next: 'Next Level', retry: 'Retry', replay: 'Replay', toMap: 'Back to Map',
  hint: 'Hint', music: 'Music', sound: 'Sound', on: 'On', off: 'Off', score: 'Score', coins: 'Coins', stars: 'Stars', paused: 'Paused', win: 'Level Clear!', failSpike: 'Ouch! The apple popped!', failLost: 'The apple got away!',
  locked: 'Clear the previous level first', stuck: 'Stuck? Tap Restart in the pause menu', noHints: 'No hints left on this level', noCoins: 'Not enough coins for a hint', runOver: 'Run over', again: 'Play again', hearts: 'Hearts', level: 'Level', pause: 'Pause',
  tip1: 'Swipe across the rope to cut it', tip14: 'Tap a bubble to pop it', tip23: 'Planks bounce the apple', tip26: 'Keep the apple away from thorns', tip33: 'Some rope anchors slide on rails', tip41: 'Harvest Night: all hazards, tighter margins', loading: 'Loading…',
  worlds: ['Meadow', 'Orchard', 'Barn', 'Pond', 'Harvest Night'], diffs: ['Easy', 'Medium', 'Hard', 'Expert'], names: NAMES },
 zh: { title: '割绳子农场', back: '‹ 所有游戏', endless: '无尽模式', best: '最佳', cont: '继续', restart: '重新开始', backLevels: '返回关卡', next: '下一关', retry: '重试', replay: '重玩', toMap: '返回地图',
  hint: '提示', music: '音乐', sound: '音效', on: '开', off: '关', score: '得分', coins: '金币', stars: '星星', paused: '已暂停', win: '过关！', failSpike: '哎呀！苹果被扎破了！', failLost: '苹果掉走了！',
  locked: '请先通关上一关', stuck: '卡住了？在暂停菜单点“重新开始”', noHints: '本关提示已用完', noCoins: '金币不足，无法使用提示', runOver: '本局结束', again: '再玩一次', hearts: '生命', level: '关卡', pause: '暂停',
  tip1: '滑动划过绳子即可剪断', tip14: '点击泡泡即可戳破', tip23: '木板会让苹果弹开', tip26: '别让苹果碰到荆棘', tip33: '有些绳子的挂点会在滑轨上移动', tip41: '丰收夜：所有障碍齐上阵，容错更小', loading: '加载中…',
  worlds: ['草地', '果园', '谷仓', '池塘', '丰收夜'], diffs: ['简单', '普通', '困难', '专家'], names: NAMES_ZH }
};
var T = I18N[lang];
function lname(n) { return T.names[Math.floor((n - 1) / 10)][(n - 1) % 10]; }
var DCOL = ['#6f8a64', '#c98a12', '#e0594b', '#8a3b6e'], DBORDER = ['#c3dccd', '#ffc933', '#ff7a45', '#c96a9a'];

/* ---------- progress ---------- */
function defP() { var s = []; for (var i = 0; i < 50; i++) s.push(0); return { unlocked: 1, stars: s, best: 0, endlessBest: 0, coins: 0, music: true, sfx: true }; }
var P = (function () { try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && o.stars && o.stars.length === 50) { var d = defP(); for (var k in d) if (o[k] === undefined) o[k] = d[k]; return o; } } catch (e) {} return defP(); })();
function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} }
// 跨设备同步：服务端最高关与本地取大值解锁（不阻塞启动；未登录/失败时只用本地进度）
if (window.PlayMiniProgress) {
  PlayMiniProgress.getLevel('rope-cut').then(function (r) {
    if (r && r.ok && r.max_level) {
      var m = Math.max(P.unlocked, Math.min(50, r.max_level + 1));
      if (m > P.unlocked) { P.unlocked = m; save(); renderMap(); }
    }
  }).catch(function () {});
}
function recordWin(n, stars, score) {
  P.stars[n - 1] = Math.max(P.stars[n - 1] || 0, stars);
  if (n === P.unlocked && n < 50) P.unlocked = n + 1;
  P.best = Math.max(P.best, score); save();
  if (window.PlayMiniProgress) PlayMiniProgress.reportLevel('rope-cut', n);
}

/* ---------- audio (shared library) ---------- */
var SND = { tap: 'ui_tap.mp3', back: 'ui_back.mp3', cut: 'tile_select.mp3', star: 'combo.mp3', pop: 'shuffle.mp3', fail: 'match_fail.mp3', win: 'settle.mp3', plank: 'collision.mp3', good: 'match_success.mp3' };
var bgm = null, gesture = false;
function play(k) { if (!P.sfx || !SND[k]) return; try { var a = new Audio('/shared/audio/' + SND[k]); a.volume = .7; var pr = a.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {} }
function musicSync() {
  if (!gesture) return;
  try { if (!bgm) { bgm = new Audio('/shared/audio/bgm.mp3'); bgm.loop = true; bgm.volume = .3; } if (P.music) { var pr = bgm.play(); if (pr && pr.catch) pr.catch(function () {}); } else bgm.pause(); } catch (e) {}
}
document.addEventListener('pointerdown', function () { if (!gesture) { gesture = true; musicSync(); } }, { passive: true });

/* ---------- images (provided art only; nothing is drawn as a substitute) ---------- */
var IMGS = { bg: 'images/bg.webp?v=1', pig: 'images/piglet.webp?v=1', eat: 'images/piglet-eat.webp?v=1', apple: 'images/candy-apple.webp?v=1', star: 'images/star.webp?v=1', bubble: 'images/bubble.webp?v=1', spike: 'images/spike.webp?v=1', plank: 'images/plank.webp?v=1' };
var UI = { coin: 'coin', star: 'star', starOff: 'star-empty', lock: 'lock', pause: 'pause', sOn: 'sound-on', sOff: 'sound-off', heart: 'heart' };
function ui(k) { return 'images/ui/' + UI[k] + '.webp'; }
var IM = {}, missing = [];
Object.keys(IMGS).forEach(function (k) { var i = new Image(); i.onerror = function () { missing.push(IMGS[k]); showMissing(); }; i.src = IMGS[k]; IM[k] = i; });
function showMissing() { var d = $('rc-missing'); d.hidden = false; d.textContent = 'Missing image file(s): ' + missing.join(', '); }
function okI(i) { return i && i.complete && i.naturalWidth > 0; }
function im(k, x, y, w, h) { var i = IM[k]; if (okI(i)) cx.drawImage(i, x, y, w, h); }

/* ---------- DOM refs ---------- */
var cv = $('rc-cv'), cx = cv.getContext('2d'), VW = { cw: 1, ch: 1, dpr: 1, s: 1, ox: 0, oy: 0 };
var G = { mode: 'campaign', n: 1, L: null, sim: null, phase: 'idle', acc: 0, last: 0, hearts: 3, run: 0, endI: 0, fx: [], trail: [], swOn: false, finger: null, hint: null, hintsLeft: 2, chomp: 0, popAt: 0, popOpen: false, timers: [] };

/* ---------- map ---------- */
function starRow(n, cls) { var s = P.stars[n - 1] || 0, h = ''; for (var i = 0; i < 3; i++) h += '<img class="' + cls + '" alt="" src="' + ui(i < s ? 'star' : 'starOff') + '">'; return h; }
function coinHTML() { return '<img alt="" src="' + ui('coin') + '"><b>' + P.coins + '</b>'; }
function renderMap() {
  var h = '<header class="rc-top"><a class="rc-backbtn" id="rc-home" href="/games/">' + T.back + '</a><span class="rc-grow"></span><span class="rc-coin" id="rc-mapcoin">' + coinHTML() + '</span></header>';
  h += '<h1 class="rc-gname" id="status">' + (lang === 'zh' ? '割绳子<span>农场</span>' : 'Rope Cut <span>Farm</span>') + '</h1>';
  h += '<button class="rc-btn rc-primary" data-endless="1"><span>∞ ' + T.endless + '</span><small>' + T.best + ' ' + P.endlessBest + '</small></button>';
  for (var w = 0; w < 5; w++) {
    h += '<h2 class="rc-sec">' + T.worlds[w] + ' <small>' + T.diffs[C.diffOf(w * 10 + 1)] + (w === 1 || w === 2 ? ' → ' + T.diffs[C.diffOf(w * 10 + 10)] : '') + '</small></h2><div class="rc-levels">';
    for (var i = 1; i <= 10; i++) {
      var n = w * 10 + i, d = C.diffOf(n), lk = n > P.unlocked;
      h += '<div class="rc-level' + (lk ? ' rc-locked' : '') + '" data-n="' + n + '" style="' + (lk ? '' : 'border-color:' + DBORDER[d]) + '"><b>' + (lk ? '<img class="rc-lockic" alt="" src="' + ui('lock') + '">' : n) + '</b><em>' + lname(n) + '</em><div class="rc-sr">' + starRow(n, 'rc-sm') + '</div><span style="color:' + DCOL[d] + '">' + T.diffs[d] + '</span></div>';
    }
    h += '</div>';
  }
  h += '<div class="rc-foot"><button class="rc-btn rc-ghost" data-tg="music">♪ ' + T.music + ': ' + (P.music ? T.on : T.off) + '</button><button class="rc-btn rc-ghost" data-tg="sfx"><img alt="" src="' + ui(P.sfx ? 'sOn' : 'sOff') + '"> ' + T.sound + ': ' + (P.sfx ? T.on : T.off) + '</button></div>';
  $('rc-map').innerHTML = h;
}
$('rc-map').addEventListener('click', function (e) {
  var t = e.target.closest('[data-n],[data-endless],[data-tg]'); if (!t) return;
  if (t.dataset.tg) { P[t.dataset.tg] = !P[t.dataset.tg]; save(); if (t.dataset.tg === 'music') musicSync(); renderMap(); return; }
  play('tap');
  if (t.dataset.endless) return startEndless();
  var n = +t.dataset.n; if (n > P.unlocked) return toast(T.locked);
  startLevel(n);
});
$('rc-map').addEventListener('click', function (e) { if (e.target.closest('#rc-home')) play('back'); });

/* ---------- screens ---------- */
function showScreen(m) { $('rc-map').hidden = m !== 'map'; $('rc-game').hidden = m !== 'game'; if (m === 'map') { renderMap(); $('rc-map').scrollTop = 0; } else resize(); }
function toMap() { clearTimers(); closePopup(); G.phase = 'idle'; G.L = null; showScreen('map'); }
function clearTimers() { G.timers.forEach(clearTimeout); G.timers = []; }
function later(f, ms) { G.timers.push(setTimeout(f, ms)); }

/* ---------- level start ---------- */
function loadLevel(L) {
  clearTimers(); closePopup();
  G.L = L; G.sim = C.mkSim(L); G.phase = 'play'; G.acc = 0; G.fx = []; G.trail = []; G.swOn = false; G.hint = null; G.hintsLeft = 2; G.chomp = 0; G.finger = null;
  $('rc-pausebtn').style.display = '';
  hud();
}
function startLevel(n) {
  G.mode = 'campaign'; G.n = n; showScreen('game');
  var L; try { L = C.genLevel(n); } catch (e) { return toMap(); }
  loadLevel(L);
  var tip = T['tip' + n]; if (tip) toast(tip, 3200);
  setTimeout(function () { try { if (n < 50) C.genLevel(n + 1); } catch (e) {} }, 1200);
}
function startEndless(keepRun) {
  G.mode = 'endless'; if (!keepRun) { G.hearts = 3; G.run = 0; G.endI = 0; } showScreen('game');
  loadLevel(C.genEndless(G.endI));
}
function restartLevel() { if (G.mode === 'endless') loadLevel(C.genEndless(G.endI)); else loadLevel(C.genLevel(G.n)); }

/* ---------- HUD ---------- */
function hud() {
  var L = G.L, s = G.sim; if (!L) return;
  var nm = G.mode === 'endless' ? T.endless + ' · ' + (G.endI + 1) : lname(G.n);
  $('rc-lname').textContent = nm;
  var sh = ''; for (var i = 0; i < 3; i++) sh += '<img alt="" class="' + (i >= L.stars.length ? 'rc-dim' : '') + '" src="' + ui(i < s.got ? 'star' : 'starOff') + '">'; $('rc-hstars').innerHTML = sh;
  $('score').textContent = T.score + ' ' + ((G.mode === 'endless' ? G.run : 0) + s.got * 500);
  $('rc-coinpill').innerHTML = coinHTML();
  var hb = $('rc-hint'), off = P.coins < 10 || G.hintsLeft <= 0;
  hb.className = 'rc-hintbtn' + (off ? ' rc-off' : ''); hb.innerHTML = '<span>' + T.hint + ' ×' + G.hintsLeft + '</span><span class="rc-price' + (P.coins < 10 ? ' rc-red' : '') + '"><img alt="" src="' + ui('coin') + '">10</span>';
  var hh = ''; if (G.mode === 'endless') for (var k = 0; k < 3; k++) hh += '<img alt="" class="' + (k >= G.hearts ? 'rc-dim' : '') + '" src="' + ui('heart') + '">'; $('rc-hearts').innerHTML = hh;
  $('rc-pausebtn').innerHTML = '<img alt="" src="' + ui('pause') + '">'; $('rc-pausebtn').setAttribute('aria-label', T.pause);
}
$('rc-hint').addEventListener('click', function () {
  if (G.phase !== 'play') return;
  if (G.hintsLeft <= 0) return toast(T.noHints);
  if (P.coins < 10) return toast(T.noCoins);
  var s = G.sim, e = G.L.sol.filter(function (e) { return s.ropes[e.rope].cut === -2; })[0]; if (!e) return;
  P.coins -= 10; G.hintsLeft--; save(); G.hint = { rope: e.rope, until: performance.now() + 2000 }; play('tap'); hud();
});
$('rc-pausebtn').addEventListener('click', function () { if (G.phase === 'play') { play('tap'); G.phase = 'paused'; pausePanel(); } });

/* ---------- popups (250 ms touch-through guard) ---------- */
function openPopup(html) { var p = $('rc-pop'); p.innerHTML = '<div class="rc-card">' + html + '</div>'; p.hidden = false; G.popOpen = true; G.popAt = performance.now(); }
function closePopup() { $('rc-pop').hidden = true; G.popOpen = false; }
$('rc-pop').addEventListener('click', function (e) {
  if (performance.now() - G.popAt < 250) return;
  var b = e.target.closest('[data-a]'); if (!b) return; act(b.dataset.a);
});
function btn(a, label, cls, extra) { return '<button class="rc-btn ' + cls + '" data-a="' + a + '">' + label + (extra || '') + '</button>'; }
function pausePanel() {
  openPopup('<h2>' + T.paused + '</h2>' + btn('cont', T.cont, 'rc-primary') + btn('restart', T.restart, 'rc-secondary') + btn('map', T.backLevels, 'rc-secondary') +
    '<button class="rc-row" data-a="music"><span>♪ ' + T.music + '</span><b>' + (P.music ? T.on : T.off) + '</b></button>' +
    '<button class="rc-row" data-a="sfx"><span><img alt="" src="' + ui(P.sfx ? 'sOn' : 'sOff') + '"> ' + T.sound + '</span><b>' + (P.sfx ? T.on : T.off) + '</b></button>');
}
function act(a) {
  if (a === 'music' || a === 'sfx') { P[a === 'music' ? 'music' : 'sfx'] = !P[a === 'music' ? 'music' : 'sfx']; save(); if (a === 'music') musicSync(); play('tap'); return pausePanel(); }
  play(a === 'map' ? 'back' : 'tap');
  if (a === 'cont') { closePopup(); G.phase = 'play'; G.last = performance.now(); }
  else if (a === 'restart' || a === 'replay' || a === 'retry') { restartLevel(); }
  else if (a === 'map') toMap();
  else if (a === 'next') { if (G.mode === 'endless') { G.endI++; startEndless(true); } else if (G.n < 50) startLevel(G.n + 1); else toMap(); }
  else if (a === 'again') startEndless(false);
}

/* ---------- toast ---------- */
var toastT = 0;
function toast(msg, ms) { var t = $('rc-toast'); t.textContent = msg; t.className = 'rc-show'; clearTimeout(toastT); toastT = setTimeout(function () { t.className = ''; }, ms || 2200); }
$('rc-toast').style.position = 'fixed';

/* ---------- effects ---------- */
function burst(x, y, n, cols, spd, life, size, grav) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = spd * (.3 + Math.random()); G.fx.push({ k: 'p', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - spd * .3, g: grav, l: life * (.6 + Math.random() * .6), m: life, c: cols[i % cols.length], s: size * (.6 + Math.random() * .8) }); } }
function confetti() { for (var i = 0; i < 80; i++) G.fx.push({ k: 'c', x: Math.random() * W, y: -10 - Math.random() * 120, vx: (Math.random() - .5) * 90, vy: 80 + Math.random() * 160, g: 120, l: 2.6, m: 2.6, c: ['#ffd24a', '#ff7a45', '#9fcf8f', '#f4a6c0', '#ffffff'][i % 5], s: 5 + Math.random() * 5, r: Math.random() * 6 }); }
function flush() {
  var s = G.sim; if (!s) return;
  s.ev.forEach(function (e) {
    if (e.t === 'cut') { G.fx.push({ k: 'flash', x: e.x, y: e.y, l: .5, m: .5 }); burst(e.x, e.y, 10, ['#ffd24a', '#fff3b0'], 150, .45, 3, 0); play('cut'); }
    else if (e.t === 'star') { burst(e.x, e.y, 12, ['#ffd24a', '#ffffff'], 120, .6, 3.5, 0); play('star'); if (s.got >= 2) play('good'); }
    else if (e.t === 'pop') { G.fx.push({ k: 'ring', x: e.x, y: e.y, l: .35, m: .35 }); play('pop'); }
    else if (e.t === 'plank') play('plank');
    else if (e.t === 'stuck') toast(T.stuck, 3500);
    else if (e.t === 'fail') { burst(e.x, e.y, 26, ['#e0594b', '#ff7a45', '#ffd24a'], 170, .7, 5, 200); play('fail'); }
  });
  s.ev.length = 0;
  if (G.phase === 'play' && s.state === 'win') onWin();
  else if (G.phase === 'play' && s.state === 'fail') onFail();
}
function onWin() {
  G.phase = 'won'; G.chomp = 0; confetti(); play('win');
  var s = G.sim, st = s.got, pts = st * 500 + 200, coins = st * 10 + 5 + (st === 3 ? 25 : 0);
  P.coins += coins;
  if (G.mode === 'endless') { G.run += pts; if (G.run > P.endlessBest) P.endlessBest = G.run; save(); } else recordWin(G.n, st, pts);
  save(); hud();
  var sh = ''; for (var i = 0; i < 3; i++) sh += '<img alt="" class="rc-big" src="' + ui(i < st ? 'star' : 'starOff') + '">';
  later(function () {
    openPopup('<h2>' + T.win + '</h2><div class="rc-bigstars">' + sh + '</div><p>' + T.score + ': <b>' + pts + '</b>' + (G.mode === 'endless' ? ' · ' + G.run : '') + '</p><p class="rc-coinline"><img alt="" src="' + ui('coin') + '"> +' + coins + '</p>' +
      (G.mode === 'endless' || G.n < 50 ? btn('next', T.next, 'rc-primary') : '') + btn('replay', T.replay, 'rc-secondary') + btn('map', T.toMap, 'rc-ghost'));
  }, 1000);
}
function onFail() {
  G.phase = 'failed';
  var why = G.sim.why === 'spike' ? T.failSpike : T.failLost;
  if (G.mode === 'endless') G.hearts--;
  hud();
  later(function () {
    if (G.mode === 'endless' && G.hearts <= 0) { if (G.run > P.endlessBest) P.endlessBest = G.run; save(); openPopup('<h2>' + T.runOver + '</h2><p>' + T.score + ': <b>' + G.run + '</b></p><p>' + T.best + ': <b>' + P.endlessBest + '</b></p>' + btn('again', T.again, 'rc-primary') + btn('map', T.toMap, 'rc-ghost')); return; }
    var hh = ''; if (G.mode === 'endless') { hh = '<div class="rc-bigstars">'; for (var k = 0; k < 3; k++) hh += '<img alt="" class="rc-big' + (k >= G.hearts ? ' rc-dim' : '') + '" src="' + ui('heart') + '">'; hh += '</div>'; }
    openPopup('<h2>' + why + '</h2>' + hh + btn('retry', T.retry, 'rc-primary') + btn('map', T.toMap, 'rc-secondary'));
  }, 800);
}

/* ---------- input: swipe cuts are bound to document ---------- */
function toField(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left - VW.ox) / VW.s, y: (e.clientY - r.top - VW.oy) / VW.s }; }
function canCut() { return !$('rc-game').hidden && G.phase === 'play' && !G.popOpen && G.sim; }
function sd(px, py, ax, ay, bx, by) { var dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0; return Math.hypot(px - ax - t * dx, py - ay - t * dy); }
function cross(ax, ay, bx, by, cx_, cy_, dx, dy) { function o(px, py, qx, qy, rx, ry) { return (qy - py) * (rx - qx) - (qx - px) * (ry - qy); } var o1 = o(ax, ay, bx, by, cx_, cy_), o2 = o(ax, ay, bx, by, dx, dy), o3 = o(cx_, cy_, dx, dy, ax, ay), o4 = o(cx_, cy_, dx, dy, bx, by); return o1 * o2 < 0 && o3 * o4 < 0; }
function segDist(a, b, c, d) { if (cross(a.x, a.y, b.x, b.y, c.x, c.y, d.x, d.y)) return 0; return Math.min(sd(a.x, a.y, c.x, c.y, d.x, d.y), sd(b.x, b.y, c.x, c.y, d.x, d.y), sd(c.x, c.y, a.x, a.y, b.x, b.y), sd(d.x, d.y, a.x, a.y, b.x, b.y)); }
function ropeSegs(s, R, f) { var n = R.n, nd = R.nd; for (var j = 0; j < n; j++) { if (j === R.cut || (j === n - 1 && R.cut >= 0)) continue; var a = nd[j], b = j === n - 1 ? s.ap : nd[j + 1]; if (R.cut >= 0 && j > R.cut) continue; if (f(a, b, j)) return j; } return -1; }
document.addEventListener('pointerdown', function (e) {
  if (!canCut()) return;
  var p = toField(e); G.swOn = true; G.trail = [{ x: p.x, y: p.y, t: performance.now() }]; G.finger = p;
  var s = G.sim; if (s.att >= 0 && Math.hypot(p.x - s.ap.x, p.y - s.ap.y) < 46) { C.popBubble(s); flush(); }
}, { passive: true });
document.addEventListener('pointermove', function (e) {
  if (!G.swOn) return; if (!canCut()) { G.swOn = false; return; }
  var p = toField(e), q = G.trail[G.trail.length - 1], s = G.sim; G.finger = p;
  G.trail.push({ x: p.x, y: p.y, t: performance.now() }); if (G.trail.length > 14) G.trail.shift();
  s.ropes.forEach(function (R, ri) {
    if (R.cut !== -2) return;
    var j = ropeSegs(s, R, function (a, b) { return segDist(q, p, a, b) < 6; });
    if (j >= 0) C.cutRope(s, ri, j);
  });
  flush();
}, { passive: true });
function endSwipe() { G.swOn = false; G.finger = null; }
document.addEventListener('pointerup', endSwipe, { passive: true });
document.addEventListener('pointercancel', endSwipe, { passive: true });

/* ---------- loop ---------- */
function resize() {
  var r = cv.getBoundingClientRect(); if (!r.width) return;
  VW.dpr = Math.min(2.5, window.devicePixelRatio || 1); VW.cw = r.width; VW.ch = r.height;
  cv.width = Math.round(r.width * VW.dpr); cv.height = Math.round(r.height * VW.dpr);
  VW.s = Math.min(VW.cw / W, VW.ch / H); VW.ox = (VW.cw - W * VW.s) / 2; VW.oy = VW.ch - H * VW.s;
}
window.addEventListener('resize', resize);
function frame(ts) {
  requestAnimationFrame(frame);
  if (!G.L || $('rc-game').hidden) { G.last = ts; return; }
  var dt = Math.min(.1, (ts - (G.last || ts)) / 1000); G.last = ts;
  if (G.phase === 'play' || G.phase === 'won') {
    G.acc += dt; var c = 0;
    while (G.acc >= 1 / 60 && c < 5 && G.sim.state === 'play') { C.step(G.sim); G.acc -= 1 / 60; c++; flush(); if (G.phase !== 'play') break; }
    if (c === 5) G.acc = 0;
  }
  if (G.phase === 'won') G.chomp = Math.min(1, G.chomp + dt / .8);
  G.fx.forEach(function (f) { f.l -= dt; if (f.k === 'p' || f.k === 'c') { f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.r !== undefined) f.r += dt * 6; } });
  G.fx = G.fx.filter(function (f) { return f.l > 0; });
  if (G.trail.length && !G.swOn) { var now = performance.now(); G.trail = G.trail.filter(function (p) { return now - p.t < 180; }); }
  if (G.phase === 'play' && ((G.sim.tick & 7) === 0)) hud();
  draw(ts / 1000);
}
function pathRope(R, s, from, to) { var nd = R.nd; cx.moveTo(nd[from].x, nd[from].y); for (var k = from + 1; k <= to; k++) cx.lineTo(k >= R.n ? s.ap.x : nd[k].x, k >= R.n ? s.ap.y : nd[k].y); }
function ropeNear(s, R, p) { return ropeSegs(s, R, function (a, b) { return sd(p.x, p.y, a.x, a.y, b.x, b.y) < 22; }) >= 0; }
function draw(t) {
  var L = G.L, s = G.sim, now = performance.now(), A = s.ap, d = VW.dpr;
  cx.setTransform(d, 0, 0, d, 0, 0); cx.clearRect(0, 0, VW.cw, VW.ch);
  var b = IM.bg; if (okI(b)) { var k = Math.max(VW.cw / b.naturalWidth, VW.ch / b.naturalHeight); cx.drawImage(b, (VW.cw - b.naturalWidth * k) / 2, (VW.ch - b.naturalHeight * k) / 2, b.naturalWidth * k, b.naturalHeight * k); }
  cx.setTransform(d * VW.s, 0, 0, d * VW.s, d * VW.ox, d * VW.oy);
  L.planks.forEach(function (P_) { cx.save(); cx.translate(P_.x, P_.y); cx.rotate(P_.a); im('plank', -65, -65, 130, 130); cx.restore(); });
  L.spikes.forEach(function (K) { im('spike', K.x - 30, K.y - 30, 60, 60); });
  L.stars.forEach(function (S, i) { if (!s.gotF[i]) { var z = 40 + Math.sin(t * 3 + i) * 2.5; im('star', S.x - z / 2, S.y - z / 2 + Math.sin(t * 2 + i) * 2, z, z); } });
  L.bubbles.forEach(function (B, i) { var bb = s.bub[i]; if (bb.used) return; var att = s.att === i; var x = att ? A.x : B.x, y = att ? A.y : B.y + Math.sin(t * 2 + i) * 3; cx.globalAlpha = .9; im('bubble', x - 38, y - 38, 76, 76); cx.globalAlpha = 1; });
  // piglet at the bottom
  if (L.piglet) { var ch = G.phase === 'won' ? 1 + .18 * Math.sin(G.chomp * Math.PI * 3) * (1 - G.chomp) : 1; cx.save(); cx.translate(L.piglet.x, 578); cx.scale(ch, ch); im(s.near || G.phase === 'won' ? 'eat' : 'pig', -64, -64, 128, 128); cx.restore(); }
  // rope rails + ropes
  s.ropes.forEach(function (R, ri) {
    var r = R.r; if (r.amp) { cx.strokeStyle = 'rgba(90,61,10,.35)'; cx.lineWidth = 2; cx.setLineDash([4, 5]); cx.beginPath(); cx.moveTo(r.ax - r.amp, r.ay); cx.lineTo(r.ax + r.amp, r.ay); cx.stroke(); cx.setLineDash([]); }
    var hot = (G.swOn && G.finger && R.cut === -2 && ropeNear(s, R, G.finger)) || (G.hint && now < G.hint.until && G.hint.rope === ri && R.cut === -2);
    var pulse = G.hint && G.hint.rope === ri && now < G.hint.until ? .6 + .4 * Math.sin(now / 90) : 1;
    var segs = R.cut === -2 ? [[0, R.n]] : [[0, R.cut], [R.cut + 1, R.n - 1]];
    cx.lineCap = 'round'; cx.lineJoin = 'round';
    segs.forEach(function (sg) {
      if (sg[1] <= sg[0]) return;
      if (hot) { cx.strokeStyle = 'rgba(255,210,74,' + (.5 * pulse) + ')'; cx.lineWidth = 16; cx.beginPath(); pathRope(R, s, sg[0], sg[1]); cx.stroke(); }
      cx.strokeStyle = '#5a3d0a'; cx.lineWidth = hot ? 8 : 5.4; cx.beginPath(); pathRope(R, s, sg[0], sg[1]); cx.stroke();
      cx.strokeStyle = hot ? '#ffd24a' : '#a9743a'; cx.lineWidth = hot ? 5.4 : 3; cx.beginPath(); pathRope(R, s, sg[0], sg[1]); cx.stroke();
    });
    var a = R.nd[0]; cx.fillStyle = '#8a5a2b'; cx.strokeStyle = '#5a3d0a'; cx.lineWidth = 2; cx.beginPath(); cx.roundRect ? cx.roundRect(a.x - 7, a.y - 9, 14, 18, 4) : cx.rect(a.x - 7, a.y - 9, 14, 18); cx.fill(); cx.stroke();
    cx.fillStyle = '#c98a12'; cx.beginPath(); cx.arc(a.x, a.y, 2.6, 0, 6.283); cx.fill();
  });
  if (s.state !== 'fail' && G.phase !== 'won') { cx.save(); cx.translate(A.x, A.y); cx.rotate((A.x - A.px) * .05 + t * 0); im('apple', -24, -24, 48, 48); cx.restore(); }
  // fx
  G.fx.forEach(function (f) {
    var u = Math.max(0, f.l / f.m);
    if (f.k === 'flash') { var r = 10 + (1 - u) * 36, g = cx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r); g.addColorStop(0, 'rgba(255,248,200,' + u + ')'); g.addColorStop(.5, 'rgba(255,210,74,' + u * .8 + ')'); g.addColorStop(1, 'rgba(255,210,74,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(f.x, f.y, r, 0, 6.283); cx.fill(); }
    else if (f.k === 'ring') { cx.strokeStyle = 'rgba(255,255,255,' + u + ')'; cx.lineWidth = 3; cx.beginPath(); cx.arc(f.x, f.y, 20 + (1 - u) * 30, 0, 6.283); cx.stroke(); }
    else if (f.k === 'c') { cx.save(); cx.translate(f.x, f.y); cx.rotate(f.r); cx.fillStyle = f.c; cx.fillRect(-f.s / 2, -f.s / 4, f.s, f.s / 2); cx.restore(); }
    else { cx.globalAlpha = u; cx.fillStyle = f.c; cx.beginPath(); cx.arc(f.x, f.y, f.s * (.5 + u * .5), 0, 6.283); cx.fill(); cx.globalAlpha = 1; }
  });
  // swipe trail (gold)
  if (G.trail.length > 1) { cx.lineCap = 'round'; for (var i = 1; i < G.trail.length; i++) { var q = G.trail[i - 1], p = G.trail[i], a2 = i / G.trail.length; cx.strokeStyle = 'rgba(255,210,74,' + (.25 + .6 * a2) + ')'; cx.lineWidth = 3 + 5 * a2; cx.beginPath(); cx.moveTo(q.x, q.y); cx.lineTo(p.x, p.y); cx.stroke(); } }
}

/* ---------- boot ---------- */
if (window.__RC_TEST) window.__RC = { G: G, P: P, startLevel: startLevel, flush: flush, T: T };
renderMap(); showScreen('map');
requestAnimationFrame(frame);
})();
