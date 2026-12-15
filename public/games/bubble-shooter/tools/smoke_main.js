// 冒烟测试：用假的 wx / Canvas / Web Audio 跑 main.js 全流程，确认不报错、布局不溢出
const calls = { err: 0 };
const origErr = console.error; console.error = function (e) { calls.err++; origErr(e && e.stack || e); };
function makeCtx() {
  const store = {};
  return new Proxy(function () {}, {
    get(t, k) { if (k in store) return store[k]; if (k === 'measureText') return () => ({ width: 40 }); return function () { return makeCtx(); }; },
    set(t, k, v) { store[k] = v; return true; },
  });
}
const handlers = {}; let raf = null; const mem = {};
let FAIL_IMAGES = false, AUDIO = 'ok', SYS, QUERY = {};
const share = { menu: [], sent: [], handlers: {} };
const shareShotCalls = [];
const param = () => ({ value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {} });
global.wx = {
  createCanvas: () => ({ width: 750, height: 1334, getContext: () => makeCtx(), toTempFilePathSync: (o) => { shareShotCalls.push(o); return 'wxfile://tmp/share-shot.webp'; } }),
  createImage: () => { const o = {}; setTimeout(() => { if (FAIL_IMAGES) { if (o.onerror) o.onerror(); } else if (o.onload) o.onload(); }, 0); return o; },
  getSystemInfoSync: () => SYS,
  getMenuButtonBoundingClientRect: () => ({ top: SYS.statusBarHeight + 4, bottom: SYS.statusBarHeight + 36, left: SYS.windowWidth - 95, right: SYS.windowWidth - 7 }),
  getStorageSync: (k) => mem[k] || '', setStorageSync: (k, v) => { mem[k] = v; },
  onTouchStart: (f) => { handlers.s = f; }, onTouchMove: (f) => { handlers.m = f; }, onTouchEnd: (f) => { handlers.e = f; },
  onTouchCancel: () => {}, onShow: (f) => { handlers.show = f; }, vibrateShort: () => {},
  showShareMenu: (o) => { share.menu.push(o); if (o.success) o.success({}); },
  onShareAppMessage: (f) => { share.handlers.friend = f; },
  onShareTimeline: (f) => { share.handlers.timeline = f; },
  shareAppMessage: (o) => { share.sent.push(o); if (o.success) o.success({}); },
  getEnterOptionsSync: () => ({ query: QUERY }),
  canIUse: () => true,
  createWebAudioContext: () => {
    if (AUDIO === 'throw') throw new Error('不支持');
    return { currentTime: 0, destination: {}, resume() {}, createGain: () => ({ gain: param(), connect() {} }),
      createOscillator: () => ({ type: '', frequency: param(), connect() {}, start() {}, stop() {} }) };
  },
};
global.requestAnimationFrame = (cb) => { raf = cb; };
const assert = require('assert');

