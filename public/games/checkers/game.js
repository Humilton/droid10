const $ = id => document.getElementById(id);
const boardEl = $('board'), scoreEl = $('score'), statusEl = $('status');
const startBtn = $('startBtn'), restartBtn = $('restartBtn'), modeBtn = $('modeBtn'), helpBtn = $('helpBtn');
const undoBtn = $('undoBtn'), resignBtn = $('resignBtn'), pauseBtn = $('pauseBtn'), muteBtn = $('muteBtn');
const helpPanel = $('helpPanel'), pauseEl = $('pauseEl'), resEl = $('res');
const modeScreen = $('modeScreen'), playScreen = $('playScreen');
const SIZE = 8;
const LEVELS = ['easy', 'normal', 'hard', '2p'];
const TIER = { easy: 1, normal: 2, hard: 3 };
const LK = { easy: 'Easy', normal: 'Normal', hard: 'Hard', '2p': '2p' };
let board, turn = 'red', over = true, started = false, mode = 'cpu', level = 'easy', screen = 'modes', paused = false;
let wins = 0, losses = 0, draws = 0, sel = 40, selected = -1, selectedMoves = [], mustContinue = -1, ply = 0, quietPly = 0, turns = 0;
let cpuTimer = null, kbd = false, statusParts = [['press']], endInfo = null, hist = [], pendingAnim = null, lastMove = null;
let lockUntil = 0, popupAt = 0;
const p2 = { w: 0, l: 0, d: 0 };

