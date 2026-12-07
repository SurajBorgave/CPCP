@echo off
title MahaEngineering Portal - Launcher
color 0A

echo ==============================================================
echo    MAHA ENGINEERING ADMISSIONS PORTAL - STARTUP
echo ==============================================================
echo.

:: 1. Check MongoDB Service
echo [1/3] Checking MongoDB...
sc query "MongoDB" | find "RUNNING" >nul
if %errorlevel% neq 0 (
    echo Starting MongoDB service...
    net start MongoDB
) else (
    echo [OK] MongoDB service is active.
)
echo.

:: 2. Start Backend in a separate window
echo [2/3] Starting Express Backend on Port 3000...
start "MahaEngineering - Backend (Port 3000)" cmd /k "cd /d "%~dp0backend" && node server.js"

:: Wait 3 seconds for backend to connect to MongoDB
timeout /t 3 /nobreak >nul

:: 3. Start Frontend in a separate window
echo [3/3] Starting Vite Frontend on Port 8080...
start "MahaEngineering - Frontend (Port 8080)" cmd /k "cd /d "%~dp0frontend" && npm run dev"

:: Wait 3 seconds and launch browser
timeout /t 3 /nobreak >nul
echo.
echo Opening portal in your browser at http://localhost:8080 ...
start http://localhost:8080

echo.
echo ==============================================================
echo    PROJECT IS NOW RUNNING!
echo    - Frontend Web Portal : http://localhost:8080
echo    - Express REST API    : http://localhost:3000
echo.
echo    Keep the two opened command prompt windows open while
echo    presenting. To stop everything, run STOP_PROJECT.bat.
echo ==============================================================
echo.
pause
