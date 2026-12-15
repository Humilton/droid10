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
