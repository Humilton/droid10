(function () {
'use strict';
var CN = ['red', 'blue', 'green', 'yellow', 'purple'];
var TUNE = {25:{sd:2},48:{mv:10,gr:2},49:{mv:4},50:{mv:4,gr:2}}; /* tuning ladder overrides: {L:{mv:+4, gr:2}} */
function mkP(L) {
  var t = TUNE[L] || {}, gr = t.gr || 0;
  return { g1: 16 + Math.floor(0.8 * L) - gr, g2: 12 + Math.floor(0.6 * L) - gr,
    cr: L >= 11 ? 2 + Math.floor((L - 11) / 4) : 0, bl: L >= 21 ? 2 + Math.floor((L - 21) / 5) : 0,
    mv: 40 - Math.floor((L - 1) / 10) + (t.mv || 0), nc: L >= 11 ? 5 : 4 };
}
var PARAMS = [null]; for (var L0 = 1; L0 <= 50; L0++) PARAMS.push(mkP(L0));

/* ---------- engine (pure, deterministic) ---------- */
function rnd(st) { st.rs = (st.rs + 0x6D2B79F5) | 0; var t = st.rs; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function ri(st, n) { return Math.floor(rnd(st) * n); }
function mk(st, t, k) { return { id: ++st.nid, t: t, k: k || 0, h: t === 'x' ? 2 : 1 }; }
function base(rs, moves, nc) { return { rs: rs, nid: 0, nc: nc, moves: moves, max: moves, score: 0, cleared: 0, goals: [], cr: 0, bl: 0, crL: 0, blL: 0, won: false, over: false, g: [], bought: 0, sets: 0 }; }
function isCube(x) { return x && x.t === 'c'; }
function isBoost(x) { return x && (x.t === 'r' || x.t === 'b' || x.t === 'd'); }
function same(st, r, c, k) { var x = st.g[r][c]; return isCube(x) && x.k === k; }
function hasMove(st) {
  for (var r = 0; r < 9; r++) for (var c = 0; c < 9; c++) {
    var x = st.g[r][c]; if (isBoost(x)) return true;
    if (isCube(x) && ((c < 8 && same(st, r, c + 1, x.k)) || (r < 8 && same(st, r + 1, c, x.k)))) return true;
  } return false;
}
function fillBoard(st, cr, bl) {
  for (;;) {
    var cells = [], i, r, c; for (i = 0; i < 81; i++) cells.push(i);
    var n = cr + bl;
    for (i = 0; i < n; i++) { var q = i + ri(st, 81 - i), tmp = cells[i]; cells[i] = cells[q]; cells[q] = tmp; }
    st.g = [];
    for (r = 0; r < 9; r++) { st.g.push([]); for (c = 0; c < 9; c++) {
      var idx = cells.indexOf(r * 9 + c); idx = idx < n ? idx : -1;
      st.g[r].push(idx >= 0 ? (idx < cr ? mk(st, 'x') : mk(st, 'o')) : mk(st, 'c', ri(st, st.nc)));
    } }
    if (hasMove(st)) return;
  }
}
function makeLevel(L, att) {
  var p = PARAMS[L], st = base(L * 7919 + (att || 0) * 104729 + 17 + ((TUNE[L] && TUNE[L].sd) || 0) * 1299709, p.mv, p.nc);
  st.L = L; st.att = att || 0;
  var a = ri(st, p.nc), b = ri(st, p.nc - 1); if (b >= a) b++;
  st.goals = [{ k: a, n: p.g1, h: 0 }, { k: b, n: p.g2, h: 0 }];
  st.cr = st.crL = p.cr; st.bl = st.blL = p.bl;
  fillBoard(st, p.cr, p.bl); return st;
}
function newGoals(st) { var a = st.sets % 5, b = (st.sets + 1 + Math.floor(st.sets / 5)) % 5; if (b === a) b = (a + 1) % 5; st.goals = [{ k: a, n: 20, h: 0 }, { k: b, n: 20, h: 0 }]; }
function makeEndless(att) {
  var st = base(90001 + (att || 0) * 31, 30, 5); st.endless = true; st.L = 0; newGoals(st); fillBoard(st, 0, 0); return st;
}
function newFx() { return { cubes: 0, goal: 0, crate: 0, ball: 0, removed: [], created: null, cr: null, zone: [], cost: 0, shuffled: 0, big: false, setDone: 0 }; }
function group(st, r, c) {
  var x = st.g[r][c]; if (!isCube(x)) return []; var seen = {}, out = [], q = [[r, c]]; seen[r * 9 + c] = 1;
  while (q.length) { var p = q.shift(); out.push(p); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
    var rr = p[0] + d[0], cc = p[1] + d[1]; if (rr < 0 || cc < 0 || rr > 8 || cc > 8 || seen[rr * 9 + cc]) return;
    if (same(st, rr, cc, x.k)) { seen[rr * 9 + cc] = 1; q.push([rr, cc]); } }); }
  return out;
}
function clearCell(st, r, c, fx) {
  var x = st.g[r][c]; if (!isCube(x)) return; st.g[r][c] = null; st.score += 10; st.cleared++; fx.cubes++; fx.removed.push({ r: r, c: c, id: x.id });
  st.goals.forEach(function (g) { if (g.k === x.k && g.h < g.n) { g.h++; fx.goal++; } });
}
function hitObs(st, r, c, fx) {
  var x = st.g[r][c]; if (!x) return;
  if (x.t === 'x') { x.h--; st.score += 50; fx.crate++; fx.hit = (fx.hit || []).concat([[r, c]]); if (x.h <= 0) { st.g[r][c] = null; st.crL--; fx.removed.push({ r: r, c: c, id: x.id }); } }
  else if (x.t === 'o') { st.g[r][c] = null; st.blL--; st.score += 50; fx.ball++; fx.removed.push({ r: r, c: c, id: x.id }); }
}
function gravity(st) {
  for (var c = 0; c < 9; c++) {
    var col = [], r; for (r = 8; r >= 0; r--) if (st.g[r][c]) col.push(st.g[r][c]);
    r = 8; col.forEach(function (x) { st.g[r][c] = x; r--; });
    for (; r >= 0; r--) st.g[r][c] = mk(st, 'c', ri(st, st.nc));
  }
}
function shuffle(st) {
  var pos = [], objs = [], r, c, i, tries = 0;
  for (r = 0; r < 9; r++) for (c = 0; c < 9; c++) if (isCube(st.g[r][c])) { pos.push([r, c]); objs.push(st.g[r][c]); }
  do {
    for (i = objs.length - 1; i > 0; i--) { var j = ri(st, i + 1), t = objs[i]; objs[i] = objs[j]; objs[j] = t; }
    pos.forEach(function (p, k) { st.g[p[0]][p[1]] = objs[k]; }); tries++;
  } while (!hasMove(st) && tries < 30);
  if (!hasMove(st) && pos.length > 1) { for (i = 0; i < pos.length - 1; i++) { var a = pos[i], b = pos[i + 1]; if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1) { st.g[b[0]][b[1]].k = st.g[a[0]][a[1]].k; break; } } }
}
function finish(st, fx) {
  gravity(st); fx.big = fx.cubes >= 10;
  if (st.goals.every(function (g) { return g.h >= g.n; }) && st.crL <= 0 && st.blL <= 0) {
    if (st.endless) { st.sets++; st.moves += 8; fx.setDone = 1; newGoals(st); }
    else { st.won = true; st.bonus = st.moves * 100; st.score += st.bonus; st.stars = st.moves >= 10 ? 3 : st.moves >= 5 ? 2 : 1; return fx; }
  } else if (st.moves <= 0) { st.over = true; return fx; }
  if (!hasMove(st)) { shuffle(st); fx.shuffled = 1; }
  return fx;
}
function blast(st, r, c) {
  var gr = group(st, r, c); if (gr.length < 2) return null; var fx = newFx(), done = {};
  gr.forEach(function (p) { clearCell(st, p[0], p[1], fx); });
  gr.forEach(function (p) { [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
    var rr = p[0] + d[0], cc = p[1] + d[1]; if (rr < 0 || cc < 0 || rr > 8 || cc > 8 || done[rr * 9 + cc]) return;
    var x = st.g[rr][cc]; if (x && (x.t === 'x' || x.t === 'o')) { done[rr * 9 + cc] = 1; hitObs(st, rr, cc, fx); } }); });
  var n = gr.length;
  if (n >= 5) { var t = n >= 9 ? 'd' : n >= 7 ? 'b' : 'r'; var bx = mk(st, t); bx.fresh = 1; st.g[r][c] = bx; fx.created = t; fx.cr = [r, c]; }
  st.moves--; fx.cost = 1; fx.cr = fx.cr || [r, c]; fx.n = n; return finish(st, fx);
}
function fire(st, r, c) {
  var x = st.g[r][c]; if (!isBoost(x)) return null; var fx = newFx(), list = [{ r: r, c: c, t: x.t }], zc = {}, zo = {}, i, j;
  var dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (i = 0; i < 4; i++) { var rr = r + dirs[i][0], cc = c + dirs[i][1]; if (rr >= 0 && cc >= 0 && rr < 9 && cc < 9 && isBoost(st.g[rr][cc])) { list.push({ r: rr, c: cc, t: st.g[rr][cc].t }); break; } }
  var rr2 = list.length > 1 && list[0].t === 'r' && list[1].t === 'r';
  var cnt = {}, first = {}; for (i = 0; i < 81; i++) { var y = st.g[Math.floor(i / 9)][i % 9]; if (isCube(y)) { cnt[y.k] = (cnt[y.k] || 0) + 1; if (first[y.k] == null) first[y.k] = i; } }
  var bestK = -1; Object.keys(cnt).forEach(function (k) { if (bestK < 0 || cnt[k] > cnt[bestK] || (cnt[k] === cnt[bestK] && first[k] < first[bestK])) bestK = +k; });
  var disco2 = list.length > 1 && list[0].t === 'd' && list[1].t === 'd';
  list.forEach(function (b, idx) {
    if (b.t === 'r') { if (rr2 && idx === 1) return; for (j = 0; j < 9; j++) { zc[b.r * 9 + j] = zo[b.r * 9 + j] = 1; if (rr2) zc[j * 9 + b.c] = zo[j * 9 + b.c] = 1; } }
    else if (b.t === 'b') { for (var a = b.r - 1; a <= b.r + 1; a++) for (var d = b.c - 1; d <= b.c + 1; d++) if (a >= 0 && d >= 0 && a < 9 && d < 9) zc[a * 9 + d] = zo[a * 9 + d] = 1; }
    else if (disco2) { for (j = 0; j < 81; j++) zc[j] = 1; }
    else { for (j = 0; j < 81; j++) { var z = st.g[Math.floor(j / 9)][j % 9]; if (isCube(z) && z.k === bestK) zc[j] = 1; } }
  });
  list.forEach(function (b) { fx.removed.push({ r: b.r, c: b.c, id: st.g[b.r][b.c].id }); st.g[b.r][b.c] = null; });
  Object.keys(zc).forEach(function (k) { fx.zone.push([Math.floor(k / 9), k % 9]); clearCell(st, Math.floor(k / 9), k % 9, fx); });
  Object.keys(zo).forEach(function (k) { var q = st.g[Math.floor(k / 9)][k % 9]; if (q && (q.t === 'x' || q.t === 'o')) hitObs(st, Math.floor(k / 9), k % 9, fx); });
  fx.cr = [r, c]; fx.fired = list; fx.cost = 0; return finish(st, fx);
}
function hammer(st, r, c) {
  var x = st.g[r][c]; if (!x || (x.t !== 'c' && x.t !== 'x')) return null; var fx = newFx();
  if (x.t === 'c') clearCell(st, r, c, fx); else hitObs(st, r, c, fx);
  fx.cr = [r, c]; return finish(st, fx);
}

