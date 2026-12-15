(function () {
'use strict';
const $ = id => document.getElementById(id);
const LS_PROG = 'sudoku-progress-v1', LS_OLD = 'sudoku-best-time', LS_AUD = 'sudoku-audio-v1';
const MAXL = 50, HINT_COST = 10, HINT_MAX = 3;

/* ---------- level data ---------- */
const NAME_EN = ['First Steps','Tiny Grid','Morning Numbers','Gentle Start','Warm Up','Quiet Rows','Little Clues','Sunny Grid','Soft Pencil','Rising Star','Garden Path','Blooming Rows','Fresh Numbers','Butterfly Grid','Spring Rain','Winding Stream','Old Oak','Singing Bird','Rainbow Rows','Golden Sunset','Firefly Night','Moonlight','Starry Grid','Silver River','Dream Garden','Summer Rain','Cool Shade','Buzzing Bee','Berry Bush','Harvest Moon','Autumn Leaf','Crisp Air','Falling Petal','Misty Hill','Woodland Path','Deep Forest','Hidden Spring','Echo Valley','Silver Bell','Crystal Drop','Thunder Drum','Lightning Flash','Storm Wind','Brave Number','Rising Melody','Golden Crown','Diamond Grid','Perfect Logic','Sudoku Master','Grand Master'];
const NAME_ZH = ['第一步','小棋盘','晨间数字','轻松开局','热身','安静的行','小提示','阳光棋盘','轻铅笔','新星','花园小径','花开行列','新数字','蝶舞棋盘','春雨','蜿蜒小溪','老橡树','鸣鸟','彩虹行列','金色夕阳','萤火之夜','月光','星空棋盘','银河','梦幻花园','夏雨','凉荫','嗡嗡蜂','浆果丛','丰收月','秋叶','清爽空气','落花','雾山','林间小路','幽林','隐泉','回音谷','银铃','晶露','雷鼓','闪电','暴风','勇敢数字','上升旋律','金色王冠','钻石棋盘','完美逻辑','数独大师','宗师'];
const TIER_EN = ['First Steps','Easy Rows','Gentle Logic','Steady Mind','Clever Numbers','Quick Eyes','Sharp Logic','Deep Focus','Master Mind','Sudoku Master'];
const TIER_ZH = ['第一步','简单行列','轻柔逻辑','沉稳心思','聪明数字','敏锐双眼','锐利逻辑','深度专注','大师思维','数独大师'];
const tierOf = l => Math.ceil(l / 5);
const givensOf = l => 46 - 2 * tierOf(l) - ((l - 1) % 5);
const parOf = l => 150 + 30 * (tierOf(l) - 1);
const endlessGivens = n => Math.max(22, 44 - 2 * Math.floor(n / 5));

/* ---------- i18n ---------- */
const I18N = {
  en: {
    docTitle: 'Sudoku — PlayMini', title: 'Sudoku', back: '‹ All games', endless: 'Endless Mode', endlessT: 'Endless',
    levelT: 'Level {n} · {name}', bestChip: 'Best streak {n}', par: '3★ ≤ {t}', givens: '{n} givens',
    lockedA: 'Level {n} locked', cardA: 'Level {n}, {name}, {s} of 3 stars',
    mistakes: 'Mistakes', filled: 'Filled', time: 'Time', hints: 'Hints', hint: 'Hint', notesOff: 'Notes: Off', notesOn: 'Notes: On', erase: 'Erase',
    start: 'Start', best: 'Best', ready: 'Press Start', playing: 'Playing',
    wrong: 'Wrong digit — mistake {n} of 3', hintUsed: 'Hint used — one cell filled', over: 'Game over — solution shown',
    noCoins: 'Not enough coins for a hint', hintMax: 'Max 3 hints per puzzle', solvedN: 'Solved {n} — next puzzle!',
    cellAria: 'Row {r} column {c}', boardAria: 'Sudoku board', padAria: 'Number pad', pauseA: 'Pause', helpA: 'How to play', muteA: 'Mute / unmute',
    paused: 'Paused', resume: 'Resume', restart: 'Restart', toLv: 'Back to Levels', music: 'Music', sound: 'Sound',
    winT: 'You did it!', tTime: 'Time', tMist: 'Mistakes', tHints: 'Hints', rwBase: 'Level clear', rwStar: 'Stars × {s}',
    newBest: 'New best!', bestTime: 'Best time {t}', next: 'Next Level', retry: 'Retry',
    loseT: '3 mistakes — game over', loseB: 'The full solution is shown above.',
    runOver: 'Run over', solvedL: 'Solved', bestStreak: 'Best streak', playAgain: 'Play Again',
    floatMist: 'Mistake {n}/3', helpT: 'How to play', gotit: 'Got it',
    h1: 'Tap a cell, then tap a number below to fill it.',
    h2: 'On a PC: arrow keys move, 1–9 fill, Backspace erases, H gives a hint. Esc closes this panel.',
    h3: 'A wrong digit counts as a mistake and is not kept. Three mistakes end the game.',
    h4: 'Hint fills the correct digit in the selected (or first empty) cell.',
    h5: 'With Notes on, numbers become small candidates. Erase clears the selected cell.',
    h6: 'Stars: 0 mistakes within the 3-star time earns 3 stars; at most 1 mistake within double that time earns 2; otherwise 1. A cleared level pays +10 coins and +5 per star.',
    h7: 'A hint costs 10 coins and can be used up to 3 times per puzzle.',
    h8: 'Endless Mode: solve puzzle after puzzle, each a little harder. Three mistakes end the run. +10 coins per puzzle.'
  },
  zh: {
    docTitle: '数独 — PlayMini', title: '数独', back: '‹ 全部游戏', endless: '无尽模式', endlessT: '无尽模式',
    levelT: '第 {n} 关 · {name}', bestChip: '最佳连对 {n}', par: '三星 ≤ {t}', givens: '{n} 个初始数',
    lockedA: '第 {n} 关未解锁', cardA: '第 {n} 关，{name}，{s} 颗星（共 3 颗）',
    mistakes: '错误', filled: '已填', time: '用时', hints: '提示', hint: '提示', notesOff: '笔记：关', notesOn: '笔记：开', erase: '擦除',
    start: '开始', best: '最佳', ready: '点击开始', playing: '进行中',
    wrong: '填错了——第 {n} 次错误（共 3 次）', hintUsed: '已使用提示，填入一格', over: '游戏结束——已显示答案',
    noCoins: '金币不足，无法使用提示', hintMax: '每题最多使用 3 次提示', solvedN: '已解出 {n} 题——下一题！',
    cellAria: '第 {r} 行第 {c} 列', boardAria: '数独棋盘', padAria: '数字键盘', pauseA: '暂停', helpA: '玩法说明', muteA: '静音 / 取消静音',
    paused: '已暂停', resume: '继续', restart: '重新开始', toLv: '返回关卡', music: '音乐', sound: '音效',
    winT: '你做到了！', tTime: '用时', tMist: '错误', tHints: '提示', rwBase: '过关奖励', rwStar: '星星 × {s}',
    newBest: '新纪录！', bestTime: '最佳用时 {t}', next: '下一关', retry: '再试一次',
    loseT: '三次错误，游戏结束', loseB: '完整答案已显示在上方。',
    runOver: '本局结束', solvedL: '解出题数', bestStreak: '最佳连对', playAgain: '再玩一次',
    floatMist: '错误 {n}/3', helpT: '玩法说明', gotit: '知道了',
    h1: '点格子，再点下方数字键盘填入。',
    h2: '电脑上：方向键移动，1–9 填数，Backspace 擦除，H 提示；Esc 关闭本面板。',
    h3: '填错算一次错误且不保留，三次错误即出局。',
    h4: '提示会填入选中格（或第一个空格）的正确答案。',
    h5: '笔记开启时，点数字是记小字候选；擦除清除选中格。',
    h6: '星星：0 次错误且在三星用时内得 3 颗；错误不超过 1 次且在两倍用时内得 2 颗；其余 1 颗。过关 +10 金币，每颗星再 +5。',
    h7: '提示每次花 10 金币，每题最多用 3 次。',
    h8: '无尽模式：一题接一题，越解越难，三次错误结束一局，每解一题 +10 金币。'
  }
};
const AUTH = { en: 'Log in', zh: '登录' };
function getLang() {
  let v = 'en';
  try { v = localStorage.getItem('playmini_lang') || 'en'; } catch (e) {}
  return String(v).toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en';
}
let lang = getLang();
function T(k, p) {
  let s = (I18N[lang] || I18N.en)[k];
  if (s == null) s = I18N.en[k];
  if (s == null) return k;
  s = String(s);
  if (p) for (const n in p) s = s.split('{' + n + '}').join(String(p[n]));
  return s;
}
const levelName = l => (lang === 'zh' ? NAME_ZH : NAME_EN)[l - 1];
const tierName = tr => (lang === 'zh' ? TIER_ZH : TIER_EN)[tr - 1];

/* ---------- icons (with text fallback) ---------- */
const FB = { star: '★', coin: '●', lock: '🔒', trophy: '🏆', pause: '❚❚', play: '▶', 'sound-on': '♪', 'sound-off': '✕' };
function ico(name, cls) {
  return '<img class="' + (cls || 'sd-ico') + '" src="images/ui/' + name + '.webp" alt="" draggable="false" onerror="this.replaceWith(document.createTextNode(\'' + FB[name] + '\'))">';
}

/* ---------- progress ---------- */
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function saveProg() { try { localStorage.setItem(LS_PROG, JSON.stringify(prog)); } catch (e) {} }
function loadProg() {
  const d = { unlocked: 1, stars: {}, coins: 0, endlessBest: 0, bestTime: null };
  let p = null;
  try { p = JSON.parse(localStorage.getItem(LS_PROG) || 'null'); } catch (e) {}
  if (p && typeof p === 'object') {
    d.unlocked = clamp(+p.unlocked || 1, 1, MAXL);
    d.stars = (p.stars && typeof p.stars === 'object') ? p.stars : {};
    d.coins = Math.max(0, +p.coins || 0);
    d.endlessBest = Math.max(0, +p.endlessBest || 0);
    d.bestTime = (p.bestTime == null || !Number.isFinite(+p.bestTime)) ? null : +p.bestTime;
    return d;
  }
  try {
    const raw = localStorage.getItem(LS_OLD);
    if (raw !== null && raw !== '') { const n = Number(raw); if (Number.isFinite(n) && n > 0) d.bestTime = n; }
  } catch (e) {}
  try { localStorage.setItem(LS_PROG, JSON.stringify(d)); } catch (e) {}
  return d;
}
let prog = loadProg();

/* ---------- cross-device progress ---------- */
// 服务端存的是已通的最高关；本地 unlocked 是可玩的最高关（= 最高通关 + 1），取大值合并。
// 异步、不阻塞启动：未登录或请求失败时只用本地进度。
if (window.PlayMiniProgress) PlayMiniProgress.getLevel('sudoku').then(function (r) {
  if (r && r.ok && r.max_level > 0) {
    var u = Math.min(MAXL, Math.max(prog.unlocked, r.max_level + 1));
    if (u > prog.unlocked) { prog.unlocked = u; saveProg(); renderLevels(); }
  }
}).catch(function () {});

/* ---------- audio ---------- */
const SND = {
  tap: '/shared/audio/ui_tap.mp3', back: '/shared/audio/ui_back.mp3', select: '/shared/audio/tile_select.mp3',
  ok: '/shared/audio/match_success.mp3', fail: '/shared/audio/match_fail.mp3', hint: '/shared/audio/shuffle.mp3',
  win: '/shared/audio/settle.mp3', best: '/shared/audio/combo.mp3'
};
let aud = { music: true, sound: true };
try { const a = JSON.parse(localStorage.getItem(LS_AUD) || 'null'); if (a) aud = { music: a.music !== false, sound: a.sound !== false }; } catch (e) {}
function saveAud() { try { localStorage.setItem(LS_AUD, JSON.stringify(aud)); } catch (e) {} }
let bgm = null, gestured = false;
try { bgm = new Audio('/shared/audio/bgm.mp3'); bgm.loop = true; bgm.volume = 0.3; } catch (e) {}
function playBgm() { if (bgm && aud.music && gestured) { try { const p = bgm.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {} } }
function sfx(k) {
  if (!aud.sound || !SND[k]) return;
  try { const a = new Audio(SND[k]); a.volume = 0.7; const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
}
function unlockAudio() {
  if (gestured) return;
  gestured = true; playBgm();
}
document.addEventListener('pointerdown', unlockAudio, { once: true });
document.addEventListener('keydown', unlockAudio, { once: true });
document.addEventListener('visibilitychange', () => {
  if (!bgm) return;
  if (document.hidden) bgm.pause(); else playBgm();
});
function syncAudioUI() {
  $('swMusic').setAttribute('aria-checked', aud.music ? 'true' : 'false');
  $('swSound').setAttribute('aria-checked', aud.sound ? 'true' : 'false');
  $('muteBtn').innerHTML = ico(aud.music || aud.sound ? 'sound-on' : 'sound-off', 'sd-ibi');
}
function setMusic(on) {
  aud.music = on; saveAud();
  if (bgm) { if (on) playBgm(); else bgm.pause(); }
  syncAudioUI();
}
function setSound(on) { aud.sound = on; saveAud(); syncAudioUI(); }
function toggleMute() {
  const allOff = !aud.music && !aud.sound;
  setMusic(allOff); setSound(allOff);
  if (allOff) sfx('tap');
}

/* ---------- sudoku generator ---------- */
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; }
  return a;
}
const rowOf = i => Math.floor(i / 9), colOf = i => i % 9;
const boxOf = i => Math.floor(rowOf(i) / 3) * 3 + Math.floor(colOf(i) / 3);
function valid(board, i, v) {
  for (let k = 0; k < 9; k++) {
    if (board[rowOf(i) * 9 + k] === v) return false;
    if (board[k * 9 + colOf(i)] === v) return false;
  }
  const br = Math.floor(rowOf(i) / 3) * 3, bc = Math.floor(colOf(i) / 3) * 3;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (board[(br + r) * 9 + bc + c] === v) return false;
  return true;
}
function fillBoard(board) {
  for (let i = 0; i < 81; i++) {
    if (board[i] !== 0) continue;
    for (const v of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) {
      if (valid(board, i, v)) { board[i] = v; if (fillBoard(board)) return true; board[i] = 0; }
    }
    return false;
  }
  return true;
}
function countSolutions(board, limit) {
  let count = 0;
  const b = board.slice();
  function search() {
    if (count >= limit) return;
    let best = -1, bc = null, bn = 10;
    for (let i = 0; i < 81; i++) {
      if (b[i] !== 0) continue;
      const c = [];
      for (let v = 1; v <= 9; v++) if (valid(b, i, v)) c.push(v);
      if (c.length < bn) { bn = c.length; best = i; bc = c; if (bn === 0) return; if (bn === 1) break; }
    }
    if (best === -1) { count++; return; }
    for (const v of bc) { b[best] = v; search(); b[best] = 0; if (count >= limit) return; }
  }
  search();
  return count;
}
function generate(givens) {
  const full = new Array(81).fill(0);
  fillBoard(full);
  const p = full.slice();
  const target = 81 - givens;
  let removed = 0, tries = 0;
  const t0 = Date.now();
  for (const idx of shuffle([...Array(81).keys()])) {
    if (removed >= target || tries >= 200 || Date.now() - t0 > 1500) break;
    tries++;
    const backup = p[idx];
    p[idx] = 0;
    if (countSolutions(p, 2) !== 1) p[idx] = backup; else removed++;
  }
  return { puzzle: p, solution: full };
}
function makePuzzle(givens) {
  try { const g = generate(givens); if (g.puzzle.some(v => v === 0)) return g; } catch (e) {}
  return generate(Math.min(46, givens + 2));
}

/* ---------- state ---------- */
const boardEl = $('board'), statusEl = $('status'), padEl = $('pad');
let view = 'levels', mode = 'level', level = 1;
let puzzle = new Array(81).fill(0), solution = new Array(81).fill(0), current = new Array(81).fill(0), notes = [];
let selected = 40, mistakes = 0, hints = 0, seconds = 0;
let started = false, running = false, finished = false, paused = false, helpOpen = false, notesMode = false;
let timer = null, flashIdx = -1, flashVal = 0, flashTok = 0;
let endState = null, endData = null, litStars = 0, starTimers = [];
let solvedCount = 0, runStartBest = 0, ovAt = 0, startTapAt = 0, lvScroll = 0;
let statusState = ['ready', null];

const fmtTime = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
function G(fn) { return function (e) { if (Date.now() - ovAt < 250) return; fn(e); }; }

function setStatus(key, p) { statusState = [key, p || null]; statusEl.textContent = T(key, p); }
function updateBest() { $('best').textContent = T('best') + ' ' + (prog.bestTime == null ? '--:--' : fmtTime(prog.bestTime)); }
function updateCoins() {
  document.querySelectorAll('.sd-coinv').forEach(e => { e.textContent = String(prog.coins); });
  updateHintBtn();
}
function updateHintBtn() {
  const b = $('hintBtn');
  const can = running && !finished && !paused && !helpOpen && !endState;
  const afford = prog.coins >= HINT_COST;
  const ok = can && afford && hints < HINT_MAX;
  b.classList.toggle('dis', !ok);
  b.setAttribute('aria-disabled', ok ? 'false' : 'true');
  $('hintPrice').classList.toggle('bad', !afford);
}
function updateHud() {
  const filled = current.filter(v => v !== 0).length;
  const v = { m: mistakes + '/3', f: filled + '/81', t: fmtTime(seconds), h: hints + '/' + HINT_MAX };
  for (const k in v) { const el = $('score').querySelector('[data-v="' + k + '"]'); if (el) el.textContent = v[k]; }
  updateHintBtn();
}
function updatePlayTitle() {
  $('playTitle').textContent = mode === 'endless' ? T('endlessT') : T('levelT', { n: level, name: levelName(level) });
}

/* ---------- level page ---------- */
function renderLevels() {
  let h = '';
  for (let tr = 1; tr <= 10; tr++) {
    const cls = tr <= 3 ? 'g' : tr <= 7 ? 'y' : 'o';
    h += '<section><h2 class="sd-tierh ' + cls + '"><span>' + tierName(tr) + '</span><small>' + T('par', { t: fmtTime(parOf(tr * 5)) }) + '</small></h2><div class="sd-grid">';
    for (let l = (tr - 1) * 5 + 1; l <= tr * 5; l++) {
      const locked = l > prog.unlocked, s = prog.stars[l] || 0;
      h += '<button class="sd-lc ' + cls + (locked ? ' locked' : '') + '" type="button" data-l="' + l + '" aria-label="' +
        (locked ? T('lockedA', { n: l }) : T('cardA', { n: l, name: levelName(l), s: s })) + '">';
      h += '<span class="sd-lc-n">' + l + '</span><span class="sd-lc-name">' + levelName(l) + '</span><span class="sd-lc-stars">';
      for (let i = 0; i < 3; i++) h += '<span class="sd-st' + (i < s ? '' : ' off') + '">' + ico('star') + '</span>';
      h += '</span><span class="sd-lc-g">' + T('givens', { n: givensOf(l) }) + '</span>';
      if (locked) h += '<span class="sd-lock">' + ico('lock') + '</span>';
      h += '</button>';
    }
    h += '</div></section>';
  }
  $('lvList').innerHTML = h;
  const chip = $('endlessChip');
  chip.hidden = prog.endlessBest <= 0;
  chip.textContent = T('bestChip', { n: prog.endlessBest });
}
function showView(v) {
  if (view === 'levels' && v === 'play') lvScroll = window.pageYOffset || 0;
  view = v;
  $('lvView').hidden = v !== 'levels';
  $('playView').hidden = v !== 'play';
  window.scrollTo(0, v === 'levels' ? lvScroll : 0);
}

/* ---------- puzzle flow ---------- */
function currentGivens() { return mode === 'endless' ? endlessGivens(solvedCount) : givensOf(level); }
function newPuzzle() {
  const g = makePuzzle(currentGivens());
  puzzle = g.puzzle; solution = g.solution; current = puzzle.slice();
  notes = Array.from({ length: 81 }, () => new Set());
  const e = puzzle.indexOf(0);
  selected = e >= 0 ? e : 40;
  hints = 0; flashIdx = -1; flashTok++;
}
function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
function startTimer() {
  stopTimer();
  timer = setInterval(() => { if (running && !finished && !paused && !helpOpen) { seconds++; updateHud(); } }, 1000);
}
function hideEnd() {
  endState = null; endData = null;
  starTimers.forEach(clearTimeout); starTimers = [];
  $('endOv').hidden = true;
}
function hideOverlays() { hideEnd(); paused = false; helpOpen = false; $('pauseOv').hidden = true; $('helpOv').hidden = true; }
function prepare() {
  stopTimer(); hideOverlays();
  seconds = 0; mistakes = 0; solvedCount = 0; runStartBest = prog.endlessBest;
  newPuzzle();
  started = false; running = false; finished = false;
  $('startOv').hidden = false;
  setStatus('ready'); updatePlayTitle(); render(); updateCoins();
}
function startGame() {
  started = true; running = true; finished = false; paused = false;
  $('startOv').hidden = true;
  startTapAt = Date.now();
  setStatus('playing'); startTimer(); render(); updateHintBtn();
}
function resetRun() {
  stopTimer(); hideOverlays();
  seconds = 0; mistakes = 0; solvedCount = 0; runStartBest = prog.endlessBest;
  newPuzzle();
}
function enterLevel(l) { mode = 'level'; level = l; prepare(); showView('play'); }
function enterEndless() { mode = 'endless'; level = 1; prepare(); showView('play'); }
function backToLevels() {
  stopTimer(); running = false; finished = false; started = false; hideOverlays();
  renderLevels(); updateCoins(); showView('levels');
}

/* ---------- render ---------- */
function render() {
  const sel = started ? selected : -1;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 81; i++) {
    const r = rowOf(i), c = colOf(i);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sd-cell' + (c % 3 === 2 && c < 8 ? ' br' : '') + (r % 3 === 2 && r < 8 ? ' bb' : '');
    b.setAttribute('aria-label', T('cellAria', { r: r + 1, c: c + 1 }));
    if (puzzle[i] !== 0) { b.classList.add('fixed'); b.textContent = String(puzzle[i]); }
    else if (i === flashIdx) { b.classList.add('wrong'); b.textContent = String(flashVal); }
    else if (current[i] !== 0) { b.classList.add('user'); b.textContent = String(current[i]); }
    else if (notes[i] && notes[i].size > 0) {
      const w = document.createElement('span');
      w.className = 'notes';
      for (let d = 1; d <= 9; d++) { const s = document.createElement('span'); s.textContent = notes[i].has(d) ? String(d) : ''; w.appendChild(s); }
      b.appendChild(w);
    }
    if (i !== flashIdx) {
      if (i === sel) b.classList.add('selected');
      else if (sel >= 0 && (rowOf(i) === rowOf(sel) || colOf(i) === colOf(sel) || boxOf(i) === boxOf(sel))) b.classList.add('same');
    }
    b.addEventListener('click', () => {
      if (!running || finished || paused || helpOpen || endState) return;
      if (Date.now() - startTapAt < 250) return;
      selected = i; sfx('select'); render();
    });
    frag.appendChild(b);
  }
  boardEl.innerHTML = '';
  boardEl.appendChild(frag);
  updateHud();
}

/* ---------- effects ---------- */
function floatText(txt, bad) {
  const d = document.createElement('div');
  d.className = 'sd-float' + (bad ? ' bad' : '');
  d.textContent = txt;
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 1200);
}
function confetti() {
  const layer = document.createElement('div');
  layer.className = 'sd-conf';
  const cols = ['#ffd24a', '#ffc933', '#9fcf8f', '#c3dccd', '#ff7a45', '#fffdf5'];
  for (let i = 0; i < 30; i++) {
    const s = document.createElement('span');
    s.style.left = (Math.random() * 100) + '%';
    s.style.background = cols[i % cols.length];
    s.style.animationDuration = (1.6 + Math.random() * 1.4) + 's';
    s.style.animationDelay = (Math.random() * 0.5) + 's';
    layer.appendChild(s);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 3500);
}

