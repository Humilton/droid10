import {
  json, fail, readJson, normEmail, validEmail, verifyPassword, createSession, sessionCookie,
  RATE_MSG, serverError,
} from '../../_lib/util.js';

const LOCK_MS = 15 * 60 * 1000, MAX_FAILS = 5;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// 用一个固定的无效哈希做占位校验，让「邮箱不存在」与「密码错」耗时接近
const DUMMY = '00000000000000000000000000000000:0000000000000000000000000000000000000000000000000000000000000000';

export async function onRequestPost({ request, env }) {
  try {
    const b = await readJson(request);
    if (!b) return fail(400, 'bad_request', '请求格式错误');
    const email = normEmail(b.email), password = b.password;
    if (!validEmail(email) || typeof password !== 'string' || !password || password.length > 128) {
      await sleep(500);
      return fail(401, 'invalid_credentials', '邮箱或密码错误');
    }

    // 同一邮箱 15 分钟内错 5 次 → 锁定 15 分钟（从第 5 次失败起算）
    const key = `login:${email}`, now = Date.now();
    const lock = await env.DB.prepare('SELECT count, window_start FROM rate_limits WHERE key = ?1').bind(key).first();
    if (lock && lock.count >= MAX_FAILS && now - lock.window_start < LOCK_MS) {
      return fail(429, 'rate_limited', RATE_MSG);
    }

    const user = await env.DB.prepare('SELECT id, password_hash FROM users WHERE email = ?1').bind(email).first();
    const ok = await verifyPassword(password, user ? user.password_hash : DUMMY);
    if (!user || !ok) {
      const cutoff = now - LOCK_MS;
      await env.DB.prepare(
        `INSERT INTO rate_limits (key, count, window_start) VALUES (?1, 1, ?2)
         ON CONFLICT(key) DO UPDATE SET
           count = CASE WHEN window_start <= ?3 THEN 1 ELSE count + 1 END,
           window_start = CASE WHEN window_start <= ?3 THEN ?2 WHEN count + 1 >= ?4 THEN ?2 ELSE window_start END`
      ).bind(key, now, cutoff, MAX_FAILS).run();
      await sleep(500);
      return fail(401, 'invalid_credentials', '邮箱或密码错误');
    }

    if (lock) await env.DB.prepare('DELETE FROM rate_limits WHERE key = ?1').bind(key).run();
    const token = await createSession(env, user.id);
    return json({ ok: true, token, user: { id: user.id, email } }, 200, { cookie: sessionCookie(token) });
  } catch (e) { return serverError(e, 'login'); }
}
