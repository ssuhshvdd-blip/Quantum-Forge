import { json, verifyUserAnyStatus } from '../_utils.js';

export async function onRequestPost(context) {
  const { env, request } = context;
  let body;
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: 'Yanlis sorgu formati.' }, 400); }

  const rec = await verifyUserAnyStatus(env, body.username, body.password);
  if (!rec) return json({ ok: false, error: 'Istifadeci adi ve ya sifre yanlisdir.' }, 401);

  const { results } = await env.DB.prepare(
    'SELECT id, sender, body, created_at FROM messages WHERE username = ? ORDER BY created_at ASC'
  ).bind(rec.username).all();

  await env.DB.prepare(
    'UPDATE messages SET read_by_user = 1 WHERE username = ? AND sender = ?'
  ).bind(rec.username, 'admin').run();

  return json({ ok: true, messages: results });
}
