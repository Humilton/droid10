(function () {
'use strict';
const G = typeof window !== 'undefined' ? window : globalThis;
const DOM = typeof document !== 'undefined';
const MEM = {};
const LS = (function () { try { if (typeof localStorage !== 'undefined') return localStorage; } catch (e) {} return { getItem: k => MEM[k] || null, setItem: (k, v) => { MEM[k] = v; } }; })();

/* ---------------- i18n ---------------- */
const NM = [["First Bell","初铃"],["Three Cups","三盅"],["Watch Closely","盯紧它"],["Slow Swap","缓换"],["Wooden Tray","木案"],["Steady Gaze","目不转睛"],["Dusk","暮色"],["Eaves' End","檐尽"],["Four Cups","四盅"],["Quick Hands","快手"],["Night Deep","夜深"],["Bell Tolls","铃响"],["False Cup","假盅"],["Second Look","再看一眼"],["Lamplight","灯火"],["Midnight","子夜"],["Five Cups","五盅"],["Cross Step","交叉步"],["Fastest","疾速"],["Last Bell","末铃"],["Don't Blink","别眨眼"],["Finale","终场"],["Encore","再演一场"],["Cup Master","盅王"]];
const GN = [["Under the Eaves","檐下"],["Night Play","夜戏"],["Finale","终场"]];
const DIF = [["Easy","简单"],["Medium","中等"],["Hard","困难"]];
const TX = {
  back:['All games','所有游戏'], title:['Three Cups','盅里'], sub:['Follow the bronze bell','跟住那只铜铃'],
  endless:['Endless','无尽模式'], cont:['Continue','继续'], restart:['Restart','重新开始'], levels:['Back to levels','返回关卡'],
  next:['Next Level','下一关'], retry:['Retry','重试'], music:['Music','音乐'], sound:['Sound','音效'], on:['On','开'], off:['Off','关'],
  round:['Round','回合'], score:['Score','得分'], streak:['Streak','连击'], coins:['Coins','金币'], lives:['Lives','生命'],
  paused:['Paused','已暂停'], win:['Level clear!','过关！'], fail:['Level failed','挑战失败'], over:['Run over','本轮结束'],
  locked:['Clear the previous level first','请先通关上一关'], lockedE:['Clear level 24 to unlock Endless','通关第 24 关后解锁无尽模式'],
  watch:['Watch the bell','看好铃铛'], pick:['Pick the cup','选出有铃的盅'], bonus:['Life bonus','生命奖励'], best:['Best','最高'],
  keys:['Keys 1–6 pick · ←/→ move · Space/Enter confirm · R retry · Esc map · M mute','按键 1–6 选盅 · ←/→ 移动 · 空格/回车 确认 · R 重试 · Esc 返回 · M 静音'],
  g1:['The night play begins.','夜戏开场。'], g2:['The finale — one bell, five cups.','终场：一铃五盅。'], go:['Continue','继续'],
  rewards:['Coins earned','获得金币'], run:['Cups cleared','答对回合']
};

/* ---------------- levels ---------------- */
const LEVELS = NM.map((nm, i) => {
  const n = i + 1, L = { n, name: nm, group: Math.floor(i / 8), cups: n <= 8 ? 3 : n <= 16 ? 4 : 5,
    rounds: Math.min(20, 8 + Math.floor(n * 0.5)), base: n <= 8 ? 420 : n <= 16 ? 300 : 200,
    s0: 2 + Math.floor(n / 4), cap: 6 + Math.floor(n / 2), fake: n >= 13, cross: n >= 17 };
  L.fakeRounds = []; if (L.fake) for (let r = 0; r < L.rounds; r++) if ((r + 1) % 3 === 0) L.fakeRounds.push(r);
  return L;
});
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function genSteps(c, k, cross, rng) {
  const out = [];
  for (let i = 0; i < k; i++) {
    if (cross && c >= 4 && i % 3 === 2) {
      const pool = [...Array(c).keys()], q = [];
      while (q.length < 4) q.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
      q.sort((x, y) => x - y); out.push([[q[0], q[2]], [q[1], q[3]]]); // two disjoint, interleaved pairs = cross through each other
    } else { const a = Math.floor(rng() * c); let b = Math.floor(rng() * (c - 1)); if (b >= a) b++; out.push([[a, b]]); }
  }
  return out;
}
function makeSwaps(lv, r, seed) {
  const L = typeof lv === 'number' ? LEVELS[lv - 1] : lv;
  return genSteps(L.cups, Math.min(L.s0 + r, L.cap), L.cross, mulberry32((seed + r * 7919) >>> 0));
}
function track(pos, steps) { steps.forEach(st => st.forEach(([a, b]) => { if (pos === a) pos = b; else if (pos === b) pos = a; })); return pos; }

/* ---------------- progress ---------------- */
const KEY = 'threecups.progress.v1';
let P = { unlocked: 1, stars: Array(24).fill(0), best: 0, endlessBest: 0, bestStreak: 0, coins: 0, music: true, sfx: true };
try { const o = JSON.parse(LS.getItem(KEY) || 'null'); if (o) { P = Object.assign(P, o); if (!Array.isArray(P.stars)) P.stars = []; while (P.stars.length < 24) P.stars.push(0); } } catch (e) {}
const save = () => { try { LS.setItem(KEY, JSON.stringify(P)); } catch (e) {} };
function recordWin(n, stars, score, coins) {
  P.stars[n - 1] = Math.max(P.stars[n - 1] || 0, stars); if (n === P.unlocked) P.unlocked++;
  P.best = Math.max(P.best, score); P.coins += coins; save();
  if (G.PlayMiniProgress) G.PlayMiniProgress.reportLevel('three-cups', n);
}

/* ---------------- core (shared by UI and bot) ---------------- */
const S = {}, fails = {};
const mult = s => s >= 5 ? 3 : s === 4 ? 2 : s === 3 ? 1.5 : s === 2 ? 1.2 : 1;
function start(mode, n, seed) {
  const L = mode === 'endless' ? null : LEVELS[n - 1];
  Object.assign(S, { mode, n, L, seed: seed == null ? Date.now() : seed, r: 0, mist: 0, score: 0, streak: 0, bestStreak: 0, over: false,
    bellPos: 0, rounds: mode === 'endless' ? Infinity : L.rounds, slow: mode === 'lvl' && (fails[n] || 0) >= 2 });
}
function params(r) {
  if (S.mode === 'endless') { const c = Math.min(6, 3 + Math.floor(r / 5)); return { lv: { cups: c, s0: 8, cap: 18, cross: true }, ms: Math.max(150, 200 * Math.pow(0.97, r)), fake: (r + 1) % 3 === 0 }; }
  return { lv: S.L, ms: Math.max(150, S.L.base * Math.pow(0.96, r)), fake: S.L.fake && (r + 1) % 3 === 0 };
}
function nextRound() {
  const r = S.r, p = params(r), c = p.lv.cups, rb = mulberry32((S.seed * 31 + r) >>> 0);
  const bell = Math.floor(rb() * c), steps = makeSwaps(p.lv, r, S.seed);
  S.bellPos = track(bell, steps);
  return { r, cups: c, bell, steps, ms: Math.max(150, p.ms * (S.slow ? 1.15 : 1)), gap: p.fake ? Math.floor(rb() * (c - 1)) : null, total: S.rounds };
}
function judge(i) {
  if (S.over) return null;
  const ok = i === S.bellPos, res = { ok, gain: 0, end: false, win: false, fail: false, stars: 0, coins: 0, bonus: 0 };
  if (ok) { S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak); res.gain = Math.round(100 * mult(S.streak)); S.score += res.gain; S.slow = false; }
  else { S.mist++; S.streak = 0; }
  S.r++;
  if (S.mode === 'lvl') {
    if (S.r >= S.rounds) { S.over = true; res.end = true; if (ok) res.win = true; else res.fail = true; }
    else if (S.mist >= 3) { S.over = true; res.end = true; res.fail = true; }
    if (res.win) {
      res.bonus = 150 * (3 - S.mist); S.score += res.bonus; res.stars = S.mist === 0 ? 3 : S.mist === 1 ? 2 : 1; res.coins = res.stars * 10 + 5;
      recordWin(S.n, res.stars, S.score, res.coins); fails[S.n] = 0;
    } else if (res.fail) fails[S.n] = (fails[S.n] || 0) + 1;
  } else if (S.mist >= 3) {
    S.over = true; res.end = true; res.fail = true; P.endlessBest = Math.max(P.endlessBest, S.score); P.bestStreak = Math.max(P.bestStreak, S.bestStreak); save();
  }
  return res;
}

/* ---------------- verification ---------------- */
function simulatePerfectPlay(n) {
  const L = LEVELS[n - 1], err = [], cups = n <= 8 ? 3 : n <= 16 ? 4 : 5, rounds = Math.min(20, 8 + Math.floor(n * 0.5)), base = n <= 8 ? 420 : n <= 16 ? 300 : 200, seed = n * 1009 + 17;
  if (L.cups !== cups) err.push('cups'); if (L.rounds !== rounds) err.push('rounds'); if (L.base !== base) err.push('base');
  let won = 0;
  for (let r = 0; r < rounds; r++) {
    const steps = makeSwaps(n, r, seed), want = Math.min(2 + Math.floor(n / 4) + r, 6 + Math.floor(n / 2));
    if (steps.length !== want) err.push('swapcount r' + r);
    if (Math.max(150, base * Math.pow(0.96, r)) < 150) err.push('speed floor');
    const rb = mulberry32((seed * 31 + r) >>> 0), bell = Math.floor(rb() * cups), arr = [...Array(cups).keys()];
    steps.forEach((st, i) => {
      if (st.length !== (n >= 17 && i % 3 === 2 ? 2 : 1)) err.push('cross r' + r + ' s' + i);
      const used = new Set();
      st.forEach(([a, b]) => { if (a === b || a < 0 || b < 0 || a >= cups || b >= cups || used.has(a) || used.has(b)) err.push('pair'); used.add(a); used.add(b); const t = arr[a]; arr[a] = arr[b]; arr[b] = t; });
    });
    if (arr.indexOf(bell) !== track(bell, steps)) err.push('tracker r' + r); else won++;
    if (n >= 13 && (r + 1) % 3 === 0) { const g = Math.floor(rb() * (cups - 1)); if (g < 0 || g > cups - 2) err.push('gap'); for (let s = 0; s < cups; s++) if (Math.abs(g + 1 - (s + 0.5)) < 0.5) err.push('fake overlaps slot ' + s); }
  }
  return { level: n, ok: !err.length, rounds, won, errors: err };
}
function verifyLevels() {
  const out = []; let pass = 0;
  for (let n = 1; n <= 24; n++) { const r = simulatePerfectPlay(n); out.push(r); if (r.ok) pass++; console.log('SELFTEST L' + n + ' ' + (r.ok ? 'PASS' : 'FAIL ' + r.errors.join(','))); }
  console.log('SELFTEST SUMMARY ' + pass + '/24 PASS'); return out;
}
function botPlay(t, seed, max) {
  start(t === 'endless' ? 'endless' : 'lvl', t, seed); let n = 0, okc = 0, res = {};
  while (!S.over && (!max || n < max)) { const p = nextRound(); res = judge(track(p.bell, p.steps)); n++; if (res.ok) okc++; }
  return { target: t, rounds: n, correct: okc, won: !!res.win, stars: res.stars || 0, score: S.score, mistakes: S.mist, bestStreak: S.bestStreak };
}
const API = { LEVELS, makeSwaps, simulatePerfectPlay, verifyLevels, botPlay, Core: { S, start, nextRound, judge }, progress: () => P };
G.__threeCups = API;
if (typeof module !== 'undefined' && module.exports) module.exports = API;
if (!DOM) return;

/* ================= UI ================= */
const LI = LS.getItem('playmini_lang') === 'zh' ? 1 : 0;
const $ = id => document.getElementById(id), tr = k => TX[k][LI];
const RM = !!(G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches);
document.documentElement.lang = LI ? 'zh' : 'en'; document.title = 'Three Cups – PlayMini';
const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2l3 7 7.5.6-5.7 4.9 1.8 7.4L12 17.8l-6.6 4.1 1.8-7.4L1.5 9.6 9 9z"/></svg>';
const LOCK = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
const CUP = '<svg viewBox="0 0 60 64" width="100%" height="100%"><path d="M22 7H38C44 20 49 38 50 54Q50.5 60 45 60H15Q9.5 60 10 54C11 38 16 20 22 7Z" fill="url(#tcg)"/><path d="M18 22L26 32L23 44M36 18L31 30L38 42M44 28L38 40L43 50M26 32L30 36M31 30L27 34" stroke="#6E9B8A" stroke-opacity=".35" stroke-width=".7" fill="none" stroke-linecap="round"/><ellipse cx="24" cy="28" rx="5" ry="13" fill="#FFFFFF" opacity=".38" transform="rotate(-14 24 28)"/><ellipse cx="41" cy="17" rx="2.5" ry="4" fill="#FFFFFF" opacity=".25"/><path d="M10 54H50Q50.5 60 45 60H15Q9.5 60 10 54Z" fill="url(#tcgold)"/><rect x="20" y="4" width="20" height="5" rx="2.5" fill="url(#tcgold)"/><rect x="20" y="9" width="20" height="1" fill="#A87B1F" opacity=".6"/></svg>';
function bellSVG(s) {
  const d = s >= 3, dome = 'M7 34Q7 12 20 11Q33 12 33 34L37 38H3Z';
  return '<svg viewBox="0 0 40 46" width="100%" height="100%"><circle cx="20" cy="5" r="3.5" fill="none" stroke="#8A5A3B" stroke-width="1.6"/><path d="' + dome + '" fill="#A27B4C" stroke="#6B4A2E"/>' +
    (d ? '' : '<path d="M11 32Q11 18 17 14" fill="none" stroke="#B9A794" stroke-width="2" opacity=".7"/>') + '<circle cx="20" cy="41" r="3.2" fill="#8A5A3B"/>' +
    (s >= 1 && !d ? '<path d="M21 12L18 20L22 26" fill="none" stroke="#1C1714" stroke-width=".8"/>' : '') +
    (s >= 2 && !d ? '<path d="M27 17L29 25L25 32" fill="none" stroke="#1C1714" stroke-width=".8"/>' : '') +
    (d ? '<path d="' + dome + '" fill="#4A5568" opacity=".55"/>' : '') + '</svg>';
}
const starsHTML = (n, big) => '<span class="tc-stars' + (big ? ' big' : '') + '">' + [0, 1, 2].map(k => '<i class="' + (k < n ? 'on' : '') + '">' + STAR + '</i>').join('') + '</span>';

/* audio */
const AU = { tap: 'ui_tap.mp3', back: 'ui_back.mp3', sel: 'tile_select.mp3', swap: 'shuffle.mp3', ok: 'match_success.mp3', bad: 'match_fail.mp3', combo: 'combo.mp3', settle: 'settle.mp3' };
function sfx(k, v) { if (!P.sfx) return; try { const a = new Audio('/shared/audio/' + AU[k]); a.volume = v || 0.6; a.play().catch(() => {}); } catch (e) {} }
const bg = new Audio('/shared/audio/bgm.mp3'); bg.loop = true; bg.volume = 0.3; let gest = false;
function music() { if (!gest) return; if (P.music) bg.play().catch(() => {}); else bg.pause(); }
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { if (!gest) { gest = true; music(); } }, { once: true }));

