// 安卓第十站公共工具：JSON 响应、密码哈希、会话、限流、验证码校验。
// 改编自 vjob-login 的 util.js，已去掉 SSO / JWT（droid10-db 没有 sso_codes 表，登录独立、不跨站）。
// 只依赖 Workers 自带的 WebCrypto，不引入任何外部库。

// 接入站白名单（只加不减）。只允许 https，host 必须在此列表内。
// droid10 hub: only this domain family. No aizhizi.com, no vjob.top — independent login, no cross-site.
export const ALLOWED_HOSTS = [
  'dev.droid10.com', 'droid10.com', 'www.droid10.com', 'game.droid10.com',
  'tool.droid10.com', 'cve.droid10.com', 'apps.droid10.com', 'music.droid10.com',
];

export const RATE_MSG = '操作太频繁，请稍后再试';
export const SESSION_MAX_AGE = 2592000; // 30 天（秒）
export const FROM_ADDRESS = 'noreply@droid10.com'; // Resend domain verification pending — see README

const enc = new TextEncoder();

// ---------- 响应 ----------
export function json(body, status = 200, opts = {}) {
  const h = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  if (opts.cookie) h.append('Set-Cookie', opts.cookie);
  if (opts.headers) for (const [k, v] of Object.entries(opts.headers)) h.set(k, v);
  return new Response(JSON.stringify(body), { status, headers: h });
}
export const fail = (status, code, error, opts) => json({ code, error }, status, opts);

export async function readJson(request) {
  try {
    const b = await request.json();
    return b && typeof b === 'object' && !Array.isArray(b) ? b : null;
  } catch { return null; }
}

// ---------- 编码 / 随机 / 哈希 ----------
export const toHex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
export function fromHex(hex) {
  if (typeof hex !== 'string' || hex.length % 2 || /[^0-9a-f]/i.test(hex)) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
  return out;
}
export const randomHex = (n) => toHex(crypto.getRandomValues(new Uint8Array(n)));
export async function sha256Hex(str) {
  return toHex(new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(str))));
}
export function bytesEqual(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i];
  return d === 0;
}
// 比较两个字符串（先各自 SHA-256，定长常量时间比较）
export async function safeEqual(a, b) {
  const [ha, hb] = await Promise.all([sha256Hex(String(a)), sha256Hex(String(b))]);
  return bytesEqual(enc.encode(ha), enc.encode(hb));
}
export function randomFloat() {
  const u = new Uint32Array(1);
  crypto.getRandomValues(u);
  return u[0] / 4294967296;
}
export function randomInt(n) { return Math.floor(randomFloat() * n); }

// ---------- 密码：PBKDF2-SHA-256，10 万次，格式 hex(盐16字节):hex(哈希) ----------
const PBKDF2_ITER = 100000;
async function pbkdf2(password, salt) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PBKDF2_ITER }, key, 256));
}
export async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return toHex(salt) + ':' + toHex(await pbkdf2(password, salt));
}
export async function verifyPassword(password, stored) {
  const [saltHex, hashHex] = String(stored || '').split(':');
  const salt = fromHex(saltHex), want = fromHex(hashHex);
  if (!salt || !want) return false;
  return bytesEqual(await pbkdf2(password, salt), want);
}

// ---------- 显示名字 ----------
// 2–20 字：中文、字母、数字、_、-。空串由调用方另行处理（表示清除）。
export function validUsername(u) {
  if (typeof u !== 'string') return false;
  const s = u.trim();
  if (s.length < 2 || s.length > 20) return false;
  return /^[A-Za-z0-9_\-\u4e00-\u9fa5]+$/.test(s);
}

// ---------- 邮箱 ----------
export const normEmail = (s) => String(s || '').trim().toLowerCase();
export function validEmail(e) {
  return typeof e === 'string' && e.length <= 254 && /^[^\s@]{1,64}@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/.test(e);
}

// ---------- 会话 ----------
export const sessionCookie = (token) =>
  `sid=${token}; Path=/; Max-Age=${SESSION_MAX_AGE}; HttpOnly; Secure; SameSite=Lax`;
export const CLEAR_COOKIE = 'sid=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax';

