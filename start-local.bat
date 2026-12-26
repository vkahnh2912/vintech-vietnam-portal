@echo off
cd /d "%~dp0"
echo Dang khoi dong ban backup website Vintech Viet Nam tai http://localhost:4173/ ...
start "" "http://localhost:4173/"
node server.mjs
pause
