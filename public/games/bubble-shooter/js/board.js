// 泡泡墙纯逻辑（不依赖 wx）
// 坐标：棋盘单位里泡泡半径 = 1。每行存 12 格，奇偶行由 b.shift 决定：
// 偶数行 12 格，奇数行 11 格并右移半格（蜂窝排列）。下压一行时 shift 翻转，已有泡泡几何位置不变。
// 格子值：0 空，1-6 普通色，7 彩虹，8 炸弹，9 金泡泡（贴着打或炸掉即可收集）
const CFG = require('./config');
const COLS = CFG.BOARD.COLS;
const MAX_ROWS = CFG.BOARD.MAX_ROWS;
const DANGER_ROW = CFG.BOARD.DANGER_ROW;
const S3 = Math.sqrt(3);
const WIDTH = COLS * 2;
const SC = CFG.SCORE;

const par = (b, r) => (r + (b.shift || 0)) & 1;
const rowLen = (b, r) => (par(b, r) ? COLS - 1 : COLS);
const inRange = (b, r, c) => r >= 0 && r < MAX_ROWS && c >= 0 && c < rowLen(b, r);
const cellCenter = (b, r, c) => ({ x: 1 + c * 2 + par(b, r), y: 1 + r * S3 });
const isColor = (v) => v >= 1 && v <= 6;
const GOLD = 9;

function emptyBoard() {
  const cells = [];
  for (let r = 0; r < MAX_ROWS; r++) cells.push(new Array(COLS).fill(0));
  return { cells, shift: 0, pocket: [] };
}
const clone = (b) => ({ cells: b.cells.map((r) => r.slice()), shift: b.shift, pocket: b.pocket.map((p) => ({ r: p.r, c: p.c })) });
const get = (b, r, c) => (inRange(b, r, c) ? b.cells[r][c] : 0);