export function cookieToken(request) {
  const m = /(?:^|;\s*)sid=([0-9a-f]{64})(?:;|$)/.exec(request.headers.get('Cookie') || '');
  return m ? m[1] : null;
}
// 请求里出现过的所有 sid Cookie 值（正常只有一个；浏览器可能同时带失效的和有效的）。
export function cookieTokens(request) {
  const ck = request.headers.get('Cookie') || '';
  const out = [];
  const re = /(?:^|;\s*)sid=([0-9a-f]{64})(?=;|$)/g;
  let m;
  while ((m = re.exec(ck)) !== null) out.push(m[1]);
  return out;
}
// 请求里出现过的所有候选凭证：Bearer 在先，其后是每一个 sid Cookie（去重）。
// 浏览器可能同时带失效凭证和有效凭证（失效的在前），只认第一个会把有效的挡在外面，
// 退出就报 401、会话一个没删——这正是浏览器里名字链接交接后退出失败的原因。
export function allTokens(request) {
  const list = [];
  const m = /^Bearer\s+([0-9a-f]{64})$/i.exec(request.headers.get('Authorization') || '');
  if (m) list.push(m[1].toLowerCase());
  for (const t of cookieTokens(request)) if (!list.includes(t)) list.push(t);
  return list;
}
// Bearer 优先，其次 Cookie
export function getToken(request) {
  const m = /^Bearer\s+([0-9a-f]{64})$/i.exec(request.headers.get('Authorization') || '');
  return m ? m[1].toLowerCase() : cookieToken(request);
}
export async function createSession(env, userId) {
  const token = randomHex(32);
  await env.DB.prepare('INSERT INTO sessions (token, user_id, created_at) VALUES (?1, ?2, ?3)')
    .bind(token, userId, Date.now()).run();
  if (Math.random() < 0.02) {
    await env.DB.prepare('DELETE FROM sessions WHERE created_at < ?1')
      .bind(Date.now() - SESSION_MAX_AGE * 1000).run();
  }
  return token;
}
export async function getSessionUser(env, token) {
  if (!token) return null;
  const row = await env.DB.prepare(
    'SELECT u.id AS id, u.email AS email, u.username AS username, s.created_at AS created_at FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?1'
  ).bind(token).first();
  if (!row) return null;
  if (row.created_at + SESSION_MAX_AGE * 1000 < Date.now()) {
    await env.DB.prepare('DELETE FROM sessions WHERE token = ?1').bind(token).run();
    return null;
  }
  return { id: row.id, email: row.email, username: row.username || null };
}

// ---------- 限流（固定窗口，单条 SQL 原子累加） ----------
export const getIP = (request) => request.headers.get('CF-Connecting-IP') || 'unknown';
export async function rateHit(env, key, windowSec) {
  const now = Date.now(), cutoff = now - windowSec * 1000;
  const row = await env.DB.prepare(
    `INSERT INTO rate_limits (key, count, window_start) VALUES (?1, 1, ?2)
     ON CONFLICT(key) DO UPDATE SET
       count = CASE WHEN window_start <= ?3 THEN 1 ELSE count + 1 END,
       window_start = CASE WHEN window_start <= ?3 THEN ?2 ELSE window_start END
     RETURNING count`
  ).bind(key, now, cutoff).first();
  return row ? row.count : 1;
}

// ---------- 图形验证码校验：无论对错，取出即删除（一次性） ----------
export async function checkCaptcha(env, id, text) {
  if (typeof id !== 'string' || typeof text !== 'string' || !/^[0-9a-f]{32}$/.test(id)) return false;
  const row = await env.DB.prepare('DELETE FROM captchas WHERE id = ?1 RETURNING answer, expires_at')
    .bind(id).first();
  if (!row || row.expires_at < Date.now()) return false;
  return safeEqual(row.answer, text.trim().toUpperCase());
}

// ---------- 邮箱验证码 ----------
export const codeHash = (email, purpose, code) => sha256Hex(`${purpose}:${email}:${code}`);
export async function consumeEmailCode(env, email, purpose, code) {
  code = String(code || '').trim();
  if (!/^\d{6}$/.test(code)) return false;
  const row = await env.DB.prepare(
    `SELECT rowid AS rid, code_hash, expires_at, attempts, used FROM email_codes
     WHERE email = ?1 AND purpose = ?2 ORDER BY created_at DESC LIMIT 1`
  ).bind(email, purpose).first();
  if (!row || row.used || row.expires_at < Date.now() || row.attempts >= 5) return false;
  if (!(await safeEqual(row.code_hash, await codeHash(email, purpose, code)))) {
    // 错一次记一次，满 5 次作废（需重新发码）
    await env.DB.prepare(
      'UPDATE email_codes SET attempts = attempts + 1, used = CASE WHEN attempts + 1 >= 5 THEN 1 ELSE used END WHERE rowid = ?1'
    ).bind(row.rid).run();
    return false;
  }
  const r = await env.DB.prepare('UPDATE email_codes SET used = 1 WHERE rowid = ?1 AND used = 0').bind(row.rid).run();
  return r.meta.changes === 1;
}

// ---------- URL 白名单校验（绝不做开放重定向） ----------
export function checkHttpsUrl(raw) {
  let u;
  try { u = new URL(String(raw || '')); } catch { return null; }
  if (u.protocol !== 'https:' || u.username || u.password || u.port) return null;
  if (!ALLOWED_HOSTS.includes(u.hostname.toLowerCase())) return null;
  u.hash = '';
  return u;
}
// ---------- CORS（仅 me / logout，仅白名单站点，不带凭据） ----------
export function corsHeaders(request) {
  const origin = request.headers.get('Origin');
  const h = { Vary: 'Origin' };
  if (origin && checkHttpsUrl(origin)) h['Access-Control-Allow-Origin'] = origin;
  return h;
}
export function preflight(request, methods) {
  const h = corsHeaders(request);
  h['Access-Control-Allow-Methods'] = methods;
  h['Access-Control-Allow-Headers'] = 'Authorization, Content-Type';
  h['Access-Control-Max-Age'] = '86400';
  return new Response(null, { status: 204, headers: h });
}

export const serverError = (e, where) => {
  console.error('server_error', where, e && e.message ? String(e.message).slice(0, 200) : 'unknown');
  return fail(500, 'server_error', '服务出错，请稍后再试');
};
