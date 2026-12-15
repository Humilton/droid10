// 详情页服务端渲染（与 public/js/app.js 的 detailHTML 结构一致，样式共用 style.css）
import { esc } from './db.js';

const bi = (zh, en) => `<span class="zh">${esc(zh)}</span><span class="en">${esc(en)}</span>`;
const sevCls = (s) => 'sev-' + String(s || '').toLowerCase();
export function scoreSev(n) {
  if (n === null || n === undefined) return '';
  return n >= 9 ? 'Critical' : n >= 7 ? 'High' : n >= 4 ? 'Medium' : 'Low';
}

function row(zh, en, val) {
  return `<div class="kv-i"><dt>${bi(zh, en)}</dt><dd>${val}</dd></div>`;
}

export function entryHTML(e) {
  const month = e.month || (e.patch_level || '').slice(0, 7);
  const link = (u) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u)}</a>`;
  const vers = (e.affected_versions || []).map((v) => `<span class="chip">${esc(v)}</span>`).join(' ') || '—';
  const cvss = e.cvss === null || e.cvss === undefined ? '—'
    : `<span class="badge ${sevCls(scoreSev(e.cvss))}">${esc(Number(e.cvss).toFixed(1))}</span> <span class="mono wrap-any">${esc(e.cvss_vector)}</span>`;
  const cwe = e.cwe ? `<a href="https://cwe.mitre.org/data/definitions/${esc(e.cwe.replace('CWE-', ''))}.html" target="_blank" rel="noopener noreferrer">${esc(e.cwe)}</a>` : '—';
  const pending = !e.desc_zh;
  const zhDesc = pending
    ? `${esc(e.desc_en || '—')} <span class="badge pending">中文待完善</span>`
    : esc(e.desc_zh);
  const refs = (e.references || []).map((r) => `<li><span class="chip">${esc(r.type)}</span> ${link(r.url)}</li>`).join('') || '<li>—</li>';
  const ext = [
    e.osv_url ? `<a class="btn ghost" href="${esc(e.osv_url)}" target="_blank" rel="noopener noreferrer">OSV</a>` : '',
    `<a class="btn ghost" href="${esc(e.nvd_url)}" target="_blank" rel="noopener noreferrer">NVD</a>`,
    `<a class="btn ghost" href="${esc((e.references || [])[0]?.url || '#')}" target="_blank" rel="noopener noreferrer">${bi('来源公告', 'Bulletin')}</a>`,
  ].join(' ');
  return `<section class="entry ${sevCls(e.severity)}">
<dl class="kv">
${row('严重等级', 'Severity', `<span class="badge ${sevCls(e.severity)}">${bi(e.severity_zh || e.severity, e.severity)}</span>`)}
${row('CVSS', 'CVSS', cvss)}
${row('CWE', 'CWE', cwe)}
${row('组件', 'Component', bi(e.component_zh || e.component, e.component || '—') + (e.subcomponent ? ` <span class="muted">${esc(e.subcomponent)}</span>` : ''))}
${row('类型', 'Type', bi(e.type_zh || e.type || '—', e.type || '—'))}
${row('影响版本', 'Affected versions', vers)}
${row('修复补丁级别', 'Fixed in patch level', `<span class="mono">${esc(e.patch_level)}</span>`)}
${row('所属月份', 'Bulletin month', `<a href="/cve/month?month=${esc(month)}">${esc(month)}</a>`)}
${row('Bug 编号', 'Bug ID', `<span class="mono">${esc(e.asb_id || '—')}</span>`)}
</dl>
<h2>${bi('漏洞描述', 'Description')}</h2>
<div class="desc"><span class="zh">${zhDesc}</span><span class="en">${esc(e.desc_en || '—')}</span></div>
<h2>${bi('参考链接', 'References')}</h2>
<ul class="refs">${refs}</ul>
<h2>${bi('外部链接', 'External links')}</h2>
<p class="actions">${ext}</p>
</section>`;
}

export function detailPage(id, entries, origin) {
  const first = entries[0];
  const title = `${id} | Android CVE`;
  const desc = (first.desc_en || `${id} Android Security Bulletin`).slice(0, 160);
  return `<!doctype html>
<html lang="zh-CN" data-lang="zh"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(origin)}/cve/${esc(id)}.html">
<link rel="icon" type="image/webp" href="/assets/cve-logo.webp">
<link rel="stylesheet" href="/css/style.css?v=20261212a">
<script src="/js/i18n.js?v=20261212a"></script>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-H68S6FECZL"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-H68S6FECZL');</script>
</head>
<body data-page="cve" data-ssr="1"><div class="layout"><aside id="sidebar" class="sidebar"></aside><div class="main">
<header id="topbar" class="topbar"></header>
<main id="view" class="wrap" data-ssr="1"><article class="detail"><header class="d-head"><h1 class="mono">${esc(id)}</h1></header>
${entries.map(entryHTML).join('\n')}
</article></main></div></div>
<script src="/js/app.js?v=20261212b"></script></body></html>`;
}
