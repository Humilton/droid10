const $ = id => document.getElementById(id);
const boardEl = $('board'), statusEl = $('status'), startBtn = $('startBtn'), restartBtn = $('restartBtn'), helpBtn = $('helpBtn'), helpPanel = $('helpPanel'), helpOk = $('helpOk');
const winBox = $('winBox'), winTextEl = $('winText'), winNew = $('winNew'), winClose = $('winClose'), winAgain = $('winAgain');
const mvNum = $('mvNum'), tmNum = $('tmNum'), wnNum = $('wnNum'), bsNum = $('bsNum');
const levelScreen = $('levelScreen'), playScreen = $('playScreen'), pauseOv = $('pauseOv'), hintBtn = $('hintBtn'), muteBtn = $('muteBtn');
const KEY = 'lights-out-progress-v1', AKEY = 'lights-out-audio', HINT_COST = 5;

const I18N = {
  en: {
    back: '‹ All games', title: 'Lights Out',
    intro: 'Tap a light to toggle it and its neighbours. Turn off every light to clear the level — every puzzle has a solution.',
    endless: 'Endless Mode', endlessBest: 'Best streak: {n}', starTotal: '★ {n}/150', legacy: 'Legacy best: {n} moves',
    lvl: 'Level {n}', endlessT: 'Endless', bestL: 'Best {n}',
    pauseAria: 'Pause', restartAria: 'Restart this level', hintAria: 'Hint (5 coins)', helpAria: 'Help', muteAria: 'Toggle sound',
    moves: 'Moves', time: 'Time (s)', lights: 'Lights on', best: 'Best', start: 'Start',
    paused: 'Paused', resume: 'Resume', restartLv: 'Restart', toLevels: 'Back to Levels', music: 'Music', sound: 'Sound',
    replay: 'Replay', nextLevel: 'Next Level', toEndless: 'Endless Mode', nextPuz: 'Next Puzzle', helpOk: 'Got it',
    stPress: 'Press Start', stGo: 'Playing — turn off all the lights!',
    stPlaying: 'Playing — {n} lights still on.', stPlaying1: 'Playing — 1 light still on.',
    cleared: 'Level cleared!', solved: 'Solved! Streak: {n}', winMoves: 'Moves: {m} · Par: {p}', winMovesE: 'Moves: {m}',
    rFirst: 'First clear +{c} coins', rStar: 'New stars +{c} coins', rRepeat: 'Replay +{c} coins', rEnd: '+{c} coins', roll: 'On a roll!',
    tiers: ['Dawn', 'Sunrise', 'Morning', 'Noon', 'Afternoon', 'Golden Hour', 'Dusk', 'Nightfall', 'Starlight', 'Aurora'],
    diff: { easy: 'Easy', normal: 'Normal', hard: 'Hard', expert: 'Expert' },
    h1: 'Tap a light to toggle it and its up, down, left and right neighbours.',
    h2: 'Goal: turn off all {n} lights — the fewer moves, the more stars.',
    h3: 'PC: arrow keys to move, Enter / Space to toggle, R to restart, H for a hint, Esc to pause.',
    h4: 'Progress is saved on this device. ↻ only restarts this level and never clears your progress.',
    h5: '50 levels: boards grow from 3×3 to 7×7 and the shuffle grows from 3 to 21 presses. 3 stars: moves ≤ par; 2 stars: ≤ par + 4; 1 star: any clear.',
    h6: 'Coins: first clear 10 + 5 per star, each extra star later +5, a replay +2, Endless +5 per puzzle. A hint costs 5 coins.',
    h7: 'Clear level n to unlock level n+1.',
    h8: 'Each level is always the same puzzle, and restarting does not change it.',
    cell: 'Light {i}, {st}', on: 'on', off: 'off'
  },
  zh: {
    back: '‹ 所有游戏', title: '熄灯',
    intro: '点击一盏灯会切换它和相邻的灯，熄灭全部灯即过关，每道题都有解。',
    endless: '无尽模式', endlessBest: '最佳连解：{n}', starTotal: '★ {n}/150', legacy: '旧版最少步数：{n} 步',
    lvl: '第 {n} 关', endlessT: '无尽模式', bestL: '最佳 {n}',
    pauseAria: '暂停', restartAria: '重开本关', hintAria: '提示（5 金币）', helpAria: '帮助', muteAria: '开关声音',
    moves: '步数', time: '用时(秒)', lights: '亮灯', best: '最佳', start: '开始',
    paused: '已暂停', resume: '继续', restartLv: '重新开始', toLevels: '返回关卡', music: '音乐', sound: '音效',
    replay: '再玩一次', nextLevel: '下一关', toEndless: '无尽模式', nextPuz: '下一题', helpOk: '知道了',
    stPress: '点击开始', stGo: '游戏中——把所有灯熄灭！',
    stPlaying: '游戏中——还有 {n} 盏灯亮着。', stPlaying1: '游戏中——还有 1 盏灯亮着。',
    cleared: '过关！', solved: '解开了！连解：{n}', winMoves: '步数：{m} · 标准：{p}', winMovesE: '步数：{m}',
    rFirst: '首次通关 +{c} 金币', rStar: '补星 +{c} 金币', rRepeat: '重打 +{c} 金币', rEnd: '+{c} 金币', roll: '连解中！',
    tiers: ['黎明', '日出', '清晨', '正午', '午后', '金色时刻', '黄昏', '夜幕', '星光', '极光'],
    diff: { easy: '简单', normal: '普通', hard: '困难', expert: '专家' },
    h1: '点一盏灯会切换它自己和上下左右相邻的灯。',
    h2: '目标：熄灭全部 {n} 盏灯，步数越少星越多。',
    h3: '电脑：方向键移动，Enter / 空格按灯，R 重开，H 提示，Esc 暂停。',
    h4: '战绩保存在本设备上。↻ 只重开本关，不会清除进度。',
    h5: '共 50 关：棋盘从 3×3 增至 7×7，打乱按压数从 3 增至 21。3 星：步数 ≤ 标准步数；2 星：≤ 标准 + 4；1 星：通关即得。',
    h6: '金币：首次通关 10 + 5×星，之后每补 1 星 +5，重打 +2，无尽每题 +5。提示每次 5 金币。',
    h7: '通关第 n 关解锁第 n+1 关。',
    h8: '同一关每次都是同一道题，重开不会换题。',
    cell: '第 {i} 盏灯，{st}', on: '亮', off: '灭'
  }
};
const AUTH = { en: 'Log in', zh: '登录' };

