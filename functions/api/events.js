// P0 匿名测量：只收事件类型/路径/匿名访客 ID，不存 IP、不存个人信息。
// 愿景「人人免费、安全、快乐用好手机」——先知道帮到了多少人，再建功能。
const TYPES = new Set(['pageview', 'game_play', 'game_done', 'test_start', 'test_done', 'share_click', 'login_click']);

export async function onRequestPost(context) {
  const { request, env } = context;
  let body;
  try { body = await request.json(); } catch { return new Response(null, { status: 400 }); }
  const type = String(body.type || '');
  const path = String(body.path || '').slice(0, 200);
  const visitor = String(body.visitor || '').slice(0, 64);
  if (!TYPES.has(type) || !path.startsWith('/') || visitor.length < 8) {
    return new Response(null, { status: 400 });
  }
  const session = String(body.session || '').slice(0, 64) || null;
  const ref = String(body.ref || '').slice(0, 100) || null;
  const lang = ['zh', 'en'].includes(body.lang) ? body.lang : null;
  const meta = body.meta ? JSON.stringify(body.meta).slice(0, 300) : null;
  try {
    await env.DB.prepare(
      'INSERT INTO events (ts, visitor, session, type, path, ref, lang, meta) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).bind(Date.now(), visitor, session, type, path, ref, lang, meta).run();
  } catch {
    return new Response(null, { status: 500 });
  }
  return new Response(null, { status: 204 });
}
