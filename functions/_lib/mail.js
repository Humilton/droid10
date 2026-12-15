import { FROM_ADDRESS } from './util.js';

// 发信顺序：① Resend（Secret：RESEND_API_KEY，免费额度 3000 封/月、100 封/天；
//   配了 key 就优先走它——送达率最好，但账号登录目前被锁，见 MEMORY）
// ② MailChannels（免费、无需账号与 key、直接从 Cloudflare 发；2026-12-11 起为默认发信通道）
// ③ Workers 绑定 env.EMAIL.send()；④ Cloudflare Email Sending REST API。
// 都没配置会直接抛错（由调用方返回 500），绝不静默跳过。
const FROM_NAME = '安卓第十站';
async function sendViaMailChannels({ to, subject, html, text }) {
  // MailChannels 免费端点只接受来自 Cloudflare IP 的请求——Pages Functions 正好满足，
  // 不需要注册账号、不用 key。成功返回 202（空 body）。
  const res = await fetch('https://api.mailchannels.net/tx/v1/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }] }],
      from: { email: FROM_ADDRESS, name: FROM_NAME },
      subject,
      content: [
        { type: 'text/plain', value: text },
        { type: 'text/html', value: html },
      ],
    }),
  });
  if (res.status !== 202) {
    let detail = '';
    try { detail = (await res.text()).slice(0, 200); } catch { /* ignore */ }
    throw new Error('mailchannels_http_' + res.status + ' ' + detail);
  }
}
export async function sendMail(env, { to, subject, html, text }) {
  if (env.RESEND_API_KEY) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: `${FROM_NAME} <${FROM_ADDRESS}>`,
        to: [to],
        subject,
        html,
        text,
      }),
    });
    if (!res.ok) throw new Error('mail_http_' + res.status);
    return;
  }
  // 没配 Resend 时按顺序试后面的通道，全部失败才抛错（抛第一个错误，方便定位）。
  const errors = [];
  try { await sendViaMailChannels({ to, subject, html, text }); return; }
  catch (e) { errors.push(e && e.message ? String(e.message) : 'mailchannels_error'); }
  const msg = { to, from: FROM_ADDRESS, subject, html, text };
  if (env.EMAIL && typeof env.EMAIL.send === 'function') {
    try { await env.EMAIL.send(msg); return; }
    catch (e) { errors.push(e && e.message ? String(e.message) : 'email_send_error'); }
  }
  if (env.CF_EMAIL_API_TOKEN && env.CF_ACCOUNT_ID) {
    try {
      const res = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(env.CF_ACCOUNT_ID)}/email/sending/send`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${env.CF_EMAIL_API_TOKEN}`, 'Content-Type': 'application/json' },
          body: JSON.stringify(msg),
        });
      let data = null;
      try { data = await res.json(); } catch { /* ignore */ }
      if (!res.ok || (data && data.success === false)) throw new Error('mail_http_' + res.status);
      return;
    } catch (e) { errors.push(e && e.message ? String(e.message) : 'cf_email_error'); }
  }
  throw new Error('mail_all_failed: ' + errors.join(' | '));
}

export function codeEmail(code) {
  const text =
    `您的安卓第十站验证码：${code}\n\n` +
    `验证码 10 分钟内有效，只能使用一次。\n如果不是您本人操作，请忽略这封邮件。\n\n— 安卓第十站`;
  const html =
    `<div style="font-family:-apple-system,'PingFang SC','Microsoft YaHei',sans-serif;background:#FAF6EC;padding:24px">` +
    `<div style="max-width:420px;margin:0 auto;background:#ffffff;border:1px solid #DDD3BC;border-radius:16px;padding:28px">` +
    `<p style="margin:0 0 8px;color:#2B4A7A;font-size:18px;font-weight:700">安卓第十站</p>` +
    `<p style="margin:0 0 16px;color:#2B2B2B;font-size:15px">您的验证码是：</p>` +
    `<p style="margin:0 0 16px;font-size:34px;letter-spacing:8px;font-weight:700;color:#2B4A7A;background:#FAF6EC;border-radius:12px;padding:12px;text-align:center">${code}</p>` +
    `<p style="margin:0 0 6px;color:#2B2B2B;font-size:14px">验证码 10 分钟内有效，只能使用一次。</p>` +
    `<p style="margin:0;color:#5C584D;font-size:13px">如果不是您本人操作，请忽略这封邮件。</p>` +
    `</div></div>`;
  return { subject: '安卓第十站验证码', text, html };
}