/* ---------- bot / verification ---------- */
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function botMove(st) {
  var list = [], seen = {}, r, c, x;
  for (r = 0; r < 9; r++) for (c = 0; c < 9; c++) { x = st.g[r][c]; if (!x) continue;
    if (isCube(x)) { if (seen[r * 9 + c]) continue; var gr = group(st, r, c); gr.forEach(function (p) { seen[p[0] * 9 + p[1]] = 1; }); if (gr.length >= 2) list.push({ r: r, c: c, f: 0 }); }
    else if (isBoost(x)) list.push({ r: r, c: c, f: 1 }); }
  var best = null, bs = -1e9, fb = null, fbs = -1e9;
  list.forEach(function (a) {
    var s = clone(st), fx = a.f ? fire(s, a.r, a.c) : blast(s, a.r, a.c); if (!fx) return;
    var sc = fx.goal * 3 + fx.crate * 5 + fx.ball * 4 + fx.cubes + (fx.created ? 6 : 0);
    if (a.f && !(fx.cubes >= 6 || fx.goal > 0 || fx.crate + fx.ball > 0)) { if (sc > fbs) { fbs = sc; fb = s; } return; }
    if (sc > bs) { bs = sc; best = s; }
  });
  return best || fb;
}
function simulateLevel(L, att) {
  var st = makeLevel(L, att), n = 0;
  while (!st.won && !st.over && n++ < 300) { var s = botMove(st); if (!s) break; st = s; }
  var met = st.goals.map(function (g) { return g.h + '/' + g.n; });
  return { win: !!st.won, movesUsed: st.max - st.moves, max: st.max, goalsMet: met, stars: st.won ? st.stars : 0, score: st.score };
}
function verifyLevels() {
  var out = [], pass = 0;
  for (var L = 1; L <= 50; L++) {
    var res = null, a;
    for (a = 0; a < 5; a++) { res = simulateLevel(L, a); if (res.win) break; }
    var ok = res.win; if (ok) pass++;
    out.push({ L: L, ok: ok, attempt: a, res: res });
    console.log('SELFTEST L' + L + ' ' + (ok ? 'PASS' : 'FAIL') + ' attempt=' + a + ' movesUsed=' + res.movesUsed + '/' + res.max + ' stars=' + res.stars + ' score=' + res.score);
  }
  console.log('SELFTEST SUMMARY ' + pass + '/50 pass'); return out;
}
function runEndless(ms) {
  var st = makeEndless(0), t0 = Date.now(), n = 0, err = null;
  try { while (!st.over && Date.now() - t0 < ms && n++ < 100000) { var s = botMove(st); if (!s) break; st = s; } } catch (e) { err = String(e); }
  return { score: st.score, sets: st.sets, over: st.over, moves: st.moves, steps: n, error: err };
}
var API = { LEVELS: null, PARAMS: PARAMS, makeLevel: makeLevel, simulateLevel: simulateLevel, verifyLevels: verifyLevels, runEndless: runEndless, TUNE: TUNE, _e: { blast: blast, fire: fire, botMove: botMove, makeEndless: makeEndless } };
if (typeof module !== 'undefined') module.exports = API;
if (typeof document === 'undefined') return;

