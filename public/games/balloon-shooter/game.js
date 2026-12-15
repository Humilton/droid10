/* Balloon Shooter (气球射手) – PlayMini. Canvas game, 50 levels + endless. */
(function () {
'use strict';

/* ================= constants ================= */
const W = 540;                       // logical world width; world height H follows the screen
let H = 1000, SC = 1, PX = 1;        // H (logical), css scale, device scale
const ASSET_V = '?v=1';
const DART_SPEED = 900, COOLDOWN = 0.35, TRIPLE_COST = 15, TRIPLE_TIME = 10, MAX_HEARTS = 3;
const END_ON_TARGET = true;          // reach target -> settle immediately (same rule as fishing)
const FAN = 12 * Math.PI / 180, MAX_ANG = 80 * Math.PI / 180;
const BS = 150;                      // balloon sprite size (logical px)
const SLING = 170, SLING_PAD = 6;    // slingshot sprite size / bottom margin
const DART_LEN = 110;
const STORE_KEY = 'balloon.progress.v1', HELP_KEY = 'balloon.help.v1';

/* body centre offset (cy) and hit radius (r) as fractions of the sprite size, measured from the art */
const TYPES = {
  red:    { pts: 10,  f: 0.9,  cy: .368, r: .308, color: '#e53935' },
  yellow: { pts: 20,  f: 1.0,  cy: .369, r: .308, color: '#ffc928' },
  green:  { pts: 30,  f: 1.1,  cy: .367, r: .308, color: '#43a047' },
  blue:   { pts: 40,  f: 1.2,  cy: .358, r: .300, color: '#1e88e5' },
  purple: { pts: 50,  f: 1.35, cy: .369, r: .310, color: '#8e24aa' },
  pink:   { pts: 25,  f: 0.9,  cy: .420, r: .293, color: '#ff7eb6' },
  gold:   { pts: 150, f: 1.5,  cy: .376, r: .315, color: '#ffd24a' },
  star:   { pts: 100, f: 1.2,  cy: .493, r: .310, color: '#ffcc33' },
  bomb:   { pts: 0,   f: 1.0,  cy: .448, r: .285, color: '#3a3a3a' }
};
const NORMAL_W = { red: 3, yellow: 3, green: 2.5, blue: 2, purple: 1.5 };

/* ================= i18n ================= */
const LANG = (function () {
  try { return /^zh/i.test(localStorage.getItem('playmini_lang') || '') ? 'zh' : 'en'; } catch (e) { return 'en'; }
})();
const LEVEL_EN = [
  'First Shot', 'Gentle Breeze', 'Red Balloon', 'Sunny Morning', 'Lucky Aim', 'Rising High', 'Meadow Fun', 'Sharp Eye', 'Green Field', 'Meadow Master',
  'Sunflower', 'Golden Hour', 'Tall Stalks', 'Buzzing Bees', 'Sun Chase', 'Field of Gold', 'Summer Heat', 'Quick Draw', 'Sunflower Rain', 'Sunflower Master',
  'Apple Tree', 'Orchard Shade', 'Falling Fruit', 'Sweet Harvest', 'Bee Trail', 'Orchard Wind', 'Ripe Pick', 'Hidden Gold', 'Orchard Path', 'Orchard Master',
  'Windmill', 'Hill Breeze', 'Spinning Sails', 'High Ground', 'Gusty Day', 'Hilltop View', 'Wind Dance', 'Storm Front', 'Quiet Hill', 'Windmill Master',
  'Sunset', 'Golden Dusk', 'Evening Glow', 'Twilight Star', 'Last Light', 'Night Falls', 'Starry Start', 'Farm Lights', 'Moonrise', 'Sunset Master'];
const LEVEL_ZH = [
  '第一次射击', '微风', '红气球', '晴朗早晨', '幸运瞄准', '越升越高', '草地乐趣', '锐利目光', '绿茵场', '草地大师',
  '向日葵', '金色时刻', '高秆', '嗡嗡蜜蜂', '追日', '金色田野', '夏日炎炎', '快手', '葵花雨', '向日葵大师',
  '苹果树', '果园荫凉', '落果', '甜蜜丰收', '蜜蜂小径', '果园风', '采摘时节', '暗藏金子', '果园小径', '果园大师',
  '风车', '山风', '转动的风帆', '高地', '大风天', '山顶风光', '风之舞', '风暴前夕', '寂静山丘', '风车大师',
  '晚霞', '金色黄昏', '暮光', '暮星', '最后一缕光', '夜幕降临', '繁星初现', '农场灯火', '月升', '晚霞大师'];
const I18N = {
  en: {
    title: 'Balloon Shooter', subtitle: 'Pop the balloons, dodge the bombs!', allGames: 'All games',
    start: 'Start', continue: 'Continue', endless: 'Endless', endlessBest: 'Endless · Best {n}', resume: 'Resume', restart: 'Restart',
    backLevels: 'Back to levels', backMap: 'Back to Map', nextLevel: 'Next Level', replay: 'Replay', retry: 'Retry',
    tripleShot: 'Triple Shot', music: 'Music', sound: 'Sound', on: 'On', off: 'Off',
    score: 'Score', target: 'Target', time: 'Time', coins: 'Coins', hearts: 'Hearts', combo: 'Combo',
    paused: 'Paused', levelClear: 'Level Clear!', timesUp: "Time's Up", outOfHearts: 'Out of Hearts', runOver: 'Run Over',
    newBest: 'New best!', best: 'Best', coinsEarned: 'Coins earned', locked: 'Clear the previous level first',
    noCoins: 'Not enough coins', tripleOn: 'Triple Shot active!', needPts: 'Reach {n} points to win',
    targetHit: 'Target reached!', speedUp: 'Balloons are speeding up!', lv: 'Lv {n}', endlessName: 'Endless', level: 'Level',
    worlds: ['Meadow', 'Sunflower Field', 'Orchard', 'Windmill Hill', 'Sunset Farm'],
    diff: ['Easy', 'Medium', 'Hard', 'Expert'],
    helpTitle: 'How to play', go: "Let's pop!", tipTitle: 'Tip',
    tips: ['Move or drag to aim, tap to fire. Keyboard: ← → to aim, Space to shoot.',
      'Pop balloons in a row without missing: combos multiply your score!',
      'Never pop the black bombs – each one costs a heart.',
      'Gold balloons are worth 150, star balloons pay coins, pink ones restore a heart.',
      'Spend 15 coins on Triple Shot for 10 seconds of three darts at once.']
  },
  zh: {
    title: '气球射手', subtitle: '戳破气球，躲开炸弹！', allGames: '全部游戏',
    start: '开始', continue: '继续', endless: '无尽模式', endlessBest: '无尽模式 · 最高 {n}', resume: '继续', restart: '重新开始',
    backLevels: '返回关卡', backMap: '返回地图', nextLevel: '下一关', replay: '再玩一次', retry: '重试',
    tripleShot: '三连发', music: '音乐', sound: '音效', on: '开', off: '关',
    score: '得分', target: '目标', time: '时间', coins: '金币', hearts: '生命', combo: '连击',
    paused: '已暂停', levelClear: '过关啦！', timesUp: '时间到', outOfHearts: '生命用完了', runOver: '本局结束',
    newBest: '新纪录！', best: '最高分', coinsEarned: '获得金币', locked: '请先通关上一关',
    noCoins: '金币不足', tripleOn: '三连发已开启！', needPts: '达到 {n} 分即可过关',
    targetHit: '已达成目标！', speedUp: '气球加速了！', lv: '第 {n} 阶', endlessName: '无尽模式', level: '关卡',
    worlds: ['草地', '向日葵田', '果园', '风车山', '晚霞农场'],
    diff: ['简单', '普通', '困难', '专家'],
    helpTitle: '玩法', go: '开始戳！', tipTitle: '提示',
    tips: ['移动或拖动来瞄准，点击发射。键盘：← → 瞄准，空格发射。',
      '连续命中不失手，连击会让得分倍增！',
      '千万别戳黑色炸弹——每个都会扣一颗心。',
      '金气球值150分，星星气球送金币，粉色气球回复一颗心。',
      '花15金币购买三连发，10秒内一次射出三支飞镖。']
  }
};
const S = I18N[LANG];
const t = (k, v) => { let s = S[k]; if (s == null) s = k; if (v) for (const x in v) s = s.replace('{' + x + '}', v[x]); return s; };
const levelName = L => (LANG === 'zh' ? LEVEL_ZH : LEVEL_EN)[L - 1];
const diffIdx = L => L <= 10 ? 0 : L <= 25 ? 1 : L <= 40 ? 2 : 3;

/* ================= progress ================= */
function defaultProgress() { return { unlocked: 1, stars: new Array(50).fill(0), best: 0, endlessBest: 0, coins: 0, music: true, sfx: true }; }
function loadProgress() {
  const d = defaultProgress();
  try {
    const o = JSON.parse(localStorage.getItem(STORE_KEY));
    if (o && typeof o === 'object') {
      if (Number.isFinite(o.unlocked)) d.unlocked = Math.max(1, o.unlocked | 0);
      if (Array.isArray(o.stars)) for (let i = 0; i < 50; i++) d.stars[i] = Math.max(0, Math.min(3, o.stars[i] | 0));
      ['best', 'endlessBest', 'coins'].forEach(k => { if (Number.isFinite(o[k])) d[k] = Math.max(0, o[k] | 0); });
      if (typeof o.music === 'boolean') d.music = o.music;
      if (typeof o.sfx === 'boolean') d.sfx = o.sfx;
    }
  } catch (e) { /* ignore */ }
  return d;
}
let P = loadProgress();
function saveProgress() { try { localStorage.setItem(STORE_KEY, JSON.stringify(P)); } catch (e) { /* ignore */ } }
function recordWin(L, stars, score) {
  P.stars[L - 1] = Math.max(P.stars[L - 1] || 0, stars);
  if (L === P.unlocked) P.unlocked += 1;
  P.best = Math.max(P.best, score);
  saveProgress();
}

/* ================= levels ================= */
function levelParams(L) {
  const target = Math.round((100 + 5 * L) / 5) * 5;
  const normals = ['red', 'yellow'];
  if (L >= 6) normals.push('green');
  if (L >= 11) normals.push('blue');
  if (L >= 21) normals.push('purple');
  return {
    level: L, timed: true, target,
    two: Math.round(target * 1.4 / 5) * 5,
    three: Math.round(target * 1.8 / 5) * 5,
    time: L <= 10 ? 75 : L <= 20 ? 70 : L <= 30 ? 65 : L <= 40 ? 60 : 55,
    speed: 1 + 0.02 * (L - 1),
    maxB: 5 + Math.floor((L - 1) / 5),
    interval: Math.max(0.5, 1.1 - 0.012 * (L - 1)),
    normals, pink: L >= 11, star: L >= 11, gold: L >= 21, bomb: L >= 6,
    bombFrac: L >= 6 ? Math.min(0.12, 0.06 + 0.0015 * (L - 6)) : 0
  };
}
function endlessParams(step) {
  const normals = ['red', 'yellow', 'green', 'blue'];
  if (step >= 1) normals.push('purple');
  return {
    level: 0, timed: false, step, target: 0, time: 0,
    speed: 1 + 0.10 * step, maxB: Math.min(16, 6 + step), interval: Math.max(0.5, 1.0 - 0.03 * step),
    normals, pink: true, star: true, gold: step >= 2, bomb: true, bombFrac: Math.min(0.2, 0.10 + 0.015 * step)
  };
}

/* ================= RNG (seedable, for deterministic bot tests) ================= */
let rngState = (Date.now() ^ 0x9e3779b9) >>> 0;
function rng() {
  rngState = (rngState + 0x6D2B79F5) >>> 0;
  let x = rngState;
  x = Math.imul(x ^ (x >>> 15), x | 1);
  x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
}
const rr = (a, b) => a + rng() * (b - a);

/* ================= DOM ================= */
const $ = id => document.getElementById(id);
const levelsEl = $('ba-levels'), gameEl = $('ba-game'), cv = $('ba-canvas'), cf = $('ba-confetti');
const ctx = cv.getContext('2d'), cctx = cf.getContext('2d');
const modalEl = $('ba-modal'), cardEl = $('ba-card');
document.documentElement.lang = LANG === 'zh' ? 'zh-CN' : 'en';

/* ================= images ================= */
const IMG = {};
let imgsLoaded = 0, imgsTotal = 0;
function loadImg(key, path) {
  imgsTotal++;
  const im = new Image();
  im.onload = im.onerror = () => { imgsLoaded++; };
  im.src = path + ASSET_V;
  IMG[key] = im;
}
['red', 'yellow', 'green', 'blue', 'purple', 'gold', 'pink', 'star', 'bomb'].forEach(n => loadImg(n, 'images/balloon-' + n + '.webp'));
loadImg('bg', 'images/bg.webp'); loadImg('dart', 'images/dart.webp'); loadImg('sling', 'images/slingshot.webp');
const ok = im => im && im.complete && im.naturalWidth > 0;

/* ================= audio (shared library) ================= */
const SND = { tap: 'ui_tap.mp3', back: 'ui_back.mp3', shoot: 'tile_select.mp3', pop: 'match_success.mp3', combo: 'combo.mp3',
  triple: 'shuffle.mp3', fail: 'match_fail.mp3', bomb: 'collision.mp3', win: 'settle.mp3' };
const audioCache = {};
let testMode = false, bgm = null, audioUnlocked = false;
function sfx(n) {
  if (testMode || !P.sfx || !SND[n]) return;
  try {
    let a = audioCache[n];
    if (!a) a = audioCache[n] = new Audio('/shared/audio/' + SND[n]);
    a.currentTime = 0;
    const pr = a.play(); if (pr && pr.catch) pr.catch(() => {});
  } catch (e) { /* ignore */ }
}
function musicSync() {
  if (testMode) return;
  try {
    if (!bgm) { bgm = new Audio('/shared/audio/bgm.mp3'); bgm.loop = true; bgm.volume = 0.35; }
    if (P.music && audioUnlocked && !document.hidden) { const pr = bgm.play(); if (pr && pr.catch) pr.catch(() => {}); }
    else bgm.pause();
  } catch (e) { /* ignore */ }
}
function unlockAudio() { if (audioUnlocked) return; audioUnlocked = true; musicSync(); }
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, unlockAudio, { passive: true }));

