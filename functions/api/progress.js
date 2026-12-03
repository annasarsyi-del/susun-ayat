import { json, readSession, sameOriginOk, sanitizeSave, mergeSaves } from "../_lib/auth.js";

const keyOf = sub => "u:" + sub;

// GET /api/progress → progres milik pengguna yang login
export async function onRequestGet({ request, env }) {
  const s = await readSession(request, env.SESSION_SECRET);
  if (!s) return json({ error: "Belum masuk" }, 401);
  if (!env.PROGRESS) return json({ error: "Penyimpanan belum dikonfigurasi" }, 503);
  const raw = await env.PROGRESS.get(keyOf(s.sub), "json");
  return json({ save: sanitizeSave(raw) });
}

// PUT /api/progress {save} → gabungkan dengan data tersimpan lalu simpan
export async function onRequestPut({ request, env }) {
  const s = await readSession(request, env.SESSION_SECRET);
  if (!s) return json({ error: "Belum masuk" }, 401);
  if (!env.PROGRESS) return json({ error: "Penyimpanan belum dikonfigurasi" }, 503);
  if (!sameOriginOk(request)) return json({ error: "Origin tidak diizinkan" }, 403);

  const text = await request.text();
  if (text.length > 20000) return json({ error: "Data terlalu besar" }, 413);
  let body;
  try { body = JSON.parse(text); } catch { return json({ error: "Body tidak valid" }, 400); }

  const stored = await env.PROGRESS.get(keyOf(s.sub), "json");
  const merged = mergeSaves(stored, body.save);
  await env.PROGRESS.put(keyOf(s.sub), JSON.stringify({ ...merged, updatedAt: Date.now() }));
  return json({ save: merged });
}
