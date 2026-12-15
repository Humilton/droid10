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
