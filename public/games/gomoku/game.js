const SIZE = 15, N = 225;
const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1]];
const $ = id => document.getElementById(id);
const boardEl = $('board'), statusEl = $('status');
const MODE_LIST = ['easy', 'normal', 'hard', '2p'];
const LVL = { easy: 1, normal: 2, hard: 3 };
let board, turn, over, started, mode = 'normal', sel = 112, lastMove = -1, moves = 0, winCells = null, timer;
let popupOpen = false, st = { k: 'press' }, curLang, hist = [], paused = false, pend = false, openAt = 0, startAt = 0;
let animCell = -1, res = null, scr = 'modes', cells = [], kbd = false, prog, p2 = { w: 0, l: 0, d: 0 };

/* ---------- i18n ---------- */
const I18N = {
  en: {
    pageTitle: 'Gomoku — PlayMini', metaDesc: 'Get five stones in a row on the 15x15 board before your opponent does. Play against the computer or a friend.',
    all: '‹ All games', title: 'Gomoku',
    intro: 'Get five stones in a row on the 15x15 board before your opponent does. Play against the computer or a friend.',
    howto: 'How to play', total: '★ {n}/9', best: 'Best streak {n}', noStars: 'No stars or coins',
    m_easy: 'Easy', m_normal: 'Normal', m_hard: 'Hard', m_2p: '2 Players', vsc: 'vs Computer',
    d_easy: 'Random moves, blocks fives', d_normal: 'Smart pattern scoring', d_hard: 'Looks two moves ahead', d_2p: 'Take turns, no AI',
    wins: 'Wins', losses: 'Losses', draws: 'Draws',
    restartAria: 'New game', modeAria: 'Switch mode', undoAria: 'Undo', resignAria: 'Resign', helpAria: 'Help', pauseAria: 'Pause', muteAria: 'Sound',
    boardAria: 'Gomoku board', start: 'Start', paused: 'Paused', resume: 'Resume', restart: 'Restart', backModes: 'Back to Modes',
    music: 'Music', sound: 'Sound', on: 'On', off: 'Off', newRound: 'Play Again', gotIt: 'Got it', helpTitle: 'How to play',
    h1: 'Line up five stones horizontally, vertically or diagonally to win. A full board is a draw.',
    h2: 'You play Black and move first. In vs Computer mode the computer plays White; in 2 Players mode Black moves first.',
    h3: 'Tap an empty cell to place a stone. On desktop use the arrow keys and Enter (Esc pauses, U undoes, R resigns).',
    h4: 'Your record is saved on this device. ↻ only starts a new game; it never clears your record, stars or coins.',
    h5: 'AI: Easy plays randomly but blocks fives; Normal scores patterns with a heuristic; Hard looks two moves ahead.',
    h6: 'Each level has 3 stars: first win, a 3-win streak, and a win within 20 moves. Win +10 coins, first win +5 × level, draw +2. 2 Players earns no stars or coins.',
    h7: 'Undo takes back 2 stones vs the computer, 1 in 2 Players; not after the game ends. Resigning counts as a loss.',
    h8: 'No restrictions: there are no 3-3, 4-4 or overline bans, and six or more in a row also wins.',
    cell: 'Row {r}, column {c}, {s}', sBlack: 'Black', sWhite: 'White', sEmpty: 'empty',
    press: 'Press Start', yourTurn: 'Your turn (Black) · Move {n}', thinking: 'Computer thinking… · Move {n}',
    blackTurn: 'Black to move · Move {n}', whiteTurn: 'White to move · Move {n}',
    res_you: 'You win! Five in a row', res_comp: 'Computer wins!', res_black: 'Black wins!', res_white: 'White wins!',
    res_draw: "It's a draw! Board full", res_resign: 'You resigned', res_bres: 'Black resigned — White wins', res_wres: 'White resigned — Black wins',
    moves: '{n} moves', coinWin: '+{n} coins', coinFirst: 'First win bonus +{n}', coinDraw: 'Draw +{n} coins', streak: 'Win streak: {n}', fire: 'On fire! ×{n}'
  },
  zh: {
    pageTitle: '五子棋 — PlayMini', metaDesc: '在棋盘上轮流落子，率先连成五子一线的一方获胜。',
    all: '‹ 全部游戏', title: '五子棋', intro: '在棋盘上轮流落子，率先连成五子一线的一方获胜。',
    howto: '玩法说明', total: '★ {n}/9', best: '最佳连胜 {n}', noStars: '不计星星与金币',
    m_easy: '简单', m_normal: '普通', m_hard: '困难', m_2p: '双人对战', vsc: '人机对战',
    d_easy: '随机落子，堵五连', d_normal: '启发式棋型评分', d_hard: '向前看两步', d_2p: '轮流落子，无电脑',
    wins: '胜', losses: '负', draws: '平局',
    restartAria: '新局', modeAria: '切换模式', undoAria: '悔棋', resignAria: '认输', helpAria: '帮助', pauseAria: '暂停', muteAria: '声音',
    boardAria: '五子棋棋盘', start: '开始', paused: '已暂停', resume: '继续', restart: '重新开始', backModes: '返回模式选择',
    music: '音乐', sound: '音效', on: '开', off: '关', newRound: '再来一局', gotIt: '知道了', helpTitle: '玩法说明',
    h1: '横、竖、斜任一方向率先连成五子获胜；棋盘下满为平局。',
    h2: '你执黑先行；人机模式下电脑执白，双人模式下黑棋先走。',
    h3: '点击空位落子；桌面端可用方向键移动高亮、Enter 落子（Esc 暂停，U 悔棋，R 认输）。',
    h4: '战绩保存在本设备上；↻ 只开新局，不会清除战绩、星星和金币。',
    h5: 'AI：简单随机落子但会堵五连；普通用启发式棋型评分；困难向前看两步。',
    h6: '每档 3 颗星：首胜、连胜 3 场、20 手内速胜。胜 +10 金币，首胜另 +5×档位，平局 +2；双人模式不计星星与金币。',
    h7: '悔棋：人机悔两子，双人悔一子，终局后不可悔棋；认输记负一场。',
    h8: '无禁手：没有三三、四四、长连禁手，六连及以上也算胜。',
    cell: '第 {r} 行，第 {c} 列，{s}', sBlack: '黑子', sWhite: '白子', sEmpty: '空',
    press: '点击开始', yourTurn: '轮到你了（黑子）· 第 {n} 手', thinking: '电脑思考中… · 第 {n} 手',
    blackTurn: '轮到黑子 · 第 {n} 手', whiteTurn: '轮到白子 · 第 {n} 手',
    res_you: '你赢了！五子连珠', res_comp: '电脑获胜！', res_black: '黑子获胜！', res_white: '白子获胜！',
    res_draw: '平局！棋盘已满', res_resign: '你认输了', res_bres: '黑方认输，白方获胜', res_wres: '白方认输，黑方获胜',
    moves: '共 {n} 手', coinWin: '+{n} 金币', coinFirst: '首胜奖励 +{n}', coinDraw: '平局 +{n} 金币', streak: '连胜：{n}', fire: '连胜中！×{n}'
  }
};
function readLang() { try { return /^zh/i.test(localStorage.getItem('playmini_lang') || 'en') ? 'zh' : 'en'; } catch (e) { return 'en'; } }
curLang = readLang();
function t(k, p) {
  let s = (I18N[curLang] && I18N[curLang][k]) || I18N.en[k] || k;
  if (p) for (const x in p) s = s.split('{' + x + '}').join(p[x]);
  return s;
}
function ico(name, fb) { return '<img src="images/ui/' + name + '.webp" alt="" draggable="false" onerror="this.outerHTML=\'' + fb + '\'">'; }

