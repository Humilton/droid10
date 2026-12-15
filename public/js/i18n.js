// 双语：默认中文，localStorage 持久化。所有界面文案同时输出 zh / en 两个 span，由 CSS 按 html[data-lang] 显示，
// 切换语言不需要重新渲染。
(function () {
  'use strict';
  var KEY = 'cve_lang';
  var D = {
    zh: {
      brand_sub: 'Android 漏洞库', nav_home: '首页', nav_games: '游戏', nav_tools: '工具', nav_cve: '漏洞库', nav_login: '登录',
      nav_years: '按年份浏览', nav_search: '全站搜索',
      nav_json: 'JSON 数据', nav_status: '同步状态', foot: '数据来自 Android Security Bulletin、OSV、NVD',
      menu: '打开导航', lang: '语言',
      hero_title: 'Android 已知漏洞库', hero_sub: '2015 年 8 月至今的每月安全公告，按年展开，点开补丁看细节。',
      st_months: '个月份', st_cves: '条 CVE', st_updated: '数据更新于',
      search_title: '全站搜索', search_ph: '输入 CVE 编号、组件或关键词（英文描述）', search_btn: '搜索',
      search_empty: '没有找到匹配的漏洞', search_empty_d: '换一个关键词，或回到年份列表按月浏览。',
      search_fail: '全站搜索需要线上 D1 后端，当前不可用。', search_min: '至少输入 2 个字符',
      years_title: '按年份浏览', m_count: '条漏洞', published: '发布日', updated: '更新于',
      patch_levels: '补丁级别', source: '来源', col_month: '月份', col_total: '总数', col_updated: '更新时间',
      empty_title: '还没有数据', empty_d: '数据库还是空的。先运行 tools/scraper.py 抓取公告并重新部署，详见 README。',
      nf_title: '没有找到', nf_d: '这个月份或 CVE 不存在。', back_home: '回到首页',
      f_sev: '严重等级', f_comp: '组件', f_type: '类型', f_q: '搜索', f_q_ph: 'CVE 编号 / 关键词', f_all: '全部',
      shown: '显示', of: '/', load_more: '显示更多', no_match: '没有符合筛选条件的漏洞', no_match_d: '放宽筛选条件试试。',
      Critical: '严重', High: '高危', Medium: '中危', Low: '低危',
      loading: '加载中…', load_fail: '加载失败，请稍后重试',
      d_back: '返回月份', pending: '中文待完善', pending_note: '暂无中文，显示英文原文',
      summary: '本月概览', stats: '严重等级分布',
    },
    en: {
      brand_sub: 'Android vulnerability database', nav_home: 'Home', nav_games: 'Games', nav_tools: 'Tools', nav_cve: 'CVE', nav_login: 'Sign in',
      nav_years: 'Browse by year', nav_search: 'Search all',
      nav_json: 'JSON data', nav_status: 'Sync status', foot: 'Data from Android Security Bulletin, OSV and NVD',
      menu: 'Open navigation', lang: 'Language',
      hero_title: 'Known Android vulnerabilities', hero_sub: 'Monthly security bulletins since August 2015. Open a year, then a patch, for the details.',
      st_months: 'months', st_cves: 'CVEs', st_updated: 'Data updated',
      search_title: 'Search all', search_ph: 'CVE ID, component or keyword (English description)', search_btn: 'Search',
      search_empty: 'No matching vulnerabilities', search_empty_d: 'Try another keyword, or browse by year.',
      search_fail: 'Site-wide search needs the live D1 backend, which is unavailable right now.', search_min: 'Enter at least 2 characters',
      years_title: 'Browse by year', m_count: 'CVEs', published: 'Published', updated: 'Updated',
      patch_levels: 'Patch levels', source: 'Source', col_month: 'Month', col_total: 'Total', col_updated: 'Updated',
      empty_title: 'No data yet', empty_d: 'The database is empty. Run tools/scraper.py to fetch the bulletins, then redeploy. See the README.',
      nf_title: 'Not found', nf_d: 'This month or CVE does not exist.', back_home: 'Back to home',
      f_sev: 'Severity', f_comp: 'Component', f_type: 'Type', f_q: 'Search', f_q_ph: 'CVE ID / keyword', f_all: 'All',
      shown: 'Showing', of: 'of', load_more: 'Show more', no_match: 'No vulnerabilities match these filters', no_match_d: 'Try loosening the filters.',
      Critical: 'Critical', High: 'High', Medium: 'Medium', Low: 'Low',
      loading: 'Loading…', load_fail: 'Failed to load. Please try again later.',
      d_back: 'Back to month', pending: 'Chinese pending', pending_note: 'No Chinese yet, showing the English original',
      summary: 'Month summary', stats: 'Severity breakdown',
    },
  };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function bi(zh, en) { return '<span class="zh">' + esc(zh) + '</span><span class="en">' + esc(en) + '</span>'; }
  function tt(k) { return bi(D.zh[k] != null ? D.zh[k] : k, D.en[k] != null ? D.en[k] : k); }
  function get() {
    try {
      var q = new URLSearchParams(location.search).get('lang');
      if (q === 'zh' || q === 'en') return q;
      /* 跟主站走：主站（droid10）用 droid10_lang，游戏站用 playmini_lang；
         都没有时用本站自己的 cve_lang，再没有按浏览器语言，最后默认中文。 */
      var m = localStorage.getItem('droid10_lang'); if (m === 'zh' || m === 'en') return m;
      var g = localStorage.getItem('playmini_lang'); if (g === 'zh' || g === 'en') return g;
      var v = localStorage.getItem(KEY); if (v === 'zh' || v === 'en') return v;
      var nav = (navigator.language || 'zh').toLowerCase();
      return nav.indexOf('zh') === 0 ? 'zh' : 'en';
    } catch (e) { /* 隐私模式 */ }
    return 'zh';
  }
  function t(k) { return (D[get()] || D.zh)[k] || k; }
  function apply(l) {
    var h = document.documentElement;
    h.setAttribute('data-lang', l);
    h.lang = l === 'zh' ? 'zh-CN' : 'en';
    if (!document.body) return;
    [].forEach.call(document.querySelectorAll('[data-ph]'), function (n) { n.placeholder = D[l][n.getAttribute('data-ph')] || ''; });
    [].forEach.call(document.querySelectorAll('option[data-zh]'), function (o) { o.textContent = o.getAttribute(l === 'zh' ? 'data-zh' : 'data-en'); });
    [].forEach.call(document.querySelectorAll('[data-aria]'), function (n) { n.setAttribute('aria-label', D[l][n.getAttribute('data-aria')] || ''); });
    [].forEach.call(document.querySelectorAll('[data-set-lang]'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-set-lang') === l ? 'true' : 'false');
    });
    var tz = document.documentElement.getAttribute('data-title-zh'), te = document.documentElement.getAttribute('data-title-en');
    if (tz && te) document.title = l === 'zh' ? tz : te;
  }
  function set(l) {
    /* 在本站切换语言时也写回 droid10_lang：经主站代理访问时与主站同源，切换能同步回主站。 */
    try { localStorage.setItem(KEY, l); localStorage.setItem('droid10_lang', l); } catch (e) { /* 忽略 */ }
    apply(l);
    document.dispatchEvent(new CustomEvent('langchange', { detail: l }));
  }
  document.documentElement.setAttribute('data-lang', get()); // 尽早设置，避免闪烁
  window.I18N = { D: D, esc: esc, bi: bi, tt: tt, t: t, get: get, set: set, apply: apply };
})();