/* static text */
document.querySelectorAll('.tc-back span').forEach(e => e.textContent = tr('back'));
$('tc-game').innerHTML = '<div class="tc-stage" id="tc-stage"><div class="tc-eaves"></div>' +
  '<svg class="tc-bamboo" viewBox="0 0 560 300" preserveAspectRatio="none"><g fill="#4A5568" opacity=".16" filter="url(#tcBlur)"><rect x="60" y="0" width="14" height="300"/><rect x="200" y="0" width="10" height="300"/><rect x="430" y="0" width="16" height="300"/><ellipse cx="120" cy="90" rx="46" ry="9" transform="rotate(-24 120 90)"/><ellipse cx="270" cy="150" rx="40" ry="8" transform="rotate(20 270 150)"/><ellipse cx="380" cy="60" rx="48" ry="9" transform="rotate(-18 380 60)"/><ellipse cx="500" cy="170" rx="42" ry="8" transform="rotate(24 500 170)"/></g></svg>' +
  '<div class="tc-hud"><div class="tc-h1"><button class="tc-ib" id="tc-pause" aria-label="Pause"><svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><rect x="3" y="2" width="4" height="14" rx="1"/><rect x="11" y="2" width="4" height="14" rx="1"/></svg></button><span class="tc-ln" id="tc-ln"></span><span class="tc-coins"><i></i><b id="tc-c2"></b></span></div>' +
  '<div class="tc-h2"><span id="tc-rd"></span><span id="tc-sc"></span><span id="tc-st"></span><span id="tc-lv" class="tc-lives"></span></div></div>' +
  '<div class="tc-tip" id="tc-tip"></div><div class="tc-band"></div><div class="tc-tray" id="tc-tray"><div class="tc-row" id="tc-row"></div></div><div class="tc-keys" id="tc-keys"></div><div class="tc-dim" id="tc-dim"></div></div>';