/* ---------- auth button translation ---------- */
const AUTH = { en: 'Log in', zh: '登录' };
function applyAuth() {
  const area = document.querySelector('.auth-area');
  if (!area) return;
  area.querySelectorAll('button,a').forEach(b => {
    const act = b.getAttribute('data-auth-action'), txt = b.textContent.trim();
    if (act === 'login' || (!act && /^(登录|Log in)$/i.test(txt))) { const want = AUTH[curLang]; if (txt !== want) b.textContent = want; }
  });
}
(function () { const a = document.querySelector('.auth-area'); if (a) new MutationObserver(applyAuth).observe(a, { childList: true, subtree: true, characterData: true }); })();

/* ---------- audio (shared library) ---------- */
const SND = { tap: 'ui_tap', back: 'ui_back', place: 'tile_select', win: 'match_success', lose: 'match_fail', draw: 'settle', combo: 'combo' };
let musicOn = true, sfxOn = true, gestured = false, bgm = null;
try { const a = JSON.parse(localStorage.getItem('gomoku-audio')); if (a) { musicOn = a.m !== false; sfxOn = a.s !== false; } } catch (e) {}
function saveAudio() { try { localStorage.setItem('gomoku-audio', JSON.stringify({ m: musicOn, s: sfxOn })); } catch (e) {} }
function sfx(n) { if (!sfxOn) return; try { const a = new Audio('/shared/audio/' + SND[n] + '.mp3'); a.volume = .6; const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
function updMusic() {
  try {
    if (!bgm) { bgm = new Audio('/shared/audio/bgm.mp3'); bgm.loop = true; bgm.volume = .3; }
    if (musicOn && gestured) { const p = bgm.play(); if (p && p.catch) p.catch(() => {}); } else bgm.pause();
  } catch (e) {}
}
function gesture() { if (!gestured) { gestured = true; updMusic(); } }
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, gesture, { passive: true }));
function audioUI() {
  const any = musicOn || sfxOn;
  $('muteBtn').innerHTML = ico(any ? 'sound-on' : 'sound-off', any ? '♪' : '×');
  $('pMusic').textContent = t('music') + ': ' + t(musicOn ? 'on' : 'off');
  $('pSound').textContent = t('sound') + ': ' + t(sfxOn ? 'on' : 'off');
}

