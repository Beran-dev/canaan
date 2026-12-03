@echo off
cd /d "%~dp0"
title Canaan server
where node >nul 2>nul
if %errorlevel%==0 (
  echo Canaan running at http://localhost:5173/?engine=v2  - close this window to stop
  node scripts\serve.mjs
) else (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve-windows.ps1"
)
pause
