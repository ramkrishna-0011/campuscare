@echo off
title CampusCare - PostgreSQL Database Setup
echo ======================================================================
echo       CAMPUSCARE - POSTGRESQL DATABASE INITIALIZATION
echo ======================================================================
echo.
set /p PGPASS=Enter your PostgreSQL 'postgres' user password: 

set PGPASSWORD=%PGPASS%
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -c "CREATE DATABASE campuscare_db;"

if %ERRORLEVEL% EQU 0 (
    echo [OK] Database 'campuscare_db' created successfully!
) else (
    echo [INFO] Checking existing database connection...
    "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -h localhost -d campuscare_db -c "\dt"
)

if not exist "%~dp0campuscare-backend\config" mkdir "%~dp0campuscare-backend\config"
(
echo spring.datasource.password=%PGPASS%
) > "%~dp0campuscare-backend\config\application.properties"

echo.
echo [OK] Saved PostgreSQL password to campuscare-backend\config\application.properties
echo [*] Starting CampusCare Backend & Frontend...
call "%~dp0start-campuscare.bat"
pause