/* ---------- i18n ---------- */
var ZH = /^zh/i.test(localStorage.getItem('playmini_lang') || 'en');
var NAMES = ('First Pop|初次爆破,Sugar Sprinkle|糖粒洒落,Gumdrop Hill|软糖小丘,Lollipop Lane|棒棒糖小径,Honey Breeze|蜜糖微风,Cotton Cloud|棉花云朵,Jelly Path|果冻小路,Sweet Tumble|甜蜜翻滚,Candy Cane Gate|拐杖糖门,Meadow Finale|草甸终章,' +
 'Bubble Splash|泡泡飞溅,Crate Cove|木箱海湾,Tide Pop|潮汐爆破,Seashell Rush|贝壳冲刺,Coral Crunch|珊瑚脆响,Pearl Dive|珍珠潜水,Wave Breaker|破浪者,Anchor Drop|落锚时刻,Sunken Treasure|沉没宝藏,Bay Finale|海湾终章,' +
 'Balloon Grove|气球林,Vine Swing|藤蔓秋千,Jelly Canopy|果冻树冠,Parrot Pop|鹦鹉爆破,Mossy Maze|青苔迷宫,Fruit Frenzy|水果狂潮,Liana Leap|藤条飞跃,Wobble Woods|摇摆森林,Hidden Temple|隐秘神庙,Jungle Finale|丛林终章,' +
 'Cookie Gate|饼干城门,Crumb Court|碎屑庭院,Biscuit Bridge|饼干吊桥,Wafer Walls|威化城墙,Choco Moat|巧克力护城河,Tower Crunch|塔楼脆响,Icing Hall|糖霜大厅,Royal Sprinkles|皇家糖珠,Dungeon Dough|面团地牢,Castle Finale|城堡终章,' +
 'Rainbow Steps|彩虹台阶,Prism Climb|棱镜攀登,Cloud Ladder|云端阶梯,Spectrum Surge|光谱涌动,Skyline Blast|天际爆破,Aurora Rush|极光冲刺,Starlit Ridge|星光山脊,Glimmer Gale|闪耀疾风,Summit Sparks|山巅火花,Rainbow Peak|彩虹之巅').split(',');
