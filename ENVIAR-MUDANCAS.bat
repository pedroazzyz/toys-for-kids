@echo off
chcp 65001 >nul
title Toys for Kids - enviar mudancas para o GitHub
cd /d "%~dp0"
set LOG=enviar-github-log.txt
set MSG=Publica o CA oficial no site
echo Envio em %DATE% %TIME% > %LOG%
git pull --ff-only origin main>> %LOG% 2>&1
if errorlevel 1 (
  echo [FALHOU] pull - ha mudancas no GitHub que conflitam>> %LOG%
  echo Ha mudancas no GitHub que precisam ser resolvidas antes. Nada foi enviado.
  pause
  exit /b 1
)
git add -A>> %LOG% 2>&1
git commit -m "%MSG%">> %LOG% 2>&1
git push origin main>> %LOG% 2>&1
if errorlevel 1 (echo [FALHOU] push>> %LOG%) else (echo [OK] enviado>> %LOG%)
git log -1 --format="Ultimo commit: %%h %%s (%%ae)">> %LOG% 2>&1
