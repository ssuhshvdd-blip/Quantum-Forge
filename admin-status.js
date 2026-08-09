import { json } from '../_utils.js';

export async function onRequestGet(context) {
  const { env } = context;
  const row = await env.DB.prepare('SELECT id FROM admin_config WHERE id = 1').first();
  return json({ configured: !!row });
}
