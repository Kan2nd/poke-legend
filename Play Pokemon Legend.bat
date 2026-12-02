@echo off
title Pokemon Legend
cd /d "%~dp0"
call npm run play
if errorlevel 1 pause
