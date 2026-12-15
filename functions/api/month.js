import { json, noDb, dbUnavailable, monthJson } from '../_lib/db.js';

export async function onRequestGet({ env, request }) {
  if (!env.DB) return noDb();
  const m = new URL(request.url).searchParams.get('month') || '';
  if (!/^\d{4}-\d{2}$/.test(m)) return json({ error: 'month 参数应为 YYYY-MM' }, 400);
  try {
    const data = await monthJson(env.DB, m);
    return data ? json(data) : json({ error: '未知月份' }, 404);
  } catch (e) {
    return dbUnavailable(e);
  }
}
