import { json, readSession, sessionCookie, sameOriginOk } from "../_lib/auth.js";

// GET /api/me → data pengguna yang sedang login (atau null)
export async function onRequestGet({ request, env }) {
  const s = await readSession(request, env.SESSION_SECRET);
  return json({ user: s ? { email: s.email, name: s.name, picture: s.picture } : null });
}

// POST /api/me → logout (hapus cookie)
export async function onRequestPost({ request }) {
  if (!sameOriginOk(request)) return json({ error: "Origin tidak diizinkan" }, 403);
  return json({ ok: true }, 200, { "Set-Cookie": sessionCookie("", request, 0) });
}
