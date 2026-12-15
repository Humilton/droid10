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