/* ---------- progress ---------- */
const PK = 'gomoku-progress-v1';
function defProg() {
  const z = () => ({ easy: 0, normal: 0, hard: 0 });
  return { coins: 0, stars: { easy: [false, false, false], normal: [false, false, false], hard: [false, false, false] }, wins: z(), losses: z(), draws: z(), streak: z(), bestStreak: z() };
}
function loadScore() {
  prog = defProg();
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(PK)); } catch (e) {}
  if (saved && typeof saved === 'object') {
    prog.coins = +saved.coins || 0;
    ['wins', 'losses', 'draws', 'streak', 'bestStreak'].forEach(k => { if (saved[k]) ['easy', 'normal', 'hard'].forEach(m => { prog[k][m] = +saved[k][m] || 0; }); });
    if (saved.stars) ['easy', 'normal', 'hard'].forEach(m => { const a = saved.stars[m]; if (Array.isArray(a)) prog.stars[m] = [!!a[0], !!a[1], !!a[2]]; });
  } else {
    try { const s = JSON.parse(localStorage.getItem('gomoku-score')); if (s) { prog.wins.normal = +s.wins || 0; prog.losses.normal = +s.losses || 0; prog.draws.normal = +s.draws || 0; } } catch (e) {}
    saveProg();
  }
}
function saveProg() { try { localStorage.setItem(PK, JSON.stringify(prog)); } catch (e) {} }
function totalStars() { let n = 0; ['easy', 'normal', 'hard'].forEach(m => prog.stars[m].forEach(v => { if (v) n++; })); return n; }
function counts() { return mode === '2p' ? p2 : { w: prog.wins[mode], l: prog.losses[mode], d: prog.draws[mode] }; }
function updateScore() {
  const c = counts();
  $('sw').textContent = c.w; $('sl').textContent = c.l; $('sd').textContent = c.d;
  document.querySelectorAll('.gm-coin .cn').forEach(e => { e.textContent = prog.coins; });
  const ts = $('totStars'); if (ts) ts.textContent = t('total', { n: totalStars() });
  saveProg();
}

