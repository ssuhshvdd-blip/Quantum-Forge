import { json, verifyAdmin } from '../_utils.js';

export async function onRequestPost(context) {
  const { env, request } = context;
  let body;
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: 'Yanlis sorgu formati.' }, 400); }

  const ok = await verifyAdmin(env, body.adminPassword);
  if (!ok) return json({ ok: false, error: 'Admin sifresi yanlisdir.' }, 401);

  const username = (body.username || '').trim().toLowerCase();
  const text = (body.body || '').trim().slice(0, 2000);
  if (!username || !text) return json({ ok: false, error: 'Istifadeci adi ve mesaj metni lazimdir.' }, 400);

  await env.DB.prepare(
    'INSERT INTO messages (username, sender, body, created_at, read_by_admin, read_by_user) VALUES (?, ?, ?, ?, 1, 0)'
  ).bind(username, 'admin', text, Date.now()).run();

  return json({ ok: true });
}
