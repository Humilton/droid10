// 行哈希、OSV / NVD 补全（Worker 版，规则与 tools/scraper.py 对齐）
import { refType } from './asb.js';

export const HASH_FIELDS = ['cve_id', 'patch_level', 'component', 'asb_id', 'osv_id', 'subcomponent', 'type',
  'severity', 'cvss_score', 'cvss_vector', 'cwe', 'desc_en', 'desc_zh', 'translation_status',
  'affected_versions', 'references_json'];

export async function sha256Hex(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
export async function hashRow(r) {
  const vals = HASH_FIELDS.map((f) => {
    let v = r[f];
    if (f === 'cvss_score') v = v === null || v === undefined || v === '' ? '' : Number(v).toFixed(1);
    return v === null || v === undefined ? '' : String(v);
  });
  return sha256Hex(JSON.stringify(vals));
}

export function mergeRefs(...lists) {
  const out = []; const seen = new Set();
  for (const l of lists) for (const x of l || []) {
    if (x && x.url && !seen.has(x.url)) { seen.add(x.url); out.push({ type: x.type || 'WEB', url: x.url }); }
  }
  return out;
}
export function baseRefs(sourceUrl, links) {
  return [{ type: 'ADVISORY', url: sourceUrl }, ...links.map((u) => ({ type: refType(u), url: u }))];
}

export async function osvLookup(fetchFn, asbId, cve) {
  const res = await fetchFn('https://api.osv.dev/v1/vulns/ASB-' + asbId, { headers: { Accept: 'application/json' } });
  if (res.status === 404) return { miss: true };
  if (!res.ok) throw new Error('OSV HTTP ' + res.status);
  const o = await res.json();
  if (Array.isArray(o.aliases) && o.aliases.length && !o.aliases.includes(cve)) return { miss: true };
  return {
    id: o.id || 'ASB-' + asbId, details: o.details || '',
    refs: (o.references || []).filter((x) => x.url).map((x) => ({ type: x.type || 'WEB', url: x.url })),
  };
}

export function parseNvdCve(c) {
  const desc = ((c.descriptions || []).find((d) => d.lang === 'en') || {}).value || '';
  let score = null; let vector = '';
  for (const k of ['cvssMetricV31', 'cvssMetricV30', 'cvssMetricV40', 'cvssMetricV2']) {
    const l = (c.metrics || {})[k];
    if (l && l.length) { const d = l[0].cvssData || {}; score = d.baseScore ?? null; vector = d.vectorString || ''; break; }
  }
  let cwe = '';
  for (const w of c.weaknesses || []) {
    for (const d of w.description || []) if ((d.value || '').startsWith('CWE-')) { cwe = d.value; break; }
    if (cwe) break;
  }
  return { desc, score, vector, cwe, modified: c.lastModified || '' };
}

export async function nvdLookup(fetchFn, cve, apiKey) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetchFn('https://services.nvd.nist.gov/rest/json/cves/2.0?cveId=' + cve,
      { headers: apiKey ? { apiKey } : {} });
    if (res.status === 429) { await new Promise((r) => setTimeout(r, 6000 * attempt)); continue; }
    if (res.status === 404) return { miss: true };
    if (!res.ok) throw new Error('NVD HTTP ' + res.status);
    const j = await res.json();
    const v = (j.vulnerabilities || [])[0];
    return v ? parseNvdCve(v.cve) : { miss: true };
  }
  throw new Error('NVD 429 重试 3 次仍失败');
}