/* ---------------- i18n ---------------- */
const I18N = {
  en: {
    docTitle: 'Checkers — PlayMini',
    metaDesc: "Play Checkers: jump your opponent's pieces, reach the far side to become a king, and capture them all. Against the computer or a friend. Works on phone and PC.",
    back: '‹ All games', title: 'Checkers',
    intro: "Jump your opponent's pieces, get crowned King on the far side, and capture every enemy piece. Captures are mandatory; play against the computer or a friend.",
    howto: 'How to play', stars: 'Stars',
    lvEasy: 'Easy', lvNormal: 'Normal', lvHard: 'Hard', lv2p: '2 Players',
    ruleEasy: 'Random moves, captures when forced', ruleNormal: 'Scores every move with a heuristic', rule2Hard: '', ruleHard: 'Looks two moves ahead', rule2p: 'Take turns on one device',
    bestStreak: 'Best streak', noReward: 'No stars or coins',
    titleCpu: '{lv} · vs Computer', title2p: '2 Players',
    wins: 'Wins', losses: 'Losses', draws: 'Draws', lblRed: 'Red', lblBlack: 'Black',
    restart: 'Restart', switchMode: 'Switch mode', undo: 'Undo', resign: 'Resign', help: 'Help', pause: 'Pause', mute: 'Sound on/off',
    boardAria: 'Checkers board', start: 'Start',
    paused: 'Paused', resume: 'Resume', restartMenu: 'Restart', backModes: 'Back to Modes', music: 'Music', sound: 'Sound', on: 'On', off: 'Off',
    helpTitle: 'How to play', gotIt: 'Got it',
    h1: 'Tap one of your pieces, then a highlighted square to move. Jump over an enemy piece to capture it; captures are mandatory.',
    h2: 'Reach the far side to be crowned King ♛. Capture or block every enemy piece to win; 80 moves with no capture is a draw.',
    h3: 'Desktop: arrow keys + Enter move; Esc pauses; U undoes; R resigns.',
    h4: 'Your record is saved on this device. ↻ only starts a new game and never clears your record, stars or coins.',
    h5: 'AI: Easy plays randomly (captures when forced), Normal scores positions with a heuristic, Hard looks two moves ahead.',
    h6: 'Stars (3 per level): first win, a 3-win streak, and a win within 30 turns. Win +10 coins, first win +5 × level, draw +2. 2 Players earns no stars or coins.',
    h7: 'Undo: vs Computer takes back 2 turns, 2 Players takes back 1. Not available mid-jump or after the game ends. Resigning counts as a loss.',
    h8: 'A man that reaches the far side by a capture is crowned and its turn ends; a King keeps jumping while it can.',
    press: 'Press Start', turnYou: 'Your turn (Red)', turnRed: 'Red to move', turnBlack: 'Black to move',
    thinking: 'Computer thinking…', move: 'Move {n}',
    jumpAgain: 'Jump again with the same piece!',
    cannotMove: 'That piece cannot move (captures are mandatory)',
    selPiece: 'Piece selected, tap a highlighted square',
    resWin: 'You win!', resLose: 'Computer wins!', resRed: 'Red wins!', resBlack: 'Black wins!', resDraw: 'Draw!',
    whyBlackNo: 'Black has no moves left', whyRedNo: 'Red has no moves left', whyDraw: '80 quiet moves with no capture', whyResign: 'Resigned',
    turnsN: '{n} turns in total', coinsWin: '+{n} coins', coinsFirst: '+{n} coins (first-win bonus)', coinsDraw: '+{n} coins (draw)',
    streakN: 'Win streak: {n}', playAgain: 'Play Again', fire: 'On fire!',
    star1: 'First win', star2: '3-win streak', star3: 'Win in 30 turns',
    cell: 'Row {r}, column {c} {p}', pEmpty: 'empty', pRed: 'Red', pRedK: 'Red king', pBlack: 'Black', pBlackK: 'Black king'
  },
  zh: {
    docTitle: '西洋跳棋 — PlayMini',
    metaDesc: '斜向移动并跳吃对手的棋子，吃光或堵死对手即可获胜。可人机对战或双人对弈，手机和电脑都能玩。',
    back: '‹ 全部游戏', title: '西洋跳棋',
    intro: '斜向移动并跳吃对手的棋子，吃光或堵死对手即可获胜。',
    howto: '玩法说明', stars: '星星',
    lvEasy: '简单', lvNormal: '普通', lvHard: '困难', lv2p: '双人对战',
    ruleEasy: '随机走子，有吃必吃', ruleNormal: '启发式评分选最佳走法', ruleHard: '提前看两步', rule2p: '同一设备轮流走子',
    bestStreak: '最佳连胜', noReward: '不计星星与金币',
    titleCpu: '{lv} · 人机对战', title2p: '双人对战',
    wins: '胜', losses: '负', draws: '平局', lblRed: '红方', lblBlack: '黑方',
    restart: '重开', switchMode: '切换模式', undo: '悔棋', resign: '认输', help: '帮助', pause: '暂停', mute: '声音开关',
    boardAria: '西洋跳棋棋盘', start: '开始',
    paused: '已暂停', resume: '继续', restartMenu: '重新开始', backModes: '返回模式选择', music: '音乐', sound: '音效', on: '开', off: '关',
    helpTitle: '玩法', gotIt: '知道了',
    h1: '点己方棋子，再点高亮格走子。跳过对手的棋子即吃子，且必须吃子。',
    h2: '走到对方底线升王 ♛；吃光或堵死对手即获胜；80 手无吃子为和棋。',
    h3: '桌面端：方向键 + Enter 操作；Esc 暂停；U 悔棋；R 认输。',
    h4: '战绩保存在本设备上。↻ 只开新局，不会清空战绩、星星和金币。',
    h5: 'AI：简单随机走子（有吃必吃），普通用启发式评分，困难提前看两步。',
    h6: '每档 3 颗星：首胜、连胜 3 场、30 回合内速胜。胜 +10 金币，首胜另 +5×档位，平局 +2。双人模式不计星与金币。',
    h7: '悔棋：人机悔两回合，双人悔一回合；连跳进行中与终局后不可悔棋。认输记负一场。',
    h8: '普通子跳吃升王后本回合结束；王棋能继续跳就必须继续跳。',
    press: '点击开始', turnYou: '轮到你（红方）', turnRed: '红方走子', turnBlack: '黑方走子',
    thinking: '电脑思考中…', move: '第 {n} 手',
    jumpAgain: '请用同一枚棋子继续跳吃！',
    cannotMove: '这枚棋子不能走（必须吃子）',
    selPiece: '已选中棋子，点击高亮格走子',
    resWin: '你赢了！', resLose: '电脑获胜！', resRed: '红方获胜！', resBlack: '黑方获胜！', resDraw: '平局！',
    whyBlackNo: '黑方无路可走', whyRedNo: '红方无路可走', whyDraw: '80 手无吃子', whyResign: '已认输',
    turnsN: '共 {n} 回合', coinsWin: '+{n} 金币', coinsFirst: '+{n} 金币（首胜奖励）', coinsDraw: '+{n} 金币（平局）',
    streakN: '当前连胜：{n}', playAgain: '再来一局', fire: '连胜中！',
    star1: '首胜', star2: '连胜 3 场', star3: '30 回合内获胜',
    cell: '第 {r} 行第 {c} 列 {p}', pEmpty: '空', pRed: '红子', pRedK: '红王', pBlack: '黑子', pBlackK: '黑王'
  }
};
const AUTH = { en: 'Log in', zh: '登录' };
function readLang() {
  try { return String(localStorage.getItem('playmini_lang') || 'en').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en'; } catch (e) { return 'en'; }
}
function t(k, p) {
  let s = I18N[readLang()][k];
  if (s === undefined) s = I18N.en[k] !== undefined ? I18N.en[k] : k;
  if (p) for (const x in p) s = s.split('{' + x + '}').join(p[x]);
  return s;
}
function setStatus() { statusParts = Array.prototype.slice.call(arguments); renderStatus(); }
function renderStatus() { statusEl.textContent = statusParts.map(p => t(p[0], p[1])).join(' · '); }
function applyAuth() {
  const v = AUTH[readLang()];
  document.querySelectorAll('.auth-area button, .auth-area a').forEach(el => {
    const act = el.getAttribute('data-auth-action');
    const txt = (el.textContent || '').trim();
    if ((act === 'login' || txt === '登录' || txt === 'Log in') && act !== 'register' && txt !== v) el.textContent = v;
  });
}
function applyLang() {
  const L = readLang();
  document.documentElement.lang = L === 'zh' ? 'zh-CN' : 'en';
  document.title = t('docTitle');
  const md = document.querySelector('meta[name="description"]');
  if (md) md.setAttribute('content', t('metaDesc'));
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.getAttribute('data-i18n')); });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const s = t(el.getAttribute('data-i18n-aria')); el.setAttribute('aria-label', s); el.setAttribute('title', s);
  });
  renderModes(); setPlayTitle(); renderHud(); renderStatus(); renderEnd(); updateAudioUI();
  if (board) render();
  applyAuth();
}

