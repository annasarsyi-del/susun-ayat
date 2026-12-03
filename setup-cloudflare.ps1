# =====================================================================
#  setup-cloudflare.ps1  –  Setup & deploy "Susun Ayat" ke Cloudflare Pages
#  (login Google + penyimpanan progres per akun)
#  Jalankan dari folder proyek:  powershell -ExecutionPolicy Bypass -File .\setup-cloudflare.ps1
#  Aman dijalankan ulang (idempotent).
# =====================================================================
$ErrorActionPreference = "Continue"
Set-Location $PSScriptRoot

function Step($t)  { Write-Host "`n▶ $t" -ForegroundColor Cyan }
function Ok($t)    { Write-Host "  ✔ $t" -ForegroundColor Green }
function Warn($t)  { Write-Host "  ! $t" -ForegroundColor Yellow }
function Fail($t)  { Write-Host "  ✖ $t" -ForegroundColor Red; exit 1 }

# ---------- 0. Prasyarat ----------
Step "Memeriksa Node.js"
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Fail "Node.js belum terpasang. Pasang dulu:  winget install OpenJS.NodeJS.LTS   (lalu buka terminal BARU dan jalankan ulang skrip ini)"
}
Ok ("Node " + (node -v))
$wr = "npx --yes wrangler@latest"

# ---------- 1. Input ----------
Step "Konfigurasi"
$project = Read-Host "Nama proyek Cloudflare Pages [susun-ayat]"
if (-not $project) { $project = "susun-ayat" }
$project = $project.ToLower() -replace '[^a-z0-9-]', '-'

Write-Host @"

  Buat Google OAuth Client ID dulu (sekali saja):
   1. https://console.cloud.google.com/apis/credentials  →  Create credentials → OAuth client ID → Web application
      (jika diminta, isi dulu "OAuth consent screen": External, nama app, email)
   2. Authorized JavaScript origins, tambahkan:
        https://$project.pages.dev
        http://localhost:8788
   3. Salin Client ID (berakhiran .apps.googleusercontent.com)
"@ -ForegroundColor Gray
$clientId = (Read-Host "Tempel Google Client ID").Trim()
if ($clientId -notmatch '^[0-9A-Za-z\-_.]+\.apps\.googleusercontent\.com$') { Fail "Format Client ID tidak valid." }

# ---------- 2. Login Cloudflare ----------
Step "Login Cloudflare"
Invoke-Expression "$wr whoami" 2>&1 | Out-Host
$who = (Invoke-Expression "$wr whoami" 2>&1 | Out-String)
if ($who -match "not authenticated|You are not authenticated") {
  Invoke-Expression "$wr login"
  if ($LASTEXITCODE -ne 0) { Fail "Login Cloudflare gagal." }
}
Ok "Terautentikasi"

# ---------- 3. KV namespace ----------
Step "Membuat KV namespace PROGRESS"
Push-Location $env:TEMP     # supaya wrangler.jsonc proyek (placeholder) tidak ikut terbaca
$kvId = $null
$list = Invoke-Expression "$wr kv namespace list" 2>$null | Out-String
try {
  $json = $list.Substring($list.IndexOf('[')) | ConvertFrom-Json
  $hit = $json | Where-Object { $_.title -match 'PROGRESS$' } | Select-Object -First 1
  if ($hit) { $kvId = $hit.id; Ok "Memakai KV yang sudah ada ($($hit.title))" }
} catch {}
if (-not $kvId) {
  $out = Invoke-Expression "$wr kv namespace create PROGRESS" 2>&1 | Out-String
  Write-Host $out
  if ($out -match '"?id"?\s*[:=]\s*"([0-9a-fA-F]{32})"') { $kvId = $Matches[1]; Ok "KV dibuat: $kvId" }
}
Pop-Location
if (-not $kvId) { Fail "Tidak bisa mendapatkan ID KV. Buat manual: wrangler kv namespace create PROGRESS, lalu isi id di wrangler.jsonc dan jalankan ulang." }

# ---------- 4. Tulis wrangler.jsonc ----------
Step "Menulis wrangler.jsonc"
$cfg = [ordered]@{
  name                   = $project
  compatibility_date     = "2025-01-01"
  pages_build_output_dir = "./public"
  kv_namespaces          = @(@{ binding = "PROGRESS"; id = $kvId })
  vars                   = @{ GOOGLE_CLIENT_ID = $clientId }
}
[IO.File]::WriteAllText("$PSScriptRoot\wrangler.jsonc", ($cfg | ConvertTo-Json -Depth 5), (New-Object Text.UTF8Encoding $false))
Ok "wrangler.jsonc diperbarui"

# ---------- 5. Project Pages ----------
Step "Membuat project Pages"
$o = Invoke-Expression "$wr pages project create $project --production-branch main" 2>&1 | Out-String
if ($o -match "already exists|8000002") { Warn "Project sudah ada, dilanjutkan" } else { Write-Host $o }

# ---------- 6. SESSION_SECRET ----------
Step "Mengatur SESSION_SECRET"
$marker = Join-Path $PSScriptRoot ".secret-set-$project"
if (Test-Path $marker) {
  Warn "SESSION_SECRET sudah pernah diatur (hapus file $marker untuk membuat ulang; ini akan mengeluarkan semua pengguna)"
} else {
  $bytes = New-Object byte[] 48; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
  $secret = [Convert]::ToBase64String($bytes)
  $secret | npx --yes wrangler@latest pages secret put SESSION_SECRET --project-name $project
  if ($LASTEXITCODE -ne 0) { Fail "Gagal mengatur SESSION_SECRET." }
  Set-Content $marker "ok"
  Ok "SESSION_SECRET diatur"
}

# ---------- 7. Deploy ----------
Step "Deploy"
Invoke-Expression "$wr pages deploy public --project-name $project --branch main --commit-dirty=true"
if ($LASTEXITCODE -ne 0) { Fail "Deploy gagal." }

Write-Host "`n══════════════════════════════════════════════" -ForegroundColor Green
Write-Host "  Selesai!  https://$project.pages.dev" -ForegroundColor Green
Write-Host "══════════════════════════════════════════════" -ForegroundColor Green
Write-Host @"
Cek terakhir:
 • Authorized JavaScript origins di Google Cloud harus memuat  https://$project.pages.dev
   (jika Cloudflare memberi alamat berbeda, tambahkan alamat itu juga)
 • Buka situsnya → tombol "Masuk" muncul di pojok kanan atas → login → selesaikan satu pelajaran → buka di perangkat lain.
"@
