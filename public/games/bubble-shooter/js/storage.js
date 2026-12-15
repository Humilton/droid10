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