/* ---------- core ---------- */
function idx(r, c) { return r * SIZE + c; }
function inBoard(r, c) { return r >= 0 && r < SIZE && c >= 0 && c < SIZE; }

function buildBoard() {
  boardEl.innerHTML = '';
  cells = [];
  for (let i = 0; i < N; i++) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'gomoku-cell'; b.dataset.v = '0';
    b.addEventListener('click', () => {
      if (Date.now() - startAt < 250) return;
      kbd = false; sel = i; play(i);
    });
    boardEl.appendChild(b); cells.push(b);
  }
}

function render() {
  for (let i = 0; i < N; i++) {
    const b = cells[i], v = board[i];
    const k = winCells ? winCells.indexOf(i) : -1;
    const cls = 'gomoku-cell' + (kbd && i === sel && started && !over ? ' selected' : '') + (i === lastMove ? ' last' : '') + (k >= 0 ? ' win' : '');
    if (b.className !== cls) b.className = cls;
    b.style.animationDelay = k >= 0 ? (k * 90) + 'ms' : '';
    if (+b.dataset.v !== v) {
      b.dataset.v = v;
      b.innerHTML = v ? '<span class="disc ' + (v === 1 ? 'black' : 'white') + (i === animCell ? ' new' : '') + '"></span>' : '';
    }
    b.setAttribute('aria-label', t('cell', { r: Math.floor(i / SIZE) + 1, c: i % SIZE + 1, s: v === 1 ? t('sBlack') : v === 2 ? t('sWhite') : t('sEmpty') }));
  }
  animCell = -1;
}

function winLine(from) {
  const r0 = Math.floor(from / SIZE), c0 = from % SIZE, p = board[from];
  if (!p) return null;
  for (const [dr, dc] of DIRS) {
    let line = [from];
    let r = r0 + dr, c = c0 + dc;
    while (inBoard(r, c) && board[idx(r, c)] === p) { line.push(idx(r, c)); r += dr; c += dc; }
    r = r0 - dr; c = c0 - dc;
    while (inBoard(r, c) && board[idx(r, c)] === p) { line.unshift(idx(r, c)); r -= dr; c -= dc; }
    if (line.length >= 5) return line;
  }
  return null;
}

function lineScore(cell, player) {
  const r0 = Math.floor(cell / SIZE), c0 = cell % SIZE;
  let best = 0;
  for (const [dr, dc] of DIRS) {
    let count = 1, open = 0;
    let r = r0 + dr, c = c0 + dc;
    while (inBoard(r, c) && board[idx(r, c)] === player) { count++; r += dr; c += dc; }
    if (inBoard(r, c) && board[idx(r, c)] === 0) open++;
    r = r0 - dr; c = c0 - dc;
    while (inBoard(r, c) && board[idx(r, c)] === player) { count++; r -= dr; c -= dc; }
    if (inBoard(r, c) && board[idx(r, c)] === 0) open++;
    let s = 0;
    if (count >= 5) s = 100000;
    else if (open === 2) s = count === 4 ? 9000 : count === 3 ? 800 : count === 2 ? 100 : 10;
    else if (open === 1) s = count === 4 ? 800 : count === 3 ? 100 : count === 2 ? 10 : 1;
    else s = count === 4 ? 50 : 1;
    if (s > best) best = s;
  }
  return best;
}

function nearStones(cell) {
  if (moves === 0) return true;
  const r0 = Math.floor(cell / SIZE), c0 = cell % SIZE;
  for (let r = r0 - 2; r <= r0 + 2; r++)
    for (let c = c0 - 2; c <= c0 + 2; c++)
      if (inBoard(r, c) && board[idx(r, c)] !== 0) return true;
  return false;
}
function nearEmpty() { const a = []; for (let i = 0; i < N; i++) if (board[i] === 0 && nearStones(i)) a.push(i); return a; }