/* ---------- gameplay ---------- */
function canPlay() { return running && !finished && !paused && !helpOpen && !endState; }
function enterDigit(d) {
  if (!canPlay()) return;
  if (selected < 0 || puzzle[selected] !== 0 || current[selected] !== 0) return;
  if (notesMode) {
    if (notes[selected].has(d)) notes[selected].delete(d); else notes[selected].add(d);
    sfx('select'); render(); return;
  }
  if (d === solution[selected]) {
    current[selected] = d; notes[selected].clear();
    for (let j = 0; j < 81; j++) if (current[j] === 0 && puzzle[j] === 0 && (rowOf(j) === rowOf(selected) || colOf(j) === colOf(selected) || boxOf(j) === boxOf(selected))) notes[j].delete(d);
    sfx('ok'); render(); checkWin();
  } else {
    mistakes++;
    sfx('fail');
    floatText(T('floatMist', { n: mistakes }), true);
    setStatus('wrong', { n: mistakes });
    flashIdx = selected; flashVal = d;
    const tok = ++flashTok;
    render();
    if (mistakes >= 3) {
      running = false; finished = true; stopTimer(); updateHintBtn();
      setTimeout(() => { if (tok === flashTok) gameOver(); }, 450);
    } else {
      setTimeout(() => { if (tok === flashTok) { flashIdx = -1; render(); } }, 450);
    }
  }
}
function eraseCell() {
  if (!running || finished || paused || helpOpen || endState) return;
  if (selected >= 0 && puzzle[selected] === 0) { current[selected] = 0; notes[selected].clear(); sfx('tap'); render(); }
}
function giveHint() {
  if (!canPlay()) return;
  if (hints >= HINT_MAX) { setStatus('hintMax'); return; }
  if (prog.coins < HINT_COST) { setStatus('noCoins'); return; }
  let idx = selected;
  if (idx < 0 || puzzle[idx] !== 0 || current[idx] !== 0) idx = current.findIndex((v, i) => puzzle[i] === 0 && v === 0);
  if (idx < 0) return;
  prog.coins -= HINT_COST; saveProg();
  selected = idx; current[idx] = solution[idx]; notes[idx].clear();
  hints++;
  sfx('hint'); setStatus('hintUsed');
  updateCoins(); render(); checkWin();
}
function calcStars(m, s, par) {
  if (m === 0 && s <= par) return 3;
  if (m <= 1 && s <= 2 * par) return 2;
  return 1;
}
function checkWin() {
  if (!current.every((v, i) => v === solution[i])) return;
  if (mode === 'endless') {
    solvedCount++;
    prog.coins += 10;
    if (solvedCount > prog.endlessBest) prog.endlessBest = solvedCount;
    saveProg(); updateCoins();
    sfx('win'); floatText('+10');
    newPuzzle(); setStatus('solvedN', { n: solvedCount }); render();
    return;
  }
  finished = true; running = false; stopTimer();
  const stars = calcStars(mistakes, seconds, parOf(level));
  const base = 10, sb = 5 * stars;
  prog.coins += base + sb;
  prog.stars[level] = Math.max(prog.stars[level] || 0, stars);
  prog.unlocked = Math.max(prog.unlocked, Math.min(MAXL, level + 1));
  if (window.PlayMiniProgress) PlayMiniProgress.reportLevel('sudoku', level);
  const nb = prog.bestTime == null || seconds < prog.bestTime;
  if (nb) prog.bestTime = seconds;
  saveProg(); updateCoins(); updateBest();
  endData = { stars: stars, base: base, sb: sb, nb: nb };
  sfx('win'); if (nb) setTimeout(() => sfx('best'), 700);
  setStatus('winT'); confetti(); floatText(T('winT'));
  render();
  showEnd('win');
}
function gameOver() {
  finished = true; running = false; stopTimer();
  flashIdx = -1;
  for (let i = 0; i < 81; i++) if (puzzle[i] === 0) current[i] = solution[i];
  setStatus('over');
  if (mode === 'endless') {
    const nb = solvedCount > 0 && solvedCount > runStartBest;
    endData = { solved: solvedCount, best: prog.endlessBest, nb: nb };
    if (nb) sfx('best');
  }
  render();
  showEnd('lose');
}

