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
