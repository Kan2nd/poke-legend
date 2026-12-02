@echo off
title Install Pokemon Legend
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "install\install-windows.ps1"
echo.
pause
