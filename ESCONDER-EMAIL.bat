@echo off
chcp 65001 >nul
title Toys for Kids - esconder e-mail pessoal dos commits
cd /d "%~dp0"
set LOG=enviar-github-log.txt
set NOREPLY=311849465+pedroazzyz@users.noreply.github.com
echo Correcao de e-mail iniciada em %DATE% %TIME% > %LOG%

rem Daqui para frente, os commits DESTE projeto usam o e-mail anonimo do GitHub
git config user.name "pedroazzyz">> %LOG% 2>&1
git config user.email "%NOREPLY%">> %LOG% 2>&1

rem Reescreve o autor do commit existente (sem mudar nenhum arquivo)
git commit --amend --reset-author --no-edit>> %LOG% 2>&1
git log -1 --format="Autor agora: %%an <%%ae>">> %LOG% 2>&1

git push --force-with-lease origin main>> %LOG% 2>&1
if errorlevel 1 (
  echo [FALHOU] push>> %LOG%
  echo O envio falhou. Veja %LOG%.
) else (
  echo [OK] e-mail pessoal removido do historico no GitHub>> %LOG%
  echo Pronto! Seu e-mail pessoal nao aparece mais no GitHub.
)
echo.
pause
