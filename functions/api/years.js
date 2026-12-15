import { json, noDb, dbUnavailable } from '../_lib/db.js';

export async function onRequestGet({ env }) {
  if (!env.DB) return noDb();
  try {
    const { results: ym } = await env.DB.prepare(
      'SELECT substr(month,1,4) AS year, COUNT(*) AS months FROM bulletins GROUP BY year ORDER BY year DESC',
    ).all();
    const { results: cy } = await env.DB.prepare(
      'SELECT substr(patch_level,1,4) AS y, COUNT(*) AS n FROM cves c WHERE c.last_seen >= (SELECT updated_at FROM bulletins WHERE month = substr(c.patch_level,1,7)) GROUP BY y',
    ).all();
    const byYear = Object.fromEntries(cy.map((r) => [r.y, r.n]));
    return json({ years: ym.map((r) => ({ year: +r.year, months: r.months, cves: byYear[r.year] || 0 })) });
  } catch (e) {
    return dbUnavailable(e);
  }
}
