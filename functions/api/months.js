import { json, noDb, dbUnavailable, yearMonths } from '../_lib/db.js';

export async function onRequestGet({ env, request }) {
  if (!env.DB) return noDb();
  const year = new URL(request.url).searchParams.get('year') || '';
  if (!/^\d{4}$/.test(year)) return json({ error: 'year 参数应为 4 位年份' }, 400);
  try {
    const months = await yearMonths(env.DB, year);
    if (!months.length) return json({ error: '该年份无数据' }, 404);
    return json({ year: +year, months });
  } catch (e) {
    return dbUnavailable(e);
  }
}
