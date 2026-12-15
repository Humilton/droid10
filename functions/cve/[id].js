// /cve/CVE-2026-xxxx.html 服务端渲染；未知 CVE 返回 404
import { cveEntries, notFoundPage } from '../_lib/db.js';
import { detailPage } from '../_lib/render.js';

export async function onRequestGet({ env, params, request }) {
  const id = String(params.id || '').replace(/\.html$/i, '').toUpperCase();
  if (!/^CVE-\d{4}-\d{4,}$/.test(id) || !env.DB) return notFoundPage();
  const entries = await cveEntries(env.DB, id);
  if (!entries.length) return notFoundPage();
  return new Response(detailPage(id, entries, new URL(request.url).origin), {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' },
  });
}