/* ---------------- images fallback ---------------- */
document.addEventListener('error', e => {
  const el = e.target;
  if (el && el.tagName === 'IMG' && el.dataset.fb !== undefined) {
    const s = document.createElement('span');
    s.className = (el.className ? el.className + ' ' : '') + 'ck-fb';
    s.textContent = el.dataset.fb;
    el.replaceWith(s);
  }
}, true);
function img(src, fb, cls) { return '<img class="' + (cls || '') + '" src="images/ui/' + src + '" data-fb="' + fb + '" alt="">'; }

/* ---------------- audio ---------------- */
let musicOn = true, sfxOn = true, gestured = false;
try { const a = JSON.parse(localStorage.getItem('checkers-audio') || 'null'); if (a) { musicOn = a.m !== false; sfxOn = a.s !== false; } } catch (e) {}
const bgm = new Audio('/shared/audio/bgm.mp3'); bgm.loop = true; bgm.volume = 0.3;
const sndCache = {};
function play(name) {
  if (!sfxOn) return;
  try {
    let a = sndCache[name];
    if (!a) { a = new Audio('/shared/audio/' + name + '.mp3'); sndCache[name] = a; }
    const c = a.cloneNode(); c.volume = 0.7;
    const pr = c.play(); if (pr && pr.catch) pr.catch(() => {});
  } catch (e) {}
}
function syncMusic() {
  try {
    if (musicOn && gestured) { const pr = bgm.play(); if (pr && pr.catch) pr.catch(() => {}); }
    else bgm.pause();
  } catch (e) {}
}
function updateAudioUI() {
  $('pMusic').textContent = t(musicOn ? 'on' : 'off'); $('pMusic').classList.toggle('on', musicOn);
  $('pSound').textContent = t(sfxOn ? 'on' : 'off'); $('pSound').classList.toggle('on', sfxOn);
  const muted = !musicOn && !sfxOn;
  muteBtn.innerHTML = muted ? img('sound-off.webp', '🔇') : img('sound-on.webp', '🔊');
  try { localStorage.setItem('checkers-audio', JSON.stringify({ m: musicOn, s: sfxOn })); } catch (e) {}
  syncMusic();
}
function firstGesture() { if (!gestured) { gestured = true; syncMusic(); } }
document.addEventListener('pointerdown', firstGesture, { once: true });
document.addEventListener('keydown', firstGesture, { once: true });

/* ---------------- progress ---------------- */
function defP() {
  const z = () => ({ easy: 0, normal: 0, hard: 0 });
  return { coins: 0, stars: { easy: [false, false, false], normal: [false, false, false], hard: [false, false, false] }, wins: z(), losses: z(), draws: z(), streak: z(), bestStreak: z() };
}
let P = defP();
function loadScore() {
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem('checkers-progress-v1') || 'null'); } catch (e) {}
  if (raw && typeof raw === 'object') {
    const n = x => Math.max(0, +x || 0);
    P.coins = n(raw.coins);
    ['easy', 'normal', 'hard'].forEach(l => {
      const s = raw.stars && raw.stars[l];
      P.stars[l] = [0, 1, 2].map(i => !!(s && s[i]));
      ['wins', 'losses', 'draws', 'streak', 'bestStreak'].forEach(k => { P[k][l] = n(raw[k] && raw[k][l]); });
    });
    return;
  }
  try {
    const s = JSON.parse(localStorage.getItem('checkers-score') || 'null');
    if (s) {
      P.wins.normal = +s.w || 0; P.losses.normal = +s.l || 0; P.draws.normal = +s.d || 0;
      saveProgress();
    }
  } catch (e) {}
}
function saveProgress() { try { localStorage.setItem('checkers-progress-v1', JSON.stringify(P)); } catch (e) {} }
function setCoins() { document.querySelectorAll('.ck-coin-n').forEach(el => { el.textContent = P.coins; }); }
function renderHud() {
  const cpu = mode === 'cpu';
  $('lw').textContent = t(cpu ? 'wins' : 'lblRed');
  $('ll').textContent = t(cpu ? 'losses' : 'lblBlack');
  $('ld').textContent = t('draws');
  wins = cpu ? P.wins[level] : p2.w; losses = cpu ? P.losses[level] : p2.l; draws = cpu ? P.draws[level] : p2.d;
  $('sw').textContent = wins; $('sl').textContent = losses; $('sd').textContent = draws;
}
function updateScore() { renderHud(); setCoins(); saveProgress(); renderModes(); }
function totalStars() { let n = 0; ['easy', 'normal', 'hard'].forEach(l => P.stars[l].forEach(b => { if (b) n++; })); return n; }

