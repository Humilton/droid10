/* Farm Racing – PlayMini. Sim core is DOM-free (Node-testable); UI below. */
(function () {
'use strict';
const BASE = 220, SHIELD_COST = 15, HZ = 0.42, TY = 0.86, HIT_P = 0.94;

/* ---------- level formulas ---------- */
function cfg(L) {
  const target = 130 + 10 * L, mult = 1 + 0.015 * (L - 1);
  const rare = []; if (L >= 11) rare.push('star'); if (L >= 16) rare.push('wheat'); if (L >= 21) rare.push('boost');
  return { L, target, s2: Math.round(target * 1.4 / 5) * 5, s3: Math.round(target * 1.8 / 5) * 5,
    time: L <= 10 ? 75 : L <= 20 ? 70 : L <= 30 ? 65 : L <= 40 ? 60 : 55, mult, speed: BASE * mult,
    interval: Math.max(0.55, 1.25 - 0.012 * (L - 1)), maxObs: L >= 11 ? 2 : 1,
    obs: L >= 11 ? ['hay', 'barrier', 'rock'] : L >= 6 ? ['hay', 'barrier'] : ['hay'], rare };
}
function endlessCfg() {
  return { L: 0, endless: true, target: Infinity, s2: Infinity, s3: Infinity, time: 0, mult: 1, speed: BASE, interval: 1.25,
    maxObs: 2, obs: ['hay', 'barrier', 'rock'], rare: ['star', 'wheat', 'boost'] };
}
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- simulation ---------- */
function createSim(o) {
  const C = o.level ? cfg(o.level) : endlessCfg(), r = rng(o.seed || 1);
  const S = { C, span: o.span, t: 0, left: C.time, hearts: 3, bonus: 0, coins: 0, wallet: o.wallet || 0, scrolled: 0,
    lane: 1, laneF: 1, inv: 0, slow: 0, boost: 0, shield: 0, spawnT: 0.5, ents: [], ev: [], over: false, won: false, stars: 0,
    prevSafe: 1, noPick: 0, id: 0, mult: C.mult, interval: C.interval, hits: 0 };
  S.meters = () => S.scrolled / 50;
  S.score = () => Math.floor(S.meters()) + S.bonus;
  S.speed = () => BASE * S.mult * (S.boost > 0 ? 1.6 : 1) * (S.slow > 0 ? 0.7 : 1);
  S.move = d => { const n = Math.max(0, Math.min(2, S.lane + d)); if (n === S.lane || S.over) return false; S.lane = n; return true; };
  S.buy = () => { if (S.over || S.shield > 0 || S.wallet < SHIELD_COST) return false; S.wallet -= SHIELD_COST; S.shield = 12; S.ev.push({ k: 'buy' }); return true; };
  const add = (k, lane, p, obs) => S.ents.push({ id: S.id++, k, lane, p, obs: !!obs });
  function row() {
    let type = r(); type = type < 0.6 ? 'obs' : type < 0.85 ? 'coin' : 'rare';
    if (type === 'rare' && !C.rare.length) type = 'coin';
    if (type === 'obs' && S.noPick >= 2) type = 'coin';
    if (type === 'obs') {
      S.noPick++;
      const cand = [0, 1, 2].filter(l => Math.abs(l - S.prevSafe) <= 1), safe = cand[(r() * cand.length) | 0];
      S.prevSafe = safe;
      const others = [0, 1, 2].filter(l => l !== safe); if (r() < 0.5) others.reverse();
      const n = C.maxObs === 2 ? 1 + (r() < 0.5 ? 1 : 0) : 1;
      for (let i = 0; i < n; i++) add(C.obs[(r() * C.obs.length) | 0], others[i], 0, true);
    } else if (type === 'coin') {
      S.noPick = 0; const l = (r() * 3) | 0; for (let i = 0; i < 3; i++) add('coin', l, -0.075 * i);
    } else { S.noPick = 0; add(C.rare[(r() * C.rare.length) | 0], (r() * 3) | 0, 0); }
  }
  function finish(won) {
    S.over = true; S.won = won; const sc = S.score();
    S.stars = won ? (sc >= C.s3 ? 3 : sc >= C.s2 ? 2 : 1) : 0; S.ev.push({ k: won ? 'win' : 'fail' });
  }
  const VAL = { coin: [25, 1], wheat: [100, 5], star: [50, 5] };
  function resolve(e) {
    if (e.obs) {
      e.gone = true;
      if (S.inv > 0) { e.gone = false; return; }
      if (S.shield > 0) { S.shield = 0; S.inv = 0.5; S.ev.push({ k: 'shield', lane: e.lane, p: e.p }); return; }
      S.hearts--; S.hits++; S.inv = 1.5; S.slow = 1; S.ev.push({ k: 'hit' });
      if (S.hearts <= 0) finish(false);
    } else {
      e.gone = true;
      if (e.k === 'boost') { S.boost = 3; S.ev.push({ k: 'pick', kind: 'boost', lane: e.lane, p: e.p, txt: 'BOOST' }); }
      else { const v = VAL[e.k]; S.bonus += v[0]; S.coins += v[1]; S.wallet += v[1]; S.ev.push({ k: 'pick', kind: e.k, lane: e.lane, p: e.p, txt: '+' + v[0] }); }
    }
  }
  S.step = dt => {
    if (S.over) return;
    S.t += dt;
    if (C.endless) { const st = Math.floor(S.t / 45); S.mult = 1 + 0.1 * st; S.interval = Math.max(0.45, 1.25 - 0.05 * st); }
    S.inv -= dt; S.slow -= dt; S.boost -= dt; if (S.shield > 0) S.shield = Math.max(0, S.shield - dt);
    const spd = S.speed(); S.scrolled += spd * dt;
    const dp = spd * dt / S.span;
    const d = S.lane - S.laneF, m = dt / 0.18; S.laneF = Math.abs(d) <= m ? S.lane : S.laneF + Math.sign(d) * m;
    S.spawnT -= dt; if (S.spawnT <= 0) { row(); S.spawnT += S.interval; }
    for (const e of S.ents) { e.p += dp; if (!e.d && e.p >= HIT_P) { e.d = 1; if (Math.abs(S.laneF - e.lane) < 0.55) { resolve(e); if (S.over) break; } } }
    S.ents = S.ents.filter(e => e.p < 1.25 && !e.gone);
    if (!S.over && !C.endless) { S.left -= dt; if (S.left <= 0) { S.left = 0; finish(S.score() >= C.target); } }
  };
  return S;
}

/* deterministic bot: steer to the lane with least obstacle danger, prefer coin lanes */
function botStep(S, dt) {
  S.bc = (S.bc || 0) - dt; if (S.bc > 0) return;
  const spd = S.speed(), cost = [0, 0, 0];
  for (const e of S.ents) {
    if (e.d || e.p < 0.05) continue;
    const ta = (HIT_P - e.p) * S.span / spd;
    if (e.obs) { if (ta < 2.4) cost[e.lane] += 1000 * Math.exp(-Math.max(ta, 0) / 0.7) + (ta < 1.1 ? 5000 : 0); }
    else if (ta < 2) cost[e.lane] -= (e.k === 'coin' ? 40 : 90) * Math.exp(-ta);
  }
  let best = S.lane, bv = 1e9;
  for (let l = 0; l < 3; l++) { const v = cost[l] + 35 * Math.abs(l - S.lane); if (v < bv - 1e-9) { bv = v; best = l; } }
  if (best !== S.lane) { const nx = S.lane + Math.sign(best - S.lane); if (cost[nx] >= 5000 && cost[S.lane] < 5000) return; S.move(nx - S.lane); S.bc = 0.2; }
}
const API = { cfg, endlessCfg, createSim, botStep };
if (typeof module !== 'undefined' && module.exports) module.exports = API;
if (typeof document === 'undefined') return;

/* ================= UI ================= */
const $ = s => document.querySelector(s), now = () => performance.now();
const ZH = /^zh/i.test(localStorage.getItem('playmini_lang') || '');
const WORLDS = [['Meadow', '草地'], ['Wheat Field', '麦田'], ['Orchard', '果园'], ['Pumpkin Patch', '南瓜地'], ['Sunset Farm', '晚霞农场']];
const NEN = ['First Drive', 'Gentle Road', 'Hay Day', 'Sunny Lane', 'Slow Start', 'Green Fields', 'Bumpy Ride', 'Farm Gate', 'Morning Run', 'Meadow Master',
  'Golden Wheat', 'Harvest Time', 'Wheat Waves', 'Scarecrow', 'Dusty Trail', 'Grain Rush', 'Sunset Rows', 'Mill Road', 'Wheat Storm', 'Wheat Master',
  'Apple Lane', 'Orchard Shade', 'Falling Apples', 'Sweet Harvest', 'Bee Trail', 'Orchard Bend', 'Ripe Pick', 'Cider Run', 'Orchard Path', 'Orchard Master',
  'Pumpkin Patch', 'Round Pumpkins', 'Vine Road', 'Harvest Moon', 'Pumpkin King', 'Spooky Lane', 'Orange Field', 'Patch Dash', 'Autumn Run', 'Pumpkin Master',
  'Golden Dusk', 'Evening Glow', 'Twilight Run', 'Last Light', 'Night Falls', 'Starry Start', 'Farm Lights', 'Moonrise', 'Quiet Roads', 'Sunset Master'];
const NZH = ('第一次驾驶,平坦小路,干草日,阳光小路,缓慢起步,绿色田野,颠簸之旅,农场大门,清晨驰骋,草地大师,' +
  '金色麦田,丰收时刻,麦浪,稻草人,尘土小径,谷物疾驰,晚霞田垄,磨坊路,麦田风暴,麦田大师,' +
  '苹果小径,果园荫凉,落苹果,甜蜜丰收,蜜蜂小径,果园弯道,采摘时节,苹果酒之旅,果园小径,果园大师,' +
  '南瓜地,圆南瓜,藤蔓路,丰收月,南瓜王,幽静小路,橙色田野,南瓜冲刺,秋日驰骋,南瓜大师,' +
  '金色黄昏,暮光,暮色驰骋,最后一缕光,夜幕降临,繁星初现,农场灯火,月升,寂静之路,晚霞大师').split(',');
const DIFF = [['Easy', '简单'], ['Medium', '普通'], ['Hard', '困难'], ['Expert', '专家']];
const TX = {
  en: { title: 'Farm Racing', sub: 'Dodge, collect, race the clock', back: '‹ All games', endless: 'Endless', best: 'Best', start: 'Start', cont: 'Continue', resume: 'Resume',
    restart: 'Restart', levels: 'Back to levels', next: 'Next Level', retry: 'Retry', replay: 'Replay', map: 'Back to Map', shield: 'Shield', music: 'Music', sound: 'Sound',
    on: 'On', off: 'Off', score: 'Score', target: 'Target', dist: 'Distance', time: 'Time', coins: 'Coins', hearts: 'Hearts', boost: 'Boost', world: 'World',
    paused: 'Paused', win: 'Level Clear!', fail: 'Level Failed', over: 'Run Over', locked: 'Clear the previous level first', tip: 'Swipe or tap left / right to change lane',
    needcoins: 'Not enough coins (15)', failtip: 'Tip: grab boost arrows and golden wheat for big points', wintip: 'Keep driving to earn more stars!', meters: 'm', allmute: 'Sound', stars: 'Stars' },
  zh: { title: '农场赛车', sub: '躲避障碍，收集奖励，与时间赛跑', back: '‹ 全部游戏', endless: '无尽模式', best: '最佳', start: '开始', cont: '继续', resume: '继续',
    restart: '重新开始', levels: '返回关卡', next: '下一关', retry: '重试', replay: '再玩一次', map: '返回地图', shield: '护盾', music: '音乐', sound: '音效',
    on: '开', off: '关', score: '得分', target: '目标', dist: '距离', time: '时间', coins: '金币', hearts: '生命', boost: '加速', world: '世界',
    paused: '已暂停', win: '过关！', fail: '挑战失败', over: '本局结束', locked: '请先通关上一关', tip: '左右滑动或点击屏幕左右两侧换道',
    needcoins: '金币不足（15）', failtip: '提示：吃加速箭头和金色麦穗可得高分', wintip: '继续驾驶，赢取更多星星！', meters: '米', allmute: '声音', stars: '星星' }
};
const t = k => TX[ZH ? 'zh' : 'en'][k];
const lname = L => (ZH ? NZH : NEN)[L - 1], wname = i => WORLDS[i][ZH ? 1 : 0];
const diffIdx = L => L <= 10 ? 0 : L <= 25 ? 1 : L <= 40 ? 2 : 3, dname = L => DIFF[diffIdx(L)][ZH ? 1 : 0];
document.documentElement.lang = ZH ? 'zh' : 'en';
document.querySelectorAll('[data-i]').forEach(n => n.textContent = t(n.dataset.i));
document.title = (ZH ? '农场赛车' : 'Farm Racing') + ' – PlayMini';

/* progress */
const KEY = 'farmracing.progress.v1';
let P; try { P = JSON.parse(localStorage.getItem(KEY)); } catch (e) { P = null; }
const D = { unlocked: 1, stars: new Array(50).fill(0), best: 0, endlessBest: 0, coins: 0, music: true, sfx: true };
P = Object.assign({}, D, P || {}); if (!Array.isArray(P.stars) || P.stars.length !== 50) P.stars = new Array(50).fill(0);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };
function recordWin(L, stars, score) { P.stars[L - 1] = Math.max(P.stars[L - 1], stars); if (L === P.unlocked && L < 50) P.unlocked++; P.best = Math.max(P.best, score); save(); }
/* Cross-device sync: server stores highest CLEARED level; local P.unlocked is
   the next level to play, so server max M unlocks up to min(M + 1, 50). */
if (window.PlayMiniProgress) {
  PlayMiniProgress.getLevel('farm-racing').then(function (r) {
    if (r && r.ok && typeof r.max_level === 'number' && r.max_level > 0) {
      const want = Math.min(r.max_level + 1, 50);
      if (want > P.unlocked) { P.unlocked = want; save(); renderMap(); }
    }
  }).catch(function () { /* not logged in / request failed: local progress only */ });
}

/* audio */
const bgm = new Audio('/shared/audio/bgm.mp3'); bgm.loop = true; bgm.volume = 0.35;
let gestured = false;
const syncMusic = () => { if (P.music && gestured) { const q = bgm.play(); if (q && q.catch) q.catch(() => {}); } else bgm.pause(); };
function sfx(n, v) { if (!P.sfx) return; try { const a = new Audio('/shared/audio/' + n + '.mp3'); a.volume = v || 0.7; const q = a.play(); if (q && q.catch) q.catch(() => {}); } catch (e) {} }
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { if (!gestured) { gestured = true; syncMusic(); } }, { once: false, passive: true }));