/* ================= game state ================= */
let G = null, inGame = false, modalOpen = false, helpOpen = false, modalOpenedAt = 0, inputBlockUntil = 0;
const keys = { left: false, right: false };
let confetti = [];

const oX = () => W / 2;
const oY = () => H - SLING - SLING_PAD + 0.37 * SLING;
const curParams = () => G.mode === 'endless' ? G.ep : G.p;

function newGame(mode, L) {
  const p = mode === 'endless' ? endlessParams(0) : levelParams(L);
  G = {
    mode, level: L || 0, p, ep: mode === 'endless' ? p : null,
    t: 0, timeLeft: p.time, score: 0, hearts: MAX_HEARTS, streak: 0, bestStreak: 0,
    balloons: [], darts: [], shards: [], rings: [], popups: [], clouds: [],
    cooldown: 0, tripleLeft: 0, spawnT: 0, flash: 0, shake: 0,
    started: false, paused: false, over: false, result: null, endStep: 0, targetShown: false,
    aimAng: 0, aimDist: 360, shots: 0, pops: 0, misses: 0, minPoppable: 99, coinsRun: 0, runTripleBuys: 0
  };
  for (let i = 0; i < 5; i++) G.clouds.push({ x: rr(0, W), y: rr(40, H * 0.55), s: rr(0.6, 1.3), v: rr(4, 11) });
  prefill();
}