/* ---------------- mode page ---------------- */
function starsHtml(arr) { return arr.map(b => img('star.webp', '★', 'ck-star' + (b ? '' : ' off'))).join(''); }
function renderModes() {
  document.querySelectorAll('#modeGrid [data-lv]').forEach(c => {
    const l = c.dataset.lv;
    let h = '<span class="ck-cn">' + t('lv' + (l === '2p' ? '2p' : LK[l])) + '</span><span class="ck-cr">' + t('rule' + LK[l]) + '</span>';
    if (l === '2p') h += '<span class="ck-cs"><i class="ck-mp r"></i><i class="ck-mp b"></i></span><span class="ck-cb">' + t('noReward') + '</span>';
    else h += '<span class="ck-cs">' + starsHtml(P.stars[l]) + '</span><span class="ck-cb">' + img('trophy.webp', '🏆') + t('bestStreak') + ': ' + P.bestStreak[l] + '</span>';
    c.innerHTML = h;
  });
  $('totalStars').innerHTML = img('star.webp', '★', 'ck-star on') + ' ' + totalStars() + '/9';
}
function setPlayTitle() {
  $('playTitle').textContent = mode === 'cpu' ? t('titleCpu', { lv: t('lv' + LK[level]) }) : t('title2p');
}
function showModes() {
  cancelCpu(); started = false; over = true; paused = false; endInfo = null;
  pauseEl.hidden = true; helpPanel.hidden = true; resEl.hidden = true;
  screen = 'modes'; playScreen.hidden = true; modeScreen.hidden = false;
  renderModes(); setCoins(); window.scrollTo(0, 0);
}
function startLevel(l) {
  cancelCpu();
  level = l; mode = l === '2p' ? '2p' : 'cpu';
  setup(); turn = 'red'; over = true; started = false; paused = false;
  selected = -1; selectedMoves = []; mustContinue = -1; ply = 0; quietPly = 0; turns = 0; sel = 40;
  hist = []; endInfo = null; lastMove = null; pendingAnim = null;
  startBtn.hidden = false;
  screen = 'play'; modeScreen.hidden = true; playScreen.hidden = false;
  pauseEl.hidden = true; helpPanel.hidden = true;
  lockUntil = Date.now() + 250;
  setPlayTitle(); updateScore(); setStatus(['press']); render(); renderEnd();
  window.scrollTo(0, 0);
}

/* ---------------- rules ---------------- */
function idx(r, c) { return r * SIZE + c; }
function inBoard(r, c) { return r >= 0 && r < SIZE && c >= 0 && c < SIZE; }
function owner(p) { return p === 0 ? null : p <= 2 ? 'red' : 'black'; }
function isKing(p) { return p === 2 || p === 4; }
function dirs(p) {
  if (isKing(p)) return [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  return owner(p) === 'red' ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]];
}
function other(side) { return side === 'red' ? 'black' : 'red'; }

function movesFrom(b, pos) {
  const p = b[pos];
  if (!p) return { captures: [], quiet: [] };
  const r = Math.floor(pos / SIZE), c = pos % SIZE;
  const captures = [], quiet = [];
  for (const [dr, dc] of dirs(p)) {
    const r1 = r + dr, c1 = c + dc, r2 = r + 2 * dr, c2 = c + 2 * dc;
    if (inBoard(r1, c1) && b[idx(r1, c1)] === 0) {
      quiet.push({ from: pos, to: idx(r1, c1), cap: -1 });
    } else if (inBoard(r1, c1) && inBoard(r2, c2) && b[idx(r1, c1)] !== 0 && owner(b[idx(r1, c1)]) !== owner(p) && b[idx(r2, c2)] === 0) {
      captures.push({ from: pos, to: idx(r2, c2), cap: idx(r1, c1) });
    }
  }
  return { captures: captures, quiet: quiet };
}
function allMoves(b, side, forcedPos) {
  if (forcedPos !== null && forcedPos >= 0) return movesFrom(b, forcedPos).captures;
  let caps = [], quiet = [];
  for (let i = 0; i < 64; i++) {
    if (b[i] !== 0 && owner(b[i]) === side) {
      const m = movesFrom(b, i);
      caps = caps.concat(m.captures);
      quiet = quiet.concat(m.quiet);
    }
  }
  return caps.length > 0 ? caps : quiet;
}
function applyMove(b, move) {
  const nb = b.slice();
  const p = nb[move.from];
  nb[move.from] = 0;
  if (move.cap >= 0) nb[move.cap] = 0;
  const r = Math.floor(move.to / SIZE);
  if (owner(p) === 'red' && r === 0) nb[move.to] = 2;
  else if (owner(p) === 'black' && r === SIZE - 1) nb[move.to] = 4;
  else nb[move.to] = p;
  return nb;
}
function evaluate(b) {
  let s = 0;
  for (let i = 0; i < 64; i++) {
    const p = b[i];
    if (!p) continue;
    const r = Math.floor(i / SIZE);
    const val = isKing(p) ? 175 : 100 + (owner(p) === 'black' ? r * 8 : (7 - r) * 8);
    s += owner(p) === 'black' ? val : -val;
  }
  return s;
}
// rec (optional) collects the landing squares of the chosen continuation, for the slide animation.
// minimize (optional): pick the chain with the lowest evaluate (red's point of view) instead of the highest.
// A man crowned by a capture ends its turn; a king keeps jumping while it can.
function bestChain(b, pos, rec, minimize) {
  const caps = movesFrom(b, pos).captures;
  if (caps.length === 0) return b;
  let best = null, bestScore = minimize ? Infinity : -Infinity, bestSub = null;
  for (const m of caps) {
    const nb = applyMove(b, m);
    const sub = [m.to];
    const crowned = !isKing(b[m.from]) && isKing(nb[m.to]);
    const finalBoard = crowned ? nb : bestChain(nb, m.to, sub, minimize);
    const sc = evaluate(finalBoard);
    if (minimize ? sc < bestScore : sc > bestScore) { bestScore = sc; best = finalBoard; bestSub = sub; }
  }
  if (rec && bestSub) bestSub.forEach(x => rec.push(x));
  return best;
}
// First step m of a computer/reply move, then the rest of the chain (none if a man was just crowned).
function chainFrom(b, m, rec, minimize) {
  const nb = applyMove(b, m);
  if (m.cap < 0) return nb;
  if (!isKing(b[m.from]) && isKing(nb[m.to])) return nb;
  return bestChain(nb, m.to, rec, minimize);
}
function countPieces(side) {
  let n = 0;
  board.forEach(p => { if (p !== 0 && owner(p) === side) n++; });
  return n;
}
function setup() {
  board = Array(64).fill(0);
  for (let r = 0; r < 3; r++) for (let c = 0; c < SIZE; c++) if ((r + c) % 2 === 1) board[idx(r, c)] = 3;
  for (let r = 5; r < SIZE; r++) for (let c = 0; c < SIZE; c++) if ((r + c) % 2 === 1) board[idx(r, c)] = 1;
}
function snap() { return { board: board.slice(), turn: turn, ply: ply, quietPly: quietPly, turns: turns }; }