/* images */
const IM = {}, SRC = { bg: 'bg.webp', tractor: 'tractor.webp', hay: 'hay.webp', barrier: 'barrier.webp', rock: 'rock.webp', coin: 'coin.webp', wheat: 'wheat.webp', star: 'star.webp', boost: 'boost.webp' };
for (const k in SRC) { IM[k] = new Image(); IM[k].src = 'images/' + SRC[k] + '?v=1'; }
const SZ = { hay: 0.27, barrier: 0.31, rock: 0.23, coin: 0.13, wheat: 0.2, star: 0.17, boost: 0.2 };

/* dom */
const mapEl = $('#fr-map'), gameEl = $('#fr-game'), stage = $('#fr-stage'), cv = $('#fr-cv'), ctx = cv.getContext('2d'), pop = $('#fr-pop'), toastEl = $('#fr-toast');
const H = { lvl: $('#fr-hlvl'), score: $('#score'), tgt: $('#fr-htgt'), dist: $('#fr-hdist'), bar: $('#fr-hbar'), time: $('#fr-htime'), hearts: $('#fr-hearts'),
  coins: $('#fr-hcoins'), shield: $('#fr-shield'), shl: $('#fr-shl'), shv: $('#fr-shv'), boost: $('#fr-hboost'), pause: $('#fr-pause') };
