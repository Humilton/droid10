// POST /api/sync：增量同步。Header X-Admin-Key 必须等于 Secret ADMIN_API_KEY，否则 401。
// 增量：列表页有新月份 → 全量抓该月；否则只重抓最近 3 个月。Pages Functions 有子请求上限，
// 所以 OSV / NVD 补全按预算分批做，剩下的由后续每天的同步继续补（全量请用 tools/scraper.py）。
import { json } from '../_lib/db.js';
import { parseListMonths, monthUrlCandidates, parseMonthPage } from '../_lib/asb.js';
import { hashRow, mergeRefs, baseRefs, osvLookup, nvdLookup, sha256Hex } from '../_lib/enrich.js';

const LIST_URL = 'https://source.android.com/docs/security/bulletin/asb-overview';
const UA = 'cve-droid10-sync/1.0 (+https://cve.droid10.com)';
const COLS = ['cve_id', 'patch_level', 'component', 'asb_id', 'osv_id', 'subcomponent', 'type', 'severity',
  'cvss_score', 'cvss_vector', 'cwe', 'desc_en', 'desc_zh', 'translation_status', 'affected_versions',
  'references_json', 'source_url', 'nvd_modified', 'row_hash', 'first_seen', 'last_seen'];
const UPSERT = `INSERT INTO cves (${COLS.join(',')}) VALUES (${COLS.map(() => '?').join(',')})
 ON CONFLICT(cve_id, patch_level, component) DO UPDATE SET ${COLS.filter((c) => !['cve_id', 'patch_level', 'component', 'first_seen'].includes(c)).map((c) => `${c}=excluded.${c}`).join(', ')}`;

async function safeEqual(a, b) {
  const [x, y] = await Promise.all([sha256Hex(a), sha256Hex(b)]);
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return d === 0;
}
const chunk = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };
const s = (v) => (v === null || v === undefined ? '' : v);