function easyPick() {
  const c = nearEmpty();
  for (const i of c) if (lineScore(i, 1) >= 100000) return i;
  for (const i of c) if (lineScore(i, 1) >= 9000) return i;
  return c.length ? c[Math.floor(Math.random() * c.length)] : -1;
}
function hardPick() {
  const c = nearEmpty().map(i => ({ i, s: Math.max(lineScore(i, 2), lineScore(i, 1)) }));
  c.sort((a, b) => b.s - a.s || a.i - b.i);
  const top = c.slice(0, 12);
  for (const x of top) if (lineScore(x.i, 2) >= 100000) return x.i;
  let best = null;
  for (const x of top) {
    board[x.i] = 2; moves++;
    let ob = 0;
    for (const j of nearEmpty()) { const s = lineScore(j, 1); if (s > ob) ob = s; }
    board[x.i] = 0; moves--;
    const d = x.s - ob;
    if (!best || d > best.d || (d === best.d && x.s > best.s)) best = { i: x.i, d, s: x.s };
  }
  return best ? best.i : -1;
}

function computerMove() {
  if (over || !started || mode === '2p' || turn !== 2) return;
  if (paused) { pend = true; return; }
  let bestCell = -1;
  if (moves === 0) bestCell = 112;
  else if (mode === 'easy') bestCell = easyPick();
  else if (mode === 'hard') bestCell = hardPick();
  else {
    let bestScore = -1;
    for (let i = 0; i < N; i++) {
      if (board[i] !== 0 || !nearStones(i)) continue;
      const attack = lineScore(i, 2);
      const block = lineScore(i, 1);
      const s = Math.max(attack, block) + Math.random() * 5;
      if (s > bestScore) { bestScore = s; bestCell = i; }
    }
  }
  if (bestCell < 0 || board[bestCell] !== 0) bestCell = board.indexOf(0);
  if (bestCell < 0) return;
  place(bestCell);
}

/* result bookkeeping: kind is win/lose/draw from Black / the human's side */
function settle(kind) {
  res = { kind, coins: 0, bonus: 0, newStars: [], streak: 0 };
  if (mode === '2p') { if (kind === 'win') p2.w++; else if (kind === 'lose') p2.l++; else p2.d++; return; }
  const m = mode, lvl = LVL[m], S = prog.stars[m];
  if (kind === 'win') {
    prog.wins[m]++; prog.streak[m]++;
    if (prog.streak[m] > prog.bestStreak[m]) prog.bestStreak[m] = prog.streak[m];
    res.coins = 10;
    if (!S[0]) { res.newStars.push(0); res.bonus = 5 * lvl; }
    if (prog.streak[m] >= 3 && !S[1]) res.newStars.push(1);
    if (moves <= 20 && !S[2]) res.newStars.push(2);
    res.newStars.forEach(i => { S[i] = true; });
    prog.coins += res.coins + res.bonus;
  } else if (kind === 'lose') { prog.losses[m]++; prog.streak[m] = 0; }
  else { prog.draws[m]++; prog.streak[m] = 0; res.coins = 2; prog.coins += 2; }
  res.streak = prog.streak[m];
}

function endGame(kind) {
  settle(kind);
  updateScore();
  popupOpen = true; openAt = Date.now();
  sfx(kind === 'draw' ? 'draw' : (kind === 'win' || mode === '2p') ? 'win' : 'lose');
  renderStatus(); render(); syncUI(); fillResult(true);
  if (kind === 'win' && mode !== '2p' && res.streak >= 3) { setTimeout(() => sfx('combo'), 300); fx(t('fire', { n: res.streak })); }
}

