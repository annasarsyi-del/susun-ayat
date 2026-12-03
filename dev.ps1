# Jalankan lokal dengan backend (login + KV simulasi lokal) di http://localhost:8788
# Prasyarat: Node.js, dan file .dev.vars (salin dari .dev.vars.example lalu isi)
Set-Location $PSScriptRoot
if (-not (Test-Path .dev.vars)) { Copy-Item .dev.vars.example .dev.vars; Write-Host "File .dev.vars dibuat. Isi dulu GOOGLE_CLIENT_ID & SESSION_SECRET lalu jalankan ulang." -ForegroundColor Yellow; notepad .dev.vars; exit }
npx --yes wrangler@latest pages dev public --kv PROGRESS --port 8788
