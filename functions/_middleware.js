// 安卓第十站 Dev hub 中间件（Pages Functions）——自包含版。
// 与生产 hub 不同：本站不代理任何源站，所有内容都由本站自己的
// public/ 静态文件 + 本站 functions/ 提供。游戏（/games/<slug>/、
// /games.json、/shared/*、/images/*）、工具（/tools/*、/devices/*、
// /guides/*、/_next/*）、漏洞库（/cve/*、/css/*、/js/*、/data/*、
// /api/cve、/api/month 等）全部是本地文件/本地函数，不再向旧源站
// 发请求；删除旧源站项目与数据库也不会影响本站。
// 保留行为：
// - www.droid10.com 301 到 https://droid10.com + path（生产；dev 不受影响）。
// - /robots.txt 按域名分流：dev（及 pages.dev 预览）一律 Disallow 不收录；
//   只有 droid10.com / www.droid10.com 才 Allow，并指到本站 sitemap。
// - 裸 /month、/month.html 301 到本站规范地址 /cve/month（绝对 URL，
//   相对路径会让 Response.redirect 抛错导致 500）。
// - 其余路径直接放行（next()）：本站静态文件与 functions/ 处理；
//   无匹配时 Pages 自动返回 public/404.html（HTTP 404）。

export async function onRequest(context) {
  const { request, next } = context;
  const url = new URL(request.url);
  // www.droid10.com 301 到主域名，避免重复收录（生产）；dev 不受影响。
  if (url.hostname === 'www.droid10.com') {
    return Response.redirect('https://droid10.com' + url.pathname + url.search, 301);
  }
  // robots.txt 按域名分流：dev（及 pages.dev 预览）一律 Disallow 不收录；
  // 生产 droid10.com 才 Allow，并指到本站 sitemap。静态 public/robots.txt 是
  // Disallow 的安全默认值，中间件拦截后它不再被直接 serve。
  if (url.pathname === '/robots.txt') {
    const prod = url.hostname === 'droid10.com' || url.hostname === 'www.droid10.com';
    const body = prod
      ? 'User-agent: *\nAllow: /\nSitemap: https://droid10.com/sitemap.xml\n'
      : '# dev.droid10.com is a staging site: do not index.\nUser-agent: *\nDisallow: /\n';
    return new Response(body, { status: 200, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=60' } });
  }
  // 旧详情链接 /cve.html?cve=CVE-... 301 到规范地址 /cve/CVE-....html。
  if (url.pathname === '/cve.html') {
    const id = url.searchParams.get('cve') || '';
    if (/^CVE-\d{4}-\d+$/i.test(id)) {
      return Response.redirect(url.origin + '/cve/' + id.toUpperCase() + '.html', 301);
    }
    return Response.redirect(url.origin + '/cve/', 301);
  }
  // 工具/机型/指南页是 Next.js 构建产物，侧边栏由 React 渲染，不能改产物
  // DOM（注水失败）。注入一个小脚本，在注水后给侧边栏顶部加统一导航
  // （首页/游戏/工具/漏洞库/登录 + 分割线），样式复用产物已有的 nav-link。
  // 漏洞库月份页的旧地址：统一 301 到本站的规范地址 /cve/month。
  // 注意：Response.redirect 必须用绝对 URL，相对路径会抛错导致 500。
  if (url.pathname === '/month.html' || url.pathname === '/month') {
    return Response.redirect(url.origin + '/cve/month' + url.search, 301);
  }
  // P0 匿名测量：所有 HTML 页注入 measure 脚本（只记事件/路径/匿名 ID，
  // 不存 IP 与个人信息）；工具/机型/指南页另加侧边栏统一导航脚本。
  if (!url.pathname.startsWith('/api/')) {
    const res = await next();
    const type = res.headers.get('content-type') || '';
    if (res.ok && type.includes('text/html')) {
      const tools = /^\/(tools|devices|guides)(\/|$)/.test(url.pathname);
      const game = /^\/games\/[^/]+\/?$/.test(url.pathname);
      return new HTMLRewriter()
        .on('link[rel="canonical"]', {
          element(el) {
            const href = el.getAttribute('href') || '';
            if (href === 'https://tool.droid10.com/') el.setAttribute('href', 'https://droid10.com' + url.pathname);
            else if (href.includes('tool.droid10.com')) el.setAttribute('href', href.replace('tool.droid10.com', 'droid10.com'));
          },
        })
        .on('meta[property="og:url"]', {
          element(el) {
            const c = el.getAttribute('content') || '';
            if (c === 'https://tool.droid10.com/') el.setAttribute('content', 'https://droid10.com' + url.pathname);
            else if (c.includes('tool.droid10.com')) el.setAttribute('content', c.replace('tool.droid10.com', 'droid10.com'));
          },
        })
        .on('head', {
          element(el) {
            if (game) el.append('<script src="/static/game-fix.v1.js"></script>', { html: true });
          },
        })
        .on('body', {
          element(el) {
            if (tools) el.append('<script src="/static/side-nav.v3.js" defer></script>', { html: true });
            el.append('<script src="/static/measure.v3.js" defer></script>', { html: true });
          },
        })
        .transform(res);
    }
    return res;
  }
  return next();
}