/* ---------- spawning ---------- */
function visiblePoppable() {
  let n = 0;
  for (const b of G.balloons) if (b.type !== 'bomb' && b.y - b.R < H && b.y + b.R > 0) n++;
  return n;
}
function hasType(tp) { return G.balloons.some(b => b.type === tp); }
function pickType(p, poppableOnly) {
  const list = [];
  let sum = 0;
  p.normals.forEach(n => { list.push([n, NORMAL_W[n]]); sum += NORMAL_W[n]; });
  const rare = 0.06 * sum;
  if (p.pink && !hasType('pink')) list.push(['pink', rare]);
  if (p.star && !hasType('star')) list.push(['star', rare]);
  if (p.gold && !hasType('gold')) list.push(['gold', rare]);
  if (p.bomb && !poppableOnly) {
    const bombs = G.balloons.filter(b => b.type === 'bomb').length;
    if (bombs < Math.min(p.maxB - 3, Math.max(1, Math.floor(p.maxB * 0.25)))) {
      const total = list.reduce((a, x) => a + x[1], 0);
      list.push(['bomb', p.bombFrac / (1 - p.bombFrac) * total]);
    }
  }
  let total = list.reduce((a, x) => a + x[1], 0), r = rng() * total;
  for (const [n, w] of list) { r -= w; if (r <= 0) return n; }
  return list[0][0];
}
function pickX(R, y) {
  let best = W / 2, bd = -1;
  for (let i = 0; i < 6; i++) {
    const x = rr(R + 30, W - R - 30);
    let d = 1e9;
    for (const b of G.balloons) if (Math.abs(b.y - y) < R * 2.6) d = Math.min(d, Math.abs(b.baseX - x));
    if (d > bd) { bd = d; best = x; }
  }
  return best;
}
function spawnBalloon(y, poppableOnly) {
  const p = curParams(), type = pickType(p, poppableOnly), def = TYPES[type], R = def.r * BS;
  const amp = rr(8, 22), x = pickX(R, y);
  G.balloons.push({ type, R, baseX: x, x, y, amp, freq: rr(0.8, 1.6), phase: rr(0, 6.28),
    speed: 55 * p.speed * def.f * rr(0.94, 1.06), tilt: 0 });
}
function prefill() {
  const p = curParams();
  for (let i = 0; i < p.maxB; i++) spawnBalloon(H * (0.3 + 0.6 * (i + rng() * 0.6) / p.maxB), i < 3);
}
function spawnStep(dt) {
  const p = curParams();
  G.spawnT -= dt;
  // hard rule: at least 3 poppable balloons visible at any moment
  let guard = 0;
  while (visiblePoppable() < 3 && guard++ < 4) spawnBalloon(H + TYPES.red.r * BS * 0.2, true);
  if (G.spawnT <= 0 && G.balloons.length < p.maxB) {
    spawnBalloon(H + TYPES.red.r * BS * 1.1, false);
    G.spawnT = p.interval * rr(0.85, 1.15);
  }
}

/* ---------- aim / shoot ---------- */
function aimTo(x, y) {
  const dx = x - oX(), dy = y - oY();
  let ang = Math.atan2(dx, -dy);
  if (ang > MAX_ANG) ang = MAX_ANG; else if (ang < -MAX_ANG) ang = -MAX_ANG;
  G.aimAng = ang;
  G.aimDist = Math.max(90, Math.min(520, Math.hypot(dx, dy)));
}
const aimX = () => oX() + Math.sin(G.aimAng) * G.aimDist;
const aimY = () => oY() - Math.cos(G.aimAng) * G.aimDist;
function fire() {
  if (!G || G.over || G.paused || !G.started) return false;
  if (G.cooldown > 0) return false;           // cooldown: ignored, no sound
  G.cooldown = COOLDOWN;
  const angs = G.tripleLeft > 0 ? [G.aimAng - FAN, G.aimAng, G.aimAng + FAN] : [G.aimAng];
  const vol = { pending: angs.length, hit: false };
  angs.forEach(a => G.darts.push({ x: oX(), y: oY(), dx: Math.sin(a), dy: -Math.cos(a), ang: a, vol, out: false }));
  G.shots++;
  sfx('shoot');
  return true;
}
function volleyResolve(vol) {
  vol.pending--;
  if (vol.pending <= 0 && !vol.hit) { G.streak = 0; G.misses++; }
}

