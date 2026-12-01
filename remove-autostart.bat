@echo off
title Remove CampusCare Auto-Start
set TARGET_VBS=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\CampusCare-AutoStart.vbs
if exist "%TARGET_VBS%" (
    del /f /q "%TARGET_VBS%"
    echo [SUCCESS] CampusCare Auto-Start removed.
) else (
    echo [*] Auto-Start was not active.
)
pause