$('tc-keys').textContent = tr('keys');

/* state */
const M = $('tc-modal'), row = $('tc-row');
let T = 0, phase = 'idle', paused = false, cups = [], slots = [], cupW = 0, cupH = 0, slotW = 0, focus = 0, kbd = false, lastNav = 0, pickR = null, pendingN = 1;
const seen = (() => { try { return JSON.parse(LS.getItem('threecups.seen.v1') || '{}'); } catch (e) { return {}; } })();
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function gate(tok) { while (paused && tok === T) await sleep(80); return tok === T; }
const X = i => slotW * (i + 0.5) - cupW / 2;
function toast(m) { const t = $('tc-toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 1800); }
function show(g) { $('tc-map').hidden = g; $('tc-game').hidden = !g; document.body.classList.toggle('tc-dark', g); lastNav = Date.now(); if (!g) window.scrollTo(0, 0); }

/* map */
function renderMap() {
  $('tc-c1').textContent = P.coins;
  let h = '<div class="tc-banner"><img src="images/three-cups.webp?v=2" alt=""><div><h1>' + tr('title') + '</h1><p>' + tr('sub') + '</p></div></div>';
  for (let g = 0; g < 3; g++) {
    h += '<h2 class="tc-sec">' + GN[g][LI] + '<span class="tc-chip ' + ['easy', 'mid', 'hard'][g] + '">' + DIF[g][LI] + '</span></h2><div class="tc-grid">';
    for (let k = 0; k < 8; k++) {
      const n = g * 8 + k + 1, lk = n > P.unlocked;
      h += '<button class="tc-lv ' + ['easy', 'mid', 'hard'][g] + (lk ? ' lock' : '') + '" data-n="' + n + '"><b>' + (lk ? LOCK : n) + '</b><em>' + NM[n - 1][LI] + '</em>' + starsHTML(P.stars[n - 1]) + '</button>';
    }
    h += '</div>';
  }
  const eu = P.stars[23] > 0;
  h += '<button class="tc-btn tc-primary' + (eu ? '' : ' tc-off') + '" data-e="1">' + (eu ? '' : LOCK + ' ') + tr('endless') + (P.endlessBest ? ' · ' + tr('best') + ' ' + P.endlessBest : '') + '</button>';
  $('tc-mapbody').innerHTML = h;
}
$('tc-mapbody').addEventListener('click', e => {
  if (Date.now() - lastNav < 250) return;
  const c = e.target.closest('[data-n]'), en = e.target.closest('[data-e]');
  if (c) { const n = +c.dataset.n; if (n > P.unlocked) { toast(tr('locked')); return; } sfx('tap'); enter(n); }
  else if (en) { if (!(P.stars[23] > 0)) { toast(tr('lockedE')); return; } sfx('tap'); startGame('endless'); }
});

/* modal */
function modal(html) { lastNav = Date.now(); M.innerHTML = '<div class="tc-card">' + html + '</div>'; M.hidden = false; }
function closeModal() { M.hidden = true; M.innerHTML = ''; }
const btn = (a, k, cls) => '<button class="tc-btn ' + (cls || 'tc-sec2') + '" data-a="' + a + '">' + (k in TX ? tr(k) : k) + '</button>';
function pauseMenu() {
  modal('<h3>' + tr('paused') + '</h3>' + btn('cont', 'cont', 'tc-primary') + btn('restart', 'restart') + btn('levels', 'levels') +
    '<button class="tc-tog" data-a="music"><span>' + tr('music') + '</span><b>' + tr(P.music ? 'on' : 'off') + '</b></button><button class="tc-tog" data-a="sound"><span>' + tr('sound') + '</span><b>' + tr(P.sfx ? 'on' : 'off') + '</b></button>');
}
function doPause() { if (M.hidden && !$('tc-game').hidden && Core_ok()) { paused = true; pauseMenu(); } }
const Core_ok = () => !S.over;
M.addEventListener('click', e => {
  if (Date.now() - lastNav < 250) return;
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
  if (a === 'levels') sfx('back'); else sfx('tap');
  if (a === 'cont') { closeModal(); paused = false; }
  else if (a === 'restart' || a === 'retry') startGame(S.mode, S.n);
  else if (a === 'levels') toMap();
  else if (a === 'next') enter(S.n + 1);
  else if (a === 'endless') startGame('endless');
  else if (a === 'go') startGame('lvl', pendingN);
  else if (a === 'music') { P.music = !P.music; save(); music(); pauseMenu(); }
  else if (a === 'sound') { P.sfx = !P.sfx; save(); pauseMenu(); }
});
$('tc-pause').addEventListener('click', () => { if (Date.now() - lastNav < 250) return; sfx('tap'); doPause(); });

function toMap() { T++; paused = false; pickR = null; closeModal(); show(false); renderMap(); }
function enter(n) {
  const g = n === 9 ? 1 : n === 17 ? 2 : 0;
  if (g && !seen[g]) {
    seen[g] = 1; try { LS.setItem('threecups.seen.v1', JSON.stringify(seen)); } catch (e) {} pendingN = n;
    modal('<p class="tc-gt">' + tr('g' + g) + '</p><div class="tc-close">' + Array.from({ length: g === 1 ? 4 : 5 }, (_, i) => '<i style="animation-delay:' + (0.4 + i * 0.45) + 's">' + CUP + '</i>').join('') + '</div>' + btn('go', 'go', 'tc-primary'));
  } else startGame('lvl', n);
}

/* hud */
function livesHTML(m) {
  return [0, 1, 2].map(k => { const alive = 3 - m; const st = k >= alive ? 3 : (k === alive - 1 ? Math.min(m, 2) : 0); return '<i>' + bellSVG(st) + '</i>'; }).join('');
}
function hud() {
  const rd = S.rounds === Infinity ? S.r + 1 : Math.min(S.r + 1, S.rounds);
  $('tc-ln').textContent = S.mode === 'endless' ? tr('endless') : NM[S.n - 1][LI];
  $('tc-rd').textContent = tr('round') + ' ' + rd + (S.rounds === Infinity ? '' : '/' + S.rounds);
  $('tc-sc').textContent = tr('score') + ' ' + S.score; $('tc-st').textContent = tr('streak') + ' ' + S.streak;
  $('tc-lv').innerHTML = livesHTML(S.mist); $('tc-c2').textContent = P.coins;
}
const tip = k => { $('tc-tip').textContent = k ? tr(k) : ''; };

/* cups */
function measure() { const W = row.clientWidth; slotW = W / (cups.length || 3); cupW = Math.min(slotW * 0.6, 84); cupH = cupW * 1.07; }
function build(n) {
  row.innerHTML = ''; cups = []; slots = []; cupW = 0; cups.length = 0; slotW = row.clientWidth / n; cupW = Math.min(slotW * 0.6, 84); cupH = cupW * 1.07;
  row.style.height = cupH + 'px';
  for (let i = 0; i < n; i++) {
    const d = document.createElement('div'); d.className = 'tc-cup'; d.style.width = cupW + 'px'; d.style.height = cupH + 'px';
    d.innerHTML = '<div class="tc-wrap"><div class="tc-bh"></div><div class="tc-body">' + CUP + '</div></div><div class="tc-hit"></div>';
    d.style.transform = 'translate(' + X(i) + 'px,0)';
    const hit = d.querySelector('.tc-hit'); hit.style.width = Math.min(Math.max(cupW * 1.5, 48), slotW * 0.98) + 'px'; hit.style.height = Math.max(cupH, 48) + 'px';
    const c = { d, id: i, wrap: d.firstChild, body: d.querySelector('.tc-body'), bh: d.querySelector('.tc-bh') };
    hit.addEventListener('click', () => { kbd = false; pickSlot(slots.indexOf(c.id)); });
    row.appendChild(d); cups.push(c); slots.push(i);
  }
  focus = Math.floor(n / 2); mark();
}
function place() { if (!cups.length) return; slotW = row.clientWidth / cups.length; cupW = Math.min(slotW * 0.6, 84); cupH = cupW * 1.07; row.style.height = cupH + 'px'; cups.forEach(c => { c.d.style.width = cupW + 'px'; c.d.style.height = cupH + 'px'; c.d.style.transform = 'translate(' + X(slots.indexOf(c.id)) + 'px,0)'; }); }
G.addEventListener('resize', place);
const at = s => cups[slots[s]];
function mark() { cups.forEach(c => c.d.classList.remove('f')); if (kbd && phase === 'pick' && at(focus)) at(focus).d.classList.add('f'); }
function mv(el, to, ms) { const a = el.animate([{ transform: el._t || 'none' }, { transform: to }], { duration: ms, easing: 'ease-out' }); el._t = to; a.onfinish = () => { el.style.transform = to; }; return a.finished.catch(() => {}); }
const LIFT = () => 'translateY(' + (-cupH * 0.5) + 'px)';
function bellOn(c, st, on) { c.bh.innerHTML = on ? bellSVG(st) : ''; c.bh.classList.toggle('on', on); }
function ring(c, st) { const a = Math.max(5, 15 - st * 4); c.bh.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(' + a + 'deg)' }, { transform: 'rotate(' + -a + 'deg)' }, { transform: 'rotate(' + a * 0.6 + 'deg)' }, { transform: 'rotate(0)' }], { duration: 420 }); }
function mover(c, x0, x1, dy, ms) {
  c.d.style.transform = 'translate(' + x1 + 'px,0)';
  const tf = (x, y) => 'translate(' + x + 'px,' + (y || 0) + 'px)';
  const a = RM ? c.d.animate([{ opacity: 1, transform: tf(x0) }, { opacity: 0, transform: tf(x0), offset: 0.45 }, { opacity: 0, transform: tf(x1), offset: 0.55 }, { opacity: 1, transform: tf(x1) }], { duration: ms })
    : c.d.animate([{ transform: tf(x0) }, { transform: tf((x0 + x1) / 2, dy) }, { transform: tf(x1) }], { duration: ms, easing: 'ease-in-out' });
  return a.finished.catch(() => {});
}
function swapPair(a, b, ms, dir) {
  const A = at(a), B = at(b), h = Math.min(18, cupH * 0.22), xa = X(a), xb = X(b);
  const pa = mover(A, xa, xb, -h * dir, ms), pb = mover(B, xb, xa, h * 0.6 * dir, ms); slots[a] = B.id; slots[b] = A.id; return Promise.all([pa, pb]);
}
async function doStep(step, ms) {
  sfx('swap', 0.25); await Promise.all(step.map((p, k) => swapPair(p[0], p[1], ms, k ? -1 : 1)));
  $('tc-tray').animate([{ transform: 'translateY(0)' }, { transform: 'translateY(1px)' }, { transform: 'translateY(0)' }], { duration: 90 });
}
async function fakeCup(gap) {
  const d = document.createElement('div'); d.className = 'tc-cup tc-fake'; const w = cupW * 0.55;
  d.style.width = w + 'px'; d.style.height = w * 1.07 + 'px'; d.innerHTML = '<div class="tc-wrap"><div class="tc-body">' + CUP + '</div></div>';
  d.style.transform = 'translate(' + (slotW * (gap + 1) - w / 2) + 'px,' + (-cupH * 0.3) + 'px)'; row.appendChild(d);
  await d.animate([{ opacity: 0 }, { opacity: 0.9 }], { duration: 60, fill: 'forwards' }).finished.catch(() => {}); await sleep(240);
  await d.animate([{ opacity: 0.9 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }).finished.catch(() => {}); d.remove();
}
function popup(c, txt) { const p = document.createElement('div'); p.className = 'tc-pop'; p.textContent = txt; const r = c.d.getBoundingClientRect(), s = $('tc-stage').getBoundingClientRect(); p.style.left = r.left - s.left + r.width / 2 + 'px'; p.style.top = r.top - s.top - 10 + 'px'; $('tc-stage').appendChild(p); setTimeout(() => p.remove(), 900); }

/* round flow */
async function intro(tok, pl) {
  build(pl.cups); hud(); tip('watch'); phase = 'reveal';
  await sleep(350); if (!await gate(tok)) return false;
  const c = cups[pl.bell]; bellOn(c, Math.min(S.mist, 3), true); sfx('ok', 0.22); ring(c, S.mist);
  await mv(c.body, LIFT(), 150); await sleep(400); if (!await gate(tok)) return false;
  await mv(c.body, 'translateY(0)', 150); bellOn(c, 0, false); tip(''); phase = 'shuffle';
  for (const st of pl.steps) { if (!await gate(tok)) return false; await doStep(st, pl.ms); if (tok !== T) return false; }
  if (pl.gap != null) { phase = 'fake'; await fakeCup(pl.gap); if (tok !== T) return false; }
  return true;
}
async function feedback(tok, i, res) {
  const c = at(i); sfx('sel'); mark(); await mv(c.body, LIFT() + ' rotate(-14deg)', 220);
  if (res.ok) {
    bellOn(c, Math.min(S.mist, 3), true); ring(c, S.mist); c.wrap.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.03)' }, { transform: 'scale(1)' }], { duration: 280 });
    sfx('ok'); if (S.streak >= 3) sfx('combo', 0.5); popup(c, '+' + res.gain); hud(); await sleep(750);
  } else {
    const d = $('tc-dim'); d.animate([{ opacity: 0.03 }, { opacity: 0 }], { duration: 600 }); sfx('bad'); hud();
    const t = at(S.bellPos); bellOn(t, Math.min(S.mist, 3), true); ring(t, S.mist); await mv(t.body, LIFT(), 150); await sleep(600);
  }
  await gate(tok);
}
async function loop(tok) {
  while (tok === T) {
    const pl = nextRound(); if (!await intro(tok, pl)) return;
    phase = 'pick'; tip('pick'); mark();
    const i = await new Promise(r => { pickR = r; }); if (tok !== T) return;
    phase = 'busy'; tip(''); const res = judge(i); await feedback(tok, i, res); if (tok !== T) return;
    if (res.end) { phase = 'done'; await sleep(350); if (tok === T) endPanel(res); return; }
  }
}
function pickSlot(i) { if (phase !== 'pick' || paused || !M.hidden || i < 0 || i >= cups.length || !pickR) return; const r = pickR; pickR = null; phase = 'busy'; r(i); }
function startGame(mode, n) { T++; const tok = T; paused = false; pickR = null; phase = 'idle'; closeModal(); start(mode, n, Date.now()); show(true); cups = []; row.innerHTML = ''; hud(); tip(''); loop(tok); }
function endPanel(res) {
  if (S.mode === 'endless') {
    modal('<h3>' + tr('over') + '</h3><p class="tc-big">' + S.score + '</p><p class="tc-sm">' + tr('run') + ': ' + (S.r - S.mist) + ' · ' + tr('streak') + ' ' + S.bestStreak + '<br>' + tr('best') + ' ' + P.endlessBest + '</p>' + btn('retry', 'retry', 'tc-primary') + btn('levels', 'levels'));
    return;
  }
  if (res.win) {
    sfx('settle');
    modal('<h3>' + tr('win') + '</h3>' + starsHTML(res.stars, true) + '<p class="tc-big">' + S.score + '</p><p class="tc-sm">' + tr('bonus') + ' +' + res.bonus + ' · ' + tr('rewards') + ' +' + res.coins + '</p>' +
      (S.n < 24 ? btn('next', 'next', 'tc-primary') + btn('retry', 'retry') : btn('endless', 'endless', 'tc-primary') + btn('retry', 'retry')) + btn('levels', 'levels'));
    M.querySelectorAll('.tc-stars i').forEach((e, k) => { if (k < res.stars) setTimeout(() => { e.classList.add('pop'); sfx('settle', 0.5); }, 500 + k * 380); });
  } else modal('<h3>' + tr('fail') + '</h3><p class="tc-big">' + S.score + '</p>' + btn('retry', 'retry', 'tc-primary') + btn('levels', 'levels'));
}

/* keyboard */
document.addEventListener('keydown', e => {
  if ($('tc-game').hidden || !M.hidden) return;
  const k = e.key;
  if (/^[1-6]$/.test(k)) { kbd = true; pickSlot(+k - 1); }
  else if (k === 'ArrowLeft' || k === 'ArrowRight') { e.preventDefault(); kbd = true; focus = Math.max(0, Math.min(cups.length - 1, focus + (k === 'ArrowLeft' ? -1 : 1))); mark(); }
  else if (k === ' ' || k === 'Enter') { e.preventDefault(); kbd = true; pickSlot(focus); }
  else if (k === 'r' || k === 'R') startGame(S.mode, S.n);
  else if (k === 'Escape') { sfx('back'); toMap(); }
  else if (k === 'm' || k === 'M') { const v = !(P.music || P.sfx); P.music = v; P.sfx = v; save(); music(); toast(tr('sound') + ' ' + tr(v ? 'on' : 'off')); }
});

renderMap(); show(false);
/* cross-device progress: merge server max level (async, never blocks startup;
   unlogged-in / failed -> local progress only). Server max_level is the highest
   CLEARED level, local P.unlocked is the next level to play, so +1. */
if (G.PlayMiniProgress) {
  G.PlayMiniProgress.getLevel('three-cups').then(function (r) {
    if (!r || !r.ok || typeof r.max_level !== 'number' || r.max_level <= 0) return;
    var changed = false;
    if (r.max_level + 1 > P.unlocked) { P.unlocked = r.max_level + 1; changed = true; }
    if (r.max_level >= 24 && !(P.stars[23] > 0)) { P.stars[23] = 1; changed = true; }
    if (changed) { save(); renderMap(); }
  }).catch(function () {});
}
if (/[?&]selftest=1/.test(location.search)) verifyLevels();
})();