/* ---------- pop / effects ---------- */
function burst(x, y, color) {
  const n = 6 + ((rng() * 3) | 0);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + rr(-0.3, 0.3), sp = rr(130, 280);
    G.shards.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, rot: rr(0, 6), vr: rr(-12, 12), life: 0, max: rr(0.55, 0.85),
      size: rr(15, 25), color: i % 3 === 2 ? '#ffffff' : color });
  }
  G.rings.push({ x, y, life: 0, max: 0.42, color: '#ffc933' });
}
function popup(x, y, text, color) { G.popups.push({ x, y, text, life: 0, max: 1.0, color: color || '#fff' }); }
function popBalloon(b, vol) {
  const i = G.balloons.indexOf(b); if (i >= 0) G.balloons.splice(i, 1);
  vol.hit = true;
  const def = TYPES[b.type];
  if (b.type === 'bomb') {
    burst(b.x, b.y, '#444444'); burst(b.x, b.y, '#e0594b');
    G.hearts = Math.max(0, G.hearts - 1); G.streak = 0; G.flash = 0.5; G.shake = 0.35;
    popup(b.x, b.y - 20, '-1 ♥', '#ff5a4a');
    sfx('bomb');
    if (G.hearts <= 0) endRun('hearts');
    return;
  }
  G.streak++; G.bestStreak = Math.max(G.bestStreak, G.streak); G.pops++;
  const pts = Math.floor(def.pts * (10 + Math.min(G.streak, 10)) / 10);
  G.score += pts;
  burst(b.x, b.y, def.color);
  popup(b.x, b.y - 10, '+' + pts, b.type === 'gold' || b.type === 'star' ? '#ffd24a' : '#ffffff');
  if (b.type === 'star') { P.coins += 5; G.coinsRun += 5; saveProgress(); popup(b.x, b.y + 34, '+5', '#ffd24a'); }
  if (b.type === 'pink') { G.hearts = Math.min(MAX_HEARTS, G.hearts + 1); popup(b.x, b.y + 34, '+1 ♥', '#ff7eb6'); }
  if (b.type === 'gold' || b.type === 'star') sfx('combo');
  else if (b.type === 'pink') sfx('pop');
  else sfx(G.streak >= 3 ? 'combo' : 'pop');
  if (G.mode === 'level' && G.score >= G.p.target) {
    if (END_ON_TARGET) endRun('target');
    else if (!G.targetShown) { G.targetShown = true; toast(t('targetHit')); }
  }
}

/* ================= update ================= */
function update(dt) {
  if (!G || G.over || G.paused || !G.started) return;
  if (Bot.enabled) Bot.step(dt);
  G.t += dt;
  G.cooldown = Math.max(0, G.cooldown - dt);
  G.tripleLeft = Math.max(0, G.tripleLeft - dt);
  G.flash = Math.max(0, G.flash - dt); G.shake = Math.max(0, G.shake - dt);
  if (keys.left || keys.right) {
    const na = G.aimAng + (keys.right ? 1 : 0) * 0.9 * dt - (keys.left ? 1 : 0) * 0.9 * dt;
    G.aimAng = Math.max(-MAX_ANG, Math.min(MAX_ANG, na));
  }
  if (G.mode === 'endless') {
    const step = Math.floor(G.t / 45);
    if (step !== G.endStep) { G.endStep = step; G.ep = endlessParams(step); toast(t('speedUp')); }   // +0.10 speed, +1 maxBalloons per 45 s
  } else {
    G.timeLeft -= dt;
    if (G.timeLeft <= 0) { G.timeLeft = 0; endRun('time'); if (G.over) return; }
  }
  spawnStep(dt);
  const vp = visiblePoppable(); if (vp < G.minPoppable) G.minPoppable = vp;

  for (const b of G.balloons) {
    b.y -= b.speed * dt;
    const nx = b.baseX + Math.sin(G.t * b.freq + b.phase) * b.amp;
    b.tilt = (nx - b.x) * 0.02; b.x = nx;
  }
  G.balloons = G.balloons.filter(b => b.y > -105);           // escaped: silent, no penalty

  for (let i = G.darts.length - 1; i >= 0; i--) {
    const d = G.darts[i];
    const px = d.x, py = d.y, step = DART_SPEED * dt;
    d.x += d.dx * step; d.y += d.dy * step;
    if (!d.out) {
      let hitB = null, ht = 2;
      const sx = d.x - px, sy = d.y - py, sl = sx * sx + sy * sy || 1;
      for (const b of G.balloons) {
        let u = ((b.x - px) * sx + (b.y - py) * sy) / sl; u = Math.max(0, Math.min(1, u));
        const cx = px + sx * u, cy = py + sy * u;
        if (Math.hypot(b.x - cx, b.y - cy) <= b.R && u < ht) { ht = u; hitB = b; }
      }
      if (hitB) {
        G.darts.splice(i, 1);
        popBalloon(hitB, d.vol); volleyResolve(d.vol);
        if (G.over) return;
        continue;
      }
      if (d.y < -8 || d.x < -8 || d.x > W + 8) { d.out = true; volleyResolve(d.vol); }
    }
    if (d.out && (d.y + DART_LEN < -10 || d.x < -DART_LEN - 20 || d.x > W + DART_LEN + 20)) G.darts.splice(i, 1);
  }

  G.shards.forEach(s => { s.life += dt; s.vy += 620 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.vr * dt; });
  G.shards = G.shards.filter(s => s.life < s.max);
  G.rings.forEach(r => r.life += dt); G.rings = G.rings.filter(r => r.life < r.max);
  G.popups.forEach(p => p.life += dt); G.popups = G.popups.filter(p => p.life < p.max);
  G.clouds.forEach(c => { c.x += c.v * dt; if (c.x > W + 140) { c.x = -140; c.y = rr(40, H * 0.55); } });
}

/* ================= end of run ================= */
function stars3(score) { const p = G.p; return score >= p.three ? 3 : score >= p.two ? 2 : score >= p.target ? 1 : 0; }
function starsByTime() { const frac = G.t / G.p.time; return frac <= 0.5 ? 3 : frac <= 0.7 ? 2 : 1; }   // same rule as fishing: <=50% of time -> 3 stars, <=70% -> 2 stars
function endRun(reason) {
  if (G.over) return;
  G.over = true;
  if (G.mode === 'endless') {
    G.result = 'endless';
    G.newBest = G.score > P.endlessBest;
    if (G.newBest) P.endlessBest = G.score;
    saveProgress();
    sfx('fail');
    if (!testMode) setTimeout(showEndlessEnd, 650);
    return;
  }
  if ((reason === 'time' || reason === 'target') && G.score >= G.p.target) {
    G.result = 'win'; G.stars = reason === 'target' ? starsByTime() : stars3(G.score); G.coinsWin = G.stars * 10 + 5;
    P.coins += G.coinsWin;
    recordWin(G.level, G.stars, G.score);
    if (window.PlayMiniProgress) PlayMiniProgress.reportLevel('balloon-shooter', G.level);   // cross-device: highest cleared level
    sfx('win');
    if (!testMode) { startConfetti(); setTimeout(showWin, 750); }
  } else {
    G.result = 'lose'; G.failReason = reason;
    sfx('fail');
    if (!testMode) setTimeout(showFail, 650);
  }
}

