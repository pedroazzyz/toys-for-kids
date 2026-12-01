@echo off
chcp 65001 >nul
title Toys for Kids - servidor local (http://localhost:3000)
cd /d "%~dp0"
if not exist node_modules\next (
  echo Pacotes nao instalados. Rode o CONSERTAR-E-RODAR.bat primeiro.
  pause
  exit /b 1
)
echo Iniciando o site em http://localhost:3000
echo (deixe esta janela aberta; Ctrl+C para parar)
start "" cmd /c "timeout /t 12 >nul & start http://localhost:3000"
call npm run dev
pause
