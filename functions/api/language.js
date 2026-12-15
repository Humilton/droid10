import { json, readJson, getToken, getSessionUser, serverError } from '../_lib/util.js';

// hub 版语言偏好：与原游戏站 /api/language 同一份契约，后端换成 droid10-db。
// 本站只认 zh/en（西语/阿语暂定不加）。
// POST { lang } — lang 必须是 zh/en，写进 user_language。
// GET — 返回已存 lang（没设过为 null）。
// 未登录一律 401，什么都不写。
const LANGS = ['zh', 'en'];

export async function onRequestPost({ request, env }) {
  try {
    const user = await getSessionUser(env, getToken(request));
    if (!user) return json({ ok: false, error: '未登录' }, 401);
    const body = await readJson(request);
    if (!body) return json({ ok: false, error: '请求格式不正确' }, 400);
    const { lang } = body;
    if (!LANGS.includes(lang)) return json({ ok: false, error: '语言不正确' }, 400);
    await env.DB.prepare(
      'INSERT INTO user_language (user_id, lang, updated_at) VALUES (?1, ?2, ?3) ' +
      'ON CONFLICT(user_id) DO UPDATE SET lang = excluded.lang, updated_at = excluded.updated_at')
      .bind(user.id, lang, Date.now()).run();
    return json({ ok: true, lang });
  } catch (e) { return serverError(e, 'language'); }
}

export async function onRequestGet({ request, env }) {
  try {
    const user = await getSessionUser(env, getToken(request));
    if (!user) return json({ ok: false, error: '未登录' }, 401);
    const row = await env.DB.prepare('SELECT lang FROM user_language WHERE user_id = ?1')
      .bind(user.id).first();
    return json({ ok: true, lang: row ? row.lang : null });
  } catch (e) { return serverError(e, 'language'); }
}