/* ================= rendering ================= */
function resize() {
  if (gameEl.hidden) return;
  const r = gameEl.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  SC = r.width / W; H = r.height / SC; PX = SC * dpr;
  cv.width = cf.width = Math.round(r.width * dpr); cv.height = cf.height = Math.round(r.height * dpr);
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 120));

function cloudShape(c) {
  ctx.save(); ctx.translate(c.x, c.y); ctx.scale(c.s, c.s);
  ctx.fillStyle = 'rgba(255,255,255,.82)';
  ctx.beginPath(); ctx.arc(-34, 6, 22, 0, 7); ctx.arc(-6, -6, 30, 0, 7); ctx.arc(30, 2, 25, 0, 7); ctx.arc(54, 10, 16, 0, 7); ctx.rect(-50, 6, 104, 20); ctx.fill();
  ctx.restore();
}
function drawBg() {
  const im = IMG.bg;
  if (ok(im)) {
    const s = Math.max(W / im.naturalWidth, H / im.naturalHeight);
    const w = im.naturalWidth * s, h = im.naturalHeight * s;
    ctx.drawImage(im, (W - w) / 2, H - h, w, h);       // cover-fit, anchored to the bottom so the farm scenery stays visible
  } else { ctx.fillStyle = '#bfe0f5'; ctx.fillRect(0, 0, W, H); }
}
function drawBalloon(b) {
  const def = TYPES[b.type], im = IMG[b.type];
  ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.tilt);
  if (ok(im)) ctx.drawImage(im, -BS / 2, -def.cy * BS, BS, BS);
  ctx.restore();
}
function drawDart(x, y, ang, alpha) {
  const im = IMG.dart; if (!ok(im)) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(ang);
  ctx.drawImage(im, -DART_LEN / 2, 0, DART_LEN, DART_LEN);   // tip is at the top of the sprite
  ctx.restore();
}
function render() {
  if (!G || !cv.width) return;
  ctx.setTransform(PX, 0, 0, PX, 0, 0);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  if (G.shake > 0) ctx.translate(rr(-1, 1) * G.shake * 14, rr(-1, 1) * G.shake * 14);
  drawBg();
  G.clouds.forEach(cloudShape);
  G.balloons.forEach(drawBalloon);
  // slingshot + loaded dart
  const sl = IMG.sling;
  if (ok(sl)) ctx.drawImage(sl, W / 2 - SLING / 2, H - SLING - SLING_PAD, SLING, SLING);
  const ready = 1 - G.cooldown / COOLDOWN;
  if (!G.over) {
    drawDart(oX() + Math.sin(G.aimAng) * 48, oY() - Math.cos(G.aimAng) * 48, G.aimAng, Math.max(0, Math.min(1, ready)));
  }
  G.darts.forEach(d => drawDart(d.x, d.y, d.ang, 1));
  // aim line + target ring
  if (!G.over && G.started) {
    const ax = aimX(), ay = aimY();
    ctx.save();
    ctx.lineCap = 'round';
    ctx.setLineDash([12, 10]);
    ctx.strokeStyle = 'rgba(90,61,10,.28)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(oX(), oY()); ctx.lineTo(ax, ay); ctx.stroke();
    ctx.strokeStyle = '#ffc933'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(oX(), oY()); ctx.lineTo(ax, ay); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(90,61,10,.35)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(ax, ay, 15, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#ffc933'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(ax, ay, 15, 0, 7); ctx.stroke();
    ctx.fillStyle = '#ffc933'; ctx.beginPath(); ctx.arc(ax, ay, 3.5, 0, 7); ctx.fill();
    ctx.restore();
  }
  // effects (centered on the popped balloon)
  G.rings.forEach(r => {
    const k = r.life / r.max, e = 1 - (1 - k) * (1 - k);
    ctx.save(); ctx.globalAlpha = 1 - k;
    ctx.fillStyle = 'rgba(255,244,190,.55)'; ctx.beginPath(); ctx.arc(r.x, r.y, 14 + 70 * e, 0, 7); ctx.fill();
    ctx.strokeStyle = r.color; ctx.lineWidth = 9 * (1 - k) + 2; ctx.beginPath(); ctx.arc(r.x, r.y, 16 + 78 * e, 0, 7); ctx.stroke();
    ctx.restore();
  });
  G.shards.forEach(s => {
    const k = s.life / s.max;
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot); ctx.globalAlpha = 1 - k * k;
    ctx.fillStyle = s.color; ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-s.size / 2, -s.size / 3); ctx.lineTo(s.size / 2, 0); ctx.lineTo(-s.size / 4, s.size / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  });
  G.popups.forEach(p => {
    const k = p.life / p.max, sc = k < 0.15 ? 0.6 + (k / 0.15) * 0.65 : 1.25 - Math.min(0.25, (k - 0.15));
    ctx.save(); ctx.globalAlpha = k < 0.65 ? 1 : 1 - (k - 0.65) / 0.35;
    ctx.translate(p.x, p.y - 80 * (1 - (1 - k) * (1 - k))); ctx.scale(sc, sc);
    ctx.font = '900 38px -apple-system,"Segoe UI",Roboto,"PingFang SC",Arial,sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = 8; ctx.strokeStyle = '#5a3d0a'; ctx.strokeText(p.text, 0, 0);
    ctx.fillStyle = p.color; ctx.fillText(p.text, 0, 0);
    ctx.restore();
  });
  ctx.restore();
  if (G.flash > 0) { ctx.fillStyle = 'rgba(224,60,40,' + (0.42 * G.flash / 0.5).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
  // confetti on its own transparent canvas (above the win panel)
  cctx.setTransform(PX, 0, 0, PX, 0, 0); cctx.clearRect(0, 0, W, H);
  if (confetti.length) {
    confetti.forEach(c => {
      c.vy += 260 * 0.016; c.x += c.vx * 0.016 + Math.sin(c.t) * 0.6; c.y += c.vy * 0.016; c.t += 0.12; c.rot += c.vr;
      cctx.save(); cctx.translate(c.x, c.y); cctx.rotate(c.rot); cctx.fillStyle = c.color; cctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); cctx.restore();
    });
    confetti = confetti.filter(c => c.y < H + 30);
  }
}
function startConfetti() {
  const cols = ['#ffd24a', '#ff7a45', '#e0594b', '#9fcf8f', '#6fb5e8', '#c78ae0', '#ffffff'];
  for (let i = 0; i < 140; i++) confetti.push({ x: rr(0, W), y: rr(-H * 0.5, -10), vx: rr(-60, 60), vy: rr(40, 200), t: rr(0, 6), rot: rr(0, 6), vr: rr(-0.2, 0.2),
    w: rr(8, 14), h: rr(5, 9), color: cols[(rng() * cols.length) | 0] });
}

