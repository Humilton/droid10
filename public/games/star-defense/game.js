'use strict';
(function () {
/* ================= CORE (pure, also runs in node) ================= */
const PATH = [[560,0],[520,90],[600,170],[430,260],[620,360],[380,470],[600,580],[360,690],[580,790],[420,880],[560,1000]];
const SEG = []; let PL = 0;
for (let i = 1; i < PATH.length; i++) { SEG.push(PL); PL += Math.hypot(PATH[i][0]-PATH[i-1][0], PATH[i][1]-PATH[i-1][1]); }
function posAt(d) {
  d = Math.min(Math.max(d, 0), PL); let i = SEG.length - 1; while (i > 0 && SEG[i] > d) i--;
  const a = PATH[i], b = PATH[i+1], l = Math.hypot(b[0]-a[0], b[1]-a[1]), f = (d - SEG[i]) / l;
  return [a[0] + (b[0]-a[0])*f, a[1] + (b[1]-a[1])*f];
}
function distSeg(p, a, b) {
  const dx = b[0]-a[0], dy = b[1]-a[1]; let t = ((p[0]-a[0])*dx + (p[1]-a[1])*dy) / (dx*dx + dy*dy);
  t = Math.max(0, Math.min(1, t)); return Math.hypot(p[0]-a[0]-t*dx, p[1]-a[1]-t*dy);
}
const distPath = p => Math.min(...PATH.slice(1).map((b, i) => distSeg(p, PATH[i], b)));
const PLOTS = [[320,170],[730,190],[270,330],[740,330],[290,500],[740,520],[270,660],[740,680],[330,790],[740,850],[560,700],[620,470]];
const PLOT_ORDER = PLOTS.map((p, i) => i).sort((a, b) => distPath(PLOTS[a]) - distPath(PLOTS[b]));

const TOWERS = {
  laser:   { cost: 50,  dmg: 12, rate: 2.0, range: 260 },
  missile: { cost: 100, dmg: 42, rate: 0.7, range: 300, splash: 45 },
  frost:   { cost: 75,  dmg: 5,  rate: 1.0, range: 230, slow: [0.4, 0.5, 0.6], dur: 1.2 }
};
const ENEMIES = {
  drone:   { hp: [20, 8],    speed: 55, coin: 6,   score: 10,  leak: 1, size: 64 },
  fighter: { hp: [45, 12],   speed: 78, coin: 10,  score: 20,  leak: 1, size: 72 },
  cruiser: { hp: [120, 25],  speed: 42, coin: 20,  score: 50,  leak: 1, size: 92 },
  boss:    { hp: [800, 100], speed: 26, coin: 100, score: 200, leak: 5, size: 140 }
};
const DMG_MUL = [1, 1.8, 3.2];
const enemyHp = (type, L, mul) => Math.round((ENEMIES[type].hp[0] + ENEMIES[type].hp[1] * L) * (mul || 1));
const speedMul = L => 1 + Math.min(0.01 * L, 0.30);
function mkComp(N, pc) {
  const c = pc.map(p => Math.round(N * p / 100)), m = c.indexOf(Math.max(...c));
  c[m] += N - c.reduce((a, b) => a + b, 0);
  return { drone: c[0], fighter: c[1], cruiser: c[2] };
}
const NAMES = [
 'First Contact|初次接触','Low Orbit Patrol|低轨巡逻','Dock Alarm|码头警报','Solar Glint|太阳反光','Drone Scouts|无人机侦察','Hull Watch|舰体守望','Silent Ring|寂静环带','Satellite Snare|卫星陷阱','Orbit Rush|轨道冲刺','Gate Guardian|门户守卫',
 'Rock Drift|碎石漂流','Dust Lane|尘埃航道','Iron Shower|铁雨','Miner\'s Gambit|矿工之赌','Tumbling Giants|翻滚巨岩','Echo Canyon|回声峡谷','Magnet Storm|磁暴','Ore Ambush|矿脉伏击','Shatter Field|碎裂场','Belt Queen|小行星女王',
 'Nebula Dawn|星云破晓','Violet Haze|紫雾','Static Bloom|静电之花','Outpost Nine|九号前哨','Ion Veil|离子幕帘','Whisper Fleet|低语舰队','Glow Maze|辉光迷宫','Cloud Breakers|破云者','Plasma Tide|等离子潮','Veil Warden|星幕看守',
 'Deep Silence|深空寂静','Cold Frontier|冰冷边疆','Dark Meridian|暗子午线','Void Pickets|虚空哨线','Long Watch|漫长值守','Gravity Well|引力井','Ghost Armada|幽灵舰队','Last Beacon|最后灯塔','Black Tide|黑潮','Void Matron|虚空母后',
 'Core Alert|星核警报','Burning Horizon|燃烧地平线','Siege Begins|围城开始','Iron Storm|钢铁风暴','Crown of Fire|烈焰王冠','Shield Falling|护盾崩落','Last Ember|最后余烬','Heart of Stars|群星之心','Final Wall|最终防线','Star Core Siege|星核决战'
].map(s => s.split('|'));
const LEVELS = [];
for (let L = 1; L <= 50; L++) {
  const N = Math.min(6 + L, 40), pc = L <= 10 ? [100,0,0] : L <= 20 ? [70,30,0] : L <= 30 ? [50,30,20] : [40,35,25];
  const boss = L % 10 === 0;
  LEVELS.push({ L, count: N, comp: mkComp(N, pc), boss, name: NAMES[L-1], bonus: 20 + L,
    hp: { drone: enemyHp('drone', L), fighter: enemyHp('fighter', L), cruiser: enemyHp('cruiser', L), boss: boss ? enemyHp('boss', L) : 0 } });
}
const ENDLESS_COMP = LEVELS[49].comp;
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// level: 1..50 or 'endless'. Returns [{type, t, group}] sorted by spawn time.
function makeSpawnOrder(level, seed) {
  const rnd = mulberry32(seed >>> 0), comp = level === 'endless' ? ENDLESS_COMP : LEVELS[level-1].comp;
  const boss = level !== 'endless' && LEVELS[level-1].boss, list = [];
  ['drone','fighter','cruiser'].forEach(k => { for (let i = 0; i < comp[k]; i++) list.push(k); });
  if (boss) list.push('boss');
  const out = []; let t = 0, g = 0, left = 5 + Math.floor(rnd() * 4);
  list.forEach(type => {
    out.push({ type, t, group: g }); left--;
    if (left === 0) { g++; left = 5 + Math.floor(rnd() * 4); t += 3; } else t += 0.8;
  });
  return out;
}
function towerStat(tw) {
  const b = TOWERS[tw.type], i = tw.lv - 1;
  return { dmg: b.dmg * DMG_MUL[i], range: b.range * (1 + 0.1 * i), rate: b.rate, splash: b.splash, slow: b.slow ? b.slow[i] : 0, dur: b.dur };
}
const upCost = tw => tw.lv >= 3 ? null : Math.round(TOWERS[tw.type].cost * (tw.lv === 1 ? 0.8 : 1.6));
function newState(level, o) {
  o = o || {};
  const endless = level === 'endless', wave = o.mp3e || 1;
  const st = { level, endless, wave, hpMul: endless ? 1 + 0.05 * wave : 1, L: endless ? 50 : level,
    order: makeSpawnOrder(level, o.seed == null ? Date.now() : o.seed), idx: 0, t: 0, enemies: [], towers: [], nextId: 1,
    coins: o.coins == null ? 150 : o.coins, lives: o.lives == null ? 20 : o.lives, score: 0, killed: 0, leaks: 0, started: false, over: false, won: false, fin: false, total: 0, earned: 0 };
  st.total = st.order.length; return st;
}
function resetWave(s, seed) {
  s.mp3e++; s.hpMul = 1 + 0.05 * s.mp3e; s.order = makeSpawnOrder('endless', seed == null ? Date.now() : seed);
  s.idx = 0; s.t = 0; s.enemies = []; s.killed = 0; s.leaks = 0; s.total = s.order.length; s.started = false; s.won = false; s.fin = false;
}
function build(s, plot, type) {
  if (s.towers.some(t => t.plot === plot)) return null;
  const c = TOWERS[type].cost; if (s.coins < c) return null;
  s.coins -= c; const tw = { id: s.nextId++, plot, type, lv: 1, cd: 0, invested: c, x: PLOTS[plot][0], y: PLOTS[plot][1] };
  s.towers.push(tw); return tw;
}
function upgrade(s, tw) { const c = upCost(tw); if (c == null || s.coins < c) return false; s.coins -= c; tw.lv++; tw.invested += c; return true; }
function sell(s, tw) { const r = Math.floor(tw.invested * 0.7); s.coins += r; s.towers.splice(s.towers.indexOf(tw), 1); return r; }

function hit(s, e, dmg, H) {
  if (e.dead) return; e.hp -= dmg; e.flash = 0.08;
  if (e.hp <= 0) {
    e.dead = true; const d = ENEMIES[e.type]; s.coins += d.coin; s.earned += d.coin; s.score += d.score; s.killed++;
    if (H.kill) H.kill(e);
  }
}
function step(s, dt, H) {
  H = H || {}; s.t += dt;
  while (s.idx < s.order.length && s.order[s.idx].t <= s.t) {
    const type = s.order[s.idx++].type, d = ENEMIES[type], hp = enemyHp(type, s.L, s.hpMul);
    s.enemies.push({ type, d: 0, hp, max: hp, speed: d.speed * speedMul(s.L), slowMul: 1, slowT: 0, flash: 0, dead: false, x: PATH[0][0], y: PATH[0][1] });
    if (H.spawn) H.spawn(type);
  }
  for (const tw of s.towers) {
    tw.cd -= dt; if (tw.cd > 0) continue;
    const st = towerStat(tw); let tgt = null, r2 = st.range * st.range;
    for (const e of s.enemies) {
      if (e.dead) continue; const dx = e.x - tw.x, dy = e.y - tw.y;
      if (dx*dx + dy*dy <= r2 && (!tgt || e.d > tgt.d)) tgt = e;
    }
    if (!tgt) continue; tw.cd = 1 / st.rate;
    if (tw.type === 'laser') { if (H.fx) H.fx('beam', tw, tgt); hit(s, tgt, st.dmg, H); }
    else if (tw.type === 'missile') {
      if (H.fx) H.fx('missile', tw, tgt);
      for (const e of s.enemies) if (!e.dead && Math.hypot(e.x - tgt.x, e.y - tgt.y) <= st.splash) hit(s, e, st.dmg, H);
    } else {
      if (H.fx) H.fx('pulse', tw, tgt);
      for (const e of s.enemies) if (!e.dead && Math.hypot(e.x - tw.x, e.y - tw.y) <= st.range) {
        hit(s, e, st.dmg, H);
        if (!e.dead) { e.slowMul = Math.max(0.3, Math.min(e.slowT > 0 ? e.slowMul : 1, 1 - st.slow)); e.slowT = st.dur; }
      }
    }
  }
  for (const e of s.enemies) {
    if (e.dead) continue; if (e.flash > 0) e.flash -= dt;
    if (e.slowT > 0) { e.slowT -= dt; if (e.slowT <= 0) e.slowMul = 1; }
    e.d += e.speed * e.slowMul * dt; const p = posAt(e.d); e.x = p[0]; e.y = p[1];
    if (e.d >= PL) { e.dead = true; e.leaked = true; s.lives -= ENEMIES[e.type].leak; s.leaks++; if (H.leak) H.leak(e); }
  }
  for (let i = s.enemies.length - 1; i >= 0; i--) if (s.enemies[i].dead) { if (s.enemies[i].flash > 0 && H.keepDead) continue; s.enemies.splice(i, 1); }
  if (!s.fin) {
    if (s.lives <= 0) { s.lives = 0; s.over = true; s.fin = true; }
    else if (s.idx >= s.order.length && s.enemies.length === 0) {
      s.won = true; s.fin = true; const bonus = s.endless ? 70 : 20 + s.L;
      s.coins += bonus; s.earned += bonus; s.score += 100 + 25 * s.lives; s.bonus = bonus;
    }
  }
}
const starsFor = leaks => leaks === 0 ? 3 : leaks <= 2 ? 2 : 1;

// greedy bot: lasers on the plots nearest the path, then missiles, then frost, upgrade when coins allow
const PLAN = ['laser','laser','missile','frost','missile','laser','missile','missile','laser','missile','laser','missile'];
let CAPNOW = 1e9; // bot spending cap (coins invested in towers); lower caps bank the rest
const capFor = s => s.endless ? 1e9 : CAPNOW;
function invested(s) { return s.towers.reduce((a, t) => a + t.invested, 0); }
function botAct(s) {
  for (;;) {
    let did = false;
    if (invested(s) >= capFor(s)) return;
    if (s.towers.length < 12) {
      const type = PLAN[s.towers.length];
      if (s.coins >= TOWERS[type].cost) { const p = PLOT_ORDER.find(i => !s.towers.some(t => t.plot === i)); if (build(s, p, type)) did = true; }
      else if (s.towers.length < 6) return;
    }
    if (!did) {
      const ups = s.towers.filter(t => t.lv < 3).sort((a, b) => a.lv - b.lv || a.id - b.id);
      for (const t of ups) if (s.coins >= upCost(t)) { upgrade(s, t); did = true; break; }
    }
    if (!did) return;
  }
}
function runWave(s, bot) {
  const dt = 1 / 30; s.started = true; let n = 0;
  while (!s.fin && s.t < 900) { if (n++ % 8 === 0) bot(s); step(s, dt); }
  return s;
}
function simulateLevel(level, strategy, seed, coins) {
  const s = newState(level, { seed: seed == null ? 12345 + level : seed, coins: coins == null ? 150 : coins });
  runWave(s, strategy || botAct);
  const won = s.won && s.lives >= 1;
  return { level, won, lives: s.lives, leaks: s.leaks, stars: won ? starsFor(s.leaks) : 0, score: s.score, coins: s.coins };
}
function simulateEndless(waves, strategy, coins) {
  const s = newState('endless', { seed: 777, wave: 1, coins: coins == null ? 150 : coins }), out = [];
  for (let w = 1; w <= waves; w++) {
    runWave(s, strategy || botAct); out.push({ wave: w, cleared: s.won, lives: s.lives, score: s.score });
    if (!s.won) break; resetWave(s, 777 + w);
  }
  return out;
}
const CAPS = []; for (let c = 80; c < 3000; c = Math.round(c * 1.08)) CAPS.push(c); CAPS.push(1e9);
function simulateCampaign() {
  let bank = 150; const out = [];
  for (let L = 1; L <= 50; L++) {
    const start = Math.max(150, bank); let r = null;
    for (const c of CAPS) { CAPNOW = c; r = simulateLevel(L, botAct, null, start); r.cap = c; if (r.won) break; }
    CAPNOW = 1e9; r.start = start; out.push(r); if (r.won) bank = r.coins + 150;
  }
  return out;
}
function verifyLevels() {
  let pass = 0;
  simulateCampaign().forEach(r => { const L = r.level; if (r.won) pass++;
    console.log('SELFTEST L' + L + ' ' + (r.won ? 'PASS' : 'FAIL') + ' lives=' + r.lives + ' stars=' + r.stars + ' startCoins=' + r.start + ' botCap=' + r.cap); });
  console.log('SELFTEST SUMMARY ' + pass + '/50 passed'); return pass === 50;
}
const API = { LEVELS, TOWERS, ENEMIES, PATH, PLOTS, makeSpawnOrder, simulateLevel, verifyLevels, simulateEndless, simulateCampaign, newState, step, build, upgrade, sell, botAct, PLAN, runWave, starsFor, distPath };
if (typeof module !== 'undefined') module.exports = API;
if (typeof window === 'undefined' || typeof document === 'undefined') return;
window.__starDefense = API;
if (/[?&]selftest=1/.test(location.search)) verifyLevels();

/* ================= UI ================= */
const $ = id => document.getElementById(id);
const KEY = 'stardefense.progress.v1', IMG = 'images/';
let LANG = 'en'; try { LANG = (localStorage.getItem('playmini_lang') || 'en').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en'; } catch (e) {}
const I = {
 en: { all: '‹ All games', title: 'Star Tower Defense', sub: 'Hold the orbital deck. Protect the star core.', endless: 'Endless', endlessLock: 'Clear level 50 to unlock Endless', best: 'Best wave', start: 'Start Wave', cont: 'Continue', restart: 'Restart', back: 'Back to levels', next: 'Next Level', replay: 'Replay', retry: 'Retry', backMap: 'Back to Map', upgrade: 'Upgrade', sell: 'Sell', music: 'Music', sound: 'Sound', on: 'on', off: 'off', coins: 'Coins', score: 'Score', killed: 'Killed', lives: 'Lives', paused: 'Paused', win: 'Level Clear!', fail: 'Core Lost', coinsEarned: 'Coins earned', easy: 'Easy', medium: 'Medium', hard: 'Hard', clearPrev: 'Clear the previous level first', noCoins: 'Not enough coins', maxed: 'Max level', keys: '1·2·3 build · Space start · Esc pause · M mute', lv: 'Lv', wave: 'Wave', waveClear: 'Wave cleared! Build up, then start the next.', dmg: 'DMG', rate: 'Rate', rng: 'Range', boss: 'Mothership', refund: 'Refund', tip: 'Pick a plot, spend wisely.',
   laser: 'Laser', missile: 'Missile', frost: 'Frost', laserD: 'Fast single beam', missileD: 'Splash damage', frostD: 'Slows enemies', worlds: ['Near Orbit', 'Asteroid Belt', 'Nebula Outpost', 'Deep Space Line', 'Star Core Siege'] },
 zh: { all: '‹ 全部游戏', title: '星际塔防', sub: '守住轨道甲板，保护星核。', endless: '无尽模式', endlessLock: '通关第 50 关解锁无尽模式', best: '最佳波次', start: '开始波次', cont: '继续', restart: '重新开始', back: '返回关卡', next: '下一关', replay: '重玩', retry: '重试', backMap: '返回地图', upgrade: '升级', sell: '出售', music: '音乐', sound: '音效', on: '开', off: '关', coins: '金币', score: '得分', killed: '击杀', lives: '生命', paused: '已暂停', win: '关卡通过！', fail: '星核失守', coinsEarned: '获得金币', easy: '简单', medium: '中等', hard: '困难', clearPrev: '请先通关上一关', noCoins: '金币不足', maxed: '已满级', keys: '1·2·3 建塔 · 空格 开始 · Esc 暂停 · M 静音', lv: '等级', wave: '波次', waveClear: '本波已清！先布防，再开始下一波。', dmg: '伤害', rate: '射速', rng: '射程', boss: '母舰', refund: '返还', tip: '选一个塔位，金币要花在刀刃上。',
   laser: '激光塔', missile: '导弹塔', frost: '冰冻塔', laserD: '高速单体光束', missileD: '范围爆炸伤害', frostD: '减速敌人', worlds: ['近地轨道', '小行星带', '星云前哨', '深空防线', '星核决战'] }
};
const T = k => I[LANG][k] || k;
const ENAME = { en: { drone: 'Drone', fighter: 'Fighter', cruiser: 'Cruiser', boss: 'Mothership' }, zh: { drone: '无人机', fighter: '战机', cruiser: '巡洋舰', boss: '母舰' } };
const diffOf = L => L <= 10 ? 'easy' : L <= 30 ? 'medium' : 'hard';
const lname = L => NAMES[L-1][LANG === 'zh' ? 1 : 0];

let P = { unlocked: 1, stars: new Array(50).fill(0), best: 0, endlessBestWave: 0, endlessBest: 0, coins: 150, music: true, sfx: true };
try { const r = JSON.parse(localStorage.getItem(KEY)); if (r) { Object.assign(P, r); if (!Array.isArray(P.stars) || P.stars.length < 50) P.stars = (P.stars || []).concat(new Array(50).fill(0)).slice(0, 50); } } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };
function recordWin(L, stars, score) {
  P.stars[L-1] = Math.max(P.stars[L-1], stars); if (L === P.unlocked) P.unlocked++; P.best = Math.max(P.best, score);
}
// Cross-device level sync (shared/progress.js): server keeps the highest
// cleared level; take the max of local and remote so the other device's
// progress unlocks levels here too. Async, never blocks startup; on
// not-logged-in or any failure local progress is used as-is.
function syncRemoteProgress() {
  if (!window.PlayMiniProgress) return;
  try {
    PlayMiniProgress.getLevel('star-defense').then(function (r) {
      if (!r || !r.ok || typeof r.max_level !== 'number' || r.max_level < 1) return;
      const remote = Math.min(r.max_level + 1, 51); // unlocked = highest cleared + 1 (51 = all 50 cleared)
      if (remote > P.unlocked) { P.unlocked = remote; save(); if (!G) renderMap(); }
    }).catch(function () {});
  } catch (e) {}
}

// audio (shared library only)
const SND = { tap: 'ui_tap.mp3', back: 'ui_back.mp3', build: 'tile_select.mp3', up: 'match_success.mp3', sell: 'ui_back.mp3', kill: 'collision.mp3', leak: 'match_fail.mp3', boss: 'combo.mp3', settle: 'settle.mp3' };
function play(k, v) { if (!P.sfx) return; try { const a = new Audio('/shared/audio/' + SND[k]); a.volume = v || 0.6; a.play().catch(() => {}); } catch (e) {} }
let bgm = null;
function music() {
  try {
    if (!bgm) { bgm = new Audio('/shared/audio/bgm.mp3'); bgm.loop = true; bgm.volume = 0.3; }
    if (P.music) bgm.play().catch(() => {}); else bgm.pause();
  } catch (e) {}
}
document.addEventListener('pointerdown', () => { if (P.music && (!bgm || bgm.paused)) music(); }, { once: true });

// images
const IM = {}; ['bg-stage.webp','tower-laser.webp','tower-missile.webp','tower-frost.webp','enemy-drone.webp','enemy-fighter.webp','enemy-cruiser.webp','enemy-boss.webp','base-core.webp','icon-star.webp','icon-coin.webp'].forEach(f => { const i = new Image(); i.src = IMG + f; IM[f.replace(/\.\w+$/, '')] = i; });
const rdy = i => i && i.complete && i.naturalWidth > 0;
const REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- level map ----------
function toast(msg) { const t = $('sd-toast'); t.textContent = msg; t.classList.add('sd-show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('sd-show'), 1800); }
function renderMap() {
  document.documentElement.lang = LANG === 'zh' ? 'zh' : 'en';
  $('sd-back').textContent = T('all'); $('sd-title').textContent = T('title'); $('sd-sub').textContent = T('sub');
  $('sd-bank').innerHTML = '<img src="' + IMG + 'icon-coin.webp" alt="">' + P.coins;
  let h = '';
  for (let w = 0; w < 5; w++) {
    h += '<h2 class="sd-sec">' + T('worlds')[w] + '</h2><div class="sd-grid">';
    for (let L = w * 10 + 1; L <= w * 10 + 10; L++) {
      const lock = L > P.unlocked, st = P.stars[L-1], d = diffOf(L);
      h += '<button class="sd-lv sd-' + d + (lock ? ' sd-lock' : '') + '" data-l="' + L + '"><b>' + (lock ? '🔒' : L) + '</b><i>' + lname(L) + '</i><span>' + T(d) + '</span><em>' +
        [0,1,2].map(k => '<img class="' + (k < st ? '' : 'sd-off') + '" src="' + IMG + 'icon-star.webp" alt="">').join('') + '</em></button>';
    }
    h += '</div>';
  }
  const eo = P.unlocked > 50;
  h += '<button class="sd-btn sd-pri sd-endbtn' + (eo ? '' : ' sd-dis') + '" id="sd-end">∞ ' + T('endless') + (eo ? ' · ' + T('best') + ' ' + P.endlessBestWave : '') + '</button>' + (eo ? '' : '<p class="sd-note">' + T('endlessLock') + '</p>');
  $('sd-list').innerHTML = h;
}
$('sd-list').addEventListener('click', e => {
  const b = e.target.closest('.sd-lv'), en = e.target.closest('#sd-end');
  if (b) { const L = +b.dataset.l; if (L > P.unlocked) { toast(T('clearPrev')); return; } play('tap'); startGame(L); }
  else if (en) { if (P.unlocked <= 50) { toast(T('endlessLock')); return; } play('tap'); startGame('endless'); }
});

// ---------- game ----------
let G = null, cv = $('sd-cv'), cx = cv.getContext('2d'), W = 0, H = 0, S = 1, OX = 0, OY = 0, raf = 0, last = 0;
const fxs = [];
function layout() {
  const r = $('sd-game').getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  S = Math.min(H / 1000, W / 500); OX = (W - 1000 * S) / 2; OY = (H - 1000 * S) / 2;
}
window.addEventListener('resize', () => { if (G) layout(); });
const X = x => OX + x * S, Y = y => OY + y * S;

function startGame(level) {
  const endless = level === 'endless';
  G = { level, endless, paused: false, popup: null, sel: 0, tw: null, popAt: 0, crack: 0, coreFlash: 0, s: newState(level, { coins: Math.max(150, P.coins) }) };
  fxs.length = 0; $('sd-levels').classList.add('sd-hide'); $('sd-game').classList.remove('sd-hide');
  closeAll(); layout(); hud(true);
  $('sd-start').classList.remove('sd-hide'); $('sd-start').textContent = T('start');
  $('sd-keys').textContent = T('keys');
  last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
}
function leaveGame() { cancelAnimationFrame(raf); G = null; $('sd-game').classList.add('sd-hide'); $('sd-levels').classList.remove('sd-hide'); closeAll(); renderMap(); window.scrollTo(0, 0); }
function closeAll() { ['sd-pause-m', 'sd-res'].forEach(i => $(i).classList.add('sd-hide')); closePop(); }
function closePop() { if (G) { G.popup = null; G.tw = null; } $('sd-pop').classList.add('sd-hide'); $('sd-pop').innerHTML = ''; }
function begin() {
  if (!G || G.s.started || G.paused || G.s.fin) return; closePop();
  G.s.started = true; $('sd-start').classList.add('sd-hide'); play('tap');
}
const hooks = {
  spawn: t => { if (t === 'boss') play('boss'); },
  kill: e => {
    const d = ENEMIES[e.type]; play('kill', 0.3);
    fxs.push({ k: 'txt', x: e.x, y: e.y, t: 0, life: 0.9, s: '+' + d.coin });
    if (!REDUCED) fxs.push({ k: 'burst', x: e.x, y: e.y, t: 0, life: e.type === 'boss' ? 0.8 : 0.4, big: e.type === 'boss' });
    if (e.type === 'boss') play('boss');
  },
  leak: e => { play('leak'); G.coreFlash = REDUCED ? 0 : 0.4; G.crack = G.s.leaks; },
  fx: (k, tw, tgt) => { if (REDUCED) return; fxs.push({ k, x: tw.x, y: tw.y, tx: tgt.x, ty: tgt.y, t: 0, life: k === 'missile' ? 0.3 : k === 'pulse' ? 0.4 : 0.12, r: towerStat(tw).range }); }
};
function loop(now) {
  if (!G) return; const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const s = G.s;
  if (s.started && !G.paused && !s.fin) { step(s, dt, hooks); if (s.fin) finish(); }
  for (let i = fxs.length - 1; i >= 0; i--) { fxs[i].t += dt; if (fxs[i].t > fxs[i].life) fxs.splice(i, 1); }
  if (G.coreFlash > 0) G.coreFlash -= dt;
  draw(); hud(); raf = requestAnimationFrame(loop);
}
let hs = '';
function hud(force) {
  const s = G.s, k = [s.coins, s.killed, s.total, s.lives, s.score, s.mp3e, G.paused].join();
  if (!force && k === hs) return; const coinChanged = hs.split(',')[0] !== String(s.coins); hs = k;
  $('sd-lvname').textContent = G.endless ? T('endless') + ' · ' + T('wave') + ' ' + s.mp3e : (G.level + '. ' + lname(G.level));
  $('sd-coins').textContent = s.coins; $('sd-kill').textContent = T('killed') + ' ' + s.killed + '/' + s.total;
  $('sd-lives').innerHTML = '♥ ' + s.lives + ' <img src="' + IMG + 'base-core.webp" alt="">'; $('score').textContent = s.score; $('sd-sl').textContent = T('score');
  $('sd-mute').textContent = P.sfx || P.music ? '♪' : '✕';
  if (coinChanged && G.popup) openPopup();
}
function finish() {
  const s = G.s;
  if (s.won) {
    if (G.endless) {
      P.endlessBestWave = Math.max(P.endlessBestWave, s.mp3e); P.endlessBest = Math.max(P.endlessBest, s.score); save();
      resetWave(s); toast(T('waveClear')); $('sd-start').classList.remove('sd-hide'); $('sd-start').textContent = T('start') + ' · ' + T('wave') + ' ' + s.mp3e; hud(true); return;
    }
    const st = starsFor(s.leaks); recordWin(G.level, st, s.score); P.coins = s.coins + 150; save(); play("settle");
    if (window.PlayMiniProgress) PlayMiniProgress.reportLevel('star-defense', G.level);
    showRes(true, st);
  } else {
    if (G.endless) { P.endlessBest = Math.max(P.endlessBest, s.score); P.endlessBestWave = Math.max(P.endlessBestWave, s.mp3e - 1); save(); }
    play('leak'); showRes(false, 0);
  }
}
function showRes(win, st) {
  closePop(); const s = G.s, r = $('sd-res'); r.classList.remove('sd-hide');
  const stars = win && !G.endless ? '<div class="sd-stars">' + [0,1,2].map(i => '<img id="sd-st' + i + '" class="sd-off" src="' + IMG + 'icon-star.webp" alt="">').join('') + '</div>' : '';
  const nextOk = win && !G.endless && G.level < 50;
  r.innerHTML = '<div class="sd-card"><h2>' + (win ? T('win') : T('fail')) + '</h2>' + stars +
    '<p>' + T('score') + ': <b>' + s.score + '</b></p>' + (G.endless ? '<p>' + T('wave') + ': <b>' + s.mp3e + '</b> · ' + T('best') + ' ' + P.endlessBestWave + '</p>' : '<p>' + T('coinsEarned') + ': <b>+' + s.earned + '</b></p>') +
    (nextOk ? '<button class="sd-btn sd-pri" data-a="next">' + T('next') + '</button>' : '') +
    '<button class="sd-btn ' + (nextOk ? 'sd-sec2' : 'sd-pri') + '" data-a="again">' + (win ? T('replay') : T('retry')) + '</button><button class="sd-btn sd-sec2" data-a="map">' + T('backMap') + '</button></div>';
  if (win && !G.endless) for (let i = 0; i < st; i++) setTimeout(() => { const e = $('sd-st' + i); if (e) { e.classList.remove('sd-off'); e.classList.add('sd-pop1'); play('settle', 0.5); } }, REDUCED ? 0 : 300 * (i + 1));
}
$('sd-res').addEventListener('click', e => {
  const a = e.target.closest('[data-a]'); if (!a) return; play('tap');
  if (a.dataset.a === 'map') leaveGame(); else if (a.dataset.a === 'again') startGame(G.level);
  else if (a.dataset.a === 'next') startGame(G.level + 1);
});

// ---------- popups ----------
const tStats = (type, lv) => { const t = towerStat({ type, lv }); return T('dmg') + ' ' + Math.round(t.dmg) + ' · ' + T('rate') + ' ' + t.rate + '/s · ' + T('rng') + ' ' + Math.round(t.range); };
function openPopup() {
  const s = G.s, p = $('sd-pop'); p.classList.remove('sd-hide');
  if (G.popup === 'build') {
    p.innerHTML = ['laser', 'missile', 'frost'].map((k, i) => { const c = TOWERS[k].cost, ok = s.coins >= c;
      return '<button class="sd-row' + (ok ? '' : ' sd-dis') + '" data-b="' + k + '"><img src="' + IMG + 'tower-' + k + '.webp" alt=""><span class="sd-tx"><b>' + (i + 1) + '. ' + T(k) + '</b><small>' + T(k + 'D') + '<br>' + tStats(k, 1) + '</small></span><span class="sd-pr' + (ok ? '' : ' sd-red') + '"><img src="' + IMG + 'icon-coin.webp" alt="">' + c + '</span></button>'; }).join('');
  } else if (G.popup === 'tower' && G.tw) {
    const tw = G.tw, uc = upCost(tw), ok = uc != null && s.coins >= uc, nx = tw.lv < 3 ? tStats(tw.type, tw.lv + 1) : '';
    p.innerHTML = '<div class="sd-th"><img src="' + IMG + 'tower-' + tw.type + '.webp" alt=""><span class="sd-tx"><b>' + T(tw.type) + ' · ' + T('lv') + ' ' + tw.lv + '</b><small>' + tStats(tw.type, tw.lv) + '</small></span></div>' +
      '<button class="sd-row' + (ok ? '' : ' sd-dis') + '" data-u="1"><span class="sd-tx"><b>▲ ' + (uc == null ? T('maxed') : T('upgrade')) + '</b><small>' + nx + '</small></span>' + (uc == null ? '' : '<span class="sd-pr' + (ok ? '' : ' sd-red') + '"><img src="' + IMG + 'icon-coin.webp" alt="">' + uc + '</span>') + '</button>' +
      '<button class="sd-row sd-sell" data-s="1"><span class="sd-tx"><b>' + T('sell') + '</b><small>' + T('refund') + '</small></span><span class="sd-pr"><img src="' + IMG + 'icon-coin.webp" alt="">' + Math.floor(tw.invested * 0.7) + '</span></button>';
  }
}
function setPopup(kind, tw) { G.popup = kind; G.tw = tw || null; G.popAt = performance.now(); openPopup(); }
$('sd-pop').addEventListener('click', e => {
  if (!G || performance.now() - G.popAt < 250) return; const s = G.s;
  const b = e.target.closest('[data-b]'), u = e.target.closest('[data-u]'), sl = e.target.closest('[data-s]');
  if (b) doBuild(b.dataset.b);
  else if (u && G.tw) { if (G.tw.lv >= 3) return; if (upgrade(s, G.tw)) { play('up'); G.popAt = performance.now(); openPopup(); } else toast(T('noCoins')); }
  else if (sl && G.tw) { sell(s, G.tw); play('sell'); closePop(); }
});
function doBuild(type) {
  const s = G.s; if (s.coins < TOWERS[type].cost) { toast(T('noCoins')); return; }
  if (build(s, G.sel, type)) { play('build'); closePop(); }
}
cv.addEventListener('click', e => {
  if (!G || G.paused || G.s.fin) return; const r = cv.getBoundingClientRect();
  const x = (e.clientX - r.left - OX) / S, y = (e.clientY - r.top - OY) / S, s = G.s;
  const tw = s.towers.find(t => Math.hypot(t.x - x, t.y - y) < 46);
  if (tw) { G.sel = tw.plot; setPopup('tower', tw); play('tap', 0.4); return; }
  const pi = PLOTS.findIndex(p => Math.hypot(p[0] - x, p[1] - y) < 46);
  if (pi >= 0) { G.sel = pi; setPopup('build'); play('tap', 0.4); return; }
  closePop();
});

// ---------- pause / controls ----------
function pauseMenu(on) {
  if (!G || G.s.fin) return; G.paused = on; closePop(); const m = $('sd-pause-m');
  if (!on) { m.classList.add('sd-hide'); last = performance.now(); return; }
  m.classList.remove('sd-hide');
  m.innerHTML = '<div class="sd-card"><h2>' + T('paused') + '</h2><button class="sd-btn sd-pri" data-a="c">' + T('cont') + '</button><button class="sd-btn sd-sec2" data-a="r">' + T('restart') + '</button><button class="sd-btn sd-sec2" data-a="b">' + T('back') + '</button>' +
    '<div class="sd-two"><button class="sd-btn sd-sec2" data-a="m">' + T('music') + ': ' + T(P.music ? 'on' : 'off') + '</button><button class="sd-btn sd-sec2" data-a="x">' + T('sound') + ': ' + T(P.sfx ? 'on' : 'off') + '</button></div></div>';
}
$('sd-pause-m').addEventListener('click', e => {
  const a = e.target.closest('[data-a]'); if (!a) return; const k = a.dataset.a; play(k === 'b' ? 'back' : 'tap');
  if (k === 'c') pauseMenu(false); else if (k === 'r') startGame(G.level); else if (k === 'b') leaveGame();
  else if (k === 'm') { P.music = !P.music; save(); music(); pauseMenu(true); } else if (k === 'x') { P.sfx = !P.sfx; save(); pauseMenu(true); }
});
$('sd-pause').addEventListener('click', () => { play('tap'); pauseMenu(true); });
$('sd-mute').addEventListener('click', () => { const on = P.music || P.sfx; P.music = P.sfx = !on; save(); music(); hud(true); });
$('sd-start').addEventListener('click', begin);
document.addEventListener('keydown', e => {
  if ($('sd-game').classList.contains('sd-hide') || !G) return;
  if (e.key === 'Escape') { if (!G.s.fin) pauseMenu(!G.paused); return; }
  if (G.paused || G.s.fin) return; const k = e.key.toLowerCase();
  if (k === 'm') { const on = P.music || P.sfx; P.music = P.sfx = !on; save(); music(); }
  else if (k === ' ') { e.preventDefault(); begin(); }
  else if (k === '1' || k === '2' || k === '3') { if (!G.s.towers.some(t => t.plot === G.sel)) doBuild(['laser', 'missile', 'frost'][+k - 1]); }
  else if (k === 'arrowright' || k === 'arrowdown' || k === 'arrowleft' || k === 'arrowup') {
    e.preventDefault(); G.sel = (G.sel + (k === 'arrowright' || k === 'arrowdown' ? 1 : PLOTS.length - 1)) % PLOTS.length;
    const tw = G.s.towers.find(t => t.plot === G.sel); if (tw) setPopup('tower', tw); else setPopup('build');
  }
});

// ---------- drawing ----------
function drawPath() {
  const trace = () => { cx.beginPath(); PATH.forEach((p, i) => i ? cx.lineTo(X(p[0]), Y(p[1])) : cx.moveTo(X(p[0]), Y(p[1]))); };
  cx.lineJoin = 'round'; cx.lineCap = 'round';
  cx.save(); cx.shadowColor = 'rgba(255,210,74,.9)'; cx.shadowBlur = 16 * S; cx.strokeStyle = '#ffd24a'; cx.lineWidth = 64 * S; trace(); cx.stroke(); cx.restore();
  cx.strokeStyle = 'rgba(14,22,48,.92)'; cx.lineWidth = 56 * S; trace(); cx.stroke();
  cx.strokeStyle = 'rgba(255,210,74,.22)'; cx.lineWidth = 3 * S; cx.setLineDash([14 * S, 16 * S]); trace(); cx.stroke(); cx.setLineDash([]);
}
function sprite(img, x, y, size, alpha) { if (!rdy(img)) return; if (alpha != null) cx.globalAlpha = alpha; cx.drawImage(img, X(x) - size * S / 2, Y(y) - size * S / 2, size * S, size * S); cx.globalAlpha = 1; }
function circle(x, y, r, fill, stroke, lw, dash) {
  cx.beginPath(); cx.arc(X(x), Y(y), r * S, 0, 7); if (fill) { cx.fillStyle = fill; cx.fill(); }
  if (stroke) { cx.strokeStyle = stroke; cx.lineWidth = lw; cx.setLineDash(dash || []); cx.stroke(); cx.setLineDash([]); }
}
function draw() {
  const s = G.s; cx.clearRect(0, 0, W, H); cx.fillStyle = '#1a2340'; cx.fillRect(0, 0, W, H);
  const bg = IM['bg-stage'];
  if (rdy(bg)) { const sc = Math.max(W / bg.naturalWidth, H / bg.naturalHeight), w = bg.naturalWidth * sc, h = bg.naturalHeight * sc; cx.drawImage(bg, (W - w) / 2, H - h, w, h); }
  drawPath();
  // core
  sprite(IM['base-core'], 560, 965, 130);
  if (G.crack >= 1) { cx.strokeStyle = '#ff4a3d'; cx.lineWidth = 2.5; cx.beginPath(); cx.moveTo(X(535), Y(925)); cx.lineTo(X(556), Y(955)); cx.lineTo(X(545), Y(975)); cx.lineTo(X(565), Y(1000)); cx.stroke(); }
  if (G.crack >= 3) { cx.beginPath(); cx.moveTo(X(595), Y(930)); cx.lineTo(X(578), Y(958)); cx.lineTo(X(592), Y(985)); cx.stroke(); }
  if (G.coreFlash > 0) circle(560, 965, 70, 'rgba(255,50,50,' + Math.min(.6, G.coreFlash * 1.6) + ')');
  // plots
  PLOTS.forEach((p, i) => { if (s.towers.some(t => t.plot === i)) return; const sel = i === G.sel && G.popup === 'build';
    circle(p[0], p[1], 38, sel ? 'rgba(255,210,74,.28)' : 'rgba(255,253,245,.10)', sel ? '#ffd24a' : 'rgba(255,253,245,.55)', 2.5, [6, 5]);
    cx.fillStyle = 'rgba(255,253,245,.75)'; cx.font = 'bold ' + 26 * S + 'px sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('+', X(p[0]), Y(p[1]) + 1); });
  // range (tower popup) / laser preview (build popup)
  if (G.popup === 'tower' && G.tw) circle(G.tw.x, G.tw.y, towerStat(G.tw).range, 'rgba(255,210,74,.20)', '#ffd24a', 4, [14, 8]);
  else if (G.popup === 'build') circle(PLOTS[G.sel][0], PLOTS[G.sel][1], TOWERS.laser.range, 'rgba(255,210,74,.14)', 'rgba(255,210,74,.9)', 3, [12, 8]);
  // towers
  s.towers.forEach(t => { sprite(IM['tower-' + t.type], t.x, t.y, 92);
    cx.fillStyle = '#ffd24a'; for (let i = 0; i < t.lv; i++) { cx.beginPath(); cx.arc(X(t.x) + (i - (t.lv - 1) / 2) * 12 * S, Y(t.y) + 44 * S, 4 * S, 0, 7); cx.fill(); } });
  // enemies
  s.enemies.forEach(e => {
    if (e.dead) return; const d = ENEMIES[e.type], sz = d.size; sprite(IM['enemy-' + e.type], e.x, e.y, sz);
    if (e.flash > 0 && rdy(IM['enemy-' + e.type])) { cx.globalAlpha = 0.6; cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(X(e.x), Y(e.y), sz * .3 * S, 0, 7); cx.fill(); cx.globalAlpha = 1; }
    if (e.slowT > 0) circle(e.x, e.y, sz * .45, null, 'rgba(160,220,255,.8)', 2);
    const bw = sz * 0.9 * S, bh = (e.type === 'boss' ? 8 : 5) * S, bx = X(e.x) - bw / 2, by = Y(e.y) - sz * 0.62 * S, f = Math.max(0, e.hp / e.max);
    cx.fillStyle = 'rgba(10,14,30,.8)'; cx.fillRect(bx - 1, by - 1, bw + 2, bh + 2); cx.fillStyle = f > .6 ? '#5fd37a' : f > .3 ? '#f2a33a' : '#e0594b'; cx.fillRect(bx, by, bw * f, bh);
    if (e.type === 'boss') { cx.fillStyle = '#fffdf5'; cx.font = 'bold ' + 13 * S + 'px sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'bottom'; cx.shadowColor = '#000'; cx.shadowBlur = 4; cx.fillText(ENAME[LANG].boss, X(e.x), by - 3); cx.shadowBlur = 0; }
  });
  // effects
  fxs.forEach(f => {
    const a = 1 - f.t / f.life;
    if (f.k === 'beam') { cx.strokeStyle = 'rgba(255,90,90,' + a + ')'; cx.lineWidth = 3 * S + 1; cx.beginPath(); cx.moveTo(X(f.x), Y(f.y)); cx.lineTo(X(f.tx), Y(f.ty)); cx.stroke(); cx.strokeStyle = 'rgba(255,230,230,' + a + ')'; cx.lineWidth = 1; cx.stroke(); }
    else if (f.k === 'missile') { const p = 1 - a, mx = f.x + (f.tx - f.x) * p, my = f.y + (f.ty - f.y) * p - Math.sin(p * Math.PI) * 60; circle(mx, my, 7, '#ff9a3d'); if (p > .85) circle(f.tx, f.ty, 45, 'rgba(255,150,60,.35)'); }
    else if (f.k === 'pulse') circle(f.x, f.y, f.r * (1 - a), null, 'rgba(150,215,255,' + a + ')', 4);
    else if (f.k === 'burst') { const p = 1 - a, n = f.big ? 14 : 7; for (let i = 0; i < n; i++) { const an = i / n * 6.28, r = (f.big ? 70 : 34) * p; circle(f.x + Math.cos(an) * r, f.y + Math.sin(an) * r, 5 * a + 1, 'rgba(255,210,74,' + a + ')'); } }
    else if (f.k === 'txt') { cx.fillStyle = 'rgba(255,224,110,' + a + ')'; cx.font = 'bold ' + 20 * S + 'px sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.shadowColor = '#000'; cx.shadowBlur = 3; cx.fillText(f.s, X(f.x), Y(f.y) - 30 * S - f.t * 40 * S); cx.shadowBlur = 0; }
  });
  // dim behind HUD so scenery never fights the text
  const g = cx.createLinearGradient(0, 0, 0, 110); g.addColorStop(0, 'rgba(14,20,44,.78)'); g.addColorStop(1, 'rgba(14,20,44,0)'); cx.fillStyle = g; cx.fillRect(0, 0, W, 110);
}

$('sd-back').addEventListener('click', () => play('back'));
syncRemoteProgress();
renderMap();
})();
