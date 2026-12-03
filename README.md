# Susun Ayat – Game Susun Kata Al-Qur'an

Frontend statis (HTML/CSS/JS) di `public/` + backend kecil Cloudflare Pages Functions di `functions/`
untuk **login Google** dan **menyimpan progres per akun** (Cloudflare KV).

```
public/            → situs (index.html, app.js, style.css, sw.js, manifest, ...)
functions/api/     → /api/config, /api/login, /api/me, /api/progress
functions/_lib/    → verifikasi Google ID token, sesi cookie, merge progres
wrangler.jsonc     → konfigurasi Pages (KV + variabel)
```

> Tanpa konfigurasi login, game tetap jalan normal dan progres disimpan di browser (localStorage). Tombol "Masuk" hanya muncul bila backend sudah dikonfigurasi.

## Cara kerja login
1. Tombol **Masuk dengan Google** (Google Identity Services) menghasilkan ID token.
2. `POST /api/login` memverifikasi tanda tangan token (RS256, kunci publik Google), `aud`, `iss`, `exp`, lalu membuat **cookie sesi HttpOnly** bertanda tangan HMAC (30 hari).
3. Progres (XP, streak, bintang) disimpan di KV dengan kunci `u:<google-sub>`. Setiap selesai pelajaran progres dikirim otomatis (`PUT /api/progress`) dan **digabung** dengan data akun (bintang tertinggi, XP tertinggi, streak terbaru), jadi aman dimainkan di banyak perangkat.
4. Saat **Keluar**, data di perangkat dihapus supaya tidak tercampur dengan akun lain.

## Setup otomatis (disarankan, Windows)
Prasyarat: Node.js (`winget install OpenJS.NodeJS.LTS`), akun Cloudflare, akun Google.

```
powershell -ExecutionPolicy Bypass -File .\setup-cloudflare.ps1
```
Skrip akan menanyakan nama proyek & Google Client ID, login ke Cloudflare, membuat KV, menulis `wrangler.jsonc`,
membuat `SESSION_SECRET` acak, lalu men-deploy. Uji lokal: `.\dev.ps1`.
Langkah manual (jika tidak memakai skrip) ada di bawah.

## Setup manual (sekali saja)

### 1. Buat Google OAuth Client ID
1. https://console.cloud.google.com → **APIs & Services** → **OAuth consent screen** (External, isi nama aplikasi & email).
2. **Credentials** → **Create credentials** → **OAuth client ID** → tipe **Web application**.
3. **Authorized JavaScript origins**: tambahkan `https://NAMA-PROYEK.pages.dev` (dan domain sendiri bila ada; untuk uji lokal `http://localhost:8788`).
4. Salin **Client ID** (`xxxx.apps.googleusercontent.com`). *(Client secret tidak diperlukan.)*

### 2. Buat KV namespace
```
npm i -g wrangler
wrangler login
wrangler kv namespace create PROGRESS
```
Salin `id` yang muncul.

### 3. Isi `wrangler.jsonc`
Ganti `GANTI_DENGAN_ID_KV` dengan id KV dan `GANTI_DENGAN_CLIENT_ID...` dengan Client ID.

### 4. Buat project Pages & set secret
```
wrangler pages project create susun-ayat --production-branch main
wrangler pages secret put SESSION_SECRET --project-name susun-ayat
```
Untuk `SESSION_SECRET`, isi string acak panjang (mis. hasil `openssl rand -base64 48` atau `[Convert]::ToBase64String((1..48|%{Get-Random -Max 256}))` di PowerShell).

### 5. Deploy
```
wrangler pages deploy public --project-name susun-ayat
```
(Jalankan dari folder proyek ini agar folder `functions/` ikut ter-deploy.)

> Deploy lewat drag & drop dashboard **tidak** menyertakan `functions/`. Untuk fitur login gunakan Wrangler CLI atau koneksi Git
> (build output directory: `public`; lalu set binding KV `PROGRESS`, variabel `GOOGLE_CLIENT_ID`, dan secret `SESSION_SECRET` di Settings → Bindings / Variables bila tidak memakai `wrangler.jsonc`).

## Uji lokal
```
copy .dev.vars.example .dev.vars     # lalu isi nilainya
wrangler pages dev public --kv PROGRESS --port 8788
```
Buka http://localhost:8788 (pastikan `http://localhost:8788` ada di Authorized JavaScript origins).

## Catatan
- Data yang disimpan: nama, email, foto (hanya di cookie sesi) dan progres game (di KV).
- Ayat: api.quran.com · Audio per kata: audio.qurancdn.com · Murattal: everyayah.com (Mishary Alafasy).
- Setelah mengubah file `public/`, naikkan `VERSION` di `public/sw.js` agar cache pengguna diperbarui.
