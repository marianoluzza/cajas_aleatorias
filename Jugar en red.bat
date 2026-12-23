@echo off
rem Como Jugar.bat, pero ademas pueden entrar otras PCs de la misma red
cd /d "%~dp0"
if not exist node_modules\phaser (
  echo Instalando Phaser...
  call npm install
)
node servidor.js --red
if errorlevel 1 pause
