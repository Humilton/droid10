import { json, noDb, dbUnavailable } from '../_lib/db.js';

export async function onRequestGet({ env }) {
  if (!env.DB) return noDb();
  try {
    const DB = env.DB;
    const { results: ym } = await DB.prepare("SELECT substr(month,1,4) AS year, COUNT(*) AS months FROM bulletins GROUP BY year ORDER BY year").all();
    const tot = await DB.prepare(
      "SELECT COUNT(*) AS n FROM cves c WHERE c.last_seen >= (SELECT updated_at FROM bulletins WHERE month = substr(c.patch_level,1,7))",
    ).first();
    const last = await DB.prepare('SELECT * FROM sync_runs ORDER BY id DESC LIMIT 1').first();
    let errors = [];
    try { errors = last && last.errors ? JSON.parse(last.errors) : []; } catch { errors = [last.errors]; }
    return json({
      ok: true,
      last_sync: last ? last.finished_at : null,
      months_by_year: Object.fromEntries(ym.map((r) => [r.year, r.months])),
      total_months: ym.reduce((a, r) => a + r.months, 0),
      total_cves: tot ? tot.n : 0,
      last_run: last ? { ...last, errors } : null,
    }, 200, 'public, max-age=60');
  } catch (e) {
    return dbUnavailable(e);
  }
}
