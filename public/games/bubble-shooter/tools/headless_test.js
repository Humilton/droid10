// Node 无头测试：node tools/headless_test.js  → 通过输出 HEADLESS_OK
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const CFG = require('../js/config');
const Board = require('../js/board');
const Levels = require('../js/levels');
const Store = require('../js/storage');
const U = require('../js/util');
const Audio = require('../js/audio');
const { playLevel } = require('./bot');

let n = 0;
function test(name, fn) { fn(); n++; console.log('  通过：' + name); }
const cnt = (b, v) => { let k = 0; b.cells.forEach((row) => row.forEach((x) => { if (x === v) k++; })); return k; };
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

/* ===== 原有 14 组（适配新接口） ===== */
// 统计所有 ≥3 的同色连通块
function colorGroups(b) {
  const seen = new Set(), out = [];
  for (let r = 0; r < Board.MAX_ROWS; r++) for (let c = 0; c < Board.rowLen(b, r); c++) {
    const v = b.cells[r][c], k0 = r * 100 + c;
    if (!Board.isColor(v) || seen.has(k0)) continue;
    const q = [[r, c]], cells = []; seen.add(k0);
    while (q.length) {
      const [rr, cc] = q.pop(); cells.push([rr, cc]);
      Board.neighbors(b, rr, cc).forEach(([nr, nc]) => {
        const k = nr * 100 + nc;
        if (!seen.has(k) && b.cells[nr][nc] === v) { seen.add(k); q.push([nr, nc]); }
      });
    }
    if (cells.length >= 3) out.push({ v: v, n: cells.length });
  }
  return out;
}
test('生成棋盘：每关开局恰好一块 ≥12 的连续同色区，其余无三连，颜色/金泡泡正确', () => {
  for (const lv of Levels.LEVELS) {
    const opts = Object.assign({ gold: lv.gold }, lv.layout);
    const boards = [Levels.makeBoard(lv)];
    for (let k = 0; k < 8; k++) boards.push(Board.generate(lv.rows, lv.palette, U.mulberry32(lv.seed + k * 13), opts));
    boards.forEach((b) => {
      const gs = colorGroups(b);
      assert.strictEqual(gs.length, 1, '第' + lv.id + '关应只有一块三连以上的连续区，实际 ' + gs.length);
      assert(gs[0].n >= 12, '第' + lv.id + '关开局长连续区不足 12 个：' + gs[0].n);
      assert.strictEqual(Board.findFloating(b).length, 0, '第' + lv.id + '关开局不应有悬空泡泡');
      Board.colorsPresent(b).forEach((c) => assert(lv.palette.includes(c)));
      assert.strictEqual(cnt(b, Board.GOLD), lv.gold, '第' + lv.id + '关金泡泡数量');
      b.pocket.forEach((p) => assert(Board.isColor(b.cells[p.r][p.c]), '口袋不能是金泡泡'));
      assert(Board.countBubbles(b) >= Math.max(20, lv.rows * 7 - 5), '第' + lv.id + '关泡泡太少');
    });
  }
});
test('蜂窝邻接对称（含下压后奇偶翻转）', () => {
  [0, 1].forEach((shift) => {
    const b = Board.emptyBoard(); b.shift = shift;
    for (let r = 0; r < Board.MAX_ROWS; r++) for (let c = 0; c < Board.rowLen(b, r); c++) {
      Board.neighbors(b, r, c).forEach(([a, d]) => assert(Board.neighbors(b, a, d).some(([x, y]) => x === r && y === c)));
    }
  });
});
test('发射粘贴后 3 连消除', () => {
  const b = Board.emptyBoard();
  b.cells[0][3] = 1; b.cells[0][4] = 1; b.cells[0][5] = 2;
  const res = Board.resolveShot(b, 1, 3, 1);
  assert.strictEqual(res.popped.length, 3); assert.strictEqual(res.popScore, Board.popScore(3));
  assert.strictEqual(b.cells[0][3], 0); assert.strictEqual(b.cells[0][5], 2);
});
test('真实发射轨迹：垂直发射落在最近的空位', () => {
  const b = Board.emptyBoard();
  for (let r = 0; r < 3; r++) for (let c = 0; c < Board.rowLen(b, r); c++) b.cells[r][c] = 2 + ((c + r * 2) % 3);
  const tr = Board.traceShot(b, Board.WIDTH / 2, 1 + Board.S3 * 18, 0);
  assert(tr.landing && tr.landing.r === 3, '应落在第 4 行');
  assert.strictEqual(Board.get(b, tr.landing.r, tr.landing.c), 0);
});
test('直线可达：被整排挡住的颜色不算，同色相邻有必消打点', () => {
  const oy = 1 + Board.S3 * 18;
  const b = Board.emptyBoard();
  for (let c = 0; c < Board.rowLen(b, 0); c++) b.cells[0][c] = 2; // 顶层蓝
  for (let c = 0; c < Board.rowLen(b, 1); c++) b.cells[1][c] = 1; // 第二行红
  const t = Board.straightTargets(b, Board.WIDTH / 2, oy);
  assert(t[1] && t[1].spots > 0, '红色应直线可达');
  assert(!t[2], '被整排挡住的蓝色不应直线可达');
  const pair = Board.emptyBoard();
  pair.cells[0][4] = 1; pair.cells[0][5] = 1;
  const tp = Board.straightTargets(pair, Board.WIDTH / 2, oy);
  assert(tp[1] && tp[1].spots > 0 && tp[1].pops > 0, '相邻两个同色应有必消打点');
});
test('不足 3 个不消除，泡泡留在棋盘上', () => {
  const b = Board.emptyBoard(); b.cells[0][0] = 1;
  const res = Board.resolveShot(b, 0, 1, 1);
  assert.strictEqual(res.popped.length, 0); assert(res.placed); assert.strictEqual(b.cells[0][1], 1);
});
test('悬空掉落', () => {
  const b = Board.emptyBoard();
  b.cells[0][4] = 1; b.cells[0][5] = 1; b.cells[1][5] = 3;
  const res = Board.resolveShot(b, 1, 4, 1);
  assert.strictEqual(res.popped.length, 3);
  assert.strictEqual(res.dropped.length, 1); assert.strictEqual(res.dropped[0].r, 1);
  assert.strictEqual(res.dropScore, Board.dropScore(1)); assert.strictEqual(Board.countBubbles(b), 0);
});
test('炸弹与彩虹泡泡（发射的特殊泡泡）', () => {
  const b = Board.generate(6, [1, 2, 3, 4], U.mulberry32(9), { specials: false });
  const land = Board.traceShot(b, Board.WIDTH / 2, 1 + Board.S3 * 18, 0).landing;
  const r1 = Board.resolveShot(Board.clone(b), land.r, land.c, 8);
  assert(r1.popped.length >= 3, '炸弹应消除周围一圈');
  const b2 = Board.clone(b), r2 = Board.resolveShot(b2, land.r, land.c, 7);
  assert(r2.rainbowColor >= 1 && r2.popped.length >= 3);
  assert.strictEqual(cnt(b2, r2.rainbowColor), 0);
});
test('下压保持蜂窝几何并补行（无尽模式同用）', () => {
  const pal = [1, 2, 3, 4, 5], b = Board.generate(5, pal, U.mulberry32(4), { specials: false, longRun: false });
  const old = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < Board.rowLen(b, r); c++) old.push({ r, c, v: b.cells[r][c], x: Board.cellCenter(b, r, c).x, y: Board.cellCenter(b, r, c).y });
  Board.pushRow(b, pal, U.mulberry32(5));
  assert.strictEqual(Board.lowestRow(b), 5);
  old.forEach((o) => { // 已有泡泡整体下移一行，横向位置不变，纵向多一行
    assert.strictEqual(b.cells[o.r + 1][o.c], o.v);
    const p = Board.cellCenter(b, o.r + 1, o.c);
    assert(Math.abs(p.x - o.x) < 1e-9 && Math.abs(p.y - o.y - Board.S3) < 1e-9);
  });
  for (let c = 0; c < Board.rowLen(b, 0); c++) assert(b.cells[0][c] > 0);
  assert(!Board.hasMatch(b));
});
test('50 关配置合法，且每关都有合法的奖励任务', () => {
  assert.strictEqual(Levels.LEVELS.length, 50);
  const TYPES = ['pop', 'drop', 'pocket', 'combo', 'gold'];
  Levels.LEVELS.forEach((lv, i) => {
    assert.strictEqual(lv.id, i + 1);
    assert(lv.rows >= 5 && lv.rows <= 9 && Board.DANGER_ROW - lv.rows >= 5, '第' + lv.id + '关行数应留出至少 5 行缓冲');
    assert(lv.colors >= 3 && lv.colors <= 6 && lv.palette.length === lv.colors);
    assert(lv.shots > 0 && lv.target > 0 && lv.target < lv.star2 && lv.star2 < lv.star3);
    assert(lv.gold >= 2, '第' + lv.id + '关至少 2 个金泡泡');
    assert(lv.quest && TYPES.includes(lv.quest.type) && lv.quest.need > 0, '第' + lv.id + '关任务');
    if (lv.quest.type === 'pocket') assert(lv.layout.slots && lv.layout.slots.length > 0, '口袋任务需要有口袋');
    if (lv.quest.type === 'gold') assert(lv.quest.need <= lv.gold, '金泡泡任务不能超过金泡泡数量');
    assert(typeof lv.questText === 'string' && lv.questText.length > 0);
    assert(typeof lv.tip === 'string' && lv.tip.length > 0);
  });
  assert(Levels.LEVELS.some((l) => l.layout.shape === 'pyramid'));
  assert(Levels.LEVELS.some((l) => l.layout.shape === 'hourglass'));
  assert(Levels.LEVELS.some((l) => l.layout.shape === 'columns'));
  assert(Levels.LEVELS.some((l) => l.layout.shape === 'arch'));
  assert(Levels.LEVELS.some((l) => l.layout.shape === 'steps'));
});
test('星级边界', () => {
  const lv = Levels.get(1);
  assert.strictEqual(Levels.starsFor(lv, lv.target - 1), 0); assert.strictEqual(Levels.starsFor(lv, lv.target), 1);
  assert.strictEqual(Levels.starsFor(lv, lv.star2 - 1), 1); assert.strictEqual(Levels.starsFor(lv, lv.star2), 2);
  assert.strictEqual(Levels.starsFor(lv, lv.star3 - 1), 2); assert.strictEqual(Levels.starsFor(lv, lv.star3), 3);
});
test('存档读写、旧存档补默认值、过关解锁、key 不变', () => {
  const mem = {}; const be = { getItem: (k) => mem[k], setItem: (k, v) => { mem[k] = v; } };
  let p = Store.load(be);
  assert.strictEqual(p.unlocked, 1); assert.strictEqual(p.stars.length, 50); assert(p.music && p.sfx);
  assert(Store.recordWin(p, 1, 3, 900) && p.unlocked === 2 && p.stars[0] === 3 && p.highScore === 900);
  Store.recordWin(p, 1, 1, 500); assert.strictEqual(p.stars[0], 3);
  Store.recordWin(p, 5, 2, 100); assert.strictEqual(p.unlocked, 2, '未解锁的关不能越级解锁');
  p.coins = 42; assert(Store.save(be, p)); assert.deepStrictEqual(Store.load(be), p);
  mem[CFG.STORAGE_KEY] = JSON.stringify({ unlocked: 7, coins: 99, stars: [3, 2] });
  const o = Store.load(be);
  assert.strictEqual(o.unlocked, 7); assert.strictEqual(o.coins, 99); assert.strictEqual(o.stars[1], 2);
  assert.strictEqual(o.stars.length, 50); assert.strictEqual(o.highScore, 0); assert.strictEqual(o.music, true);
  mem[CFG.STORAGE_KEY] = '{坏掉'; assert.strictEqual(Store.load(be).unlocked, 1);
  assert.strictEqual(CFG.STORAGE_KEY, 'farm-bubble-blast.progress.v1');
  assert.deepStrictEqual(Object.keys(Store.defaults()).sort(), ['coins', 'endlessBest', 'highScore', 'music', 'sfx', 'stars', 'unlocked']);
});
test('图片引用：30 张游戏资源路径一字不差，且无其他图片/音频引用', () => {
  const src = read('js/main.js');
  const bubbles = ['red', 'blue', 'yellow', 'green', 'purple', 'orange', 'rainbow', 'bomb'].map((k) => 'images/bubbles/' + k + '.webp');
  const ui = ['star', 'coin', 'lock', 'trophy', 'sound-on', 'sound-off', 'pause', 'play'].map((k) => 'images/ui/' + k + '.webp');
  const hero = ['cart-base', 'cannon', 'cow-hero'].map((k) => 'images/ui/' + k + '.webp');
  const bg = ['images/bg/bg-main.webp'];
  const animals = ['chicken', 'duck', 'sheep', 'cow-small', 'horse', 'pig'].map((k) => 'images/ui/' + k + '.webp');
  const farm = ['house', 'tree', 'fence', 'haystack'].map((k) => 'images/ui/' + k + '.webp');
  bubbles.concat(ui, hero, bg, animals, farm).forEach((p) => assert(src.includes("'" + p + "'"), '缺少引用 ' + p));
  const all = [];
  fs.readdirSync(path.join(__dirname, '../js')).forEach((f) => { (read('js/' + f).match(/['"`][^'"`\n]*\.(png|jpg|jpeg|gif|webp|svg|mp3|wav|ogg|m4a|aac)['"`]/gi) || []).forEach((m) => all.push(m)); });
  assert.strictEqual(all.length, 30, '图片/音频引用应恰好 30 处：' + all.join(','));
  assert(src.includes('onerror') && src.includes('drawBubbleFallback') && src.includes('drawUIFallback'));
});
test('界面文字走双语表（中英）', () => {
  const src = read('js/main.js'), re = /(?:txt|button|toast)\(\s*'([^']*)'|fx\.text\([^,]+,[^,]+,\s*'([^']*)'/g;
  let m, direct = [];
  while ((m = re.exec(src))) { const s = m[1] !== undefined ? m[1] : m[2]; direct.push(s); }
  // 直接传给界面函数的字符串只能是数字/符号（如 '+710' 的 '+'），不得含中英文
  direct.forEach((s) => assert(!/[\u4e00-\u9fffA-Za-z]/.test(s), '界面文字未走双语表：' + s));
  // 中英文表键一致
  const I18N = require('../js/i18n');
  const zhKeys = Object.keys(I18N.STR.zh).sort(), enKeys = Object.keys(I18N.STR.en).sort();
  assert.deepStrictEqual(enKeys, zhKeys, '中英文表键不一致');
  // 中文表不含英文字母（沿用原“界面文字无英文”意图，限定中文侧）
  zhKeys.forEach((k) => { const s = I18N.STR.zh[k]; assert(!/[A-Za-z]/.test(s), '中文表含英文：' + k + '=' + s); });
  // 英文表每条都有内容
  enKeys.forEach((k) => { const s = I18N.STR.en[k]; assert(typeof s === 'string' && s.length > 0, '英文表缺：' + k); });
  Levels.TIERS.forEach((t) => assert(!/[A-Za-z]/.test(t.name)));
  assert(!/[A-Za-z]/.test(CFG.GAME_NAME));
});

/* ===== 第 2 版新增 ===== */
test('下压：每次只加一行，碰到底线判失败', () => {
  const pal = [1, 2, 3], b = Board.generate(5, pal, U.mulberry32(8), { specials: false });
  const rows0 = Board.lowestRow(b);
  Board.pushRow(b, pal, U.mulberry32(1));
  assert.strictEqual(Board.lowestRow(b), rows0 + 1);
  assert(!Board.isLost(b));
  const e = Board.emptyBoard(); e.cells[Board.DANGER_ROW - 1][2] = 1;
  assert(!Board.isLost(e), '第 13 行还安全');
  Board.pushRow(e, pal, U.mulberry32(2));
  assert(Board.isLost(e), '泡泡被推到底线应判失败');
  const f = Board.emptyBoard(); f.cells[Board.DANGER_ROW][0] = 1; assert(Board.isLost(f));
  Board.pushRow(f, pal, U.mulberry32(3)); assert.strictEqual(Board.hasMatch(f), false);
});
test('长时间下压：口袋跟着下移，滚出棋盘后自动移除（不再越界）', () => {
  const lv = Levels.get(45);
  assert(lv.layout.slots && lv.layout.slots.length > 0, '第 45 关应带窄缝口袋');
  const b = Levels.makeBoard(lv);
  assert(b.pocket.length > 0, '开局应有口袋');
  for (let i = 0; i < Board.MAX_ROWS + 5; i++) {
    Board.pushRow(b, lv.palette, U.mulberry32(i + 1));
    assert.strictEqual(b.cells.length, Board.MAX_ROWS);
    b.pocket.forEach((p) => {
      assert(p.r >= 0 && p.r < Board.MAX_ROWS, '口袋行越界：' + p.r);
      assert(b.cells[p.r] && b.cells[p.r][p.c] !== undefined, '口袋单元格越界');
    });
  }
  assert.strictEqual(b.pocket.length, 0, '滚到底部的口袋应全部移除');
});
test('下压节奏：第 1 关首次 60 秒、之后 45 秒；逐档加速、神话最快；无尽 40 秒', () => {
  const l1 = Levels.get(1); assert.strictEqual(l1.pushFirst, 60); assert.strictEqual(l1.pushInterval, 45);
  let prev = Infinity, prevTier = -1;
  Levels.LEVELS.forEach((lv) => {
    assert(lv.pushInterval >= 5, '第' + lv.id + '关间隔过短：' + lv.pushInterval);
    assert(lv.pushInterval <= prev, '第' + lv.id + '关不应比上一关慢');
    if (lv.tier !== prevTier) {
      if (prevTier >= 0) assert(lv.pushInterval < prev, '第' + lv.tierName + '档应比上一档更快');
      prevTier = lv.tier;
    }
    assert.strictEqual(lv.pushFirst, lv.pushInterval + 15, '第' + lv.id + '关首行下压应为间隔+15 秒');
    prev = lv.pushInterval;
  });
  assert.strictEqual(Levels.get(1).pushInterval, 45, '入门档应为 45 秒');
  assert(Levels.get(50).pushInterval >= 1);
  assert(Levels.get(50).pushInterval < Levels.get(45).pushInterval, '神话档应比传奇更快');
  assert(Levels.get(50).pushInterval < Levels.get(26).pushInterval, '神话档应最快');
  assert(Levels.get(26).pushInterval < Levels.get(1).pushInterval);
  const e = Levels.endless(); assert.strictEqual(e.pushInterval, 40); assert.strictEqual(e.pushFirst, 40);
  assert.strictEqual(Board.hasMatch(Levels.makeBoard(e)), false);
});
test('开发模式：开启后 50 关全部可进，关闭后恢复解锁规则', () => {
  const p = Store.defaults();
  for (let id = 1; id <= 50; id++) assert.strictEqual(Store.isUnlocked(p, id, true), true);
  assert.strictEqual(Store.isUnlocked(p, 1, false), true);
  for (let id = 2; id <= 50; id++) assert.strictEqual(Store.isUnlocked(p, id, false), false);
  // 开发模式下通关高关：星星照常记录，但不越级解锁
  Store.recordWin(p, 50, 3, 9000); assert.strictEqual(p.stars[49], 3); assert.strictEqual(p.unlocked, 1);
});
test('第 1–2 关只用红蓝黄；后续按 绿→紫→橙 顺序加色', () => {
  [1, 2].forEach((id) => {
    const lv = Levels.get(id); assert.deepStrictEqual(lv.palette, [1, 2, 3]);
    for (let k = 0; k < 20; k++) {
      const b = Board.generate(lv.rows, lv.palette, U.mulberry32(k + id), lv.layout);
      Board.colorsPresent(b).forEach((c) => assert([1, 2, 3].includes(c)));
    }
    Board.colorsPresent(Levels.makeBoard(lv)).forEach((c) => assert([1, 2, 3].includes(c)));
  });
  Levels.LEVELS.forEach((lv) => assert.deepStrictEqual(lv.palette, [1, 2, 3, 4, 5, 6].slice(0, lv.colors)));
  assert(Levels.LEVELS.every((lv, i) => i === 0 || lv.colors >= Levels.LEVELS[i - 1].colors));
  const firstWith = (k) => Levels.LEVELS.find((lv) => lv.colors === k).id;
  assert(firstWith(4) < firstWith(5) && firstWith(5) < firstWith(6));
});
test('避免相近色（蓝青、青绿、蓝紫、黄绿等）大面积扎堆', () => {
  const SIM = { 6: [2, 4], 3: [4], 4: [3, 6], 2: [5, 6], 5: [2] }; // 与 board.js 同步：6 号色已是青色，近似关系为蓝-青、青-绿
  [13, 18, 24, 30].forEach((id) => {
    const lv = Levels.get(id); let pairs = 0, sim = 0;
    for (let k = 0; k < 10; k++) {
      const b = Board.generate(lv.rows, lv.palette, U.mulberry32(k + 3), { specials: false, longRun: false });
      for (let r = 0; r < Board.MAX_ROWS; r++) for (let c = 0; c < Board.rowLen(b, r); c++) {
        const v = b.cells[r][c]; if (!Board.isColor(v)) continue;
        Board.neighbors(b, r, c).forEach(([nr, nc]) => { const w = b.cells[nr][nc]; if (!Board.isColor(w)) return; pairs++; if ((SIM[v] || []).includes(w)) sim++; });
      }
    }
    assert(sim / pairs < 0.05, '第' + id + '关相近色相邻比例过高 ' + (sim / pairs).toFixed(3));
  });
});
test('特殊泡泡门槛：4 连给炸弹、5 连及以上给彩虹', () => {
  assert.strictEqual(CFG.REWARD.bombMin, 4); assert.strictEqual(CFG.REWARD.rainbowMin, 5);
  const mk = (k) => { const b = Board.emptyBoard(); for (let c = 0; c < k; c++) b.cells[0][c] = 1; return Board.resolveShot(b, 0, k, 1); };
  assert.strictEqual(mk(2).reward, null); assert.strictEqual(mk(3).reward, 'bomb');
  assert.strictEqual(mk(4).reward, 'rainbow'); assert.strictEqual(mk(6).reward, 'rainbow');
  const three = Board.emptyBoard(); three.cells[0][0] = 1; three.cells[0][1] = 1;
  assert.strictEqual(Board.resolveShot(three, 0, 2, 1).reward, null, '3 连没有奖励');
});
test('每关开局送 1 个炸弹 + 1 个彩虹泡泡，被相邻命中时触发', () => {
  Levels.LEVELS.forEach((lv) => { const b = Levels.makeBoard(lv); assert.strictEqual(cnt(b, 8), 1, '第' + lv.id + '关炸弹'); assert.strictEqual(cnt(b, 7), 1, '第' + lv.id + '关彩虹'); });
  // 棋盘里的炸弹：相邻落点触发，爆炸范围内的泡泡被清掉
  const b = Board.emptyBoard();
  for (let r = 0; r < 4; r++) for (let c = 0; c < Board.rowLen(b, r); c++) b.cells[r][c] = 2 + ((c + r) % 3);
  b.cells[1][5] = 8; b.cells[2][5] = 0;
  const res = Board.resolveShot(b, 2, 5, 1);
  assert(res.triggers.includes('bomb')); assert(res.popped.length >= 6, '炸弹应炸掉一圈'); assert.strictEqual(b.cells[1][5], 0);
  // 棋盘里的彩虹：相邻命中后清除该颜色的全部泡泡
  const b2 = Board.emptyBoard();
  for (let r = 0; r < 3; r++) for (let c = 0; c < Board.rowLen(b2, r); c++) b2.cells[r][c] = 2 + ((c + r * 2) % 3);
  b2.cells[1][4] = 7; b2.cells[2][4] = 0;
  const before = cnt(b2, 4);
  const r2 = Board.resolveShot(b2, 2, 4, 4);
  assert(r2.triggers.includes('rainbow')); assert.strictEqual(cnt(b2, 4), 0, '该颜色应全部消除'); assert(before >= 3);
});
test('连消倍率 ×2…×8、连锁、口袋双倍，金泡泡加分不参与倍率', () => {
  const base = { popped: [1], score: 100, chains: 0, pocketHit: false };
  assert.strictEqual(Board.shotGain(base, 1).gain, 100); assert.strictEqual(Board.shotGain(base, 2).gain, 200);
  assert.strictEqual(Board.shotGain(base, 3).gain, 300); assert.strictEqual(Board.shotGain(base, 9).gain, 800);
  const gold = { popped: [1, 9], score: 400, goldBonus: 300, chains: 0, pocketHit: false };
  assert.strictEqual(Board.shotGain(gold, 1).gain, 400, '金泡泡固定加 300');
  assert.strictEqual(Board.shotGain(gold, 3).gain, 600, '只有消除分参与倍率');
  assert.strictEqual(Board.shotGain(Object.assign({}, gold, { pocketHit: true }), 3).gain, 900);
  assert.strictEqual(Board.shotGain({ popped: [], score: 0, chains: 0 }, 3).gain, 0);
  assert.strictEqual(Board.shotGain(Object.assign({}, base, { pocketHit: true }), 1).gain, 200);
  assert.strictEqual(Board.shotGain(Object.assign({}, base, { chains: 1 }), 1).mult, 2);
  // 真实连锁：消除后掉落的泡泡里本身有同色三连
  const b = Board.emptyBoard();
  b.cells[0][4] = 1; b.cells[0][5] = 1; b.cells[1][5] = 2; b.cells[2][5] = 2; b.cells[2][6] = 2;
  const res = Board.resolveShot(b, 1, 4, 1);
  assert.strictEqual(res.dropped.length, 3); assert.strictEqual(res.chains, 1); assert(res.chainBonus > 0);
  assert(Board.shotGain(res, 1).mult >= 2);
});
test('难打位置：口袋、窄缝、空洞、悬空桥；打中口袋给双倍', () => {
  const lv = Levels.get(13), b = Levels.makeBoard(lv);
  assert(b.pocket.length >= 2, '第 13 关应有口袋');
  const a = b.pocket[0], c2 = b.pocket[1], X = b.cells[a.r][a.c];
  assert(Board.isColor(X) && b.cells[c2.r][c2.c] === X && Board.flood(b, a.r, a.c).length === 2, '口袋是被围住的 2 个同色球');
  // 口袋正下方一格是空的（窄缝尽头），从那里射入同色球可 3 连命中
  const slotCell = Board.neighbors(b, a.r, a.c).find(([r, c]) => !b.cells[r][c] && r > a.r);
  assert(slotCell, '口袋下方应有窄缝入口');
  const bb = Board.clone(b), res = Board.resolveShot(bb, slotCell[0], slotCell[1], X);
  assert(res.pocketHit && res.popped.length >= 3);
  const flat = res.goldBonus || 0;
  assert.strictEqual(Board.shotGain(res, 1).gain, (res.score - flat) * Math.min(CFG.COMBO_MAX, 1 + res.chains) * 2 + flat);
  // 各档特征：第 1 关平整，2–10 有形状/空洞，11+ 口袋，16+ 悬空桥
  assert.deepStrictEqual(Levels.get(1).layout, {}); assert(Levels.get(8).layout.holes > 0 && !Levels.get(8).layout.slots);
  assert(Levels.get(14).layout.slots.length >= 1); assert(Levels.get(19).layout.bridge); assert(Levels.get(28).layout.slots.length === 2);
  assert.strictEqual(Levels.get(1).tier, 0);
  assert(Levels.LEVELS.filter((x) => x.layout.slots).every((x) => x.gold >= 2));
  // 难打但打得到：从发射点扫描角度（含反弹），每个有口袋的关卡都至少有一个角度能把同色球射进口袋并命中
  Levels.LEVELS.filter((x) => x.layout.slots).forEach((x) => {
    const bd = Levels.makeBoard(x), ox = Board.WIDTH / 2, oy = 1 + Board.S3 * 19;
    const colors = Array.from(new Set(bd.pocket.map((p) => bd.cells[p.r][p.c])));
    let hit = false;
    for (let deg = -80; deg <= 80 && !hit; deg += 0.5) {
      const tr = Board.traceShot(bd, ox, oy, deg * Math.PI / 180);
      if (!tr.landing) continue;
      colors.forEach((X) => { const b2 = Board.clone(bd); if (Board.resolveShot(b2, tr.landing.r, tr.landing.c, X).pocketHit) hit = true; });
    }
    assert(hit, '第' + x.id + '关口袋应能被打中');
  });
});
test('瞄准线反弹：默认 2 次，延长道具 4 次', () => {
  assert.strictEqual(CFG.AIM_BOUNCES.normal, 2); assert.strictEqual(CFG.AIM_BOUNCES.boosted, 4);
  const b = Board.emptyBoard(), ox = Board.WIDTH / 2, oy = 1 + Board.S3 * 18;
  const tr = Board.traceShot(b, ox, oy, 1.3, { maxBounces: 2 });
  assert.strictEqual(tr.bounces, 3, '第 3 次反弹时截断（即显示 2 次反弹）');
  const tr4 = Board.traceShot(b, ox, oy, 1.3, { maxBounces: 4 });
  assert(tr4.bounces > tr.bounces && tr4.points.length > tr.points.length);
});
test('10 档难度：颜色、行数、目标分逐档上升；档名与颜色齐全', () => {
  assert.deepStrictEqual(Levels.TIERS.map((t) => t.name),
    ['入门', '简单', '中等', '较难', '困难', '挑战', '高手', '大师', '传奇', '神话']);
  assert.strictEqual(new Set(Levels.TIERS.map((t) => t.color)).size, 10);
  const tierAvg = (t, f) => { const xs = Levels.LEVELS.filter((l) => l.tier === t).map(f); return xs.reduce((a, b) => a + b, 0) / xs.length; };
  for (let t = 1; t < Levels.TIERS.length; t++) {
    assert(tierAvg(t, (l) => l.colors) >= tierAvg(t - 1, (l) => l.colors), '颜色数档' + t);
    assert(tierAvg(t, (l) => l.rows) >= tierAvg(t - 1, (l) => l.rows), '行数档' + t);
    assert(tierAvg(t, (l) => l.shots / l.total) <= tierAvg(t - 1, (l) => l.shots / l.total) + 1e-9, '步数越往后越紧 档' + t);
  }
  // 目标分整体上抬：最后 5 关明显高于前 5 关，且第 5 档高于第 1 档
  assert(tierAvg(0, (l) => l.target) < tierAvg(4, (l) => l.target), '中期目标分应更高');
  assert(tierAvg(4, (l) => l.target) < tierAvg(9, (l) => l.target), '后期目标分应更高');
  assert(tierAvg(9, (l) => l.target) > tierAvg(0, (l) => l.target) * 1.8);
  Levels.LEVELS.forEach((l) => assert.strictEqual(l.tier, Math.floor((l.id - 1) / 5)));
  assert(Levels.get(50).colors === 6 && Levels.get(50).rows === 9 && Levels.get(1).colors === 3 && Levels.get(1).rows === 5);
});
test('AI 试玩：入门档稳过、神话档明显更难；每关至少能打 2 发；下压失败率受控', () => {
  const rate = {}; let lost = 0, plays = 0, minUsed = 999;
  Levels.LEVELS.forEach((lv) => {
    let ok = 0, used = 0;
    for (let o = 0; o < 8; o++) {
      const r = playLevel(lv, o); plays++; if (r.lost) lost++; if (r.score >= lv.target) ok++;
      used += r.used;
    }
    rate[lv.id] = ok / 8;
    minUsed = Math.min(minUsed, used / 8);
    assert(used / 8 >= 2, '第' + lv.id + '关平均只用了 ' + (used / 8).toFixed(1) + ' 发就结束，太短');
  });
  const avg = (a, b) => { let s = 0, c = 0; for (let i = a; i <= b; i++) { s += rate[i]; c++; } return s / c; };
  // 目标分由 TARGET_COEF 手工调，测试只做结构性校验，不锁死具体目标
  assert(avg(1, 5) >= 0.5, '入门档应基本能过');
  assert(avg(46, 50) <= avg(1, 5), '神话档不应比入门档更容易');
  assert(lost / plays <= 0.1, '下压失败比例过高：' + lost + '/' + plays);
  const tiers = [];
  for (let t = 0; t < 10; t++) tiers.push(avg(t * 5 + 1, t * 5 + 5).toFixed(2));
  console.log('  AI 最少平均发射 ' + minUsed.toFixed(1) + ' 发；各档达标率 ' + tiers.join(' '));
});
test('金泡泡：贴着打、被炸、跟着掉落都能收集，并额外加分', () => {
  assert(Board.GOLD === 9 && CFG.GOLD.bonus === 300);
  // 贴着打：金泡泡是落点的邻居
  const b = Board.emptyBoard();
  b.cells[0][0] = 2; b.cells[0][1] = 2; b.cells[0][3] = Board.GOLD;
  const res = Board.resolveShot(b, 0, 2, 2);
  assert(res.triggers.includes('gold')); assert.strictEqual(res.gold, 1);
  assert.strictEqual(res.goldBonus, CFG.GOLD.bonus); assert.strictEqual(b.cells[0][3], 0);
  assert.strictEqual(res.popped.length, 4);
  // 被炸弹炸到
  const b2 = Board.emptyBoard(); b2.cells[1][5] = Board.GOLD; b2.cells[3][5] = 1;
  const r2 = Board.resolveShot(b2, 1, 6, 8);
  assert.strictEqual(r2.gold, 1); assert.strictEqual(cnt(b2, Board.GOLD), 0);
  // 跟着掉落
  const b3 = Board.emptyBoard();
  b3.cells[0][1] = 1; b3.cells[0][2] = 1; b3.cells[1][2] = 1; b3.cells[2][2] = Board.GOLD;
  const r3 = Board.resolveShot(b3, 0, 3, 1);
  assert.strictEqual(r3.gold, 1); assert(r3.dropped.some((p) => p.v === Board.GOLD));
  assert.strictEqual(r3.goldBonus, CFG.GOLD.bonus);
});
test('形状布局：金字塔/沙漏/拱门/竖井/阶梯都出现在关卡里，裁形后不残留悬空块', () => {
  const SHAPES = ['pyramid', 'hourglass', 'arch', 'columns', 'steps'];
  const used = new Set(Levels.LEVELS.map((l) => l.layout.shape).filter(Boolean));
  SHAPES.forEach((sh) => assert(used.has(sh), '缺少形状 ' + sh));
  SHAPES.forEach((sh) => {
    for (let k = 0; k < 6; k++) {
      const b = Board.generate(9, [1, 2, 3, 4, 5, 6], U.mulberry32(120 + k), { shape: sh, gold: 2, longRun: false });
      assert(!Board.hasMatch(b), sh + ' 不应开局三连');
      assert.strictEqual(Board.findFloating(b).length, 0, sh + ' 不应有悬空泡泡');
      assert(Board.countBubbles(b) >= 20, sh + ' 泡泡太少');
    }
  });
  const p = Board.generate(9, [1, 2, 3, 4, 5], U.mulberry32(7), { shape: 'pyramid', specials: false, longRun: false });
  const width = (b, r) => { let n = 0; for (let c = 0; c < Board.rowLen(b, r); c++) if (b.cells[r][c]) n++; return n; };
  assert(width(p, 0) > width(p, 8), '金字塔应越往下越窄');
});
test('奖励任务：五种类型都有，口袋任务只出现在有口袋的关，文案无英文', () => {
  const seen = {};
  Levels.LEVELS.forEach((lv) => {
    seen[lv.quest.type] = (seen[lv.quest.type] || 0) + 1;
    assert(lv.questText.includes(String(lv.quest.need)), '任务文案应包含目标数量');
    if (lv.quest.type === 'pocket') assert(lv.layout.slots && lv.layout.slots.length > 0);
    if (lv.quest.type === 'gold') assert(lv.quest.need <= lv.gold);
    assert(!/[A-Za-z]/.test(lv.questText + lv.tip), '任务/提示文案不应含英文');
  });
  ['pop', 'drop', 'pocket', 'combo', 'gold'].forEach((t) => assert(seen[t] > 0, '缺少任务类型 ' + t));
  assert.strictEqual(Levels.questText(null), '');
  assert.strictEqual(CFG.QUEST.coins, 25);
});
test('狂热与金泡泡奖励配置：连消 3 次进入狂热，瞄准线 4 次反弹，金泡泡返还 1 发', () => {
  assert.strictEqual(CFG.FEVER.combo, 3);
  assert(CFG.FEVER.mult > 1 && CFG.FEVER.mult < 2);
  assert.strictEqual(CFG.AIM_BOUNCES.boosted, 4);
  assert.strictEqual(CFG.GOLD.shots, 1);
  assert(CFG.GOLD.extraFromTier >= 1 && CFG.GOLD.extraFromTier < Levels.TIERS.length);
});
test('音频：无 Web Audio 环境静默不报错，且不引用音频文件', () => {
  Audio.setEnabled(true, true);
  ['shoot', 'stick', 'pop', 'drop', 'bomb', 'rainbow', 'combo', 'gold', 'fever', 'quest', 'win', 'lose', 'warn', 'push', 'click', '不存在'].forEach((k) => Audio.play(k, 3));
  Audio.playMusic(); Audio.stopMusic(); Audio.unlock(); Audio.vibrate(); Audio.setEnabled(false, false);
  assert(read('js/audio.js').includes('createWebAudioContext'));
});

console.log('共 ' + n + ' 组测试');
console.log('HEADLESS_OK');
