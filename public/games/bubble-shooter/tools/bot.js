// 贪心 AI：每发在 -80°~80° 里挑当次得分最高的角度，会换球、会用连消倍率；每发按 3 秒计时并按关卡节奏下压。
const Board = require('../js/board');
const U = require('../js/util');
const CFG = require('../js/config');
const Levels = require('../js/levels');

const SECONDS_PER_SHOT = 3;
function playLevel(level, seedOffset, opts) {
  opts = opts || {};
  const rng = U.mulberry32(level.seed + (seedOffset || 0) + 17);
  const board = Levels.makeBoard(level);
  const ox = Board.WIDTH / 2, oy = 1 + Board.S3 * 19; // 发射点（棋盘单位）
  let score = 0, shots = level.shots, used = 0, combo = 0, swaps = 2, elapsed = 0, nextPush = level.pushFirst, pushes = 0, lost = false;
  const pick = () => { const p = Board.exposedColors(board); const pool = p.length ? p : level.palette; return pool[Math.floor(rng() * pool.length)]; };
  let cur = pick(), next = pick(), pending = null;
  const evalBubble = (type) => {
    let best = null;
    for (let deg = -80; deg <= 80; deg += 2) {
      const tr = Board.traceShot(board, ox, oy, deg * Math.PI / 180);
      if (!tr.landing) continue;
      const b2 = Board.clone(board);
      const res = Board.resolveShot(b2, tr.landing.r, tr.landing.c, type);
      const g = Board.shotGain(res, combo + 1).gain;
      const val = g * 10 - Board.lowestRow(b2) * 3 + (res.popped.length ? 0 : -5);
      if (!best || val > best.val) best = { val, tr, res };
    }
    return best;
  };
  while (shots > 0 && Board.countBubbles(board) > 0) {
    let best = evalBubble(cur);
    if (swaps > 0 && next !== cur) { const alt = evalBubble(next); if (alt && (!best || alt.val > best.val + 40)) { const t = cur; cur = next; next = t; best = alt; swaps--; } }
    if (!best) break;
    const res = Board.resolveShot(board, best.tr.landing.r, best.tr.landing.c, cur);
    if (res.popped.length) combo++; else combo = 0;
    score += Board.shotGain(res, combo).gain; shots--; used++;
    if (res.reward) pending = res.reward === 'rainbow' ? 7 : 8;
    cur = next; next = pick();
    if (pending && next <= 6) { next = pending; pending = null; }
    elapsed += SECONDS_PER_SHOT;
    while (!opts.noPush && elapsed >= nextPush) { Board.pushRow(board, level.palette, rng); pushes++; nextPush += level.pushInterval; }
    if (Board.isLost(board)) { lost = true; break; }
    if (!opts.noStop && score >= level.target) break;
  }
  return { score, used, lost, pushes, cleared: Board.countBubbles(board) === 0, shotsLeft: shots };
}
module.exports = { playLevel, SECONDS_PER_SHOT };
