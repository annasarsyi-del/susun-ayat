// Utilitas bersama untuk Cloudflare Pages Functions (tanpa dependensi).
// File ini tidak mengekspor onRequest*, jadi tidak menjadi route.

const enc = new TextEncoder();
const dec = new TextDecoder();

export const SESSION_COOKIE = "sa_session";
export const SESSION_TTL = 60 * 60 * 24 * 30; // 30 hari

/* ---------- base64url ---------- */
export function b64uEncode(input) {
  const bytes = typeof input === "string" ? enc.encode(input) : new Uint8Array(input);
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function b64uDecode(str) {
  str = str.replace(/-/g, "+").replace(/_/g, "/");
  while (str.length % 4) str += "=";
  const bin = atob(str);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/* ---------- respons ---------- */
export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });
}

/* ---------- verifikasi Google ID token (RS256) ---------- */
const JWKS_URL = "https://www.googleapis.com/oauth2/v3/certs";

export async function verifyGoogleIdToken(token, clientId) {
  const parts = String(token || "").split(".");
  if (parts.length !== 3) throw new Error("Token tidak valid");
  const header = JSON.parse(dec.decode(b64uDecode(parts[0])));
  const payload = JSON.parse(dec.decode(b64uDecode(parts[1])));
  if (header.alg !== "RS256") throw new Error("Algoritma tidak didukung");

  const res = await fetch(JWKS_URL, { cf: { cacheTtl: 3600, cacheEverything: true } });
  if (!res.ok) throw new Error("Gagal mengambil kunci Google");
  const { keys } = await res.json();
  const jwk = keys.find(k => k.kid === header.kid);
  if (!jwk) throw new Error("Kunci tidak ditemukan");

  const key = await crypto.subtle.importKey(
    "jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5", key, b64uDecode(parts[2]), enc.encode(parts[0] + "." + parts[1]));
  if (!ok) throw new Error("Tanda tangan tidak valid");

  const now = Math.floor(Date.now() / 1000);
  if (!["accounts.google.com", "https://accounts.google.com"].includes(payload.iss)) throw new Error("Issuer salah");
  if (payload.aud !== clientId) throw new Error("Audience salah");
  if (!payload.exp || payload.exp < now - 30) throw new Error("Token kedaluwarsa");
  if (!payload.sub) throw new Error("Token tanpa sub");
  return payload;
}

/* ---------- sesi (cookie bertanda tangan HMAC) ---------- */
async function hmacKey(secret) {
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}
export async function signSession(user, secret) {
  const body = b64uEncode(JSON.stringify({ ...user, exp: Math.floor(Date.now() / 1000) + SESSION_TTL }));
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(secret), enc.encode(body));
  return body + "." + b64uEncode(sig);
}
export async function readSession(request, secret) {
  if (!secret) return null;
  const cookie = request.headers.get("Cookie") || "";
  const m = cookie.match(new RegExp("(?:^|;\\s*)" + SESSION_COOKIE + "=([^;]+)"));
  if (!m) return null;
  const [body, sig] = m[1].split(".");
  if (!body || !sig) return null;
  try {
    const ok = await crypto.subtle.verify("HMAC", await hmacKey(secret), b64uDecode(sig), enc.encode(body));
    if (!ok) return null;
    const data = JSON.parse(dec.decode(b64uDecode(body)));
    if (!data.exp || data.exp < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch { return null; }
}
export function sessionCookie(value, request, maxAge = SESSION_TTL) {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

/* ---------- proteksi CSRF sederhana: Origin harus sama untuk request yang mengubah data ---------- */
export function sameOriginOk(request) {
  const origin = request.headers.get("Origin");
  return !origin || origin === new URL(request.url).origin;
}

/* ---------- konfigurasi ---------- */
export function getClientId(env) {
  const id = (env.GOOGLE_CLIENT_ID || "").trim();
  return id && !id.startsWith("GANTI") ? id : "";
}

/* ---------- penggabungan progres (dipakai server & klien) ---------- */
export function sanitizeSave(s) {
  const out = { xp: 0, streak: 0, lastDay: null, done: {} };
  if (!s || typeof s !== "object") return out;
  out.xp = Math.max(0, Math.min(1e7, Math.floor(Number(s.xp) || 0)));
  out.streak = Math.max(0, Math.min(36500, Math.floor(Number(s.streak) || 0)));
  out.lastDay = /^\d{4}-\d{2}-\d{2}$/.test(s.lastDay || "") ? s.lastDay : null;
  if (s.done && typeof s.done === "object") {
    for (const [k, v] of Object.entries(s.done)) {
      if (!/^\d{1,3}(-\d{1,2})?$/.test(k)) continue;
      const stars = Math.max(1, Math.min(3, Math.floor(Number(v && v.stars) || 1)));
      out.done[k] = { stars };
    }
  }
  return out;
}
export function mergeSaves(a, b) {
  a = sanitizeSave(a); b = sanitizeSave(b);
  const done = { ...a.done };
  for (const [k, v] of Object.entries(b.done)) done[k] = { stars: Math.max(v.stars, done[k]?.stars || 0) };
  let streak, lastDay;
  if ((a.lastDay || "") === (b.lastDay || "")) { lastDay = a.lastDay; streak = Math.max(a.streak, b.streak); }
  else if ((a.lastDay || "") > (b.lastDay || "")) { lastDay = a.lastDay; streak = a.streak; }
  else { lastDay = b.lastDay; streak = b.streak; }
  return { xp: Math.max(a.xp, b.xp), streak, lastDay, done };
}
