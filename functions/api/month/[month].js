import { json, noDb, dbUnavailable, monthJson } from '../../_lib/db.js';

export async function onRequestGet({ env, params }) {
  if (!env.DB) return noDb();
  const m = String(params.month || '').replace(/\.json$/, '');
  if (!/^\d{4}-\d{2}$/.test(m)) return json({ error: 'month 应为 YYYY-MM' }, 400);
  try {
    const data = await monthJson(env.DB, m);
    return data ? json(data) : json({ error: '未知月份' }, 404);
  } catch (e) {
    return dbUnavailable(e);
  }
}
