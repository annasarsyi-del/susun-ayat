import { json, getClientId } from "../_lib/auth.js";

// GET /api/config → memberi tahu klien apakah login Google sudah dikonfigurasi
export async function onRequestGet({ env }) {
  return json({ googleClientId: getClientId(env), enabled: !!(getClientId(env) && env.SESSION_SECRET && env.PROGRESS) });
}