API.LEVELS = NAMES.map(function (n, i) { return { L: i + 1, name: n, p: PARAMS[i + 1] }; });
var WORLDS = ['Candy Meadow|糖果草甸', 'Bubble Bay|泡泡湾', 'Jelly Jungle|果冻丛林', 'Cookie Castle|饼干城堡', 'Rainbow Peak|彩虹峰'];
var T = { back: '‹ All games|‹ 所有游戏', levels: 'Levels|关卡', endless: 'Endless|无尽模式', easy: 'Easy|简单', med: 'Medium|中等', hard: 'Hard|困难',
 moves: 'Moves|步数', score: 'Score|得分', cont: 'Continue|继续', restart: 'Restart|重新开始', toLv: 'Back to levels|返回关卡', music: 'Music|音乐', sound: 'Sound|音效', on: 'on|开', off: 'off|关',
 hammer: 'Hammer|锤子', shuf: 'Shuffle|重排', plus: '+5 Moves|+5 步数', left: 'left|剩余', sold: 'sold out|已售罄', nl: 'Next Level|下一关', retry: 'Retry|重试', replay: 'Replay|重玩', map: 'Back to Map|返回地图',
 win: 'Level Clear!|过关！', fail: 'Out of moves|步数用完', cubes: 'Cubes cleared|消除方块', coinsE: 'Coins earned|获得金币', remain: 'Remaining goals|未完成目标', paused: 'Paused|已暂停',
 need: 'Need 2+ cubes|需要 2 颗以上同色方块', noMv: 'No moves — shuffled|无可消除，已重排', locked: 'Clear the previous level first|请先通关上一关', great: 'Great!|精彩！', poor: 'Not enough coins|金币不足',
 plusNo: 'Only when 5 or fewer moves left|仅剩 5 步以内可买', badT: 'Pick a cube or crate|请选择方块或木箱', keys: 'Arrows move · Enter blast · H hammer · S shuffle · Esc pause · M mute|方向键移动 · 回车消除 · H 锤子 · S 重排 · Esc 暂停 · M 静音',
 endT: 'Endless|无尽', run: 'Run over|本局结束', best: 'Best|最佳', goalsN: 'Goal sets|完成目标组', crates: 'Crates|木箱', balloons: 'Balloons|气球', buy: 'Buy|购买' };
function t(k) { var s = T[k] || k; return s.split('|')[ZH ? 1 : 0]; }
function nm(i) { return NAMES[i - 1].split('|')[ZH ? 1 : 0]; }
function diff(L) { return L <= 10 ? ['easy', 'easy'] : L <= 30 ? ['med', 'med'] : ['hard', 'hard']; }