/* ---------------- board DOM (built once, updated in place) ---------------- */
function buildBoard() {
  boardEl.innerHTML = '';
  for (let i = 0; i < 64; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.addEventListener('click', () => tap(i));
    boardEl.appendChild(b);
  }
}
function turnLabel() {
  if (mode === '2p') return [turn === 'red' ? 'turnRed' : 'turnBlack'];
  return [turn === 'red' ? 'turnYou' : 'thinking'];
}
function render() {
  const cells = boardEl.children;
  if (!cells.length) return;
  const targets = {};
  selectedMoves.forEach(m => { targets[m.to] = m.cap >= 0; });
  const anim = pendingAnim; pendingAnim = null;
  for (let i = 0; i < 64; i++) {
    const v = board[i], b = cells[i];
    const r = Math.floor(i / SIZE), c = i % SIZE;
    const dark = (r + c) % 2 === 1;
    let cls = 'checkers-cell ' + (dark ? 'dark' : 'light');
    if (i === selected) cls += ' selected';
    if (kbd && i === sel) cls += ' cursor';
    if (targets[i] !== undefined) cls += targets[i] ? ' target target-capture' : ' target';
    if (lastMove !== null && i === lastMove && !over) cls += ' last';
    if (anim && i === anim.to) cls += ' pulse';
    if (b.className !== cls) b.className = cls;
    const pn = v === 1 ? 'pRed' : v === 2 ? 'pRedK' : v === 3 ? 'pBlack' : v === 4 ? 'pBlackK' : 'pEmpty';
    b.setAttribute('aria-label', t('cell', { r: r + 1, c: c + 1, p: t(pn) }));
    b.disabled = !dark || over || !started || paused || (mode === 'cpu' && turn !== 'red');
    let pc = b.querySelector('.piece:not(.ghost)');
    if (v) {
      if (!pc) { pc = document.createElement('span'); b.appendChild(pc); }
      const pcls = 'piece ' + (owner(v) === 'red' ? 'red' : 'black');
      if (pc.className !== pcls) pc.className = pcls;
      const tx = isKing(v) ? '♛' : '';
      if (pc.textContent !== tx) pc.textContent = tx;
    } else if (pc) pc.remove();
  }
  if (anim) runAnim(anim);
  undoBtn.disabled = !canUndo();
  resignBtn.disabled = !(started && !over && !paused && screen === 'play');
}
function runAnim(a) {
  const cells = boardEl.children;
  const dur = 240 * Math.max(1, a.path.length);
  const piece = cells[a.to] && cells[a.to].querySelector('.piece:not(.ghost)');
  if (piece && piece.animate) {
    const pts = [a.from].concat(a.path).map(i => cells[i].getBoundingClientRect());
    const fr = pts[pts.length - 1];
    piece.animate(pts.map(r => ({ transform: 'translate(' + (r.left - fr.left) + 'px,' + (r.top - fr.top) + 'px)' })), { duration: dur, easing: 'ease-in-out' });
  }
  a.caps.forEach(cp => {
    const g = document.createElement('span');
    g.className = 'piece ghost ' + (owner(cp.v) === 'red' ? 'red' : 'black');
    g.textContent = isKing(cp.v) ? '♛' : '';
    g.style.animationDelay = Math.round(dur / 2) + 'ms';
    g.style.opacity = '1';
    cells[cp.i].appendChild(g);
    setTimeout(() => g.remove(), dur / 2 + 500);
  });
}
function mkAnim(old, nw, from, path) {
  const caps = [];
  for (let i = 0; i < 64; i++) if (old[i] !== 0 && nw[i] === 0 && i !== from && owner(old[i]) !== owner(old[from])) caps.push({ i: i, v: old[i] });
  return { from: from, path: path, to: path[path.length - 1], caps: caps };
}

