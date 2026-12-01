@echo off
title CampusCare - Next.js + Spring Boot + PostgreSQL Launcher
echo ======================================================================
echo       CAMPUSCARE - T.I.T. BHOPAL COMPLAINT ^& SUGGESTION SYSTEM
echo       Tech Stack: Next.js (TS) + Java Spring Boot + PostgreSQL
echo ======================================================================
echo.
cd /d "%~dp0"

if exist "campuscare-backend\target\campuscare-backend-1.0.0.jar" (
    echo [*] Starting Spring Boot Backend JAR on port 8080...
    start "CampusCare Backend (Spring Boot)" cmd /k "cd /d %~dp0campuscare-backend && ""C:\Program Files\Java\jdk-25\bin\java.exe"" -jar target\campuscare-backend-1.0.0.jar"
) else (
    echo [*] Starting Spring Boot Backend via Maven on port 8080...
    start "CampusCare Backend (Spring Boot)" cmd /k "cd /d %~dp0campuscare-backend && C:\apache-maven-3.9.16-bin\apache-maven-3.9.16\bin\mvn.cmd spring-boot:run"
)

echo [*] Waiting 5 seconds for Spring Boot + PostgreSQL initialization...
timeout /t 5 >nul

echo [*] Starting Next.js + TypeScript Frontend on port 3000...
start "CampusCare Frontend (Next.js)" cmd /k "cd /d %~dp0campuscare-frontend && npm run start"

timeout /t 3 >nul
echo [*] Opening http://localhost:3000 in your browser...
start http://localhost:3000
