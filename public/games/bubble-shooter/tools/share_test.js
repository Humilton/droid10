// 分享模块测试：node tools/share_test.js  → 通过输出 SHARE_OK
// 覆盖微信官方文档要求：showShareMenu 双菜单、onShareAppMessage / onShareTimeline、
// 主动转发、query 格式、好友邀请解析、旧基础库与环境缺失时的降级。
const assert = require('assert');
const CFG = require('../js/config');

let n = 0;
function test(name, fn) { fn(); n++; console.log('  通过：' + name); }

function fresh() {
  const p = require.resolve('../js/share');
  delete require.cache[p];
  return require('../js/share');
}

function mockWx(opts) {
  opts = opts || {};
  const log = { menu: [], sent: [], handlers: {} };
  const wx = {
    showShareMenu: function (o) {
      log.menu.push(o);
      if (opts.menuFail && o.menus) { if (o.fail) o.fail({ errMsg: 'showShareMenu:fail menus not supported' }); }
      else if (o.success) o.success({});
    },
    onShareAppMessage: function (f) { log.handlers.friend = f; },
    onShareTimeline: function (f) { log.handlers.timeline = f; },
    shareAppMessage: function (o) {
      log.sent.push(o);
      if (opts.shareFail) { if (o.fail) o.fail({ errMsg: 'shareAppMessage:fail cancel' }); }
      else if (o.success) o.success({});
    },
    getEnterOptionsSync: function () { return { query: opts.query || {} }; },
    canIUse: function () { return opts.canMenus !== false; },
  };
  return { wx, log };
}

/* ===== 1. 基础配置：两个入口都打开 ===== */
test('初始化：showShareMenu 同时打开「发送给朋友」和「分享到朋友圈」，并注册两个监听', () => {
  const { wx, log } = mockWx();
  global.wx = wx;
  const Share = fresh();
  const st = Share.init({ getState: () => ({}) });
  assert.strictEqual(log.menu.length, 1, '应调用一次 showShareMenu');
  assert.deepStrictEqual(log.menu[0].menus, ['shareAppMessage', 'shareTimeline']);
  assert.strictEqual(log.menu[0].withShareTicket, false);
  assert(typeof log.handlers.friend === 'function' && typeof log.handlers.timeline === 'function');
  assert.strictEqual(st.menu, true); assert.strictEqual(st.friend, true); assert.strictEqual(st.timeline, true);
  assert.deepStrictEqual(st.menus, ['shareAppMessage', 'shareTimeline']);
  const d = Share.debug();
  assert.strictEqual(d.shot, false, '未注入截图函数时不应有截图');
});

test('被动转发卡片：标题、当前截图、query 均为合法格式', () => {
  const { wx, log } = mockWx();
  global.wx = wx;
  const Share = fresh();
  const SHOT = 'wxfile://tmp/share-shot.webp';
  Share.init({ getState: () => ({ level: 3, score: 1250, win: true }), getImage: () => SHOT });
  const friend = log.handlers.friend();
  assert(/第 3 关/.test(friend.title) && /1250/.test(friend.title), '好友卡片应带上关卡与分数：' + friend.title);
  assert(friend.title.length <= 40, '标题过长会被截断：' + friend.title);
  assert.strictEqual(friend.imageUrl, SHOT, '好友卡片应使用当前画面截图');
  assert.strictEqual(friend.query, 'from=share&ch=friend&lv=3&sc=1250');
  assert(/^(\w+=[^&]*)(&\w+=[^&]*)*$/.test(friend.query), 'query 必须是 key1=val1&key2=val2');
  assert.strictEqual(friend.imagePreviewUrl, undefined, '好友卡片不需要朋友圈预览图');

  const timeline = log.handlers.timeline();
  assert(/1250/.test(timeline.title));
  assert.strictEqual(timeline.query, 'from=share&ch=timeline&lv=3&sc=1250');
  assert.strictEqual(timeline.imageUrl, SHOT);
  assert.strictEqual(timeline.imagePreviewUrl, SHOT, '朋友圈预览图也用当前截图');
});

