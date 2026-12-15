import { json, serverError } from '../_lib/util.js';

// GET /api/modules — 首页导航用的模块列表，只返回 is_active=1，按 sort_order 排序。
export async function onRequestGet({ env }) {
  try {
    const { results } = await env.DB.prepare(
      'SELECT slug, name_zh, name_en, path, tagline, tagline_en, sort_order FROM modules WHERE is_active = 1 ORDER BY sort_order ASC'
    ).all();
    return json({ modules: results || [] });
  } catch (e) { return serverError(e, 'modules'); }
}
