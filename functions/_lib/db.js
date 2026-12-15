import { SEV_ZH, TYPE_ZH, compZh, MONTH_EN } from './dict.js';

export function json(data, status = 200, cache = 'public, max-age=300') {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'access-control-allow-origin': '*',
      'cache-control': status === 200 ? cache : 'no-store',
    },
  });
}
export function noDb() { return json({ error: 'D1 未绑定（DB）' }, 503); }

export function dbUnavailable(e) {
  return json({ error: 'D1 暂时不可用，请稍后重试', detail: String((e && e.message) || e || '') }, 503, 'no-store');
}

// 注意：不要用 cves JOIN bulletins。bulletins 只有 130 行但 patch_level 上没有索引，
// JOIN 会让 SQLite 对每个 bulletin 全扫一次 cves（130×6631≈86 万行读），几次调用就
// 烧光 D1 免费版每天 500 万行的读额度（报错 7500），线上表现为 error 1101。
// 改成相关子查询：按主键查 bulletins，一次调用只扫一遍 cves（约 6 千行）。
const ACTIVE = "c.last_seen >= (SELECT updated_at FROM bulletins WHERE month = substr(c.patch_level,1,7))";
const ACTIVE_NOPREFIX = "last_seen >= (SELECT updated_at FROM bulletins WHERE month = substr(patch_level,1,7))";
const SEV_ORDER = "CASE c.severity WHEN 'Critical' THEN 0 WHEN 'High' THEN 1 WHEN 'Medium' THEN 2 WHEN 'Low' THEN 3 ELSE 4 END";

function parse(s, d) { try { return s ? JSON.parse(s) : d; } catch { return d; } }

export function entryFromRow(r) {
  return {
    cve: r.cve_id, asb_id: r.asb_id || '', osv_id: r.osv_id || '', patch_level: r.patch_level,
    component: r.component || '', component_zh: compZh(r.component), subcomponent: r.subcomponent || '',
    type: r.type || '', type_zh: TYPE_ZH[r.type] || r.type || '',
    severity: r.severity || '', severity_zh: SEV_ZH[r.severity] || r.severity || '',
    cvss: r.cvss_score ?? null, cvss_vector: r.cvss_vector || '', cwe: r.cwe || '',
    affected_versions: parse(r.affected_versions, []),
    desc_en: r.desc_en || '', desc_zh: r.desc_zh || '', translation_status: r.translation_status || 'pending',
    references: parse(r.references_json, []),
    osv_url: r.osv_id ? 'https://api.osv.dev/v1/vulns/' + r.osv_id : '',
    nvd_url: 'https://nvd.nist.gov/vuln/detail/' + r.cve_id,
  };
}

export async function monthJson(DB, month) {
  const b = await DB.prepare('SELECT * FROM bulletins WHERE month=?').bind(month).first();
  if (!b) return null;
  const { results } = await DB.prepare(
    `SELECT c.* FROM cves c WHERE substr(c.patch_level,1,7)=? AND ${ACTIVE} ORDER BY ${SEV_ORDER}, c.cve_id, c.patch_level, c.component`,
  ).bind(month).all();
  const cves = results.map(entryFromRow);
  const counts = { total: cves.length };
  for (const s of ['Critical', 'High', 'Medium', 'Low']) counts[s.toLowerCase()] = cves.filter((e) => e.severity === s).length;
  return {
    month, published: b.published_date || '', bulletin_updated: b.bulletin_updated || '',
    patch_levels: parse(b.patch_levels, []), source_url: b.source_url || '', counts, cves,
  };
}

export async function yearMonths(DB, year) {
  const { results: bs } = await DB.prepare('SELECT * FROM bulletins WHERE month LIKE ? ORDER BY month DESC').bind(year + '-%').all();
  const { results: cs } = await DB.prepare(
    `SELECT substr(patch_level,1,7) AS m, severity AS s, COUNT(*) AS n FROM cves c WHERE substr(c.patch_level,1,7) LIKE ? AND ${ACTIVE} GROUP BY m, s`,
  ).bind(year + '-%').all();
  const by = {};
  for (const r of cs) { (by[r.m] ||= {})[r.s] = r.n; }
  return bs.map((b) => {
    const c = by[b.month] || {};
    const total = Object.values(c).reduce((a, x) => a + x, 0);
    const mm = +b.month.slice(5);
    return {
      month: b.month, label_zh: `${year}年${mm}月`, label_en: `${MONTH_EN[mm - 1]} ${year}`,
      published: b.published_date || '', updated: b.bulletin_updated || b.published_date || '',
      patch_levels: parse(b.patch_levels, []), count: total,
      critical: c.Critical || 0, high: c.High || 0, medium: c.Medium || 0, low: c.Low || 0,
      url: `data/${b.month}.json`, relative: `data/${b.month}.json`,
    };
  });
}

export async function cveEntries(DB, id) {
  const { results } = await DB.prepare(
    `SELECT * FROM cves WHERE cve_id=? AND ${ACTIVE_NOPREFIX} ORDER BY patch_level, component`,
  ).bind(id).all();
  return results.map((r) => ({ month: r.patch_level.slice(0, 7), ...entryFromRow(r) }));
}

export async function searchCves(DB, q) {
  const like = '%' + q.replace(/[\\%_]/g, (c) => '\\' + c) + '%';
  const { results } = await DB.prepare(
    `SELECT * FROM cves c WHERE ${ACTIVE} AND (c.cve_id LIKE ?1 ESCAPE '\\' OR c.desc_en LIKE ?1 ESCAPE '\\'
      OR c.asb_id LIKE ?1 ESCAPE '\\' OR c.component LIKE ?1 ESCAPE '\\')
     ORDER BY ${SEV_ORDER}, c.patch_level DESC, c.cve_id LIMIT 50`,
  ).bind(like).all();
  return results.map((r) => {
    const e = entryFromRow(r);
    return {
      cve: e.cve, month: r.patch_level.slice(0, 7), patch_level: e.patch_level,
      component: e.component, component_zh: e.component_zh, severity: e.severity, severity_zh: e.severity_zh,
      type: e.type, type_zh: e.type_zh, cvss: e.cvss, snippet: e.desc_en.slice(0, 200),
    };
  });
}

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const NF_HTML = `<!doctype html><html lang="zh-CN" data-lang="zh"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>404 | Android CVE</title><link rel="icon" type="image/webp" href="/assets/cve-logo.webp">
<link rel="stylesheet" href="/css/style.css?v=20261212a"><script src="/js/i18n.js?v=20261212a"></script></head>
<body data-page="static"><div class="layout"><aside id="sidebar" class="sidebar"></aside><div class="main">
<header id="topbar" class="topbar"></header><main id="view" class="wrap"><div class="empty">
<img src="/assets/cve-empty-state.webp" alt="" width="1920" height="1280">
<h1><span class="zh">没有找到这个页面</span><span class="en">Page not found</span></h1>
<p><span class="zh">月份或 CVE 编号不存在，请回到首页按年份查找。</span><span class="en">This month or CVE does not exist. Go back to the home page and browse by year.</span></p>
<p><a class="btn" href="/"><span class="zh">回到首页</span><span class="en">Back to home</span></a></p>
</div></main></div></div><script src="/js/app.js?v=20261212b"></script></body></html>`;
export function notFoundPage() {
  return new Response(NF_HTML, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}