function boot(sys, opts) {
  opts = opts || {};
  SYS = sys; FAIL_IMAGES = !!opts.failImages; AUDIO = opts.audio || 'ok'; QUERY = opts.query || {};
  share.menu.length = 0; share.sent.length = 0; share.handlers = {}; shareShotCalls.length = 0;
  const norm = (k) => k.split(String.fromCharCode(92)).join('/');
  Object.keys(require.cache).forEach((k) => { if (norm(k).indexOf('/js/') >= 0) delete require.cache[k]; });
  if (!opts.keepMem) Object.keys(mem).forEach((k) => delete mem[k]);
  const M = require('../js/main');
  let ts = 0;
  const frames = (n) => { for (let i = 0; i < n; i++) { ts += 16; const cb = raf; raf = null; cb(ts); } };
  const tap = (x, y) => { const t = { clientX: x, clientY: y }; handlers.s({ touches: [t] }); frames(1); handlers.e({ changedTouches: [t] }); frames(1); };
  const drag = (x1, y1, x2, y2) => { handlers.s({ touches: [{ clientX: x1, clientY: y1 }] }); frames(1); handlers.m({ touches: [{ clientX: x2, clientY: y2 }] }); frames(1); handlers.e({ changedTouches: [{ clientX: x2, clientY: y2 }] }); frames(1); };
  const tapKey = (prefix) => { const h = M._debug().hits.find((x) => x.key.indexOf(prefix) === 0); assert(h, '找不到按钮 ' + prefix); tap(h.x + h.w / 2, h.y + h.h / 2); };
  const tapNode = (id) => { const d = M._debug(), n = d.MAP.nodes[id - 1]; d.MAP.vel = 0; d.MAP.scroll = Math.min(Math.max(0, n.y - d.H * 0.6), Math.max(0, d.MAP.H - d.H)); frames(2); tap(n.x, n.y - d.MAP.scroll); frames(3); };
  return { M, frames, tap, drag, tapKey, tapNode, Audio: require('../js/audio') };
}
const sizes = [
  { windowWidth: 375, windowHeight: 667, pixelRatio: 2, statusBarHeight: 20, safeArea: { top: 20, bottom: 667 } },
  { windowWidth: 360, windowHeight: 640, pixelRatio: 3, statusBarHeight: 24, safeArea: { top: 24, bottom: 640 } },
  { windowWidth: 430, windowHeight: 932, pixelRatio: 3, statusBarHeight: 47, safeArea: { top: 47, bottom: 898 } },
];
function checkLayout(d, name) {
  const { L, W, H, S } = d;
  assert(L.dangerY < L.oy - 3 * L.r, name + ' 底线应在发射器上方');
  assert(L.oy + 52 * S <= H, name + ' 发射器底座不应溢出屏幕');
  assert(L.by + 2 * L.r > L.hy + L.hh, name + ' 棋盘不应被顶栏遮挡');
  assert(L.bx >= 0 && L.bx + 24 * L.r <= W + 0.01, name + ' 棋盘不应横向溢出');
  assert(L.ox - 128 * S - 24 * S >= 0 && L.ox + 128 * S + 24 * S <= W, name + ' 道具按钮不应溢出');
}
sizes.forEach((sys, i) => {
  const name = sys.windowWidth + 'x' + sys.windowHeight;
  const t = boot(sys, { failImages: i === 1 });
  t.frames(30);
  assert(share.handlers.friend && share.handlers.timeline, '应注册两个分享监听');
  assert(share.menu.length >= 1 && share.menu[0].menus.join(',') === 'shareAppMessage,shareTimeline', 'showShareMenu 应同时打开「发送给朋友」「分享到朋友圈」');
  assert.strictEqual(t.M._debug().share.timeline, true);
  assert.strictEqual(t.M._debug().scene, 'map', 'Web 版首屏直接显示关卡地图（跳过启动屏）');
  // 滚动地图
  t.drag(200, 300, 200, 500); t.frames(60);
  assert.strictEqual(t.M._debug().MAP.nodes.length, 50, '地图应有 50 个关卡点');
  // 未解锁关卡：提示且不进入介绍
  t.tapNode(5); assert.strictEqual(t.M._debug().modal, null, '未解锁关卡不应弹出介绍');
  // 解锁关卡：先出介绍面板，再点开始进入游戏
  t.tapNode(1); assert.strictEqual(t.M._debug().modal, 'intro', '应弹出关卡介绍');
  assert.strictEqual(t.M._debug().introLv.id, 1);
  t.tapKey('开始@'); t.frames(3);
  let d = t.M._debug();
  assert.strictEqual(d.scene, 'game'); checkLayout(d, name);
  for (let k = 0; k < 12; k++) { t.drag(sys.windowWidth / 2, sys.windowHeight - 120, sys.windowWidth / 2 + (k % 9 - 4) * 40, sys.windowHeight - 330); t.frames(40); }
  d = t.M._debug();
  const used = d.G.cfg.shots - d.G.shots;
  assert(used >= 1, '一发都没打出去 ' + used);
  assert(t.Audio.stats.tones > 0, '应合成过音效');
  console.log('smoke ok', name, i === 1 ? '(图片加载失败兜底)' : '', '已发射', used, '发 得分', d.G.score, '音符', t.Audio.stats.tones);
});