test('标题随场景变化：大厅 / 失败 / 无尽模式 / 仅有进度', () => {
  const { wx, log } = mockWx();
  global.wx = wx;
  const Share = fresh();
  let s = {};
  Share.init({ getState: () => s });
  assert(Share.build('friend').title.indexOf(CFG.SHARE.FRIEND_TITLE) === 0);
  assert(Share.build('timeline').title.indexOf(CFG.SHARE.TIMELINE_TITLE) === 0);
  assert.strictEqual(Share.build('friend').query, 'from=share&ch=friend');

  s = { level: 8, score: 300, win: false, over: true };
  assert(/第 8 关/.test(Share.build('friend').title) && /差一点/.test(Share.build('friend').title));
  s = { level: 8, score: 300, win: false };
  assert(/我在第 8 关拿了 300 分/.test(Share.build('friend').title), '对局中分享应展示当前分数');
  s = { level: 0, score: 9000, endless: true };
  assert(/无尽/.test(Share.build('friend').title) && /9000/.test(Share.build('friend').title));
  s = { level: 12 };
  assert(/第 12 关/.test(Share.build('friend').title));
  assert.strictEqual(Share.build('friend').query, 'from=share&ch=friend&lv=12');
  s = { best: 5000 };
  assert(/5000/.test(Share.build('friend').title), '有最高分时应展示出来');
});

/* ===== 2. 主动转发 ===== */
test('主动转发：wx.shareAppMessage 收到完整卡片，成功回调返回 true', () => {
  const { wx, log } = mockWx();
  global.wx = wx;
  const Share = fresh();
  const SHOT = 'wxfile://tmp/in-game.webp';
  Share.init({ getState: () => ({ level: 5, score: 800, win: true }), getImage: () => SHOT });
  let got = null;
  assert.strictEqual(Share.shareToFriend((ok, reason) => { got = { ok, reason }; }), true);
  assert.strictEqual(log.sent.length, 1);
  const o = log.sent[0];
  assert.strictEqual(o.imageUrl, SHOT);
  assert.strictEqual(o.query, 'from=share&ch=friend&lv=5&sc=800');
  assert(/第 5 关/.test(o.title));
  assert.deepStrictEqual(got, { ok: true, reason: 'success' });
});

test('主动转发失败（用户取消）不抛错，回调收到 errMsg', () => {
  const { wx } = mockWx({ shareFail: true });
  global.wx = wx;
  const Share = fresh();
  Share.init({ getState: () => ({}) });
  let got = null;
  Share.shareToFriend((ok, reason) => { got = { ok, reason }; });
  assert.strictEqual(got.ok, false);
  assert(/fail/.test(got.reason));
});

/* ===== 3. 好友邀请 query ===== */
test('解析 query：字符串 / 对象 / 非法输入', () => {
  const Share = fresh();
  assert.deepStrictEqual(Share.parseQuery('a=1&b=hello%20world'), { a: '1', b: 'hello world' });
  assert.deepStrictEqual(Share.parseQuery('=x&&bad&=v'), {});
  assert.deepStrictEqual(Share.parseQuery('a=%E0%A4%A'), {}, '非法编码应跳过而不是抛错');
  assert.deepStrictEqual(Share.parseQuery(''), {});
  assert.deepStrictEqual(Share.parseQuery(null), {});

  const inv = Share.inviteFrom({ query: 'from=share&ch=timeline&lv=7&sc=1234' });
  assert.deepStrictEqual([inv.level, inv.score, inv.channel], [7, 1234, 'timeline']);
  assert.strictEqual(Share.inviteFrom({ query: { from: 'share', lv: '2' } }).level, 2);
  assert.strictEqual(Share.inviteFrom({ query: { from: 'share', lv: '2' } }).score, 0);
  assert.strictEqual(Share.inviteFrom({ query: 'from=other&lv=3' }), null, '非分享来源不处理');
  assert.strictEqual(Share.inviteFrom({ query: 'from=share&lv=0' }), null);
  assert.strictEqual(Share.inviteFrom({ query: 'from=share&lv=99' }), null, '超出关卡数不处理');
  assert.strictEqual(Share.inviteFrom({ query: 'from=share' }), null);
  assert.strictEqual(Share.inviteFrom(null), null);
});