function neighbors(b, r, c) {
  const res = [];
  const add = (rr, cc) => { if (inRange(b, rr, cc)) res.push([rr, cc]); };
  add(r, c - 1); add(r, c + 1);
  if (par(b, r) === 0) { add(r - 1, c - 1); add(r - 1, c); add(r + 1, c - 1); add(r + 1, c); }
  else { add(r - 1, c); add(r - 1, c + 1); add(r + 1, c); add(r + 1, c + 1); }
  return res;
}
// 同色连通块（只对 1-6 色有效，特殊泡泡不成组）
function flood(b, r, c) {
  const v = get(b, r, c);
  if (!isColor(v)) return [];
  const seen = new Set([r * 100 + c]);
  const out = [{ r, c, v }];
  const stack = [[r, c]];
  while (stack.length) {
    const [cr, cc] = stack.pop();
    const ns = neighbors(b, cr, cc);
    for (let i = 0; i < ns.length; i++) {
      const [nr, nc] = ns[i], k = nr * 100 + nc;
      if (!seen.has(k) && b.cells[nr][nc] === v) { seen.add(k); out.push({ r: nr, c: nc, v }); stack.push([nr, nc]); }
    }
  }
  return out;
}
// 与顶部不连通的悬空泡泡
function findFloating(b) {
  const seen = new Set(), stack = [];
  for (let c = 0; c < rowLen(b, 0); c++) if (b.cells[0][c]) { seen.add(c); stack.push([0, c]); }
  while (stack.length) {
    const [cr, cc] = stack.pop();
    const ns = neighbors(b, cr, cc);
    for (let i = 0; i < ns.length; i++) {
      const [nr, nc] = ns[i], k = nr * 100 + nc;
      if (!seen.has(k) && b.cells[nr][nc]) { seen.add(k); stack.push([nr, nc]); }
    }
  }
  const out = [];
  for (let r = 0; r < MAX_ROWS; r++) for (let c = 0; c < rowLen(b, r); c++) if (b.cells[r][c] && !seen.has(r * 100 + c)) out.push({ r, c, v: b.cells[r][c] });
  return out;
}
function countBubbles(b) { let n = 0; b.cells.forEach((row) => row.forEach((v) => { if (v) n++; })); return n; }
function lowestRow(b) { for (let r = MAX_ROWS - 1; r >= 0; r--) if (b.cells[r].some((v) => v)) return r; return -1; }
function colorsPresent(b) { const s = {}; b.cells.forEach((row) => row.forEach((v) => { if (isColor(v)) s[v] = 1; })); return Object.keys(s).map(Number).sort(); }
// 外露颜色：至少有一个相邻空格的泡泡颜色（发射器只从这些颜色里选）
function exposedColors(b) {
  const s = {};
  for (let r = 0; r < MAX_ROWS; r++) for (let c = 0; c < rowLen(b, r); c++) {
    const v = b.cells[r][c];
    if (!isColor(v) || s[v]) continue;
    const ns = neighbors(b, r, c);
    if (ns.length < 6 || ns.some(([nr, nc]) => !b.cells[nr][nc])) s[v] = 1;
  }
  return Object.keys(s).map(Number).sort();
}
// 直线可达：从发射点不打墙能直接落到的位置旁边有哪些颜色。
// 返回 { 颜色: { spots: 落点数, pops: 能立刻凑成三连的落点数, bonus: 挨着金/炸弹/彩虹的落点数 } }
function straightTargets(b, ox, oy, opts) {
  const step = (opts && opts.step) || 4, maxDeg = (opts && opts.maxDeg) || 80;
  const out = {}, seen = {};
  for (let deg = -maxDeg; deg <= maxDeg; deg += step) {
    const tr = traceShot(b, ox, oy, deg * Math.PI / 180, { maxBounces: 0 });
    if (!tr.landing) continue;
    const r = tr.landing.r, c = tr.landing.c, key = r * 100 + c;
    if (seen[key]) continue;
    seen[key] = 1;
    const cnt = {};
    let bonus = 0;
    neighbors(b, r, c).forEach(([nr, nc]) => {
      const v = b.cells[nr][nc];
      if (v === GOLD || v === 7 || v === 8) { bonus = 1; return; }
      if (isColor(v)) cnt[v] = (cnt[v] || 0) + 1;
    });
    Object.keys(cnt).forEach((k) => {
      const e = out[k] || (out[k] = { spots: 0, pops: 0, bonus: 0 });
      e.spots++;
      if (cnt[k] >= 2) e.pops++; // 打出去就能凑成 3 连
      if (bonus) e.bonus++;
    });
  }
  return out;
}
function hasMatch(b) { for (let r = 0; r < MAX_ROWS; r++) for (let c = 0; c < rowLen(b, r); c++) if (isColor(b.cells[r][c]) && flood(b, r, c).length >= 3) return true; return false; }
function hasUniformRow(b) {
  for (let r = 0; r < MAX_ROWS; r++) {
    const n = rowLen(b, r), row = b.cells[r];
    let all = isColor(row[0]); for (let c = 1; c < n && all; c++) if (row[c] !== row[0]) all = false;
    if (all) return true;
  }
  return false;
}
const isLost = (b) => lowestRow(b) >= DANGER_ROW;

// 贪心逐格填色：保证没有任何三连
function fillCell(b, r, c, palette, rng) {
  const order = palette.slice();
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = order[i]; order[i] = order[j]; order[j] = t; }
  for (let i = 0; i < order.length; i++) { b.cells[r][c] = order[i]; if (flood(b, r, c).length < 3) return true; }
  b.cells[r][c] = order[0];
  return false;
}
// 相近色扎堆惩罚：蓝-青、青-绿、蓝-紫 等相近色相邻时，优先换成色相更远的颜色（只在可选时生效）
// 6 号色已由橙改成青（图片 orange.webp 内容为柔和青色 #3bd7dc），红不再与 6 号相近
const SIMILAR = { 6: [2, 4], 3: [4], 4: [3, 6], 2: [5, 6], 5: [2] };
function similarNeighbors(b, r, c, v) {
  const bad = SIMILAR[v] || []; let n = 0;
  neighbors(b, r, c).forEach(([nr, nc]) => { if (bad.indexOf(b.cells[nr][nc]) >= 0) n++; });
  return n;
}
function fillCellSoft(b, r, c, palette, rng) {
  const order = palette.slice();
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = order[i]; order[i] = order[j]; order[j] = t; }
  let best = -1, bestScore = 1e9;
  for (let i = 0; i < order.length; i++) {
    b.cells[r][c] = order[i];
    if (flood(b, r, c).length >= 3) continue;
    const sc = similarNeighbors(b, r, c, order[i]);
    if (sc < bestScore) { bestScore = sc; best = order[i]; }
  }
  if (best < 0) return fillCell(b, r, c, palette, rng);
  b.cells[r][c] = best; return true;
}

