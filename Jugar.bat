@echo off
rem Abre el juego: instala Phaser si falta, levanta el servidor local y abre el navegador
cd /d "%~dp0"
if not exist node_modules\phaser (
  echo Instalando Phaser...
  call npm install
)
node servidor.js
if errorlevel 1 pause
