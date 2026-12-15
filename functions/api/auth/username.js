import {
  json, fail, readJson, getToken, getSessionUser, validUsername, serverError,
} from '../../_lib/util.js';

// 修改显示名字：已登录用户设置或清除自己的 username。
// POST /api/auth/username { username }，认 Authorization: Bearer 会话 token（优先）或本站登录 Cookie。
// username 为空串表示清除（恢复成显示邮箱 @ 前面的部分）；非空须 2–20 字（中文、字母、数字、_、-），全站唯一（不区分大小写）。
export async function onRequestPost({ request, env }) {
  try {
    const user = await getSessionUser(env, getToken(request));
    if (!user) return fail(401, 'unauthorized', '请先登录');
    const b = await readJson(request);
    if (!b || typeof b.username !== 'string') return fail(400, 'bad_request', '请求格式错误');
    const name = b.username.trim();
    if (name !== '' && !validUsername(name)) {
      return fail(400, 'bad_username', '显示名字 2–20 字，只能用中文、字母、数字、_、-');
    }
    if (name !== '') {
      const taken = await env.DB.prepare(
        'SELECT id FROM users WHERE username = ?1 COLLATE NOCASE AND id != ?2'
      ).bind(name, user.id).first();
      if (taken) return fail(409, 'username_taken', '这个显示名字已被占用');
    }
    await env.DB.prepare('UPDATE users SET username = ?1 WHERE id = ?2')
      .bind(name === '' ? null : name, user.id).run();
    return json({ ok: true, username: name === '' ? null : name });
  } catch (e) { return serverError(e, 'auth-username'); }
}
