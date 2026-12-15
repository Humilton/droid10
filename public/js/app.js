// cve.droid10.com 前端：纯原生 JS，无框架、无 CDN、无追踪。
(function () {
  'use strict';
  var I = window.I18N, tt = I.tt, bi = I.bi, esc = I.esc;
  var SEVS = ['Critical', 'High', 'Medium', 'Low'];
  var SEV_ZH = { Critical: '严重', High: '高危', Medium: '中危', Low: '低危' };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var page = document.body.getAttribute('data-page');

  function getJSON(url) {
    return fetch(url, { headers: { Accept: 'application/json' } }).then(function (r) {
      if (!r.ok) { var e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
      return r.json();
    });
  }
  function sevCls(s) { return 'sev-' + String(s || '').toLowerCase(); }
  function sevBadge(s, zh) { return '<span class="badge ' + sevCls(s) + '">' + bi(zh || SEV_ZH[s] || s, s) + '</span>'; }
  function scoreSev(n) { return n == null ? '' : n >= 9 ? 'Critical' : n >= 7 ? 'High' : n >= 4 ? 'Medium' : 'Low'; }
  function setTitle(zh, en) {
    var h = document.documentElement;
    h.setAttribute('data-title-zh', zh); h.setAttribute('data-title-en', en);
    document.title = I.get() === 'zh' ? zh : en;
  }
  function empty(titleKey, descKey, extra) {
    return '<div class="empty"><img src="/assets/cve-empty-state.webp" alt="" width="720" height="480" loading="lazy">' +
      '<h3>' + tt(titleKey) + '</h3><p>' + tt(descKey) + '</p>' + (extra || '') + '</div>';
  }
  function notFound(view) {
    view.innerHTML = empty('nf_title', 'nf_d', '<p><a class="btn" href="/">' + tt('back_home') + '</a></p>');
    var m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m);
  }

  /* ---------- 共享外壳：侧边栏 + 顶栏（桌面与手机同一份导航） ---------- */
  var idxP;
  function loadIndex() {
    if (!idxP) {
      idxP = Promise.all([
        getJSON('/data/index.json').catch(function () { return null; }),
        getJSON('/api/years').catch(function () { return null; }),
      ]).then(function (r) {
        var meta = r[0] || {}, ys = {};
        (meta.years || []).forEach(function (y) { ys[y] = 1; });
        if (r[1] && r[1].years) r[1].years.forEach(function (y) { ys[y.year] = 1; });
        return { meta: meta, api: r[1], years: Object.keys(ys).map(Number).sort(function (a, b) { return b - a; }) };
      });
    }
    return idxP;
  }

  function initShell() {
    var side = $('#sidebar'), top = $('#topbar');
    if (!side || !top) return;
    var cur = location.pathname.replace(/\/$/, '') || '/';
    function item(href, key, match) {
      return '<a href="' + href + '"' + (match ? ' aria-current="page"' : '') + '>' + tt(key) + '</a>';
    }
    side.innerHTML =
      '<a class="brand" href="/"><img src="/assets/cve-logo.webp" alt="" width="48" height="48">' +
      '<span class="brand-t"><b>Android CVE</b><small>' + tt('brand_sub') + '</small></span></a>' +
      '<nav class="nav" aria-label="Main">' +
      item('/', 'nav_home', false) +
      item('/games', 'nav_games', false) +
      item('/tools', 'nav_tools', false) +
      item('/cve', 'nav_cve', true) +
      item('/login', 'nav_login', false) +
      '<div class="nav-sep" aria-hidden="true"></div>' +
      '<div class="nav-h">' + tt('nav_years') + '</div><div class="nav-years" id="navYears"></div>' +
      '<div class="nav-h">&nbsp;</div>' +
      item('/index.html#search', 'nav_search', false) +
      '<a href="/data/index.json" target="_blank" rel="noopener">' + tt('nav_json') + '</a>' +
      '<a href="/api/status" target="_blank" rel="noopener">' + tt('nav_status') + '</a></nav>' +
      '<div class="side-foot">' + tt('foot') + '</div>';
    top.innerHTML =
      '<button class="menu-btn" id="menuBtn" type="button" data-aria="menu" aria-controls="sidebar" aria-expanded="false">' +
      '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M3 6h16M3 11h16M3 16h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>' +
      '<a class="top-brand" href="/">Android CVE</a><span class="sp"></span>' +
      '<div class="lang" role="group" data-aria="lang"><button type="button" data-set-lang="zh">中文</button><button type="button" data-set-lang="en">EN</button></div>';
    var bd = document.createElement('div'); bd.className = 'backdrop'; document.body.appendChild(bd);
    var btn = $('#menuBtn');
    function drawer(open) {
      side.classList.toggle('open', open); bd.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    btn.addEventListener('click', function () { drawer(!side.classList.contains('open')); });
    bd.addEventListener('click', function () { drawer(false); });
    side.addEventListener('click', function (e) { if (e.target.closest('a')) drawer(false); }); // 点链接后自动收起
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') drawer(false); });
    top.addEventListener('click', function (e) {
      var b = e.target.closest('[data-set-lang]'); if (b) I.set(b.getAttribute('data-set-lang'));
    });
    loadIndex().then(function (ix) {
      $('#navYears').innerHTML = ix.years.map(function (y) { return '<a href="/cve/#year-' + y + '">' + y + '</a>'; }).join('');
    });
    I.apply(I.get());
  }

  /* ---------- 首页 ---------- */
  function mergeMonths(a, b) {
    var m = {};
    (a || []).forEach(function (x) { m[x.month] = x; });
    (b || []).forEach(function (x) { m[x.month] = x; }); // D1 的更新，以它为准
    return Object.keys(m).sort().reverse().map(function (k) { return m[k]; });
  }
  function loadYear(y) {
    return Promise.all([
      getJSON('/data/' + y + '.json').then(function (j) { return j.months; }).catch(function () { return []; }),
      getJSON('/api/months?year=' + y).then(function (j) { return j.months; }).catch(function () { return []; }),
    ]).then(function (r) { return mergeMonths(r[0], r[1]); });
  }
  function monthRow(m) {
    var lv = (m.patch_levels || []).map(function (l) { return '<span class="chip mono">' + esc(l) + '</span>'; }).join('');
    return '<a class="mrow" href="/cve/month?month=' + esc(m.month) + '">' +
      '<span class="m-name">' + bi(m.label_zh, m.label_en) + '</span><span class="m-lv">' + lv + '</span>' +
      '<span class="m-n"><b>' + m.count + '</b> ' + tt('m_count') +
      '<span class="chip sev-critical">' + bi('严重', 'Critical') + ' ' + m.critical + '</span>' +
      '<span class="chip sev-high">' + bi('高危', 'High') + ' ' + m.high + '</span></span>' +
      '<span class="m-d mono">' + esc(m.updated || m.published || '—') + '</span></a>';
  }
  function pageHome() {
    var v = $('#view');
    setTitle('Android CVE 漏洞库', 'Android CVE database');
    v.innerHTML =
      '<section class="hero"><img src="/assets/cve-hero-banner.webp" alt="" width="720" height="240">' +
      '<div class="hero-copy"><h1>' + tt('hero_title') + '</h1><p>' + tt('hero_sub') + '</p></div></section><div class="stats" id="stats"></div>' +
      '<section class="sec" id="search"><h2>' + tt('search_title') + '</h2>' +
      '<form class="search" id="sf" role="search"><input id="sq" type="search" data-ph="search_ph" maxlength="80" autocomplete="off">' +
      '<button class="btn" type="submit">' + tt('search_btn') + '</button></form><div id="sr" aria-live="polite"></div></section>' +
      '<section class="sec" id="years"><h2>' + tt('years_title') + '</h2><div id="ylist">' + tt('loading') + '</div></section>';
    I.apply(I.get());
    $('#sf').addEventListener('submit', function (e) { e.preventDefault(); doSearch($('#sq').value.trim()); });

    loadIndex().then(function (ix) {
      var meta = ix.meta || {}, months = meta.total_months, cves = meta.total_cves;
      if (!months && ix.api) {
        months = ix.api.years.reduce(function (a, y) { return a + y.months; }, 0);
        cves = ix.api.years.reduce(function (a, y) { return a + y.cves; }, 0);
      }
      $('#stats').innerHTML = months
        ? '<span class="stat"><b>' + months + '</b>' + tt('st_months') + '</span><span class="stat"><b>' + cves + '</b>' + tt('st_cves') + '</span>'
        : '';
      if (!ix.years.length) { $('#ylist').innerHTML = empty('empty_title', 'empty_d'); return; }
      $('#ylist').innerHTML = ix.years.map(function (y) {
        return '<section class="year" id="year-' + y + '"><button class="year-h" type="button" aria-expanded="false" aria-controls="ym-' + y + '">' +
          '<span class="y">' + y + '</span><span class="y-meta"></span><span class="chev" aria-hidden="true"></span></button>' +
          '<div class="year-b" id="ym-' + y + '" hidden></div></section>';
      }).join('');
      $('#ylist').addEventListener('click', function (e) {
        var b = e.target.closest('.year-h'); if (b) toggleYear(b.parentNode, b.getAttribute('aria-expanded') !== 'true');
      });
      ix.years.slice(0, 2).forEach(function (y) { toggleYear($('#year-' + y), true); }); // 默认展开最新 2 年
      onHash();
    });
    window.addEventListener('hashchange', onHash);
  }
  function toggleYear(sec, open) {
    if (!sec) return;
    var b = $('.year-h', sec), body = $('.year-b', sec);
    b.setAttribute('aria-expanded', open ? 'true' : 'false'); body.hidden = !open;
    if (open && !sec.getAttribute('data-loaded')) {
      sec.setAttribute('data-loaded', '1');
      body.innerHTML = tt('loading');
      loadYear(sec.id.replace('year-', '')).then(function (ms) {
        $('.y-meta', sec).innerHTML = ms.length + ' ' + bi('个月', 'months');
        body.innerHTML = ms.length
          ? '<div class="mhead"><span>' + tt('col_month') + '</span><span>' + tt('patch_levels') + '</span><span>' + tt('col_total') + '</span><span>' + tt('col_updated') + '</span></div>' + ms.map(monthRow).join('')
          : '<p class="muted">—</p>';
      });
    }
  }
  function onHash() {
    var h = location.hash;
    if (h === '#search') { var q = $('#sq'); if (q) { $('#search').scrollIntoView(); q.focus(); } return; }
    var m = /^#year-(\d{4})$/.exec(h);
    if (m && $('#' + h.slice(1))) { toggleYear($('#' + h.slice(1)), true); $('#' + h.slice(1)).scrollIntoView(); }
  }
  function doSearch(q) {
    var out = $('#sr');
    if (q.length < 2) { out.innerHTML = '<p class="muted">' + tt('search_min') + '</p>'; return; }
    out.innerHTML = '<p class="muted">' + tt('loading') + '</p>';
    getJSON('/api/search?q=' + encodeURIComponent(q)).then(function (j) {
      out.innerHTML = j.results.length
        ? '<div style="margin-top:1rem">' + j.results.map(function (r) {
          return '<a class="cve-row ' + sevCls(r.severity) + '" href="/cve/' + esc(r.cve) + '.html">' +
            '<span class="r-sev">' + sevBadge(r.severity, r.severity_zh) + '</span><span class="r-id mono">' + esc(r.cve) + '</span>' +
            '<span class="r-score">' + (r.cvss != null ? '<span class="badge ' + sevCls(scoreSev(r.cvss)) + '">' + Number(r.cvss).toFixed(1) + '</span>' : '') + '</span>' +
            '<span class="r-meta">' + esc(r.month) + ' ' + bi(r.component_zh || r.component, r.component) + ' ' + bi(r.type_zh || r.type, r.type) + '</span>' +
            '<span class="r-desc">' + esc(r.snippet) + '</span></a>';
        }).join('') + '</div>'
        : empty('search_empty', 'search_empty_d');
    }).catch(function (e) {
      out.innerHTML = e.status === 400 ? '<p class="muted">' + tt('search_min') + '</p>' : '<p class="muted">' + tt('search_fail') + '</p>';
    });
  }

  /* ---------- 月视图 ---------- */
  var PAGE = 100;
  function pageMonth() {
    var v = $('#view'), month = new URLSearchParams(location.search).get('month') || '';
    if (!/^\d{4}-\d{2}$/.test(month)) { notFound(v); return; }
    v.innerHTML = '<p class="muted">' + tt('loading') + '</p>';
    getJSON('/api/month?month=' + month).catch(function () { return getJSON('/data/' + month + '.json'); })
      .then(function (d) { renderMonth(v, d); })
      .catch(function (e) { if (e.status === 404) notFound(v); else v.innerHTML = '<p>' + tt('load_fail') + '</p>'; });
  }
  function renderMonth(v, d) {
    var y = +d.month.slice(0, 4), mm = +d.month.slice(5);
    var EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    setTitle(y + '年' + mm + '月 | Android CVE', EN[mm - 1] + ' ' + y + ' | Android CVE');
    var c = d.counts, tot = Math.max(c.total, 1);
    function uniq(k) {
      var seen = {}, out = [];
      d.cves.forEach(function (e) { if (e[k] && !seen[e[k]]) { seen[e[k]] = 1; out.push(e); } });
      return out.sort(function (a, b) { return a[k] < b[k] ? -1 : 1; });
    }
    function opts(k, kz) { return uniq(k).map(function (e) { return '<option value="' + esc(e[k]) + '" data-zh="' + esc(e[kz] || e[k]) + '" data-en="' + esc(e[k]) + '">' + esc(e[kz] || e[k]) + '</option>'; }).join(''); }
    var all = '<option value="" data-zh="' + I.D.zh.f_all + '" data-en="' + I.D.en.f_all + '"></option>';
    v.innerHTML =
      '<p class="crumb"><a href="/cve/#year-' + y + '">' + y + '</a></p>' +
      '<h1 class="m-title">' + bi(y + '年' + mm + '月', EN[mm - 1] + ' ' + y) + '</h1>' +
      '<section class="summary" aria-label="summary"><dl>' +
      '<div class="kv-i"><dt>' + tt('published') + '</dt><dd class="mono">' + esc(d.published || '—') + '</dd></div>' +
      '<div class="kv-i"><dt>' + tt('updated') + '</dt><dd class="mono">' + esc(d.bulletin_updated || '—') + '</dd></div>' +
      '<div class="kv-i"><dt>' + tt('patch_levels') + '</dt><dd>' + (d.patch_levels || []).map(function (l) { return '<span class="chip mono">' + esc(l) + '</span>'; }).join(' ') + '</dd></div>' +
      '<div class="kv-i"><dt>' + tt('source') + '</dt><dd><a href="' + esc(d.source_url) + '" target="_blank" rel="noopener noreferrer">source.android.com</a> ' +
      '<a href="/data/' + esc(d.month) + '.json" target="_blank" rel="noopener">JSON</a></dd></div></dl>' +
      '<div class="bar" role="img" aria-label="severity">' + SEVS.map(function (s) { return '<i class="' + sevCls(s) + '" style="width:' + (c[s.toLowerCase()] / tot * 100) + '%"></i>'; }).join('') + '</div>' +
      '<div class="legend"><span class="chip"><b>' + c.total + '</b> ' + tt('m_count') + '</span>' +
      SEVS.map(function (s) { return '<span class="chip ' + sevCls(s) + '">' + tt(s) + ' ' + c[s.toLowerCase()] + '</span>'; }).join('') + '</div></section>' +
      '<form class="filters" id="ff" onsubmit="return false">' +
      '<label>' + tt('f_sev') + '<select id="fs">' + all + SEVS.map(function (s) { return '<option value="' + s + '" data-zh="' + SEV_ZH[s] + '" data-en="' + s + '"></option>'; }).join('') + '</select></label>' +
      '<label>' + tt('f_comp') + '<select id="fc">' + all + opts('component', 'component_zh') + '</select></label>' +
      '<label>' + tt('f_type') + '<select id="ft">' + all + opts('type', 'type_zh') + '</select></label>' +
      '<label>' + tt('f_q') + '<input id="fq" type="search" data-ph="f_q_ph" autocomplete="off"></label></form>' +
      '<p class="count-line" id="cl" aria-live="polite"></p><div id="list"></div><div class="more" id="more"></div>';
    I.apply(I.get());
    var shown = PAGE, cur = [];
    function filter() {
      var s = $('#fs').value, comp = $('#fc').value, t = $('#ft').value, q = $('#fq').value.trim().toLowerCase();
      cur = d.cves.filter(function (e) {
        if (s && e.severity !== s) return false;
        if (comp && e.component !== comp) return false;
        if (t && e.type !== t) return false;
        if (q) {
          var hay = [e.cve, e.component, e.component_zh, e.subcomponent, e.type, e.type_zh, e.severity, e.severity_zh, e.asb_id, e.desc_en, e.desc_zh].join(' ').toLowerCase();
          if (hay.indexOf(q) < 0) return false;
        }
        return true;
      });
      shown = PAGE; draw();
    }
    function draw() {
      var part = cur.slice(0, shown);
      $('#cl').innerHTML = tt('shown') + ' ' + part.length + ' ' + tt('of') + ' ' + cur.length;
      $('#list').innerHTML = part.length ? part.map(function (e) {
        var desc = e.desc_zh ? bi(e.desc_zh, e.desc_en) : bi(e.desc_en, e.desc_en);
        return '<a class="cve-row ' + sevCls(e.severity) + '" href="/cve/' + esc(e.cve) + '.html">' +
          '<span class="r-sev">' + sevBadge(e.severity, e.severity_zh) + '</span><span class="r-id mono">' + esc(e.cve) + '</span>' +
          '<span class="r-score">' + (e.cvss != null ? '<span class="badge ' + sevCls(scoreSev(e.cvss)) + '">' + Number(e.cvss).toFixed(1) + '</span>' : '') + '</span>' +
          '<span class="r-meta">' + bi(e.component_zh || e.component, e.component) + (e.subcomponent ? ' ' + esc(e.subcomponent) : '') + ' ' + bi(e.type_zh || e.type, e.type) + ' <span class="mono">' + esc(e.patch_level) + '</span></span>' +
          (e.desc_en || e.desc_zh ? '<span class="r-desc">' + desc + '</span>' : '') + '</a>';
      }).join('') : empty('no_match', 'no_match_d');
      $('#more').innerHTML = cur.length > shown ? '<button class="btn ghost" type="button" id="moreBtn">' + tt('load_more') + '</button>' : '';
      var mb = $('#moreBtn'); if (mb) mb.addEventListener('click', function () { shown += PAGE; draw(); });
    }
    ['fs', 'fc', 'ft'].forEach(function (id) { $('#' + id).addEventListener('change', filter); });
    $('#fq').addEventListener('input', filter);
    filter();
  }

  /* ---------- 详情页（与 functions/_lib/render.js 结构一致） ---------- */
  function detailHTML(e) {
    var month = e.month || (e.patch_level || '').slice(0, 7);
    function row(zh, en, val) { return '<div class="kv-i"><dt>' + bi(zh, en) + '</dt><dd>' + val + '</dd></div>'; }
    function link(u) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(u) + '</a>'; }
    var vers = (e.affected_versions || []).map(function (x) { return '<span class="chip">' + esc(x) + '</span>'; }).join(' ') || '—';
    var cvss = e.cvss == null ? '—' : '<span class="badge ' + sevCls(scoreSev(e.cvss)) + '">' + Number(e.cvss).toFixed(1) + '</span> <span class="mono wrap-any">' + esc(e.cvss_vector) + '</span>';
    var cwe = e.cwe ? '<a href="https://cwe.mitre.org/data/definitions/' + esc(e.cwe.replace('CWE-', '')) + '.html" target="_blank" rel="noopener noreferrer">' + esc(e.cwe) + '</a>' : '—';
    var zhDesc = e.desc_zh ? esc(e.desc_zh) : esc(e.desc_en || '—') + ' <span class="badge pending">' + I.D.zh.pending + '</span>';
    var enDesc = esc(e.desc_en || '—') + (e.desc_zh ? '' : '');
    var refs = (e.references || []).map(function (r) { return '<li><span class="chip">' + esc(r.type) + '</span> ' + link(r.url) + '</li>'; }).join('') || '<li>—</li>';
    var first = (e.references || [])[0];
    var ext = (e.osv_url ? '<a class="btn ghost" href="' + esc(e.osv_url) + '" target="_blank" rel="noopener noreferrer">OSV</a> ' : '') +
      '<a class="btn ghost" href="' + esc(e.nvd_url) + '" target="_blank" rel="noopener noreferrer">NVD</a> ' +
      (first ? '<a class="btn ghost" href="' + esc(first.url) + '" target="_blank" rel="noopener noreferrer">' + bi('来源公告', 'Bulletin') + '</a>' : '');
    return '<section class="entry ' + sevCls(e.severity) + '"><dl class="kv">' +
      row('严重等级', 'Severity', sevBadge(e.severity, e.severity_zh)) + row('CVSS', 'CVSS', cvss) + row('CWE', 'CWE', cwe) +
      row('组件', 'Component', bi(e.component_zh || e.component, e.component || '—') + (e.subcomponent ? ' <span class="muted">' + esc(e.subcomponent) + '</span>' : '')) +
      row('类型', 'Type', bi(e.type_zh || e.type || '—', e.type || '—')) + row('影响版本', 'Affected versions', vers) +
      row('修复补丁级别', 'Fixed in patch level', '<span class="mono">' + esc(e.patch_level) + '</span>') +
      row('所属月份', 'Bulletin month', '<a href="/cve/month?month=' + esc(month) + '">' + esc(month) + '</a>') +
      row('Bug 编号', 'Bug ID', '<span class="mono">' + esc(e.asb_id || '—') + '</span>') + '</dl>' +
      '<h2>' + bi('漏洞描述', 'Description') + '</h2><div class="desc"><span class="zh">' + zhDesc + '</span><span class="en">' + enDesc + '</span></div>' +
      '<h2>' + bi('参考链接', 'References') + '</h2><ul class="refs">' + refs + '</ul>' +
      '<h2>' + bi('外部链接', 'External links') + '</h2><p class="actions">' + ext + '</p></section>';
  }
  function pageCve() {
    var v = $('#view');
    if (v.getAttribute('data-ssr')) { // /cve/CVE-....html 已由 Functions 渲染
      var id0 = ($('h1', v) || {}).textContent;
      if (id0) setTitle(id0 + ' | Android CVE', id0 + ' | Android CVE');
      return;
    }
    var qs = new URLSearchParams(location.search);
    var id = (qs.get('cve') || '').toUpperCase(), month = qs.get('month') || '';
    if (!/^CVE-\d{4}-\d{4,}$/.test(id)) { notFound(v); return; }
    v.innerHTML = '<p class="muted">' + tt('loading') + '</p>';
    getJSON('/api/cve?cve=' + id).then(function (j) { return j.entries; }).catch(function () {
      if (!/^\d{4}-\d{2}$/.test(month)) throw new Error('nf');
      return getJSON('/data/' + month + '.json').then(function (d) {
        var es = d.cves.filter(function (e) { return e.cve === id; }).map(function (e) { e.month = d.month; return e; });
        if (!es.length) { var er = new Error('nf'); er.status = 404; throw er; }
        return es;
      });
    }).then(function (es) {
      setTitle(id + ' | Android CVE', id + ' | Android CVE');
      var link = document.createElement('link'); link.rel = 'canonical'; link.href = location.origin + '/cve/' + id + '.html'; document.head.appendChild(link);
      v.innerHTML = '<article class="detail"><p class="crumb"><a href="/cve/month?month=' + esc(es[0].month) + '">' + tt('d_back') + ' ' + esc(es[0].month) + '</a></p>' +
        '<header class="d-head"><h1 class="mono">' + esc(id) + '</h1></header>' + es.map(detailHTML).join('') + '</article>';
      I.apply(I.get());
    }).catch(function (e) { if (e.message === 'nf' || e.status === 404) notFound(v); else v.innerHTML = '<p>' + tt('load_fail') + '</p>'; });
  }

  function start() {
    initShell();
    if (page === 'home') pageHome();
    else if (page === 'month') pageMonth();
    else if (page === 'cve') pageCve();
    I.apply(I.get());
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
