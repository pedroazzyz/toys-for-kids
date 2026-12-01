@echo off
chcp 65001 >nul
title Toys for Kids - baixar mudancas do GitHub
cd /d "%~dp0"
set LOG=git-sync-log.txt
echo Sincronizacao em %DATE% %TIME% > %LOG%
git fetch origin>> %LOG% 2>&1
echo ==== STATUS ====>> %LOG%
git status -sb>> %LOG% 2>&1
echo ==== COMMITS NOVOS NO GITHUB ====>> %LOG%
git log --oneline HEAD..origin/main>> %LOG% 2>&1
echo ==== PULL ====>> %LOG%
git pull --ff-only origin main>> %LOG% 2>&1
if errorlevel 1 (echo [FALHOU] pull>> %LOG%) else (echo [OK] pull>> %LOG%)
git log -3 --oneline>> %LOG% 2>&1