/* ---------------- game flow ---------------- */
function cancelCpu() { if (cpuTimer !== null) { clearTimeout(cpuTimer); cpuTimer = null; } }
function scheduleCpu() { cancelCpu(); cpuTimer = setTimeout(computerMove, 400); }
function resumeCpu() {
  if (screen === 'play' && started && !over && !paused && mode === 'cpu' && turn === 'black' && mustContinue < 0 && cpuTimer === null) scheduleCpu();
}
function showFloat(text) {
  const d = document.createElement('div');
  d.className = 'ck-float'; d.textContent = text;
  document.querySelector('.bwrap').appendChild(d);
  setTimeout(() => d.remove(), 1500);
}

function endGame(winner, why) {
  cancelCpu();
  over = true;
  selected = -1; selectedMoves = []; mustContinue = -1;
  const info = { why: why, shown: true, lit: [], newStars: [], base: 0, bonus: 0, draw: 0, streak: 0, turns: turns, win: false };
  let res;
  if (mode === '2p') {
    if (winner === 'draw') { p2.d++; res = 'resDraw'; }
    else if (winner === 'red') { p2.w++; res = 'resRed'; }
    else { p2.l++; res = 'resBlack'; }
  } else {
    const L = level, st = P.stars[L];
    if (winner === 'draw') { P.draws[L]++; P.streak[L] = 0; res = 'resDraw'; info.draw = 2; P.coins += 2; }
    else if (winner === 'red') {
      P.wins[L]++; P.streak[L]++;
      if (P.streak[L] > P.bestStreak[L]) P.bestStreak[L] = P.streak[L];
      res = 'resWin'; info.win = true; info.base = 10; P.coins += 10;
      if (!st[0]) { st[0] = true; info.newStars.push(0); info.bonus = 5 * TIER[L]; P.coins += info.bonus; }
      if (P.streak[L] >= 3 && !st[1]) { st[1] = true; info.newStars.push(1); }
      if (turns <= 30 && !st[2]) { st[2] = true; info.newStars.push(2); }
    } else { P.losses[L]++; P.streak[L] = 0; res = 'resLose'; }
    info.streak = P.streak[L];
  }
  info.res = res;
  endInfo = info;
  popupAt = Date.now();
  setStatus([res], [why]);
  if (res === 'resWin' || res === 'resRed') { play('match_success'); setTimeout(() => play('settle'), 700); }
  else if (res === 'resLose' || res === 'resBlack') play('match_fail');
  else play('settle');
  if (info.win && info.streak >= 3) { setTimeout(() => { play('combo'); showFloat(t('fire')); }, 500); }
  info.newStars.forEach((s, k) => setTimeout(() => {
    if (endInfo !== info) return;
    info.lit[s] = true; play('ui_tap'); renderEnd();
  }, [500, 900, 1300][k]));
  updateScore();
  render();
  renderEnd();
}

function renderEnd() {
  if (!(endInfo && endInfo.shown)) { resEl.hidden = true; return; }
  resEl.hidden = false;
  $('resTitle').textContent = t(endInfo.res);
  $('resMoves').textContent = t(endInfo.why) + ' · ' + t('turnsN', { n: endInfo.turns });
  let sh = '';
  if (mode === 'cpu') {
    const st = P.stars[level];
    for (let i = 0; i < 3; i++) {
      const on = (st[i] && endInfo.newStars.indexOf(i) < 0) || !!endInfo.lit[i];
      sh += '<span class="ck-rs' + (on ? ' on' : '') + '">' + img('star.webp', '★', 'ck-star') + '<small>' + t('star' + (i + 1)) + '</small></span>';
    }
  }
  $('resStars').innerHTML = sh;
  let ih = '';
  if (endInfo.base) ih += '<div class="ck-rl"><b>' + t('coinsWin', { n: endInfo.base }) + '</b></div>';
  if (endInfo.bonus) ih += '<div class="ck-rl"><b>' + t('coinsFirst', { n: endInfo.bonus }) + '</b></div>';
  if (endInfo.draw) ih += '<div class="ck-rl"><b>' + t('coinsDraw', { n: endInfo.draw }) + '</b></div>';
  if (mode === 'cpu' && endInfo.win && endInfo.streak > 0) ih += '<div class="ck-rl">' + t('streakN', { n: endInfo.streak }) + '</div>';
  $('resInfo').innerHTML = ih;
}

function afterMove() {
  turns++;
  hist.push(snap());
  if (quietPly >= 80) { endGame('draw', 'whyDraw'); return; }
  const next = turn;
  if (countPieces(next) === 0 || allMoves(board, next, -1).length === 0) {
    endGame(other(next), next === 'red' ? 'whyRedNo' : 'whyBlackNo');
    return;
  }
  setStatus(turnLabel(), ['move', { n: Math.floor(ply / 2) + 1 }]);
  render();
  if (mode === 'cpu' && turn === 'black' && !over) scheduleCpu();
}

