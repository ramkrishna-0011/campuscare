@echo off
title Setup CampusCare Auto-Start
cd /d "%~dp0"
set SCRIPT_DIR=%~dp0
set SCRIPT_DIR=%SCRIPT_DIR:~0,-1%
set STARTUP_FOLDER=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup
set TARGET_VBS=%STARTUP_FOLDER%\CampusCare-AutoStart.vbs

(
echo ' CampusCare Auto-Start on Windows Login
echo Set WshShell = CreateObject^("WScript.Shell"^)
echo WshShell.CurrentDirectory = "%SCRIPT_DIR%\campuscare-backend"
echo WshShell.Run """C:\Program Files\Java\jdk-25\bin\java.exe"" -jar target\campuscare-backend-1.0.0.jar", 0, False
echo WScript.Sleep 3000
echo WshShell.CurrentDirectory = "%SCRIPT_DIR%\campuscare-frontend"
echo WshShell.Run "cmd /c npm run start", 0, False
) > "%TARGET_VBS%"

echo [SUCCESS] CampusCare Auto-Start enabled in Windows Startup!
echo Open http://localhost:3005 anytime after Windows boots.
pause