/* ================= HUD ================= */
const hud = { hname: $('ba-hname'), hearts: $('ba-hearts'), coins: $('ba-hcoins').querySelector('b'), score: $('ba-hscore'), combo: $('ba-combo'),
  tfill: $('ba-tfill'), ttext: $('ba-ttext'), triple: $('ba-triple'), tname: $('ba-tname'), tprice: $('ba-tprice') };
const hc = {};
function setText(el, key, v) { if (hc[key] !== v) { hc[key] = v; el.textContent = v; } }
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const clock = s => { s = Math.ceil(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function buildHearts() {
  hud.hearts.innerHTML = '';
  for (let i = 0; i < MAX_HEARTS; i++) { const im = document.createElement('img'); im.src = 'images/ui/heart.webp'; im.alt = ''; hud.hearts.appendChild(im); }
  hc.hearts = null;
}
function syncHud() {
  if (!G) return;
  setText(hud.coins, 'coins', fmt(P.coins));
  if (hc.hearts !== G.hearts) { hc.hearts = G.hearts; [...hud.hearts.children].forEach((im, i) => im.classList.toggle('ba-lost', i >= G.hearts)); }
  if (G.mode === 'endless') {
    hud.score.innerHTML = '<span>' + t('score') + ' ' + fmt(G.score) + '</span> <small>' + t('best') + ' ' + fmt(Math.max(P.endlessBest, G.score)) + '</small>';
    setText(hud.ttext, 'tt', t('lv', { n: G.endStep + 1 }) + ' · ' + clock(G.t));
    const f = (G.t % 45) / 45; hud.tfill.style.transform = 'scaleX(' + f.toFixed(3) + ')';
  } else {
    const sc = fmt(G.score), key = sc + '/' + G.p.target + (G.score >= G.p.target ? 'ok' : '');
    if (hc.sc !== key) { hc.sc = key; hud.score.innerHTML = '<span class="' + (G.score >= G.p.target ? 'ba-score-ok' : '') + '">' + t('score') + ' ' + sc + '</span> <small>/ ' + fmt(G.p.target) + '</small>'; }
    setText(hud.ttext, 'tt', t('time') + ' ' + clock(G.timeLeft));
    hud.tfill.style.transform = 'scaleX(' + (G.timeLeft / G.p.time).toFixed(3) + ')';
  }
  const showCombo = G.streak >= 2;
  if (hc.cb !== (showCombo ? G.streak : 0)) { hc.cb = showCombo ? G.streak : 0; hud.combo.hidden = !showCombo; hud.combo.textContent = t('combo') + ' ×' + G.streak; }
  const active = G.tripleLeft > 0, afford = P.coins >= TRIPLE_COST;
  const tk = (active ? 'a' + Math.ceil(G.tripleLeft) : 'i') + afford;
  if (hc.tr !== tk) {
    hc.tr = tk;
    hud.triple.classList.toggle('ba-on', active); hud.triple.classList.toggle('ba-off', !active && !afford);
    hud.triple.setAttribute('aria-disabled', (!active && !afford) ? 'true' : 'false');
    hud.tname.textContent = t('tripleShot');
    hud.tprice.innerHTML = active ? Math.ceil(G.tripleLeft) + 's' : '<img src="images/ui/coin.webp" alt="">' + TRIPLE_COST;
  }
}

/* ================= toasts / modal ================= */
let toastTimer = 0;
function toast(msg, onMap) {
  const el = onMap ? $('ba-maptoast') : $('ba-toast');
  el.textContent = msg; el.classList.add('ba-show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('ba-show'), 1700);
}
function openModal(html, acts) {
  modalEl.hidden = false; cardEl.innerHTML = html; modalOpen = true; modalOpenedAt = performance.now();
  cardEl.querySelectorAll('[data-act]').forEach(el => el.addEventListener('click', ev => {
    if (performance.now() - modalOpenedAt < 250) return;      // popup touch-through guard
    const a = el.getAttribute('data-act');
    if (a !== 'back' && a !== 'map') sfx('tap');
    if (acts[a]) acts[a](el, ev);
  }));
}
function closeModal() { modalEl.hidden = true; modalOpen = false; cardEl.innerHTML = ''; inputBlockUntil = performance.now() + 250; }
const swLabel = (k, on) => '<img src="images/ui/sound-' + (on ? 'on' : 'off') + '.webp" alt=""> ' + t(k) + ' ' + t(on ? 'on' : 'off');

function showPause() {
  if (!G || G.over || G.paused || !G.started || modalOpen) return;
  G.paused = true;
  const tip = S.tips[(Math.random() * S.tips.length) | 0];
  openModal('<h3>' + t('paused') + '</h3>' +
    '<button class="ba-btn ba-btn-primary" data-act="cont" type="button">▶ ' + t('continue') + '</button>' +
    '<button class="ba-btn ba-btn-secondary" data-act="restart" type="button">' + t('restart') + '</button>' +
    '<button class="ba-btn ba-btn-secondary" data-act="map" type="button">' + t('backLevels') + '</button>' +
    '<div class="ba-sw"><button data-act="music" type="button" class="' + (P.music ? '' : 'ba-offstate') + '">♪ ' + t('music') + ' ' + t(P.music ? 'on' : 'off') + '</button>' +
    '<button data-act="sound" type="button" class="' + (P.sfx ? '' : 'ba-offstate') + '">' + swLabel('sound', P.sfx) + '</button></div>' +
    '<p>' + t('tipTitle') + ': ' + tip + '</p>', {
    cont: resumeGame,
    restart: () => startGame(G.mode, G.level),
    map: () => { sfx('back'); backToMap(); },
    music: el => { P.music = !P.music; saveProgress(); musicSync(); el.textContent = '♪ ' + t('music') + ' ' + t(P.music ? 'on' : 'off'); el.classList.toggle('ba-offstate', !P.music); },
    sound: el => { P.sfx = !P.sfx; saveProgress(); el.innerHTML = swLabel('sound', P.sfx); el.classList.toggle('ba-offstate', !P.sfx); }
  });
}
function resumeGame() { if (!G) return; closeModal(); G.paused = false; }

function showHelp() {
  helpOpen = true;
  openModal('<h3>' + t('helpTitle') + '</h3><ul class="ba-tips">' + S.tips.map(x => '<li>' + x + '</li>').join('') + '</ul>' +
    (G.mode === 'level' ? '<p>' + t('needPts', { n: G.p.target }) + '</p>' : '') +
    '<button class="ba-btn ba-btn-primary" data-act="go" type="button">' + t('go') + '</button>', {
    go: () => { helpOpen = false; try { localStorage.setItem(HELP_KEY, '1'); } catch (e) { /* ignore */ } closeModal(); G.started = true; }
  });
}
function statRow(label, val) { return '<div class="ba-stat"><span>' + label + '</span><b>' + val + '</b></div>'; }
const coinImg = '<img src="images/ui/coin.webp" alt="">';
function showWin() {
  const stars = G.stars; let row = '';
  for (let i = 0; i < 3; i++) row += '<img src="images/ui/' + (i < stars ? 'star' : 'star-empty') + '.webp" alt="">';
  openModal('<img class="ba-bigstar" src="images/star.webp" alt=""><h3>' + t('levelClear') + '</h3><div class="ba-starsrow">' + row + '</div>' +
    statRow(t('score'), fmt(G.score)) + statRow(t('target'), fmt(G.p.target)) + statRow(t('coinsEarned'), coinImg + ' +' + G.coinsWin) +
    (G.level < 50 ? '<button class="ba-btn ba-btn-primary" data-act="next" type="button">' + t('nextLevel') + '</button>' : '') +
    '<div class="ba-row"><button class="ba-btn ba-btn-secondary" data-act="replay" type="button">' + t('replay') + '</button>' +
    '<button class="ba-btn ba-btn-secondary" data-act="map" type="button">' + t('backMap') + '</button></div>', {
    next: () => startGame('level', G.level + 1),
    replay: () => startGame('level', G.level),
    map: () => { sfx('back'); backToMap(); }
  });
}
function showFail() {
  openModal('<h3>' + t(G.failReason === 'hearts' ? 'outOfHearts' : 'timesUp') + '</h3>' +
    statRow(t('score'), fmt(G.score)) + statRow(t('target'), fmt(G.p.target)) +
    '<button class="ba-btn ba-btn-primary" data-act="retry" type="button">' + t('retry') + '</button>' +
    '<button class="ba-btn ba-btn-secondary" data-act="map" type="button">' + t('backMap') + '</button>', {
    retry: () => startGame('level', G.level),
    map: () => { sfx('back'); backToMap(); }
  });
}
function showEndlessEnd() {
  openModal('<img class="ba-bigstar" src="images/star.webp" alt=""><h3>' + t('runOver') + '</h3>' +
    (G.newBest ? '<p><b>' + t('newBest') + '</b></p>' : '') +
    statRow(t('score'), fmt(G.score)) + statRow(t('best'), fmt(P.endlessBest)) + statRow(t('combo'), '×' + G.bestStreak) +
    '<button class="ba-btn ba-btn-primary" data-act="retry" type="button">' + t('retry') + '</button>' +
    '<button class="ba-btn ba-btn-secondary" data-act="map" type="button">' + t('backMap') + '</button>', {
    retry: () => startGame('endless'),
    map: () => { sfx('back'); backToMap(); }
  });
}

/* ================= flow ================= */
function startGame(mode, L) {
  if (mode === 'level' && L > P.unlocked) { toast(t('locked'), true); return; }
  inGame = true; levelsEl.hidden = true; gameEl.hidden = false; document.body.classList.add('ba-playing');
  closeModal(); confetti = []; helpOpen = false;
  resize();
  newGame(mode, L);
  buildHearts(); Object.keys(hc).forEach(k => delete hc[k]);
  hud.hname.textContent = mode === 'endless' ? '∞ ' + t('endlessName') : L + '. ' + levelName(L);
  inputBlockUntil = performance.now() + 350;                // ignore the tap that opened the level
  let seen = false; try { seen = localStorage.getItem(HELP_KEY) === '1'; } catch (e) { /* ignore */ }
  if (!seen) showHelp(); else G.started = true;
  if (typeof gtag === 'function') gtag('event', 'level_start', { game: 'balloon-shooter', level: mode === 'endless' ? 'endless' : L });
}
function backToMap() {
  inGame = false; G = null; closeModal(); confetti = [];
  gameEl.hidden = true; levelsEl.hidden = false; document.body.classList.remove('ba-playing');
  renderMap(false);
}
function buyTriple() {
  if (!G || G.over || G.paused || !G.started || modalOpen) return;
  if (P.coins < TRIPLE_COST) { toast(t('noCoins')); return; }
  P.coins -= TRIPLE_COST; saveProgress();
  G.tripleLeft += TRIPLE_TIME; G.runTripleBuys++;
  sfx('triple'); toast(t('tripleOn'));
}

/* ================= input ================= */
function canInput() {
  return inGame && G && G.started && !G.over && !G.paused && !modalOpen && !helpOpen && !gameEl.hidden && performance.now() >= inputBlockUntil;
}
function toWorld(e) { const r = gameEl.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
document.addEventListener('pointermove', e => { if (!canInput()) return; const p = toWorld(e); aimTo(p[0], p[1]); }, { passive: true });
document.addEventListener('pointerdown', e => {
  if (!canInput()) return;
  if (e.target.closest && e.target.closest('button')) return;   // HUD buttons keep their own taps
  const p = toWorld(e); aimTo(p[0], p[1]); fire();
});
document.addEventListener('keydown', e => {
  if (!inGame || !G) return;
  if (e.key === 'Escape') { if (G.paused && modalOpen && !G.over) resumeGame(); else showPause(); e.preventDefault(); return; }
  if (!canInput()) return;
  if (e.key === 'ArrowLeft') { keys.left = true; e.preventDefault(); }
  else if (e.key === 'ArrowRight') { keys.right = true; e.preventDefault(); }
  else if (e.key === ' ' || e.code === 'Space') { fire(); e.preventDefault(); }
});
document.addEventListener('keyup', e => { if (e.key === 'ArrowLeft') keys.left = false; else if (e.key === 'ArrowRight') keys.right = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden && inGame && G && !G.over && G.started && !testMode) showPause(); musicSync(); });
$('ba-pause').addEventListener('click', () => { if (performance.now() < inputBlockUntil) return; sfx('tap'); showPause(); });
hud.triple.addEventListener('click', () => { if (performance.now() < inputBlockUntil) return; buyTriple(); });

/* ================= level map ================= */
function totalStars() { return P.stars.reduce((a, b) => a + b, 0); }
function renderMap(scroll) {
  $('ba-name').innerHTML = LANG === 'zh' ? '气球<span>射手</span>' : 'Balloon <span>Shooter</span>';
  $('ba-subtitle').textContent = t('subtitle');
  $('ba-backtxt').textContent = t('allGames');
  $('ba-mapcoins').querySelector('b').textContent = fmt(P.coins);
  $('ba-mapstars').querySelector('span').textContent = totalStars() + '/150';
  const started = P.unlocked > 1 || totalStars() > 0;
  $('ba-start').innerHTML = '▶ ' + t(started ? 'continue' : 'start') + (started ? ' · ' + Math.min(P.unlocked, 50) : '');
  $('ba-endless').innerHTML = '∞ ' + (P.endlessBest > 0 ? t('endlessBest', { n: fmt(P.endlessBest) }) : t('endless'));
  $('ba-mapmusic').textContent = '♪ ' + t('music') + ' ' + t(P.music ? 'on' : 'off');
  $('ba-mapsound').innerHTML = swLabel('sound', P.sfx);
  const dcls = ['ba-easy', 'ba-medium', 'ba-hard', 'ba-expert'];
  let html = '';
  for (let w = 0; w < 5; w++) {
    let ws = 0; for (let i = 0; i < 10; i++) ws += P.stars[w * 10 + i];
    html += '<div class="ba-world"><h2>' + S.worlds[w] + '</h2><span><img src="images/ui/star.webp" alt="">' + ws + '/30 · ' + (w * 10 + 1) + '–' + (w * 10 + 10) + '</span></div><div class="ba-grid">';
    for (let i = 1; i <= 10; i++) {
      const L = w * 10 + i, locked = L > P.unlocked, cur = L === P.unlocked, st = P.stars[L - 1], d = diffIdx(L);
      html += '<button type="button" class="ba-lv ' + dcls[d] + (locked ? ' ba-locked' : '') + (cur ? ' ba-cur' : '') + '" data-l="' + L + '">';
      if (locked) html += '<b>' + L + '</b><em>' + levelName(L) + '</em><img class="ba-lockimg" src="images/ui/lock.webp" alt="">';
      else {
        html += '<b>' + L + '</b><em>' + levelName(L) + '</em><span class="ba-lvstars">';
        for (let s = 0; s < 3; s++) html += '<img src="images/ui/' + (s < st ? 'star' : 'star-empty') + '.webp" alt="">';
        html += '</span>';
      }
      html += '<small>' + S.diff[d] + '</small></button>';
    }
    html += '</div>';
  }
  $('ba-worlds').innerHTML = html;
  if (scroll && P.unlocked > 6) {
    const cur = $('ba-worlds').querySelector('.ba-cur');
    if (cur) setTimeout(() => { try { cur.scrollIntoView({ block: 'center' }); } catch (e) { /* ignore */ } }, 60);
  }
}
$('ba-worlds').addEventListener('click', e => {
  const b = e.target.closest('.ba-lv'); if (!b) return;
  const L = +b.getAttribute('data-l');
  if (L > P.unlocked) { toast(t('locked'), true); return; }
  sfx('tap'); startGame('level', L);
});
$('ba-start').addEventListener('click', () => { sfx('tap'); startGame('level', Math.min(P.unlocked, 50)); });
$('ba-endless').addEventListener('click', () => { sfx('tap'); startGame('endless'); });
$('ba-mapmusic').addEventListener('click', () => { P.music = !P.music; saveProgress(); musicSync(); renderMap(false); });
$('ba-mapsound').addEventListener('click', () => { P.sfx = !P.sfx; saveProgress(); renderMap(false); sfx('tap'); });
$('ba-backhome').addEventListener('click', () => sfx('back'));

/* ================= main loop ================= */
let last = 0;
function frame(ts) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (ts - last) / 1000)); last = ts;
  if (!inGame || !G) return;
  if (!testMode) update(dt);
  render(); syncHud();
}

