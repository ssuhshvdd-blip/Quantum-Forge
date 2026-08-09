import { sha256Hex, randomSalt, json } from '../_utils.js';

export async function onRequestPost(context) {
  const { env, request } = context;
  let body;
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: 'Yanlis sorgu formati.' }, 400); }

  const username = (body.username || '').trim().toLowerCase();
  const password = body.password || '';

  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    return json({ ok: false, error: 'Istifadeci adi 3-20 simvol, yalniz herf/reqem/_ ola biler.' }, 400);
  }
  if (password.length < 4) {
    return json({ ok: false, error: 'Sifre en az 4 simvol olmalidir.' }, 400);
  }

  const existing = await env.DB.prepare('SELECT username FROM users WHERE username = ?').bind(username).first();
  if (existing) {
    return json({ ok: false, error: 'Bu istifadeci adi artiq movcuddur, basqa ad sec.' }, 409);
  }

  const salt = randomSalt();
  const passwordHash = await sha256Hex(salt + password);

  await env.DB.prepare(
    'INSERT INTO users (username, salt, password_hash, status, requested_at) VALUES (?, ?, ?, ?, ?)'
  ).bind(username, salt, passwordHash, 'pending', Date.now()).run();

  return json({ ok: true });
}
