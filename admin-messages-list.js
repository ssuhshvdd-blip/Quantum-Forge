import { json, verifyAdmin } from '../_utils.js';

export async function onRequestPost(context) {
  const { env, request } = context;
  let body;
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: 'Yanlis sorgu formati.' }, 400); }

  const ok = await verifyAdmin(env, body.adminPassword);
  if (!ok) return json({ ok: false, error: 'Admin sifresi yanlisdir.' }, 401);

  const { results } = await env.DB.prepare(`
    SELECT
      username,
      MAX(created_at) AS last_at,
      SUM(CASE WHEN sender = 'user' AND read_by_admin = 0 THEN 1 ELSE 0 END) AS unread
    FROM messages
    GROUP BY username
    ORDER BY last_at DESC
  `).all();

  return json({ ok: true, threads: results });
}