function curLang() { try { const v = localStorage.getItem('playmini_lang'); return v && v.indexOf('zh') === 0 ? 'zh' : 'en'; } catch (e) { return 'en'; } }
function t(k) { return I18N[curLang()][k]; }
function fill(s, o) { for (const k in o) s = s.split('{' + k + '}').join(o[k]); return s; }
function T(k, o) { return fill(t(k), o || {}); }

// ---------- progress ----------
let prog = { coins: 0, stars: {}, unlocked: 1, bestMoves: {}, endlessBest: 0, endlessStreak: 0, legacyWins: 0, legacyBest: 0 };
function save() { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* ignore */ } }
(function load() {
  let had = false;
  try { const raw = localStorage.getItem(KEY); if (raw) { const o = JSON.parse(raw); if (o && typeof o === 'object') { for (const k in prog) if (o[k] !== undefined) prog[k] = o[k]; had = true; } } } catch (e) { /* ignore */ }
  try {
    const w = localStorage.getItem('lights-out-wins'), b = localStorage.getItem('lights-out-best');
    if (w !== null || b !== null) {
      const wn = parseInt(w, 10), bn = parseInt(b, 10);
      if (!isNaN(wn) && wn > 0) { prog.coins += wn * 10; prog.legacyWins = wn; }
      if (!isNaN(bn) && bn > 0) prog.legacyBest = bn;
      localStorage.removeItem('lights-out-wins'); localStorage.removeItem('lights-out-best'); save();
    }
  } catch (e) { /* ignore */ }
  if (!prog.stars || typeof prog.stars !== 'object') prog.stars = {};
  if (!prog.bestMoves || typeof prog.bestMoves !== 'object') prog.bestMoves = {};
})();

