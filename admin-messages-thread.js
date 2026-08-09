import { json, verifyAdmin } from '../_utils.js';

export async function onRequestPost(context) {
  const { env, request } = context;
  let body;
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: 'Yanlis sorgu formati.' }, 400); }

  const ok = await verifyAdmin(env, body.adminPassword);
  if (!ok) return json({ ok: false, error: 'Admin sifresi yanlisdir.' }, 401);

  const username = (body.username || '').trim().toLowerCase();
  if (!username) return json({ ok: false, error: 'Istifadeci adi lazimdir.' }, 400);

  const { results } = await env.DB.prepare(
    'SELECT id, sender, body, created_at FROM messages WHERE username = ? ORDER BY created_at ASC'
  ).bind(username).all();

  await env.DB.prepare(
    'UPDATE messages SET read_by_admin = 1 WHERE username = ? AND sender = ?'
  ).bind(username, 'user').run();

  return json({ ok: true, messages: results });
}
