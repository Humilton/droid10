import {
  json, fail, readJson, normEmail, validEmail, checkCaptcha, rateHit, getIP,
  hashPassword, createSession, sessionCookie, RATE_MSG, serverError,
} from '../../_lib/util.js';

export async function onRequestPost({ request, env }) {
  try {
    const b = await readJson(request);
    if (!b) return fail(400, 'bad_request', '请求格式错误');
    const email = normEmail(b.email), password = b.password;

    // 校验顺序：邮箱格式 → 密码 ≥8 位 → 图形验证码 → 邮箱已注册 → 建账号。
    // 用户 2026-12-11 令：注册不验证邮箱，直接接受用户填的邮箱（只校验格式）。
    // 因此不发邮箱验证码、不查 email_codes；email_verified_at 置 NULL（从未验证过）。
    if (!validEmail(email)) return fail(400, 'bad_email', '邮箱格式不正确');
    if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
      return fail(400, 'weak_password', '密码至少 8 位');
    }
    if ((await rateHit(env, `reg:ip:${getIP(request)}`, 3600)) > 10) return fail(429, 'rate_limited', RATE_MSG);
    if (!(await checkCaptcha(env, b.captcha_id, b.captcha_text))) {
      return fail(400, 'bad_captcha', '图形验证码错误或已过期');
    }
    if (await env.DB.prepare('SELECT id FROM users WHERE email = ?1').bind(email).first()) {
      return fail(409, 'email_exists', '该邮箱已注册');
    }

    const now = Date.now();
    let userId;
    try {
      const r = await env.DB.prepare(
        'INSERT INTO users (email, password_hash, email_verified_at, created_at) VALUES (?1, ?2, NULL, ?3)'
      ).bind(email, await hashPassword(password), now).run();
      userId = r.meta.last_row_id;
    } catch (e) {
      if (/UNIQUE/i.test(String(e && e.message))) return fail(409, 'email_exists', '该邮箱已注册');
      throw e;
    }
    const token = await createSession(env, userId);
    return json({ ok: true, token, user: { id: userId, email } }, 200, { cookie: sessionCookie(token) });
  } catch (e) { return serverError(e, 'register'); }
}
