@echo off
setlocal
cd /d "%~dp0"
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0ParroDoc-F19.ps1" -Mode Offline
if errorlevel 1 pause
endlocal
