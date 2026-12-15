import { json, fail, randomHex, randomInt, randomFloat, getIP, rateHit, RATE_MSG, serverError } from '../_lib/util.js';

// 无易混字符：不含 0 O 1 l I
const CHARS = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

// 笔画字库（8×12 网格）。字符画成矢量折线而不是 <text>，所以答案不会以文字形式出现在 SVG 里。
const GLYPHS = {
  '2': '0.5,3 1.5,1 3.5,0 5.5,0.3 7.3,1.8 7.5,4 6.5,6 0,12 8,12',
  '3': '0.5,1.5 3,0 5.5,0 7.3,1.8 7.3,4.3 5.5,5.8 3.5,6 5.5,6.2 7.5,7.8 7.5,10.3 5.5,12 3,12 0.5,10.5',
  '4': '6,12 6,0 0,8.5 8,8.5',
  '5': '7.5,0 1.2,0 0.8,5.5 3,5 5.5,5.2 7.5,7 7.5,10 5.5,12 3,12 0.5,10.5',
  '6': '7,1 5,0 3,0.2 1,2 0,5 0,8.5 1.2,11 3.5,12 5.5,11.5 7.5,9.5 7.5,7 5.5,5.3 3,5.3 0.8,7',
  '7': '0,0 8,0 3.5,12',
  '8': '4,6 1.5,5 0.8,3 1.5,1 4,0 6.5,1 7.2,3 6.5,5 4,6 1,7.2 0,9.3 1,11.2 4,12 7,11.2 8,9.3 7,7.2 4,6',
  '9': '1,11 3,12 5,11.8 7,10 8,7 8,3.5 6.8,1 4.5,0 2.5,0.5 0.5,2.5 0.5,5 2.5,6.7 5,6.7 7.2,5',
  A: '0,12 4,0 8,12|1.6,8 6.4,8',
  B: '0,12 0,0 5,0 7,1.5 7,4.5 5,6 0,6 5,6 7.5,7.5 7.5,10.5 5.5,12 0,12',
  C: '7.5,2.5 6,0.8 4,0 2,0.8 0.5,3 0,6 0.5,9 2,11.2 4,12 6,11.2 7.5,9.5',
  D: '0,0 0,12 4,12 6.5,10.5 7.5,8 8,6 7.5,4 6.5,1.5 4,0 0,0',
  E: '7.5,0 0,0 0,12 7.5,12|0,6 5.5,6',
  F: '7.5,0 0,0 0,12|0,6 5.5,6',
  G: '7.5,2.5 6,0.8 4,0 2,0.8 0.5,3 0,6 0.5,9 2,11.2 4,12 6.5,11.2 7.8,9 7.8,6.5 4.5,6.5',
  H: '0,0 0,12|8,0 8,12|0,6 8,6',
  J: '8,0 8,8.5 7,11 5,12 3,12 1,11 0,9',
  K: '0,0 0,12|7.5,0 0,7|2.5,5 8,12',
  M: '0,12 0,0 4,7 8,0 8,12',
  N: '0,12 0,0 8,12 8,0',
  P: '0,12 0,0 5,0 7.2,1.3 7.5,4 6,6 5,6.2 0,6.2',
  Q: '4,0 6.5,1 8,4 8,8 6.5,11 4,12 1.5,11 0,8 0,4 1.5,1 4,0|5,9 8,12.5',
  R: '0,12 0,0 5,0 7.2,1.3 7.5,4 6,6 5,6.2 0,6.2|4.5,6.2 8,12',
  S: '7.5,2 6,0.5 4,0 2,0.5 0.5,2.2 1,4.5 3,5.8 5,6.5 7,7.8 7.5,9.8 6,11.5 4,12 2,11.5 0.5,10',
  T: '0,0 8,0|4,0 4,12',
  U: '0,0 0,8.5 1,11 3,12 5,12 7,11 8,8.5 8,0',
  V: '0,0 4,12 8,0',
  W: '0,0 2,12 4,5 6,12 8,0',
  X: '0,0 8,12|8,0 0,12',
  Y: '0,0 4,6 8,0|4,6 4,12',
  Z: '0,0 8,0 0,12 8,12',
};

const rnd = (a, b) => a + randomFloat() * (b - a);
const f1 = (n) => n.toFixed(1);
const INK = ['#2B4A7A', '#223A63', '#35598F'];
const NOISE = ['#F5B301', '#7A8FB3', '#2B4A7A'];

function makeCaptcha() {
  const len = 4 + randomInt(3); // 4–6 位
  let answer = '';
  for (let i = 0; i < len; i++) answer += CHARS[randomInt(CHARS.length)];
  const W = 160, H = 56;
  const out = [`<rect width="${W}" height="${H}" fill="#FFF9E8"/>`];

  for (let i = 0; i < 4; i++) { // 干扰线（画在字下面）
    out.push(`<path d="M${f1(rnd(0, 30))} ${f1(rnd(5, 50))} Q${f1(rnd(40, 120))} ${f1(rnd(0, 56))} ${f1(rnd(130, 160))} ${f1(rnd(5, 50))}" fill="none" stroke="${NOISE[randomInt(3)]}" stroke-opacity="0.55" stroke-width="1.3"/>`);
  }
  const slot = (W - 16) / len, scale = len >= 6 ? 1.85 : 2.1;
  for (let i = 0; i < len; i++) {
    const cx = 8 + slot * (i + 0.5), cy = H / 2 + rnd(-3, 3), rot = rnd(-24, 24);
    const lines = GLYPHS[answer[i]].split('|').map((stroke) => {
      const pts = stroke.split(' ').map((p) => {
        const [x, y] = p.split(',').map(Number);
        return `${f1(x + rnd(-0.35, 0.35))},${f1(y + rnd(-0.35, 0.35))}`;
      }).join(' ');
      return `<polyline points="${pts}"/>`;
    }).join('');
    out.push(`<g transform="translate(${f1(cx)} ${f1(cy)}) rotate(${f1(rot)}) scale(${scale}) translate(-4 -6)" fill="none" stroke="${INK[randomInt(3)]}" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round">${lines}</g>`);
  }
  for (let i = 0; i < 3; i++) { // 压在字上的短线
    const x = rnd(5, 130), y = rnd(8, 48);
    out.push(`<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x + rnd(15, 30))}" y2="${f1(y + rnd(-14, 14))}" stroke="${NOISE[randomInt(3)]}" stroke-opacity="0.6" stroke-width="1.2" stroke-linecap="round"/>`);
  }
  for (let i = 0; i < 28; i++) {
    out.push(`<circle cx="${f1(rnd(2, W - 2))}" cy="${f1(rnd(2, H - 2))}" r="${f1(rnd(0.8, 1.6))}" fill="${NOISE[randomInt(3)]}" fill-opacity="0.6"/>`);
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="captcha">${out.join('')}</svg>`;
  return { answer, svg };
}

export async function onRequestGet({ request, env }) {
  try {
    if ((await rateHit(env, `cap:ip:${getIP(request)}`, 600)) > 60) {
      return fail(429, 'rate_limited', RATE_MSG);
    }
    const now = Date.now();
    if (Math.random() < 0.1) {
      await env.DB.prepare('DELETE FROM captchas WHERE expires_at < ?1').bind(now).run();
    }
    const { answer, svg } = makeCaptcha();
    const id = randomHex(16);
    await env.DB.prepare('INSERT INTO captchas (id, answer, expires_at, created_at) VALUES (?1, ?2, ?3, ?4)')
      .bind(id, answer, now + 5 * 60 * 1000, now).run();
    return json({ id, svg });
  } catch (e) { return serverError(e, 'captcha'); }
}
