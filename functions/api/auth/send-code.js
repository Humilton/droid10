import {
  json, fail, readJson, normEmail, validEmail, checkCaptcha, rateHit, getIP, randomInt,
  codeHash, RATE_MSG, serverError,
} from '../../_lib/util.js';
import { sendMail, codeEmail } from '../../_lib/mail.js';

function randomCode6() {
  const u = new Uint32Array(1), lim = 4294967296 - (4294967296 % 1000000);
  do { crypto.getRandomValues(u); } while (u[0] >= lim); // 去偏
  return String(u[0] % 1000000).padStart(6, '0');
}

export async function onRequestPost({ request, env }) {
  try {
    const b = await readJson(request);
    if (!b) return fail(400, 'bad_request', '请求格式错误');
    const email = normEmail(b.email), purpose = b.purpose;
    if (purpose !== 'register' && purpose !== 'reset') return fail(400, 'bad_request', '请求参数错误');
    if (!validEmail(email)) return fail(400, 'bad_email', '邮箱格式不正确');

    // 第 1 关：图形验证码。没有、错误、过期、重复使用一律 400，且不会进入发码逻辑
    if (!(await checkCaptcha(env, b.captcha_id, b.captcha_text))) {
      return fail(400, 'bad_captcha', '图形验证码错误或已过期');
    }

    // 限流：同邮箱 1 分钟 1 次、1 小时 5 次；同 IP 1 小时 20 次
    const ip = getIP(request);
    if ((await rateHit(env, `sc:m:${email}`, 60)) > 1 ||
        (await rateHit(env, `sc:h:${email}`, 3600)) > 5 ||
        (await rateHit(env, `sc:ip:${ip}`, 3600)) > 20) {
      return fail(429, 'rate_limited', RATE_MSG);
    }

    const now = Date.now();
    if (Math.random() < 0.05) {
      await env.DB.batch([
        env.DB.prepare('DELETE FROM email_codes WHERE expires_at < ?1').bind(now - 3600000),
        env.DB.prepare('DELETE FROM rate_limits WHERE window_start < ?1').bind(now - 86400000),
      ]);
    }

    // 找回密码：邮箱未注册时不发信，但返回与成功完全一致，避免探测邮箱
    if (purpose === 'reset') {
      const u = await env.DB.prepare('SELECT id FROM users WHERE email = ?1').bind(email).first();
      if (!u) return json({ ok: true, expires_in: 600 });
    }

    const code = randomCode6();
    const hash = await codeHash(email, purpose, code); // 只存哈希
    await env.DB.batch([
      env.DB.prepare('DELETE FROM email_codes WHERE email = ?1 AND purpose = ?2').bind(email, purpose),
      env.DB.prepare(
        'INSERT INTO email_codes (email, code_hash, purpose, expires_at, attempts, used, created_at) VALUES (?1, ?2, ?3, ?4, 0, 0, ?5)'
      ).bind(email, hash, purpose, now + 10 * 60 * 1000, now),
    ]);

    try {
      await sendMail(env, { to: email, ...codeEmail(code) });
    } catch (e) {
      console.error('send_mail_failed', e && e.message ? String(e.message).slice(0, 80) : 'unknown');
      await env.DB.prepare('DELETE FROM email_codes WHERE email = ?1 AND purpose = ?2').bind(email, purpose).run();
      return fail(500, 'send_failed', '邮件发送失败，请稍后再试');
    }
    return json({ ok: true, expires_in: 600 });
  } catch (e) { return serverError(e, 'send-code'); }
}
