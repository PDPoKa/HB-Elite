Write-Host "HB Elite Einrichtung startet ..." -ForegroundColor Green

if (-not (Test-Path ".env.local")) {
  Copy-Item ".env.example" ".env.local"
  Write-Host ".env.local wurde erstellt." -ForegroundColor Green
}

npm install

Write-Host ""
Write-Host "Fertig. Starte die App mit: npm run dev" -ForegroundColor Cyan
Write-Host "Danach im Browser: http://localhost:3000" -ForegroundColor Cyan
Write-Host "Passwort: ABI2027" -ForegroundColor Cyan
