@echo off
title NAGARNETRA - SIH 2026 Launcher
echo ======================================================================
echo    NAGARNETRA: AI-Powered Mobile Urban Intelligence Platform
echo    Smart India Hackathon 2026 ^| Problem Statement ID: SIH26124
echo    Organization: Bharat Electronics Limited (BEL)
echo    Team: The Mavericks
echo ======================================================================
echo.
echo [1/2] Starting NagarNetra FastAPI Cloud Backend on port 8000...
start "NagarNetra Backend (Port 8000)" cmd /k "cd /d %~dp0backend && python run_backend.py"

timeout /t 3 /nobreak >nul

echo [2/2] Starting NagarNetra GIS Frontend on port 5173...
start "NagarNetra Frontend (Port 5173)" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ======================================================================
echo NagarNetra is launching!
echo  - Frontend ICCC Dashboard: http://localhost:5173
echo  - Backend API Docs (Swagger): http://localhost:8000/docs
echo  - Telemetry WebSocket: ws://localhost:8000/ws/telemetry
echo ======================================================================
pause