/* ---------- cross-device progress ---------- */
// 服务端存的是已通的最高关；本地 unlocked 是可玩的最高关（= 最高通关 + 1），取大值合并。
// 异步、不阻塞启动：未登录或请求失败时只用本地进度。
if (window.PlayMiniProgress) PlayMiniProgress.getLevel('lights-out').then(function (r) {
  if (r && r.ok && r.max_level > 0) {
    var u = Math.min(50, Math.max(prog.unlocked, r.max_level + 1));
    if (u > prog.unlocked) { prog.unlocked = u; save(); if (levelScreen && !levelScreen.hidden) renderLevels(); }
  }
}).catch(function () {});
function totalStars() { let n = 0; for (let i = 1; i <= 50; i++) n += prog.stars[i] || 0; return n; }

// ---------- audio ----------
let audio = { music: true, sound: true };
try { const a = JSON.parse(localStorage.getItem(AKEY)); if (a) audio = { music: a.music !== false, sound: a.sound !== false }; } catch (e) { /* ignore */ }
const AUD = '/shared/audio/', sfxCache = {};
let bgm = null, gesture = false;
function sfx(n) { if (!audio.sound) return; try { let a = sfxCache[n]; if (!a) { a = new Audio(AUD + n + '.mp3'); sfxCache[n] = a; } const c = a.cloneNode(); c.volume = 0.7; const p = c.play(); if (p && p.catch) p.catch(function () {}); } catch (e) { /* ignore */ } }
function syncBgm() {
  if (!gesture) return;
  try {
    if (!bgm) { bgm = new Audio(AUD + 'bgm.mp3'); bgm.loop = true; bgm.volume = 0.35; }
    if (audio.music) { const p = bgm.play(); if (p && p.catch) p.catch(function () {}); } else bgm.pause();
  } catch (e) { /* ignore */ }
}
function onGesture() { if (gesture) return; gesture = true; syncBgm(); }
document.addEventListener('pointerdown', onGesture); document.addEventListener('keydown', onGesture);
function saveAudio() { try { localStorage.setItem(AKEY, JSON.stringify(audio)); } catch (e) { /* ignore */ } syncBgm(); renderAudio(); }
function renderAudio() {
  const on = audio.music || audio.sound;
  const alt = on ? '♪' : '×';
  muteBtn.innerHTML = '<img src="images/ui/' + (on ? 'sound-on' : 'sound-off') + '.webp" alt="' + alt + '" onerror="this.replaceWith(document.createTextNode(this.alt))">';
  $('swMusic').classList.toggle('on', audio.music); $('swSound').classList.toggle('on', audio.sound);
}

// ---------- puzzle ----------
function cfg(level) {
  const tier = Math.ceil(level / 5), size = Math.min(7, 2 + Math.ceil(tier / 2)), n = size * size;
  return { tier, size, N: n, par: 2 * tier + 1, lo: Math.ceil(n / 4), hi: Math.floor(3 * n / 4) };
}
const ENDLESS_CFG = { tier: 0, size: 5, N: 25, par: 12, lo: 7, hi: 18 };
function diffOf(tier) { return tier <= 3 ? 'easy' : tier <= 6 ? 'normal' : tier <= 8 ? 'hard' : 'expert'; }
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }

let SIZE = 5, N = 25, par = 12, lo = 7, hi = 18;
let mode = 'level', level = 1, seed = 1, board = [], initial = [], sol = [], P = [];
let started = false, over = false, moves = 0, seconds = 0, cursor = 12, timerId = null, last = -1, hintCell = -1, hintTimer = null;
let kbd = false, pauseOpen = false, ovAt = 0, startAt = 0, winAt = 0, streakCombo = false;
let statusState = { k: 'press' }, winState = null, cells = [];

