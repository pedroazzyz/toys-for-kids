@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion
title Toys for Kids - conserto e servidor
cd /d "%~dp0"

echo.
echo ==== 1/4  Verificando o Node.js ====
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js nao encontrado. Instale a versao LTS em https://nodejs.org e rode este arquivo de novo.
  pause
  exit /b 1
)
node -v

echo.
echo ==== 2/4  Apagando a instalacao corrompida ====
call :wipe node_modules
call :wipe .next
if exist package-lock.json del /q package-lock.json
call npm cache clean --force >nul 2>nul
call npm cache verify >nul 2>nul

echo.
echo ==== 3/4  Instalando os pacotes (pode levar alguns minutos, nao feche) ====
rem Menos conexoes simultaneas + mais tentativas = mais estavel em rede instavel
set NPM_FLAGS=--no-audit --no-fund --prefer-online --maxsockets=2 --fetch-retries=6 --fetch-retry-mintimeout=5000 --fetch-retry-maxtimeout=60000
set TRY=1
:install
echo Tentativa !TRY! de 3...
call npm install %NPM_FLAGS%
if not errorlevel 1 goto verify
if !TRY! GEQ 3 goto install_failed
set /a TRY+=1
echo A instalacao falhou, limpando e tentando de novo em 10 segundos...
call :wipe node_modules
call npm cache clean --force >nul 2>nul
timeout /t 10 >nul
goto install

:verify
if not exist "node_modules\framer-motion\dist\es\index.mjs" goto broken
if not exist "node_modules\next\dist\bin\next" goto broken
if not exist "node_modules\react-dom\index.js" goto broken
echo Instalacao conferida: OK

echo.
echo ==== 4/4  Iniciando o site em http://localhost:3000 ====
echo (deixe esta janela aberta enquanto estiver vendo o site; Ctrl+C para parar)
start "" cmd /c "timeout /t 15 >nul & start http://localhost:3000"
call npm run dev
pause
exit /b 0

:wipe
if not exist "%~1" exit /b 0
for /l %%i in (1,1,5) do (
  if exist "%~1" (
    rmdir /s /q "%~1" 2>nul
    if exist "%~1" timeout /t 2 >nul
  )
)
if exist "%~1" (
  echo Nao consegui apagar a pasta %~1. Feche o VS Code e outros terminais abertos nesta pasta e rode de novo.
  pause
  exit 1
)
exit /b 0

:install_failed
echo.
echo O npm install falhou 3 vezes. Os pacotes estao chegando corrompidos pela rede.
echo Tente, nesta ordem:
echo   1. Desligar VPN e a "protecao web / verificacao HTTPS" do antivirus (Avast, AVG, Kaspersky, ESET...)
echo   2. Usar outra rede (por exemplo, roteador do celular)
echo e depois rode este arquivo de novo.
pause
exit /b 1

:broken
echo.
echo ATENCAO: a instalacao terminou, mas arquivos continuam faltando no disco.
echo O antivirus ou o proprio disco E: esta apagando/cortando arquivos.
echo   1. Adicione esta pasta as exclusoes do antivirus / Windows Defender e rode de novo; ou
echo   2. Copie a pasta ToysForKids (sem node_modules) para o disco C:, por exemplo
echo      C:\Projetos\ToysForKids, e de dois cliques no CONSERTAR-E-RODAR.bat de la.
pause
exit /b 1
