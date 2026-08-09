import { sha256Hex, randomSalt, json } from '../_utils.js';

export async function onRequestPost(context) {
  const { env, request } = context;
  let body;
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: 'Yanlis sorgu formati.' }, 400); }

  const password = body.password || '';
  const existing = await env.DB.prepare('SELECT * FROM admin_config WHERE id = 1').first();

  if (!existing) {
    // ilk qurulum: bu sifre admin sifresi kimi tey olunur
    if (password.length < 4) {
      return json({ ok: false, error: 'Ilk qurulum: admin sifresi en az 4 simvol olmalidir.' }, 400);
    }
    const salt = randomSalt();
    const passwordHash = await sha256Hex(salt + password);
    await env.DB.prepare(
      'INSERT INTO admin_config (id, salt, password_hash, created_at) VALUES (1, ?, ?, ?)'
    ).bind(salt, passwordHash, Date.now()).run();
    return json({ ok: true, bootstrapped: true });
  }

  const hash = await sha256Hex(existing.salt + password);
  if (hash !== existing.password_hash) {
    return json({ ok: false, error: 'Admin sifresi yanlisdir.' }, 401);
  }
  return json({ ok: true, bootstrapped: false });
}