/* ---------- end / pause / help ---------- */
function showEnd(kind) {
  starTimers.forEach(clearTimeout); starTimers = [];
  endState = kind; litStars = 0; ovAt = Date.now();
  $('endOv').hidden = false;
  renderEnd(); updateHintBtn();
  if (kind === 'win' && mode === 'level') {
    [500, 900, 1300].forEach((ms, i) => {
      starTimers.push(setTimeout(() => {
        if (endState !== 'win' || i >= endData.stars) return;
        litStars = i + 1;
        $('endCard').querySelectorAll('.sd-es').forEach((el, j) => el.classList.toggle('on', j < litStars));
      }, ms));
    });
  }
}
function stat(k, v) { return '<div><b>' + v + '</b><i>' + T(k) + '</i></div>'; }
function renderEnd() {
  if (!endState) return;
  const ov = $('endOv'), c = $('endCard');
  ov.classList.toggle('sheet', endState !== 'win');
  let h = '';
  if (endState === 'win') {
    const d = endData;
    h += '<h2>' + T('winT') + '</h2><div class="sd-es-row">';
    for (let i = 0; i < 3; i++) h += '<span class="sd-es' + (i < litStars ? ' on' : '') + '">' + ico('star') + '</span>';
    h += '</div><div class="sd-s3">' + stat('tTime', fmtTime(seconds)) + stat('tMist', mistakes + '/3') + stat('tHints', hints) + '</div>';
    h += '<div class="sd-rw"><span>' + T('rwBase') + '</span><b>+' + d.base + ' ' + ico('coin') + '</b></div>';
    h += '<div class="sd-rw"><span>' + T('rwStar', { s: d.stars }) + '</span><b>+' + d.sb + ' ' + ico('coin') + '</b></div>';
    if (d.nb) h += '<div class="sd-nb">' + T('newBest') + ' ' + fmtTime(seconds) + '</div>';
    else if (prog.bestTime != null) h += '<div class="sd-bt">' + T('bestTime', { t: fmtTime(prog.bestTime) }) + '</div>';
    if (level < MAXL) h += '<button class="sd-btn pri" type="button" data-act="next">' + T('next') + '</button>';
    h += '<button class="sd-btn' + (level >= MAXL ? ' pri' : '') + '" type="button" data-act="back">' + T('toLv') + '</button>';
  } else if (mode === 'endless') {
    const d = endData || { solved: solvedCount, best: prog.endlessBest, nb: false };
    h += '<h2>' + T('runOver') + '</h2>';
    h += '<p class="sd-p">' + T('solvedL') + ': ' + d.solved + ' · ' + T('bestStreak') + ': ' + d.best + '</p>';
    if (d.nb) h += '<div class="sd-nb">' + T('newBest') + '</div>';
    h += '<button class="sd-btn pri" type="button" data-act="again">' + T('playAgain') + '</button>';
    h += '<button class="sd-btn" type="button" data-act="back">' + T('toLv') + '</button>';
  } else {
    h += '<h2>' + T('loseT') + '</h2><p class="sd-p">' + T('loseB') + ' · ' + T('tMist') + ' 3/3</p>';
    h += '<button class="sd-btn pri" type="button" data-act="retry">' + T('retry') + '</button>';
    h += '<button class="sd-btn" type="button" data-act="back">' + T('toLv') + '</button>';
  }
  c.innerHTML = h;
}
function openPause() {
  if (paused || helpOpen || endState || view !== 'play') return;
  paused = true; stopTimer(); ovAt = Date.now();
  $('pauseOv').hidden = false; syncAudioUI(); updateHintBtn();
}
function closePause() {
  paused = false; $('pauseOv').hidden = true;
  if (running && !finished) startTimer();
  updateHintBtn();
}
function setHelp(open) {
  if (open) {
    if (helpOpen || paused || endState) return;
    helpOpen = true; ovAt = Date.now(); stopTimer();
    $('helpOv').hidden = false;
  } else {
    helpOpen = false; $('helpOv').hidden = true;
    if (running && !finished && !paused) startTimer();
  }
  updateHintBtn();
}