const setT = (el, s) => { if (el._t !== s) { el._t = s; el.textContent = s; } };
let toastT; function toast(s) { toastEl.textContent = s; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 1800); }

let sim = null, state = 'map', curL = 0, popAt = 0, gameAt = 0, swallow = 0, W = 0, Hh = 0, dpr = 1, last = 0, fin = false;
const FX = { dust: [], spark: [], pop: [], conf: [], trail: [], flash: 0, bflash: 0, shake: 0 };

function layout() {
  const h = window.innerHeight, w = Math.min(window.innerWidth, h * 2 / 3);
  stage.style.width = w + 'px'; stage.style.height = h + 'px';
  dpr = Math.min(2, window.devicePixelRatio || 1); W = w; Hh = h; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
}
window.addEventListener('resize', layout);
const HZY = () => HZ * Hh, TYY = () => TY * Hh;
const roadX = (lane, p) => { const l = (0.44 - 0.28 * p) * W, r = (0.56 + 0.28 * p) * W; return l + (r - l) * (0.25 + 0.25 * lane); };
const lerpY = p => HZY() + p * (TYY() - HZY());
function epos(k, lane, p) { const sc = 0.25 + 0.75 * p, size = W * SZ[k] * sc, y = lerpY(p), obs = k === 'hay' || k === 'barrier' || k === 'rock';
  return { x: roadX(lane, p), y, size, cy: obs ? y - size * 0.5 : y - size * 0.55 }; }

