Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "   NAGARNETRA: AI-Powered Mobile Urban Intelligence Platform" -ForegroundColor Green
Write-Host "   Smart India Hackathon 2026 | Problem Statement ID: SIH26124" -ForegroundColor Yellow
Write-Host "   Organization: Bharat Electronics Limited (BEL)" -ForegroundColor White
Write-Host "   Team: The Mavericks" -ForegroundColor White
Write-Host "======================================================================" -ForegroundColor Cyan

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "`n[1/2] Starting NagarNetra FastAPI Cloud Backend on port 8000..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$scriptDir\backend'; python run_backend.py"

Start-Sleep -Seconds 3

Write-Host "[2/2] Starting NagarNetra GIS Frontend on port 5173..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$scriptDir\frontend'; npm run dev"

Write-Host "`n======================================================================" -ForegroundColor Green
Write-Host "NagarNetra is running!" -ForegroundColor Green
Write-Host " - Frontend ICCC Dashboard: http://localhost:5173" -ForegroundColor White
Write-Host " - Backend API Docs (Swagger): http://localhost:8000/docs" -ForegroundColor White
Write-Host "======================================================================" -ForegroundColor Green
