@echo off
chcp 65001 >nul
title Toys for Kids - preparar para o GitHub (nada e enviado)
cd /d "%~dp0"
echo.
echo Este script NAO publica nada. Ele apenas:
echo   1. ativa a verificacao automatica do GitHub (.github\workflows\check.yml)
echo   2. remove arquivos antigos que nao sao mais usados (com confirmacao)
echo   3. cria o historico do Git nesta pasta, com um primeiro commit local
echo.
pause

echo.
echo ==== 1/3 Verificacao automatica ====
if exist setup\github-check.yml (
  if not exist .github\workflows mkdir .github\workflows
  move /y setup\github-check.yml .github\workflows\check.yml >nul && echo OK: .github\workflows\check.yml
  rmdir setup 2>nul
) else (
  echo Ja estava ativada.
)

echo.
echo ==== 2/3 Arquivos antigos ====
echo Serao apagados (nao sao mais usados pelo site):
echo   src\components\CampaignProgress.tsx
echo   src\components\CopyButton.tsx
echo   src\app\sitemap.ts
echo   src\data\  (campaign.json, site.json, updates.json)
echo   tsconfig.tsbuildinfo, verificar-log.txt
choice /c SN /m "Apagar esses arquivos"
if errorlevel 2 (
  echo Mantidos.
) else (
  del /q src\components\CampaignProgress.tsx src\components\CopyButton.tsx src\app\sitemap.ts tsconfig.tsbuildinfo verificar-log.txt 2>nul
  if exist src\data rmdir /s /q src\data
  echo OK: removidos.
)

echo.
echo ==== 3/3 Git local ====
where git >nul 2>nul
if errorlevel 1 (
  echo Git nao encontrado. Instale em https://git-scm.com e rode este arquivo de novo.
  echo ^(Os passos 1 e 2 ja foram feitos.^)
  pause
  exit /b 1
)
if exist .git (
  echo O Git ja estava iniciado nesta pasta.
) else (
  git init -b main >nul && echo OK: repositorio local criado.
)
git add -A
set GITID=
git config user.email >nul 2>nul || set GITID=-c user.name="Toys for Kids" -c user.email="toysforkids@users.noreply.github.com"
git %GITID% commit -m "Toys for Kids v0.1 - pronto para hospedar" >nul 2>nul && echo OK: primeiro commit criado. || echo Nada novo para salvar.
echo.
git status --short | findstr /r "." >nul && echo Atencao: ha arquivos nao salvos. || echo Tudo salvo no historico local.
echo.
echo Pronto. Quando for hospedar, siga LANCAMENTO.md (Etapa 2).
pause