/* ---- map ---- */
function renderMap() {
  setT($('#fr-coins'), String(P.coins)); $('#fr-mute img').src = 'images/ui/' + (P.sfx || P.music ? 'sound-on' : 'sound-off') + '.webp';
  setT($('#fr-ebest'), t('best') + ' ' + P.endlessBest);
  let h = '', total = 0;
  for (let w = 0; w < 5; w++) {
    let s = 0; for (let i = 0; i < 10; i++) s += P.stars[w * 10 + i]; total += s;
    h += `<div class="fr-wh"><span>${t('world')} ${w + 1} · ${wname(w)}</span><span class="fr-wst"><img src="images/ui/star.webp" alt="">${s}/30</span></div><div class="fr-grid">`;
    for (let i = 1; i <= 10; i++) {
      const L = w * 10 + i, lock = L > P.unlocked, st = P.stars[L - 1];
      h += `<button type="button" class="fr-lv d${diffIdx(L)}${lock ? ' lock' : ''}" data-l="${L}"><b>${L}</b><em>${lname(L)}</em><span class="fr-ss">` +
        (lock ? '<img src="images/ui/lock.webp" alt="">' : [0, 1, 2].map(j => `<img src="images/ui/${j < st ? 'star' : 'star-empty'}.webp" alt="">`).join('')) +
        `</span><small>${dname(L)}</small></button>`;
    }
    h += '</div>';
  }
  $('#fr-worlds').innerHTML = h; $('#fr-totstars').textContent = total + '/150';
}
mapEl.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'fr-mute') { const on = !(P.sfx || P.music); P.sfx = P.music = on; save(); syncMusic(); if (on) sfx('ui_tap'); renderMap(); return; }
  sfx('ui_tap');
  if (b.id === 'fr-endless') start(0);
  else if (b.dataset.l) { const L = +b.dataset.l; if (L > P.unlocked) toast(t('locked')); else start(L); }
});
$('#fr-mute').title = t('allmute');