/* ---------- i18n apply ---------- */
function applyAuth() {
  const area = document.querySelector('.auth-area');
  if (!area) return;
  area.querySelectorAll('[data-auth-action="login"], button, a').forEach(el => {
    const tx = el.textContent.trim();
    if (el.getAttribute('data-auth-action') === 'login' || tx === '登录' || tx === 'Log in') {
      if (tx !== AUTH[lang]) el.textContent = AUTH[lang];
    }
  });
}
function applyLang() {
  lang = getLang();
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.title = T('docTitle');
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = T(el.getAttribute('data-i18n')); });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', T(el.getAttribute('data-i18n-aria'))); });
  statusEl.textContent = T(statusState[0], statusState[1]);
  updateBest(); updatePlayTitle(); renderLevels(); renderEnd(); render(); applyAuth();
}

/* ---------- init ---------- */
document.querySelectorAll('.sd-coinic').forEach(e => { e.innerHTML = ico('coin', 'sd-cic'); });
$('endlessBtn').querySelector('.sd-eic').innerHTML = ico('trophy');
$('pauseBtn').innerHTML = ico('pause', 'sd-ibi');
document.querySelector('.sd-ri').innerHTML = ico('play');
document.querySelector('.sd-pic').innerHTML = ico('coin');
syncAudioUI();