export async function onRequestPost({ request, env }) {
  const key = request.headers.get('X-Admin-Key') || '';
  if (!env.ADMIN_API_KEY || !key || !(await safeEqual(key, env.ADMIN_API_KEY))) {
    return json({ error: 'unauthorized' }, 401);
  }
  if (!env.DB) return json({ error: 'D1 未绑定（DB）' }, 503);
  const DB = env.DB;
  const started = new Date().toISOString();
  const stamp = started.replace(/\.\d+Z$/, 'Z');
  const stats = { added: 0, updated: 0, skipped: 0, removed: 0 };
  const errors = [];
  const budget = { left: Number(env.SUBREQUEST_BUDGET) || 45 };
  const f = async (url, opt = {}) => {
    if (budget.left <= 0) throw new Error('子请求预算用完');
    budget.left--;
    return fetch(url, { ...opt, headers: { 'User-Agent': UA, ...(opt.headers || {}) } });
  };

  let monthsChecked = 0;
  try {
    const lr = await f(LIST_URL);
    if (!lr.ok) throw new Error('列表页 HTTP ' + lr.status);
    const listed = parseListMonths(await lr.text(), LIST_URL);
    const all = [...listed.keys()].sort().reverse();
    const { results: have } = await DB.prepare('SELECT month FROM bulletins').all();
    const haveSet = new Set(have.map((r) => r.month));
    const fresh = all.filter((m) => !haveSet.has(m) && m >= '2015-08').slice(0, 6); // 每次最多 6 个新月，其余下次
    const targets = [...new Set([...fresh, ...all.slice(0, 3)])];

    for (const month of targets) {
      try {
        await syncMonth(month, listed.get(month) || new Set());
        monthsChecked++;
      } catch (e) { errors.push(`${month}：${e.message || e}`); }
    }
    await enrich(targets);
  } catch (e) { errors.push(String(e.message || e)); }

  async function syncMonth(month, urls) {
    const l01 = [...urls].filter((u) => new RegExp(month + '-01(?:\\.html)?$').test(u));
    const l05 = [...urls].filter((u) => new RegExp(month + '-05(?:\\.html)?$').test(u));
    let used = ''; let html = '';
    for (const u of (l01.length ? l01 : monthUrlCandidates(month))) {
      const r = await f(u);
      if (r.status === 404) continue;
      if (!r.ok) throw new Error('HTTP ' + r.status);
      used = u; html = await r.text(); break;
    }
    if (!used) throw new Error('月页面不存在');
    const page = parseMonthPage(html, used, month + '-01');
    let rows = page.rows; let levels = new Set(page.levels);
    let published = page.published; let updated = page.updated;
    for (const u of l05) {
      if (u === used) continue;
      const r = await f(u);
      if (!r.ok) continue;
      const p2 = parseMonthPage(await r.text(), u, month + '-05');
      rows = rows.concat(p2.rows); p2.levels.forEach((l) => levels.add(l));
      published = published || p2.published; updated = p2.updated > updated ? p2.updated : updated;
    }
    const seenKey = new Set(); rows = rows.filter((r) => { const k = `${r.cve_id}|${r.patch_level}|${r.component}`; if (seenKey.has(k)) return false; seenKey.add(k); return true; });
    if (!rows.length) throw new Error('解析到 0 条 CVE（页面结构可能变更），保留旧数据');

    const prev = await DB.prepare('SELECT updated_at FROM bulletins WHERE month=?').bind(month).first();
    const { results: ex } = await DB.prepare('SELECT * FROM cves WHERE substr(patch_level,1,7)=?').bind(month).all();
    const exMap = new Map(ex.map((r) => [`${r.cve_id}|${r.patch_level}|${r.component}`, r]));
    const prevActive = new Set(ex.filter((r) => prev && r.last_seen >= prev.updated_at).map((r) => `${r.cve_id}|${r.patch_level}|${r.component}`));
    const stmts = []; const seen = new Set();
    for (const r of rows) {
      const k = `${r.cve_id}|${r.patch_level}|${r.component}`; seen.add(k);
      const old = exMap.get(k);
      let refsOld = [];
      try { refsOld = old ? JSON.parse(old.references_json || '[]') : []; } catch { /* 忽略 */ }
      // 只覆盖 ASB 字段，保留已补全的 OSV / NVD / 中文字段，避免同步把补全结果冲掉
      const rec = {
        cve_id: r.cve_id, patch_level: r.patch_level, component: r.component, asb_id: r.asb_id,
        osv_id: old ? s(old.osv_id) : '', subcomponent: r.subcomponent, type: r.type, severity: r.severity,
        cvss_score: old ? old.cvss_score : null, cvss_vector: old ? s(old.cvss_vector) : '', cwe: old ? s(old.cwe) : '',
        desc_en: old ? s(old.desc_en) : '', desc_zh: old ? s(old.desc_zh) : '',
        translation_status: old ? (old.translation_status || 'pending') : 'pending',
        affected_versions: JSON.stringify(r.affected_versions),
        references_json: JSON.stringify(mergeRefs(baseRefs(used, r.links), refsOld)),
        source_url: used, nvd_modified: old ? s(old.nvd_modified) : '',
      };
      rec.row_hash = await hashRow(rec);
      if (!old) {
        stats.added++;
        stmts.push(DB.prepare(UPSERT).bind(...COLS.map((c) => (c === 'first_seen' || c === 'last_seen' ? stamp : rec[c] ?? null))));
      } else if (old.row_hash === rec.row_hash) {
        stats.skipped++;
        stmts.push(DB.prepare('UPDATE cves SET last_seen=? WHERE cve_id=? AND patch_level=? AND component=?').bind(stamp, r.cve_id, r.patch_level, r.component));
      } else {
        stats.updated++;
        stmts.push(DB.prepare(UPSERT).bind(...COLS.map((c) => (c === 'first_seen' ? old.first_seen : c === 'last_seen' ? stamp : rec[c] ?? null))));
      }
    }
    for (const k of prevActive) if (!seen.has(k)) stats.removed++;
    stmts.push(DB.prepare('INSERT OR REPLACE INTO bulletins(month,published_date,bulletin_updated,patch_levels,source_url,cve_count,updated_at) VALUES (?,?,?,?,?,?,?)')
      .bind(month, published, updated, JSON.stringify([...levels].sort()), used, rows.length, stamp));
    for (const part of chunk(stmts, 80)) await DB.batch(part);
  }

  async function enrich(months) {
    // 先补 OSV（宽松），再补 NVD（严格限速）；每次只补预算内的数量
    const like = months.map(() => 'substr(patch_level,1,7)=?').join(' OR ');
    if (!like) return;
    const { results } = await DB.prepare(
      `SELECT * FROM cves WHERE (${like}) AND last_seen=? AND (((osv_id IS NULL OR osv_id='') AND asb_id!='') OR cvss_score IS NULL) LIMIT 200`,
    ).bind(...months, stamp).all();
    const nvdMax = env.NVD_API_KEY ? 20 : 3;
    let nvdDone = 0;
    const out = [];
    for (const r of results) {
      if (budget.left <= 1) break;
      const rec = { ...r }; let changed = false;
      try {
        if (!rec.osv_id && rec.asb_id) {
          const o = await osvLookup(f, rec.asb_id.replace(/^A-/, 'A-'), rec.cve_id);
          if (!o.miss) {
            rec.osv_id = o.id; changed = true;
            if (!rec.desc_en && o.details) rec.desc_en = o.details;
            rec.references_json = JSON.stringify(mergeRefs(JSON.parse(rec.references_json || '[]'), o.refs));
          }
        }
        if (rec.cvss_score === null && nvdDone < nvdMax && budget.left > 1) {
          if (nvdDone > 0 && !env.NVD_API_KEY) await new Promise((x) => setTimeout(x, 6000));
          nvdDone++;
          const n = await nvdLookup(f, rec.cve_id, env.NVD_API_KEY);
          if (!n.miss) {
            rec.cvss_score = n.score; rec.cvss_vector = n.vector || rec.cvss_vector; rec.cwe = n.cwe || rec.cwe;
            rec.desc_en = n.desc || rec.desc_en; rec.nvd_modified = n.modified || rec.nvd_modified; changed = true;
          }
        }
      } catch (e) { errors.push(`补全 ${rec.cve_id}：${e.message || e}`); }
      if (changed) {
        rec.row_hash = await hashRow(rec);
        out.push(DB.prepare(UPSERT).bind(...COLS.map((c) => rec[c] ?? null)));
        stats.updated++;
      }
    }
    for (const part of chunk(out, 80)) await DB.batch(part);
  }

  const finished = new Date().toISOString();
  try {
    await DB.prepare('INSERT INTO sync_runs(started_at,finished_at,months_checked,added,updated,skipped,errors) VALUES (?,?,?,?,?,?,?)')
      .bind(started, finished, monthsChecked, stats.added, stats.updated, stats.skipped, JSON.stringify(errors)).run();
  } catch (e) { errors.push('写 sync_runs 失败：' + (e.message || e)); }
  return json({ ...stats, errors, months_checked: monthsChecked }, 200);
}

export const onRequest = () => json({ error: 'method not allowed，请用 POST' }, 405);
