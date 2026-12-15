import { json, fail, getToken, getSessionUser, corsHeaders, preflight, serverError } from '../../_lib/util.js';

export const onRequestOptions = ({ request }) => preflight(request, 'GET, OPTIONS');

// Cookie 与 Authorization: Bearer 两种方式都认
export async function onRequestGet({ request, env }) {
  const headers = corsHeaders(request);
  try {
    const user = await getSessionUser(env, getToken(request));
    if (!user) return fail(401, 'unauthorized', '未登录', { headers });
    return json({ user }, 200, { headers });
  } catch (e) { return serverError(e, 'me'); }
}
