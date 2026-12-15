(function () {
  'use strict';
  var __modules = {};
  function __require(p) { var k = String(p).replace(/^\.\//, "").replace(/\.js$/, ""); if (!Object.prototype.hasOwnProperty.call(__modules, k)) throw new Error("farm module not loaded: " + p); return __modules[k]; }
  function __define(name, fn) { var module = { exports: {} }; fn(__require, module, module.exports); __modules[name] = module.exports; }
  __define("util", function (require, module, exports) {
// 通用工具
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeOutBack = (t) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
module.exports = { mulberry32, shuffle, clamp, lerp, easeOutCubic, easeOutBack };

  });
  __define("config", function (require, module, exports) {
// 全局配置：游戏名、关卡数、颜色、分数规则、道具次数
module.exports = {
  GAME_NAME: '农场泡泡大战',
  LEVEL_COUNT: 50,
  STORAGE_KEY: 'farm-bubble-blast.progress.v1',
  // 棋盘值：0 空，1-6 六色，7 彩虹，8 炸弹，9 金泡泡
  COLOR_NAMES: ['', '红', '蓝', '黄', '绿', '紫', '青'],
  BUBBLE_KEYS: ['', 'red', 'blue', 'yellow', 'green', 'purple', 'orange', 'rainbow', 'bomb'],
  // 图片加载失败时的 Canvas 兜底颜色 [主色, 高光, 暗部]
  COLORS: {
    1: ['#e53935', '#ff9e97', '#8e1b1b'],
    2: ['#1e88e5', '#8cc4ff', '#0d3f78'],
    3: ['#fdd835', '#fff8b0', '#a88a00'],
    4: ['#43a047', '#a5e8a0', '#1b5e20'],
    5: ['#8e24aa', '#d9a0ee', '#4a1260'],
    6: ['#3bd7dc', '#a8ecf0', '#1a7a80'],
  },
  SCORE: { pop: 10, popExtra: 10, drop: 20, dropBonus: 10, comboStep: 10, shotLeft: 30 },
  ITEMS: { aim: 2, swap: 2 },
  // 剩余发数 ≤ 该值时，出球只给「直线打得到、且能立刻消除」的颜色
  SHOTS_LOW: 6,
  BOARD: { COLS: 12, MAX_ROWS: 16, DANGER_ROW: 14 },
  REWARD: { bombMin: 4, rainbowMin: 5 },
  AIM_BOUNCES: { normal: 2, boosted: 4 },
  COMBO_MAX: 8,
  // 狂热：连消达到 3 次后自动进入，瞄准线延长到 4 次反弹、得分再乘 1.25
  FEVER: { combo: 3, mult: 1.25 },
  // 每关的奖励任务，完成后额外金币
  QUEST: { coins: 25 },
  // 金泡泡：收集后额外分数、返还 1 发、下一发变成炸弹
  GOLD: { bonus: 300, shots: 1, minCount: 2, extraFromTier: 4 },
  PUSH: { endless: 40 },
  BOMB_RADIUS: 3.7,
  ENDLESS: { rows: 5, colors: 5 },
  DEV_KEY: 'farm-bubble-blast.dev.v1',
  // 分享：卡片用当前画面截图，标题与 query 参数格式按官方文档
  SHARE: {
    FRIEND_TITLE: '农场泡泡大战：三连消泡泡，来一局？',
    TIMELINE_TITLE: '农场泡泡大战：一炮三连，越消越上瘾',
  },
};

  });
  __define("i18n", function (require, module, exports) {
// 双语：画布上全部可见文字（按钮、HUD、弹层、提示、任务、难度名、分享文案）。
// 语言：读站内 playmini_lang（首页切换写入，与页面 game.js 同一个键）。
// - 浏览器：localStorage 存在；没存过默认英文（与站内 game.js 一致）。
// - 微信小游戏 / node 测试：没有 localStorage，默认中文
//   （微信版本来就是中文；node 三套测试按中文写，不断言英文）。
// 语言在模块加载时定一次：站内没有页内切换语言的入口，切语言要重进页面。
'use strict';
function detectLang() {
  try {
    if (typeof localStorage !== 'undefined' && localStorage) {
      const v = localStorage.getItem('playmini_lang');
      return v === 'zh' ? 'zh' : 'en';
    }
  } catch (e) { /* 无存储 */ }
  return 'zh';
}
const LANG = detectLang();
const STR = {
  zh: {
    'dev.on': '开发模式已开启：全部关卡可进',
    'dev.off': '开发模式已关闭',
    'dev.label': '开发模式',
    'dev.toggle': '开发模式：{0}',
    'dev.onShort': '开',
    'dev.offShort': '关',
    'splash.start': '开始游戏',
    'map.endless': '无尽模式',
    'shape.pyramid': '金字塔',
    'shape.hourglass': '沙漏',
    'shape.arch': '拱门',
    'shape.columns': '竖井',
    'shape.steps': '阶梯',
    'feat.holes': '空洞{0}',
    'feat.slots': '窄缝口袋×{0}',
    'feat.bridge': '悬空桥',
    'feat.plain': '平整泡泡墙',
    'list.sep': '、',
    'level': '第{0}关',
    'intro.target': '目标分',
    'intro.bubbles': '泡泡',
    'intro.bubblesCount': '{0} 个',
    'intro.colors': '颜色',
    'intro.colorsCount': '{0} 种',
    'intro.push': '下压',
    'intro.pushEvery': '每 {0} 秒一行',
    'intro.feature': '特色',
    'intro.quest': '任务',
    'intro.none': '无',
    'invite.withScore': '好友邀请：对方拿了 {0} 分，来挑战一下！',
    'invite.noScore': '好友邀请，来挑战一下！',
    'btn.accept': '接受挑战',
    'btn.start': '开始',
    'btn.back': '返回',
    'toast.locked': '先通关上一关',
    'toast.noShot': '这里打不出去',
    'toast.aimFever': '狂热期间瞄准线已经延长',
    'toast.aimExtended': '瞄准线已延长',
    'toast.feverSoon': '再连一发就进入狂热！',
    'toast.invite': '好友邀请：第{0}关',
    'toast.inviteScore': '好友邀请：第{0}关（对方拿了 {1} 分）',
    'toast.shareUnsupported': '当前微信版本不支持主动分享，请点右上角菜单',
    'fx.questDone': '任务达成！',
    'fx.questCoins': '过关额外 +{0} 金币',
    'fx.fever': '狂热模式！',
    'fx.feverSub': '瞄准线延长，得分再提升',
    'fx.feverBonus': '狂热加成 +{0}',
    'fx.gold': '金泡泡 +{0}！',
    'fx.refund': '返还 {0} 发 + 炸弹泡泡',
    'fx.bomb': '炸弹爆炸！',
    'fx.rainbow': '彩虹消除！',
    'fx.combo': '连消×{0}！',
    'fx.chain': '连锁×{0}！',
    'fx.pocket': '命中口袋！双倍！',
    'fx.big': '大消除！',
    'fx.rewardRainbow': '获得彩虹泡泡！',
    'fx.rewardBomb': '获得炸弹泡泡！',
    'fx.drop': '掉落+{0}',
    'fx.refill': '补充三排泡泡！',
    'fx.push3': '三排泡泡下压！',
    'fx.push1': '泡泡下压！',
    'shooter.next': '下一个',
    'shooter.aim': '延长',
    'shooter.swap': '换球',
    'hud.endless': '无尽',
    'hud.quest': '任务 {0}/{1}',
    'hud.score': '分数 {0}',
    'hud.fever': '狂热',
    'hud.best': '最佳 {0}',
    'hud.target': '目标 {0}',
    'hud.bubbles': '泡泡',
    'hud.unlimited': '不限',
    'pause.title': '暂停',
    'pause.resume': '继续',
    'pause.replay': '重玩',
    'pause.toMap': '回地图',
    'pause.music': '音乐：',
    'pause.sfx': '音效：',
    'pause.share': '分享给好友',
    'result.over': '游戏结束',
    'result.win': '过关啦！',
    'result.lose': '挑战失败',
    'result.score': '得分 {0}',
    'result.bonus': '剩余泡泡奖励 +{0}',
    'result.best': '最佳纪录 {0}',
    'result.retryTarget': '目标 {0}，再试一次吧',
    'result.newBest': '新纪录！',
    'result.coins': '金币 +{0}',
    'result.coinsQuest': '（任务达成）',
    'result.next': '下一关',
    'result.retry': '重试',
    'result.share': '分享',
    'tier.0': '入门',
    'tier.1': '简单',
    'tier.2': '中等',
    'tier.3': '较难',
    'tier.4': '困难',
    'tier.5': '挑战',
    'tier.6': '高手',
    'tier.7': '大师',
    'tier.8': '传奇',
    'tier.9': '神话',
    'tier.endless': '无尽',
    'quest.pocket': '命中窄缝口袋 {0} 次',
    'quest.drop': '让 {0} 个泡泡掉落',
    'quest.combo': '达成连消 ×{0}',
    'quest.gold': '收集 {0} 个金泡泡',
    'quest.pop': '累计消除 {0} 个泡泡',
    'tip.slotsBridge': '窄缝口袋得分双倍，打断悬空桥能让整片掉落',
    'tip.slots': '把同色球射进窄缝口袋，得分双倍',
    'tip.bridge': '打断悬空桥的支撑，下方整片一起掉落',
    'tip.columns': '顺着竖井把球打到深处',
    'tip.arch': '拱门两侧是薄弱点，从下方掏空最快',
    'tip.hourglass': '从细颈处打穿，上下两片会分开',
    'tip.pyramid': '越往下越窄，从底部掏空更容易',
    'tip.steps': '沿着阶梯掏，别让上层卡太久',
    'tip.default': '保持连消不断线，倍率最高 ×8',
    'share.friendTitle': '农场泡泡大战：三连消泡泡，来一局？',
    'share.timelineTitle': '农场泡泡大战：一炮三连，越消越上瘾',
    'share.endless': '无尽模式我打了 {0} 分，你能超过吗？',
    'share.win': '我通关第 {0} 关拿了 {1} 分，来挑战一下？',
    'share.over': '第 {0} 关就差一点，帮我一起消泡泡！',
    'share.playing': '我在第 {0} 关拿了 {1} 分，来挑战一下？',
    'share.level': '我在第 {0} 关，一起来消泡泡？',
    'share.best': '我最高打到 {0} 分，你能超过吗？',
  },
  en: {
    'dev.on': 'Dev mode on: all levels unlocked',
    'dev.off': 'Dev mode off',
    'dev.label': 'Dev mode',
    'dev.toggle': 'Dev mode: {0}',
    'dev.onShort': 'On',
    'dev.offShort': 'Off',
    'splash.start': 'Start Game',
    'map.endless': 'Endless Mode',
    'shape.pyramid': 'Pyramid',
    'shape.hourglass': 'Hourglass',
    'shape.arch': 'Arch',
    'shape.columns': 'Shaft',
    'shape.steps': 'Steps',
    'feat.holes': 'Holes ×{0}',
    'feat.slots': 'Pocket ×{0}',
    'feat.bridge': 'Hanging bridge',
    'feat.plain': 'Flat bubble wall',
    'list.sep': ', ',
    'level': 'Level {0}',
    'intro.target': 'Target',
    'intro.bubbles': 'Bubbles',
    'intro.bubblesCount': '{0}',
    'intro.colors': 'Colors',
    'intro.colorsCount': '{0}',
    'intro.push': 'Push',
    'intro.pushEvery': '1 row / {0}s',
    'intro.feature': 'Layout',
    'intro.quest': 'Quest',
    'intro.none': 'None',
    'invite.withScore': 'Friend invite: they scored {0} — beat them!',
    'invite.noScore': 'Friend invite — come play!',
    'btn.accept': 'Accept',
    'btn.start': 'Start',
    'btn.back': 'Back',
    'toast.locked': 'Clear the previous level first',
    'toast.noShot': "Can't shoot here",
    'toast.aimFever': 'Aim line is already extended in Fever',
    'toast.aimExtended': 'Aim line extended',
    'toast.feverSoon': 'One more combo for Fever!',
    'toast.invite': 'Friend invite: Level {0}',
    'toast.inviteScore': 'Friend invite: Level {0} · {1} pts',
    'toast.shareUnsupported': 'Sharing is not supported here',
    'fx.questDone': 'Quest complete!',
    'fx.questCoins': 'Level bonus +{0} coins',
    'fx.fever': 'FEVER MODE!',
    'fx.feverSub': 'Longer aim line, higher scores',
    'fx.feverBonus': 'Fever bonus +{0}',
    'fx.gold': 'Gold bubble +{0}!',
    'fx.refund': '+{0} shots + bomb bubble',
    'fx.bomb': 'Bomb blast!',
    'fx.rainbow': 'Rainbow clear!',
    'fx.combo': 'Combo ×{0}!',
    'fx.chain': 'Chain ×{0}!',
    'fx.pocket': 'Pocket hit! Double!',
    'fx.big': 'Big clear!',
    'fx.rewardRainbow': 'Got a rainbow bubble!',
    'fx.rewardBomb': 'Got a bomb bubble!',
    'fx.drop': 'Drop +{0}',
    'fx.refill': 'Refilled 3 rows!',
    'fx.push3': '3 rows pushed down!',
    'fx.push1': 'Bubbles pushed down!',
    'shooter.next': 'Next',
    'shooter.aim': 'Extend',
    'shooter.swap': 'Swap',
    'hud.endless': 'Endless',
    'hud.quest': 'Quest {0}/{1}',
    'hud.score': 'Score {0}',
    'hud.fever': 'FEVER',
    'hud.best': 'Best {0}',
    'hud.target': 'Target {0}',
    'hud.bubbles': 'Bubbles',
    'hud.unlimited': '∞',
    'pause.title': 'Paused',
    'pause.resume': 'Resume',
    'pause.replay': 'Replay',
    'pause.toMap': 'Back to Map',
    'pause.music': 'Music: ',
    'pause.sfx': 'Sound: ',
    'pause.share': 'Share',
    'result.over': 'Game Over',
    'result.win': 'Level Clear!',
    'result.lose': 'Failed',
    'result.score': 'Score {0}',
    'result.bonus': 'Leftover bonus +{0}',
    'result.best': 'Best {0}',
    'result.retryTarget': 'Target {0} — try again!',
    'result.newBest': 'New best!',
    'result.coins': 'Coins +{0}',
    'result.coinsQuest': ' (quest done)',
    'result.next': 'Next Level',
    'result.retry': 'Retry',
    'result.share': 'Share',
    // 难度名取短版：地图/页眉/介绍三处药丸宽度有限，长名会溢出
    'tier.0': 'Rookie',
    'tier.1': 'Easy',
    'tier.2': 'Medium',
    'tier.3': 'Tricky',
    'tier.4': 'Hard',
    'tier.5': 'Elite',
    'tier.6': 'Expert',
    'tier.7': 'Master',
    'tier.8': 'Legend',
    'tier.9': 'Mythic',
    'tier.endless': 'Endless',
    'quest.pocket': 'Hit the pocket ×{0}',
    'quest.drop': 'Drop {0} bubbles',
    'quest.combo': 'Reach combo ×{0}',
    'quest.gold': 'Collect {0} gold bubbles',
    'quest.pop': 'Pop {0} bubbles total',
    'tip.slotsBridge': 'Pocket hits score double; break the bridge to drop the whole patch',
    'tip.slots': 'Shoot matching bubbles into the pocket for double points',
    'tip.bridge': 'Break the bridge supports to drop everything below',
    'tip.columns': 'Shoot deep down the shaft',
    'tip.arch': 'The arch sides are weak — clear from below',
    'tip.hourglass': 'Break through the narrow neck to split it in two',
    'tip.pyramid': 'It narrows downward — clear from the bottom',
    'tip.steps': 'Work along the steps; don’t let the top stall',
    'tip.default': 'Keep the combo going — up to ×8',
    'share.friendTitle': 'Farm Bubble Blast: pop 3 in a row — come play?',
    'share.timelineTitle': 'Farm Bubble Blast: one shot, triple pop — addictive!',
    'share.endless': 'I scored {0} in Endless Mode — can you beat it?',
    'share.win': 'I cleared Level {0} with {1} points — challenge me?',
    'share.over': 'So close on Level {0} — help me pop bubbles!',
    'share.playing': 'I’m on Level {0} with {1} points — come play?',
    'share.level': 'I’m on Level {0} — come pop bubbles with me?',
    'share.best': 'My best is {0} — can you beat it?',
  },
};
function t(key) {
  const d = STR[LANG] || STR.zh;
  const v = d[key];
  if (v !== undefined) return v;
  if (LANG !== 'zh' && STR.zh[key] !== undefined) return STR.zh[key];
  return key;
}
// tf('level', 3) -> '第3关' / 'Level 3'；占位 {0} {1} 按参数顺序替换
function tf(key) {
  let s = t(key);
  for (let i = 1; i < arguments.length; i++) {
    s = s.split('{' + (i - 1) + '}').join(String(arguments[i]));
  }
  return s;
}
module.exports = { LANG: LANG, t: t, tf: tf, STR: STR };

  });
  __define("board", function (require, module, exports) {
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

  });
  __define("levels", function (require, module, exports) {
// 50 关配置：10 档难度（入门/简单/中等/较难/困难/挑战/高手/大师/传奇/神话），
// 颜色数、行数、目标分、布局形状、下压间隔逐档拉开；每关还带一个奖励任务。
const CFG = require('./config');
const I18N = require('./i18n');
const Board = require('./board');
const U = require('./util');

const TIERS = [
  { name: I18N.t('tier.0'), color: '#43a047' }, { name: I18N.t('tier.1'), color: '#1e88e5' },
  { name: I18N.t('tier.2'), color: '#f9a825' }, { name: I18N.t('tier.3'), color: '#fb8c00' },
  { name: I18N.t('tier.4'), color: '#e53935' }, { name: I18N.t('tier.5'), color: '#8e24aa' },
  { name: I18N.t('tier.6'), color: '#00acc1' }, { name: I18N.t('tier.7'), color: '#5e35b1' },
  { name: I18N.t('tier.8'), color: '#d81b60' }, { name: I18N.t('tier.9'), color: '#455a64' },
];
const tierOf = (id) => Math.floor((id - 1) / 5);
// 颜色数：第 1–3 关只有红蓝黄（色相差最大），之后依次加绿、紫、橙
const COLORS_BY_LEVEL = [3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6];
const PALETTE_ORDER = [1, 2, 3, 4, 5, 6]; // 红、蓝、黄、绿、紫、橙：按色相距离从大到小加入
const ROWS_BY_TIER = [5, 6, 7, 8, 8, 9, 9, 9, 9, 9];
// 下压间隔（秒）：入门 45，按难度逐档加速，神话 5（最快）；首行下压 = 间隔 + 15 秒
const PUSH_BY_TIER = [45, 39, 34, 25, 22, 19, 16, 13, 10, 8];
const SHOT_FACTOR = [0.86, 0.72, 0.62, 0.54, 0.48, 0.43, 0.42, 0.41, 0.40, 0.39];
// 每关目标分 = 基础分 × 难度系数，再取整到 50。
// 系数按难度逐档递增，神话档正好翻倍（×2）；基础分保留各关棋盘/布局的差异。
const TARGET_COEF = [1, 1.1, 1.2, 1.3, 1.4, 1.5, 2, 2.2, 2.4, 3];
const TARGET_BASE = [
  1800, 1900, 2050, 2150, 2300, 2400, 2550, 2650, 2800, 2950,
  3000, 3150, 3300, 3500, 2950, 3500, 3700, 3850, 4050, 3450,
  4000, 4200, 4400, 4350, 3900, 4400, 4600, 4150, 5000, 5200,
  4800, 3750, 5200, 4000, 5050, 5100, 4900, 3800, 5700, 5850,
  5400, 3850, 5800, 4650, 4150, 5700, 5900, 5850, 4850, 4100,
];

// 布局：形状（金字塔/沙漏/拱门/竖井/阶梯）+ 空洞 + 窄缝口袋 + 悬空桥
const SLOT3 = (xc) => ({ depth: 3, w: 2.5, xc });
const SLOT4 = (xc) => ({ depth: 4, w: 2.5, xc });
const SLOT5 = (xc) => ({ depth: 5, w: 2.5, xc });
const LAYOUTS = [
  // 入门：平整墙起步，随后是阶梯、拱门、竖井、金字塔
  [{}, { shape: 'steps' }, { shape: 'arch' }, { shape: 'columns' }, { shape: 'pyramid' }],
  // 简单：开始有空洞和更多形状
  [{ holes: 2, shape: 'pyramid' }, { holes: 2, shape: 'hourglass' }, { holes: 2, shape: 'columns' },
    { holes: 3, shape: 'arch' }, { holes: 3, shape: 'steps' }],
  // 中等：第一次见到窄缝口袋
  [{ holes: 3, shape: 'arch' }, { holes: 3, slots: [{ depth: 2, w: 3.5 }] },
    { holes: 3, slots: [{ depth: 2, w: 3.5 }], shape: 'pyramid' },
    { holes: 3, slots: [SLOT3(7)] }, { holes: 3, slots: [SLOT3(7)], shape: 'hourglass' }],
  // 较难：口袋 + 悬空桥
  [{ holes: 4, slots: [{ depth: 3, w: 3.5 }], shape: 'columns' }, { holes: 4, slots: [{ depth: 3, w: 3.5 }] },
    { holes: 4, slots: [SLOT3(7)], bridge: true },
    { holes: 4, slots: [SLOT3(7)], bridge: true, shape: 'arch' },
    { holes: 4, slots: [SLOT3(7)], bridge: true, shape: 'pyramid' }],
  // 困难：双口袋
  [{ holes: 3, slots: [SLOT3(7), SLOT3(17)], bridge: true },
    { holes: 4, slots: [SLOT3(7), SLOT3(17)], bridge: true, shape: 'arch' },
    { holes: 4, slots: [SLOT3(7), SLOT3(17)], shape: 'pyramid' },
    { holes: 3, slots: [SLOT3(7), SLOT3(17)], bridge: true, shape: 'steps' },
    { holes: 4, slots: [SLOT3(7), SLOT3(17)], bridge: true, shape: 'arch' }],
  // 挑战：更深的窄缝
  [{ holes: 4, slots: [SLOT4(7), SLOT4(17)], bridge: true },
    { holes: 4, slots: [SLOT4(7), SLOT4(17)], bridge: true, shape: 'arch' },
    { holes: 5, slots: [SLOT4(7), SLOT4(17)], shape: 'pyramid' },
    { holes: 4, slots: [SLOT4(7), SLOT4(17)], bridge: true, shape: 'steps' },
    { holes: 4, slots: [SLOT4(7), SLOT4(17)], bridge: true, shape: 'arch' }],
  // 高手
  [{ holes: 4, slots: [SLOT4(7), SLOT4(17)], bridge: true, shape: 'arch' },
    { holes: 5, slots: [SLOT4(7), SLOT4(17)], shape: 'pyramid' },
    { holes: 5, slots: [SLOT4(7), SLOT4(17)], bridge: true },
    { holes: 5, slots: [SLOT4(7), SLOT4(17)], bridge: true, shape: 'arch' },
    { holes: 4, slots: [SLOT4(7), SLOT4(17)], shape: 'pyramid' }],
  // 大师
  [{ holes: 5, slots: [SLOT4(7), SLOT4(17)], bridge: true },
    { holes: 5, slots: [SLOT4(7), SLOT4(17)], bridge: true, shape: 'arch' },
    { holes: 5, slots: [SLOT4(7), SLOT4(17)], shape: 'pyramid' },
    { holes: 4, slots: [SLOT4(7), SLOT4(17)], bridge: true, shape: 'steps' },
    { holes: 5, slots: [SLOT4(7), SLOT4(17)], bridge: true, shape: 'arch' }],
  // 传奇
  [{ holes: 5, slots: [SLOT4(7), SLOT4(17)], bridge: true, shape: 'arch' },
    { holes: 5, slots: [SLOT4(7), SLOT4(17)], shape: 'pyramid' },
    { holes: 5, slots: [SLOT4(7), SLOT4(17)], bridge: true },
    { holes: 5, slots: [SLOT4(7), SLOT4(17)], bridge: true, shape: 'arch' },
    { holes: 5, slots: [SLOT4(7), SLOT4(17)], shape: 'pyramid' }],
  // 神话：最深的窄缝
  [{ holes: 5, slots: [SLOT5(7), SLOT5(17)] },
    { holes: 5, slots: [SLOT5(7), SLOT5(17)], bridge: true, shape: 'arch' },
    { holes: 5, slots: [SLOT5(7), SLOT5(17)], bridge: true },
    { holes: 5, slots: [SLOT5(7), SLOT5(17)], shape: 'arch' },
    { holes: 5, slots: [SLOT5(7), SLOT5(17)], bridge: true, shape: 'arch' }],
];

function layoutFor(id) {
  const t = tierOf(id), k = (id - 1) % 5;
  return Object.assign({}, LAYOUTS[t][k]);
}
// 每关的奖励任务：优先选和布局相关的（口袋→打口袋、桥→掉落），否则轮换消除/连消/金泡泡
function questFor(id, layout, tier, seed) {
  const pool = [];
  if (layout.slots) pool.push({ type: 'pocket', need: 1 });
  pool.push({ type: 'pop', need: 14 + tier * 3 });
  pool.push({ type: 'drop', need: 8 + tier });
  pool.push({ type: 'combo', need: 3 + (tier >= 5 ? 1 : 0) });
  if (tier >= 1) pool.push({ type: 'gold', need: CFG.GOLD.minCount });
  return pool[(id + seed) % pool.length];
}
function questText(q) {
  if (!q) return '';
  switch (q.type) {
    case 'pocket': return I18N.tf('quest.pocket', q.need);
    case 'drop': return I18N.tf('quest.drop', q.need);
    case 'combo': return I18N.tf('quest.combo', q.need);
    case 'gold': return I18N.tf('quest.gold', q.need);
    default: return I18N.tf('quest.pop', q.need);
  }
}
// 布局提示：进关前给玩家一个打法建议
function tipFor(layout) {
  if (layout.slots && layout.bridge) return I18N.t('tip.slotsBridge');
  if (layout.slots) return I18N.t('tip.slots');
  if (layout.bridge) return I18N.t('tip.bridge');
  if (layout.shape === 'columns') return I18N.t('tip.columns');
  if (layout.shape === 'arch') return I18N.t('tip.arch');
  if (layout.shape === 'hourglass') return I18N.t('tip.hourglass');
  if (layout.shape === 'pyramid') return I18N.t('tip.pyramid');
  if (layout.shape === 'steps') return I18N.t('tip.steps');
  return I18N.t('tip.default');
}

const SEED_FIX = { 23: 6014, 25: 6276, 26: 6407, 28: 6669, 29: 6800 }; // 经无头 AI 试玩筛选，使各档难度梯度平滑
function build() {
  const list = [];
  for (let i = 1; i <= CFG.LEVEL_COUNT; i++) {
    const t = tierOf(i), colors = COLORS_BY_LEVEL[i - 1], rows = ROWS_BY_TIER[t];
    const seed = SEED_FIX[i] || 1000 + i * 37;
    const palette = PALETTE_ORDER.slice(0, colors);
    const layout = layoutFor(i);
    const gold = CFG.GOLD.minCount + (t >= CFG.GOLD.extraFromTier ? 1 : 0);
    const b0 = Board.generate(rows, palette, U.mulberry32(seed), Object.assign({ gold: gold }, layout));
    const total = Board.countBubbles(b0);
    const shots = Math.round(total * SHOT_FACTOR[t] + 6);
    const target = Math.round(TARGET_BASE[i - 1] * TARGET_COEF[t] / 50) * 50;
    const push = PUSH_BY_TIER[t];
    const quest = questFor(i, layout, t, seed);
    list.push({
      id: i, tier: t, tierName: TIERS[t].name, tierColor: TIERS[t].color, rows, colors, palette, seed, layout, gold,
      shots, target, total, quest, questText: questText(quest), tip: tipFor(layout),
      star2: Math.round(target * 1.3 / 50) * 50, star3: Math.round(target * 1.65 / 50) * 50,
      pushInterval: push, pushFirst: push + 15, _board: b0,
    });
  }
  return list;
}
const LEVELS = build();
const get = (id) => LEVELS[id - 1];
// 每次开局拿到一份新的棋盘副本（同一关布局固定）
const makeBoard = (lv) => (lv._board ? Board.clone(lv._board) : Board.generate(lv.rows, lv.palette, U.mulberry32(lv.seed), Object.assign({ gold: lv.gold || CFG.GOLD.minCount }, lv.layout)));
function starsFor(level, score) {
  if (score >= level.star3) return 3;
  if (score >= level.star2) return 2;
  if (score >= level.target) return 1;
  return 0;
}
function endless() {
  const E = CFG.ENDLESS;
  const seed = (Date.now() % 100000) + 7;
  const palette = PALETTE_ORDER.slice(0, E.colors);
  const board = Board.generate(E.rows, palette, U.mulberry32(seed), { gold: CFG.GOLD.minCount, longRun: false });
  return { id: 0, endless: true, rows: E.rows, colors: E.colors, palette, seed, shots: Infinity, target: 0, star2: 0, star3: 0, tier: 1, tierName: I18N.t('tier.endless'), tierColor: '#8e24aa', pushInterval: CFG.PUSH.endless, pushFirst: CFG.PUSH.endless, layout: {}, gold: CFG.GOLD.minCount, quest: null, questText: '', tip: '', _board: board };
}
module.exports = { LEVELS, TIERS, tierOf, get, makeBoard, starsFor, endless, questText, tipFor };

  });
  __define("storage", function (require, module, exports) {
// 存档：纯逻辑，后端通过 getItem / setItem 注入，方便无头测试
const CFG = require('./config');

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
module.exports = { defaults, normalize, load, save, recordWin, isUnlocked };

  });
  __define("fx", function (require, module, exports) {
// 特效：粒子、冲击环、飘分、彩带、掉落泡泡、消除残影
const MAX_PARTICLES = 420;

class Fx {
  constructor() { this.clear(); }
  clear() { this.parts = []; this.rings = []; this.texts = []; this.confetti = []; this.falls = []; this.pops = []; }
  burst(x, y, color, n, speed) {
    for (let i = 0; i < n && this.parts.length < MAX_PARTICLES; i++) {
      const a = Math.random() * Math.PI * 2, v = (0.4 + Math.random()) * (speed || 150);
      this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0, max: 0.4 + Math.random() * 0.35, r: 2 + Math.random() * 3, color });
    }
  }
  ring(x, y, color, size) { this.rings.push({ x, y, color, size: size || 40, life: 0, max: 0.4 }); }
  text(x, y, str, size, color, max) { this.texts.push({ x, y, str, size, color, life: 0, max: max || 0.9 }); }
  pop(x, y, key, size) { this.pops.push({ x, y, key, size, life: 0, max: 0.2 }); }
  fall(x, y, key, size) { this.falls.push({ x, y, key, size, vx: (Math.random() - 0.5) * 90, vy: -60 - Math.random() * 60, life: 0, max: 0.9 }); }
  confettiBurst(w) {
    const cols = ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff', '#e040fb', '#ffab40'];
    for (let i = 0; i < 90 && this.confetti.length < 160; i++) {
      this.confetti.push({ x: Math.random() * w, y: -20 - Math.random() * 200, vx: (Math.random() - 0.5) * 60, vy: 90 + Math.random() * 140,
        rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10, w: 6 + Math.random() * 6, h: 4 + Math.random() * 4, color: cols[i % cols.length], life: 0, max: 4 });
    }
  }
  update(dt) {
    const step = (arr, fn) => { for (let i = arr.length - 1; i >= 0; i--) { const p = arr[i]; p.life += dt; if (p.life >= p.max) { arr.splice(i, 1); continue; } if (fn) fn(p); } };
    step(this.parts, (p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; });
    step(this.rings);
    step(this.texts, (p) => { p.y -= 38 * dt; });
    step(this.pops);
    step(this.falls, (p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; });
    step(this.confetti, (p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; });
  }
  // drawBubble(key,x,y,size) 由主程序传入
  draw(ctx, drawBubble) {
    this.pops.forEach((p) => {
      const t = p.life / p.max;
      ctx.globalAlpha = 1 - t; drawBubble(p.key, p.x, p.y, p.size * (1 + 0.35 * t)); ctx.globalAlpha = 1;
    });
    this.falls.forEach((p) => {
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.max); drawBubble(p.key, p.x, p.y, p.size); ctx.globalAlpha = 1;
    });
    this.rings.forEach((p) => {
      const t = p.life / p.max;
      ctx.globalAlpha = 0.8 * (1 - t); ctx.strokeStyle = p.color; ctx.lineWidth = 4 * (1 - t) + 1;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.3 + t), 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    });
    this.parts.forEach((p) => {
      ctx.globalAlpha = 1 - p.life / p.max; ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
    this.confetti.forEach((p) => {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.min(1, (p.max - p.life) * 2); ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
    });
    ctx.globalAlpha = 1;
    this.texts.forEach((p) => {
      const t = p.life / p.max, sc = t < 0.15 ? 0.6 + t / 0.15 * 0.6 : 1.2 - Math.min(0.2, (t - 0.15));
      ctx.save(); ctx.globalAlpha = Math.min(1, (1 - t) * 2); ctx.translate(p.x, p.y); ctx.scale(sc, sc);
      ctx.font = 'bold ' + Math.round(p.size) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(3, p.size * 0.2); ctx.strokeStyle = '#5a2d0c'; ctx.strokeText(p.str, 0, 0);
      ctx.fillStyle = p.color; ctx.fillText(p.str, 0, 0); ctx.restore();
    });
  }
}
module.exports = Fx;

  });
  __define("audio", function (require, module, exports) {
// 音效与背景音乐：全部用 Web Audio（wx.createWebAudioContext）合成，不使用任何音频文件。
// 环境不支持或初始化失败时所有调用静默跳过，绝不报错。
const state = { music: true, sfx: true };
const stats = { tones: 0, inited: false, failed: false };
let ctx = null, master = null, musicGain = null, sfxGain = null, timer = null, step = 0, nextTime = 0;

const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12);
const LADDER = [72, 74, 76, 79, 81, 84, 86, 88]; // C 大调五声音阶，消除音调随连消升高

function init() {
  if (stats.inited || stats.failed) return stats.inited;
  try {
    if (typeof wx === 'undefined' || typeof wx.createWebAudioContext !== 'function') { stats.failed = true; return false; }
    ctx = wx.createWebAudioContext();
    master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = state.music ? 0.16 : 0; musicGain.connect(master);
    sfxGain = ctx.createGain(); sfxGain.gain.value = state.sfx ? 0.5 : 0; sfxGain.connect(master);
    stats.inited = true;
    try { if (ctx.resume) ctx.resume(); } catch (e) { /* 静默 */ }
  } catch (e) { stats.failed = true; ctx = null; }
  return stats.inited;
}
function tone(freq, dur, o) {
  if (!ctx) return;
  try {
    o = o || {};
    const t = ctx.currentTime + (o.when || 0);
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (o.slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.slideTo), t + dur);
    const v = Math.max(0.0002, o.vol || 0.3);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + Math.min(0.02, dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(o.dest || sfxGain);
    osc.start(t); osc.stop(t + dur + 0.05);
    stats.tones++;
  } catch (e) { /* 静默 */ }
}
function play(name, n) {
  if (!state.sfx || !init()) return;
  const lv = Math.max(0, Math.min(LADDER.length - 1, (n || 0)));
  switch (name) {
    case 'shoot': tone(420, 0.14, { type: 'triangle', slideTo: 900, vol: 0.3 }); break;
    case 'stick': tone(240, 0.09, { type: 'square', vol: 0.18 }); break;
    case 'pop': { const f = NOTE(LADDER[lv]); tone(f, 0.16, { type: 'sine', vol: 0.4 }); tone(f * 1.5, 0.14, { type: 'triangle', vol: 0.22, when: 0.06 }); break; }
    case 'drop': tone(700, 0.4, { type: 'triangle', slideTo: 160, vol: 0.25 }); break;
    case 'bomb': tone(180, 0.45, { type: 'sawtooth', slideTo: 40, vol: 0.4 }); tone(90, 0.5, { type: 'square', slideTo: 30, vol: 0.3 }); break;
    case 'rainbow': [72, 76, 79, 84, 88, 91].forEach((m, i) => tone(NOTE(m), 0.18, { type: 'sine', vol: 0.3, when: i * 0.07 })); break;
    case 'combo': [76, 79, 84].forEach((m, i) => tone(NOTE(m), 0.15, { type: 'triangle', vol: 0.3, when: i * 0.06 })); break;
    case 'gold': [84, 88, 91, 96].forEach((m, i) => tone(NOTE(m), 0.18, { type: 'sine', vol: 0.32, when: i * 0.05 })); break;
    case 'fever': [72, 79, 84, 88, 91, 96].forEach((m, i) => tone(NOTE(m), 0.2, { type: 'square', vol: 0.22, when: i * 0.055 })); break;
    case 'quest': [79, 84, 88, 91].forEach((m, i) => tone(NOTE(m), 0.22, { type: 'triangle', vol: 0.3, when: i * 0.09 })); break;
    case 'win': [72, 76, 79, 84, 79, 84].forEach((m, i) => tone(NOTE(m), 0.26, { type: 'triangle', vol: 0.36, when: i * 0.15 })); break;
    case 'lose': [67, 64, 62, 55].forEach((m, i) => tone(NOTE(m), 0.32, { type: 'sine', vol: 0.34, when: i * 0.22 })); break;
    case 'warn': tone(880, 0.12, { type: 'square', vol: 0.18 }); tone(880, 0.12, { type: 'square', vol: 0.18, when: 0.2 }); break;
    case 'push': tone(150, 0.3, { type: 'sawtooth', slideTo: 90, vol: 0.3 }); break;
    case 'click': tone(700, 0.06, { type: 'triangle', vol: 0.25 }); break;
    default: break;
  }
}
// ---- 背景音乐：轻快的五声音阶旋律循环，音量很低 ----
const MELODY = [72, 76, 79, 76, 81, 79, 76, 74, 72, 76, 79, 84, 81, 79, 76, 74,
  74, 77, 81, 77, 79, 77, 74, 72, 71, 74, 79, 74, 76, 74, 72, 0];
const BASS = [48, 55, 45, 53, 43, 50, 48, 55]; // 每 4 个音一个低音
const STEP_SEC = 0.27;
function schedule() {
  if (!ctx || !state.music) return;
  try {
    while (nextTime < ctx.currentTime + 0.5) {
      const i = step % MELODY.length, m = MELODY[i];
      const when = Math.max(0, nextTime - ctx.currentTime);
      if (m) tone(NOTE(m), STEP_SEC * 0.9, { type: 'triangle', vol: 0.5, when, dest: musicGain });
      if (i % 4 === 0) tone(NOTE(BASS[(i / 4) % BASS.length]), STEP_SEC * 3.2, { type: 'sine', vol: 0.45, when, dest: musicGain });
      step++; nextTime += STEP_SEC;
    }
  } catch (e) { /* 静默 */ }
}
function playMusic() {
  if (!state.music || !init() || timer) return;
  try {
    nextTime = ctx.currentTime + 0.1;
    if (musicGain) musicGain.gain.value = 0.16;
    timer = setInterval(schedule, 150);
    schedule();
  } catch (e) { /* 静默 */ }
}
function stopMusic() {
  try { if (timer) { clearInterval(timer); timer = null; } if (musicGain) musicGain.gain.value = 0; } catch (e) { /* 静默 */ }
}
// 设置音乐/音效开关（静音按钮同时改两个）
function setEnabled(music, sfx) {
  state.music = !!music; state.sfx = !!sfx;
  try { if (sfxGain) sfxGain.gain.value = state.sfx ? 0.5 : 0; } catch (e) { /* 静默 */ }
  if (state.music) { if (stats.inited) playMusic(); } else stopMusic();
}
// 首次触摸时调用：浏览器/微信要求用户手势后才能出声
function unlock() { if (init()) { try { if (ctx.resume) ctx.resume(); } catch (e) { /* 静默 */ } if (state.music) playMusic(); } }
function register() { /* 预留：本项目不使用音频文件 */ }
function vibrate() {
  if (!state.sfx) return;
  try { if (typeof wx !== 'undefined' && wx.vibrateShort) wx.vibrateShort({ type: 'light' }); } catch (e) { /* 静默 */ }
}
module.exports = { register, setEnabled, play, playMusic, stopMusic, unlock, vibrate, state, stats };

  });
  __define("share", function (require, module, exports) {
// 分享：按微信官方文档接入「发送给朋友」和「分享到朋友圈」
// 文档：https://developers.weixin.qq.com/minigame/dev/guide/open-ability/share/share.html
// - 被动转发：wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
//   + wx.onShareAppMessage / wx.onShareTimeline 返回卡片内容
// - 主动转发：游戏内按钮调用 wx.shareAppMessage
// - 朋友圈目前是小游戏 Beta 能力，仅 Android，且只能从右上角菜单进入（无主动接口）
'use strict';
const CFG = require('./config');
const I18N = require('./i18n');

const MENUS = ['shareAppMessage', 'shareTimeline'];
// 中文用 config 里的原标题（用户定的微信分享文案）；英文用 i18n 表
const FRIEND_TITLE = I18N.LANG === 'en' ? I18N.t('share.friendTitle') : ((CFG.SHARE && CFG.SHARE.FRIEND_TITLE) || (CFG.GAME_NAME + '：三连消泡泡，来一局？'));
const TIMELINE_TITLE = I18N.LANG === 'en' ? I18N.t('share.timelineTitle') : ((CFG.SHARE && CFG.SHARE.TIMELINE_TITLE) || (CFG.GAME_NAME + '：一炮三连，越消越上瘾'));

let getState = null;   // 由 main.js 注入，返回当前场景快照
let onInvite = null;   // 由 main.js 注入，收到好友分享链接时回调
let getEnterCache = null;
let getImage = null;   // 由 main.js 注入：返回当前画布截图路径
const status = { menu: false, menus: [], friend: false, timeline: false };

/* ================= 环境兼容 ================= */
function fn(name) {
  try {
    if (typeof wx === 'undefined' || !wx || typeof wx[name] !== 'function') return null;
    return wx[name].bind(wx);
  } catch (e) { return null; }
}

/* ================= 分享卡片内容 ================= */
function snapshot() {
  let s = null;
  try { s = getState ? getState() : null; } catch (e) { s = null; }
  s = s || {};
  const level = typeof s.level === 'number' && s.level > 0 ? Math.floor(s.level) : 0;
  const score = typeof s.score === 'number' && s.score > 0 ? Math.floor(s.score) : 0;
  return {
    level: level,
    score: score,
    win: !!s.win,
    over: !!s.over,
    endless: !!s.endless,
    best: typeof s.best === 'number' && s.best > 0 ? Math.floor(s.best) : 0,
  };
}

function title(channel, s) {
  if (s.endless && s.score) return I18N.tf('share.endless', s.score);
  if (s.level && s.score) {
    if (s.win) return I18N.tf('share.win', s.level, s.score);
    if (s.over) return I18N.tf('share.over', s.level);
    return I18N.tf('share.playing', s.level, s.score);
  }
  if (s.level) return I18N.tf('share.level', s.level);
  if (s.best) return I18N.tf('share.best', s.best);
  return channel === 'timeline' ? TIMELINE_TITLE : FRIEND_TITLE;
}

// query 必须是 key1=val1&key2=val2，进入游戏后由 getLaunchOptionsSync / onShow 读取
function query(channel, s) {
  const parts = ['from=share', 'ch=' + channel];
  if (s.level) parts.push('lv=' + s.level);
  if (s.score) parts.push('sc=' + s.score);
  return parts.join('&');
}

// 分享图：拿不到截图时不传 imageUrl，微信会自动使用当前游戏画面
function snapshotImage() {
  if (!getImage) return '';
  try { return getImage() || ''; } catch (e) { return ''; }
}
function build(channel) {
  const ch = channel === 'timeline' ? 'timeline' : 'friend';
  const s = snapshot();
  const card = { title: title(ch, s), query: query(ch, s) };
  const img = snapshotImage();
  if (img) {
    card.imageUrl = img;
    if (ch === 'timeline') card.imagePreviewUrl = img; // 基础库 2.14.3+，低版本忽略
  }
  return card;
}

/* ================= 菜单入口：发送给朋友 + 分享到朋友圈 ================= */
function showMenu() {
  const show = fn('showShareMenu');
  if (!show) { status.menu = false; return false; }
  let retried = false;
  const basic = function () {
    if (retried) return;
    retried = true;
    // 2.11.3 以前不支持 menus，只能保证「发送给朋友」可用
    try {
      show({
        withShareTicket: false,
        success: function () { status.menu = true; status.menus = ['shareAppMessage']; },
        fail: function () { status.menu = false; },
      });
    } catch (e) { status.menu = false; }
  };
  try {
    const canIUse = fn('canIUse');
    if (canIUse && !canIUse('showShareMenu.object.menus')) { basic(); return false; }
    show({
      withShareTicket: false,
      menus: MENUS.slice(),
      success: function () { status.menu = true; status.menus = MENUS.slice(); },
      fail: basic,
    });
    return true;
  } catch (e) { basic(); return false; }
}

/* ================= 被动转发 ================= */
function register() {
  const onMsg = fn('onShareAppMessage');
  if (onMsg) {
    try { onMsg(function () { return build('friend'); }); status.friend = true; } catch (e) { status.friend = false; }
  }
  const onTimeline = fn('onShareTimeline');
  if (onTimeline) {
    try { onTimeline(function () { return build('timeline'); }); status.timeline = true; } catch (e) { status.timeline = false; }
  }
}

/* ================= 主动转发 ================= */
// done(ok, reason)：ok=false 时 reason 为 fail 的 errMsg 或 'unsupported'
function shareToFriend(done) {
  const share = fn('shareAppMessage');
  if (!share) { if (done) done(false, 'unsupported'); return false; }
  const card = build('friend');
  const opt = {
    title: card.title,
    query: card.query,
    success: function () { if (done) done(true, 'success'); },
    fail: function (err) { if (done) done(false, (err && err.errMsg) || 'fail'); },
  };
  if (card.imageUrl) opt.imageUrl = card.imageUrl;
  try {
    share(opt);
    return true;
  } catch (e) { if (done) done(false, 'throw'); return false; }
}

/* ================= 好友分享链接（进入参数） ================= */
function parseQuery(q) {
  const out = {};
  if (!q || typeof q !== 'string') return out;
  q.split('&').forEach(function (part) {
    if (!part) return;
    const i = part.indexOf('=');
    if (i <= 0) return;
    const k = part.slice(0, i), v = part.slice(i + 1);
    try { out[decodeURIComponent(k)] = decodeURIComponent(v.replace(/\+/g, ' ')); } catch (e) { /* 跳过非法编码 */ }
  });
  return out;
}

function inviteFrom(res) {
  if (!res) return null;
  const raw = res.query;
  const q = typeof raw === 'string' ? parseQuery(raw) : (raw && typeof raw === 'object' ? raw : null);
  if (!q || q.from !== 'share') return null;
  const level = parseInt(q.lv, 10);
  if (!isFinite(level) || level < 1 || level > CFG.LEVEL_COUNT) return null;
  const score = parseInt(q.sc, 10);
  return {
    level: level,
    score: isFinite(score) && score > 0 ? score : 0,
    channel: q.ch === 'timeline' ? 'timeline' : 'friend',
    query: typeof raw === 'string' ? raw : '',
  };
}

function handleEnter(res) {
  const inv = inviteFrom(res);
  if (inv && onInvite) { try { onInvite(inv); } catch (e) { /* 静默 */ } }
  return inv;
}

/* ================= 初始化 ================= */
function init(opts) {
  opts = opts || {};
  if (typeof opts.getState === 'function') getState = opts.getState;
  if (typeof opts.onInvite === 'function') onInvite = opts.onInvite;
  if (typeof opts.getImage === 'function') getImage = opts.getImage;
  register();
  showMenu();
  // 冷启动：优先 getEnterOptionsSync（2.20.1+），回退 getLaunchOptionsSync
  getEnterCache = fn('getEnterOptionsSync') || fn('getLaunchOptionsSync');
  if (getEnterCache) {
    try { handleEnter(getEnterCache()); } catch (e) { /* 静默 */ }
  }
  return status;
}

// 每次回到前台重新确认菜单入口（分享菜单状态可能在系统层面被重置）
function refresh() {
  return showMenu();
}

function debug() { return { menu: status.menu, menus: status.menus.slice(), friend: status.friend, timeline: status.timeline, shot: !!getImage }; }

module.exports = {
  init: init,
  refresh: refresh,
  debug: debug,
  build: build,
  shareToFriend: shareToFriend,
  parseQuery: parseQuery,
  inviteFrom: inviteFrom,
  handleEnter: handleEnter,
};

  });
  __define("main", function (require, module, exports) {
// 农场泡泡大战：画布、布局、输入、渲染、流程（启动屏 / 地图 / 游戏 / 结算 / 暂停）
'use strict';
const CFG = require('./config');
const I18N = require('./i18n');
// 双语：_t(key) 取当前语言字符串，_tf(key, ...) 带 {0} {1} 占位
const _t = I18N.t, _tf = I18N.tf;
const Board = require('./board');
const Levels = require('./levels');
const Store = require('./storage');
const U = require('./util');
const Audio = require('./audio');
const Fx = require('./fx');
const Share = require('./share');

/* ================= 画布与布局 ================= */
const canvas = wx.createCanvas();
const ctx = canvas.getContext('2d');
let W = 375, H = 667, DPR = 2, S = 1, SAFE_TOP = 20, SAFE_BOT = 0, HEAD_TOP = 60;

function initCanvas() {
  let info = {};
  try { info = wx.getSystemInfoSync() || {}; } catch (e) { info = {}; }
  W = info.windowWidth || 375; H = info.windowHeight || 667; DPR = info.pixelRatio || 2;
  SAFE_TOP = Math.max(info.statusBarHeight || 0, (info.safeArea && info.safeArea.top) || 0, 16);
  SAFE_BOT = info.safeArea && info.safeArea.bottom ? Math.max(0, H - info.safeArea.bottom) : 0;
  S = U.clamp(Math.min(W / 375, H / 667), 0.8, 1.3);
  HEAD_TOP = SAFE_TOP + 40 * S; // 避开右上角胶囊按钮
  try {
    const m = wx.getMenuButtonBoundingClientRect && wx.getMenuButtonBoundingClientRect();
    if (m && m.bottom) HEAD_TOP = Math.max(HEAD_TOP, m.bottom + 4);
  } catch (e) { /* 静默 */ }
  try { canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR); } catch (e) { /* 静默 */ }
  ctx.setTransform ? ctx.setTransform(DPR, 0, 0, DPR, 0, 0) : ctx.scale(DPR, DPR);
}
initCanvas();

/* ================= 存档 ================= */
const backend = {
  getItem: (k) => { try { return wx.getStorageSync(k); } catch (e) { return ''; } },
  setItem: (k, v) => { try { wx.setStorageSync(k, v); } catch (e) { /* 静默 */ } },
};
let P = Store.load(backend);
Audio.setEnabled(P.music, P.sfx);
const saveP = () => Store.save(backend, P);

/* ================= 泡泡图片（失败走 Canvas 兜底） ================= */
const BUBBLE_FILES = {
  red: 'images/bubbles/red.webp',
  blue: 'images/bubbles/blue.webp',
  yellow: 'images/bubbles/yellow.webp',
  green: 'images/bubbles/green.webp',
  purple: 'images/bubbles/purple.webp',
  orange: 'images/bubbles/orange.webp',
  rainbow: 'images/bubbles/rainbow.webp',
  bomb: 'images/bubbles/bomb.webp',
};
const bubbleImages = {};
function loadBubbleImages() {
  Object.keys(BUBBLE_FILES).forEach(function (key) {
    try {
      const img = wx.createImage();
      img._loaded = false;
      img.onload = function () { img._loaded = true; };
      img.onerror = function () { img._loaded = false; };
      img.src = BUBBLE_FILES[key];
      bubbleImages[key] = img;
    } catch (e) { /* 兜底：保持未加载 */ }
  });
}
// 金泡泡：金色渐变 + 闪光星星 + 高光（不使用图片，减少包体）
function drawGoldBubble(x, y, size) {
  const r = size / 2;
  const g = ctx.createRadialGradient(x - r * 0.34, y - r * 0.42, r * 0.08, x, y, r);
  g.addColorStop(0, '#fffde7'); g.addColorStop(0.42, '#ffe082'); g.addColorStop(0.78, '#f9a825'); g.addColorStop(1, '#b8860b');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 0.95, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,248,200,0.9)'; ctx.lineWidth = Math.max(1.5, r * 0.09); ctx.beginPath(); ctx.arc(x, y, r * 0.95, 0, 7); ctx.stroke();
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(T * 1.6) * 0.28);
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.15 : r * 0.48; ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); }
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.ellipse(x - r * 0.34, y - r * 0.42, r * 0.2, r * 0.12, -0.6, 0, 7); ctx.fill();
}
function drawBubbleFallback(key, x, y, size) {
  if (key === 'gold') { drawGoldBubble(x, y, size); return; }
  const r = size / 2;
  ctx.save();
  if (key === 'rainbow') {
    const cols = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa'];
    for (let i = 0; i < 6; i++) { ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, i * Math.PI / 3, (i + 1) * Math.PI / 3); ctx.closePath(); ctx.fill(); }
  } else if (key === 'bomb') {
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, '#777'); g.addColorStop(1, '#151515');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 0.88, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#a0742a'; ctx.lineWidth = Math.max(2, r * 0.14); ctx.beginPath(); ctx.moveTo(x + r * 0.3, y - r * 0.75); ctx.quadraticCurveTo(x + r * 0.7, y - r * 1.05, x + r * 0.9, y - r * 0.85); ctx.stroke();
    ctx.fillStyle = '#ffeb3b'; ctx.beginPath(); ctx.arc(x + r * 0.9, y - r * 0.85, r * 0.2, 0, Math.PI * 2); ctx.fill();
  } else {
    const idx = CFG.BUBBLE_KEYS.indexOf(key);
    const c = CFG.COLORS[idx] || ['#999', '#ddd', '#555'];
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, c[1]); g.addColorStop(0.45, c[0]); g.addColorStop(1, c[2]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 0.95, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.ellipse(x - r * 0.35, y - r * 0.42, r * 0.28, r * 0.17, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
function drawBubble(key, x, y, size) {
  const img = bubbleImages[key];
  if (img && img._loaded) { ctx.drawImage(img, x - size / 2, y - size / 2, size, size); return; }
  drawBubbleFallback(key, x, y, size);
}

/* ================= UI 小图标（失败走 Canvas 兜底） ================= */
const UI_FILES = {
  star: 'images/ui/star.webp',
  coin: 'images/ui/coin.webp',
  lock: 'images/ui/lock.webp',
  trophy: 'images/ui/trophy.webp',
  soundOn: 'images/ui/sound-on.webp',
  soundOff: 'images/ui/sound-off.webp',
  pause: 'images/ui/pause.webp',
  play: 'images/ui/play.webp',
};
const uiImages = {};
function loadUIImages() {
  Object.keys(UI_FILES).forEach(function (key) {
    try {
      const img = wx.createImage();
      img._loaded = false;
      img.onload = function () { img._loaded = true; };
      img.onerror = function () { img._loaded = false; };
      img.src = UI_FILES[key];
      uiImages[key] = img;
    } catch (e) { /* 兜底：保持未加载 */ }
  });
}
function drawUIFallback(key, x, y, size) {
  const r = size / 2;
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
  if (key === 'star') {
    ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.42 : r * 0.92; ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } ctx.closePath();
    ctx.fillStyle = '#ffd740'; ctx.fill(); ctx.lineWidth = Math.max(1.5, r * 0.12); ctx.strokeStyle = '#b8860b'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.arc(-r * 0.22, -r * 0.3, r * 0.12, 0, Math.PI * 2); ctx.fill();
  } else if (key === 'coin') {
    ctx.fillStyle = '#ffd740'; ctx.beginPath(); ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = r * 0.12; ctx.strokeStyle = '#b8860b'; ctx.stroke();
    ctx.strokeStyle = '#e0a800'; ctx.lineWidth = r * 0.1; ctx.beginPath(); ctx.arc(0, 0, r * 0.6, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#b8860b'; ctx.fillRect(-r * 0.08, -r * 0.35, r * 0.16, r * 0.7);
  } else if (key === 'lock') {
    const g = ctx.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#f4f4f4'); g.addColorStop(0.5, '#9aa4ad'); g.addColorStop(1, '#5d6670');
    ctx.strokeStyle = g; ctx.lineWidth = r * 0.26; ctx.beginPath(); ctx.arc(0, -r * 0.12, r * 0.42, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r * 0.42, -r * 0.12); ctx.lineTo(-r * 0.42, r * 0.08); ctx.moveTo(r * 0.42, -r * 0.12); ctx.lineTo(r * 0.42, r * 0.08); ctx.stroke();
    rr(-r * 0.62, -r * 0.05, r * 1.24, r * 0.95, r * 0.18); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = r * 0.07; ctx.strokeStyle = '#3f464d'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(-r * 0.5, 0, r * 0.18, r * 0.7);
    ctx.fillStyle = '#3f464d'; ctx.beginPath(); ctx.arc(0, r * 0.32, r * 0.13, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(-r * 0.05, r * 0.32, r * 0.1, r * 0.3);
  } else if (key === 'trophy') {
    ctx.fillStyle = '#ffd740'; ctx.strokeStyle = '#b8860b'; ctx.lineWidth = r * 0.1;
    ctx.beginPath(); ctx.moveTo(-r * 0.55, -r * 0.7); ctx.lineTo(r * 0.55, -r * 0.7); ctx.lineTo(r * 0.4, r * 0.1); ctx.quadraticCurveTo(0, r * 0.55, -r * 0.4, r * 0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-r * 0.62, -r * 0.38, r * 0.25, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke(); ctx.beginPath(); ctx.arc(r * 0.62, -r * 0.38, r * 0.25, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    ctx.fillRect(-r * 0.1, r * 0.3, r * 0.2, r * 0.3); rr(-r * 0.4, r * 0.6, r * 0.8, r * 0.22, r * 0.06); ctx.fill(); ctx.stroke();
  } else if (key === 'soundOn' || key === 'soundOff') {
    ctx.fillStyle = '#5a3a1a'; ctx.beginPath(); ctx.moveTo(-r * 0.7, -r * 0.25); ctx.lineTo(-r * 0.3, -r * 0.25); ctx.lineTo(r * 0.1, -r * 0.65); ctx.lineTo(r * 0.1, r * 0.65); ctx.lineTo(-r * 0.3, r * 0.25); ctx.lineTo(-r * 0.7, r * 0.25); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = key === 'soundOn' ? '#5a3a1a' : '#e0473b'; ctx.lineWidth = r * 0.14; ctx.lineCap = 'round';
    if (key === 'soundOn') { ctx.beginPath(); ctx.arc(r * 0.1, 0, r * 0.45, -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(r * 0.1, 0, r * 0.8, -0.9, 0.9); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(r * 0.35, -r * 0.35); ctx.lineTo(r * 0.85, r * 0.35); ctx.moveTo(r * 0.85, -r * 0.35); ctx.lineTo(r * 0.35, r * 0.35); ctx.stroke(); }
  } else if (key === 'pause' || key === 'play') {
    ctx.fillStyle = key === 'pause' ? '#3f8fe0' : '#4fae2a'; ctx.beginPath(); ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = r * 0.1; ctx.strokeStyle = key === 'pause' ? '#1f5fa8' : '#2c7a16'; ctx.stroke();
    ctx.fillStyle = '#fff';
    if (key === 'pause') { ctx.fillRect(-r * 0.32, -r * 0.4, r * 0.24, r * 0.8); ctx.fillRect(r * 0.08, -r * 0.4, r * 0.24, r * 0.8); }
    else { ctx.beginPath(); ctx.moveTo(-r * 0.25, -r * 0.45); ctx.lineTo(r * 0.5, 0); ctx.lineTo(-r * 0.25, r * 0.45); ctx.closePath(); ctx.fill(); }
  }
  ctx.restore();
}
function drawUI(key, x, y, size, alpha) {
  const img = uiImages[key];
  ctx.save();
  if (alpha !== undefined) ctx.globalAlpha = alpha;
  if (img && img._loaded) ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
  else drawUIFallback(key, x, y, size);
  ctx.restore();
}

/* ================= 大卡通图（rev3 设计改版新增，rev4 扩充）：小车底座、炮筒、奶牛、
   整张背景图（第一页和玩法页共用）、农场动物 6 张、房子/树/栅栏/草垛 =================
   图片长宽比：cart-base 256x167（约 1.53），cannon 128x403（约 0.318），cow-hero 256x414（约 0.62，
   rev4 绿幕抠色重制：白色皮毛完全不透明），bg-main 750x1334（9:16），house 256x267，
   tree 192x233，fence 320x152（约 2.1），haystack 192x155，动物 192 宽（cow-small/horse
   为侧面宽体，文件内含透明留白，按文件长宽比画）。画图时按此比例给宽高，避免拉伸
   变形；加载失败走旧的 Canvas 画法兜底。 */
const HERO_FILES = {
  cartBase: 'images/ui/cart-base.webp',
  cannon: 'images/ui/cannon.webp',
  cowHero: 'images/ui/cow-hero.webp',
  bgMain: 'images/bg/bg-main.webp',
  chicken: 'images/ui/chicken.webp',
  duck: 'images/ui/duck.webp',
  sheep: 'images/ui/sheep.webp',
  cowSmall: 'images/ui/cow-small.webp',
  horse: 'images/ui/horse.webp',
  pig: 'images/ui/pig.webp',
  house: 'images/ui/house.webp',
  tree: 'images/ui/tree.webp',
  fence: 'images/ui/fence.webp',
  haystack: 'images/ui/haystack.webp',
};
const heroImages = {};
function loadHeroImages() {
  Object.keys(HERO_FILES).forEach(function (key) {
    try {
      const img = wx.createImage();
      img._loaded = false;
      img.onload = function () { img._loaded = true; };
      img.onerror = function () { img._loaded = false; };
      img.src = HERO_FILES[key];
      heroImages[key] = img;
    } catch (e) { /* 兜底：保持未加载 */ }
  });
}
// 按中心点画一张大卡通图；加载成功返回 true，失败返回 false（调用方走 Canvas 兜底）
function drawHero(key, x, y, w, h) {
  const img = heroImages[key];
  if (img && img._loaded) { ctx.drawImage(img, x - w / 2, y - h / 2, w, h); return true; }
  return false;
}
// 整张背景图铺满全屏；加载成功返回 true，失败返回 false（调用方画渐变兜底）
function drawBg() {
  const img = heroImages.bgMain;
  if (img && img._loaded) { ctx.drawImage(img, 0, 0, W, H); return true; }
  return false;
}
// 按脚底中心画一张动物/物件图；dir=-1 时水平翻转；加载成功返回 true，失败返回 false
function drawImgFoot(key, x, y, w, h, dir) {
  const img = heroImages[key];
  if (img && img._loaded) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir || 1, 1);
    ctx.drawImage(img, -w / 2, -h, w, h); ctx.restore(); return true;
  }
  return false;
}

const keyOf = (v) => (v === Board.GOLD ? 'gold' : CFG.BUBBLE_KEYS[v]);
function drawBubbleV(v, x, y, size) {
  if (v >= 7) { // 特殊泡泡加一圈淡淡的发光边框
    ctx.save();
    ctx.strokeStyle = v === 7 ? 'rgba(255,255,255,0.85)' : v === Board.GOLD ? 'rgba(255,240,150,0.95)' : 'rgba(255,214,90,0.9)';
    ctx.lineWidth = Math.max(2, size * 0.07);
    ctx.beginPath(); ctx.arc(x, y, size / 2 + 1, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 0.25; ctx.fillStyle = v === 7 ? '#fff' : '#ffd54f';
    ctx.beginPath(); ctx.arc(x, y, size / 2 + 4 + Math.sin(T * 6) * 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  if (v === Board.GOLD) { drawGoldBubble(x, y, size); return; }
  drawBubble(keyOf(v), x, y, size);
}

/* ================= 绘制基础件 ================= */
let T = 0; // 全局时间（秒）
function rr(x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function txt(str, x, y, size, color, align, stroke) {
  ctx.font = 'bold ' + Math.round(size) + 'px sans-serif';
  ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
  if (stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2, size * 0.2); ctx.strokeStyle = stroke; ctx.strokeText(str, x, y); }
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}
// 按当前字号量一段文字的像素宽（药丸/徽标按英文名长短自适应宽度）
function textW(str, size) { ctx.font = 'bold ' + Math.round(size) + 'px sans-serif'; try { return ctx.measureText(str).width; } catch (e) { return String(str).length * size * 0.6; } }
function vGrad(y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach((s) => g.addColorStop(s[0], s[1]));
  return g;
}
function starPath(x, y, R) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? R * 0.45 : R;
    ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  ctx.closePath();
}
function drawStar(x, y, R, on) { drawUI('star', x, y, R * 2.3, on ? 1 : 0.28); }
function woodPanel(x, y, w, h, rad) {
  rr(x, y + 3 * S, w, h, rad); ctx.fillStyle = 'rgba(90,60,20,0.22)'; ctx.fill();
  rr(x, y, w, h, rad); ctx.fillStyle = vGrad(y, y + h, [[0, '#e8c48a'], [1, '#c08a4a']]); ctx.fill();
  ctx.lineWidth = 2.5 * S; ctx.strokeStyle = '#8a5f2e'; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5 * S; rr(x + 3 * S, y + 3 * S, w - 6 * S, h - 6 * S, rad * 0.7); ctx.stroke();
}
// 统一风格的半透明圆角面板
function glassPanel(x, y, w, h, r, a) {
  rr(x, y + 2 * S, w, h, r); ctx.fillStyle = 'rgba(60,30,0,0.08)'; ctx.fill();
  rr(x, y, w, h, r); ctx.fillStyle = 'rgba(255,255,255,' + (a || 0.66) + ')'; ctx.fill();
  ctx.lineWidth = 1.5 * S; ctx.strokeStyle = 'rgba(120,85,50,0.2)'; ctx.stroke();
}
function paperPanel(x, y, w, h) {
  woodPanel(x, y, w, h, 18 * S);
  rr(x + 8 * S, y + 8 * S, w - 16 * S, h - 16 * S, 12 * S); ctx.fillStyle = '#fff8e6'; ctx.fill();
  ctx.lineWidth = 2 * S; ctx.strokeStyle = '#e3cd9e'; ctx.stroke();
}

/* ---- 按钮（命中区域每帧重建，按下有缩放反馈） ---- */
let hits = [];
const touch = { down: false, x: 0, y: 0, sx: 0, sy: 0, key: null, fn: null, moved: false };
const BTN = {
  green: ['#c8f0a8', '#7cc94f', '#4a9a2e'],
  yellow: ['#ffedb0', '#f8c95e', '#c08a1a'],
  brown: ['#eec39a', '#c98d4e', '#8a5a28'],
  red: ['#ffbcae', '#ee6a5e', '#b03a2e'],
};
function button(label, x, y, w, h, style, fn, fontSize, icon) {
  const key = label + '@' + Math.round(x) + ',' + Math.round(y);
  hits.push({ x, y, w, h, fn, key });
  const pressed = touch.down && touch.key === key;
  const c = BTN[style] || BTN.green;
  // 英文标签比中文长：字号自适应缩小，不超出按钮（中文标签都放得下，不受影响）
  let fs = fontSize || h * 0.45;
  const avail = w - (icon ? h * 0.6 : 0) - 12 * S, lw = textW(label, fs);
  if (lw > avail) fs = Math.max(10 * S, fs * avail / lw);
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2); const sc = pressed ? 0.93 : 1; ctx.scale(sc, sc); ctx.translate(-w / 2, -h / 2);
  rr(0, 3 * S, w, h, h * 0.4); ctx.fillStyle = 'rgba(60,30,0,0.22)'; ctx.fill();
  rr(0, 0, w, h, h * 0.4); ctx.fillStyle = vGrad(0, h, [[0, c[0]], [1, c[1]]]); ctx.fill();
  ctx.lineWidth = 2 * S; ctx.strokeStyle = c[2]; ctx.stroke();
  rr(5 * S, 3 * S, w - 10 * S, h * 0.36, h * 0.18); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fill();
  if (icon) { drawUI(icon, h * 0.62, h / 2, h * 0.62); txt(label, w / 2 + h * 0.3, h / 2 + 1 * S, fs, '#fff', 'center', c[2]); }
  else txt(label, w / 2, h / 2 + 1 * S, fs, '#fff', 'center', c[2]);
  ctx.restore();
}
function roundIcon(cx, cy, r, key, fn, drawIcon, badge, disabled) {
  const k = 'ri' + key + Math.round(cx) + ',' + Math.round(cy);
  hits.push({ x: cx - r, y: cy - r, w: r * 2, h: r * 2, fn, key: k });
  const pressed = touch.down && touch.key === k;
  ctx.save(); ctx.translate(cx, cy); const sc = pressed ? 0.92 : 1; ctx.scale(sc, sc);
  if (disabled) ctx.globalAlpha = 0.5;
  ctx.fillStyle = 'rgba(60,30,0,0.16)'; ctx.beginPath(); ctx.arc(0, 2.5 * S, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.78)'; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 2 * S; ctx.strokeStyle = 'rgba(120,80,40,0.45)'; ctx.stroke();
  drawIcon(r);
  if (badge !== undefined) {
    ctx.fillStyle = '#e0473b'; ctx.beginPath(); ctx.arc(r * 0.72, -r * 0.72, r * 0.38, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2 * S; ctx.strokeStyle = '#fff'; ctx.stroke();
    txt(String(badge), r * 0.72, -r * 0.72 + 1, r * 0.5, '#fff');
  }
  ctx.restore();
}

/* ================= 农场道具与动物（全部 Canvas 绘制） ================= */
function cloud(x, y, s, alpha) {
  ctx.fillStyle = 'rgba(255,255,255,' + (alpha || 0.9) + ')';
  ctx.beginPath(); ctx.arc(x, y, 14 * s, 0, 7); ctx.arc(x + 16 * s, y - 7 * s, 17 * s, 0, 7); ctx.arc(x + 34 * s, y, 14 * s, 0, 7);
  ctx.rect(x, y, 34 * s, 14 * s); ctx.fill();
}
function drawWindmill(x, y, s, t) { // (x,y) 为塔底中心
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#e8d5b0'; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(18, 0); ctx.lineTo(11, -70); ctx.lineTo(-11, -70); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#b5532f'; ctx.beginPath(); ctx.moveTo(-15, -68); ctx.lineTo(0, -92); ctx.lineTo(15, -68); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a4a21'; rr(-6, -18, 12, 18, 5); ctx.fill();
  ctx.fillStyle = '#7ec0ee'; ctx.fillRect(-4, -48, 8, 10);
  ctx.translate(0, -66); ctx.rotate(t * 0.5);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.rect(3, -9, 46, 18); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3, 0); ctx.lineTo(49, 0); ctx.moveTo(26, -9); ctx.lineTo(26, 9); ctx.stroke();
  }
  ctx.fillStyle = '#7a4a21'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fill();
  ctx.restore();
}
function drawHouse(x, y, s) { // 红顶木屋，(x,y) 为底边中心
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.ellipse(0, 1, 32, 6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8c48a'; ctx.fillRect(-24, -30, 48, 30);
  ctx.strokeStyle = '#a77b3f'; ctx.lineWidth = 1; for (let i = -24; i < 24; i += 8) { ctx.beginPath(); ctx.moveTo(i, -30); ctx.lineTo(i, 0); ctx.stroke(); }
  ctx.fillStyle = '#c8412f'; ctx.beginPath(); ctx.moveTo(-30, -28); ctx.lineTo(0, -54); ctx.lineTo(30, -28); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8c2a1c'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#7a4a21'; rr(-6, -18, 12, 18, 3); ctx.fill();
  ctx.fillStyle = '#9ad3f5'; ctx.fillRect(10, -24, 9, 9); ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 1.5; ctx.strokeRect(10, -24, 9, 9);
  ctx.fillStyle = '#8c5a2b'; ctx.fillRect(-19, -52, 7, 14);
  ctx.restore();
}
function drawBarn(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.beginPath(); ctx.ellipse(0, 1, 50, 8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.moveTo(-44, 0); ctx.lineTo(-44, -44); ctx.lineTo(-30, -66); ctx.lineTo(30, -66); ctx.lineTo(44, -44); ctx.lineTo(44, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#a93226'; ctx.fillRect(-22, -36, 44, 36);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.strokeRect(-22, -36, 44, 36);
  ctx.beginPath(); ctx.moveTo(-22, -36); ctx.lineTo(22, 0); ctx.moveTo(22, -36); ctx.lineTo(-22, 0); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -54, 6, 0, 7); ctx.fill();
  ctx.restore();
}
function drawTree(x, y, s, kind) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.13)'; ctx.beginPath(); ctx.ellipse(0, 1, 16, 4, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#7a4a21'; ctx.fillRect(-3, -18, 6, 18);
  ctx.fillStyle = kind ? '#4f9d3a' : '#5db044';
  ctx.beginPath(); ctx.arc(0, -30, 15, 0, 7); ctx.arc(-11, -22, 11, 0, 7); ctx.arc(11, -22, 11, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.arc(-5, -34, 6, 0, 7); ctx.fill();
  ctx.restore();
}
function drawFence(x, y, w, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const n = Math.max(2, Math.round(w / 14));
  ctx.fillStyle = '#e8c48a'; ctx.strokeStyle = '#8a5a26'; ctx.lineWidth = 1.5;
  ctx.fillRect(0, -16, w, 3); ctx.strokeRect(0, -16, w, 3); ctx.fillRect(0, -8, w, 3); ctx.strokeRect(0, -8, w, 3);
  for (let i = 0; i <= n; i++) { const px = (w / n) * i; rr(px - 3, -22, 6, 22, 2); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
function drawFlower(x, y, c) {
  ctx.fillStyle = c; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x + Math.cos(i * 1.256) * 2.6, y + Math.sin(i * 1.256) * 2.6, 1.8, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#fff59d'; ctx.beginPath(); ctx.arc(x, y, 1.5, 0, 7); ctx.fill();
}
// 动物：(x,y) 为脚底；dir 1 朝右 / -1 朝左；t 为动画时间
function drawCow(x, y, s, dir, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  const b = Math.sin(t * 6) * 1;
  ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.beginPath(); ctx.ellipse(0, 1, 18, 4, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(-12, -14, 4, 14); ctx.fillRect(7, -14, 4, 14);
  ctx.fillStyle = '#444'; ctx.fillRect(-12, -3, 4, 3); ctx.fillRect(7, -3, 4, 3);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, -20 + b, 17, 11, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#333'; ctx.beginPath(); ctx.ellipse(-5, -22 + b, 5, 4, 0.3, 0, 7); ctx.ellipse(6, -17 + b, 4, 3, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(17, -27 + b + Math.sin(t * 2) * 1.5, 8, 7, 0.2, 0, 7); ctx.fill();
  ctx.fillStyle = '#f4a6a6'; ctx.beginPath(); ctx.ellipse(21, -24 + b, 4.5, 3.5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(16, -29 + b, 1.2, 0, 7); ctx.fill();
  ctx.fillStyle = '#f2e6c4'; ctx.fillRect(13, -35 + b, 2, 4); ctx.fillStyle = '#444'; ctx.beginPath(); ctx.ellipse(11, -30 + b, 3, 2, 0.5, 0, 7); ctx.fill();
  ctx.restore();
}
function drawSheep(x, y, s, dir, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.beginPath(); ctx.ellipse(0, 1, 14, 3, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#4a3b30'; ctx.fillRect(-8, -9, 3, 9); ctx.fillRect(5, -9, 3, 9);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-6, -15, 7, 0, 7); ctx.arc(1, -18, 8, 0, 7); ctx.arc(8, -15, 7, 0, 7); ctx.arc(0, -11, 8, 0, 7); ctx.fill();
  ctx.fillStyle = '#3d2f26'; ctx.beginPath(); ctx.ellipse(13, -15 + Math.sin(t * 2) * 1.2, 5, 5.5, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(12, -20, 2.5, 0, 7); ctx.fill();
  ctx.restore();
}
function drawHorse(x, y, s, dir, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  const b = Math.sin(t * 5) * 1;
  ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.beginPath(); ctx.ellipse(0, 1, 20, 4, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#8d5524'; ctx.fillRect(-13, -18, 4, 18); ctx.fillRect(9, -18, 4, 18); ctx.fillRect(-7, -18, 3, 17); ctx.fillRect(15 - 7, -18, 3, 17);
  ctx.fillStyle = '#5a3416'; ctx.fillRect(-13, -3, 4, 3); ctx.fillRect(9, -3, 4, 3);
  ctx.fillStyle = '#a0662c'; ctx.beginPath(); ctx.ellipse(0, -24 + b, 18, 10, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(10, -28 + b); ctx.lineTo(20, -42 + b); ctx.lineTo(27, -38 + b); ctx.lineTo(18, -22 + b); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(26, -37 + b + Math.sin(t * 2), 7, 4.5, 0.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#3b2210'; ctx.beginPath(); ctx.moveTo(12, -40 + b); ctx.lineTo(20, -44 + b); ctx.lineTo(14, -28 + b); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-19, -22 + b, 3, 9, 0.5 + Math.sin(t * 4) * 0.2, 0, 7); ctx.fill();
  ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(24, -40 + b, 1.2, 0, 7); ctx.fill();
  ctx.restore();
}
function drawChicken(x, y, s, dir, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  const peck = Math.max(0, Math.sin(t * 5)) * 3;
  ctx.fillStyle = '#e0a03a'; ctx.fillRect(-2, -6, 1.5, 6); ctx.fillRect(2, -6, 1.5, 6);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, -11, 8, 6.5, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(7, -16 + peck, 4.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#e53935'; ctx.beginPath(); ctx.arc(7, -21 + peck, 2.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffa000'; ctx.beginPath(); ctx.moveTo(11, -16 + peck); ctx.lineTo(15, -15 + peck); ctx.lineTo(11, -14 + peck); ctx.fill();
  ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(8, -17 + peck, 0.9, 0, 7); ctx.fill();
  ctx.fillStyle = '#eee'; ctx.beginPath(); ctx.ellipse(-4, -12, 4, 3, 0.6, 0, 7); ctx.fill();
  ctx.restore();
}
function drawDuck(x, y, s, dir, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  const b = Math.sin(t * 4) * 1;
  ctx.fillStyle = '#ff9800'; ctx.fillRect(-3, -4, 2, 4); ctx.fillRect(2, -4, 2, 4);
  ctx.fillStyle = '#ffe033'; ctx.beginPath(); ctx.ellipse(0, -10 + b, 9, 6.5, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(7, -17 + b, 5, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffb300'; ctx.beginPath(); ctx.ellipse(-1, -10 + b, 5, 3, 0.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff7a00'; ctx.beginPath(); ctx.ellipse(12, -16 + b, 3.5, 1.8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(8, -18 + b, 1, 0, 7); ctx.fill();
  ctx.restore();
}
function drawPig(x, y, s, dir, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  const b = Math.sin(t * 5) * 0.8;
  ctx.fillStyle = '#f08ca0'; ctx.fillRect(-9, -7, 4, 7); ctx.fillRect(5, -7, 4, 7);
  ctx.fillStyle = '#ffb3c1'; ctx.beginPath(); ctx.ellipse(0, -13 + b, 14, 9, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(13, -15 + b, 7, 0, 7); ctx.fill();
  ctx.fillStyle = '#f08ca0'; ctx.beginPath(); ctx.ellipse(18, -14 + b, 3.2, 2.6, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(10, -21 + b); ctx.lineTo(13, -26 + b); ctx.lineTo(15, -20 + b); ctx.fill();
  ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(14, -17 + b, 1, 0, 7); ctx.fill();
  ctx.strokeStyle = '#f08ca0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(-16, -14 + b, 3, 0, 4.5); ctx.stroke();
  ctx.restore();
}
// 启动屏主角：戴草帽、穿背带裤、张开双臂跳跃的奶牛
function drawCowHero(x, y, s, t) {
  const jump = Math.abs(Math.sin(t * 3));
  const yo = -jump * 30 * s;
  ctx.fillStyle = 'rgba(0,0,0,' + (0.2 - jump * 0.08) + ')';
  ctx.beginPath(); ctx.ellipse(x, y + 4 * s, (38 - jump * 8) * s, 8 * s, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(x, y + yo); ctx.scale(s, s);
  const kick = Math.sin(t * 6) * 4;
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 2;
  rr(-18, 22, 13, 24 + kick, 6); ctx.fill(); ctx.stroke(); rr(5, 22, 13, 24 - kick, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5b3a1c'; rr(-20, 42 + kick, 17, 8, 4); ctx.fill(); rr(3, 42 - kick, 17, 8, 4); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 4, 28, 32, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2b2b2b'; ctx.beginPath(); ctx.ellipse(-16, -6, 9, 12, 0.4, 0, 7); ctx.fill();
  const wig = Math.sin(t * 6) * 5;
  ctx.lineCap = 'round';
  [[-1, 1], [1, -1]].forEach(([sg, ph]) => {
    ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 15;
    ctx.beginPath(); ctx.moveTo(sg * 22, -6); ctx.lineTo(sg * 56, -30 + wig * ph); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(sg * 22, -6); ctx.lineTo(sg * 56, -30 + wig * ph); ctx.stroke();
    ctx.fillStyle = '#5b3a1c'; ctx.beginPath(); ctx.arc(sg * 58, -32 + wig * ph, 7, 0, 7); ctx.fill();
  });
  ctx.lineCap = 'butt';
  ctx.fillStyle = '#2f7fd6'; rr(-22, 8, 44, 32, 9); ctx.fill(); ctx.strokeStyle = '#1b4f8f'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillRect(-18, -14, 7, 24); ctx.fillRect(11, -14, 7, 24);
  ctx.fillStyle = '#ffd740'; ctx.beginPath(); ctx.arc(-14, 6, 3.5, 0, 7); ctx.arc(14, 6, 3.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#1b4f8f'; rr(-9, 20, 18, 13, 4); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(-29, -44, 8, 5, -0.5, 0, 7); ctx.ellipse(29, -44, 8, 5, 0.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#f4a6a6'; ctx.beginPath(); ctx.ellipse(-29, -44, 4.5, 2.6, -0.5, 0, 7); ctx.ellipse(29, -44, 4.5, 2.6, 0.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, -36, 26, 23, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f4a6a6'; ctx.beginPath(); ctx.ellipse(0, -26, 16, 11, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7a3a3a'; ctx.beginPath(); ctx.ellipse(-6, -26, 2.2, 3, 0, 0, 7); ctx.ellipse(6, -26, 2.2, 3, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#222'; ctx.beginPath(); ctx.ellipse(-10, -42, 3.6, 4.6, 0, 0, 7); ctx.ellipse(10, -42, 3.6, 4.6, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-11, -43.5, 1.4, 0, 7); ctx.arc(9, -43.5, 1.4, 0, 7); ctx.fill();
  ctx.strokeStyle = '#7a3a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -22, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.fillStyle = '#e9dcb0'; ctx.beginPath(); ctx.moveTo(-14, -55); ctx.lineTo(-18, -66); ctx.lineTo(-9, -57); ctx.moveTo(14, -55); ctx.lineTo(18, -66); ctx.lineTo(9, -57); ctx.fill();
  ctx.fillStyle = '#e9b949'; ctx.strokeStyle = '#a87812'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, -55, 40, 10, 0, 0, 7); ctx.fill(); ctx.stroke();
  rr(-18, -76, 36, 24, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d6372b'; ctx.fillRect(-18, -62, 36, 6);
  ctx.strokeStyle = '#a87812'; ctx.lineWidth = 1; for (let i = -14; i < 18; i += 6) { ctx.beginPath(); ctx.moveTo(i, -74); ctx.lineTo(i, -64); ctx.stroke(); }
  ctx.restore();
}

/* ================= 开发模式 / 静音 ================= */
let DEV = false;
try { DEV = !!wx.getStorageSync(CFG.DEV_KEY); } catch (e) { DEV = false; }
function toggleDev() {
  DEV = !DEV;
  try { wx.setStorageSync(CFG.DEV_KEY, DEV ? '1' : ''); } catch (e) { /* 静默 */ }
  toast(DEV ? _t('dev.on') : _t('dev.off'));
}
const isMuted = () => !(P.music || P.sfx);
function toggleMute() {
  const on = !isMuted();
  P.music = !on; P.sfx = !on; // 音乐 + 音效一起静音，状态记入存档
  Audio.setEnabled(P.music, P.sfx); saveP();
  if (P.music) Audio.playMusic();
}
function muteButton(cx, cy, r) {
  roundIcon(cx, cy, r, 'mute', toggleMute, function (rad) { drawUI(isMuted() ? 'soundOff' : 'soundOn', 0, 0, rad * 1.35); });
}

/* ================= 背景 ================= */
const frng = U.mulberry32(77);
const FLOWERS = [];
for (let i = 0; i < 24; i++) FLOWERS.push({ x: frng(), y: frng(), c: ['#f4a7a7', '#f5e6a3', '#ffffff', '#e8a7c3', '#c3b8e0'][i % 5] });
function hillLayer(y0, amp, freq, phase, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, y0 + Math.sin(x * freq + phase) * amp);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
}
// 游戏页背景：整张背景图（和第一页共用一张），蓝天更蓝、草地更绿带小花；加载失败画渐变兜底
function drawCleanBg() {
  if (drawBg()) return;
  ctx.fillStyle = vGrad(0, H, [[0, '#2fa8f2'], [0.55, '#cfeeff'], [1, '#7ec850']]); ctx.fillRect(0, 0, W, H);
}

/* ================= 启动屏 ================= */
const SPLASH_BUBBLES = [], SPARKLES = [];
(function () {
  const r = U.mulberry32(5);
  for (let i = 0; i < 12; i++) SPLASH_BUBBLES.push({ x: 0.06 + r() * 0.88, y: 0.02 + r() * 0.2, s: 0.07 + r() * 0.05, v: 1 + Math.floor(r() * 6), p: r() * 6 });
  for (let i = 0; i < 14; i++) SPARKLES.push({ x: r(), y: r(), s: 1.5 + r() * 2.5, p: r() * 6, sp: 0.02 + r() * 0.04 });
})();
function walker(cx, range, speed, ph) { return { x: cx + Math.sin(T * speed + ph) * range, dir: Math.cos(T * speed + ph) >= 0 ? 1 : -1 }; }
function drawSplash() {
  // 整张背景图（第一页和玩法页共用）：蓝天更蓝、草地更绿带小花；加载失败画渐变兜底
  if (!drawBg()) {
    ctx.fillStyle = vGrad(0, H * 0.7, [[0, '#2fa8f2'], [0.65, '#bfe6ff'], [1, '#e8f7d8']]); ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = vGrad(H * 0.58, H, [[0, '#8ecb6a'], [1, '#5db85a']]); ctx.fillRect(0, H * 0.6, W, H * 0.4);
  }
  drawWindmill(W * 0.15, H * 0.62, 1.5 * S, T * 1.6);
  if (!drawImgFoot('house', W * 0.82, H * 0.62, 78 * S, 81 * S, 1)) drawBarn(W * 0.82, H * 0.62, 1.25 * S);
  if (!drawImgFoot('tree', W * 0.34, H * 0.62, 52 * S, 63 * S, 1)) drawTree(W * 0.34, H * 0.62, 1.2 * S, 0);
  if (!drawImgFoot('tree', W * 0.62, H * 0.61, 44 * S, 53 * S, 1)) drawTree(W * 0.62, H * 0.61, 1.0 * S, 1);
  if (!drawImgFoot('fence', W * 0.14, H * 0.66, 84 * S, 40 * S, 1)) drawFence(-8, H * 0.66, W * 0.3, 1.1 * S);
  if (!drawImgFoot('fence', W * 0.86, H * 0.66, 84 * S, 40 * S, 1)) drawFence(W * 0.72, H * 0.66, W * 0.32, 1.1 * S);
  // 小动物左右走动（只留两只，画面留白）
  let w = walker(W * 0.8, 30 * S, 0.5, 1);
  if (!drawImgFoot('sheep', w.x, H * 0.73, 54 * S, 55 * S, w.dir)) drawSheep(w.x, H * 0.73, 1.8 * S, w.dir, T);
  w = walker(W * 0.3, 26 * S, 0.9, 2);
  if (!drawImgFoot('chicken', w.x, H * 0.8, 48 * S, 48 * S, w.dir)) drawChicken(w.x, H * 0.8, 1.8 * S, w.dir, T);
  // 标题：柔和描边、弱光晕、轻微呼吸
  const ty = HEAD_TOP + 66 * S, size = Math.min(62 * S, (W - 16 * S) / 6.3), title = CFG.GAME_NAME;
  SPLASH_BUBBLES.forEach((b) => drawBubble(keyOf(b.v), b.x * W, ty - 46 * S + b.y * H * 0.55 + Math.sin(T * 2 + b.p) * 5 * S, b.s * W));
  const pulse = 1 + 0.02 * Math.sin(T * 2), glow = 0.1 + 0.07 * Math.sin(T * 2);
  ctx.save(); ctx.translate(W / 2, ty); ctx.scale(pulse, pulse);
  const cw = size * 1.04, x0 = -cw * title.length / 2 + cw / 2;
  for (let i = 0; i < title.length; i++) {
    const green = i < 2, cy = Math.sin(T * 3 + i * 0.8) * 2 * S;
    ctx.save(); ctx.translate(x0 + i * cw, cy); ctx.rotate(Math.sin(T * 2 + i) * 0.03);
    ctx.font = 'bold ' + Math.round(size) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = size * 0.5; ctx.strokeStyle = 'rgba(255,235,110,' + glow + ')'; ctx.strokeText(title[i], 0, 0);
    ctx.lineWidth = size * 0.3; ctx.strokeStyle = 'rgba(255,255,255,' + (glow + 0.15) + ')'; ctx.strokeText(title[i], 0, 0);
    ctx.lineWidth = size * 0.22; ctx.strokeStyle = '#6b4a26'; ctx.strokeText(title[i], 0, 3 * S);
    ctx.lineWidth = size * 0.12; ctx.strokeStyle = '#fff8e1'; ctx.strokeText(title[i], 0, 0);
    ctx.fillStyle = vGrad(-size / 2, size / 2, green ? [[0, '#b8e986'], [1, '#4caf50']] : [[0, '#fff9a0'], [1, '#ffb300']]); ctx.fillText(title[i], 0, 0);
    ctx.restore();
  }
  ctx.restore();
  // 奶牛：柔和光晕 + 卡通图（rev4 绿幕抠色，白色皮毛完全不透明），轻微上下浮动；加载失败走旧的 Canvas 奶牛兜底
  const hc = H * 0.64, halo = ctx.createRadialGradient(W / 2, hc - 20 * S, 10 * S, W / 2, hc - 20 * S, 130 * S);
  halo.addColorStop(0, 'rgba(255,248,190,' + (0.32 + 0.08 * Math.sin(T * 3)) + ')'); halo.addColorStop(1, 'rgba(255,248,190,0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(W / 2, hc - 20 * S, 130 * S, 0, 7); ctx.fill();
  const bob = -Math.abs(Math.sin(T * 2)) * 8 * S;
  ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.beginPath(); ctx.ellipse(W / 2, hc + 85 * S, 60 * S, 10 * S, 0, 0, 7); ctx.fill();
  if (!drawHero('cowHero', W / 2, hc - 10 * S + bob, 131 * S, 190 * S)) drawCowHero(W / 2, hc, 1.95 * S, T);
  // 开始按钮：更大、轻微脉动光晕、阴影
  const bw = 250 * S, bh = 70 * S, bx = (W - bw) / 2, by = H - SAFE_BOT - 104 * S, pu = 0.5 + 0.5 * Math.sin(T * 3);
  ctx.fillStyle = 'rgba(60,30,0,0.12)'; ctx.beginPath(); ctx.ellipse(W / 2, by + bh + 8 * S, bw * 0.46, 9 * S, 0, 0, 7); ctx.fill();
  rr(bx - 8 * S - pu * 8 * S, by - 8 * S - pu * 8 * S, bw + 16 * S + pu * 16 * S, bh + 16 * S + pu * 16 * S, bh * 0.6); ctx.fillStyle = 'rgba(255,240,130,' + (0.22 - pu * 0.12) + ')'; ctx.fill();
  button(_t('splash.start'), bx, by, bw, bh, 'green', function () { goMap(); }, 30 * S, 'play');
  ctx.globalAlpha = DEV ? 1 : 0.7;
  button(_tf('dev.toggle', DEV ? _t('dev.onShort') : _t('dev.offShort')), 10 * S, H - SAFE_BOT - 36 * S, 116 * S, 26 * S, DEV ? 'yellow' : 'brown', toggleDev, 12 * S);
  ctx.globalAlpha = 1;
  muteButton(W - 8 * S - 17 * S, HEAD_TOP + 14 * S, 17 * S);
}

/* ================= 关卡地图 ================= */
const MAP = { nodes: [], path: [], decor: [], prints: [], H: 0, scroll: 0, vel: 0, drag: false, ready: false, headH: 0 };
let introLv = null, introRect = null;
function initMap() {
  const step = 80 * S;
  MAP.H = 230 * S + (CFG.LEVEL_COUNT - 1) * step + 170 * S;
  MAP.nodes = []; MAP.path = [{ x: W / 2, y: MAP.H - 40 * S }];
  for (let i = 0; i < CFG.LEVEL_COUNT; i++) {
    const n = { id: i + 1, x: W / 2 + Math.sin(i * 0.85) * W * 0.27, y: MAP.H - 150 * S - i * step };
    MAP.nodes.push(n); MAP.path.push({ x: n.x, y: n.y });
  }
  const samples = [];
  for (let i = 0; i < MAP.path.length - 1; i++) {
    const a = MAP.path[i], b = MAP.path[i + 1], k = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 12);
    for (let j = 0; j <= k; j++) samples.push({ x: a.x + (b.x - a.x) * j / k, y: a.y + (b.y - a.y) * j / k });
  }
  MAP.prints = [];
  for (let i = 0; i + 3 < samples.length; i += 3) {
    const a = samples[i], b = samples[i + 3], ang = Math.atan2(b.y - a.y, b.x - a.x);
    MAP.prints.push({ x: a.x, y: a.y, a: ang, side: (i / 3) % 2 ? 1 : -1 });
  }
  const dist = (x, y) => { let m = 1e9; for (let i = 0; i < samples.length; i++) { const d = Math.hypot(samples[i].x - x, samples[i].y - y); if (d < m) m = d; } return m; };
  const rng = U.mulberry32(2024), items = [];
  const place = (type, n, minPath, minGap, yLo, yHi, extra) => {
    let placed = 0;
    for (let tries = 0; tries < n * 40 && placed < n; tries++) {
      const x = 24 * S + rng() * (W - 48 * S), y = yLo + rng() * (yHi - yLo);
      if (dist(x, y) < minPath) continue;
      if (items.some((o) => Math.hypot(o.x - x, (o.y - y) * 1.6) < minGap && o.big)) continue;
      items.push({ type: type, x: x, y: y, big: minGap > 20, p: rng() * 6, kind: Math.floor(rng() * 2), c: extra ? extra(rng) : null });
      placed++;
    }
  };
  const top = 260 * S, bot = MAP.H - 70 * S;
  place('house', 2, 76 * S, 90 * S, top + 40 * S, bot);
  place('haystack', 2, 76 * S, 90 * S, top + 40 * S, bot);
  place('tree', 18, 52 * S, 36 * S, top, bot);
  place('fence', 5, 56 * S, 70 * S, top, bot);
  ['cow', 'cow', 'sheep', 'sheep', 'horse', 'chicken', 'chicken', 'duck', 'duck', 'pig', 'sheep', 'cow'].forEach((a) => place(a, 1, 66 * S, 50 * S, top + 20 * S, bot));
  place('flower', 36, 34 * S, 0, top - 20 * S, bot + 30 * S, (r) => ['#f4a7a7', '#f5e6a3', '#ffffff', '#e8a7c3', '#c3b8e0'][Math.floor(r() * 5)]);
  items.sort((a, b) => a.y - b.y);
  MAP.decor = items; MAP.ready = true;
  centerOnCurrent();
}
function centerOnCurrent() {
  const n = MAP.nodes[Math.min(P.unlocked, CFG.LEVEL_COUNT) - 1];
  MAP.scroll = U.clamp(n.y - H * 0.55, 0, Math.max(0, MAP.H - H)); MAP.vel = 0;
}
function drawMapDecor(o) {
  const t = T + o.p;
  switch (o.type) {
    case 'house': if (!drawImgFoot('house', o.x, o.y, 62 * S, 65 * S, 1)) drawHouse(o.x, o.y, 1.0 * S); break;
    case 'haystack': if (!drawImgFoot('haystack', o.x, o.y, 56 * S, 45 * S, 1)) drawHouse(o.x, o.y, 1.0 * S); break;
    case 'tree': if (!drawImgFoot('tree', o.x, o.y, 44 * S, 53 * S, 1)) drawTree(o.x, o.y, (0.95 + o.kind * 0.2) * S, o.kind); break;
    case 'fence': if (!drawImgFoot('fence', o.x, o.y, 60 * S, 29 * S, 1)) drawFence(o.x - 30 * S, o.y, 60 * S, 0.9 * S); break;
    case 'flower': drawFlower(o.x, o.y + Math.sin(t * 2) * 0.8, o.c); break;
    case 'cow': { const d = Math.cos(t * 0.5) >= 0 ? 1 : -1; if (!drawImgFoot('cowSmall', o.x + Math.sin(t * 0.5) * 12 * S, o.y, 50 * S, 50 * S, d)) drawCow(o.x + Math.sin(t * 0.5) * 12 * S, o.y, 1.05 * S, d, t); break; }
    case 'sheep': { const d = Math.cos(t * 0.4) >= 0 ? 1 : -1; if (!drawImgFoot('sheep', o.x + Math.sin(t * 0.4) * 10 * S, o.y, 44 * S, 45 * S, d)) drawSheep(o.x + Math.sin(t * 0.4) * 10 * S, o.y, 1.1 * S, d, t); break; }
    case 'horse': { const d = Math.cos(t * 0.35) >= 0 ? 1 : -1; if (!drawImgFoot('horse', o.x + Math.sin(t * 0.35) * 14 * S, o.y, 52 * S, 52 * S, d)) drawHorse(o.x + Math.sin(t * 0.35) * 14 * S, o.y, 1.0 * S, d, t); break; }
    case 'chicken': { const d = Math.cos(t * 0.8) >= 0 ? 1 : -1; if (!drawImgFoot('chicken', o.x + Math.sin(t * 0.8) * 8 * S, o.y, 40 * S, 40 * S, d)) drawChicken(o.x + Math.sin(t * 0.8) * 8 * S, o.y, 1.1 * S, d, t); break; }
    case 'duck': { const d = Math.cos(t * 0.6) >= 0 ? 1 : -1; if (!drawImgFoot('duck', o.x + Math.sin(t * 0.6) * 9 * S, o.y, 42 * S, 38 * S, d)) drawDuck(o.x + Math.sin(t * 0.6) * 9 * S, o.y, 1.1 * S, d, t); break; }
    case 'pig': { const d = Math.cos(t * 0.45) >= 0 ? 1 : -1; if (!drawImgFoot('pig', o.x + Math.sin(t * 0.45) * 8 * S, o.y, 44 * S, 44 * S, d)) drawPig(o.x + Math.sin(t * 0.45) * 8 * S, o.y, 1.1 * S, d, t); break; }
    default: break;
  }
}
function radial(x, y, r0, r1, c0, c1) { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; }
function drawNode(n) {
  const lv = Levels.get(n.id), unlocked = Store.isUnlocked(P, n.id, DEV), done = P.stars[n.id - 1] > 0, cur = n.id === P.unlocked;
  const R = 24 * S, bounce = cur ? Math.abs(Math.sin(T * 4)) * 6 * S : 0, y = n.y - bounce;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(n.x, n.y + R * 0.9, R * 1.05, R * 0.38, 0, 0, 7); ctx.fill();
  if (done) { ctx.fillStyle = radial(n.x, y, R * 0.6, R + 16 * S, 'rgba(255,215,64,0.7)', 'rgba(255,215,64,0)'); ctx.beginPath(); ctx.arc(n.x, y, R + 16 * S, 0, 7); ctx.fill(); }
  if (cur) {
    const pu = 0.5 + 0.5 * Math.sin(T * 5);
    ctx.fillStyle = radial(n.x, y, R * 0.5, R + 30 * S, 'rgba(255,240,120,' + (0.55 + pu * 0.3) + ')', 'rgba(255,240,120,0)'); ctx.beginPath(); ctx.arc(n.x, y, R + 30 * S, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.9 - pu * 0.7) + ')'; ctx.lineWidth = 3 * S; ctx.beginPath(); ctx.arc(n.x, y, R + 6 * S + pu * 14 * S, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,214,60,' + (0.7 + pu * 0.3) + ')'; ctx.lineWidth = 4 * S; ctx.beginPath(); ctx.arc(n.x, y, R + 5 * S + pu * 3 * S, 0, 7); ctx.stroke();
  }
  ctx.fillStyle = unlocked ? '#b57e3e' : '#8a7a68'; ctx.fillRect(n.x - R, y, R * 2, R * 0.9);
  ctx.beginPath(); ctx.ellipse(n.x, y + R * 0.9, R, R * 0.36, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = unlocked ? '#eec48a' : '#b5a894'; ctx.beginPath(); ctx.ellipse(n.x, y, R, R * 0.9, 0, 0, 7); ctx.fill();
  ctx.lineWidth = (done ? 4.5 : 3.5) * S; ctx.strokeStyle = !unlocked ? '#5a4d40' : done ? '#ffc107' : lv.tierColor; ctx.stroke();
  ctx.strokeStyle = 'rgba(120,70,20,0.3)'; ctx.lineWidth = 1.5 * S; ctx.beginPath(); ctx.ellipse(n.x, y, R * 0.7, R * 0.6, 0, 0, 7); ctx.stroke();
  if (unlocked) txt(String(n.id), n.x, y + 1 * S, 21 * S, '#fff', 'center', '#6b3d14');
  else drawUI('lock', n.x, y, 30 * S);
  if (unlocked) for (let k = 0; k < 3; k++) drawStar(n.x + (k - 1) * 16 * S, n.y + R * 1.5 + (k === 1 ? 3 * S : 0), 8 * S, P.stars[n.id - 1] > k);
  // 难度标签（按档位着色，不点进去就能看出难易）
  const tw = Math.max(38 * S, Math.min(56 * S, textW(lv.tierName, 11 * S) + 12 * S)), th = 17 * S, left = n.x < W / 2, tx = left ? n.x - R - 7 * S - tw : n.x + R + 7 * S;
  ctx.globalAlpha = unlocked ? 1 : 0.6;
  rr(tx, n.y - th / 2 - 2 * S, tw, th, th / 2); ctx.fillStyle = lv.tierColor; ctx.fill(); ctx.lineWidth = 1.5 * S; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.stroke();
  txt(lv.tierName, tx + tw / 2, n.y - 2 * S, 11 * S, '#fff'); ctx.globalAlpha = 1;
  if (cur) { const ay = y - R - 16 * S - Math.abs(Math.sin(T * 4)) * 4 * S; ctx.fillStyle = '#ff5252'; ctx.beginPath(); ctx.moveTo(n.x, ay + 9 * S); ctx.lineTo(n.x - 8 * S, ay - 3 * S); ctx.lineTo(n.x + 8 * S, ay - 3 * S); ctx.closePath(); ctx.fill(); ctx.lineWidth = 2 * S; ctx.strokeStyle = '#fff'; ctx.stroke(); }
}
function drawMap() {
  const sc = MAP.scroll;
  ctx.fillStyle = '#93cf7a'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(0, -sc);
  ctx.fillStyle = vGrad(0, 270 * S, [[0, '#6bb8f5'], [1, '#d6ecff']]); ctx.fillRect(0, 0, W, 275 * S);
  cloud(((T * 5) % (W + 140)) - 70, 80 * S, 1.2 * S, 0.9); cloud(((T * 3 + 180) % (W + 140)) - 70, 140 * S, 0.9 * S, 0.85); cloud(((T * 4 + 90) % (W + 140)) - 70, 190 * S, 0.7 * S, 0.7);
  // 远山
  [['#c2d4ea', 0.9, 0.011, 2, 200], ['#aec6e2', 0.7, 0.016, 5, 222]].forEach((m) => { ctx.fillStyle = m[0]; ctx.beginPath(); ctx.moveTo(0, 270 * S); for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, m[4] * S - Math.abs(Math.sin(x * m[2] + m[3])) * 46 * S * m[1]); ctx.lineTo(W, 270 * S); ctx.fill(); });
  ctx.fillStyle = '#8ecf7a'; ctx.beginPath(); ctx.moveTo(0, 270 * S); for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, 236 * S + Math.sin(x * 0.013 + 1) * 16 * S); ctx.lineTo(W, 290 * S); ctx.lineTo(0, 290 * S); ctx.fill();
  ctx.fillStyle = vGrad(250 * S, MAP.H, [[0, '#96d37f'], [0.5, '#7cc46a'], [1, '#63b957']]);
  ctx.beginPath(); ctx.moveTo(0, MAP.H); ctx.lineTo(0, 258 * S); for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, 252 * S + Math.sin(x * 0.02 + 4) * 8 * S); ctx.lineTo(W, MAP.H); ctx.fill();
  for (let y = 300 * S; y < MAP.H; y += 170 * S) { ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(0, y, W, 85 * S); }
  drawWindmill(W * 0.22, 264 * S, 1.45 * S, T);
  if (!drawImgFoot('house', W * 0.8, 260 * S, 56 * S, 58 * S, 1)) drawBarn(W * 0.8, 260 * S, 0.9 * S);
  // 土路：加粗、阴影、脚印（颜色放浅）
  const pts = MAP.path;
  const stroke = (w, c, dx, dy) => {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(pts[0].x + (dx || 0), pts[0].y + (dy || 0));
    for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(pts[i].x + (dx || 0), pts[i].y + (dy || 0), (pts[i].x + pts[i + 1].x) / 2 + (dx || 0), (pts[i].y + pts[i + 1].y) / 2 + (dy || 0));
    ctx.lineTo(pts[pts.length - 1].x + (dx || 0), pts[pts.length - 1].y + (dy || 0)); ctx.stroke();
  };
  stroke(64 * S, 'rgba(50,30,10,0.28)', 3 * S, 6 * S); stroke(58 * S, '#a97e4a'); stroke(50 * S, '#d9b47e'); stroke(36 * S, '#e8cda0');
  ctx.setLineDash([10 * S, 14 * S]); stroke(3 * S, 'rgba(255,255,255,0.4)'); ctx.setLineDash([]); ctx.lineCap = 'butt';
  const lo = sc - 90 * S, hi = sc + H + 90 * S;
  ctx.fillStyle = 'rgba(110,70,30,0.32)';
  MAP.prints.forEach((p) => {
    if (p.y < lo || p.y > hi) return;
    const nx = -Math.sin(p.a) * p.side * 6 * S, ny = Math.cos(p.a) * p.side * 6 * S;
    ctx.beginPath(); ctx.ellipse(p.x + nx, p.y + ny, 3.4 * S, 5.2 * S, p.a + Math.PI / 2, 0, 7); ctx.fill();
  });
  MAP.decor.forEach((o) => { if (o.y > lo && o.y < hi) drawMapDecor(o); });
  MAP.nodes.forEach((n) => { if (n.y > lo - 40 && n.y < hi + 40) drawNode(n); });
  ctx.restore();
  // 固定标题栏：半透明圆角面板（更轻）
  const hh = HEAD_TOP + 44 * S; MAP.headH = hh;
  ctx.fillStyle = 'rgba(60,45,25,0.3)'; rr(-10, -10, W + 20, hh + 10, 16 * S); ctx.fill();
  // Web 版：游戏名由页面顶栏（HTML）居中显示，这里不再画，避免与顶栏重叠
  const by = HEAD_TOP + 5 * S, bh = 34 * S;
  glassPanel(8 * S, by, 86 * S, bh, bh / 2, 0.8); drawUI('coin', 8 * S + 18 * S, by + bh / 2, 24 * S);
  txt(String(P.coins), 8 * S + 34 * S, by + bh / 2 + 1, 14 * S, '#5a3a1a', 'left');
  glassPanel(100 * S, by, 112 * S, bh, bh / 2, 0.8); drawUI('trophy', 100 * S + 18 * S, by + bh / 2, 24 * S);
  txt(String(P.highScore), 100 * S + 34 * S, by + bh / 2 + 1, 14 * S, '#5a3a1a', 'left');
  const ew = 86 * S; button(_t('map.endless'), W - 8 * S - 34 * S - 6 * S - ew, by, ew, bh, 'yellow', function () { startGame(Levels.endless()); }, 14 * S);
  muteButton(W - 8 * S - 17 * S, by + bh / 2, 17 * S);
  if (DEV) txt(_t('dev.label'), W / 2, hh + 10 * S, 11 * S, '#ffe082', 'center', 'rgba(90,50,16,0.9)');
}
function layoutText(lv) {
  const f = lv.layout || {}, parts = [];
  const SHAPES = { pyramid: _t('shape.pyramid'), hourglass: _t('shape.hourglass'), arch: _t('shape.arch'), columns: _t('shape.columns'), steps: _t('shape.steps') };
  if (f.shape) parts.push(SHAPES[f.shape]);
  if (f.holes) parts.push(_tf('feat.holes', f.holes));
  if (f.slots) parts.push(_tf('feat.slots', f.slots.length));
  if (f.bridge) parts.push(_t('feat.bridge'));
  return parts.length ? parts.join(_t('list.sep')) : _t('feat.plain');
}
function drawIntro() {
  dim(0.5); hits = [];
  const lv = introLv, pw = Math.min(W - 50 * S, 310 * S), ph = 396 * S, px = (W - pw) / 2, py = (H - ph) / 2;
  introRect = { x: px, y: py, w: pw, h: ph };
  paperPanel(px, py, pw, ph);
  txt(_tf('level', lv.id), W / 2 - 22 * S, py + 42 * S, 30 * S, '#8a4b14', 'center', '#fff3d6');
  const tw = Math.max(54 * S, textW(lv.tierName, 14 * S) + 16 * S); rr(W / 2 + 38 * S, py + 30 * S, tw, 24 * S, 12 * S); ctx.fillStyle = lv.tierColor; ctx.fill(); ctx.lineWidth = 2 * S; ctx.strokeStyle = '#fff'; ctx.stroke();
  txt(lv.tierName, W / 2 + 38 * S + tw / 2, py + 43 * S, 14 * S, '#fff');
  for (let k = 0; k < 3; k++) drawStar(W / 2 + (k - 1) * 34 * S, py + 84 * S, 14 * S, P.stars[lv.id - 1] > k);
  const featL = _t('intro.feature'), questL = _t('intro.quest');
  const rows = [[_t('intro.target'), String(lv.target)], [_t('intro.bubbles'), _tf('intro.bubblesCount', lv.shots)], [_t('intro.colors'), _tf('intro.colorsCount', lv.colors)], [_t('intro.push'), _tf('intro.pushEvery', lv.pushInterval)], [featL, layoutText(lv)], [questL, lv.questText || _t('intro.none')]];
  rows.forEach((r, i) => { const yy = py + 116 * S + i * 24 * S; txt(r[0], px + 36 * S, yy, 14 * S, '#8a6a3a', 'left'); txt(r[1], px + pw - 36 * S, yy, r[0] === featL ? 11.5 * S : 14 * S, r[0] === questL ? '#c47a12' : '#5a3a1a', 'right'); });
  const tip = inviteIntro
    ? (inviteIntro.score ? _tf('invite.withScore', inviteIntro.score) : _t('invite.noScore'))
    : (lv.tip || '');
  txt(tip, W / 2, py + 268 * S, 12 * S, inviteIntro ? '#c47a12' : '#8a6a3a');
  const bw = pw - 70 * S;
  button(inviteIntro ? _t('btn.accept') : _t('btn.start'), px + 35 * S, py + ph - 100 * S, bw, 50 * S, 'green', function () { const l = introLv; modal = null; introLv = null; startGame(l); }, inviteIntro ? 22 * S : 24 * S, 'play');
  button(_t('btn.back'), px + 35 * S, py + ph - 44 * S, bw, 34 * S, 'brown', function () { modal = null; introLv = null; inviteIntro = null; }, 17 * S);
}
function mapTap(x, y) {
  if (y < MAP.headH) return;
  const wy = y + MAP.scroll;
  for (let i = 0; i < MAP.nodes.length; i++) {
    const n = MAP.nodes[i];
    if (Math.hypot(n.x - x, n.y - wy) < 32 * S) {
      if (!Store.isUnlocked(P, n.id, DEV)) { toast(_t('toast.locked')); Audio.play('stick'); }
      else { introLv = Levels.get(n.id); inviteIntro = null; modal = 'intro'; }
      return;
    }
  }
}

/* ================= 游戏页 ================= */
let scene = 'map', modal = null, modalT = 0; // Web 版：首屏直接显示关卡地图（跳过启动屏；开发模式开关改由页面 HTML 按钮控制）
let invitePending = null, inviteIntro = null;
let G = null, toastMsg = null;
const fx = new Fx();
const L = {};
const ANGLE_MAX = 1.4;
// 狂热：连消 ≥3 时自动生效（瞄准线延长到 4 次反弹、得分 ×1.25），连消断掉就结束
const feverOn = () => !!G && G.phase !== 'over' && G.combo >= CFG.FEVER.combo;
function toast(s) { toastMsg = { s: s, t: 0 }; }
// 奖励任务进度：消除 / 掉落 / 口袋 / 连消 / 金泡泡
function updQuest(res) {
  if (!G.quest || G.quest.done) return;
  const q = G.quest;
  if (q.type === 'pop') q.got += res.popped.length;
  else if (q.type === 'drop') q.got += res.dropped.length;
  else if (q.type === 'pocket') q.got += res.pocketHit ? 1 : 0;
  else if (q.type === 'combo') q.got = Math.max(q.got, G.combo);
  else if (q.type === 'gold') q.got += res.gold || 0;
  if (q.got >= q.need) {
    q.got = q.need; q.done = true;
    fx.text(W / 2, L.by + 5 * L.r, _t('fx.questDone'), 28 * S, '#ffe082', 1.5);
    fx.text(W / 2, L.by + 7 * L.r, _tf('fx.questCoins', CFG.QUEST.coins), 15 * S, '#fff59d', 1.5);
    Audio.play('quest'); fx.confettiBurst(W);
  }
}
function dim(a) { ctx.fillStyle = 'rgba(20,10,0,' + a + ')'; ctx.fillRect(0, 0, W, H); }

function layoutGame() {
  const margin = 6 * S;
  L.r = (W - 2 * margin) / Board.WIDTH; L.bx = margin;
  L.hy = HEAD_TOP; L.hh = 48 * S; L.by = L.hy + L.hh + 14 * S;
  // 底线放低：第 14 行（含）以下算失败，9 行满墙时仍有 5 行缓冲
  L.dangerY = L.by + (1 + (Board.DANGER_ROW - 0.5) * Board.S3) * L.r;
  L.ox = W / 2;
  L.oy = U.clamp(H - SAFE_BOT - 86 * S, L.dangerY + 3.4 * L.r, L.dangerY + 8 * L.r + 30 * S);
  L.oyU = (L.oy - L.by) / L.r; L.oxU = Board.WIDTH / 2;
}
const ux = (x) => L.bx + x * L.r;
const uy = (y) => L.by + y * L.r;
const cellPx = (r, c) => { const p = Board.cellCenter(G.board, r, c); return { x: ux(p.x), y: uy(p.y) }; };

const randPick = (a) => a[Math.floor(Math.random() * a.length)];
// 兜底：从当前能碰到的颜色里随机
function pickFallback() {
  const ex = Board.exposedColors(G.board), pr = Board.colorsPresent(G.board);
  const pool = ex.length ? ex : (pr.length ? pr : G.cfg.palette);
  return randPick(pool);
}
// 出球：只从「直线打得到」的颜色里随机；剩余发数不多时只给能立刻消的颜色
function pickBubble() {
  const reach = Board.straightTargets(G.board, L.oxU, L.oyU);
  const colors = Object.keys(reach).map(Number);
  if (!colors.length) return pickFallback();
  if (G.shots <= CFG.SHOTS_LOW) {
    const pops = colors.filter((c) => reach[c].pops > 0);
    if (pops.length) return randPick(pops);
  }
  return randPick(colors);
}
function startGame(cfg) {
  layoutGame(); fx.clear();
  G = {
    cfg: cfg, board: Levels.makeBoard(cfg), rng: U.mulberry32(cfg.seed + 99),
    score: 0, disp: 0, shots: cfg.shots, phase: 'aim', angle: 0, aiming: false, shot: null, combo: 0,
    itemAim: CFG.ITEMS.aim, itemSwap: CFG.ITEMS.swap, aimBoost: false, pending: null,
    pushT: cfg.pushFirst, warned: false, lockT: 0, overT: 0, win: false, result: null, time: 0, cur: 1, next: 1, shake: 0,
    quest: cfg.quest ? { type: cfg.quest.type, need: cfg.quest.need, got: 0, done: false } : null,
  };
  G.cur = pickBubble(); G.next = pickBubble();
  scene = 'game'; modal = null; introLv = null; inviteIntro = null; Audio.playMusic();
}
function setAngle(x, y) {
  let dx = x - L.ox, dy = L.oy - y; if (dy < 14 * S) dy = 14 * S;
  G.angle = U.clamp(Math.atan2(dx, dy), -ANGLE_MAX, ANGLE_MAX);
}
function fire() {
  if (!G || G.phase !== 'aim' || G.shots <= 0) return;
  const tr = Board.traceShot(G.board, L.oxU, L.oyU, G.angle);
  if (!tr.landing) { toast(_t('toast.noShot')); return; }
  const pts = tr.points.map((p) => ({ x: ux(p.x), y: uy(p.y) }));
  const segs = []; let total = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); segs.push(d); total += d; }
  G.shot = { pts: pts, segs: segs, total: total, dist: 0, type: G.cur, landing: tr.landing, x: pts[0].x, y: pts[0].y };
  G.phase = 'fly'; G.shots--; G.aimBoost = false;
  G.cur = G.next;
  if (G.pending && G.cur <= 6) { G.cur = G.pending; G.pending = null; }
  G.next = pickBubble();
  if (G.pending && G.next <= 6) { G.next = G.pending; G.pending = null; }
  Audio.play('shoot');
}
function useAim() { if (G.phase !== 'aim' || G.itemAim <= 0 || G.aimBoost) return; if (feverOn()) { toast(_t('toast.aimFever')); return; } G.itemAim--; G.aimBoost = true; toast(_t('toast.aimExtended')); Audio.play('combo'); }
function useSwap() { if (G.phase !== 'aim' || G.itemSwap <= 0) return; G.itemSwap--; const t = G.cur; G.cur = G.next; G.next = t; Audio.play('click'); }
function queueSpecial(kind) { const v = kind === 'rainbow' ? 7 : 8; if (G.next <= 6) G.next = v; else G.pending = v; }
function fixBubbles() { // 发射器颜色必须是场上还有、且直线打得到的颜色
  const present = Board.colorsPresent(G.board);
  if (!present.length) return;
  const reach = Board.straightTargets(G.board, L.oxU, L.oyU);
  const usable = (v) => v > 6 || reach[v] !== undefined; // 彩虹/炸弹永远可用
  if (G.cur <= 6 && !usable(G.cur)) G.cur = pickBubble();
  if (G.next <= 6 && !usable(G.next)) G.next = pickBubble();
  // 步数紧张：手里这发也换成能立刻消的颜色，别让玩家拿着废球
  if (G.shots <= CFG.SHOTS_LOW) {
    const pops = Object.keys(reach).map(Number).filter((c) => reach[c].pops > 0);
    if (pops.length && G.cur <= 6 && !(reach[G.cur] && reach[G.cur].pops > 0)) G.cur = randPick(pops);
    if (pops.length && G.next <= 6 && !(reach[G.next] && reach[G.next].pops > 0)) G.next = randPick(pops);
  }
}
function bigBurst() { // 大消除：全屏粒子 + 震动
  const cols = ['#ff8a80', '#ffd54f', '#80d8ff', '#b9f6ca', '#ea80fc', '#ffab40'];
  for (let i = 0; i < 46; i++) fx.burst(40 * S + Math.random() * (W - 80 * S), L.by + Math.random() * (L.dangerY - L.by), cols[i % cols.length], 3, 220);
  G.shake = 0.45;
}

function land() {
  const sh = G.shot; G.shot = null;
  const res = Board.resolveShot(G.board, sh.landing.r, sh.landing.c, sh.type);
  const here = cellPx(sh.landing.r, sh.landing.c), size = L.r * 2.04;
  res.popped.forEach((p) => { const q = cellPx(p.r, p.c), col = p.v === Board.GOLD ? '#ffd54f' : (CFG.COLORS[p.v] || CFG.COLORS[1])[0]; fx.pop(q.x, q.y, keyOf(p.v), size); fx.burst(q.x, q.y, col, 7); });
  res.dropped.forEach((p) => { const q = cellPx(p.r, p.c); fx.fall(q.x, q.y, keyOf(p.v), size); });
  if (res.popped.length) G.combo++; else G.combo = 0;
  const sg = Board.shotGain(res, G.combo);
  let gain = sg.gain;
  const cx = W / 2, top = L.by + 4 * L.r;
  const fever = feverOn();
  if (fever && gain > 0) {
    const fb = Math.round(gain * (CFG.FEVER.mult - 1));
    gain += fb;
    if (G.combo === CFG.FEVER.combo) { fx.text(cx, top + 138 * S, _t('fx.fever'), 30 * S, '#ffd54f', 1.4); fx.text(cx, top + 168 * S, _t('fx.feverSub'), 16 * S, '#fff59d', 1.4); Audio.play('fever'); bigBurst(); }
    else fx.text(cx, top + 138 * S, _tf('fx.feverBonus', fb), 18 * S, '#ffd54f', 1.0);
  } else if (G.combo === CFG.FEVER.combo - 1 && res.popped.length) toast(_t('toast.feverSoon'));
  if (res.gold > 0) {
    if (!G.cfg.endless) G.shots += CFG.GOLD.shots * res.gold;
    queueSpecial('bomb');
    fx.text(cx, L.by + 8.2 * L.r, _tf('fx.gold', res.goldBonus), 24 * S, '#ffd54f', 1.4);
    fx.text(cx, L.by + 10.2 * L.r, _tf('fx.refund', CFG.GOLD.shots * res.gold), 15 * S, '#fff59d', 1.4);
    Audio.play('gold');
  }
  if (res.popped.length) {
    const col = sh.type <= 6 ? CFG.COLORS[sh.type][0] : '#ffd54f';
    fx.ring(here.x, here.y, col, 36 * S);
    const bomb = sh.type === 8 || res.triggers.indexOf('bomb') >= 0, rainbow = sh.type === 7 || res.triggers.indexOf('rainbow') >= 0;
    if (bomb) { fx.ring(here.x, here.y, '#ffb300', 90 * S); fx.text(cx, top, _t('fx.bomb'), 26 * S, '#ffb74d'); G.shake = 0.3; Audio.play('bomb'); }
    else if (rainbow) { fx.ring(here.x, here.y, '#fff', 120 * S); fx.text(cx, top, _t('fx.rainbow'), 26 * S, '#ffe082'); G.shake = 0.3; Audio.play('rainbow'); }
    else Audio.play(res.reward ? 'combo' : 'pop', G.combo - 1 + res.chains);
    if (sg.mult >= 2) fx.text(cx, top + 34 * S, _tf('fx.combo', sg.mult), 32 * S, '#ff8a65', 1.1);
    if (res.chains > 0) fx.text(cx, top + 70 * S, _tf('fx.chain', res.chains), 24 * S, '#80d8ff', 1.1);
    if (res.pocketHit) { fx.ring(here.x, here.y, '#ffd700', 130 * S); fx.text(cx, top - 28 * S, _t('fx.pocket'), 26 * S, '#ffd740', 1.3); Audio.play('rainbow'); }
    if (res.big || res.pocketHit || sg.mult >= 3) { bigBurst(); if (res.big) fx.text(cx, top + 104 * S, _t('fx.big'), 28 * S, '#fff59d', 1.2); }
    if (res.reward) { queueSpecial(res.reward); fx.text(cx, L.by + 12 * L.r, res.reward === 'rainbow' ? _t('fx.rewardRainbow') : _t('fx.rewardBomb'), 19 * S, '#fff59d', 1.2); }
    Audio.vibrate();
  } else { if (sh.type <= 6) fx.ring(here.x, here.y, '#ffffff', 20 * S); Audio.play('stick'); }
  if (res.dropped.length) { fx.text(here.x, here.y - 24 * S, _tf('fx.drop', res.dropScore), 16 * S, '#7bd33a'); Audio.play('drop'); }
  if (gain > 0) fx.text(here.x, here.y - 6 * S, '+' + gain, 20 * S, '#fff');
  G.score += gain;
  updQuest(res);
  if (G.cfg.endless && Board.colorsPresent(G.board).length === 0) { for (let i = 0; i < 3; i++) Board.pushRow(G.board, G.cfg.palette, G.rng); }
  fixBubbles();
  G.phase = 'lock'; G.lockT = 0.28;
  checkEnd();
}
// 下压一行：顶部补一行、整体下移，碰到底线即失败
function pushNow() {
  // 只剩最顶上两行时，下一次下压直接补三排，避免空盘没目标可打
  const rows = Board.lowestRow(G.board) <= 1 ? 3 : 1;
  for (let i = 0; i < rows; i++) Board.pushRow(G.board, G.cfg.palette, G.rng);
  G.pushT = G.cfg.pushInterval; G.warned = false; G.shake = 0.35 + (rows > 1 ? 0.15 : 0);
  fx.ring(W / 2, L.by + L.r, '#ff8a80', 120 * S); Audio.play('push');
  if (rows > 1) fx.text(W / 2, L.by + 4.5 * L.r, _t('fx.refill'), 24 * S, '#ffd54f', 1.3);
  fixBubbles();
  if (Board.isLost(G.board)) endGame(false);
}
function checkEnd() {
  if (G.phase === 'over') return;
  const cleared = Board.colorsPresent(G.board).length === 0;
  if (Board.isLost(G.board)) return endGame(false);
  if (!G.cfg.endless) {
    if (G.score >= G.cfg.target || cleared) return endGame(true);
    if (G.shots <= 0) return endGame(false);
  }
}
function endGame(win) {
  G.phase = 'over'; G.win = win; G.overT = 0; G.shot = null;
  const cfg = G.cfg, r = { win: win, score: G.score, bonus: 0, stars: 0, coins: 0, newBest: false, endless: !!cfg.endless };
  if (cfg.endless) {
    r.newBest = G.score > P.endlessBest; if (r.newBest) P.endlessBest = G.score;
    r.coins = Math.floor(G.score / 400); P.coins += r.coins; if (G.score > P.highScore) P.highScore = G.score;
  } else if (win) {
    r.bonus = Math.max(0, G.shots) * CFG.SCORE.shotLeft; r.score = G.score + r.bonus;
    r.stars = Math.max(1, Levels.starsFor(cfg, r.score)); r.coins = r.stars * 10 + 5;
    r.quest = !!(G.quest && G.quest.done);
    if (r.quest) r.coins += CFG.QUEST.coins;
    r.newBest = Store.recordWin(P, cfg.id, r.stars, r.score); P.coins += r.coins;
    fx.confettiBurst(W);
  } else if (G.score > P.highScore) { P.highScore = G.score; }
  G.result = r; saveP(); Audio.play(win ? 'win' : 'lose');
}
function updateGame(dt) {
  G.time += dt; G.disp += (G.score - G.disp) * Math.min(1, dt * 8); if (Math.abs(G.score - G.disp) < 1) G.disp = G.score;
  if (G.shake > 0) G.shake -= dt;
  if (G.phase !== 'over') { // 下压计时：提前 3 秒预警；飞行中的泡泡落地后再下压，避免落点错位
    G.pushT -= dt;
    if (G.pushT <= 3 && !G.warned) { G.warned = true; const triple = Board.lowestRow(G.board) <= 1; fx.text(W / 2, L.by + 2.5 * L.r, triple ? _t('fx.push3') : _t('fx.push1'), 28 * S, '#ff6b5e', 1.6); Audio.play('warn'); }
    if (G.pushT <= 0) { if (G.phase !== 'fly') pushNow(); else G.pushT = 0; }
  }
  if (G.phase === 'fly' && G.shot) {
    const sh = G.shot; sh.dist += 1500 * S * dt;
    if (sh.dist >= sh.total) land();
    else {
      let d = sh.dist, i = 0; while (i < sh.segs.length - 1 && d > sh.segs[i]) { d -= sh.segs[i]; i++; }
      const k = sh.segs[i] > 0 ? d / sh.segs[i] : 0;
      sh.x = sh.pts[i].x + (sh.pts[i + 1].x - sh.pts[i].x) * k; sh.y = sh.pts[i].y + (sh.pts[i + 1].y - sh.pts[i].y) * k;
    }
  } else if (G.phase === 'lock') { G.lockT -= dt; if (G.lockT <= 0) G.phase = 'aim'; }
  else if (G.phase === 'over') { G.overT += dt; if (G.overT > 1.0 && !modal) { modal = 'result'; modalT = 0; } }
}
function toMap() { scene = 'map'; modal = null; introLv = null; inviteIntro = null; fx.clear(); G = null; centerOnCurrent(); offerInvite(); }
function goMap() { toMap(); }
function replay() { startGame(G.cfg.endless ? Levels.endless() : G.cfg); }
function nextLevel() { const id = G.cfg.id + 1; if (id <= CFG.LEVEL_COUNT) startGame(Levels.get(id)); else toMap(); }
// 好友分享链接：回到地图时直接打开对应关卡的介绍面板（未解锁也可接受挑战）
function offerInvite() {
  if (!invitePending || scene !== 'map' || modal) return false;
  const inv = invitePending, lv = Levels.get(inv.level);
  invitePending = null;
  if (!lv) return false;
  introLv = lv; modal = 'intro'; inviteIntro = inv;
  const n = MAP.nodes[lv.id - 1];
  if (n) { MAP.scroll = U.clamp(n.y - H * 0.55, 0, Math.max(0, MAP.H - H)); MAP.vel = 0; }
  toast(inv.score ? _tf('toast.inviteScore', lv.id, inv.score) : _tf('toast.invite', lv.id));
  return true;
}
// 游戏内主动转发（「分享到朋友圈」没有主动接口，只能从右上角菜单进入）
function onShareTap() {
  Share.shareToFriend(function (ok, reason) {
    if (!ok && reason === 'unsupported') toast(_t('toast.shareUnsupported'));
  });
}

function drawShooter() {
  const ox = L.ox, oy = L.oy;
  ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.beginPath(); ctx.ellipse(ox, oy + 36 * S, 62 * S, 12 * S, 0, 0, 7); ctx.fill();
  // 小车底座（卡通图；加载失败走旧的 Canvas 木车兜底）
  if (!drawHero('cartBase', ox, oy + 22 * S, 116 * S, 76 * S)) {
    ctx.fillStyle = '#8a5a2b'; rr(ox - 52 * S, oy + 8 * S, 104 * S, 30 * S, 12 * S); ctx.fill(); ctx.lineWidth = 2.5 * S; ctx.strokeStyle = '#5a3516'; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2 * S; ctx.beginPath(); ctx.moveTo(ox - 44 * S, oy + 16 * S); ctx.lineTo(ox + 44 * S, oy + 16 * S); ctx.stroke();
    [-38, 38].forEach((dx) => { ctx.fillStyle = '#d1a066'; ctx.beginPath(); ctx.arc(ox + dx * S, oy + 34 * S, 14 * S, 0, 7); ctx.fill(); ctx.strokeStyle = '#5a3516'; ctx.lineWidth = 2.5 * S; ctx.stroke(); ctx.fillStyle = '#7a4a21'; ctx.beginPath(); ctx.arc(ox + dx * S, oy + 34 * S, 3.5 * S, 0, 7); ctx.fill(); });
  }
  // 炮筒（卡通图，随角度旋转，炮口朝上；加载失败走旧的 Canvas 炮筒兜底）
  ctx.save(); ctx.translate(ox, oy); ctx.rotate(G.angle);
  if (heroImages.cannon && heroImages.cannon._loaded) {
    ctx.drawImage(heroImages.cannon, -13.5 * S, -80 * S, 27 * S, 84 * S);
  } else {
    rr(-17 * S, -46 * S, 34 * S, 70 * S, 10 * S); ctx.fillStyle = vGrad(-46 * S, 24 * S, [[0, '#e0b27a'], [1, '#a8672b']]); ctx.fill(); ctx.lineWidth = 2.5 * S; ctx.strokeStyle = '#5a3516'; ctx.stroke();
    ctx.fillStyle = '#6b4220'; ctx.fillRect(-18 * S, -45 * S, 36 * S, 6 * S); ctx.fillRect(-18 * S, -14 * S, 36 * S, 4 * S);
  }
  ctx.restore();
  const bs = L.r * 2.1;
  if (G.phase !== 'over' || !G.win) drawBubbleV(G.cur, ox, oy, bs);
  txt(_t('shooter.next'), ox - 66 * S, oy - 9 * S, 11 * S, '#7a5a30');
  drawBubbleV(G.next, ox - 66 * S, oy + 14 * S, bs * 0.74);
  const brown = '#8a5a2b';
  roundIcon(ox - 128 * S, oy + 8 * S, 24 * S, 'aim', useAim, function (r) {
    ctx.strokeStyle = brown; ctx.lineWidth = 3 * S; ctx.setLineDash([4 * S, 4 * S]); ctx.beginPath(); ctx.moveTo(0, r * 0.5); ctx.lineTo(0, -r * 0.5); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = brown; ctx.beginPath(); ctx.moveTo(0, -r * 0.82); ctx.lineTo(-r * 0.3, -r * 0.42); ctx.lineTo(r * 0.3, -r * 0.42); ctx.fill();
  }, G.itemAim, G.itemAim <= 0 || G.aimBoost);
  txt(_t('shooter.aim'), ox - 128 * S, oy + 39 * S, 12 * S, '#7a5a30');
  roundIcon(ox + 128 * S, oy + 8 * S, 24 * S, 'swap', useSwap, function (r) {
    ctx.strokeStyle = brown; ctx.lineWidth = 3 * S;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.5, 0.2, Math.PI * 0.95); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r * 0.5, Math.PI + 0.2, Math.PI * 1.95); ctx.stroke();
    ctx.fillStyle = brown; ctx.beginPath(); ctx.moveTo(-r * 0.5 - 5 * S, 1); ctx.lineTo(-r * 0.5 + 5 * S, 1); ctx.lineTo(-r * 0.5, -6 * S); ctx.fill();
    ctx.beginPath(); ctx.moveTo(r * 0.5 - 5 * S, -1); ctx.lineTo(r * 0.5 + 5 * S, -1); ctx.lineTo(r * 0.5, 6 * S); ctx.fill();
  }, G.itemSwap, G.itemSwap <= 0);
  txt(_t('shooter.swap'), ox + 128 * S, oy + 39 * S, 12 * S, '#7a5a30');
}
function drawAimLine() {
  const B = CFG.AIM_BOUNCES, long = G.aimBoost || feverOn();
  if (feverOn()) { // 狂热时炮口冒金光
    const gl = ctx.createRadialGradient(L.ox, L.oy, 4 * S, L.ox, L.oy, 64 * S);
    gl.addColorStop(0, 'rgba(255,213,79,' + (0.3 + 0.15 * Math.sin(T * 8)) + ')'); gl.addColorStop(1, 'rgba(255,213,79,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(L.ox, L.oy, 64 * S, 0, 7); ctx.fill();
  }
  const tr = Board.traceShot(G.board, L.oxU, L.oyU, G.angle, { maxBounces: long ? B.boosted : B.normal });
  ctx.save();
  ctx.strokeStyle = long ? '#ffb300' : 'rgba(255,255,255,0.95)'; ctx.lineWidth = (long ? 4 : 3) * S;
  ctx.setLineDash([9 * S, 8 * S]); ctx.lineDashOffset = -T * 24; ctx.lineCap = 'round';
  ctx.beginPath(); tr.points.forEach((p, i) => { if (i === 0) ctx.moveTo(ux(p.x), uy(p.y)); else ctx.lineTo(ux(p.x), uy(p.y)); }); ctx.stroke();
  ctx.setLineDash([]);
  if (tr.landing) {
    const c = cellPx(tr.landing.r, tr.landing.c);
    ctx.globalAlpha = 0.55 + Math.sin(T * 8) * 0.12; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5 * S; ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath(); ctx.arc(c.x, c.y, L.r * 0.95, 0, 7); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
function drawHeader() {
  const y = L.hy, h = L.hh, dark = '#5a3a1a';
  const pauseCx = W - 8 * S - 16 * S, muteCx = pauseCx - 32 * S - 4 * S, shotsW = 50 * S, shotsX = muteCx - 16 * S - 6 * S - shotsW, leftW = 66 * S;
  glassPanel(8 * S, y, leftW, h, 14 * S);
  txt(G.cfg.endless ? _t('hud.endless') : _tf('level', G.cfg.id), 8 * S + leftW / 2, y + 14 * S, 15 * S, dark);
  const tierW = Math.max(36 * S, textW(G.cfg.tierName, 9.5 * S) + 10 * S); rr(8 * S + leftW / 2 - tierW / 2, y + 24 * S, tierW, 13 * S, 6.5 * S); ctx.fillStyle = G.cfg.tierColor; ctx.fill();
  txt(G.cfg.tierName, 8 * S + leftW / 2, y + 30.5 * S, 9.5 * S, '#fff');
  if (G.quest) {
    const q = G.quest, qt = _tf('hud.quest', Math.min(q.got, q.need), q.need);
    txt(qt, 8 * S + leftW / 2, y + 41 * S, 9.5 * S, q.done ? '#2f8f1f' : '#8a6a3a');
  }
  const mx = 8 * S + leftW + 6 * S, mw = shotsX - 6 * S - mx;
  glassPanel(mx, y, mw, h, 14 * S);
  const fever = feverOn();
  txt(_tf('hud.score', Math.round(G.disp)), mx + 12 * S, y + 15 * S, 15 * S, fever ? '#e65100' : dark, 'left');
  if (fever) {
    const fw = 34 * S, fx0 = mx + mw - fw - 9 * S;
    rr(fx0, y + 7 * S, fw, 15 * S, 7.5 * S); ctx.fillStyle = vGrad(y + 7 * S, y + 22 * S, [[0, '#ffca28'], [1, '#ef6c00']]); ctx.fill();
    txt(_t('hud.fever'), fx0 + fw / 2, y + 14.8 * S, 9.5 * S, '#fff');
  }
  if (G.cfg.endless) txt(_tf('hud.best', P.endlessBest), mx + 12 * S, y + 34 * S, 12 * S, '#8a6a3a', 'left');
  else {
    const bw = mw - 24 * S, prog = U.clamp(G.score / G.cfg.target, 0, 1);
    rr(mx + 12 * S, y + 28 * S, bw, 13 * S, 6.5 * S); ctx.fillStyle = 'rgba(90,58,26,0.16)'; ctx.fill();
    if (prog > 0) { rr(mx + 12 * S, y + 28 * S, Math.max(13 * S, bw * prog), 13 * S, 6.5 * S); ctx.fillStyle = vGrad(y + 28 * S, y + 41 * S, [[0, '#c6f26b'], [1, '#58b432']]); ctx.fill(); }
    txt(_tf('hud.target', G.cfg.target), mx + 12 * S + bw / 2, y + 35 * S, 10 * S, dark);
  }
  glassPanel(shotsX, y, shotsW, h, 14 * S);
  txt(_t('hud.bubbles'), shotsX + shotsW / 2, y + 15 * S, 11 * S, '#8a6a3a');
  const low = !G.cfg.endless && G.shots <= 5;
  txt(G.cfg.endless ? _t('hud.unlimited') : String(G.shots), shotsX + shotsW / 2, y + 34 * S, 18 * S, low ? '#e0473b' : dark);
  muteButton(muteCx, y + h / 2, 16 * S);
  roundIcon(pauseCx, y + h / 2, 16 * S, 'pause', function () { if (G.phase !== 'over') { modal = 'pause'; modalT = 0; Audio.play('click'); } }, function (r) { drawUI('pause', 0, 0, r * 1.45); });
  // 下压倒计时细条（最后 3 秒变红）
  const by = y + h + 4 * S, bw = W - 16 * S, frac = U.clamp(1 - G.pushT / G.cfg.pushInterval, 0, 1), warn = G.pushT <= 3 && G.phase !== 'over';
  rr(8 * S, by, bw, 5 * S, 2.5 * S); ctx.fillStyle = 'rgba(90,58,26,0.14)'; ctx.fill();
  if (frac > 0) { rr(8 * S, by, Math.max(5 * S, bw * frac), 5 * S, 2.5 * S); ctx.fillStyle = warn ? '#e8594d' : '#8fcf6a'; ctx.fill(); }
}
function drawGame() {
  let shx = 0, shy = 0;
  if (G.shake > 0) { shx = (Math.random() - 0.5) * 18 * S * G.shake; shy = (Math.random() - 0.5) * 18 * S * G.shake; }
  ctx.save(); ctx.translate(shx, shy);
  drawCleanBg();
  const px = L.bx - 2 * S, py = L.by - 8 * S, pw = W - 2 * L.bx + 4 * S, ph = L.dangerY - L.by + 14 * S;
  rr(px, py, pw, ph, 14 * S); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill(); ctx.lineWidth = 1.5 * S; ctx.strokeStyle = 'rgba(120,85,50,0.14)'; ctx.stroke();
  const size = L.r * 2.04, bd = G.board;
  for (let r = 0; r < Board.MAX_ROWS; r++) for (let c = 0; c < Board.rowLen(bd, r); c++) {
    const v = bd.cells[r][c];
    if (v) { const p = cellPx(r, c); drawBubbleV(v, p.x, p.y, size); }
  }
  // 口袋提示：金色呼吸圈，提示“难打但值得打”的位置
  bd.pocket.forEach((pk) => { if (!bd.cells[pk.r] || !bd.cells[pk.r][pk.c]) return; const p = cellPx(pk.r, pk.c); ctx.strokeStyle = 'rgba(255,196,0,' + (0.5 + 0.4 * Math.sin(T * 4)) + ')'; ctx.lineWidth = 2.5 * S; ctx.beginPath(); ctx.arc(p.x, p.y, L.r * 1.08, 0, 7); ctx.stroke(); });
  // 狂热：棋盘边缘金色脉动
  if (feverOn()) {
    const fa = 0.28 + 0.22 * Math.sin(T * 7);
    rr(px, py, pw, ph, 14 * S); ctx.strokeStyle = 'rgba(255,193,7,' + fa + ')'; ctx.lineWidth = 5 * S; ctx.stroke();
    rr(px, py, pw, ph, 14 * S); ctx.strokeStyle = 'rgba(255,255,255,' + fa * 0.7 + ')'; ctx.lineWidth = 2 * S; ctx.stroke();
  }
  // 底线
  const low = Board.lowestRow(bd);
  ctx.save(); ctx.strokeStyle = 'rgba(224,71,61,' + (low >= Board.DANGER_ROW - 2 ? 0.55 + Math.sin(T * 8) * 0.35 : 0.45) + ')';
  ctx.lineWidth = 2.5 * S; ctx.setLineDash([12 * S, 8 * S]); ctx.beginPath(); ctx.moveTo(0, L.dangerY); ctx.lineTo(W, L.dangerY); ctx.stroke(); ctx.restore();
  if (G.phase === 'aim' || G.phase === 'lock') drawAimLine();
  drawShooter();
  if (G.shot) drawBubbleV(G.shot.type, G.shot.x, G.shot.y, size);
  ctx.restore();
  // 下压预警：顶部红光闪烁
  if (G.phase !== 'over' && G.pushT <= 3) {
    const a = 0.25 + 0.3 * Math.abs(Math.sin(T * 8)), g = vGrad(0, 90 * S, [[0, 'rgba(255,70,60,' + a + ')'], [1, 'rgba(255,70,60,0)']]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 90 * S);
  }
  drawHeader();
}

/* ================= 弹层：暂停 / 结算 ================= */
function drawPause() {
  dim(0.5); hits = [];
  const pw = Math.min(W - 50 * S, 300 * S), ph = 352 * S, px = (W - pw) / 2, py = (H - ph) / 2;
  paperPanel(px, py, pw, ph);
  txt(_t('pause.title'), W / 2, py + 40 * S, 30 * S, '#8a4b14', 'center', '#fff3d6');
  const bw = pw - 70 * S, bx = px + 35 * S;
  button(_t('pause.resume'), bx, py + 72 * S, bw, 52 * S, 'green', function () { modal = null; }, 24 * S, 'play');
  button(_t('pause.replay'), bx, py + 134 * S, bw, 46 * S, 'yellow', function () { replay(); }, 21 * S);
  button(_t('pause.toMap'), bx, py + 190 * S, bw, 46 * S, 'brown', function () { toMap(); }, 21 * S);
  const hw = (bw - 10 * S) / 2;
  button(_t('pause.music') + (P.music ? _t('dev.onShort') : _t('dev.offShort')), bx, py + 252 * S, hw, 42 * S, P.music ? 'green' : 'red', function () { P.music = !P.music; Audio.setEnabled(P.music, P.sfx); if (P.music) Audio.playMusic(); saveP(); }, 15 * S);
  button(_t('pause.sfx') + (P.sfx ? _t('dev.onShort') : _t('dev.offShort')), bx + hw + 10 * S, py + 252 * S, hw, 42 * S, P.sfx ? 'green' : 'red', function () { P.sfx = !P.sfx; Audio.setEnabled(P.music, P.sfx); saveP(); }, 15 * S);
  button(_t('pause.share'), bx, py + 300 * S, bw, 38 * S, 'green', onShareTap, 16 * S);
}
function drawResult() {
  dim(0.5); hits = [];
  const r = G.result;
  const pw = Math.min(W - 40 * S, 320 * S), ph = 376 * S, px = (W - pw) / 2, py = (H - ph) / 2 - 6 * S;
  const pop = U.easeOutBack(U.clamp(modalT / 0.4, 0, 1));
  ctx.save(); ctx.translate(W / 2, py + ph / 2); ctx.scale(0.6 + 0.4 * pop, 0.6 + 0.4 * pop); ctx.translate(-W / 2, -(py + ph / 2));
  paperPanel(px, py, pw, ph);
  txt(r.endless ? _t('result.over') : r.win ? _t('result.win') : _t('result.lose'), W / 2, py + 38 * S, 30 * S, r.win ? '#2f8f1f' : '#a33b2b', 'center', '#fff3d6');
  if (!r.endless) for (let i = 0; i < 3; i++) {
    const t = U.clamp((modalT - 0.25 - i * 0.3) / 0.4, 0, 1), on = r.stars > i;
    const sz = (i === 1 ? 36 : 28) * S, cx = W / 2 + (i - 1) * 62 * S, cy = py + 100 * S - (i === 1 ? 8 * S : 0);
    ctx.save(); ctx.translate(cx, cy); const k = on ? U.easeOutBack(t) : 1; ctx.scale(k, k); drawStar(0, 0, sz, on); ctx.restore();
  } else drawUI('trophy', W / 2, py + 82 * S, 54 * S);
  txt(_tf('result.score', r.score), W / 2, py + (r.endless ? 132 : 168) * S, 28 * S, '#8a4b14', 'center', '#fff3d6');
  let yy = py + (r.endless ? 166 : 200) * S;
  if (r.bonus > 0) { txt(_tf('result.bonus', r.bonus), W / 2, yy, 14 * S, '#6b4a1f'); yy += 22 * S; }
  if (r.endless) { txt(_tf('result.best', P.endlessBest), W / 2, yy, 14 * S, '#6b4a1f'); yy += 22 * S; }
  else if (!r.win) { txt(_tf('result.retryTarget', G.cfg.target), W / 2, yy, 14 * S, '#6b4a1f'); yy += 22 * S; }
  if (r.newBest) { drawUI('trophy', W / 2 - 52 * S, yy, 22 * S); txt(_t('result.newBest'), W / 2 + 4 * S, yy, 17 * S, '#e65100', 'center', '#fff3d6'); yy += 26 * S; }
  if (r.coins > 0) { drawUI('coin', W / 2 - 52 * S, yy, 20 * S); txt(_tf('result.coins', r.coins) + (r.quest ? _t('result.coinsQuest') : ''), W / 2 + 14 * S, yy, 14 * S, '#b8860b'); }
  const bw = pw - 60 * S, bx = px + 30 * S, by = py + ph - 120 * S, gw = (bw - 16 * S) / 3;
  if (r.win && !r.endless && G.cfg.id < CFG.LEVEL_COUNT) button(_t('result.next'), bx, by, bw, 50 * S, 'green', function () { nextLevel(); }, 24 * S, 'play');
  else if (r.win && !r.endless) button(_t('pause.toMap'), bx, by, bw, 50 * S, 'green', function () { toMap(); }, 24 * S);
  else button(_t('result.retry'), bx, by, bw, 50 * S, 'yellow', function () { replay(); }, 24 * S);
  button(_t('pause.replay'), bx, by + 62 * S, gw, 42 * S, 'yellow', function () { replay(); }, 17 * S);
  button(_t('result.share'), bx + gw + 8 * S, by + 62 * S, gw, 42 * S, 'green', onShareTap, 17 * S);
  button(_t('pause.toMap'), bx + (gw + 8 * S) * 2, by + 62 * S, gw, 42 * S, 'brown', function () { toMap(); }, 16 * S);
  ctx.restore();
}
function drawToast() {
  if (!toastMsg) return;
  const a = toastMsg.t < 0.2 ? toastMsg.t / 0.2 : toastMsg.t > 1.4 ? Math.max(0, (1.8 - toastMsg.t) / 0.4) : 1;
  ctx.save(); ctx.globalAlpha = a; ctx.font = 'bold ' + 16 * S + 'px sans-serif';
  const w = ctx.measureText(toastMsg.s).width + 36 * S, h = 38 * S, x = (W - w) / 2, y = H * 0.42;
  rr(x, y, w, h, h / 2); ctx.fillStyle = 'rgba(60,30,5,0.85)'; ctx.fill(); ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 2 * S; ctx.stroke();
  txt(toastMsg.s, W / 2, y + h / 2 + 1, 16 * S, '#fff'); ctx.restore();
}

/* ================= 输入 ================= */
function hitAt(x, y) {
  for (let i = hits.length - 1; i >= 0; i--) { const h = hits[i]; if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h; }
  return null;
}
let lastY = 0;
function pt(e) { const t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]); if (!t) return null; return { x: t.clientX !== undefined ? t.clientX : t.pageX, y: t.clientY !== undefined ? t.clientY : t.pageY }; }
function onStart(e) {
  const p = pt(e); if (!p) return;
  Audio.unlock(); // 首次触摸后才能出声
  touch.down = true; touch.x = touch.sx = p.x; touch.y = touch.sy = p.y; touch.moved = false; lastY = p.y;
  const h = hitAt(p.x, p.y); touch.key = h ? h.key : null; touch.fn = h ? h.fn : null;
  if (h || modal) return;
  if (scene === 'map') { MAP.drag = true; MAP.vel = 0; }
  else if (scene === 'game' && G && G.phase === 'aim' && p.y > L.by) { G.aiming = true; setAngle(p.x, p.y); }
}
function onMove(e) {
  const p = pt(e); if (!p || !touch.down) return;
  touch.x = p.x; touch.y = p.y;
  if (Math.hypot(p.x - touch.sx, p.y - touch.sy) > 8) touch.moved = true;
  if (scene === 'map' && MAP.drag && !modal) { const dy = p.y - lastY; MAP.scroll = U.clamp(MAP.scroll - dy, 0, Math.max(0, MAP.H - H)); MAP.vel = -dy * 60; }
  else if (scene === 'game' && G && G.aiming) setAngle(p.x, p.y);
  lastY = p.y;
}
function onEnd(e) {
  const p = pt(e) || { x: touch.x, y: touch.y };
  const wasDown = touch.down; touch.down = false;
  if (!wasDown) return;
  if (touch.key) {
    const h = hitAt(p.x, p.y), k = touch.key; touch.key = null;
    if (h && h.key === k) { Audio.play('click'); h.fn(); }
    if (G) G.aiming = false; MAP.drag = false; return;
  }
  if (scene === 'map' && modal === 'intro') { if (introRect && (p.x < introRect.x || p.x > introRect.x + introRect.w || p.y < introRect.y || p.y > introRect.y + introRect.h)) { modal = null; introLv = null; inviteIntro = null; } return; }
  if (scene === 'map' && !modal) { MAP.drag = false; if (!touch.moved) mapTap(p.x, p.y); }
  else if (scene === 'game' && G && G.aiming) { G.aiming = false; setAngle(p.x, p.y); if (!modal) fire(); }
}
function onCancel() { touch.down = false; touch.key = null; MAP.drag = false; if (G) G.aiming = false; }

/* ================= 主循环 ================= */
let lastTs = 0;
function update(dt) {
  T += dt;
  if (toastMsg) { toastMsg.t += dt; if (toastMsg.t > 1.8) toastMsg = null; }
  if (scene === 'map') {
    if (!MAP.drag && Math.abs(MAP.vel) > 1) { MAP.scroll = U.clamp(MAP.scroll + MAP.vel * dt, 0, Math.max(0, MAP.H - H)); MAP.vel *= Math.pow(0.04, dt); } else if (!MAP.drag) MAP.vel = 0;
  } else if (scene === 'game' && G) {
    if (modal === 'result') modalT += dt;
    if (modal === 'pause') return; // 暂停时下压计时也停
    updateGame(dt); fx.update(dt);
  }
}
function draw() {
  hits = [];
  if (ctx.setTransform) ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.globalAlpha = 1; if (ctx.setLineDash) ctx.setLineDash([]);
  ctx.clearRect(0, 0, W, H);
  if (scene === 'splash') drawSplash();
  else if (scene === 'map') { drawMap(); if (modal === 'intro' && introLv) drawIntro(); }
  else if (scene === 'game' && G) {
    drawGame();
    if (modal === 'pause') drawPause(); else if (modal === 'result') drawResult();
    fx.draw(ctx, drawBubble);
  }
  drawToast();
}
function frame(ts) {
  try {
    const now = typeof ts === 'number' ? ts : Date.now();
    const dt = lastTs ? Math.min(0.05, Math.max(0, (now - lastTs) / 1000)) : 0.016; lastTs = now;
    update(dt); draw();
  } catch (err) { if (typeof console !== 'undefined') console.error(err); }
  schedule();
}
function schedule() { if (typeof requestAnimationFrame === 'function') requestAnimationFrame(frame); else setTimeout(function () { frame(Date.now()); }, 16); }

loadBubbleImages();
loadUIImages();
loadHeroImages();
layoutGame();
initMap();
wx.onTouchStart(onStart); wx.onTouchMove(onMove); wx.onTouchEnd(onEnd); if (wx.onTouchCancel) wx.onTouchCancel(onCancel);
try {
  if (wx.onShow) wx.onShow(function (res) {
    lastTs = 0;
    Share.refresh();          // 回到前台重新确认「发送给朋友 / 分享到朋友圈」入口
    Share.handleEnter(res);    // 从分享卡片返回时可能带 query
  });
} catch (e) { /* 静默 */ }

// 分享图：截当前画面，居中裁成 5:4（微信好友卡片最佳比例）
function shareShot() {
  try {
    if (!canvas || typeof canvas.toTempFilePathSync !== 'function') return '';
    const cw = canvas.width || Math.round(W * DPR), ch = canvas.height || Math.round(H * DPR);
    let w = Math.min(cw, Math.round(ch * 1.25)), h = Math.round(w * 0.8);
    if (h > ch) { h = ch; w = Math.round(h * 1.25); }
    return canvas.toTempFilePathSync({
      x: Math.round((cw - w) / 2), y: Math.round((ch - h) / 2),
      width: w, height: h, destWidth: 500, destHeight: 400, fileType: 'jpg', quality: 0.9,
    }) || '';
  } catch (e) { return ''; }
}

// 分享：注入当前进度快照、截图与好友邀请回调
Share.init({
  getState: function () {
    const r = G && G.result;
    const level = G ? (G.cfg.endless ? 0 : G.cfg.id) : (P.unlocked > 1 ? P.unlocked : 0);
    return {
      level: level,
      score: G ? Math.round(r ? r.score : G.score) : 0,
      win: !!(r && r.win),
      over: !!r,
      endless: !!(G && G.cfg && G.cfg.endless),
      best: P.highScore,
    };
  },
  onInvite: function (inv) { invitePending = inv; offerInvite(); },
  getImage: shareShot,
});
schedule();

// 仅供冒烟测试读取内部状态
module.exports = { _debug: function () { return { scene: scene, G: G, P: P, modal: modal, MAP: MAP, L: L, W: W, H: H, S: S, DEV: DEV, hits: hits, introLv: introLv, inviteIntro: inviteIntro, invitePending: invitePending, share: Share.debug(), fx: fx, _pick: pickBubble, _fixBubbles: fixBubbles }; }, _setDev: function (v) { DEV = v; }, _toggleDev: toggleDev, _resize: function () { initCanvas(); layoutGame(); if (scene === 'map') centerOnCurrent(); } }; // Web 版：_resize 供页面在窗口尺寸变化时重新布局

  });
  window.__farmGame = __modules['main'];
})();
