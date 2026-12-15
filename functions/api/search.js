import { json, noDb, dbUnavailable, searchCves } from '../_lib/db.js';

export async function onRequestGet({ env, request }) {
  if (!env.DB) return noDb();
  const q = (new URL(request.url).searchParams.get('q') || '').trim().slice(0, 80);
  if (q.length < 2) return json({ error: '关键词至少 2 个字符', q, count: 0, results: [] }, 400);
  try {
    const results = await searchCves(env.DB, q);
    return json({ q, count: results.length, results }, 200, 'public, max-age=60');
  } catch (e) {
    return dbUnavailable(e);
  }
}
