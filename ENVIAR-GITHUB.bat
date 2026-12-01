@echo off
chcp 65001 >nul
title Toys for Kids - enviar codigo para o GitHub (repositorio privado)
cd /d "%~dp0"
set REPO=https://github.com/pedroazzyz/toys-for-kids.git
set LOG=enviar-github-log.txt
echo Envio iniciado em %DATE% %TIME% > %LOG%

where git >nul 2>nul
if errorlevel 1 (
  echo [FALHOU] Git nao instalado>> %LOG%
  echo Git nao encontrado. Instale em https://git-scm.com ^(opcoes padrao^) e rode este arquivo de novo.
  pause
  exit /b 1
)
git --version>> %LOG%

rem Ativa a verificacao automatica do GitHub
if exist setup\github-check.yml (
  if not exist .github\workflows mkdir .github\workflows
  move /y setup\github-check.yml .github\workflows\check.yml >nul
  rmdir setup 2>nul
)

if not exist .git git init -b main>> %LOG% 2>&1
git checkout -B main>> %LOG% 2>&1
git add -A>> %LOG% 2>&1

set GITID=
git config user.email >nul 2>nul || set GITID=-c user.name="Toys for Kids" -c user.email="toysforkids@users.noreply.github.com"
git %GITID% commit -m "Toys for Kids v0.1 - site, CA highlight, donation counter and tracker">> %LOG% 2>&1

git remote remove origin >nul 2>nul
git remote add origin %REPO%>> %LOG% 2>&1

echo.
echo Enviando para %REPO%
echo Se abrir uma janela do GitHub pedindo autorizacao, faca o login e autorize.
echo.
git push -u origin main>> %LOG% 2>&1
if errorlevel 1 (
  echo [FALHOU] push>> %LOG%
  echo O envio falhou. Veja %LOG%.
) else (
  echo [OK] enviado para %REPO%>> %LOG%
  echo Pronto! Codigo enviado para o GitHub.
)
echo.
pause
