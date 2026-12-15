import { json, fail, getSessionUser, allTokens, CLEAR_COOKIE, corsHeaders, preflight, serverError } from '../../_lib/util.js';

export const onRequestOptions = ({ request }) => preflight(request, 'POST, OPTIONS');

// 退出登录（GET 与 POST 共用）：认出用户就删该账号的全部会话（全站退出）。
// 没有 sso_codes / logout-token：droid10-db 没有这张表，同站 Cookie 随请求发出即可。
// 没删掉任何会话时报 401 而不是 ok，不假装已退出。
async function doLogout(request, env) {
  const tokens = allTokens(request);
  let user = null;
  for (const t of tokens) {
    user = await getSessionUser(env, t);
    if (user) break;
  }
  let deleted = 0;
  if (user) {
    const r = await env.DB.prepare('DELETE FROM sessions WHERE user_id = ?1').bind(user.id).run();
    deleted = r && r.meta && typeof r.meta.changes === 'number' ? r.meta.changes : 1;
  } else {
    for (const t of tokens) {
      const r = await env.DB.prepare('DELETE FROM sessions WHERE token = ?1').bind(t).run();
      deleted += r && r.meta && typeof r.meta.changes === 'number' ? r.meta.changes : 0;
    }
  }
  return deleted;
}

export async function onRequestGet({ request, env }) {
  try {
    const deleted = await doLogout(request, env);
    if (!deleted) return fail(401, 'unauthorized', '未登录', { cookie: CLEAR_COOKIE, headers: corsHeaders(request) });
    return json({ ok: true }, 200, { cookie: CLEAR_COOKIE, headers: corsHeaders(request) });
  } catch (e) { return serverError(e, 'logout'); }
}

export async function onRequestPost({ request, env }) {
  try {
    const deleted = await doLogout(request, env);
    if (!deleted) return fail(401, 'unauthorized', '未登录', { cookie: CLEAR_COOKIE, headers: corsHeaders(request) });
    return json({ ok: true }, 200, { cookie: CLEAR_COOKIE, headers: corsHeaders(request) });
  } catch (e) { return serverError(e, 'logout'); }
}
