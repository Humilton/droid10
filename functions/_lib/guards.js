// 未知月份 / CVE 返回 404：静态 month.html / cve.html 本身永远 200，所以在前面加一层判断。
import { notFoundPage } from './db.js';

export async function guardMonth(ctx) {
  const { env, request } = ctx;
  const url = new URL(request.url);
  const m = url.searchParams.get('month') || '';
  if (!/^\d{4}-\d{2}$/.test(m)) return notFoundPage();
  if (env.DB) {
    try {
      const has = await env.DB.prepare('SELECT 1 AS x FROM bulletins WHERE month=?').bind(m).first();
      if (has) return ctx.next();
    } catch { /* D1 出错时回落静态 JSON 判断 */ }
  }
  const a = await env.ASSETS.fetch(new URL(`/data/${m}.json`, url));
  return a.ok ? ctx.next() : notFoundPage();
}

export async function guardCve(ctx) {
  const { env, request } = ctx;
  const url = new URL(request.url);
  const id = (url.searchParams.get('cve') || '').toUpperCase();
  if (!/^CVE-\d{4}-\d{4,}$/.test(id)) return notFoundPage();
  if (!env.DB) return ctx.next();
  try {
    const total = await env.DB.prepare('SELECT COUNT(*) AS n FROM cves').first();
    if (!total || total.n === 0) return ctx.next(); // D1 还没灌库时，页面用静态 JSON 兜底
    const has = await env.DB.prepare('SELECT 1 AS x FROM cves WHERE cve_id=? LIMIT 1').bind(id).first();
    return has ? ctx.next() : notFoundPage();
  } catch { return ctx.next(); }
}