function finishTurn() {
  const line = winLine(lastMove);
  if (line) {
    over = true; winCells = line.slice(0, 5);
    if (mode === '2p') st = { k: turn === 1 ? 'res_black' : 'res_white' };
    else st = { k: turn === 1 ? 'res_you' : 'res_comp' };
    endGame(turn === 1 ? 'win' : 'lose');
    return;
  }
  if (moves >= N) { over = true; st = { k: 'res_draw' }; endGame('draw'); return; }
  turn = turn === 1 ? 2 : 1;
  setTurnStatus();
  renderStatus(); render(); syncUI();
  if (mode !== '2p' && turn === 2 && !over) timer = setTimeout(computerMove, 400);
}
function setTurnStatus() {
  st = { k: mode === '2p' ? (turn === 1 ? 'blackTurn' : 'whiteTurn') : (turn === 1 ? 'yourTurn' : 'thinking'), n: moves + 1 };
}

function place(i) {
  board[i] = turn; lastMove = i; hist.push(i); moves++; animCell = i;
  sfx('place');
  finishTurn();
}
function play(i) {
  if (!started || over || paused || board[i] !== 0) return;
  if (mode !== '2p' && turn !== 1) return;
  sel = i;
  place(i);
}

function undo() {
  if (!started || over || paused || !hist.length) return;
  clearTimeout(timer);
  let n = 1;
  if (mode !== '2p') n = turn === 2 ? 1 : 2;
  n = Math.min(n, hist.length);
  for (let k = 0; k < n; k++) board[hist.pop()] = 0;
  moves = hist.length; lastMove = hist.length ? hist[hist.length - 1] : -1;
  if (mode === '2p') turn = turn === 1 ? 2 : 1; else turn = 1;
  winCells = null; popupOpen = false;
  sfx('back'); setTurnStatus(); renderStatus(); render(); syncUI();
}
function concede() {
  if (!started || over || paused) return;
  clearTimeout(timer);
  over = true;
  let kind = 'lose';
  if (mode === '2p') { st = { k: turn === 1 ? 'res_bres' : 'res_wres' }; kind = turn === 1 ? 'lose' : 'win'; }
  else st = { k: 'res_resign' };
  endGame(kind);
}

function renderStatus() {
  if (!started) st = { k: 'press' };
  if (st.k.indexOf('res_') === 0) statusEl.textContent = t(st.k) + ' · ' + t('moves', { n: moves });
  else statusEl.textContent = t(st.k, { n: st.n });
}
function syncUI() {
  $('startLayer').hidden = started;
  $('resultLayer').hidden = !(started && over && popupOpen);
  $('againBtn').hidden = true;
  $('undoBtn').disabled = !started || over || !hist.length;
  $('resignBtn').disabled = !started || over;
}
function fillResult(anim) {
  if (!res) return;
  $('resTitle').textContent = t(st.k);
  $('resMoves').textContent = t('moves', { n: moves });
  const cpu = mode !== '2p', sb = $('resStars');
  sb.hidden = !cpu;
  let h = '';
  if (cpu) {
    const ns = res.newStars;
    sb.innerHTML = [0, 1, 2].map(i => '<span class="gm-rs' + (prog.stars[mode][i] && !(anim && ns.includes(i)) ? ' on' : '') + '" data-i="' + i + '">' + ico('star', '★') + '</span>').join('');
    if (anim) ns.forEach((i, k) => setTimeout(() => { const e = sb.querySelector('[data-i="' + i + '"]'); if (e && popupOpen) e.classList.add('on'); }, 500 + 400 * k));
    if (res.kind === 'win') {
      h += '<div>' + t('coinWin', { n: 10 }) + '</div>';
      if (res.bonus) h += '<div>' + t('coinFirst', { n: res.bonus }) + '</div>';
      if (res.streak >= 2) h += '<div>' + t('streak', { n: res.streak }) + '</div>';
    } else if (res.kind === 'draw') h += '<div>' + t('coinDraw', { n: 2 }) + '</div>';
  }
  $('resCoins').innerHTML = h;
}
function fx(txt) {
  const f = $('fx'); f.textContent = txt; f.hidden = false;
  f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
  setTimeout(() => { f.hidden = true; }, 1500);
}

