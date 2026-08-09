import { json, verifyAdmin } from '../_utils.js';

export async function onRequestPost(context) {
  const { env, request } = context;
  let body;
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: 'Yanlis sorgu formati.' }, 400); }

  const ok = await verifyAdmin(env, body.adminPassword);
  if (!ok) return json({ ok: false, error: 'Admin sifresi yanlisdir.' }, 401);

  const { username, status } = body;
  if (!username || !['approved', 'denied'].includes(status)) {
    return json({ ok: false, error: 'Yanlis parametr.' }, 400);
  }

  await env.DB.prepare('UPDATE users SET status = ?, decided_at = ? WHERE username = ?')
    .bind(status, Date.now(), username).run();

  return json({ ok: true });
}
