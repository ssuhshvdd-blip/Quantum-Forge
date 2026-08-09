// Butun /functions/api/*.js fayllari tarafindan istifade olunan
// paylasilan komekci funksiyalar. Cloudflare Pages Functions "_" ile
// baslayan fayllari route kimi qeyde almir, yalniz import ucun istifade edir.

export async function sha256Hex(str) {
  const enc = new TextEncoder().encode(str);
  const buf = await crypto.subtle.digest('SHA-256', enc);
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

export function randomSalt() {
  const arr = new Uint8Array(16);
  crypto.getRandomValues(arr);
  return [...arr].map(b => b.toString(16).padStart(2, '0')).join('');
}

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' }
  });
}

export async function verifyAdmin(env, password) {
  const cfg = await env.DB.prepare('SELECT * FROM admin_config WHERE id = 1').first();
  if (!cfg) return false;
  const hash = await sha256Hex(cfg.salt + (password || ''));
  return hash === cfg.password_hash;
}

// Mesajlasma ucun: istifadecinin username+password-u duz olmalidir, AMMA
// status (pending/approved/denied) yoxlanmir — tesdiqlenmemis ve ya redd
// edilmis istifadeci de admin-e mesaj yaza bilsin deye.
export async function verifyUserAnyStatus(env, username, password) {
  const rec = await env.DB.prepare('SELECT * FROM users WHERE username = ?').bind((username || '').trim().toLowerCase()).first();
  if (!rec) return null;
  const hash = await sha256Hex(rec.salt + (password || ''));
  if (hash !== rec.password_hash) return null;
  return rec;
}
