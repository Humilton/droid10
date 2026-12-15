import { json, readJson, getToken, getSessionUser, serverError } from '../_lib/util.js';

// hub 版关卡同步：与原游戏站 /api/progress 同一份契约，shared/progress.js 不用改、
// 游戏代码不用改，后端换成 droid10-db，会话走本站 Cookie。
// progress.js 的同源 fetch 默认带 Cookie；它要求 localStorage 里有
// playmini_session_token 才发请求，hub 版 auth.js 会在已登录时写一个 'hub'
// 标记（见 public/auth.js）——服务端认 Cookie，不认这个标记。
// POST { game_slug, level } — 只有 level 大于已存 max_level 才更新，低的不覆盖高的。
// GET ?game_slug=slug — 返回该游戏 max_level（没玩过为 0）。
// GET（无参数）— 返回整张表 { game_slug: max_level }。
// 未登录一律 401，什么都不写。旧账号数据不迁移：只存本站新注册账号的进度。
const SLUGS = ['snake', '2048', 'minesweeper', 'memory-match', 'breakout', 'block-drop', 'connect-four', 'sliding-puzzle', 'whack-a-mole', 'word-guessing', 'simon', 'pong', 'sudoku', 'tic-tac-toe', 'reversi', 'blackjack', 'gomoku', 'checkers', 'lights-out', 'flappy-bird', 'frogger', 'asteroids', 'match-3', 'space-invaders', 'pac-man', 'wordle', 'bubble-shooter', 'sokoban', 'tower-defense', 'zombie-shooter', 'rope-cut', 'fishing', 'lantern-ferry', 'balloon-shooter', 'farm-racing', 'three-cups', 'star-defense', 'penalty-shootout', 'shooting-gallery', 'farm-rhythm', 'blast-burst'];

export async function onRequestPost({ request, env }) {
  try {
    const user = await getSessionUser(env, getToken(request));
    if (!user) return json({ ok: false, error: '未登录' }, 401);
    const body = await readJson(request);
    if (!body) return json({ ok: false, error: '请求格式不正确' }, 400);
    const { game_slug, level } = body;
    if (!SLUGS.includes(game_slug) || !Number.isInteger(level) || level < 1 || level > 9999) {
      return json({ ok: false, error: '游戏或关卡不正确' }, 400);
    }
    const now = Date.now();
    await env.DB.prepare(
      'INSERT INTO game_progress (user_id, game_slug, max_level, updated_at) VALUES (?1, ?2, ?3, ?4) ' +
      'ON CONFLICT(user_id, game_slug) DO UPDATE SET max_level = excluded.max_level, updated_at = excluded.updated_at ' +
      'WHERE excluded.max_level > game_progress.max_level')
      .bind(user.id, game_slug, level, now).run();
    const row = await env.DB.prepare('SELECT max_level FROM game_progress WHERE user_id = ?1 AND game_slug = ?2')
      .bind(user.id, game_slug).first();
    return json({ ok: true, game_slug, max_level: row ? row.max_level : level });
  } catch (e) { return serverError(e, 'progress'); }
}

export async function onRequestGet({ request, env }) {
  try {
    const user = await getSessionUser(env, getToken(request));
    if (!user) return json({ ok: false, error: '未登录' }, 401);
    const slug = new URL(request.url).searchParams.get('game_slug');
    if (slug) {
      if (!SLUGS.includes(slug)) return json({ ok: false, error: '游戏不正确' }, 400);
      const row = await env.DB.prepare('SELECT max_level FROM game_progress WHERE user_id = ?1 AND game_slug = ?2')
        .bind(user.id, slug).first();
      return json({ ok: true, game_slug: slug, max_level: row ? row.max_level : 0 });
    }
    const rows = await env.DB.prepare('SELECT game_slug, max_level FROM game_progress WHERE user_id = ?1')
      .bind(user.id).all();
    const progress = {};
    for (const r of (rows.results || [])) progress[r.game_slug] = r.max_level;
    return json({ ok: true, progress });
  } catch (e) { return serverError(e, 'progress'); }
}