function resetBoard() {
  clearTimeout(timer);
  board = Array(N).fill(0); turn = 1; over = true; started = false; lastMove = -1; moves = 0; hist = [];
  winCells = null; sel = 112; popupOpen = false; paused = false; pend = false; res = null; st = { k: 'press' };
}
function newGame() {
  clearTimeout(timer);
  board = Array(N).fill(0); turn = 1; over = false; started = true; lastMove = -1; moves = 0; hist = [];
  winCells = null; sel = 112; popupOpen = false; paused = false; pend = false; res = null;
  setTurnStatus(); renderStatus(); render(); syncUI();
}

/* ---------- screens ---------- */
function applyTitle() { $('pTitle').textContent = mode === '2p' ? t('m_2p') : t('m_' + mode) + ' · ' + t('vsc'); }
function buildModes() {
  const g = $('modeGrid'); g.innerHTML = '';
  MODE_LIST.forEach(m => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'gm-mc m-' + m;
    let h = '<b class="n">' + t('m_' + m) + '</b><span class="d">' + t('d_' + m) + '</span>';
    if (m !== '2p') h += '<span class="stars">' + [0, 1, 2].map(i => '<span class="gm-st' + (prog.stars[m][i] ? ' on' : '') + '">' + ico('star', '★') + '</span>').join('') + '</span><span class="bs">' + ico('trophy', '🏆') + ' ' + t('best', { n: prog.bestStreak[m] }) + '</span>';
    else h += '<span class="stars"></span><span class="bs">' + t('noStars') + '</span>';
    b.innerHTML = h;
    b.addEventListener('click', () => { sfx('tap'); enterMode(m); });
    g.appendChild(b);
  });
  $('totStars').textContent = t('total', { n: totalStars() });
}
function enterMode(m) {
  mode = m; scr = 'play'; resetBoard();
  $('modeScreen').hidden = true; $('playScreen').hidden = false;
  applyTitle(); updateScore(); renderStatus(); render(); syncUI();
  window.scrollTo(0, 0);
}
function showModes() {
  clearTimeout(timer); resetBoard(); scr = 'modes';
  $('pauseOv').hidden = true; $('helpOv').hidden = true;
  $('playScreen').hidden = true; $('modeScreen').hidden = false;
  buildModes(); updateScore(); window.scrollTo(0, 0);
}

/* ---------- pause / help ---------- */
const G = f => () => { if (Date.now() - openAt < 250) return; f(); };
function holdOn() {
  if (paused) return;
  paused = true;
  if (started && !over && mode !== '2p' && turn === 2) pend = true;
  clearTimeout(timer);
}
function holdOff() {
  paused = false;
  if (pend) { pend = false; if (started && !over && mode !== '2p' && turn === 2) timer = setTimeout(computerMove, 400); }
}
function openPause() { if (scr !== 'play' || !$('pauseOv').hidden || !$('helpOv').hidden) return; holdOn(); openAt = Date.now(); $('pauseOv').hidden = false; sfx('tap'); }
function closePause() { $('pauseOv').hidden = true; holdOff(); }
function openHelp() { if (scr === 'play') holdOn(); openAt = Date.now(); $('helpOv').hidden = false; sfx('tap'); }
function closeHelp() { $('helpOv').hidden = true; if (scr === 'play') holdOff(); }

/* ---------- lang ---------- */
function applyLang() {
  curLang = readLang();
  document.documentElement.lang = curLang === 'zh' ? 'zh-CN' : 'en';
  document.title = t('pageTitle');
  const md = document.querySelector('meta[name="description"]');
  if (md) md.setAttribute('content', t('metaDesc'));
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
  applyTitle(); audioUI(); buildModes(); renderStatus(); syncUI(); render();
  if (res && popupOpen && over) fillResult(false);
  applyAuth();
}