/* ---- game flow ---- */
function showScreen(g) { mapEl.hidden = g; gameEl.hidden = !g; if (g) layout(); }
function start(L) {
  closePop(); curL = L; fin = false; Object.assign(FX, { dust: [], spark: [], pop: [], conf: [], trail: [], flash: 0, bflash: 0, shake: 0 });
  showScreen(true);
  sim = createSim({ level: L, span: (TY - HZ) * Hh, seed: (Date.now() ^ (L * 7919)) >>> 0, wallet: P.coins });
  state = 'play'; gameAt = now(); last = now();
  setT(H.lvl, L ? 'L' + L + ' · ' + lname(L) : t('endless'));
  H.lvl._t = null; H.lvl.textContent = L ? 'L' + L + ' · ' + lname(L) : t('endless');
  toast(t('tip'));
}
function commit() { if (sim) { P.coins = sim.wallet; save(); } }
function toMap() { commit(); closePop(); state = 'map'; sim = null; showScreen(false); renderMap(); }
function showPop(html) { pop.innerHTML = html; pop.hidden = false; popAt = now(); }
function closePop() { pop.hidden = true; pop.innerHTML = ''; }
const btn = (a, label, cls) => `<button type="button" class="fr-b ${cls || 'fr-sec'}" data-a="${a}">${label}</button>`;
const tog = (a, ico, label, on) => `<button type="button" class="fr-b fr-sec fr-row" data-a="${a}"><img src="images/ui/${ico}.webp" alt=""><span>${label}</span><i>${on ? t('on') : t('off')}</i></button>`;
function pauseHtml() {
  return `<div class="fr-panel"><h2>${t('paused')}</h2>${btn('cont', t('cont'), 'fr-pri')}${btn('restart', t('restart'))}${btn('levels', t('levels'))}` +
    tog('music', P.music ? 'sound-on' : 'sound-off', t('music'), P.music) + tog('sound', P.sfx ? 'sound-on' : 'sound-off', t('sound'), P.sfx) + '</div>';
}
function pauseGame() { if (state !== 'play') return; state = 'pause'; commit(); showPop(pauseHtml()); }
function endPanel() {
  const S = sim, C = S.C;
  if (C.endless) {
    P.endlessBest = Math.max(P.endlessBest, S.score()); P.coins = S.wallet; save();
    showPop(`<div class="fr-panel"><h2>${t('over')}</h2><div class="fr-big">${S.score()}</div><p>${t('dist')}: ${Math.floor(S.meters())} ${t('meters')} · ${t('coins')}: +${S.coins}</p><p>${t('best')}: ${P.endlessBest}</p>${btn('retry', t('retry'), 'fr-pri')}${btn('levels', t('map'))}</div>`);
    return;
  }
  const stars = [0, 1, 2].map(j => `<img src="images/ui/${j < S.stars ? 'star' : 'star-empty'}.webp" alt="">`).join('');
  if (S.won) {
    const bonus = S.stars * 10 + 5; S.wallet += bonus; P.coins = S.wallet; recordWin(curL, S.stars, S.score());
    if (window.PlayMiniProgress) PlayMiniProgress.reportLevel('farm-racing', curL);
    showPop(`<div class="fr-panel"><h2>${t('win')}</h2><div class="fr-pst">${stars}</div><div class="fr-big">${S.score()}</div><p>${t('target')} ${C.target} · ${t('dist')} ${Math.floor(S.meters())} ${t('meters')}</p><p class="fr-cn"><img src="images/ui/coin.webp" alt=""> +${S.coins + bonus}</p><p class="fr-tip">${t('wintip')}</p>` +
      (curL < 50 ? btn('next', t('next'), 'fr-pri') : '') + btn('replay', t('replay'), curL < 50 ? 'fr-sec' : 'fr-pri') + btn('levels', t('map')) + '</div>');
  } else {
    commit();
    showPop(`<div class="fr-panel"><h2>${t('fail')}</h2><div class="fr-pst">${stars}</div><div class="fr-big">${S.score()}<small> / ${C.target}</small></div><p>${t('dist')} ${Math.floor(S.meters())} ${t('meters')}</p><p class="fr-tip">${t('failtip')}</p>${btn('retry', t('retry'), 'fr-pri')}${btn('levels', t('map'))}</div>`);
  }
}
pop.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || now() - popAt < 250) return;
  const a = b.dataset.a;
  if (a === 'cont') { sfx('ui_tap'); closePop(); state = 'play'; last = now(); gameAt = now(); }
  else if (a === 'restart' || a === 'retry' || a === 'replay') { sfx('ui_tap'); start(curL); }
  else if (a === 'next') { sfx('ui_tap'); start(curL + 1); }
  else if (a === 'levels') { sfx('ui_back'); toMap(); }
  else if (a === 'music') { P.music = !P.music; save(); syncMusic(); sfx('ui_tap'); pop.innerHTML = pauseHtml(); }
  else if (a === 'sound') { P.sfx = !P.sfx; save(); sfx('ui_tap'); pop.innerHTML = pauseHtml(); }
});
H.pause.addEventListener('click', () => { if (now() - gameAt < 250) return; sfx('ui_tap'); pauseGame(); });
H.shield.addEventListener('click', () => {
  if (state !== 'play' || now() - gameAt < 250) return;
  if (sim.shield > 0) return;
  if (sim.buy()) sfx('shuffle'); else toast(t('needcoins'));
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { pauseGame(); commit(); } });