function idx(r, c) { return r * SIZE + c; }
function neighbors(pos) {
  const r = Math.floor(pos / SIZE), c = pos % SIZE, out = [];
  [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(function (p) { if (p[0] >= 0 && p[0] < SIZE && p[1] >= 0 && p[1] < SIZE) out.push(idx(p[0], p[1])); });
  return out;
}
function toggleAt(b, pos) { neighbors(pos).forEach(function (i) { b[i] = !b[i]; }); }
function countOn(b) { let n = 0; for (let i = 0; i < N; i++) if (b[i]) n++; return n; }
// Seeded shuffle from the solved state; sol = cells pressed an odd number of times (a solution).
function newPuzzle() {
  const rng = mulberry32(seed);
  let b, s;
  for (let tries = 0; tries < 2000; tries++) {
    b = new Array(N).fill(false); s = new Array(N).fill(false);
    for (let i = 0; i < par; i++) { const p = Math.floor(rng() * N); toggleAt(b, p); s[p] = !s[p]; }
    const n = countOn(b);
    if (n >= lo && n <= hi) break;
  }
  return { board: b, sol: s };
}

// ---------- rendering ----------
function renderCoins() { document.querySelectorAll('.lo-cn').forEach(function (e) { e.textContent = prog.coins; }); hintBtn.classList.toggle('poor', prog.coins < HINT_COST); }
function mword() { return ''; }
function renderHud() {
  mvNum.textContent = moves; tmNum.textContent = seconds; wnNum.textContent = countOn(board);
  const bm = mode === 'level' ? prog.bestMoves[level] : null;
  bsNum.textContent = bm ? bm : '–';
}
function renderStatus() {
  let s = '';
  if (statusState.k === 'press') s = t('stPress');
  else if (statusState.k === 'go') s = t('stGo');
  else if (statusState.k === 'playing') s = statusState.n === 1 ? t('stPlaying1') : T('stPlaying', { n: statusState.n });
  else if (statusState.k === 'win') s = mode === 'endless' ? T('solved', { n: prog.endlessStreak }) : t('cleared');
  statusEl.textContent = s;
}
function buildBoard() {
  boardEl.innerHTML = ''; cells = [];
  boardEl.style.gridTemplateColumns = 'repeat(' + SIZE + ',1fr)';
  boardEl.className = 's' + SIZE;
  for (let i = 0; i < N; i++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.addEventListener('click', function () { if (Date.now() - startAt < 250) return; cursor = i; kbd = false; press(i); });
    boardEl.appendChild(btn); cells.push(btn);
  }
}
function render(changed) {
  if (cells.length !== N) buildBoard();
  const blocked = !started || over || pauseOpen || !helpPanel.hidden;
  for (let i = 0; i < N; i++) {
    const b = cells[i];
    b.className = 'lights-cell ' + (board[i] ? 'on' : 'off') + ((kbd && started && !over && i === cursor) ? ' cursor' : '') + (i === last ? ' last' : '') + (i === hintCell ? ' hint' : '');
    b.disabled = blocked;
    b.setAttribute('aria-label', fill(t('cell'), { i: i + 1, st: board[i] ? t('on') : t('off') }));
  }
  if (changed) changed.forEach(function (i) { const b = cells[i]; b.classList.add('pop'); setTimeout(function () { b.classList.remove('pop'); }, 500); });
  renderHud();
}
function playTitle() {
  $('playTitle').textContent = mode === 'endless' ? t('endlessT') : T('lvl', { n: level }) + ' · ' + levelName(level);
}
function levelName(l) { return t('tiers')[Math.ceil(l / 5) - 1] + ' ' + ((l - 1) % 5 + 1); }
function starImgs(n, cls) {
  let h = '';
  for (let i = 0; i < 3; i++) h += '<img src="images/ui/star.webp" alt="★" class="' + (i < n ? '' : 'lo-sx') + (cls || '') + '" onerror="this.replaceWith(document.createTextNode(this.alt))">';
  return h;
}
function renderLevels() {
  let h = '';
  for (let tier = 1; tier <= 10; tier++) {
    const d = diffOf(tier), c = cfg(tier * 5);
    h += '<section class="lo-tier ' + d + '"><h3><i></i>' + t('tiers')[tier - 1] + ' · ' + t('diff')[d] + ' · ' + c.size + '×' + c.size + '</h3><div class="lo-row">';
    for (let l = tier * 5 - 4; l <= tier * 5; l++) {
      const lk = l > prog.unlocked, st = prog.stars[l] || 0, bm = prog.bestMoves[l];
      h += '<button type="button" class="lo-card ' + d + (lk ? ' locked' : '') + '" data-lv="' + l + '"' + (lk ? ' disabled' : '') + '>';
      h += lk ? '<img class="lk" src="images/ui/lock.webp" alt="🔒" onerror="this.replaceWith(document.createTextNode(this.alt))">' : '<b>' + l + '</b>';
      h += '<span>' + levelName(l) + '</span>';
      h += lk ? '' : '<em>' + starImgs(st) + '</em><small>' + (bm ? T('bestL', { n: bm }) : '—') + '</small>';
      h += '</button>';
    }
    h += '</div></section>';
  }
  $('levelsEl').innerHTML = h;
  $('starTotal').textContent = T('starTotal', { n: totalStars() });
  $('endlessBest').innerHTML = '<img src="images/ui/trophy.webp" alt="" onerror="this.style.display=\'none\'">' + T('endlessBest', { n: prog.endlessBest });
  const ln = $('legacyNote'); ln.hidden = !prog.legacyBest; if (prog.legacyBest) ln.textContent = T('legacy', { n: prog.legacyBest });
  renderCoins();
}
function renderHelp() {
  let h = '';
  ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7', 'h8'].forEach(function (k) { h += '<p>' + T(k, { n: N }) + '</p>'; });
  $('helpBody').innerHTML = h;
}
function renderWin() {
  winBox.hidden = !(over && winState);
  if (winBox.hidden) return;
  const w = winState;
  let h = '<b>' + (mode === 'endless' ? T('solved', { n: prog.endlessStreak }) : t('cleared')) + '</b><br>';
  h += (mode === 'endless' ? T('winMovesE', { m: moves }) : T('winMoves', { m: moves, p: par })) + '<br>';
  if (mode === 'level') {
    h += '<span class="lo-sts">';
    for (let i = 0; i < 3; i++) h += '<img src="images/ui/star.webp" alt="★" class="' + (i < w.lit ? (i >= w.prev ? 'lit' : '') : 'lo-sx') + '" onerror="this.replaceWith(document.createTextNode(this.alt))">';
    h += '</span>';
    h += T(w.kind === 'first' ? 'rFirst' : w.kind === 'star' ? 'rStar' : 'rRepeat', { c: w.coins });
  } else h += T('rEnd', { c: w.coins });
  winTextEl.innerHTML = h;
  winNew.textContent = mode === 'endless' ? t('nextPuz') : (level >= 50 ? t('toEndless') : t('nextLevel'));
}

// ---------- game flow ----------
function stopTimer() { if (timerId !== null) { clearInterval(timerId); timerId = null; } }
function setup(keep) {
  const c = mode === 'level' ? cfg(level) : ENDLESS_CFG;
  SIZE = c.size; N = c.N; par = c.par; lo = c.lo; hi = c.hi;
  if (!keep) {
    if (mode === 'level') seed = level; else seed = Date.now();
    const pz = newPuzzle(); initial = pz.board.slice(); sol = pz.sol;
  }
  board = initial.slice(); P = new Array(N).fill(false);
  moves = 0; seconds = 0; started = false; over = false; last = -1; hintCell = -1; kbd = false; winState = null;
  cursor = Math.floor((N - 1) / 2); pauseOpen = false; pauseOv.hidden = true;
  clearTimeout(hintTimer); stopTimer();
  startBtn.hidden = false; statusState = { k: 'press' };
  if (cells.length !== N) buildBoard();
  playTitle(); renderStatus(); renderWin(); render(); renderCoins();
}
function showPlay() { levelScreen.hidden = true; playScreen.hidden = false; window.scrollTo(0, 0); }
function showLevels() { stopTimer(); pauseOpen = false; pauseOv.hidden = true; helpPanel.hidden = true; playScreen.hidden = true; levelScreen.hidden = false; renderLevels(); window.scrollTo(0, 0); }
function startLevel(l) { mode = 'level'; level = l; setup(false); showPlay(); }
function startEndless() { mode = 'endless'; prog.endlessStreak = 0; save(); setup(false); showPlay(); }
function startGame() {
  started = true; over = false; startAt = Date.now(); stopTimer();
  timerId = setInterval(function () { if (started && !over && !pauseOpen && helpPanel.hidden) { seconds++; tmNum.textContent = seconds; } }, 1000);
  startBtn.hidden = true; statusState = { k: 'playing', n: countOn(board) }; renderStatus(); render();
}
function restartLevel() { setup(true); }
function starsFor(m) { return m <= par ? 3 : m <= par + 4 ? 2 : 1; }
function finish() {
  over = true; stopTimer(); winAt = Date.now(); statusState = { k: 'win' };
  if (mode === 'level') {
    const st = starsFor(moves), prev = prog.stars[level] || 0;
    let coins, kind;
    if (prev === 0) { coins = 10 + 5 * st; kind = 'first'; } else if (st > prev) { coins = 5 * (st - prev); kind = 'star'; } else { coins = 2; kind = 'repeat'; }
    prog.coins += coins; prog.stars[level] = Math.max(prev, st);
    if (!prog.bestMoves[level] || moves < prog.bestMoves[level]) prog.bestMoves[level] = moves;
    prog.unlocked = Math.max(prog.unlocked, Math.min(50, level + 1));
    if (window.PlayMiniProgress) PlayMiniProgress.reportLevel('lights-out', level);
    save();
    winState = { stars: st, prev: prev, lit: Math.min(prev, st), kind: kind, coins: coins };
    for (let i = Math.min(prev, st); i < st; i++) (function (i) { setTimeout(function () { if (winState) { winState.lit = Math.max(winState.lit, i + 1); renderWin(); } }, [500, 900, 1300][i]); })(i);
  } else {
    prog.endlessStreak++; prog.coins += 5; if (prog.endlessStreak > prog.endlessBest) prog.endlessBest = prog.endlessStreak; save();
    winState = { coins: 5 };
    if (prog.endlessStreak >= 3) { setTimeout(function () { sfx('combo'); floatText(t('roll')); }, 700); }
  }
  sfx('match_success'); setTimeout(function () { sfx('settle'); }, 500);
  renderStatus(); renderWin(); render(); renderCoins();
}
function floatText(s) { const d = document.createElement('div'); d.className = 'lo-float'; d.textContent = s; boardEl.parentNode.appendChild(d); setTimeout(function () { d.remove(); }, 1600); }
function press(pos) {
  if (!started || over || pauseOpen || !helpPanel.hidden) return;
  toggleAt(board, pos); P[pos] = !P[pos]; moves++; last = pos;
  hintCell = -1; clearTimeout(hintTimer);
  sfx('tile_select');
  if (countOn(board) === 0) { finish(); return; }
  statusState = { k: 'playing', n: countOn(board) }; renderStatus(); render(neighbors(pos));
}
function hint() {
  if (!started || over || pauseOpen || !helpPanel.hidden || prog.coins < HINT_COST) return;
  let h = -1;
  for (let i = 0; i < N; i++) if (sol[i] !== P[i]) { h = i; break; }
  if (h < 0) return;
  prog.coins -= HINT_COST; save(); hintCell = h; sfx('ui_tap'); renderCoins(); render();
  clearTimeout(hintTimer); hintTimer = setTimeout(function () { hintCell = -1; render(); }, 1500);
}
function ovGuard() { return Date.now() - ovAt < 250; }
function openPause() { if (pauseOpen) return; pauseOpen = true; ovAt = Date.now(); pauseOv.hidden = false; render(); }
function closePause() { pauseOpen = false; pauseOv.hidden = true; render(); }
function openHelp() { ovAt = Date.now(); renderHelp(); helpPanel.hidden = false; helpBtn.setAttribute('aria-expanded', 'true'); render(); }
function closeHelp() { helpPanel.hidden = true; helpBtn.setAttribute('aria-expanded', 'false'); render(); }

// ---------- language / auth ----------
function applyAuth() {
  const text = curLang() === 'zh' ? AUTH.zh : AUTH.en;
  document.querySelectorAll('.auth-area [data-auth-action="login"]').forEach(function (el) { if (el.textContent.trim() !== text) el.textContent = text; });
}
function applyLang() {
  const L = curLang();
  document.documentElement.lang = L === 'zh' ? 'zh-CN' : 'en';
  document.title = I18N[L].title + ' — PlayMini';
  document.querySelectorAll('[data-i18n]').forEach(function (el) { const v = I18N[L][el.getAttribute('data-i18n')]; if (v !== undefined) el.textContent = v; });
  document.querySelectorAll('[data-i18n-aria]').forEach(function (el) { const v = I18N[L][el.getAttribute('data-i18n-aria')]; if (v !== undefined) el.setAttribute('aria-label', v); });
  $('swMusic').setAttribute('aria-label', t('music')); $('swSound').setAttribute('aria-label', t('sound'));
  hintBtn.innerHTML = '💡<b>' + HINT_COST + '</b>';
  muteBtn.setAttribute('aria-label', t('muteAria'));
  renderLevels(); playTitle(); renderStatus(); renderWin(); render(); renderHelp(); renderAudio(); renderCoins(); applyAuth();
}

// ---------- events ----------
startBtn.addEventListener('click', function () { sfx('ui_tap'); startGame(); });
restartBtn.addEventListener('click', function () { sfx('ui_tap'); restartLevel(); });
hintBtn.addEventListener('click', hint);
helpBtn.addEventListener('click', function () { sfx('ui_tap'); if (helpPanel.hidden) openHelp(); else closeHelp(); });
helpOk.addEventListener('click', function () { if (ovGuard()) return; sfx('ui_back'); closeHelp(); });
$('pauseBtn').addEventListener('click', function () { sfx('ui_tap'); openPause(); });
$('resumeBtn').addEventListener('click', function () { if (ovGuard()) return; sfx('ui_tap'); closePause(); });
$('pRestart').addEventListener('click', function () { if (ovGuard()) return; sfx('ui_tap'); restartLevel(); });
$('pBack').addEventListener('click', function () { if (ovGuard()) return; sfx('ui_back'); showLevels(); });
$('swMusic').addEventListener('click', function () { audio.music = !audio.music; saveAudio(); });
$('swSound').addEventListener('click', function () { audio.sound = !audio.sound; saveAudio(); if (audio.sound) sfx('ui_tap'); });
muteBtn.addEventListener('click', function () { const on = audio.music || audio.sound; audio.music = !on; audio.sound = !on; saveAudio(); sfx('ui_tap'); });
winNew.addEventListener('click', function () {
  if (Date.now() - winAt < 250) return; sfx('ui_tap');
  if (mode === 'endless') setup(false); else if (level >= 50) startEndless(); else startLevel(level + 1);
});
winAgain.addEventListener('click', function () { if (Date.now() - winAt < 250) return; sfx('ui_tap'); restartLevel(); });
winClose.addEventListener('click', function () { if (Date.now() - winAt < 250) return; sfx('ui_back'); showLevels(); });
$('endlessBtn').addEventListener('click', function () { sfx('ui_tap'); startEndless(); });
$('levelsEl').addEventListener('click', function (e) {
  const c = e.target.closest ? e.target.closest('.lo-card') : null;
  if (!c || c.disabled) return;
  const l = parseInt(c.getAttribute('data-lv'), 10);
  if (l > prog.unlocked) return;
  sfx('ui_tap'); startLevel(l);
});

document.addEventListener('keydown', function (e) {
  if (e.ctrlKey || e.metaKey || e.altKey || playScreen.hidden) return;
  if (e.key === 'Escape') {
    if (!helpPanel.hidden) closeHelp(); else if (pauseOpen) closePause(); else openPause();
    e.preventDefault(); return;
  }
  if (pauseOpen || !helpPanel.hidden) return;
  const ae = document.activeElement;
  const onCell = ae && ae.classList && ae.classList.contains('lights-cell');
  const onOther = ae && ae.tagName === 'BUTTON' && !onCell;
  if ((e.key === 'Enter' || e.key === ' ') && onOther) return;
  if (e.key === 'r' || e.key === 'R') { restartLevel(); return; }
  if (e.key === 'h' || e.key === 'H') { hint(); return; }
  if (!started || over) return;
  const r = Math.floor(cursor / SIZE), c = cursor % SIZE;
  if (e.key === 'ArrowUp') { kbd = true; if (r > 0) cursor = idx(r - 1, c); }
  else if (e.key === 'ArrowDown') { kbd = true; if (r < SIZE - 1) cursor = idx(r + 1, c); }
  else if (e.key === 'ArrowLeft') { kbd = true; if (c > 0) cursor = idx(r, c - 1); }
  else if (e.key === 'ArrowRight') { kbd = true; if (c < SIZE - 1) cursor = idx(r, c + 1); }
  else if (e.key === 'Enter' || e.key === ' ') {
    kbd = true; if (onCell) { const i = cells.indexOf(ae); if (i >= 0) cursor = i; }
    press(cursor); e.preventDefault(); return;
  } else return;
  e.preventDefault(); render();
});

window.addEventListener('storage', function (e) { if (e.key === 'playmini_lang') applyLang(); });
const authAreaEl = document.querySelector('.auth-area');
if (authAreaEl) new MutationObserver(applyAuth).observe(authAreaEl, { childList: true, subtree: true, characterData: true });

// boot: show the level page; prepare a placeholder puzzle so board helpers have data
mode = 'level'; level = 1; setup(false);
levelScreen.hidden = false; playScreen.hidden = true;
applyLang();
