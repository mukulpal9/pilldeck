@echo off
title Pilldeck Server
cd /d "%~dp0"
echo Starting Pilldeck...
start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:3840/studio"
node server/index.js
pause