const isPocket = (b, r, c) => b.pocket.some((p) => p.r === r && p.c === c);
function carveSlot(b, rows, slot, palette, rng) {
  const depth = Math.min(slot.depth, rows - 2), rt = rows - depth, pr = rt - 1;
  if (pr < 1) return false;
  const xc = slot.xc, w = slot.w || 2.5;
  for (let r = rt; r < rows; r++) for (let c = 0; c < rowLen(b, r); c++) if (Math.abs(cellCenter(b, r, c).x - xc) <= w) b.cells[r][c] = 0;
  const cand = [];
  for (let c = 0; c < rowLen(b, pr); c++) if (Math.abs(cellCenter(b, pr, c).x - xc) <= 2.1) cand.push(c);
  if (cand.length < 2) return false;
  const c1 = cand[0], c2 = cand[1];
  const X = palette[Math.floor(rng() * palette.length)];
  b.cells[pr][c1] = X; b.cells[pr][c2] = X; b.pocket.push({ r: pr, c: c1 }, { r: pr, c: c2 });
  // 口袋周围不能再有同色相邻，否则开局就成了三连
  [[pr, c1], [pr, c2]].forEach(([r, c]) => neighbors(b, r, c).forEach(([nr, nc]) => {
    if (b.cells[nr][nc] === X && !isPocket(b, nr, nc)) {
      for (let i = 0; i < palette.length; i++) { if (palette[i] === X) continue; b.cells[nr][nc] = palette[i]; if (flood(b, nr, nc).length < 3) break; }
    }
  }));
  return true;
}
// ---- 关卡形状：只保留掩码内的格子，做出金字塔、沙漏、拱门、竖井、阶梯等布局 ----
// 形状只裁掉边缘，顶部仍有格子，剩下的泡泡都连在顶部，不会留下悬空块。
function applyShape(b, rows, shape) {
  if (!shape) return;
  const cx = WIDTH / 2;
  for (let r = 0; r < rows; r++) for (let c = 0; c < rowLen(b, r); c++) {
    if (!b.cells[r][c]) continue;
    const p = cellCenter(b, r, c), dx = Math.abs(p.x - cx);
    let keep = true;
    if (shape === 'pyramid') keep = dx <= cx - (0.4 + r * 0.9);
    else if (shape === 'hourglass') {
      const mid = (rows - 1) / 2, d = Math.abs(r - mid) / Math.max(1, mid);
      keep = dx <= 3.4 + d * (cx - 3.4);
    } else if (shape === 'arch') {
      const ex = (p.x - cx) / 5.4, ey = (r - rows + 0.4) / 3.4;
      keep = ex * ex + ey * ey >= 1;
    } else if (shape === 'columns') {
      keep = !(r >= 1 && (Math.abs(p.x - (cx - 7.5)) < 1.55 || Math.abs(p.x - (cx + 7.5)) < 1.55));
    } else if (shape === 'steps') {
      keep = r * 0.92 + c >= 3.2;
    }
    if (!keep) b.cells[r][c] = 0;
  }
}
// 放金泡泡：只替换普通色球，不会盖掉口袋和炸弹/彩虹
function placeGold(b, rows, n, rng) {
  const cand = [];
  for (let r = 1; r < rows; r++) for (let c = 0; c < rowLen(b, r); c++) if (isColor(b.cells[r][c]) && !isPocket(b, r, c)) cand.push([r, c]);
  for (let i = 0; i < n && cand.length; i++) {
    const j = Math.floor(rng() * cand.length);
    const cell = cand.splice(j, 1)[0];
    b.cells[cell[0]][cell[1]] = GOLD;
  }
}