test('冷启动回调好友邀请；onShow 带来的新 query 也能解析', () => {
  const { wx } = mockWx({ query: { from: 'share', ch: 'friend', lv: 9, sc: '4321' } });
  global.wx = wx;
  const Share = fresh();
  let got = null;
  Share.init({ getState: () => ({}), onInvite: (inv) => { got = inv; } });
  assert.deepStrictEqual([got.level, got.score, got.channel], [9, 4321, 'friend']);
  let got2 = null;
  Share.handleEnter({ query: 'from=share&ch=timeline&lv=11' });
  got2 = Share.inviteFrom({ query: 'from=share&ch=timeline&lv=11' });
  assert.strictEqual(got2.level, 11);
});

/* ===== 4. 兼容与降级 ===== */
test('基础库 < 2.11.3：menus 失败后自动退回只显示「发送给朋友」', () => {
  const { wx, log } = mockWx({ menuFail: true });
  global.wx = wx;
  const Share = fresh();
  const st = Share.init({ getState: () => ({}) });
  assert.strictEqual(log.menu.length, 2, '应先试双菜单，再退回基础调用');
  assert.deepStrictEqual(log.menu[0].menus, ['shareAppMessage', 'shareTimeline']);
  assert.strictEqual(log.menu[1].menus, undefined);
  assert.strictEqual(st.menu, true);
  assert.deepStrictEqual(st.menus, ['shareAppMessage'], '降级后只剩好友入口');
});

test('canIUse 明确不支持 menus 时直接走旧接口', () => {
  const { wx, log } = mockWx({ canMenus: false });
  global.wx = wx;
  const Share = fresh();
  const st = Share.init({ getState: () => ({}) });
  assert.strictEqual(log.menu.length, 1);
  assert.strictEqual(log.menu[0].menus, undefined);
  assert.deepStrictEqual(st.menus, ['shareAppMessage']);
});

test('没有 onShareTimeline（iOS / 低版本）时初始化不报错，好友分享仍可用', () => {
  const { wx, log } = mockWx();
  delete wx.onShareTimeline;
  global.wx = wx;
  const Share = fresh();
  const st = Share.init({ getState: () => ({}) });
  assert.strictEqual(st.timeline, false);
  assert.strictEqual(st.friend, true);
  assert.strictEqual(typeof log.handlers.friend, 'function');
});

test('完全不支持分享接口（旧环境）时全部静默降级，不抛错', () => {
  global.wx = {};
  const Share = fresh();
  let st;
  assert.doesNotThrow(() => { st = Share.init({ getState: () => ({}) }); });
  assert.deepStrictEqual([st.menu, st.friend, st.timeline], [false, false, false]);
  let got = null;
  assert.strictEqual(Share.shareToFriend((ok, reason) => { got = { ok, reason }; }), false);
  assert.deepStrictEqual(got, { ok: false, reason: 'unsupported' });
  assert.doesNotThrow(() => Share.refresh());
  assert.strictEqual(Share.inviteFrom({ query: 'from=share&lv=1' }).level, 1);
});

test('没有 wx 全局对象时 require 与 init 都不报错（无头环境）', () => {
  delete global.wx;
  const Share = fresh();
  assert.doesNotThrow(() => Share.init({ getState: () => ({}) }));
  assert.strictEqual(Share.debug().menu, false);
});

test('截图拿不到（旧环境/截图失败）时不传 imageUrl，交给微信默认截图', () => {
  const { wx, log } = mockWx();
  global.wx = wx;
  const Share = fresh();
  Share.init({ getState: () => ({}), getImage: () => { throw new Error('no canvas'); } });
  assert.strictEqual('imageUrl' in log.handlers.friend(), false);
  assert.strictEqual('imageUrl' in log.handlers.timeline(), false);
  assert.strictEqual('imagePreviewUrl' in log.handlers.timeline(), false);
  Share.init({ getState: () => ({}), getImage: () => '' });
  assert.strictEqual('imageUrl' in log.handlers.friend(), false);
});

/* ===== 5. 回调异常隔离 ===== */
test('getState 抛错时卡片仍可用（默认标题与基础 query）', () => {
  const { wx, log } = mockWx();
  global.wx = wx;
  const Share = fresh();
  Share.init({ getState: () => { throw new Error('boom'); } });
  const card = log.handlers.friend();
  assert.strictEqual(card.title, CFG.SHARE.FRIEND_TITLE);
  assert.strictEqual(card.query, 'from=share&ch=friend');
});

console.log('\n' + n + ' 组分享测试全部通过');
console.log('SHARE_OK');
