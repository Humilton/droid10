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