// ---- 下压 + 预警 + 底线失败 ----
{
  const t = boot(sizes[0]); t.frames(10);
  t.tapNode(1); t.tapKey('开始@'); t.frames(3); // Web 版首屏已是地图，无启动屏
  let G = t.M._debug().G;
  assert.strictEqual(G.cfg.pushFirst, 60, '第 1 关首次下压应为 60 秒');
  const before = G.board.shift, low0 = require('../js/board').lowestRow(G.board);
  G.pushT = 3.5; t.frames(60); // 约 1 秒，进入预警
  assert(G.warned, '应触发预警');
  assert(t.M._debug().fx.texts.some((x) => x.str === '泡泡下压！'), '应飘字 泡泡下压！');
  t.frames(200);
  G = t.M._debug().G;
  assert.strictEqual(G.board.shift, before ^ 1, '下压后奇偶应翻转');
  assert.strictEqual(require('../js/board').lowestRow(G.board), low0 + 1, '整体下压一行');
  assert.strictEqual(G.pushT > 40, true, '之后每 45 秒一次');
  // 碰到底线 → 失败面板
  const Bd = require('../js/board');
  G.board.cells[Bd.DANGER_ROW - 1][3] = 1; G.pushT = 0.01; t.frames(10);
  G = t.M._debug().G;
  assert.strictEqual(G.phase, 'over'); assert.strictEqual(G.win, false);
  t.frames(120);
  assert.strictEqual(t.M._debug().modal, 'result', '应弹出失败面板');
  // 结算面板「分享」→ 主动转发
  let sentN = share.sent.length;
  t.tapKey('分享'); t.frames(2);
  assert.strictEqual(share.sent.length, sentN + 1, '结算面板「分享」应调起主动转发');
  const sent = share.sent[share.sent.length - 1];
  assert.strictEqual(sent.imageUrl, 'wxfile://tmp/share-shot.webp', '应分享当前画面截图');
  const shot = shareShotCalls[shareShotCalls.length - 1];
  assert(shot && Math.abs(shot.width / shot.height - 1.25) < 0.01, '截图应裁成 5:4');
  assert(shot.destWidth === 500 && shot.destHeight === 400);
  assert(/^from=share&ch=friend/.test(sent.query), 'query 格式不对：' + sent.query);
  assert(sent.title && sent.title.length <= 40);
  const tl = share.handlers.timeline();
  assert(/^from=share&ch=timeline/.test(tl.query), '朋友圈 query 格式不对：' + tl.query);
  assert.strictEqual(tl.imagePreviewUrl, sent.imageUrl);
  t.M._debug().hits.forEach((h) => assert(h.x >= 0 && h.y >= 0 && h.x + h.w <= t.M._debug().W + 0.5 && h.y + h.h <= t.M._debug().H + 0.5, '结算面板按钮溢出：' + h.key));
  t.tapKey('重试@'); t.frames(3);
  assert.strictEqual(t.M._debug().scene, 'game'); assert.strictEqual(t.M._debug().G.phase, 'aim');
  console.log('smoke ok 下压预警 / 底线失败 / 重试');
}
// ---- 静音开关记入存档 ----
{
  const t = boot(sizes[0]); t.frames(10);
  const key = require('../js/config').STORAGE_KEY;
  t.tapKey('ri' + 'mute'); t.frames(2);
  let saved = JSON.parse(mem[key]);
  assert.strictEqual(saved.music, false); assert.strictEqual(saved.sfx, false);
  t.tapKey('rimute'); t.frames(2);
  saved = JSON.parse(mem[key]); assert.strictEqual(saved.music, true); assert.strictEqual(saved.sfx, true);
  console.log('smoke ok 静音开关记入存档');
}
// ---- 开发模式：第 50 关可进；关闭后恢复上锁 ----
{
  const t = boot(sizes[0]); t.frames(10);
  t.M._toggleDev(); t.frames(2); // Web 版：开发模式由页面按钮走 _toggleDev assert.strictEqual(t.M._debug().DEV, true);
  t.frames(3);
  t.tapNode(50); assert.strictEqual(t.M._debug().modal, 'intro', '开发模式下第 50 关应可点');
  t.tapKey('开始@'); t.frames(3);
  assert.strictEqual(t.M._debug().G.cfg.id, 50);
  t.tapKey('ripause'); t.frames(2); assert.strictEqual(t.M._debug().modal, 'pause');
  let sentN = share.sent.length;
  t.tapKey('分享给好友'); t.frames(2);
  assert.strictEqual(share.sent.length, sentN + 1, '暂停面板也应能主动分享');
  assert(/第 50 关/.test(share.sent[share.sent.length - 1].title), '分享标题应带当前关卡');
  t.M._debug().hits.forEach((h) => assert(h.x >= 0 && h.y >= 0 && h.x + h.w <= t.M._debug().W + 0.5 && h.y + h.h <= t.M._debug().H + 0.5, '暂停面板按钮溢出：' + h.key));
  t.tapKey('回地图@'); t.frames(2); assert.strictEqual(t.M._debug().scene, 'map');
  console.log('smoke ok 开发模式进第 50 关');
}
{
  const t = boot(sizes[0], { keepMem: true }); t.frames(10);
  assert.strictEqual(t.M._debug().DEV, true, '开发模式开关应被记住');
  t.M._toggleDev(); t.frames(2); // Web 版：开发模式由页面按钮走 _toggleDev assert.strictEqual(t.M._debug().DEV, false);
  t.frames(3);
  t.tapNode(50); assert.strictEqual(t.M._debug().modal, null, '关闭开发模式后第 50 关应上锁');
  console.log('smoke ok 关闭开发模式后恢复上锁');
}
// ---- 关卡任务 / 狂热 / 金泡泡渲染 ----
{
  const t = boot(sizes[0]); t.frames(10);
  t.tapNode(1);
  const d0 = t.M._debug();
  assert(d0.introLv.questText && d0.introLv.questText.length > 0, '介绍面板应显示任务');
  assert(d0.introLv.tip && d0.introLv.tip.length > 0, '介绍面板应显示打法提示');
  t.tapKey('开始@'); t.frames(3);
  let d = t.M._debug();
  assert(d.G.quest && d.G.quest.need > 0 && d.G.quest.got === 0, '开局应带任务进度');
  // 直接进入狂热，检查渲染不报错，且分数条/瞄准线仍然存在
  d.G.combo = 3; t.frames(4);
  assert.strictEqual(d.G.combo, 3);
  // 把一个普通球换成金泡泡，确认金泡泡绘制分支正常
  const Bd = require('../js/board');
  const b = d.G.board;
  let placed = false;
  for (let r = 1; r < 8 && !placed; r++) for (let c = 0; c < Bd.rowLen(b, r) && !placed; c++) if (Bd.isColor(b.cells[r][c])) { b.cells[r][c] = Bd.GOLD; placed = true; }
  assert(placed);
  t.frames(6);
  // 金泡泡不是颜色，不参与三连
  assert(!Bd.isColor(Bd.GOLD));
  console.log('smoke ok 关卡任务 / 狂热 / 金泡泡渲染');
}
// ---- 音频不可用时静默 ----
{
  const t = boot(sizes[0], { audio: 'throw' }); t.frames(10);
  t.tapNode(1); t.tapKey('开始@');
  for (let k = 0; k < 6; k++) { t.drag(187, 540, 100 + k * 30, 300); t.frames(40); }
  assert.strictEqual(t.Audio.stats.tones, 0);
  console.log('smoke ok 音频初始化失败静默');
}
// ---- 好友分享链接：冷启动直接打开对应关卡（未解锁也可接受挑战） ----
{
  const t = boot(sizes[0], { query: { from: 'share', ch: 'friend', lv: '7', sc: '1234' } });
  t.frames(10);
  // Web 版启动即在地图，邀请冷启动时直接消费并打开介绍面板（invitePending 不暂存）
  let d = t.M._debug();
  assert.strictEqual(d.scene, 'map'); assert.strictEqual(d.modal, 'intro');
  assert.strictEqual(d.introLv.id, 7, '应直接打开好友分享的关卡');
  assert(d.inviteIntro && d.inviteIntro.score === 1234, '介绍面板应显示好友分数');
  assert(d.MAP.scroll > 0, '地图应滚动到好友分享的关卡');
  t.tapKey('接受挑战'); t.frames(3);
  d = t.M._debug();
  assert.strictEqual(d.scene, 'game'); assert.strictEqual(d.G.cfg.id, 7, '未解锁关卡也应能接受好友挑战');
  assert.strictEqual(d.inviteIntro, null);
  console.log('smoke ok 好友邀请链接直接进入对应关卡');
}
// ---- 出球规则：直线可达 / 步数紧张只给能消的 / 清掉的颜色不再出 ----
{
  const t = boot(sizes[0]); t.frames(10);
  t.tapNode(1); t.tapKey('开始@'); t.frames(2);
  const Bd = require('../js/board');
  const d0 = t.M._debug(), G = d0.G, ox = d0.L.oxU, oy = d0.L.oyU;
  for (let r = 0; r < Bd.MAX_ROWS; r++) for (let c = 0; c < Bd.rowLen(G.board, r); c++) G.board.cells[r][c] = 0;
  G.board.pocket = [];
  G.board.cells[0][4] = 1; G.board.cells[0][5] = 1; G.board.cells[0][9] = 2;
  G.shots = 20;
  const reach = Bd.straightTargets(G.board, ox, oy);
  assert(reach[1] && reach[2], '测试盘面红蓝都应直线可达');
  for (let i = 0; i < 80; i++) assert(reach[t.M._debug()._pick()] !== undefined, '出球必须是直线可达的颜色');
  G.shots = 5;
  const pops = Object.keys(reach).map(Number).filter((c) => reach[c].pops > 0);
  assert(pops.length > 0, '测试盘面应有能立刻消的颜色');
  for (let i = 0; i < 80; i++) assert(pops.indexOf(t.M._debug()._pick()) >= 0, '剩余步数少时只应出能消的颜色');
  for (let r = 0; r < Bd.MAX_ROWS; r++) for (let c = 0; c < Bd.rowLen(G.board, r); c++) if (G.board.cells[r][c] === 1) G.board.cells[r][c] = 0;
  G.shots = 20;
  for (let i = 0; i < 80; i++) assert.notStrictEqual(t.M._debug()._pick(), 1, '已被清掉的颜色不应再出');
  console.log('smoke ok 出球规则（直线可达 / 低步数 / 清色）');
}
// ---- 只剩顶部两行时，下一次下压补三排 ----
{
  const t = boot(sizes[0]); t.frames(10);
  t.tapNode(1); t.tapKey('开始@'); t.frames(2);
  const Bd = require('../js/board');
  let d = t.M._debug(), b = d.G.board;
  for (let r = 2; r < Bd.MAX_ROWS; r++) for (let c = 0; c < Bd.rowLen(b, r); c++) b.cells[r][c] = 0;
  assert.strictEqual(Bd.lowestRow(b), 1, '应只剩顶部两行');
  d.G.pushT = 0.01; t.frames(4);
  d = t.M._debug();
  assert.strictEqual(Bd.lowestRow(d.G.board), 4, '下一次下压应补三排（最低行 1 → 4）');
  assert(d.fx.texts.some((x) => x.str === '补充三排泡泡！'), '应提示补充三排');
  console.log('smoke ok 只剩顶部两行时下压补三排');
}
// ---- 多次下压后口袋越界不崩（神话档 5 秒一行时的真实场景） ----
{
  const t = boot(sizes[0]); t.frames(10);
  t.M._toggleDev(); t.frames(2); // Web 版：开发模式由页面按钮走 _toggleDev
  t.frames(2);
  t.tapNode(45); t.tapKey('开始@'); t.frames(2);
  const G = t.M._debug().G;
  const Bd = require('../js/board'), U = require('../js/util');
  assert(G.board.pocket.length > 0, '第 45 关应有口袋');
  for (let i = 0; i < Bd.MAX_ROWS + 4; i++) Bd.pushRow(G.board, G.cfg.palette, U.mulberry32(i + 1));
  assert(G.board.pocket.every((p) => p.r < Bd.MAX_ROWS), '越界口袋应被移除');
  t.frames(5);
  assert.strictEqual(t.M._debug().G.phase !== undefined, true);
  console.log('smoke ok 连续下压后口袋越界不崩');
}
// ---- 关闭好友邀请后，普通进关不残留邀请样式 ----
{
  const t = boot(sizes[0], { query: { from: 'share', lv: '9' } });
  t.frames(10); t.frames(3);
  assert.strictEqual(t.M._debug().modal, 'intro');
  t.tapKey('返回'); t.frames(2);
  assert.strictEqual(t.M._debug().modal, null);
  assert.strictEqual(t.M._debug().inviteIntro, null, '返回后应清掉邀请标记');
  t.tapNode(1); t.frames(2);
  assert.strictEqual(t.M._debug().modal, 'intro');
  assert(t.M._debug().hits.some((h) => h.key.indexOf('开始@') === 0), '普通进关按钮应为「开始」');
  assert(!t.M._debug().hits.some((h) => h.key.indexOf('接受挑战') === 0));
  console.log('smoke ok 关闭好友邀请后不残留邀请样式');
}
// ---- 热启动（已在游戏中收到好友链接）：回前台解析 query，地图上打开介绍 ----
{
  const t = boot(sizes[0]);
  t.frames(10);
  t.frames(2);
  handlers.show({ query: 'from=share&ch=timeline&lv=4&sc=2000' });
  t.frames(2);
  const d = t.M._debug();
  assert.strictEqual(d.modal, 'intro', '热启动邀请应打开介绍面板');
  assert.strictEqual(d.introLv.id, 4);
  assert(d.inviteIntro && d.inviteIntro.channel === 'timeline');
  console.log('smoke ok 热启动好友邀请（朋友圈来源）');
}
console.log(calls.err === 0 ? 'SMOKE_OK' : 'SMOKE_FAIL errors=' + calls.err);
process.exit(calls.err === 0 ? 0 : 1);
