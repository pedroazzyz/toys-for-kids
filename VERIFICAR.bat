@echo off
chcp 65001 >nul
title Toys for Kids - verificacao (lint, TypeScript, testes, build)
cd /d "%~dp0"
set LOG=verificar-log.txt
echo Verificacao iniciada em %DATE% %TIME% > %LOG%
node -v >> %LOG% 2>&1

call :step "LINT" "npm run lint"
call :step "TYPESCRIPT" "npm run typecheck"
call :step "TESTES" "npm test"
call :step "BUILD DE PRODUCAO" "npm run build"

echo.>> %LOG%
echo ==== CONFERENCIA DO RESULTADO (out\) ====>> %LOG%
if exist out\index.html (
  findstr /c:"noindex" out\index.html >nul && echo [OK] noindex presente no HTML>> %LOG% || echo [FALHOU] noindex ausente no HTML>> %LOG%
  findstr /c:"donations-title" out\index.html >nul && echo [ATENCAO] contador de doacoes presente no HTML>> %LOG% || echo [OK] contador de doacoes oculto>> %LOG%
  findstr /c:"TFKexamp" out\index.html >nul && echo [FALHOU] CA de exemplo presente no HTML>> %LOG% || echo [OK] nenhum CA de exemplo no HTML>> %LOG%
) else (
  echo [FALHOU] out\index.html nao foi gerado>> %LOG%
)
if exist out\_headers (findstr /c:"X-Robots-Tag" out\_headers >nul && echo [OK] X-Robots-Tag em out\_headers>> %LOG%) else echo [FALHOU] out\_headers ausente>> %LOG%

echo.>> %LOG%
echo Verificacao concluida em %DATE% %TIME%>> %LOG%
echo.
echo Pronto. Resultado salvo em %LOG%
type %LOG% | findstr /b /c:"==== " /c:"[OK]" /c:"[FALHOU]" /c:"[ATENCAO]" /c:"RESULTADO"
echo.
pause
exit /b 0

:step
echo.>> %LOG%
echo ==== %~1 ====>> %LOG%
echo Rodando %~1...
call %~2 >> %LOG% 2>&1
if errorlevel 1 (echo RESULTADO %~1: FALHOU>> %LOG%) else (echo RESULTADO %~1: OK>> %LOG%)
exit /b 0