/* ---- steering (document-level) ---- */
const canSteer = () => state === 'play' && pop.hidden && !gameEl.hidden;
function steer(d) {
  if (!canSteer() || !sim) return;
  if (sim.move(d)) { sfx('tile_select', 0.5); const x = roadX(sim.laneF, 1), y = TYY();
    for (let i = 0; i < 7; i++) FX.dust.push({ x: x + (Math.random() - 0.5) * W * 0.1, y: y - Math.random() * 6, r: W * (0.015 + Math.random() * 0.02), t: 0, vx: (Math.random() - 0.5) * 40 - d * 20 }); }
}
let pd = null;
document.addEventListener('pointerdown', e => { pd = canSteer() ? { x: e.clientX, y: e.clientY, tg: e.target } : null; }, { passive: true });
document.addEventListener('pointercancel', () => { pd = null; }, { passive: true });
document.addEventListener('pointerup', e => {
  if (!pd) return; const s = pd; pd = null; if (!canSteer()) return;
  const dx = e.clientX - s.x, dy = e.clientY - s.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) >= 24) { swallow = now() + 400; if (Math.abs(dx) > Math.abs(dy)) steer(dx < 0 ? -1 : 1); }
  else if (!(s.tg && s.tg.closest && s.tg.closest('button'))) { const r = stage.getBoundingClientRect(); steer(e.clientX < r.left + r.width / 2 ? -1 : 1); }
}, { passive: true });
document.addEventListener('click', e => { if (now() < swallow) { e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener('keydown', e => {
  const k = e.key;
  if (k === 'ArrowLeft' || k === 'a' || k === 'A') steer(-1); else if (k === 'ArrowRight' || k === 'd' || k === 'D') steer(1);
  else if (k === 'Escape') { if (state === 'play') pauseGame(); }
});

/* ---- events / fx ---- */
function handle(ev) {
  for (const e of ev) {
    const tx = roadX(sim.laneF, 1), ty = TYY() - W * 0.12;
    if (e.k === 'hit') { sfx('collision'); FX.flash = 0.45; FX.shake = 0.45; }
    else if (e.k === 'shield') { sfx('collision'); sfx('shuffle'); FX.bflash = 0.5; }
    else if (e.k === 'pick') {
      const q = epos(e.kind, e.lane, e.p); sfx('match_success'); if (e.kind !== 'coin') sfx('combo');
      FX.pop.push({ x: q.x, y: q.cy, txt: e.txt, t: 0 });
      for (let i = 0; i < 12; i++) { const a = Math.random() * 6.283, v = 60 + Math.random() * 120; FX.spark.push({ x: q.x, y: q.cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, r: 2 + Math.random() * 3 }); }
    } else if (e.k === 'win') { sfx('settle'); for (let i = 0; i < 140; i++) FX.conf.push({ x: Math.random() * W, y: -Math.random() * Hh * 0.6, vy: 120 + Math.random() * 200, vx: (Math.random() - 0.5) * 80, c: ['#ffd24a', '#ff7a45', '#9fcf8f', '#fff', '#e0594b'][i % 5], a: Math.random() * 6, w: 5 + Math.random() * 6 }); }
    else if (e.k === 'fail') sfx('match_fail');
  }
}

/* ---- loop ---- */
function loop(ts) {
  requestAnimationFrame(loop);
  if (gameEl.hidden || !sim) return;
  const dt = Math.min(0.05, Math.max(0, (ts - last) / 1000)); last = ts;
  if (state === 'play') {
    if (window.__racingBot) botStep(sim, dt);
    let rem = dt; while (rem > 0) { const d = Math.min(rem, 1 / 60); sim.step(d); rem -= d; }
    if (sim.ev.length) { const ev = sim.ev; sim.ev = []; handle(ev); }
    if (sim.over && !fin) { fin = true; state = 'end'; setTimeout(() => { if (state === 'end' && sim) endPanel(); }, sim.won ? 400 : 700); }
  }
  if (state !== 'pause') fxUpdate(dt);
  draw(dt); hud();
}
function fxUpdate(dt) {
  FX.flash = Math.max(0, FX.flash - dt); FX.bflash = Math.max(0, FX.bflash - dt); FX.shake = Math.max(0, FX.shake - dt);
  for (const a of [FX.dust, FX.spark, FX.pop, FX.trail]) for (const f of a) f.t += dt;
  FX.dust = FX.dust.filter(f => f.t < 0.5); FX.spark = FX.spark.filter(f => f.t < 0.6); FX.pop = FX.pop.filter(f => f.t < 0.9); FX.trail = FX.trail.filter(f => f.t < 0.5);
  for (const f of FX.dust) f.x += f.vx * dt;
  for (const f of FX.spark) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 160 * dt; }
  for (const f of FX.conf) { f.x += f.vx * dt; f.y += f.vy * dt; f.a += dt * 6; } FX.conf = FX.conf.filter(f => f.y < Hh + 20);
  if (sim && state === 'play' && sim.boost > 0) FX.trail.push({ x: roadX(sim.laneF, 1) + (Math.random() - 0.5) * W * 0.12, y: TYY() - W * 0.02, t: 0, r: W * (0.02 + Math.random() * 0.02) });
}
function drawEnt(e, time) {
  if (e.p < 0) return; const q = epos(e.k, e.lane, e.p), im = IM[e.k]; if (!im.complete || !im.naturalWidth) return;
  ctx.fillStyle = 'rgba(40,30,10,.18)'; ctx.beginPath(); ctx.ellipse(q.x, q.y, q.size * 0.4, q.size * 0.1, 0, 0, 6.283); ctx.fill();
  if (e.obs) ctx.drawImage(im, q.x - q.size / 2, q.y - q.size, q.size, q.size);
  else ctx.drawImage(im, q.x - q.size / 2, q.cy - q.size / 2 + Math.sin(time * 6 + e.id) * q.size * 0.04, q.size, q.size);
}
function draw() {
  const time = now() / 1000; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, Hh);
  const bg = IM.bg; if (bg.complete && bg.naturalWidth) { const s = Math.max(W / 768, Hh / 1152), iw = 768 * s, ih = 1152 * s; ctx.drawImage(bg, (W - iw) / 2, (Hh - ih) / 2, iw, ih); }
  const S = sim, hz = HZY(), ty = TYY();
  /* faint scrolling ruts: speed cue */
  const ph = (S.scrolled / S.span / 0.5) % 1;
  ctx.lineCap = 'round';
  for (let k = 0; k < 8; k++) { const p0 = (k + ph) / 8, p1 = p0 + 0.035; if (p1 > 1) continue; const a = 0.05 + 0.2 * p0;
    ctx.strokeStyle = 'rgba(255,240,200,' + a + ')'; ctx.lineWidth = 1 + 4 * p0;
    for (const f of [0.375, 0.625]) { const x0 = (0.44 - 0.28 * p0) * W + ((0.12 + 0.56 * p0) * W) * f, x1 = (0.44 - 0.28 * p1) * W + ((0.12 + 0.56 * p1) * W) * f;
      ctx.beginPath(); ctx.moveTo(x0, lerpY(p0)); ctx.lineTo(x1, lerpY(p1)); ctx.stroke(); } }
  const ents = S.ents.slice().sort((a, b) => a.p - b.p);
  for (const e of ents) if (e.p < HIT_P) drawEnt(e, time);
  /* trail + dust */
  for (const f of FX.trail) { ctx.globalAlpha = 0.6 * (1 - f.t / 0.5); ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.arc(f.x, f.y + f.t * W * 0.25, f.r * (1 - f.t), 0, 6.283); ctx.fill(); }
  for (const f of FX.dust) { ctx.globalAlpha = 0.5 * (1 - f.t / 0.5); ctx.fillStyle = '#d9c7a0'; ctx.beginPath(); ctx.arc(f.x, f.y - f.t * 20, f.r * (1 + f.t * 2), 0, 6.283); ctx.fill(); }
  ctx.globalAlpha = 1;
  /* tractor */
  const tsz = W * 0.34, tx = roadX(S.laneF, 1) + (FX.shake > 0 ? Math.sin(time * 70) * W * 0.02 * (FX.shake / 0.45) : 0), tb = ty + tsz * 0.06, tcy = tb - tsz * 0.45;
  const blink = S.inv > 0 && !S.over && Math.floor(time * 12) % 2 === 0;
  ctx.fillStyle = 'rgba(40,30,10,.25)'; ctx.beginPath(); ctx.ellipse(tx, tb - tsz * 0.03, tsz * 0.36, tsz * 0.07, 0, 0, 6.283); ctx.fill();
  if (IM.tractor.complete && IM.tractor.naturalWidth) { ctx.globalAlpha = blink ? 0.35 : 1; ctx.drawImage(IM.tractor, tx - tsz / 2, tb - tsz, tsz, tsz); ctx.globalAlpha = 1; }
  if (S.shield > 0) { ctx.strokeStyle = 'rgba(90,170,255,.9)'; ctx.fillStyle = 'rgba(120,190,255,.22)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(tx, tcy, tsz * 0.5, 0, 6.283); ctx.fill(); ctx.stroke(); }
  for (const e of ents) if (e.p >= HIT_P) drawEnt(e, time);
  /* hit / shield flash centered on tractor */
  if (FX.flash > 0) { const a = FX.flash / 0.45, g = ctx.createRadialGradient(tx, tcy, 0, tx, tcy, tsz * 1.3);
    g.addColorStop(0, 'rgba(255,40,30,' + 0.75 * a + ')'); g.addColorStop(1, 'rgba(255,40,30,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh);
    ctx.fillStyle = 'rgba(224,60,50,' + 0.22 * a + ')'; ctx.fillRect(0, 0, W, Hh); }
  if (FX.bflash > 0) { const a = FX.bflash / 0.5, g = ctx.createRadialGradient(tx, tcy, 0, tx, tcy, tsz * 1.4);
    g.addColorStop(0, 'rgba(80,160,255,' + 0.8 * a + ')'); g.addColorStop(1, 'rgba(80,160,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh); }
  /* sparkles, popups */
  for (const f of FX.spark) { ctx.globalAlpha = 1 - f.t / 0.6; ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 0.4, 0, 6.283); ctx.fill(); }
  ctx.globalAlpha = 1; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const f of FX.pop) { const k = f.t / 0.9; ctx.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3; ctx.font = '900 ' + Math.round(W * 0.075) + 'px system-ui,sans-serif';
    ctx.lineWidth = 5; ctx.strokeStyle = '#5a3d0a'; ctx.lineJoin = 'round'; const y = f.y - k * W * 0.12; ctx.strokeText(f.txt, f.x, y); ctx.fillStyle = '#ffd24a'; ctx.fillText(f.txt, f.x, y); }
  ctx.globalAlpha = 1;
  for (const f of FX.conf) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a); ctx.fillStyle = f.c; ctx.fillRect(-f.w / 2, -f.w / 4, f.w, f.w / 2); ctx.restore(); }
}
function hud() {
  const S = sim, C = S.C;
  setT(H.score, String(S.score())); setT(H.tgt, C.endless ? '' : ' / ' + C.target);
  setT(H.dist, t('dist') + ' ' + Math.floor(S.meters()) + ' ' + t('meters'));
  if (C.endless) { setT(H.time, '∞'); H.bar.style.width = '100%'; } else { setT(H.time, t('time') + ' ' + Math.ceil(S.left)); H.bar.style.width = (100 * S.left / C.time).toFixed(1) + '%'; }
  const hs = H.hearts.children; for (let i = 0; i < 3; i++) hs[i].classList.toggle('off', i >= S.hearts);
  setT(H.coins, String(S.wallet));
  setT(H.boost, S.boost > 0 ? t('boost') + ' ' + S.boost.toFixed(1) + 's' : '');
  setT(H.shl, t('shield')); const act = S.shield > 0, can = S.wallet >= SHIELD_COST;
  setT(H.shv, act ? Math.ceil(S.shield) + 's' : String(SHIELD_COST));
  H.shield.classList.toggle('act', act); H.shield.classList.toggle('dis', !act && !can);
  H.shield.setAttribute('aria-disabled', (!act && !can) ? 'true' : 'false');
}

layout(); renderMap(); requestAnimationFrame(loop);
window.__racing = { get sim() { return sim; }, start, P };
})();