/* ---------- progress / audio ---------- */
var KEY = 'blast-burst.progress.v1', prog;
try { prog = JSON.parse(localStorage.getItem(KEY)); } catch (e) { prog = null; }
if (!prog || typeof prog !== 'object') prog = {};
prog = Object.assign({ unlocked: 1, stars: [], best: 0, endlessBest: 0, coins: 30, music: true, sfx: true }, prog);
while (prog.stars.length < 50) prog.stars.push(0);
function save() { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) {} }
function recordWin(L, stars, score) { prog.stars[L - 1] = Math.max(prog.stars[L - 1] || 0, stars); if (L === prog.unlocked && L < 50) prog.unlocked++; prog.best = Math.max(prog.best, score); save(); }
var AU = {}, bgm = null;
function snd(n) { if (!prog.sfx) return; try { var a = AU[n] || (AU[n] = new Audio('/shared/audio/' + n)), c = a.cloneNode(); c.volume = 0.7; var p = c.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
function bgmSync() { try { if (!bgm) { bgm = new Audio('/shared/audio/bgm.mp3'); bgm.loop = true; bgm.volume = 0.35; } if (prog.music) { var p = bgm.play(); if (p && p.catch) p.catch(function () {}); } else bgm.pause(); } catch (e) {} }
var started = false;
document.addEventListener('pointerdown', function () { if (!started) { started = true; bgmSync(); } }, { once: true });

/* ---------- DOM ---------- */
var IMG = 'images/', $ = function (i) { return document.getElementById(i); };
var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var map = $('bbMap'), G = $('bbGame'), retries = {};
document.querySelectorAll('[data-i]').forEach(function (e) { e.textContent = t(e.getAttribute('data-i')); });
function coinsUp() { document.querySelectorAll('.bb-coinv').forEach(function (e) { e.textContent = prog.coins; }); }
function toast(s) { var e = $('bbToast') || $('bbToast0'); if (!e) return; var o = $('bbToast0'); if (o && o !== e) o.classList.remove('on'); e.textContent = s; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { var a = $('bbToast'), b = $('bbToast0'); if (a) a.classList.remove('on'); if (b) b.classList.remove('on'); }, 1500); }
function lockUntil(ov) { ov._t = Date.now(); }
function onBtn(el, fn) { el.addEventListener('click', function (e) { var ov = el.closest('.bb-ov'); if (ov && Date.now() - ov._t < 250) return; snd('ui_tap.mp3'); fn(e); }); }

function renderMap() {
  var h = '';
  for (var w = 0; w < 5; w++) {
    h += '<h2 class="bb-sec">' + WORLDS[w].split('|')[ZH ? 1 : 0] + '</h2><div class="bb-lv">';
    for (var i = 1; i <= 10; i++) { var L = w * 10 + i, d = diff(L), lk = L > prog.unlocked, s = prog.stars[L - 1] || 0;
      h += '<div class="bb-card ' + d[0] + (lk ? ' lk' : '') + '" data-l="' + L + '"><b>' + (lk ? '🔒' : L) + '</b><small>' + nm(L) + '</small><span>' + (lk ? '' : '★'.repeat(s) + '<i>' + '★'.repeat(3 - s) + '</i>') + '</span><em>' + t(d[0]) + '</em></div>'; }
    h += '</div>';
  }
  var eOk = prog.stars[49] > 0 || prog.unlocked > 50; /* cloud: cleared L50 on another device also unlocks endless */
  $('bbList').innerHTML = h + '<button class="bb-btn bb-pri" id="bbEnd0"' + (eOk ? '' : ' disabled') + '>' + (eOk ? '' : '🔒 ') + t('endless') + ' · ' + t('best') + ' ' + prog.endlessBest + '</button>';
  $('bbList').querySelectorAll('.bb-card').forEach(function (c) { c.onclick = function () { var L = +c.dataset.l; if (L > prog.unlocked) { toast(t('locked')); return; } snd('ui_tap.mp3'); start(L); }; });
  $('bbEnd0').onclick = function () { snd('ui_tap.mp3'); start(0); };
  coinsUp();
}

var st, els = {}, cs = 40, ts = 37, busy = false, paused = false, hamArmed = false, down = null, dgroup = null, cur = { r: 4, c: 4 }, lockT = 0, board;
function show(map_) { map.hidden = !map_; G.hidden = map_; if (map_) { renderMap(); window.scrollTo(0, 0); } }
function build() {
  G.innerHTML = '<div class="bb-hud"><div class="bb-r1"><button class="bb-ib" id="bbPause">❚❚</button><div class="bb-ttl" id="bbTtl"></div><div class="bb-coin"><img src="' + IMG + 'icon-coin.webp" alt=""><b class="bb-coinv"></b></div></div>' +
   '<div class="bb-r2"><div class="bb-mv"><small>' + t('moves') + '</small><b id="bbMv"></b></div><div class="bb-goals" id="bbGoals"></div><div class="bb-sc"><small>' + t('score') + '</small><b id="bbSc"></b></div></div></div>' +
   '<div class="bb-bwrap"><div class="bb-boardw"><div id="bbBoard" class="bb-board"></div></div></div><div class="bb-tools" id="bbTools"></div><div class="bb-keys">' + t('keys') + '</div><div class="bb-toast" id="bbToast"></div>' +
   '<div class="bb-ov" id="bbPauseM" hidden><div class="bb-pan"><h2>' + t('paused') + '</h2><button class="bb-btn bb-pri" id="pC">' + t('cont') + '</button><button class="bb-btn bb-sec" id="pR">' + t('restart') + '</button><button class="bb-btn bb-sec" id="pB">' + t('toLv') + '</button><div class="bb-row"><button class="bb-btn bb-sec" id="pM"></button><button class="bb-btn bb-sec" id="pS"></button></div></div></div><div class="bb-ov" id="bbEndM" hidden></div>';
  board = $('bbBoard');
  onBtn($('pC'), resume); onBtn($('pR'), function () { $('bbPauseM').hidden = true; paused = false; restart(); }); onBtn($('pB'), toMap);
  onBtn($('pM'), function () { prog.music = !prog.music; save(); bgmSync(); pm(); }); onBtn($('pS'), function () { prog.sfx = !prog.sfx; save(); pm(); });
  $('bbPause').addEventListener('click', function () { snd('ui_tap.mp3'); openPause(); });
  board.addEventListener('pointerdown', pdown); board.addEventListener('pointerup', pup);
  board.addEventListener('pointercancel', clr); board.addEventListener('pointerleave', function () { if (!hamArmed) clr(); });
  coinsUp();
}
function pm() { $('pM').textContent = '♪ ' + t('music') + ' ' + t(prog.music ? 'on' : 'off'); $('pS').textContent = '🔊 ' + t('sound') + ' ' + t(prog.sfx ? 'on' : 'off'); }
function layout() {
  if (!board) return; var W = G.clientWidth - 24, H = G.clientHeight - 128 - 96 - 26 - 20;
  cs = Math.max(20, Math.floor(Math.min(W / 9, H / 9))); ts = Math.round(cs * 0.92);
  board.style.width = board.style.height = cs * 9 + 'px'; board.style.setProperty('--cs', cs + 'px');
  Object.keys(els).forEach(function (id) { var e = els[id]; e.style.width = e.style.height = ts + 'px'; e.style.top = px(e._r) + 'px'; e.style.left = px(e._c) + 'px'; });
}
window.addEventListener('resize', layout);
function px(v) { return v * cs + (cs - ts) / 2; }
function srcOf(x) { return IMG + (x.t === 'c' ? 'cube-' + CN[x.k] : x.t === 'r' ? 'booster-rocket' : x.t === 'b' ? 'booster-bomb' : x.t === 'd' ? 'booster-disco' : x.t === 'x' ? 'obstacle-crate' : 'obstacle-balloon') + '.webp'; }
function place(e, r, c) { e._r = r; e._c = c; e.style.top = px(r) + 'px'; e.style.left = px(c) + 'px'; }
function sync() {
  var nw = {}, seen = {}, r, c, x, e;
  for (c = 0; c < 9; c++) for (r = 0; r < 9; r++) { x = st.g[r][c]; if (!x) continue; seen[x.id] = 1; if (!els[x.id] && !x.fresh) nw[c] = (nw[c] || 0) + 1; }
  for (c = 0; c < 9; c++) for (r = 0; r < 9; r++) { x = st.g[r][c]; if (!x || els[x.id]) continue;
    e = document.createElement('div'); e.className = 'bb-t'; e.innerHTML = '<img alt="" draggable="false">'; e.style.width = e.style.height = ts + 'px';
    if (x.fresh) { place(e, r, c); e.classList.add('born'); } else place(e, r - (nw[c] || 0), c);
    board.appendChild(e); els[x.id] = e; x.fresh = 0; }
  void board.offsetWidth;
  for (c = 0; c < 9; c++) for (r = 0; r < 9; r++) { x = st.g[r][c]; if (!x) continue; e = els[x.id]; var s = srcOf(x);
    if (e.dataset.s !== s) { e.dataset.s = s; e.firstChild.src = s; } e.classList.toggle('cr', x.t === 'x' && x.h === 1); e.classList.toggle('booster', isBoost(x)); place(e, r, c); }
  Object.keys(els).forEach(function (id) { if (!seen[id]) pop(id); });
}
function pop(id) {
  var e = els[id]; delete els[id]; if (!e) return; if (RM) { e.remove(); return; }
  e.classList.add('pop'); var cx = e._c * cs + cs / 2, cy = e._r * cs + cs / 2;
  for (var i = 0; i < 5; i++) { var s = document.createElement('span'); s.className = 'bb-sp'; s.style.left = cx + 'px'; s.style.top = cy + 'px'; var a = Math.random() * 6.28, d = cs * (0.5 + Math.random() * 0.5);
    s.style.setProperty('--dx', Math.cos(a) * d + 'px'); s.style.setProperty('--dy', Math.sin(a) * d + 'px'); board.appendChild(s); setTimeout(function (q) { q.remove(); }, 480, s); }
  setTimeout(function () { e.remove(); }, 260);
}
function flash(cells) { if (RM) return; cells.forEach(function (p) { var f = document.createElement('div'); f.className = 'bb-fl'; f.style.cssText = 'left:' + p[1] * cs + 'px;top:' + p[0] * cs + 'px;width:' + cs + 'px;height:' + cs + 'px'; board.appendChild(f); setTimeout(function () { f.remove(); }, 420); }); }
function popup(txt, r, c, big) { var p = document.createElement('div'); p.className = 'bb-pu' + (big ? ' big' : ''); p.textContent = txt; p.style.left = c * cs + cs / 2 + 'px'; p.style.top = r * cs + 'px'; board.appendChild(p); setTimeout(function () { p.remove(); }, 900); }
function hud() {
  $('bbTtl').textContent = st.endless ? t('endT') : 'L' + st.L + ' · ' + nm(st.L);
  var m = $('bbMv'); m.textContent = st.moves; m.parentNode.classList.toggle('low', st.moves <= 5);
  $('bbSc').textContent = st.score; var h = '';
  st.goals.forEach(function (g) { var d = g.h >= g.n; h += '<div class="bb-chip' + (d ? ' ok' : '') + '"><img src="' + IMG + 'cube-' + CN[g.k] + '.webp" alt=""><b>' + (d ? '✓' : g.h + '/' + g.n) + '</b></div>'; });
  if (st.cr) { var dc = st.crL <= 0; h += '<div class="bb-chip' + (dc ? ' ok' : '') + '"><img src="' + IMG + 'obstacle-crate.webp" alt=""><b>' + (dc ? '✓' : (st.cr - st.crL) + '/' + st.cr) + '</b></div>'; }
  if (st.bl) { var db = st.blL <= 0; h += '<div class="bb-chip' + (db ? ' ok' : '') + '"><img src="' + IMG + 'obstacle-balloon.webp" alt=""><b>' + (db ? '✓' : (st.bl - st.blL) + '/' + st.bl) + '</b></div>'; }
  $('bbGoals').innerHTML = h; coinsUp(); tools();
}
var TOOLS = [['hammer', 'icon-hammer.webp', 25], ['shuf', 'icon-shuffle.webp', 15], ['plus', 'icon-coin.webp', 40]];
function tools() {
  $('bbTools').innerHTML = TOOLS.map(function (x, i) { var dis = prog.coins < x[2] || (i === 2 && (st.moves > 5 || st.bought >= 2)), sub = i === 2 ? (st.bought >= 2 ? t('sold') : '×' + (2 - st.bought) + ' ' + t('left')) : '';
    return '<button class="bb-tool' + (dis ? ' dis' : '') + (i === 0 && hamArmed ? ' arm' : '') + '" data-i="' + i + '"><img src="' + IMG + x[1] + '" alt=""><span>' + t(x[0]) + '</span><small>' + sub + '</small><b class="pr">' + x[2] + '</b></button>'; }).join('');
  $('bbTools').querySelectorAll('.bb-tool').forEach(function (b) { b.onclick = function () { buy(+b.dataset.i); }; });
}
function buy(i) {
  if (!ok()) return; var p = TOOLS[i][2];
  if (i === 0) { if (hamArmed) { hamArmed = false; prog.coins += p; save(); board.classList.remove('ham'); hud(); return; } if (prog.coins < p) { toast(t('poor')); snd('match_fail.mp3'); return; } prog.coins -= p; save(); hamArmed = true; board.classList.add('ham'); snd('ui_tap.mp3'); hud(); return; }
  if (prog.coins < p) { toast(t('poor')); snd('match_fail.mp3'); return; }
  if (i === 1) { prog.coins -= p; save(); shuffle(st); snd('shuffle.mp3'); sync(); hud(); return; }
  if (st.moves > 5 || st.bought >= 2) { toast(t('plusNo')); return; } prog.coins -= p; save(); st.moves += 5; st.bought++; snd('ui_tap.mp3'); hud();
}
function ok() { return st && !busy && !paused && !st.won && !st.over && !G.hidden && Date.now() > lockT; }
function cellAt(e) { var b = board.getBoundingClientRect(), c = Math.floor((e.clientX - b.left) / cs), r = Math.floor((e.clientY - b.top) / cs); return r >= 0 && c >= 0 && r < 9 && c < 9 ? { r: r, c: c } : null; }
function mark(cells, on) { cells.forEach(function (p) { var x = st.g[p[0]][p[1]]; if (x && els[x.id]) els[x.id].classList.toggle('hl', on); }); }
function clr() { if (dgroup) mark(dgroup, false); down = dgroup = null; }
function pdown(e) {
  if (!ok()) return; var p = cellAt(e); if (!p) return; clr(); down = p; var x = st.g[p.r][p.c]; if (!x) return;
  dgroup = hamArmed ? [[p.r, p.c]] : isCube(x) ? group(st, p.r, p.c) : isBoost(x) ? [[p.r, p.c]] : []; if (dgroup.length < 2 && isCube(x) && !hamArmed) dgroup = [[p.r, p.c]]; mark(dgroup, true);
}
function pup(e) { var p = cellAt(e), d = down; clr(); if (!d || !p || !ok()) return; var inSame = p.r === d.r && p.c === d.c; if (!inSame) { var g = isCube(st.g[d.r][d.c]) ? group(st, d.r, d.c) : []; inSame = g.some(function (q) { return q[0] === p.r && q[1] === p.c; }); } if (inSame) act(d.r, d.c); }
function act(r, c) {
  var x = st.g[r][c], fx; cur = { r: r, c: c };
  if (hamArmed) { fx = hammer(st, r, c); hamArmed = false; board.classList.remove('ham'); if (!fx) { prog.coins += 25; save(); toast(t('badT')); hud(); return; } snd('match_success.mp3'); return after(fx); }
  if (!x) return;
  if (isCube(x)) { fx = blast(st, r, c); if (!fx) { var e = els[x.id]; if (e && !RM) { e.classList.add('shake'); setTimeout(function () { e.classList.remove('shake'); }, 300); } snd('match_fail.mp3'); toast(t('need')); return; } snd('match_success.mp3'); }
  else if (isBoost(x)) { var zone = []; fx = fire(st, r, c); snd('combo.mp3'); }
  else return; after(fx);
}
function after(fx) {
  busy = true; if (fx.zone && fx.zone.length) flash(fx.zone);
  if (fx.fired) fx.fired.forEach(function (b) { flash([[b.r, b.c]]); });
  sync(); hud(); var cr = fx.cr || [4, 4]; var pts = fx.cubes * 10 + fx.crate * 50 + fx.ball * 50; if (pts) popup('+' + pts, cr[0], cr[1], pts >= 100);
  if (fx.big) { snd('combo.mp3'); var gb = document.createElement('div'); gb.className = 'bb-great'; gb.textContent = t('great'); G.appendChild(gb); setTimeout(function () { gb.remove(); }, 1000); }
  if (fx.ball) snd('combo.mp3'); if (fx.shuffled) { toast(t('noMv')); snd('shuffle.mp3'); }
  setTimeout(function () { busy = false; if (st.won) win(); else if (st.over) fail(); }, RM ? 0 : 380);
}
function endPanel(html) { var o = $('bbEndM'); o.innerHTML = '<div class="bb-pan">' + html + '</div>'; o.hidden = false; lockUntil(o); }
function chips() { return st.goals.map(function (g) { return '<span class="bb-chip ok sm"><img src="' + IMG + 'cube-' + CN[g.k] + '.webp" alt=""><b>' + Math.min(g.h, g.n) + '/' + g.n + '</b></span>'; }).join(''); }
function win() {
  var L = st.L, earn = 10 + L + 10 * st.stars; recordWin(L, st.stars, st.score);
  if (window.PlayMiniProgress) PlayMiniProgress.reportLevel('blast-burst', L); /* cross-device: level just cleared, 1-based */
  prog.coins += earn; save(); coinsUp(); snd('settle.mp3');
  endPanel('<h2>' + t('win') + '</h2><div class="bb-stars">' + [1, 2, 3].map(function (i) { return '<img src="' + IMG + 'icon-star.webp" class="bb-star' + (i <= st.stars ? '' : ' off') + '" style="animation-delay:' + i * 300 + 'ms" alt="">'; }).join('') + '</div><div class="bb-gl">' + chips() + '</div>' +
   '<p>' + t('cubes') + ': <b>' + st.cleared + '</b></p><p>' + t('score') + ': <b>' + st.score + '</b></p><p>' + t('coinsE') + ': <b>+' + earn + '</b></p>' +
   (L < 50 ? '<button class="bb-btn bb-pri" id="eN">' + t('nl') + '</button>' : '') + '<div class="bb-row"><button class="bb-btn bb-sec" id="eR">' + t('replay') + '</button><button class="bb-btn bb-sec" id="eM">' + t('map') + '</button></div>');
  for (var i = 1; i <= st.stars; i++) setTimeout(function () { snd('settle.mp3'); }, i * 300);
  if ($('eN')) onBtn($('eN'), function () { start(L + 1); }); onBtn($('eR'), function () { retries[L] = (retries[L] || 0) + 1; start(L); }); onBtn($('eM'), toMap);
}
function fail() {
  snd('match_fail.mp3'); var L = st.L;
  if (st.endless) { prog.endlessBest = Math.max(prog.endlessBest, st.score); save(); endPanel('<h2>' + t('run') + '</h2><p>' + t('score') + ': <b>' + st.score + '</b></p><p>' + t('goalsN') + ': <b>' + st.sets + '</b></p><p>' + t('best') + ': <b>' + prog.endlessBest + '</b></p><button class="bb-btn bb-pri" id="eR">' + t('retry') + '</button><button class="bb-btn bb-sec" id="eM">' + t('map') + '</button>'); onBtn($('eR'), function () { start(0); }); onBtn($('eM'), toMap); return; }
  var rem = st.goals.map(function (g) { return '<span class="bb-chip sm"><img src="' + IMG + 'cube-' + CN[g.k] + '.webp" alt=""><b>' + Math.max(0, g.n - g.h) + '</b></span>'; }).join('');
  if (st.crL > 0) rem += '<span class="bb-chip sm"><img src="' + IMG + 'obstacle-crate.webp" alt=""><b>' + st.crL + '</b></span>'; if (st.blL > 0) rem += '<span class="bb-chip sm"><img src="' + IMG + 'obstacle-balloon.webp" alt=""><b>' + st.blL + '</b></span>';
  endPanel('<h2>' + t('fail') + '</h2><p>' + t('remain') + '</p><div class="bb-gl">' + rem + '</div><button class="bb-btn bb-pri" id="eR">' + t('retry') + '</button><button class="bb-btn bb-sec" id="eM">' + t('map') + '</button>');
  onBtn($('eR'), function () { retries[L] = (retries[L] || 0) + 1; start(L); }); onBtn($('eM'), toMap);
}
var curL = 1;
function start(L) {
  curL = L; show(false); build(); els = {}; busy = paused = hamArmed = false; down = dgroup = null; lockT = Date.now() + 250;
  st = L === 0 ? makeEndless(retries[0] || 0) : makeLevel(L, retries[L] || 0); if (L === 0) retries[0] = (retries[0] || 0) + 1; pm(); layout(); sync(); hud(); cur = { r: 4, c: 4 }; curMark();
}
function restart() { retries[curL] = (retries[curL] || 0) + 1; start(curL); }
function toMap() { $('bbEndM') && ($('bbEndM').hidden = true); st = null; snd('ui_back.mp3'); show(true); }
function openPause() { if (!st || st.won || st.over || paused) return; paused = true; var o = $('bbPauseM'); o.hidden = false; lockUntil(o); lockT = Date.now() + 250; pm(); }
function resume() { paused = false; $('bbPauseM').hidden = true; lockT = Date.now() + 250; }
function curMark() { var o = document.querySelector('.bb-cur'); if (o) o.remove(); if (!board) return; var d = document.createElement('div'); d.className = 'bb-cur'; d.style.cssText = 'left:' + cur.c * cs + 'px;top:' + cur.r * cs + 'px;width:' + cs + 'px;height:' + cs + 'px'; board.appendChild(d); }
document.addEventListener('keydown', function (e) {
  if (G.hidden || !st || st.won || st.over) return; var k = e.key;
  if (k === 'Escape') { e.preventDefault(); if (paused) resume(); else openPause(); return; }
  if (paused) return; if (k === 'm' || k === 'M') { prog.sfx = prog.music = !prog.music; save(); bgmSync(); return; }
  if (!ok()) return;
  if (k === 'ArrowLeft' && cur.c > 0) cur.c--; else if (k === 'ArrowRight' && cur.c < 8) cur.c++; else if (k === 'ArrowUp' && cur.r > 0) cur.r--; else if (k === 'ArrowDown' && cur.r < 8) cur.r++;
  else if (k === 'Enter' || k === ' ') { e.preventDefault(); act(cur.r, cur.c); } else if (k === 'h' || k === 'H') buy(0); else if (k === 's' || k === 'S') buy(1); else return;
  e.preventDefault(); curMark();
});
var dragT = 0; document.addEventListener('pointermove', function (e) { if (e.buttons && down) { /* drag */ } });
document.addEventListener('click', function (e) { if (Date.now() < dragT) { e.stopPropagation(); e.preventDefault(); } }, true);
window.__blastBurst = API; window.__bbGame = { get st() { return st; }, start: start, act: act };
/* cross-device progress: merge server max level, async, never blocks startup.
   Server stores the highest level CLEARED; local prog.unlocked is the next
   playable level, so cloud unlock = max_level + 1 (capped at 51 = all clear).
   Not logged in / failed: promise resolves {ok:false} or rejects -> local only. */
if (window.PlayMiniProgress) {
  PlayMiniProgress.getLevel('blast-burst').then(function (r) {
    if (!r || !r.ok || typeof r.max_level !== 'number') return;
    var u = Math.min(r.max_level + 1, 51);
    if (u > prog.unlocked) { prog.unlocked = u; save(); if (G.hidden) renderMap(); }
  }).catch(function () {});
}
show(true);
if (location.search.indexOf('selftest=1') >= 0) verifyLevels();
})();