// opts: { holes, slots:[{depth,w,xc}], bridge, specials, shape, gold }
// 开局长连：把一块连续区域改成同一种颜色（默认 12 个以上），
// 玩家第一发打中就能成片消除。只吞普通颜色泡泡，不动金泡泡/炸弹/彩虹。
function makeLongRun(b, rng, need) {
  need = need || 12;
  // 口袋（窄缝里的 2 个同色球）和它周围一格保持原样，别把奖励点融进大连锁
  const blocked = {};
  b.pocket.forEach((p) => {
    blocked[p.r * 100 + p.c] = 1;
    neighbors(b, p.r, p.c).forEach(([r, c]) => { blocked[r * 100 + c] = 1; });
  });
  const cand = [];
  for (let r = 0; r < MAX_ROWS; r++) for (let c = 0; c < rowLen(b, r); c++) if (isColor(b.cells[r][c]) && !blocked[r * 100 + c]) cand.push([r, c]);
  if (cand.length < need) return 0;
  for (let att = 0; att < 16; att++) {
    const start = cand[Math.floor(rng() * cand.length)];
    const color = b.cells[start[0]][start[1]];
    const picked = [], seen = {}, q = [start];
    seen[start[0] * 100 + start[1]] = 1;
    while (q.length && picked.length < need) {
      const cell = q.splice(Math.floor(rng() * q.length), 1)[0];
      picked.push(cell);
      const ns = neighbors(b, cell[0], cell[1]);
      for (let k = ns.length - 1; k > 0; k--) { const j = Math.floor(rng() * (k + 1)); const t = ns[k]; ns[k] = ns[j]; ns[j] = t; }
      for (let k = 0; k < ns.length; k++) {
        const nr = ns[k][0], nc = ns[k][1], key = nr * 100 + nc;
        if (seen[key] || blocked[key] || !isColor(b.cells[nr][nc])) continue;
        seen[key] = 1; q.push([nr, nc]);
      }
    }
    if (picked.length >= need) {
      picked.forEach(([r, c]) => { b.cells[r][c] = color; });
      return picked.length;
    }
  }
  return 0;
}
function generate(rows, palette, rng, opts) {
  opts = opts || {};
  for (let att = 0; att < 400; att++) {
    const b = emptyBoard();
    let ok = true;
    for (let r = 0; r < rows && ok; r++) for (let c = 0; c < rowLen(b, r); c++) if (!fillCellSoft(b, r, c, palette, rng)) { ok = false; break; }
    if (!ok) continue;
    applyShape(b, rows, opts.shape);
    findFloating(b).forEach((p) => { b.cells[p.r][p.c] = 0; });
    let slotsOk = true;
    (opts.slots || []).forEach((sl) => {
      const slot = { depth: sl.depth, w: sl.w, xc: sl.xc !== undefined ? sl.xc : 5 + 2 * Math.floor(rng() * 8) };
      if (!carveSlot(b, rows, slot, palette, rng)) slotsOk = false;
    });
    if (!slotsOk) continue;
    if (opts.bridge) {
      // 悬空桥：只在中间掏空一段，两侧留支撑，整片 ainda 连在顶部；玩家可以继续把缺口打宽让下方掉落
      const lastSlotTop = (opts.slots || []).reduce((m, s) => Math.min(m, rows - Math.min(s.depth, rows - 2)), rows);
      const rb = Math.max(2, Math.min(Math.floor(rows / 2), lastSlotTop - 3));
      if (rb >= 2 && rb < rows - 1) {
        const n = rowLen(b, rb), span = Math.min(n - 3, Math.max(4, Math.floor(n * 0.55)));
        const k1 = 1 + Math.floor(rng() * Math.max(1, n - span - 1));
        for (let c = k1; c < k1 + span && c < n; c++) if (!isPocket(b, rb, c)) b.cells[rb][c] = 0;
      }
    }
    for (let k = 0; k < (opts.holes || 0); k++) {
      const r = 1 + Math.floor(rng() * Math.max(1, rows - 2)), c = Math.floor(rng() * rowLen(b, r));
      if (b.cells[r][c] && !isPocket(b, r, c)) b.cells[r][c] = 0;
    }
    findFloating(b).forEach((p) => { b.cells[p.r][p.c] = 0; });
    if (b.pocket.some((p) => !isColor(b.cells[p.r][p.c]))) continue;
    if (opts.specials !== false) { // 开局固定送 1 个炸弹 + 1 个彩虹（放在棋盘里，被相邻命中时触发）
      const cand = [];
      for (let r = 1; r < rows; r++) for (let c = 0; c < rowLen(b, r); c++) if (b.cells[r][c] && !isPocket(b, r, c)) cand.push([r, c]);
      if (cand.length < 10) continue;
      const i1 = Math.floor(rng() * cand.length); let i2 = Math.floor(rng() * cand.length); if (i2 === i1) i2 = (i2 + 1) % cand.length;
      b.cells[cand[i1][0]][cand[i1][1]] = 8; b.cells[cand[i2][0]][cand[i2][1]] = 7;
    }
    placeGold(b, rows, opts.gold === undefined ? CFG.GOLD.minCount : opts.gold, rng);
    if (hasMatch(b) || hasUniformRow(b) || countBubbles(b) < Math.max(20, rows * 7 - 5)) continue;
    if (opts.longRun !== false) makeLongRun(b, rng, typeof opts.longRun === 'number' ? opts.longRun : 12);
    return b;
  }
  // 兜底（几乎不会到这里）：平整条纹墙，仍然带上炸弹、彩虹和金泡泡
  const b = emptyBoard();
  for (let r = 0; r < rows; r++) for (let c = 0; c < rowLen(b, r); c++) b.cells[r][c] = palette[(c + r * 2) % palette.length];
  placeGold(b, rows, opts.gold === undefined ? CFG.GOLD.minCount : opts.gold, rng);
  if (opts.specials !== false && rows >= 3) {
    const cand = [];
    for (let r = 1; r < rows; r++) for (let c = 0; c < rowLen(b, r); c++) if (isColor(b.cells[r][c])) cand.push([r, c]);
    if (cand.length >= 4) {
      const i1 = Math.floor(rng() * cand.length); let i2 = Math.floor(rng() * cand.length); if (i2 === i1) i2 = (i2 + 1) % cand.length;
      b.cells[cand[i1][0]][cand[i1][1]] = 8; b.cells[cand[i2][0]][cand[i2][1]] = 7;
    }
  }
  if (opts.longRun !== false) makeLongRun(b, rng, typeof opts.longRun === 'number' ? opts.longRun : 12);
  return b;
}
// 下压一行：翻转奇偶、顶部补新行、已有泡泡整体下移一行
function pushRow(b, palette, rng) {
  b.shift = (b.shift || 0) ^ 1;
  b.cells.unshift(new Array(COLS).fill(0)); b.cells.pop();
  // 口袋跟着下移；滚出棋盘底部后移除（否则 cells[p.r] 会越界）
  b.pocket.forEach((p) => { p.r++; });
  b.pocket = b.pocket.filter((p) => p.r >= 0 && p.r < MAX_ROWS);
  for (let c = 0; c < rowLen(b, 0); c++) fillCellSoft(b, 0, c, palette, rng);
}

