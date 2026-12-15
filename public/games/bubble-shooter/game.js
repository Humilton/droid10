'use strict';
(function(){
// ---------- i18n: full table from brief Appendix D (+ toast.shareCopied) ----------
var LANG='en';try{LANG=localStorage.getItem('playmini_lang')==='zh'?'zh':'en'}catch(e){}
var STR={
zh:{'dev.on':'开发模式已开启：全部关卡可进','dev.off':'开发模式已关闭','dev.label':'开发模式','dev.toggle':'开发模式：{0}','dev.onShort':'开','dev.offShort':'关','splash.start':'开始游戏','map.endless':'无尽模式',
'shape.pyramid':'金字塔','shape.hourglass':'沙漏','shape.arch':'拱门','shape.columns':'竖井','shape.steps':'阶梯','feat.holes':'空洞{0}','feat.slots':'窄缝口袋×{0}','feat.bridge':'悬空桥','feat.plain':'平整泡泡墙','list.sep':'、',
'level':'第{0}关','intro.target':'目标分','intro.bubbles':'泡泡','intro.bubblesCount':'{0} 个','intro.colors':'颜色','intro.colorsCount':'{0} 种','intro.push':'下压','intro.pushEvery':'每 {0} 秒一行','intro.feature':'特色','intro.quest':'任务','intro.none':'无',
'invite.withScore':'好友邀请：对方拿了 {0} 分，来挑战一下！','invite.noScore':'好友邀请，来挑战一下！','btn.accept':'接受挑战','btn.start':'开始','btn.back':'返回',
'toast.locked':'先通关上一关','toast.noShot':'这里打不出去','toast.aimFever':'狂热期间瞄准线已经延长','toast.aimExtended':'瞄准线已延长','toast.feverSoon':'再连一发就进入狂热！','toast.invite':'好友邀请：第{0}关','toast.inviteScore':'好友邀请：第{0}关（对方拿了 {1} 分）','toast.shareUnsupported':'当前微信版本不支持主动分享，请点右上角菜单','toast.shareCopied':'分享链接已复制',
'fx.questDone':'任务达成！','fx.questCoins':'过关额外 +{0} 金币','fx.fever':'狂热模式！','fx.feverSub':'瞄准线延长，得分再提升','fx.feverBonus':'狂热加成 +{0}','fx.gold':'金泡泡 +{0}！','fx.refund':'返还 {0} 发 + 炸弹泡泡','fx.bomb':'炸弹爆炸！','fx.rainbow':'彩虹消除！','fx.combo':'连消×{0}！','fx.chain':'连锁×{0}！','fx.pocket':'命中口袋！双倍！','fx.big':'大消除！','fx.rewardRainbow':'获得彩虹泡泡！','fx.rewardBomb':'获得炸弹泡泡！','fx.drop':'掉落+{0}','fx.refill':'补充三排泡泡！','fx.push3':'三排泡泡下压！','fx.push1':'泡泡下压！',
'shooter.next':'下一个','shooter.aim':'延长','shooter.swap':'换球','hud.endless':'无尽','hud.quest':'任务 {0}/{1}','hud.score':'分数 {0}','hud.fever':'狂热','hud.best':'最佳 {0}','hud.target':'目标 {0}','hud.bubbles':'泡泡','hud.unlimited':'不限',
'pause.title':'暂停','pause.resume':'继续','pause.replay':'重玩','pause.toMap':'回地图','pause.music':'音乐：','pause.sfx':'音效：','pause.share':'分享给好友',
'result.over':'游戏结束','result.win':'过关啦！','result.lose':'挑战失败','result.score':'得分 {0}','result.bonus':'剩余泡泡奖励 +{0}','result.best':'最佳纪录 {0}','result.retryTarget':'目标 {0}，再试一次吧','result.newBest':'新纪录！','result.coins':'金币 +{0}','result.coinsQuest':'（任务达成）','result.next':'下一关','result.retry':'重试','result.share':'分享',
'tier.0':'入门','tier.1':'简单','tier.2':'中等','tier.3':'较难','tier.4':'困难','tier.5':'挑战','tier.6':'高手','tier.7':'大师','tier.8':'传奇','tier.9':'神话','tier.endless':'无尽',
'quest.pocket':'命中窄缝口袋 {0} 次','quest.drop':'让 {0} 个泡泡掉落','quest.combo':'达成连消 ×{0}','quest.gold':'收集 {0} 个金泡泡','quest.pop':'累计消除 {0} 个泡泡',
'tip.slotsBridge':'窄缝口袋得分双倍，打断悬空桥能让整片掉落','tip.slots':'把同色球射进窄缝口袋，得分双倍','tip.bridge':'打断悬空桥的支撑，下方整片一起掉落','tip.columns':'顺着竖井把球打到深处','tip.arch':'拱门两侧是薄弱点，从下方掏空最快','tip.hourglass':'从细颈处打穿，上下两片会分开','tip.pyramid':'越往下越窄，从底部掏空更容易','tip.steps':'沿着阶梯掏，别让上层卡太久','tip.default':'保持连消不断线，倍率最高 ×8',
'share.friendTitle':'农场泡泡大战：三连消泡泡，来一局？','share.timelineTitle':'农场泡泡大战：一炮三连，越消越上瘾','share.endless':'无尽模式我打了 {0} 分，你能超过吗？','share.win':'我通关第 {0} 关拿了 {1} 分，来挑战一下？','share.over':'第 {0} 关就差一点，帮我一起消泡泡！','share.playing':'我在第 {0} 关拿了 {1} 分，来挑战一下？','share.level':'我在第 {0} 关，一起来消泡泡？','share.best':'我最高打到 {0} 分，你能超过吗？'},
en:{'dev.on':'Dev mode on: all levels unlocked','dev.off':'Dev mode off','dev.label':'Dev mode','dev.toggle':'Dev mode: {0}','dev.onShort':'On','dev.offShort':'Off','splash.start':'Start Game','map.endless':'Endless Mode',
'shape.pyramid':'Pyramid','shape.hourglass':'Hourglass','shape.arch':'Arch','shape.columns':'Shaft','shape.steps':'Steps','feat.holes':'Holes ×{0}','feat.slots':'Pocket ×{0}','feat.bridge':'Hanging bridge','feat.plain':'Flat bubble wall','list.sep':', ',
'level':'Level {0}','intro.target':'Target','intro.bubbles':'Bubbles','intro.bubblesCount':'{0}','intro.colors':'Colors','intro.colorsCount':'{0}','intro.push':'Push','intro.pushEvery':'1 row / {0}s','intro.feature':'Layout','intro.quest':'Quest','intro.none':'None',
'invite.withScore':'Friend invite: they scored {0} — beat them!','invite.noScore':'Friend invite — come play!','btn.accept':'Accept','btn.start':'Start','btn.back':'Back',
'toast.locked':'Clear the previous level first','toast.noShot':"Can't shoot here",'toast.aimFever':'Aim line is already extended in Fever','toast.aimExtended':'Aim line extended','toast.feverSoon':'One more combo for Fever!','toast.invite':'Friend invite: Level {0}','toast.inviteScore':'Friend invite: Level {0} · {1} pts','toast.shareUnsupported':'Sharing is not supported here','toast.shareCopied':'Share link copied',
'fx.questDone':'Quest complete!','fx.questCoins':'Level bonus +{0} coins','fx.fever':'FEVER MODE!','fx.feverSub':'Longer aim line, higher scores','fx.feverBonus':'Fever bonus +{0}','fx.gold':'Gold bubble +{0}!','fx.refund':'+{0} shots + bomb bubble','fx.bomb':'Bomb blast!','fx.rainbow':'Rainbow clear!','fx.combo':'Combo ×{0}!','fx.chain':'Chain ×{0}!','fx.pocket':'Pocket hit! Double!','fx.big':'Big clear!','fx.rewardRainbow':'Got a rainbow bubble!','fx.rewardBomb':'Got a bomb bubble!','fx.drop':'Drop +{0}','fx.refill':'Refilled 3 rows!','fx.push3':'3 rows pushed down!','fx.push1':'Bubbles pushed down!',
'shooter.next':'Next','shooter.aim':'Extend','shooter.swap':'Swap','hud.endless':'Endless','hud.quest':'Quest {0}/{1}','hud.score':'Score {0}','hud.fever':'FEVER','hud.best':'Best {0}','hud.target':'Target {0}','hud.bubbles':'Bubbles','hud.unlimited':'∞',
'pause.title':'Paused','pause.resume':'Resume','pause.replay':'Replay','pause.toMap':'Back to Map','pause.music':'Music: ','pause.sfx':'Sound: ','pause.share':'Share',
'result.over':'Game Over','result.win':'Level Clear!','result.lose':'Failed','result.score':'Score {0}','result.bonus':'Leftover bonus +{0}','result.best':'Best {0}','result.retryTarget':'Target {0} — try again!','result.newBest':'New best!','result.coins':'Coins +{0}','result.coinsQuest':' (quest done)','result.next':'Next Level','result.retry':'Retry','result.share':'Share',
'tier.0':'Rookie','tier.1':'Easy','tier.2':'Medium','tier.3':'Tricky','tier.4':'Hard','tier.5':'Elite','tier.6':'Expert','tier.7':'Master','tier.8':'Legend','tier.9':'Mythic','tier.endless':'Endless',
'quest.pocket':'Hit the pocket ×{0}','quest.drop':'Drop {0} bubbles','quest.combo':'Reach combo ×{0}','quest.gold':'Collect {0} gold bubbles','quest.pop':'Pop {0} bubbles total',
'tip.slotsBridge':'Pocket hits score double; break the bridge to drop the whole patch','tip.slots':'Shoot matching bubbles into the pocket for double points','tip.bridge':'Break the bridge supports to drop everything below','tip.columns':'Shoot deep down the shaft','tip.arch':'The arch sides are weak — clear from below','tip.hourglass':'Break through the narrow neck to split it in two','tip.pyramid':'It narrows downward — clear from the bottom','tip.steps':'Work along the steps; don’t let the top stall','tip.default':'Keep the combo going — up to ×8',
'share.friendTitle':'Farm Bubble Blast: pop 3 in a row — come play?','share.timelineTitle':'Farm Bubble Blast: one shot, triple pop — addictive!','share.endless':'I scored {0} in Endless Mode — can you beat it?','share.win':'I cleared Level {0} with {1} points — challenge me?','share.over':'So close on Level {0} — help me pop bubbles!','share.playing':'I’m on Level {0} with {1} points — come play?','share.level':'I’m on Level {0} — come pop bubbles with me?','share.best':'My best is {0} — can you beat it?'}};
function t(k){var d=STR[LANG]||STR.en,v=d[k];if(v!==undefined)return v;if(STR.zh[k]!==undefined)return STR.zh[k];return k}
function tf(k){var s=t(k);for(var i=1;i<arguments.length;i++)s=s.split('{'+(i-1)+'}').join(String(arguments[i]));return s}
document.title=LANG==='zh'?'农场泡泡大战 – PlayMini':'Farm Bubble Blast – PlayMini';
document.documentElement.lang=LANG==='zh'?'zh':'en';
document.getElementById('backLink').textContent=LANG==='zh'?'‹ 所有游戏':'‹ All games';

// ---------- config (config.js constants) ----------
var CFG={LEVEL_COUNT:50,STORAGE_KEY:'farm-bubble-blast.progress.v1',DEV_KEY:'farm-bubble-blast.dev.v1',
 SCORE:{pop:10,popExtra:10,drop:20,dropBonus:10,comboStep:10,shotLeft:30},ITEMS:{aim:2,swap:2},SHOTS_LOW:6,BOARD:{COLS:12,MAX_ROWS:16,DANGER_ROW:14},
 REWARD:{bombMin:4,rainbowMin:5},AIM_BOUNCES:{normal:2,boosted:4},COMBO_MAX:8,FEVER:{combo:3,mult:1.25},QUEST:{coins:25},
 GOLD:{bonus:300,shots:1,minCount:2,extraFromTier:4},PUSH:{endless:40},BOMB_RADIUS:3.7,ENDLESS:{rows:5,colors:5}};
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// ---------- board.js / storage.js ported verbatim ----------
var Board=(function(){
// 泡泡墙纯逻辑（不依赖 wx）
// 坐标：棋盘单位里泡泡半径 = 1。每行存 12 格，奇偶行由 b.shift 决定：
// 偶数行 12 格，奇数行 11 格并右移半格（蜂窝排列）。下压一行时 shift 翻转，已有泡泡几何位置不变。
// 格子值：0 空，1-6 普通色，7 彩虹，8 炸弹，9 金泡泡（贴着打或炸掉即可收集）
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

return {
  COLS, MAX_ROWS, DANGER_ROW, WIDTH, S3, GOLD, par, rowLen, inRange, cellCenter, emptyBoard, clone, get, neighbors,
  flood, findFloating, countBubbles, lowestRow, colorsPresent, exposedColors, straightTargets, hasMatch, hasUniformRow, isLost,
  generate, pushRow, traceShot, resolveShot, shotGain, popScore, dropScore, isColor, isPocket, applyShape,
};
})();
var Storage=(function(){
// 存档：纯逻辑，后端通过 getItem / setItem 注入，方便无头测试

function defaults() {
  return {
    unlocked: 1,
    stars: new Array(CFG.LEVEL_COUNT).fill(0),
    highScore: 0,
    endlessBest: 0,
    coins: 0,
    music: true,
    sfx: true,
  };
}
const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);

// 旧存档缺字段时补默认值，不清空已有数据
function normalize(raw) {
  const d = defaults();
  if (!raw || typeof raw !== 'object') return d;
  const out = {
    unlocked: Math.min(CFG.LEVEL_COUNT, Math.max(1, Math.floor(num(raw.unlocked, 1)))),
    stars: d.stars.slice(),
    highScore: Math.max(0, num(raw.highScore, 0)),
    endlessBest: Math.max(0, num(raw.endlessBest, 0)),
    coins: Math.max(0, Math.floor(num(raw.coins, 0))),
    music: typeof raw.music === 'boolean' ? raw.music : true,
    sfx: typeof raw.sfx === 'boolean' ? raw.sfx : true,
  };
  if (Array.isArray(raw.stars)) {
    for (let i = 0; i < CFG.LEVEL_COUNT; i++) out.stars[i] = Math.min(3, Math.max(0, Math.floor(num(raw.stars[i], 0))));
  }
  return out;
}
function load(backend) {
  try {
    const s = backend.getItem(CFG.STORAGE_KEY);
    if (!s) return defaults();
    return normalize(typeof s === 'string' ? JSON.parse(s) : s);
  } catch (e) { return defaults(); }
}
function save(backend, data) {
  try { backend.setItem(CFG.STORAGE_KEY, JSON.stringify(data)); return true; } catch (e) { return false; }
}
// 记录一次过关结果，返回是否刷新最高分
function recordWin(p, level, stars, score) {
  p.stars[level - 1] = Math.max(p.stars[level - 1] || 0, stars);
  if (level === p.unlocked && level < CFG.LEVEL_COUNT) p.unlocked = level + 1;
  const best = score > p.highScore;
  if (best) p.highScore = score;
  return best;
}
// 开发模式下所有关卡都可进；否则只能进已解锁的关卡
function isUnlocked(p, id, dev) { return !!dev || id <= p.unlocked; }
return { defaults, normalize, load, save, recordWin, isUnlocked };
})();

// ---------- level data (levels.js, verbatim tables) ----------
var TIER_COL=['#43a047','#1e88e5','#f9a825','#fb8c00','#e53935','#8e24aa','#00acc1','#5e35b1','#d81b60','#455a64'];
var tierOf=function(id){return Math.floor((id-1)/5)};
var COLORS_BY_LEVEL=[3,3,3,4,4,4,4,4,4,4,4,4,5,5,5,5,5,5,5,5,5,5,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6];
var PALETTE_ORDER=[1,2,3,4,5,6],ROWS_BY_TIER=[5,6,7,8,8,9,9,9,9,9],PUSH_BY_TIER=[45,39,34,25,22,19,16,13,10,8],SHOT_FACTOR=[.86,.72,.62,.54,.48,.43,.42,.41,.40,.39];
var TARGET_COEF=[1,1.1,1.2,1.3,1.4,1.5,2,2.2,2.4,3];
var TARGET_BASE=[1800,1900,2050,2150,2300,2400,2550,2650,2800,2950,3000,3150,3300,3500,2950,3500,3700,3850,4050,3450,4000,4200,4400,4350,3900,4400,4600,4150,5000,5200,4800,3750,5200,4000,5050,5100,4900,3800,5700,5850,5400,3850,5800,4650,4150,5700,5900,5850,4850,4100];
var SLOT3=function(xc){return{depth:3,w:2.5,xc:xc}},SLOT4=function(xc){return{depth:4,w:2.5,xc:xc}},SLOT5=function(xc){return{depth:5,w:2.5,xc:xc}};
var LAYOUTS=[
[{},{shape:'steps'},{shape:'arch'},{shape:'columns'},{shape:'pyramid'}],
[{holes:2,shape:'pyramid'},{holes:2,shape:'hourglass'},{holes:2,shape:'columns'},{holes:3,shape:'arch'},{holes:3,shape:'steps'}],
[{holes:3,shape:'arch'},{holes:3,slots:[{depth:2,w:3.5}]},{holes:3,slots:[{depth:2,w:3.5}],shape:'pyramid'},{holes:3,slots:[SLOT3(7)]},{holes:3,slots:[SLOT3(7)],shape:'hourglass'}],
[{holes:4,slots:[{depth:3,w:3.5}],shape:'columns'},{holes:4,slots:[{depth:3,w:3.5}]},{holes:4,slots:[SLOT3(7)],bridge:true},{holes:4,slots:[SLOT3(7)],bridge:true,shape:'arch'},{holes:4,slots:[SLOT3(7)],bridge:true,shape:'pyramid'}],
[{holes:3,slots:[SLOT3(7),SLOT3(17)],bridge:true},{holes:4,slots:[SLOT3(7),SLOT3(17)],bridge:true,shape:'arch'},{holes:4,slots:[SLOT3(7),SLOT3(17)],shape:'pyramid'},{holes:3,slots:[SLOT3(7),SLOT3(17)],bridge:true,shape:'steps'},{holes:4,slots:[SLOT3(7),SLOT3(17)],bridge:true,shape:'arch'}],
[{holes:4,slots:[SLOT4(7),SLOT4(17)],bridge:true},{holes:4,slots:[SLOT4(7),SLOT4(17)],bridge:true,shape:'arch'},{holes:5,slots:[SLOT4(7),SLOT4(17)],shape:'pyramid'},{holes:4,slots:[SLOT4(7),SLOT4(17)],bridge:true,shape:'steps'},{holes:4,slots:[SLOT4(7),SLOT4(17)],bridge:true,shape:'arch'}],
[{holes:4,slots:[SLOT4(7),SLOT4(17)],bridge:true,shape:'arch'},{holes:5,slots:[SLOT4(7),SLOT4(17)],shape:'pyramid'},{holes:5,slots:[SLOT4(7),SLOT4(17)],bridge:true},{holes:5,slots:[SLOT4(7),SLOT4(17)],bridge:true,shape:'arch'},{holes:4,slots:[SLOT4(7),SLOT4(17)],shape:'pyramid'}],
[{holes:5,slots:[SLOT4(7),SLOT4(17)],bridge:true},{holes:5,slots:[SLOT4(7),SLOT4(17)],bridge:true,shape:'arch'},{holes:5,slots:[SLOT4(7),SLOT4(17)],shape:'pyramid'},{holes:4,slots:[SLOT4(7),SLOT4(17)],bridge:true,shape:'steps'},{holes:5,slots:[SLOT4(7),SLOT4(17)],bridge:true,shape:'arch'}],
[{holes:5,slots:[SLOT4(7),SLOT4(17)],bridge:true,shape:'arch'},{holes:5,slots:[SLOT4(7),SLOT4(17)],shape:'pyramid'},{holes:5,slots:[SLOT4(7),SLOT4(17)],bridge:true},{holes:5,slots:[SLOT4(7),SLOT4(17)],bridge:true,shape:'arch'},{holes:5,slots:[SLOT4(7),SLOT4(17)],shape:'pyramid'}],
[{holes:5,slots:[SLOT5(7),SLOT5(17)]},{holes:5,slots:[SLOT5(7),SLOT5(17)],bridge:true,shape:'arch'},{holes:5,slots:[SLOT5(7),SLOT5(17)],bridge:true},{holes:5,slots:[SLOT5(7),SLOT5(17)],shape:'arch'},{holes:5,slots:[SLOT5(7),SLOT5(17)],bridge:true,shape:'arch'}]];
function layoutFor(id){return Object.assign({},LAYOUTS[tierOf(id)][(id-1)%5])}
function questFor(id,layout,tier,seed){var pool=[];if(layout.slots)pool.push({type:'pocket',need:1});pool.push({type:'pop',need:14+tier*3});pool.push({type:'drop',need:8+tier});pool.push({type:'combo',need:3+(tier>=5?1:0)});if(tier>=1)pool.push({type:'gold',need:CFG.GOLD.minCount});return pool[(id+seed)%pool.length]}
function questText(q){return q?tf('quest.'+q.type,q.need):''}
function tipFor(l){if(l.slots&&l.bridge)return t('tip.slotsBridge');if(l.slots)return t('tip.slots');if(l.bridge)return t('tip.bridge');if(l.shape==='columns')return t('tip.columns');if(l.shape==='arch')return t('tip.arch');if(l.shape==='hourglass')return t('tip.hourglass');if(l.shape==='pyramid')return t('tip.pyramid');if(l.shape==='steps')return t('tip.steps');return t('tip.default')}
function featText(l){var a=[];if(l.shape)a.push(t('shape.'+l.shape));if(l.holes)a.push(tf('feat.holes',l.holes));if(l.slots)a.push(tf('feat.slots',l.slots.length));if(l.bridge)a.push(t('feat.bridge'));return a.length?a.join(t('list.sep')):t('feat.plain')}
var SEED_FIX={23:6014,25:6276,26:6407,28:6669,29:6800};
function buildLevel(i){var tr=tierOf(i),colors=COLORS_BY_LEVEL[i-1],rows=ROWS_BY_TIER[tr],seed=SEED_FIX[i]||1000+i*37,palette=PALETTE_ORDER.slice(0,colors),layout=layoutFor(i),gold=CFG.GOLD.minCount+(tr>=CFG.GOLD.extraFromTier?1:0);
 var b0=Board.generate(rows,palette,mulberry32(seed),Object.assign({gold:gold},layout)),total=Board.countBubbles(b0),shots=Math.round(total*SHOT_FACTOR[tr]+6),target=Math.round(TARGET_BASE[i-1]*TARGET_COEF[tr]/50)*50,push=PUSH_BY_TIER[tr],quest=questFor(i,layout,tr,seed);
 return{id:i,tier:tr,rows:rows,colors:colors,palette:palette,seed:seed,layout:layout,gold:gold,shots:shots,target:target,total:total,quest:quest,tip:tipFor(layout),star2:Math.round(target*1.3/50)*50,star3:Math.round(target*1.65/50)*50,pushInterval:push,pushFirst:push+15,_board:b0}}
var LVC={};function getLv(id){return LVC[id]||(LVC[id]=buildLevel(id))}
var starsFor=function(l,s){return s>=l.star3?3:s>=l.star2?2:s>=l.target?1:0};
function endlessLv(){var E=CFG.ENDLESS,seed=(Date.now()%100000)+7,palette=PALETTE_ORDER.slice(0,E.colors);
 return{id:0,endless:true,rows:E.rows,colors:E.colors,palette:palette,seed:seed,shots:Infinity,target:0,star2:0,star3:0,tier:1,pushInterval:CFG.PUSH.endless,pushFirst:CFG.PUSH.endless,layout:{},gold:CFG.GOLD.minCount,quest:null,_board:Board.generate(E.rows,palette,mulberry32(seed),{gold:CFG.GOLD.minCount,longRun:false})}}

// ---------- save state (storage.js format) ----------
var BK={getItem:function(k){try{return localStorage.getItem(k)}catch(e){return null}},setItem:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
var P=Storage.load(BK),dev=BK.getItem(CFG.DEV_KEY)==='1';
var saveP=function(){Storage.save(BK,P)};
// 跨设备同步：服务端最高关与本地取大值解锁（不阻塞启动；未登录/失败时只用本地进度；地图每帧重绘，无需手动刷新）
if(window.PlayMiniProgress){PlayMiniProgress.getLevel('bubble-shooter').then(function(r){if(r&&r.ok&&r.max_level){var m=Math.max(P.unlocked,Math.min(50,r.max_level+1));if(m>P.unlocked){P.unlocked=m;saveP()}}}).catch(function(){})}
var unlockedN=function(){return dev?50:P.unlocked};
var totalStars=function(){return P.stars.reduce(function(a,b){return a+b},0)};
var devBtn=document.getElementById('devBtn');
function devLabel(){devBtn.textContent=tf('dev.toggle',t(dev?'dev.onShort':'dev.offShort'));devBtn.setAttribute('aria-pressed',dev)}
devBtn.onclick=function(){dev=!dev;BK.setItem(CFG.DEV_KEY,dev?'1':'0');devLabel();toast(t(dev?'dev.on':'dev.off'))};devLabel();

// ---------- assets & audio ----------
var IMG={};
function load(k,src){var i=new Image();i.onerror=function(){console.warn('missing image',src)};i.src=src;IMG[k]=i}
['red','blue','yellow','green','purple','orange','rainbow','bomb'].forEach(function(n){load(n,'images/bubbles/'+n+'.webp?v=2')}); // original plain bubbles, 128x128 transparent; v=2 busts the cache of the earlier smiley files
load('bg','images/bg.webp?v=1');load('cannon','images/ui/cannon.webp?v=1');load('cart','images/ui/cart-base.webp?v=1');
['coin','star','star-empty','lock','pause','sound-on','sound-off','cow-small','sheep','chicken','duck','pig','horse','tree','haystack','fence','house'].forEach(function(n){load(n,'images/ui/'+n+'.webp')});
var BKEY=['','red','blue','yellow','green','purple','orange','rainbow','bomb','gold'];
var AU='/shared/audio/',SND={};
['ui_tap','ui_back','tile_select','match_success','match_fail','shuffle','combo','settle','collision'].forEach(function(n){var a=new Audio(AU+n+'.mp3');a.preload='auto';SND[n]=a});
var bgm=new Audio(AU+'bgm.mp3');bgm.loop=true;bgm.volume=.35;
var started=false;
function sfx(n){if(!P.sfx||!SND[n])return;try{var a=SND[n].cloneNode();a.volume=.7;a.play().catch(function(){})}catch(e){}}
function musicSync(){if(P.music&&started)bgm.play().catch(function(){});else bgm.pause()}
function firstGesture(){if(started)return;started=true;musicSync()}

// ---------- canvas ----------
var cv=document.getElementById('gameCanvas'),ctx=cv.getContext('2d'),W=540,H=960,K=1,dpr=1;
function resize(){var r=cv.getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);K=r.width/W;H=r.height/K}
window.addEventListener('resize',resize);resize();
var U=21,R=21,BX0=18,BY0=100;
var px=function(x){return BX0+x*U},py=function(y){return BY0+y*U};
var scene='map',G=null,B=null,modal=null,modalAt=0,btns=[],now=0,toasts=[],CF=[];
function setScene(s){scene=s;document.body.setAttribute('data-scene',s)}
var SY=function(){return H-170},oyU=function(){return(SY()-BY0)/U};

// ---------- drawing helpers ----------
function txt(s,x,y,size,col,al,w,halo){ctx.font=(w||800)+' '+size+'px -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif';ctx.textAlign=al||'center';ctx.textBaseline='middle';
 if(halo){ctx.lineWidth=4;ctx.strokeStyle='rgba(255,250,230,.85)';ctx.lineJoin='round';ctx.strokeText(s,x,y)}ctx.fillStyle=col||'#5a3d0a';ctx.fillText(s,x,y)}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function ok(i){return i&&i.complete&&i.naturalWidth>0}
function clipImg(i,x,y,r,frac,rot){if(!ok(i))return;var s=r/frac;ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.clip();ctx.translate(x,y);if(rot)ctx.rotate(rot);ctx.drawImage(i,-s,-s,s*2,s*2);ctx.restore()}
var BUB_SCALE=1.06; // draw size = diameter x BUB_SCALE (tweak if the PNG padding differs)
function drawGold(x,y,r){r=Math.max(r,.1);var tw=now*4+x*.05+y*.03;ctx.save();var g=ctx.createRadialGradient(x-r*.3,y-r*.35,r*.1,x,y,r);g.addColorStop(0,'rgba(255,250,200,.95)');g.addColorStop(.55,'rgba(255,210,74,.9)');g.addColorStop(1,'rgba(201,138,18,.95)');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,Math.max(r-1,.1),0,7);ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='rgba(255,255,255,.85)';ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.ellipse(x-r*.3,y-r*.42,r*.3,r*.16,-.5,0,7);ctx.fill();
 [[.45,.3,.22],[-.5,.35,.16],[.15,-.55,.18]].forEach(function(p,i){var a=.4+.6*Math.abs(Math.sin(tw+i*2)),sx=x+p[0]*r,sy=y+p[1]*r,k=p[2]*r;ctx.globalAlpha=a;ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(sx,sy-k);ctx.lineTo(sx+k*.28,sy-k*.28);ctx.lineTo(sx+k,sy);ctx.lineTo(sx+k*.28,sy+k*.28);ctx.lineTo(sx,sy+k);ctx.lineTo(sx-k*.28,sy+k*.28);ctx.lineTo(sx-k,sy);ctx.lineTo(sx-k*.28,sy-k*.28);ctx.closePath();ctx.fill()});
 ctx.restore()}
