import { sha256Hex, json } from '../_utils.js';

export async function onRequestPost(context) {
  const { env, request } = context;
  let body;
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: 'Yanlis sorgu formati.' }, 400); }

  const username = (body.username || '').trim().toLowerCase();
  const password = body.password || '';

  const rec = await env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(username).first();
  if (!rec) return json({ ok: false, error: 'Bele istifadeci tapilmadi.' }, 404);

  const hash = await sha256Hex(rec.salt + password);
  if (hash !== rec.password_hash) return json({ ok: false, error: 'Sifre yanlisdir.' }, 401);

  if (rec.status === 'pending') return json({ ok: false, error: 'Hesabiniz hele admin tesdiqini gozleyir.', pending: true }, 403);
  if (rec.status === 'denied') return json({ ok: false, error: 'Bu hesaba giris redd edilib.', denied: true }, 403);

  return json({ ok: true, username: rec.username });
}