/* ---------- events ---------- */
$('startBtn').addEventListener('click', () => { startAt = Date.now(); sfx('tap'); newGame(); });
$('restartBtn').addEventListener('click', () => { sfx('tap'); newGame(); });
$('modeBtn').addEventListener('click', () => {
  sfx('tap'); mode = MODE_LIST[(MODE_LIST.indexOf(mode) + 1) % MODE_LIST.length];
  applyTitle(); updateScore(); newGame();
});
$('undoBtn').addEventListener('click', undo);
$('resignBtn').addEventListener('click', () => { sfx('tap'); concede(); });
$('helpBtn').addEventListener('click', openHelp);
$('howBtn').addEventListener('click', openHelp);
$('pauseBtn').addEventListener('click', openPause);
$('muteBtn').addEventListener('click', () => { const any = musicOn || sfxOn; musicOn = sfxOn = !any; saveAudio(); updMusic(); audioUI(); sfx('tap'); });
$('helpOk').addEventListener('click', G(closeHelp));
$('pResume').addEventListener('click', G(() => { sfx('tap'); closePause(); }));
$('pRestart').addEventListener('click', G(() => { $('pauseOv').hidden = true; pend = false; paused = false; sfx('tap'); newGame(); }));
$('pBack').addEventListener('click', G(() => { sfx('back'); showModes(); }));
$('pMusic').addEventListener('click', G(() => { musicOn = !musicOn; saveAudio(); updMusic(); audioUI(); sfx('tap'); }));
$('pSound').addEventListener('click', G(() => { sfxOn = !sfxOn; saveAudio(); audioUI(); sfx('tap'); }));
$('resNew').addEventListener('click', G(() => { sfx('tap'); newGame(); }));
$('againBtn').addEventListener('click', G(() => { sfx('tap'); newGame(); }));
$('resClose').addEventListener('click', G(() => { sfx('back'); showModes(); }));

document.addEventListener('keydown', e => {
  if (scr !== 'play') { if (e.key === 'Escape' && !$('helpOv').hidden) { closeHelp(); e.preventDefault(); } return; }
  if (e.key === 'Escape') {
    if (!$('helpOv').hidden) closeHelp();
    else if (!$('pauseOv').hidden) closePause();
    else openPause();
    e.preventDefault(); return;
  }
  if (paused || !$('helpOv').hidden) return;
  if (e.key === 'u' || e.key === 'U') { undo(); e.preventDefault(); return; }
  if (e.key === 'r' || e.key === 'R') { concede(); e.preventDefault(); return; }
  if (!started || over) return;
  if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.closest) {
    const btn = e.target.closest('button');
    if (btn && !btn.classList.contains('gomoku-cell')) return;
  }
  const r = Math.floor(sel / SIZE), c = sel % SIZE;
  if (e.key === 'ArrowRight') { sel = idx(r, Math.min(SIZE - 1, c + 1)); e.preventDefault(); }
  else if (e.key === 'ArrowLeft') { sel = idx(r, Math.max(0, c - 1)); e.preventDefault(); }
  else if (e.key === 'ArrowDown') { sel = idx(Math.min(SIZE - 1, r + 1), c); e.preventDefault(); }
  else if (e.key === 'ArrowUp') { sel = idx(Math.max(0, r - 1), c); e.preventDefault(); }
  else if (e.key === 'Enter' || e.key === ' ') { kbd = true; play(sel); e.preventDefault(); return; }
  else return;
  kbd = true;
  render();
  if (cells[sel]) cells[sel].focus({ preventScroll: true });
});

window.addEventListener('storage', e => { if (e.key === 'playmini_lang') applyLang(); });

/* ---------- init ---------- */
document.querySelectorAll('.gm-coin').forEach(e => { e.innerHTML = ico('coin', '●') + '<b class="cn">0</b>'; });
$('pauseBtn').innerHTML = ico('pause', 'II');
buildBoard();
resetBoard();
loadScore();
updateScore();
applyLang();
