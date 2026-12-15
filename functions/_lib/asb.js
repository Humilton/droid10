// ASB 页面解析（Worker 环境没有 BeautifulSoup，用正则切分；逻辑与 tools/scraper.py 对齐）
import { TYPE_ABBR } from './dict.js';

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
function decode(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, g) => {
    if (g[0] === '#') {
      const n = g[1].toLowerCase() === 'x' ? parseInt(g.slice(2), 16) : parseInt(g.slice(1), 10);
      try { return String.fromCodePoint(n); } catch { return m; }
    }
    return ENT[g.toLowerCase()] ?? m;
  });
}
export function textOf(html) {
  return decode(html.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

const LIST_HREF = /bulletin\/(?:(\d{4})\/)?(\d{4})-(\d{2})-(0[15])(?:\.html)?$/;
// 列表页 → Map(month -> Set(url))
export function parseListMonths(html, base) {
  const out = new Map();
  for (const m of html.matchAll(/href\s*=\s*["']([^"']+)["']/gi)) {
    let u;
    try { u = new URL(m[1], base); } catch { continue; }
    const url = (u.origin + u.pathname).replace(/\/$/, '');
    const x = LIST_HREF.exec(url);
    if (x) {
      const month = `${x[2]}-${x[3]}`;
      if (!out.has(month)) out.set(month, new Set());
      out.get(month).add(url);
    }
  }
  return out;
}

export function monthUrlCandidates(month) {
  const y = month.slice(0, 4);
  return [
    `https://source.android.com/docs/security/bulletin/${y}/${month}-01`,
    `https://source.android.com/security/bulletin/${month}-01`,
  ];
}

const HEADING_PATCH = /(\d{4}-\d{2}-\d{2})\s*security patch level/i;
const GENERIC = ['vulnerability details', 'vulnerability summary', 'summary', 'announcement', 'acknowledg',
  'common questions', 'version', 'reporting', 'mitigation', 'patch levels', 'bulletin',
  'security patch level', 'overview'];
const HEAD_TYPE = /^(remote code execution|elevation of privilege|information disclosure|denial of service)\s+vulnerabilit(?:y|ies)\s+in\s+(.+)$/i;
const CVE_RE = /CVE-\d{4}-\d{4,}/g;
const A_RE = /\bA-\d+\b/;
const DATE_RE = /Published\s+([A-Z][a-z]+ \d{1,2}, \d{4})(?:\s*\|\s*Updated\s+([A-Z][a-z]+ \d{1,2}, \d{4}))?/;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function enDate(s) {
  const m = /^([A-Z][a-z]+) (\d{1,2}), (\d{4})$/.exec(s || '');
  if (!m) return '';
  const i = MONTHS.indexOf(m[1]);
  if (i < 0) return '';
  return `${m[3]}-${String(i + 1).padStart(2, '0')}-${String(+m[2]).padStart(2, '0')}`;
}
export function normSev(s) {
  const low = (s || '').trim().toLowerCase();
  return { critical: 'Critical', high: 'High', moderate: 'Medium', medium: 'Medium', low: 'Low' }[low] || (s || '').trim();
}
export function normType(s) {
  s = (s || '').trim();
  if (!s) return '';
  const tok = s.split(/[\s,/]+/)[0];
  for (const k of ['RCE', 'EoP', 'ID', 'DoS']) if (tok.toLowerCase() === k.toLowerCase()) return k;
  return s.toUpperCase() === 'N/A' ? 'N/A' : s;
}
function splitVersions(s) {
  return (s || '').trim().split(/[,\s]+/).filter((v) => v && v.toUpperCase() !== 'N/A');
}
export function refType(url) {
  if (url.includes('googlesource.com')) return 'FIX';
  if (url.includes('issuetracker')) return 'REPORT';
  return 'WEB';
}

function parseTable(html, level, component, typeHint, pageUrl) {
  const trs = html.match(/<tr\b[\s\S]*?<\/tr\s*>/gi) || [];
  if (!trs.length) return [];
  const cellsOf = (tr) => [...tr.matchAll(/<(t[hd])\b[^>]*>([\s\S]*?)<\/\1\s*>/gi)].map((m) => m[2]);
  const hdr = cellsOf(trs[0]).map((c) => textOf(c).toLowerCase());
  const idx = {};
  hdr.forEach((h, i) => {
    if (h.includes('cve') && idx.cve === undefined) idx.cve = i;
    else if ((h.includes('reference') || h.includes('bug')) && idx.ref === undefined) idx.ref = i;
    else if (h.startsWith('type') && idx.type === undefined) idx.type = i;
    else if (h.includes('severity') && idx.sev === undefined) idx.sev = i;
    else if ((h.includes('subcomponent') || h === 'component') && idx.sub === undefined) idx.sub = i;
    else if ((h.includes('updated') || h.includes('affected') || h.includes('version')) && idx.ver === undefined) idx.ver = i;
  });
  if (idx.cve === undefined || !['ref', 'type', 'ver', 'sub'].some((k) => idx[k] !== undefined)) return [];
  const rows = [];
  for (const tr of trs.slice(1)) {
    const cells = cellsOf(tr);
    const raw = (k) => (idx[k] !== undefined && idx[k] < cells.length ? cells[idx[k]] : '');
    const txt = (k) => textOf(raw(k));
    const cveSrc = txt('cve') + ' ' + [...raw('cve').matchAll(/href\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]).join(' ');
    const cves = [...new Set(cveSrc.match(CVE_RE) || [])];
    if (!cves.length) continue;
    const links = [];
    for (const m of raw('ref').matchAll(/href\s*=\s*["']([^"']+)["']/gi)) {
      try {
        const u = new URL(decode(m[1]), pageUrl).href;
        if (!links.includes(u)) links.push(u);
      } catch { /* 忽略坏链接 */ }
    }
    const am = A_RE.exec(txt('ref'));
    for (const cve of cves) {
      rows.push({
        cve_id: cve, patch_level: level, component, asb_id: am ? am[0] : '',
        subcomponent: txt('sub'), type: normType(txt('type')) || typeHint,
        severity: normSev(txt('sev')), affected_versions: splitVersions(txt('ver')), links,
      });
    }
  }
  return rows;
}

export function parseMonthPage(htmlIn, pageUrl, defaultLevel) {
  const html = htmlIn.replace(/<script\b[\s\S]*?<\/script\s*>/gi, '').replace(/<style\b[\s\S]*?<\/style\s*>/gi, '');
  const text = textOf(html);
  let published = '', updated = '';
  const dm = DATE_RE.exec(text);
  if (dm) { published = enDate(dm[1]); updated = dm[2] ? enDate(dm[2]) : ''; }
  let level = defaultLevel, component = '', typeHint = '';
  const levels = new Set();
  let rows = [];
  const TOKEN = /<h([1-4])\b[^>]*>([\s\S]*?)<\/h\1\s*>|<table\b[\s\S]*?<\/table\s*>/gi;
  for (const m of html.matchAll(TOKEN)) {
    if (m[1] === undefined) { rows = rows.concat(parseTable(m[0], level, component, typeHint, pageUrl)); continue; }
    const title = textOf(m[2]);
    const pm = HEADING_PATCH.exec(title);
    if (pm) { level = pm[1]; levels.add(level); component = ''; typeHint = ''; continue; }
    const hm = HEAD_TYPE.exec(title);
    if (hm) { typeHint = TYPE_ABBR[hm[1].toLowerCase()]; component = hm[2].trim(); continue; }
    if (GENERIC.some((g) => title.toLowerCase().includes(g))) { component = ''; typeHint = ''; continue; }
    component = title.trim(); typeHint = '';
  }
  if (rows.length && !levels.size) levels.add(defaultLevel);
  rows.forEach((r) => levels.add(r.patch_level));
  return { published, updated, levels: [...levels].sort(), rows: dedupeRows(rows) };
}

export function dedupeRows(rows) {
  const seen = new Map();
  for (const r of rows) {
    const k = `${r.cve_id}|${r.patch_level}|${r.component}`;
    if (seen.has(k)) {
      for (const u of r.links) if (!seen.get(k).links.includes(u)) seen.get(k).links.push(u);
    } else seen.set(k, { ...r, links: [...r.links] });
  }
  return [...seen.values()];
}
