# Roteiro de lançamento — Toys for Kids

Tudo que é código já está pronto. Faltam só contas, autorização e os
endereços reais. Marque cada item ao concluir.

## Etapa 0 — Já pronto (não precisa fazer nada)

- [x] Site completo, testado (lint, TypeScript, 73 testes, build de produção)
- [x] `noindex` + `X-Robots-Tag` (fora do Google, aberto para quem tem o link)
- [x] Cartão do CA pronto e oculto até ser ligado
- [x] Contador de doações + rastreador automático (5 min) prontos e ocultos
- [x] Guias: `PUBLICACAO.md` (hospedagem) e `DONATION_TRACKING.md` (doações)

## Etapa 1 — Preparar (sem publicar nada)

- [ ] Dar dois cliques em `PREPARAR-GIT.bat` (cria o histórico do Git na sua
      máquina, ativa a verificação automática do GitHub e remove arquivos antigos)
- [ ] Criar a conta gratuita da Cloudflare (você faz o cadastro e a senha)
- [ ] (Opcional) Comprar o domínio — dá para começar com o endereço grátis `.pages.dev`

## Etapa 2 — Hospedar (quando o responsável adulto autorizar)

- [ ] Criar o repositório no GitHub e enviar (`PUBLICACAO.md`, seção 2)
- [ ] Conectar na Cloudflare Pages (seção 3) → site no ar em `.pages.dev`
- [ ] Desligar as prévias de outras branches (seção 3)
- [ ] Domínio próprio, se houver (seção 4) e preencher `url` no `site.config.ts`
- [ ] Lista de conferência (seção 5)
- [ ] Instalar o rastreador de doações (`DONATION_TRACKING.md`, seção 10)

## Etapa 3 — Quando o CA existir (com validação do responsável adulto)

Tudo em `src/config/site.config.ts`:

- [ ] `contractAddress.address` = CA copiado da fonte oficial (nunca digitar)
- [ ] Segunda pessoa confere caractere por caractere
- [ ] `contractAddress.visible` = `true`
- [ ] Commit na `main` → site republica em 1–3 min
- [ ] Postar o mesmo CA no X (@TFKcharity)

## Etapa 4 — Contador de doações (quando a instituição e as carteiras estiverem confirmadas)

- [ ] `donations.onchain.sourceWallets`, `beneficiaryWallet`, `countFrom`
- [ ] `donations.beneficiary` (nome e site da instituição)
- [ ] `donations.source` = endereço do rastreador; `donations.visible` = `true`
- [ ] Commit na `main` + `npm run deploy` na pasta `workers/donation-tracker`
- [ ] Conferir `donations.json` com o Solscan

## Se algo der errado

- Site com problema: Cloudflare → Deployments → **Rollback** (segundos)
- CA errado: `visible: false` + commit, e corrigir com calma
- Contador estranho: `donations.visible: false` + commit