function applyPlayerMove(move) {
  const old = board;
  const wasCapture = move.cap >= 0;
  const wasKing = isKing(board[move.from]);
  board = applyMove(board, move);
  ply++;
  quietPly = wasCapture ? 0 : quietPly + 1;
  sel = move.to; lastMove = move.to;
  pendingAnim = mkAnim(old, board, move.from, [move.to]);
  const crowned = wasCapture && !wasKing && isKing(board[move.to]);
  if (wasCapture) play(turn === 'red' || mode === '2p' ? 'match_success' : 'match_fail'); else play('ui_tap');
  if (wasCapture && !crowned) {
    const cont = movesFrom(board, move.to).captures;
    if (cont.length > 0) {
      mustContinue = move.to; selected = move.to; selectedMoves = cont;
      setStatus(['jumpAgain']);
      setTimeout(() => play('combo'), 150);
      render();
      return;
    }
  }
  mustContinue = -1; selected = -1; selectedMoves = [];
  turn = other(turn);
  afterMove();
}

function tap(i) {
  if (screen !== 'play' || !started || over || paused) return;
  if (Date.now() < lockUntil) return;
  if (mode === 'cpu' && turn !== 'red') return;
  if (mustContinue >= 0) {
    const m = selectedMoves.find(x => x.to === i);
    if (m) applyPlayerMove(m); else { setStatus(['jumpAgain']); }
    return;
  }
  if (selected >= 0) {
    const m = selectedMoves.find(x => x.to === i);
    if (m) { applyPlayerMove(m); return; }
  }
  const p = board[i];
  if (p !== 0 && owner(p) === turn) {
    const moves = allMoves(board, turn, -1).filter(m => m.from === i);
    if (moves.length === 0) {
      selected = -1; selectedMoves = [];
      setStatus(turnLabel(), ['cannotMove']);
      render();
      return;
    }
    selected = i; sel = i; selectedMoves = moves;
    play('tile_select');
    setStatus(turnLabel(), ['selPiece']);
    render();
    return;
  }
  selected = -1; selectedMoves = [];
  render();
}

/* ---------------- AI ---------------- */
function rnd(n) { return Math.floor(Math.random() * n); }
function computerMove() {
  cpuTimer = null;
  if (mode !== 'cpu' || turn !== 'black') return;
  if (over || !started || paused) return;
  const moves = allMoves(board, 'black', -1);
  if (moves.length === 0) { endGame('red', 'whyBlackNo'); return; }
  let pick = null;
  if (level === 'easy') {
    const m = moves[rnd(moves.length)];
    let nb = applyMove(board, m), pos = m.to;
    const path = [m.to];
    if (m.cap >= 0 && !(!isKing(board[m.from]) && isKing(nb[m.to]))) {
      for (;;) {
        const caps = movesFrom(nb, pos).captures;
        if (caps.length === 0) break;
        const c = caps[rnd(caps.length)];
        const wasK = isKing(nb[c.from]);
        nb = applyMove(nb, c); path.push(c.to); pos = c.to;
        if (!wasK && isKing(nb[pos])) break;
      }
    }
    pick = { m: m, board: nb, path: path };
  } else if (level === 'normal') {
    let bestScore = -Infinity;
    for (const m of moves) {
      const rec = [m.to];
      const nb = chainFrom(board, m, rec, false);
      const sc = evaluate(nb) + Math.random() * 6;
      if (sc > bestScore) { bestScore = sc; pick = { m: m, board: nb, path: rec }; }
    }
  } else {
    const cands = moves.map(m => {
      const rec = [m.to];
      const nb = chainFrom(board, m, rec, false);
      return { m: m, board: nb, path: rec, e1: evaluate(nb) };
    });
    cands.sort((a, b) => b.e1 - a.e1);
    let bestScore = -Infinity;
    for (const c of cands.slice(0, 12)) {
      const rep = allMoves(c.board, 'red', -1);
      let e2;
      if (rep.length === 0) e2 = 10000;
      else {
        e2 = Infinity;
        for (const r of rep) {
          const v = evaluate(chainFrom(c.board, r, null, true));
          if (v < e2) e2 = v;
        }
      }
      const sc = c.e1 + e2;
      if (sc > bestScore) { bestScore = sc; pick = c; }
    }
  }
  const wasCapture = pick.m.cap >= 0;
  const old = board;
  board = pick.board;
  ply++;
  quietPly = wasCapture ? 0 : quietPly + 1;
  lastMove = pick.path[pick.path.length - 1];
  pendingAnim = mkAnim(old, board, pick.m.from, pick.path);
  play(wasCapture ? 'match_fail' : 'ui_tap');
  selected = -1; selectedMoves = []; mustContinue = -1;
  turn = 'red';
  afterMove();
}

/* ---------------- new game / undo / resign ---------------- */
function newGame() {
  cancelCpu();
  setup();
  turn = 'red'; over = false; started = true; paused = false;
  selected = -1; selectedMoves = []; mustContinue = -1;
  ply = 0; quietPly = 0; turns = 0; sel = 40; lastMove = null; pendingAnim = null;
  endInfo = null;
  hist = [snap()];
  startBtn.hidden = true;
  lockUntil = Date.now() + 250;
  setStatus(mode === '2p' ? ['turnRed'] : ['turnYou'], ['move', { n: 1 }]);
  render(); renderEnd();
}
function canUndo() { return screen === 'play' && started && !over && !paused && mustContinue < 0 && hist.length > 1; }
function undo() {
  if (!canUndo()) return;
  cancelCpu();
  hist.pop();
  if (mode === 'cpu' && hist.length > 1 && hist[hist.length - 1].turn === 'black') hist.pop();
  const s = hist[hist.length - 1];
  board = s.board.slice(); turn = s.turn; ply = s.ply; quietPly = s.quietPly; turns = s.turns;
  selected = -1; selectedMoves = []; mustContinue = -1; lastMove = null; pendingAnim = null; sel = 40;
  play('ui_back');
  setStatus(turnLabel(), ['move', { n: Math.floor(ply / 2) + 1 }]);
  render();
  resumeCpu();
}
function resign() {
  if (screen !== 'play' || !started || over || paused) return;
  endGame(mode === 'cpu' ? 'black' : other(turn), 'whyResign');
}

