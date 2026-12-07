@echo off
title MahaEngineering Portal - Stopper
color 0C

echo ==============================================================
echo    STOPPING MAHA ENGINEERING PORTAL SERVERS
echo ==============================================================
echo.

echo Freeing Port 3000 (Backend)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING') do (
    taskkill /F /PID %%a >nul 2>&1
)

echo Freeing Port 8080 (Frontend)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8080 ^| findstr LISTENING') do (
    taskkill /F /PID %%a >nul 2>&1
)

echo.
echo [OK] All project servers have been stopped.
echo.
pause