/* ================= test bot (deterministic auto-player) ================= */
const Bot = {
  enabled: false, aimSpeed: 1500, safe: false,
  pick() {
    let best = null;
    for (const b of G.balloons) {
      if (b.type === 'bomb') continue;                               // never aims at a bomb balloon
      if (b.y > oY() - 70 || b.y < b.R * 0.3) continue;              // on screen and above the slingshot
      if (!best || b.y > best.y) best = b;                           // lowest on screen = nearest
    }
    return best;
  },
  step(dt) {
    const b = this.pick(); if (!b) return;
    const dx = b.x - aimX(), dy = b.y - aimY(), d = Math.hypot(dx, dy);
    if (d > 0.01) { const m = Math.min(d, this.aimSpeed * dt); aimTo(aimX() + dx / d * m, aimY() + dy / d * m); }
    const dirx = Math.sin(G.aimAng), diry = -Math.cos(G.aimAng);
    const vx = b.x - oX(), vy = b.y - oY();
    const along = vx * dirx + vy * diry, perp = Math.abs(vx * diry - vy * dirx);
    if (!(perp < 12 && along > 0 && G.cooldown <= 0)) return;
    if (this.safe) {                                                 // optional: don't fire through a bomb sitting on the line
      for (const o of G.balloons) {
        if (o.type !== 'bomb') continue;
        const ox = o.x - oX(), oy = o.y - oY(), al = ox * dirx + oy * diry, pp = Math.abs(ox * diry - oy * dirx);
        if (al > 0 && al < along && pp < o.R + 6) return;
      }
    }
    fire();
  }
};
window.__balloonBot = Bot;
window.__balloonTest = {
  /* simulate headless with a fixed 60 Hz step; returns a summary */
  run(o) {
    testMode = true; inGame = true;
    if (!cv.width) { H = o.H || 1168; }
    else if (o.H) H = o.H;
    rngState = (o.seed >>> 0) || 1;
    P = defaultProgress(); P.unlocked = 50;
    newGame(o.mode === 'endless' ? 'endless' : 'level', o.level);
    G.started = true;
    Bot.enabled = false; Bot.safe = !!o.safe;
    const dt = 1 / 60, maxT = o.seconds || 200;
    let err = null;
    try {
      let n = 0;
      while (!G.over && G.t < maxT && n++ < 60 * 400) { Bot.step(dt); update(dt); }
    } catch (e) { err = String(e && e.stack || e); }
    const r = { mode: G.mode, level: G.level, seed: o.seed, H, result: G.result, over: G.over, score: G.score, target: G.p.target || 0,
      stars: G.result === 'win' ? G.stars : (G.mode === 'level' ? stars3(G.score) : 0), hearts: G.hearts, simSeconds: +G.t.toFixed(1), shots: G.shots, pops: G.pops, misses: G.misses,
      bestStreak: G.bestStreak, minPoppableVisible: G.minPoppable, error: err };
    testMode = false; inGame = false; G = null; P = loadProgress();
    return r;
  },
  levelParams, endlessParams
};
window.__balloon = { get G() { return G; }, get P() { return P; }, recordWin, startGame, backToMap, resize };

/* ================= boot ================= */
/* Cross-device progress: merge the server's highest cleared level into local
   unlocks. Async, never blocks boot; anonymous/offline/failed -> local only.
   Note: server max_level is the highest CLEARED level, while local
   P.unlocked is the next level to play, so unlocked = max_level + 1. */
function syncServerProgress() {
  try {
    if (!window.PlayMiniProgress) return;
    const p = PlayMiniProgress.getLevel('balloon-shooter');
    if (!p || typeof p.then !== 'function') return;
    p.then(res => {
      if (!res || !res.ok || !Number.isFinite(res.max_level)) return;
      const unlocked = Math.max(P.unlocked, Math.min(res.max_level + 1, 51));
      if (unlocked !== P.unlocked) { P.unlocked = unlocked; saveProgress(); renderMap(false); }
    }).catch(() => { /* local progress only */ });
  } catch (e) { /* ignore */ }
}
renderMap(true);
syncServerProgress();
musicSync();
requestAnimationFrame(frame);
})();
