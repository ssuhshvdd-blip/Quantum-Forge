import { json, verifyAdmin } from '../_utils.js';

export async function onRequestPost(context) {
  const { env, request } = context;
  let body;
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: 'Yanlis sorgu formati.' }, 400); }

  const ok = await verifyAdmin(env, body.adminPassword);
  if (!ok) return json({ ok: false, error: 'Admin sifresi yanlisdir.' }, 401);

  const { results } = await env.DB.prepare(
    'SELECT username, status, requested_at, decided_at FROM users ORDER BY requested_at DESC'
  ).all();

  return json({ ok: true, users: results });
}
