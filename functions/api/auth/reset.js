import {
  json, fail, readJson, normEmail, validEmail, checkCaptcha, consumeEmailCode, rateHit, getIP,
  hashPassword, createSession, sessionCookie, RATE_MSG, serverError,
} from '../../_lib/util.js';

export async function onRequestPost({ request, env }) {
  try {
    const b = await readJson(request);
    if (!b) return fail(400, 'bad_request', '请求格式错误');
    const email = normEmail(b.email), password = b.new_password;
    if (!validEmail(email)) return fail(400, 'bad_email', '邮箱格式不正确');
    if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
      return fail(400, 'weak_password', '密码至少 8 位');
    }
    if ((await rateHit(env, `reset:ip:${getIP(request)}`, 3600)) > 10) return fail(429, 'rate_limited', RATE_MSG);
    if (!(await checkCaptcha(env, b.captcha_id, b.captcha_text))) {
      return fail(400, 'bad_captcha', '图形验证码错误或已过期');
    }
    if (!(await consumeEmailCode(env, email, 'reset', b.email_code))) {
      return fail(400, 'bad_email_code', '邮箱验证码错误或已失效');
    }
    const user = await env.DB.prepare('SELECT id FROM users WHERE email = ?1').bind(email).first();
    if (!user) return fail(400, 'bad_email_code', '邮箱验证码错误或已失效');

    // 改密码 + 旧会话全部作废 + 清除登录锁定，然后下发新会话
    await env.DB.batch([
      env.DB.prepare('UPDATE users SET password_hash = ?1 WHERE id = ?2').bind(await hashPassword(password), user.id),
      env.DB.prepare('DELETE FROM sessions WHERE user_id = ?1').bind(user.id),
      env.DB.prepare('DELETE FROM rate_limits WHERE key = ?1').bind(`login:${email}`),
    ]);
    const token = await createSession(env, user.id);
    return json({ ok: true, token, user: { id: user.id, email } }, 200, { cookie: sessionCookie(token) });
  } catch (e) { return serverError(e, 'reset'); }
}
