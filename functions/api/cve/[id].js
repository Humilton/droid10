import { json, noDb, dbUnavailable, cveEntries } from '../../_lib/db.js';

export async function onRequestGet({ env, params }) {
  if (!env.DB) return noDb();
  const id = String(params.id || '').replace(/\.(json|html)$/i, '').toUpperCase();
  if (!/^CVE-\d{4}-\d{4,}$/.test(id)) return json({ error: 'CVE 编号格式不对' }, 400);
  try {
    const entries = await cveEntries(env.DB, id);
    return entries.length ? json({ cve: id, entries }) : json({ error: '未知 CVE' }, 404);
  } catch (e) {
    return dbUnavailable(e);
  }
}