// ---- 发射轨迹（瞄准线、AI 共用） ----
function collides(b, x, y) {
  const rc = Math.round((y - 1) / S3);
  for (let rr = rc - 1; rr <= rc + 1; rr++) {
    if (rr < 0 || rr >= MAX_ROWS) continue;
    const off = par(b, rr), n = rowLen(b, rr);
    const cmin = Math.max(0, Math.floor((x - 3.2 - off) / 2)), cmax = Math.min(n - 1, Math.ceil((x + 1.2 - off) / 2));
    for (let c = cmin; c <= cmax; c++) {
      if (!b.cells[rr][c]) continue;
      const dx = x - (1 + c * 2 + off), dy = y - (1 + rr * S3);
      if (dx * dx + dy * dy < 3.24) return true;
    }
  }
  return false;
}
function findLanding(b, x, y) {
  const rc = Math.round((y - 1) / S3);
  let best = null, bd = Infinity;
  for (let rr = Math.max(0, rc - 2); rr <= Math.min(MAX_ROWS - 1, rc + 2); rr++) {
    for (let c = 0; c < rowLen(b, rr); c++) {
      if (b.cells[rr][c]) continue;
      let attached = rr === 0;
      if (!attached) { const ns = neighbors(b, rr, c); for (let i = 0; i < ns.length; i++) if (b.cells[ns[i][0]][ns[i][1]]) { attached = true; break; } }
      if (!attached) continue;
      const p = cellCenter(b, rr, c), d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y);
      if (d < bd) { bd = d; best = { r: rr, c }; }
    }
  }
  return best;
}
function traceShot(b, ox, oy, angle, opts) {
  const maxB = opts && opts.maxBounces !== undefined ? opts.maxBounces : Infinity;
  let dx = Math.sin(angle), dy = -Math.cos(angle), x = ox, y = oy, bounces = 0;
  const pts = [{ x, y }], step = 0.35;
  for (let i = 0; i < 4000; i++) {
    x += dx * step; y += dy * step;
    if (x < 1 || x > WIDTH - 1) {
      x = x < 1 ? 2 - x : 2 * (WIDTH - 1) - x; dx = -dx; bounces++;
      pts.push({ x: dx > 0 ? 1 : WIDTH - 1, y });
      if (bounces > maxB) return { points: pts, landing: null, bounces };
    }
    if (y <= 1 || collides(b, x, y)) {
      const land = findLanding(b, x, y);
      if (!land) return { points: pts, landing: null, bounces };
      pts.push(cellCenter(b, land.r, land.c));
      return { points: pts, landing: land, bounces };
    }
  }
  return { points: pts, landing: null, bounces };
}

