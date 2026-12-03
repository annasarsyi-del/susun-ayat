import { json, getClientId, verifyGoogleIdToken, signSession, sessionCookie, sameOriginOk } from "../_lib/auth.js";

// POST /api/login {credential} → verifikasi Google ID token, set cookie sesi
export async function onRequestPost({ request, env }) {
  const clientId = getClientId(env);
  if (!clientId || !env.SESSION_SECRET) return json({ error: "Login belum dikonfigurasi" }, 503);
  if (!sameOriginOk(request)) return json({ error: "Origin tidak diizinkan" }, 403);

  let body;
  try { body = await request.json(); } catch { return json({ error: "Body tidak valid" }, 400); }

  let payload;
  try { payload = await verifyGoogleIdToken(body.credential, clientId); }
  catch (e) { return json({ error: "Verifikasi Google gagal: " + e.message }, 401); }

  const user = {
    sub: payload.sub,
    email: payload.email || "",
    name: payload.name || payload.email || "Pengguna",
    picture: payload.picture || "",
  };
  const cookie = await signSession(user, env.SESSION_SECRET);
  return json({ user: { email: user.email, name: user.name, picture: user.picture } }, 200,
    { "Set-Cookie": sessionCookie(cookie, request) });
}
