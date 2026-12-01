@echo off
title Stop CampusCare Servers
echo Stopping CampusCare Frontend (port 3000) and Spring Boot Backend (port 8080)...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING') do (
    taskkill /f /pid %%a >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8080 ^| findstr LISTENING') do (
    taskkill /f /pid %%a >nul 2>&1
)
echo [OK] CampusCare services stopped.
pause
