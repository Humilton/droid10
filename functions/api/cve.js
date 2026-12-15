import { json, noDb, dbUnavailable, cveEntries } from '../_lib/db.js';

export async function onRequestGet({ env, request }) {
  if (!env.DB) return noDb();
  const id = (new URL(request.url).searchParams.get('cve') || '').toUpperCase();
  if (!/^CVE-\d{4}-\d{4,}$/.test(id)) return json({ error: 'cve 参数格式不对' }, 400);
  try {
    const entries = await cveEntries(env.DB, id);
    return entries.length ? json({ cve: id, entries }) : json({ error: '未知 CVE' }, 404);
  } catch (e) {
    return dbUnavailable(e);
  }
}