function drawB(v,x,y,r){r=r||R;if(v===9){drawGold(x,y,r);return}var i=IMG[BKEY[v]];if(!ok(i))return;var s=r*2*BUB_SCALE;ctx.drawImage(i,x-s/2,y-s/2,s,s)}
function icon(k,x,y,s){var i=IMG[k];if(ok(i))ctx.drawImage(i,x-s/2,y-s/2,s,s)}
function btn(id,x,y,w,h,label,primary,fn,disabled){btns.push({id:id,x:x,y:y,w:w,h:h,fn:fn,off:disabled});
 ctx.save();if(primary){var g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#ffd24a');g.addColorStop(1,'#ffc933');ctx.fillStyle='#c98a12';rr(x,y+4,w,h,h/2);ctx.fill();ctx.fillStyle=g;rr(x,y,w,h,h/2);ctx.fill()}
 else{ctx.fillStyle='#fff';rr(x,y,w,h,h/2);ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#ffc933';ctx.stroke()}
 ctx.globalAlpha=disabled?.4:1;txt(label,x+w/2,y+h/2+1,h*.4,'#5a3d0a');ctx.restore()}
function circBtn(id,x,y,r,fn,drawFn,disabled){btns.push({id:id,x:x-r,y:y-r,w:r*2,h:r*2,fn:fn,off:disabled});ctx.save();ctx.globalAlpha=disabled?.4:1;ctx.fillStyle='rgba(255,255,255,.45)';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();drawFn&&drawFn();ctx.restore()}
function toast(s){toasts.push({s:s,t:1.8})}
function cover(i){if(!ok(i)){ctx.fillStyle='#fffdf5';ctx.fillRect(0,0,W,H);return}var s=Math.max(W/i.naturalWidth,H/i.naturalHeight),w=i.naturalWidth*s,h=i.naturalHeight*s;ctx.drawImage(i,(W-w)/2,(H-h)/2,w,h)}
function wrapTxt(s,x,y,mw,lh,col,sz){var words=LANG==='zh'?s.split(''):s.split(' '),line='',j=LANG==='zh'?'':' ',yy=y;ctx.font='600 '+sz+'px sans-serif';words.forEach(function(wd){var tt=line+(line?j:'')+wd;if(ctx.measureText(tt).width>mw&&line){txt(line,x,yy,sz,col,'center',600);yy+=lh;line=wd}else line=tt});txt(line,x,yy,sz,col,'center',600)}
function openModal(m){modal=m;modalAt=performance.now()}
function closeModal(){modal=null}
function confetti(){var cols=['#ffd24a','#ff7a45','#9fcf8f','#6fb7ff','#e0594b','#c9a3ff'];for(var i=0;i<140;i++)CF.push({x:Math.random()*W,y:-20-Math.random()*300,vx:(Math.random()-.5)*120,vy:120+Math.random()*220,r:Math.random()*6,vr:(Math.random()-.5)*10,c:cols[i%6],t:4})}

// ---------- map ----------
var mapScroll=0,mapMax=0,mapVel=0,animals=[],NODE_DY=74,MAP_TOP=250;
function nodePos(i){return{x:W/2+Math.sin(i*.9)*150,y:i*-NODE_DY}}
function mapInit(){mapMax=49*NODE_DY+120;var c=Math.min(49,Math.max(0,P.unlocked-1));mapScroll=Math.max(0,Math.min(mapMax,c*NODE_DY-200));
 ['cow-small','sheep','horse','chicken','duck','pig'].forEach(function(n,i){animals.push({k:n,x:60+i*80,y:i*500+100,v:(i%2?1:-1)*(10+i*3)})})}
function startLevel(id){firstGesture();sfx('ui_tap');G=newGame(id);setScene('game');closeModal()}
function drawMap(dt){
 cover(IMG.bg);ctx.fillStyle='rgba(255,253,245,.35)';ctx.fillRect(0,0,W,H);
 var base=H-110+mapScroll;
 ctx.save();ctx.beginPath();ctx.rect(0,MAP_TOP-10,W,H);ctx.clip();
 ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=30;ctx.strokeStyle='rgba(201,138,18,.28)';ctx.beginPath();
 for(var i=0;i<50;i++){var p=nodePos(i);i?ctx.lineTo(p.x,base+p.y):ctx.moveTo(p.x,base+p.y)}ctx.stroke();
 animals.forEach(function(a){a.x+=a.v*dt;if(a.x<30||a.x>W-30)a.v*=-1;var y=base-(a.y%(49*NODE_DY));ctx.save();ctx.translate(a.x,y);if(a.v<0)ctx.scale(-1,1);icon(a.k,0,0,54);ctx.restore()});
 for(i=0;i<50;i++){var p2=nodePos(i),x=p2.x,y=base+p2.y;if(y<MAP_TOP-60||y>H+60)continue;
  var id=i+1,tr=tierOf(id),lock=!Storage.isUnlocked(P,id,dev),cur=id===P.unlocked&&!dev;
  if(i%5===0){var tn=t('tier.'+tr);ctx.font='800 15px sans-serif';var tw=ctx.measureText(tn).width+28;ctx.fillStyle=TIER_COL[tr];rr(W/2-tw/2,y-NODE_DY*.75-12,tw,26,13);ctx.fill();txt(tn,W/2,y-NODE_DY*.75+1,15,'#fff')}
  ctx.save();if(cur){ctx.shadowColor='#ffd24a';ctx.shadowBlur=18+6*Math.sin(now*4)}
  ctx.fillStyle=lock?'#d9d2b8':'#fff';ctx.beginPath();ctx.arc(x,y,27,0,7);ctx.fill();ctx.lineWidth=5;ctx.strokeStyle=lock?'#b9b093':cur?'#ffc933':TIER_COL[tr];ctx.stroke();ctx.restore();
  if(lock)icon('lock',x,y,26);else{txt(String(id),x,y-4,20,'#5a3d0a');var st=P.stars[i]||0;for(var s=0;s<3;s++)icon(s<st?'star':'star-empty',x+(s-1)*14,y+17,14)}
  if(y>MAP_TOP-20)(function(id,lock,x,y){btns.push({id:'node-'+id,x:x-30,y:y-30,w:60,h:60,fn:function(){lock?toast(t('toast.locked')):openIntro(id)},off:false})})(id,lock,x,y)}
 ctx.restore();
 ctx.fillStyle='rgba(255,253,245,.94)';rr(10,48,W-20,MAP_TOP-62,24);ctx.fill();
 txt(LANG==='zh'?'农场泡泡大战':'Farm Bubble Blast',W/2,84,34,'#5a3d0a');
 txt('★ '+totalStars()+'/150   ·   🔓 '+P.unlocked+'/50',W/2,118,16,'rgba(90,61,10,.7)');
 ctx.fillStyle='rgba(90,61,10,.12)';rr(60,132,W-120,12,6);ctx.fill();var g=ctx.createLinearGradient(60,0,W-60,0);g.addColorStop(0,'#ffd24a');g.addColorStop(1,'#ffc933');ctx.fillStyle=g;rr(60,132,Math.max(12,(W-120)*totalStars()/150),12,6);ctx.fill();
 icon('coin',46,170,26);txt(String(P.coins),64,171,18,'#5a3d0a','left');txt(tf('hud.best',P.highScore),W/2,171,15,'rgba(90,61,10,.7)');txt(t('hud.endless')+' '+P.endlessBest,W-30,171,15,'rgba(90,61,10,.7)','right');
 btn('cont',30,192,W/2-40,46,'▶ '+tf('level',P.unlocked),true,function(){openIntro(P.unlocked)});
 btn('endless',W/2+10,192,W/2-40,46,t('map.endless'),false,function(){startEndless()});
}
function openIntro(id){sfx('ui_tap');openModal({type:'intro',lv:getLv(id)})}
function drawIntro(m){var lv=m.lv;ctx.fillStyle='rgba(60,45,20,.55)';ctx.fillRect(0,0,W,H);var x=40,w=W-80,h=580,y=Math.max(20,H/2-h/2);
 ctx.fillStyle='#fffdf5';rr(x,y,w,h,28);ctx.fill();ctx.fillStyle=TIER_COL[lv.tier];rr(x+w/2-60,y+16,120,28,14);ctx.fill();txt(t('tier.'+lv.tier),x+w/2,y+31,16,'#fff');
 txt(tf('level',lv.id),W/2,y+72,32);
 var rows=[[t('intro.target'),lv.target+'  ★★ '+lv.star2+'  ★★★ '+lv.star3],[t('intro.bubbles'),tf('intro.bubblesCount',lv.total)+' · '+lv.shots+(LANG==='zh'?' 发':' shots')],[t('intro.colors'),tf('intro.colorsCount',lv.colors)],[t('intro.push'),tf('intro.pushEvery',lv.pushInterval)],[t('intro.feature'),featText(lv.layout)],[t('intro.quest'),questText(lv.quest)]];
 rows.forEach(function(r,i){var yy=y+120+i*44;txt(r[0],x+28,yy,16,'rgba(90,61,10,.65)','left',700);txt(r[1],x+w-28,yy,r[1].length>40?12:r[1].length>26?14:17,'#5a3d0a','right')});
 wrapTxt(lv.tip,W/2,y+410,w-60,20,'rgba(90,61,10,.8)',15);
 btn('start',x+30,y+h-72,w-60,54,t('btn.start'),true,function(){startLevel(lv.id)});
 btn('x',x+w-48,y+8,40,40,'×',false,function(){sfx('ui_back');closeModal()})}

// ---------- game ----------
function base(lv){return{lv:lv,score:0,combo:0,maxCombo:0,fever:false,cur:0,next:0,special:0,items:{aim:CFG.ITEMS.aim,swap:CFG.ITEMS.swap},aimBoost:false,fly:null,ang:0,aiming:false,
 parts:[],pops:[],falls:[],banners:[],popups:[],shake:0,popped:0,dropped:0,gold:0,pocket:0,pushT:0,endT:0,over:false,paused:false,questFlag:false,prng:mulberry32(lv.seed+7)}}
function newGame(id){var lv=getLv(id),g=base(lv);B=Board.clone(lv._board);g.id=id;g.shots=lv.shots;g.endless=false;g.pushT=lv.pushFirst;return nextBalls(g)}
function startEndless(){firstGesture();sfx('ui_tap');var lv=endlessLv(),g=base(lv);B=Board.clone(lv._board);g.id=0;g.endless=true;g.shots=Infinity;g.pushT=lv.pushFirst;setScene('game');G=nextBalls(g);closeModal()}
// pickBubble: exposed colors; with <= SHOTS_LOW shots left only colors with a straight-line shot that makes 3+ now
function pickBubble(g){var ex=Board.exposedColors(B);if(!ex.length)ex=Board.colorsPresent(B);if(!ex.length)return 1;
 if(g.shots<=CFG.SHOTS_LOW){var st=Board.straightTargets(B,Board.WIDTH/2,oyU(),{}),c1=ex.filter(function(c){return st[c]&&st[c].pops>0});if(c1.length)ex=c1;else{var c2=ex.filter(function(c){return st[c]});if(c2.length)ex=c2}}
 return ex[Math.floor(Math.random()*ex.length)]}
function nextBalls(g){g.cur=g.special||pickBubble(g);g.special=0;g.next=pickBubble(g);return g}
function pop(g,x,y,v,n){for(var i=0;i<n;i++)g.parts.push({x:x,y:y,vx:(Math.random()-.5)*300,vy:(Math.random()-.8)*300,t:.6,v:v})}
function popup(g,x,y,s,col){g.popups.push({x:x,y:y,s:s,t:1.1,col:col||'#fff'})}
function banner(g,s){g.banners.push({s:s,t:1.4})}
function shoot(g){if(g.fly||g.over||(!g.endless&&g.shots<=0))return;var tr=Board.traceShot(B,Board.WIDTH/2,oyU(),g.ang,{});if(!tr.landing){toast(t('toast.noShot'));return}
 sfx('tile_select');var pts=tr.points.map(function(p){return[px(p.x),py(p.y)]}),segs=[],len=0;for(var i=1;i<pts.length;i++){var l=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);segs.push(l);len+=l}
 g.fly={pts:pts,segs:segs,len:len,d:0,v:g.cur,landing:tr.landing};g.cur=0;if(!g.endless)g.shots--}
function flyPos(f){var d=f.d,i=0;while(i<f.segs.length-1&&d>f.segs[i]){d-=f.segs[i];i++}var a=f.pts[i],b=f.pts[i+1]||a,tt=f.segs[i]?Math.min(1,d/f.segs[i]):1;return[a[0]+(b[0]-a[0])*tt,a[1]+(b[1]-a[1])*tt]}
function questVal(g){var q=g.lv.quest;return Math.min(q.need,{pocket:g.pocket,pop:g.popped,drop:g.dropped,combo:g.maxCombo,gold:g.gold}[q.type])}
function questDone(g){return !!g.lv.quest&&questVal(g)>=g.lv.quest.need}
function land(g){var f=g.fly,lc=f.landing;g.fly=null;var cc=Board.cellCenter(B,lc.r,lc.c),X=px(cc.x),Y=py(cc.y);sfx('collision');
 var res=Board.resolveShot(B,lc.r,lc.c,f.v);
 if(!res.popped.length){g.combo=0;g.fever=false;sfx('match_fail');return afterShot(g)}
 g.combo++;g.maxCombo=Math.max(g.maxCombo,g.combo);
 if(g.combo>=CFG.FEVER.combo&&!g.fever){g.fever=true;banner(g,t('fx.fever'));banner(g,t('fx.feverSub'));sfx('combo')}
 else if(g.combo===CFG.FEVER.combo-1)toast(t('toast.feverSoon'));
 var sg=Board.shotGain(res,g.combo),gain=sg.gain;
 if(g.fever){var fb=Math.round(gain*(CFG.FEVER.mult-1));gain+=fb;popup(g,X,Y-60,tf('fx.feverBonus',fb),'#ffe58a')}
 res.popped.forEach(function(p){var c=Board.cellCenter(B,p.r,p.c);g.pops.push({x:px(c.x),y:py(c.y),v:p.v,t:.25});pop(g,px(c.x),py(c.y),p.v,3)});
 res.dropped.forEach(function(p){var c=Board.cellCenter(B,p.r,p.c);g.falls.push({x:px(c.x),y:py(c.y),vy:-80,v:p.v})});
 g.popped+=res.popped.length;g.dropped+=res.dropped.length;g.score+=gain;popup(g,X,Y,'+'+gain);
 if(res.dropped.length)popup(g,X,Y-32,tf('fx.drop',res.dropped.length*CFG.SCORE.drop),'#c3ffb0');
 if(sg.mult>1)banner(g,tf('fx.combo',sg.mult));
 if(res.chains>0)banner(g,tf('fx.chain',res.chains));
 if(res.pocketHit){g.pocket++;banner(g,t('fx.pocket'))}
 if(res.triggers.indexOf('bomb')>=0){banner(g,t('fx.bomb'));g.shake=.4}
 if(res.triggers.indexOf('rainbow')>=0)banner(g,t('fx.rainbow'));
 if(res.big)banner(g,t('fx.big'));
 if(res.reward==='rainbow'){g.special=7;banner(g,t('fx.rewardRainbow'))}else if(res.reward==='bomb'){g.special=8;banner(g,t('fx.rewardBomb'))}
 if(res.gold){g.gold+=res.gold;if(!g.endless)g.shots+=res.gold*CFG.GOLD.shots;g.special=8;banner(g,tf('fx.gold',res.goldBonus));popup(g,W/2,SY()-120,tf('fx.refund',res.gold*CFG.GOLD.shots),'#ffe58a')}
 sfx(g.combo>1||res.chains?'combo':'match_success');
 if(!g.questFlag&&questDone(g)){g.questFlag=true;banner(g,t('fx.questDone'));popup(g,W/2,SY()-160,tf('fx.questCoins',CFG.QUEST.coins),'#ffe58a')}
 afterShot(g)}
function afterShot(g){if(Board.isLost(B)){finish(g,false);return}
 if(Board.countBubbles(B)===0){if(g.endless){for(var i=0;i<3;i++)Board.pushRow(B,g.lv.palette,g.prng);banner(g,t('fx.refill'));sfx('shuffle')}else{finish(g,g.score>=g.lv.target);return}}
 if(!g.endless&&g.shots<=0){finish(g,g.score>=g.lv.target);return}
 nextBalls(g)}
function pushDown(g){Board.pushRow(B,g.lv.palette,g.prng);sfx('shuffle');banner(g,t('fx.push1'));g.shake=.2;if(Board.isLost(B))finish(g,false)}
function finish(g,win){if(g.over)return;g.over=true;g.endT=.7;g.win=win;g.bonus=0;g.coins=0;g.newBest=false;
 if(g.endless){g.newBest=g.score>P.endlessBest;P.endlessBest=Math.max(P.endlessBest,g.score);g.coins=Math.floor(g.score/400);P.coins+=g.coins}
 else if(win){g.bonus=Math.max(0,g.shots)*CFG.SCORE.shotLeft;g.score+=g.bonus;g.stars=starsFor(g.lv,g.score);g.newBest=Storage.recordWin(P,g.id,g.stars,g.score);g.questOk=questDone(g);g.coins=g.stars*10+5+(g.questOk?CFG.QUEST.coins:0);P.coins+=g.coins;if(window.PlayMiniProgress)PlayMiniProgress.reportLevel('bubble-shooter',g.id)}
 saveP()}
function showResult(g){sfx(g.win||g.endless?'settle':'match_fail');if(g.win)confetti();openModal({type:'result',g:g,t0:performance.now()})}
function update(dt){now+=dt;toasts=toasts.filter(function(x){x.t-=dt;return x.t>0});
 CF.forEach(function(c){c.x+=c.vx*dt;c.y+=c.vy*dt;c.r+=c.vr*dt;c.t-=dt});CF=CF.filter(function(c){return c.t>0&&c.y<H+30});
 if(scene==='map'){mapScroll=Math.max(0,Math.min(mapMax,mapScroll+mapVel*dt));mapVel*=Math.pow(.02,dt);return}
 var g=G;if(!g)return;
 g.shake=Math.max(0,g.shake-dt);
 g.parts.forEach(function(p){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=600*dt;p.t-=dt});g.parts=g.parts.filter(function(p){return p.t>0});
 g.pops.forEach(function(p){p.t-=dt});g.pops=g.pops.filter(function(p){return p.t>0});
 g.falls.forEach(function(f){f.vy+=1400*dt;f.y+=f.vy*dt});g.falls=g.falls.filter(function(f){return f.y<H+60});
 g.popups.forEach(function(p){p.y-=50*dt;p.t-=dt});g.popups=g.popups.filter(function(p){return p.t>0});g.banners.forEach(function(b){b.t-=dt});g.banners=g.banners.filter(function(b){return b.t>0});
 if(modal||g.paused)return;
 if(g.fly){g.fly.d+=1500*dt;if(g.fly.d>=g.fly.len){g.fly.d=g.fly.len;land(g)}}
 if(g.over){g.endT-=dt;if(g.endT<=0&&!modal)showResult(g);return}
 g.pushT-=dt;if(g.pushT<=0&&!g.fly){pushDown(g);g.pushT=g.lv.pushInterval}}

function drawGame(){
 var g=G;cover(IMG.bg);ctx.save();if(g.shake>0)ctx.translate((Math.random()-.5)*8,(Math.random()-.5)*8);
 ctx.strokeStyle='rgba(224,89,75,.55)';ctx.setLineDash([10,8]);ctx.lineWidth=3;var dy=py(Board.DANGER_ROW*Board.S3);ctx.beginPath();ctx.moveTo(BX0,dy);ctx.lineTo(BX0+24*U,dy);ctx.stroke();ctx.setLineDash([]);
 for(var r=0;r<Board.MAX_ROWS;r++)for(var c=0;c<Board.rowLen(B,r);c++){var v=B.cells[r][c];if(v>0){var p=Board.cellCenter(B,r,c);drawB(v,px(p.x),py(p.y),R);if(Board.isPocket(B,r,c)){ctx.strokeStyle='rgba(255,201,51,.95)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(px(p.x),py(p.y),R+1,0,7);ctx.stroke()}}}
 g.pops.forEach(function(p){drawB(p.v,p.x,p.y,R*p.t/.25)});
 g.falls.forEach(function(f){drawB(f.v,f.x,f.y,R)});
 g.parts.forEach(function(p){ctx.globalAlpha=Math.max(0,p.t/.6);ctx.fillStyle=p.v===9?'#ffd24a':'#fff';ctx.beginPath();ctx.arc(p.x,p.y,4,0,7);ctx.fill();ctx.globalAlpha=1});
 var sy=SY();
 if(g.aiming&&!g.fly&&!g.over&&!modal){var mb=(g.fever||g.aimBoost)?CFG.AIM_BOUNCES.boosted:CFG.AIM_BOUNCES.normal,tr=Board.traceShot(B,Board.WIDTH/2,oyU(),g.ang,{maxBounces:mb}),pts=tr.points;
  ctx.save();ctx.setLineDash([14,10]);ctx.lineWidth=6;ctx.lineCap='round';ctx.strokeStyle='#ffc933';ctx.shadowColor='rgba(90,61,10,.6)';ctx.shadowBlur=4;ctx.beginPath();ctx.moveTo(W/2,sy);for(var i=1;i<pts.length;i++)ctx.lineTo(px(pts[i].x),py(pts[i].y));ctx.stroke();ctx.restore();
  if(tr.landing){var lp=Board.cellCenter(B,tr.landing.r,tr.landing.c);ctx.lineWidth=5;ctx.strokeStyle='#ff7a45';ctx.fillStyle='rgba(255,122,69,.28)';ctx.beginPath();ctx.arc(px(lp.x),py(lp.y),R-2,0,7);ctx.fill();ctx.stroke()}}
 clipImg(IMG.cart,W/2,sy+70,110,.42);
 clipImg(IMG.cannon,W/2,sy,62,.42,g.ang-Math.PI/4);
 if(g.cur)drawB(g.cur,W/2,sy,R);
 if(g.fly){var fp=flyPos(g.fly);drawB(g.fly.v,fp[0],fp[1],R)}
 txt(t('shooter.next'),W/2+110,sy+62,13,'#5a3d0a','center',800,true);drawB(g.next,W/2+110,sy+90,R*.8);
 [['aim',60,'shooter.aim'],['swap',W-60,'shooter.swap']].forEach(function(it){var n=g.items[it[0]],x=it[1],y=sy+60;circBtn('item-'+it[0],x,y,34,function(){useItem(g,it[0])},function(){txt(t(it[2]),x,y-4,14,'#5a3d0a');txt('×'+n,x,y+14,14,'#5a3d0a')},n<=0)});
 circBtn('pause',40,70,24,function(){pauseGame(g)},function(){icon('pause',40,70,28)});
 circBtn('sound',W-40,70,24,function(){var on=!(P.music&&P.sfx);P.music=P.sfx=on;saveP();musicSync()},function(){icon(P.music&&P.sfx?'sound-on':'sound-off',W-40,70,28)});
 txt(tf('hud.score',g.score),W/2,58,26,'#5a3d0a','center',900,true);
 txt(g.endless?t('hud.endless'):tf('hud.target',g.lv.target),W/2-110,92,16,'#5a3d0a','center',800,true);
 txt(t('hud.bubbles')+' '+(g.endless?t('hud.unlimited'):g.shots),W/2+110,92,16,'#5a3d0a','center',800,true);
 icon('coin',104,70,24);txt(String(P.coins),122,70,16,'#5a3d0a','left',800,true);
 if(g.fever)txt(t('hud.fever'),W/2,118,16,'#e0594b','center',900,true);
 if(!g.endless&&g.lv.quest)txt(tf('hud.quest',questVal(g),g.lv.quest.need),W-90,118,13,'#5a3d0a','right',800,true);
 if(g.pushT<=3&&!g.over)txt('▼ '+Math.ceil(g.pushT),W/2,BY0-6,18,'#e0594b','center',900,true);
 g.popups.forEach(function(p){ctx.globalAlpha=Math.min(1,p.t*2);txt(p.s,p.x,p.y,22,p.col,'center',900,false);ctx.globalAlpha=1});
 g.banners.slice(-2).forEach(function(b,i){ctx.globalAlpha=Math.min(1,b.t*2);ctx.fillStyle='rgba(90,61,10,.78)';rr(W/2-210,H*.38+i*56-22,420,44,22);ctx.fill();txt(b.s,W/2,H*.38+i*56,22,'#ffe58a');ctx.globalAlpha=1});
 ctx.restore()}
function useItem(g,k){if(g.fly||g.over||g.items[k]<=0)return;sfx('ui_tap');
 if(k==='aim'){if(g.fever){toast(t('toast.aimFever'));return}g.items.aim--;g.aimBoost=true;toast(t('toast.aimExtended'))}
 else{g.items.swap--;var tmp=g.cur;g.cur=g.next;g.next=tmp}}
function pauseGame(g){if(g.over)return;g.paused=true;sfx('ui_tap');openModal({type:'pause',g:g})}
var onoff=function(b){return t(b?'dev.onShort':'dev.offShort')};
function drawPause(m){var g=m.g;ctx.fillStyle='rgba(60,45,20,.55)';ctx.fillRect(0,0,W,H);var x=60,w=W-120,h=500,y=Math.max(20,H/2-h/2);ctx.fillStyle='#fffdf5';rr(x,y,w,h,28);ctx.fill();txt(t('pause.title'),W/2,y+48,30);
 btn('r',x+30,y+90,w-60,54,t('pause.resume'),true,function(){g.paused=false;closeModal()});
 btn('p',x+30,y+158,w-60,48,t('pause.replay'),false,function(){replay(g)});
 btn('m',x+30,y+220,w-60,48,t('pause.toMap'),false,function(){toMap()});
 btn('mu',x+30,y+290,w-60,44,t('pause.music')+onoff(P.music),false,function(){P.music=!P.music;saveP();musicSync()});
 btn('sf',x+30,y+346,w-60,44,t('pause.sfx')+onoff(P.sfx),false,function(){P.sfx=!P.sfx;saveP()});
 btn('sh',x+30,y+402,w-60,44,t('pause.share'),false,function(){share(g)})}
function share(g){var text=g.endless?tf('share.endless',g.score):tf('share.level',g.id),url=location.href;
 if(navigator.share){navigator.share({title:t('share.friendTitle'),text:text,url:url}).catch(function(){})}
 else{try{navigator.clipboard.writeText(url)}catch(e){}toast(t('toast.shareCopied'))}}
function replay(g){closeModal();if(g.endless)startEndless();else{G=newGame(g.id)}}
function toMap(){sfx('ui_back');closeModal();G=null;setScene('map')}
function drawResult(m){var g=m.g,el=(performance.now()-m.t0)/1000;ctx.fillStyle='rgba(60,45,20,.6)';ctx.fillRect(0,0,W,H);var x=40,w=W-80,h=520,y=Math.max(20,H/2-h/2);ctx.fillStyle='#fffdf5';rr(x,y,w,h,28);ctx.fill();
 txt(g.endless?t('result.over'):g.win?t('result.win'):t('result.lose'),W/2,y+52,34,g.win?'#c98a12':'#e0594b');
 if(!g.endless&&g.win)for(var s=0;s<3;s++){var lit=s<g.stars&&el>.3+s*.35;icon(lit?'star':'star-empty',W/2+(s-1)*80,y+120-(s===1?14:0),lit?Math.min(76,56+(el-.3-s*.35)*400):64)}
 var yy=y+(g.endless||!g.win?110:190);txt(tf('result.score',g.score),W/2,yy,30);yy+=44;
 if(g.endless){txt(tf('result.best',P.endlessBest)+(g.newBest?'  '+t('result.newBest'):''),W/2,yy,18,'rgba(90,61,10,.7)');txt(tf('result.coins',g.coins),W/2,yy+34,19,'#c98a12')}
 else if(g.win){txt(tf('result.bonus',g.bonus),W/2,yy,17,'rgba(90,61,10,.7)');txt(tf('result.best',P.highScore)+(g.newBest?'  '+t('result.newBest'):''),W/2,yy+30,17,'rgba(90,61,10,.7)');txt(tf('result.coins',g.coins)+(g.questOk?t('result.coinsQuest'):''),W/2,yy+60,19,'#c98a12')}
 else txt(tf('result.retryTarget',g.lv.target),W/2,yy,19,'rgba(90,61,10,.8)');
 var by=y+h-190;
 if(!g.endless&&g.win&&g.id<50){btn('n',x+30,by,w-60,54,t('result.next'),true,function(){closeModal();startLevel(g.id+1)});by+=64;btn('r',x+30,by,w-60,48,t('pause.replay'),false,function(){replay(g)})}
 else{btn('r',x+30,by,w-60,54,t('result.retry'),true,function(){replay(g)})}
 btn('m',x+30,y+h-72,w-60,48,t('pause.toMap'),false,function(){toMap()})}

// ---------- render loop ----------
var last=performance.now();
function frame(ts){var dt=Math.min(.05,(ts-last)/1000);last=ts;update(dt);
 ctx.setTransform(dpr*K,0,0,dpr*K,0,0);ctx.clearRect(0,0,W,H);btns=[];
 if(scene==='map')drawMap(dt);else if(G)drawGame();
 if(modal){btns=[];if(modal.type==='intro')drawIntro(modal);else if(modal.type==='pause')drawPause(modal);else drawResult(modal)}
 CF.forEach(function(c){ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.r);ctx.fillStyle=c.c;ctx.fillRect(-4,-2,8,4);ctx.restore()});
 toasts.forEach(function(tt,i){ctx.globalAlpha=Math.min(1,tt.t*2);ctx.font='800 16px sans-serif';var w=ctx.measureText(tt.s).width+36;ctx.fillStyle='rgba(60,30,5,.9)';rr(W/2-w/2,H-60-i*40,w,34,17);ctx.fill();txt(tt.s,W/2,H-43-i*40,16,'#fff');ctx.globalAlpha=1});
 requestAnimationFrame(frame)}

// ---------- input (document-level) ----------
var ptr={down:false,x:0,y:0,sy:0,moved:false,hitId:null,lastY:0,lastT:0};
function lpos(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)/K,(e.clientY-r.top)/K]}
function hitBtn(x,y){for(var i=btns.length-1;i>=0;i--){var b=btns[i];if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)return b}return null}
function aimTo(g,x,y){var dx=x-W/2,dy=SY()-y;if(dy<20)dy=20;g.ang=Math.max(-1.4,Math.min(1.4,Math.atan2(dx,dy)))}
document.addEventListener('pointerdown',function(e){if(e.target.closest&&e.target.closest('#topbar,#devBtn'))return;firstGesture();var p=lpos(e);ptr.down=true;ptr.x=p[0];ptr.y=p[1];ptr.moved=false;ptr.sy=mapScroll;ptr.lastY=p[1];ptr.lastT=performance.now();var hb=hitBtn(p[0],p[1]);ptr.hitId=hb?hb.id:null;mapVel=0;
 if(scene==='game'&&G&&!modal&&!G.paused&&!ptr.hitId&&!G.fly&&!G.over&&G.cur){G.aiming=true;aimTo(G,p[0],p[1])}});
