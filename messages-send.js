import { json, verifyUserAnyStatus } from '../_utils.js';

export async function onRequestPost(context) {
  const { env, request } = context;
  let body;
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: 'Yanlis sorgu formati.' }, 400); }

  const rec = await verifyUserAnyStatus(env, body.username, body.password);
  if (!rec) return json({ ok: false, error: 'Istifadeci adi ve ya sifre yanlisdir.' }, 401);

  const text = (body.body || '').trim().slice(0, 2000);
  if (!text) return json({ ok: false, error: 'Bos mesaj gonderile bilmez.' }, 400);

  await env.DB.prepare(
    'INSERT INTO messages (username, sender, body, created_at, read_by_admin, read_by_user) VALUES (?, ?, ?, ?, 0, 1)'
  ).bind(rec.username, 'user', text, Date.now()).run();

  return json({ ok: true });
}