for (let d = 1; d <= 9; d++) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'sd-pk'; b.textContent = String(d); b.setAttribute('aria-label', String(d));
  b.addEventListener('click', () => enterDigit(d));
  padEl.appendChild(b);
}
const ep = document.createElement('button');
ep.type = 'button'; ep.className = 'sd-pk'; ep.textContent = '⌫'; ep.setAttribute('data-i18n-aria', 'erase');
ep.addEventListener('click', eraseCell);
padEl.appendChild(ep);

$('lvList').addEventListener('click', e => {
  const card = e.target.closest('.sd-lc');
  if (!card || card.classList.contains('locked')) return;
  const l = parseInt(card.getAttribute('data-l'), 10);
  if (l >= 1 && l <= MAXL && l <= prog.unlocked) { sfx('tap'); enterLevel(l); }
});
$('endlessBtn').addEventListener('click', () => { sfx('tap'); enterEndless(); });
$('startBtn').addEventListener('click', () => { sfx('tap'); startGame(); });
$('pauseBtn').addEventListener('click', () => { sfx('tap'); openPause(); });
$('muteBtn').addEventListener('click', toggleMute);
$('helpBtn').addEventListener('click', () => { sfx('tap'); setHelp(true); });
$('helpClose').addEventListener('click', G(() => { sfx('tap'); setHelp(false); }));
$('hintBtn').addEventListener('click', giveHint);
$('eraseBtn').addEventListener('click', eraseCell);
$('notesBtn').addEventListener('click', () => {
  notesMode = !notesMode; sfx('tap');
  const b = $('notesBtn');
  b.setAttribute('data-i18n', notesMode ? 'notesOn' : 'notesOff');
  b.textContent = T(notesMode ? 'notesOn' : 'notesOff');
  b.classList.toggle('on', notesMode);
});
$('resumeBtn').addEventListener('click', G(() => { sfx('tap'); closePause(); }));
$('restartBtn').addEventListener('click', G(() => {
  sfx('tap'); paused = false; $('pauseOv').hidden = true; resetRun(); startGame();
}));
$('toLvBtn').addEventListener('click', G(() => { sfx('back'); backToLevels(); }));
$('swMusic').addEventListener('click', G(() => { sfx('tap'); setMusic(!aud.music); }));
$('swSound').addEventListener('click', G(() => { setSound(!aud.sound); sfx('tap'); }));
$('endCard').addEventListener('click', G(e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const a = b.getAttribute('data-act');
  if (a === 'back') { sfx('back'); backToLevels(); }
  else if (a === 'next') { sfx('tap'); level = Math.min(MAXL, level + 1); prepare(); }
  else if (a === 'retry' || a === 'again') { sfx('tap'); resetRun(); startGame(); }
}));

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (helpOpen) setHelp(false);
    else if (paused) closePause();
    else if (view === 'play' && !endState) openPause();
    return;
  }
  if (view !== 'play' || paused || helpOpen || endState) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key >= '1' && e.key <= '9') { enterDigit(parseInt(e.key, 10)); return; }
  if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); eraseCell(); return; }
  if (e.key === 'h' || e.key === 'H') { giveHint(); return; }
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    if (!running || finished) return;
    const r = rowOf(selected), c = colOf(selected);
    let nr = r, nc = c;
    if (e.key === 'ArrowUp') nr = Math.max(0, r - 1);
    if (e.key === 'ArrowDown') nr = Math.min(8, r + 1);
    if (e.key === 'ArrowLeft') nc = Math.max(0, c - 1);
    if (e.key === 'ArrowRight') nc = Math.min(8, c + 1);
    selected = nr * 9 + nc;
    render();
  }
});
window.addEventListener('storage', e => { if (e.key === 'playmini_lang') applyLang(); });
const authArea = document.querySelector('.auth-area');
if (authArea) new MutationObserver(applyAuth).observe(authArea, { childList: true, subtree: true, characterData: true });

updateCoins();
applyLang();
})();