document.addEventListener('pointermove',function(e){if(!ptr.down)return;var p=lpos(e);
 if(scene==='map'&&!modal){if(Math.abs(p[1]-ptr.y)>6)ptr.moved=true;if(ptr.moved){var n2=performance.now();mapScroll=Math.max(0,Math.min(mapMax,ptr.sy+(p[1]-ptr.y)));mapVel=Math.max(-1500,Math.min(1500,(p[1]-ptr.lastY)/Math.max(.001,(n2-ptr.lastT)/1000)));ptr.lastY=p[1];ptr.lastT=n2}}
 else if(scene==='game'&&G&&G.aiming)aimTo(G,p[0],p[1])});
function release(e){if(!ptr.down)return;ptr.down=false;var p=lpos(e);
 if(modal){if(performance.now()-modalAt<250)return;var b=hitBtn(p[0],p[1]);if(b&&b.id===ptr.hitId&&!b.off)b.fn();return}
 if(scene==='map'){if(!ptr.moved){var b2=hitBtn(p[0],p[1]);if(b2&&b2.id===ptr.hitId&&!b2.off)b2.fn()}return}
 if(scene==='game'&&G){if(G.aiming){G.aiming=false;if(!G.paused&&!modal&&SY()-p[1]>20){shoot(G);G.aimBoost=false}}else{var b3=hitBtn(p[0],p[1]);if(b3&&b3.id===ptr.hitId&&!b3.off)b3.fn()}}}
document.addEventListener('pointerup',release);document.addEventListener('pointercancel',function(){ptr.down=false;if(G)G.aiming=false});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&scene==='game'&&G){if(modal&&modal.type==='pause'){G.paused=false;closeModal()}else if(!modal)pauseGame(G)}});
document.addEventListener('visibilitychange',function(){if(document.hidden&&scene==='game'&&G&&!modal&&!G.over)pauseGame(G)});
mapInit();requestAnimationFrame(frame);
})();
