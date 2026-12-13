@echo off
chcp 65001 >nul
title SejutaCerita Audio — Localhost Server
cd /d "%~dp0"

set "PORT=8000"
set "URL=http://localhost:%PORT%/"

echo.
echo ==========================================================
echo   SEJUTACERITA AUDIO - CINEMATIC HLS STORY PLAYER
echo ==========================================================
echo.

where python >nul 2>&1
if %errorlevel%==0 (
    set "PY_CMD=python"
) else (
    where py >nul 2>&1
    if %errorlevel%==0 (
        set "PY_CMD=py -3"
    ) else (
        echo [ERROR] Python tidak ditemukan di PATH.
        echo Silakan install Python 3 terlebih dahulu dari python.org.
        echo.
        pause
        exit /b 1
    )
)

echo [INFO] Menjalankan server lokal di %URL%
echo [INFO] Browser akan terbuka otomatis dalam 2 detik...
echo [INFO] Biarkan jendela ini tetap terbuka selama web digunakan.
echo [INFO] Tekan Ctrl+C atau tutup jendela ini untuk menghentikan server.
echo.

start "" cmd /c "timeout /t 2 /nobreak >nul && start "" "%URL%""
%PY_CMD% sejutacerita_sync_hls.py --serve --port %PORT%

echo.
pause