// ---- 结算一次落点 ----
const popScore = (n) => n * SC.pop + Math.max(0, n - 3) * SC.popExtra;
const dropScore = (n) => n * SC.drop + (n >= 5 ? (n - 4) * SC.dropBonus : 0);
// 掉落泡泡里的同色连通块（≥3 个）算一次「连锁」
function countChains(b, dropped) {
  if (dropped.length < 3) return 0;
  const map = new Map(dropped.map((p) => [p.r * 100 + p.c, p])), seen = new Set();
  let chains = 0;
  dropped.forEach((p) => {
    const k0 = p.r * 100 + p.c;
    if (seen.has(k0) || !isColor(p.v)) return;
    let size = 0; const st = [p]; seen.add(k0);
    while (st.length) {
      const q = st.pop(); size++;
      neighbors(b, q.r, q.c).forEach(([nr, nc]) => {
        const n = map.get(nr * 100 + nc);
        if (n && !seen.has(nr * 100 + nc) && n.v === p.v) { seen.add(nr * 100 + nc); st.push(n); }
      });
    }
    if (size >= 3) chains++;
  });
  return chains;
}

// type：1-6 普通色，7 彩虹，8 炸弹。(r,c) 为落点格（必须为空格）
function resolveShot(b, r, c, type) {
  const rem = new Map();
  const add = (rr, cc) => { const v = b.cells[rr][cc]; if (v) { const k = rr * 100 + cc; if (!rem.has(k)) rem.set(k, { r: rr, c: cc, v }); } };
  const blast = (ctr) => { for (let rr = 0; rr < MAX_ROWS; rr++) for (let cc = 0; cc < rowLen(b, rr); cc++) { if (!b.cells[rr][cc]) continue; const p = cellCenter(b, rr, cc); if ((p.x - ctr.x) * (p.x - ctr.x) + (p.y - ctr.y) * (p.y - ctr.y) <= CFG.BOMB_RADIUS * CFG.BOMB_RADIUS) add(rr, cc); } };
  const allOf = (color) => { for (let rr = 0; rr < MAX_ROWS; rr++) for (let cc = 0; cc < rowLen(b, rr); cc++) if (b.cells[rr][cc] === color) add(rr, cc); };
  let reward = null, matchSize = 0, rainbowColor = 0, groupN = 0; const triggers = [];
  if (isColor(type)) {
    b.cells[r][c] = type;
    const g = flood(b, r, c); matchSize = g.length;
    if (g.length >= 3) { g.forEach((p) => add(p.r, p.c)); groupN = g.length; reward = g.length >= CFG.REWARD.rainbowMin ? 'rainbow' : g.length >= CFG.REWARD.bombMin ? 'bomb' : null; }
    // 相邻的棋盘特殊泡泡被命中触发
    neighbors(b, r, c).forEach(([nr, nc]) => {
      const v = b.cells[nr][nc];
      if (v === 8) { blast(cellCenter(b, nr, nc)); triggers.push('bomb'); }
      else if (v === 7) { add(nr, nc); allOf(type); rainbowColor = type; triggers.push('rainbow'); }
    });
  } else if (type === 8) { blast(cellCenter(b, r, c)); triggers.push('bomb'); }
  else if (type === 7) {
    const ns = neighbors(b, r, c);
    for (let i = 0; i < ns.length; i++) { const v = b.cells[ns[i][0]][ns[i][1]]; if (isColor(v)) { rainbowColor = v; break; } }
    if (!rainbowColor) { const cnt = {}; let bn = 0; b.cells.forEach((row) => row.forEach((v) => { if (isColor(v)) { cnt[v] = (cnt[v] || 0) + 1; if (cnt[v] > bn) { bn = cnt[v]; rainbowColor = v; } } })); }
    if (rainbowColor) allOf(rainbowColor);
    triggers.push('rainbow');
  }
  // 落点旁边的金泡泡：任何球（含炸弹/彩虹）贴上去都能收集
  neighbors(b, r, c).forEach(([nr, nc]) => {
    if (b.cells[nr][nc] === GOLD) { add(nr, nc); if (triggers.indexOf('gold') < 0) triggers.push('gold'); }
  });
  const popped = Array.from(rem.values());
  const pocketHit = popped.some((p) => isPocket(b, p.r, p.c));
  popped.forEach((p) => { b.cells[p.r][p.c] = 0; });
  if (pocketHit) b.pocket = b.pocket.filter((p) => !popped.some((q) => q.r === p.r && q.c === p.c));
  const dropped = findFloating(b);
  dropped.forEach((p) => { b.cells[p.r][p.c] = 0; });
  const chains = countChains(b, dropped);
  // 金泡泡：被打掉/炸掉/掉落都算收集，额外加分
  let gold = 0;
  popped.forEach((p) => { if (p.v === GOLD) gold++; });
  dropped.forEach((p) => { if (p.v === GOLD) gold++; });
  const goldBonus = gold * CFG.GOLD.bonus;
  const extra = popped.length - groupN;
  const ps = popped.length ? (groupN ? popScore(groupN) : 0) + extra * SC.pop : 0;
  const ds = dropped.length ? dropScore(dropped.length) : 0;
  const chainBonus = chains * 40;
  return {
    popped, dropped, popScore: ps, dropScore: ds, chains, chainBonus, gold, goldBonus,
    score: ps + ds + chainBonus + goldBonus,
    reward, matchSize, rainbowColor, pocketHit, triggers, placed: isColor(type) && b.cells[r][c] === type,
    big: popped.length + dropped.length >= 8,
  };
}
// 连消倍率：连续第 N 次消除 ×N（最高 ×8），连锁每次再 +1 倍；命中口袋双倍
function shotGain(res, combo) {
  if (!res.popped.length) return { gain: 0, mult: 1 };
  const mult = Math.min(CFG.COMBO_MAX, Math.max(1, combo) + res.chains);
  // 金泡泡固定加分，不参与连消倍率和口袋双倍，避免滚雪球
  const flat = res.goldBonus || 0;
  return { gain: (res.score - flat) * mult * (res.pocketHit ? 2 : 1) + flat, mult };
}

module.exports = {
  COLS, MAX_ROWS, DANGER_ROW, WIDTH, S3, GOLD, par, rowLen, inRange, cellCenter, emptyBoard, clone, get, neighbors,
  flood, findFloating, countBubbles, lowestRow, colorsPresent, exposedColors, straightTargets, hasMatch, hasUniformRow, isLost,
  generate, pushRow, traceShot, resolveShot, shotGain, popScore, dropScore, isColor, isPocket, applyShape,
};