/* ---------------- pause / help ---------------- */
function guarded(fn) { return () => { if (Date.now() - popupAt < 250) return; fn(); }; }
function openPause() {
  if (screen !== 'play' || !pauseEl.hidden) return;
  paused = true; cancelCpu(); popupAt = Date.now();
  pauseEl.hidden = false; play('ui_tap'); render();
}
function closePause() {
  pauseEl.hidden = true; paused = false; play('ui_tap'); render(); resumeCpu();
}
function openHelp() {
  popupAt = Date.now(); helpPanel.hidden = false;
  if (screen === 'play') { paused = true; cancelCpu(); render(); }
}
function closeHelp() {
  helpPanel.hidden = true;
  if (screen === 'play') { paused = false; render(); resumeCpu(); }
}

pauseBtn.addEventListener('click', openPause);
$('pResume').addEventListener('click', guarded(closePause));
$('againBtn').addEventListener('click', guarded(() => { pauseEl.hidden = true; paused = false; play('ui_tap'); newGame(); }));
$('pBack').addEventListener('click', guarded(() => { play('ui_back'); showModes(); }));
$('pMusic').addEventListener('click', () => { musicOn = !musicOn; firstGesture(); updateAudioUI(); play('ui_tap'); });
$('pSound').addEventListener('click', () => { sfxOn = !sfxOn; updateAudioUI(); play('ui_tap'); });
muteBtn.addEventListener('click', () => {
  const allOff = !musicOn && !sfxOn;
  musicOn = allOff; sfxOn = allOff; firstGesture(); updateAudioUI(); play('ui_tap');
});
startBtn.addEventListener('click', () => { play('ui_tap'); newGame(); });
restartBtn.addEventListener('click', () => { play('ui_tap'); newGame(); });
modeBtn.addEventListener('click', () => {
  play('ui_tap');
  startLevel(LEVELS[(LEVELS.indexOf(level) + 1) % LEVELS.length]);
  newGame();
});
undoBtn.addEventListener('click', undo);
resignBtn.addEventListener('click', resign);
helpBtn.addEventListener('click', () => { play('ui_tap'); openHelp(); });
$('howBtn').addEventListener('click', () => { play('ui_tap'); openHelp(); });
$('helpOk').addEventListener('click', guarded(closeHelp));
$('resNew').addEventListener('click', guarded(() => { play('ui_tap'); newGame(); }));
$('resClose').addEventListener('click', guarded(() => { play('ui_back'); showModes(); }));
$('modeGrid').addEventListener('click', e => {
  const c = e.target.closest('[data-lv]');
  if (c) { play('ui_tap'); startLevel(c.dataset.lv); }
});

document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape') {
    if (!helpPanel.hidden) closeHelp();
    else if (screen === 'play') { if (!pauseEl.hidden) closePause(); else openPause(); }
    else return;
    e.preventDefault(); return;
  }
  if (screen !== 'play' || paused || !started || over) return;
  if (e.key === 'u' || e.key === 'U') { undo(); e.preventDefault(); return; }
  if (e.key === 'r' || e.key === 'R') { resign(); e.preventDefault(); return; }
  const a = document.activeElement;
  const offBoardBtn = a && a.tagName === 'BUTTON' && !a.classList.contains('checkers-cell');
  const r = Math.floor(sel / SIZE), c = sel % SIZE;
  if (e.key === 'ArrowRight') { sel = idx(r, Math.min(SIZE - 1, c + 1)); e.preventDefault(); }
  else if (e.key === 'ArrowLeft') { sel = idx(r, Math.max(0, c - 1)); e.preventDefault(); }
  else if (e.key === 'ArrowDown') { sel = idx(Math.min(SIZE - 1, r + 1), c); e.preventDefault(); }
  else if (e.key === 'ArrowUp') { sel = idx(Math.max(0, r - 1), c); e.preventDefault(); }
  else if (e.key === 'Enter' || e.key === ' ') {
    if (offBoardBtn) return;
    tap(sel); e.preventDefault(); return;
  }
  else return;
  kbd = true;
  render();
  const cells = boardEl.children;
  if (cells[sel]) cells[sel].focus();
});

window.addEventListener('storage', e => { if (e.key === 'playmini_lang') applyLang(); });
const authArea = document.querySelector('.auth-area');
if (authArea) new MutationObserver(applyAuth).observe(authArea, { childList: true, subtree: true, characterData: true });

buildBoard();
setup();
turn = 'red'; over = true; started = false;
loadScore();
updateScore();
setStatus(['press']);
applyLang();
showModes();
