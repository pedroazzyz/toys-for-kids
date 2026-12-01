# Publicação — Toys for Kids na Cloudflare Pages

Guia passo a passo para hospedar a landing page com domínio próprio e deploy
automático pelo GitHub. Nada aqui é feito automaticamente: cada etapa
depende de você (ou de um responsável) executar e autorizar.

**Resumo da arquitetura**

- Site 100% estático: o `npm run build` gera a pasta `out/` com HTML, CSS, JS,
  fontes e imagens. Não há servidor, banco de dados, login ou painel.
- Hospedagem: Cloudflare Pages, conectada ao repositório do GitHub. Cada
  `push` na branch `main` gera e publica uma nova versão sozinha, sempre no
  mesmo domínio.
- Fora dos buscadores: meta tag `noindex` em todas as páginas e cabeçalho
  `X-Robots-Tag: noindex` (arquivo `public/_headers`). O `robots.txt` deixa a
  página ser lida de propósito, para o X conseguir montar o cartão de
  pré-visualização do link.
- Conteúdo: tudo o que é público fica em **`src/config/site.config.ts`**.

---

## 1. Antes de tudo: testar na sua máquina

Na pasta do projeto:

```bash
npm install
npm run check      # lint + checagem de tipos + build de produção
```

Se terminar sem erros, a pasta `out/` é exatamente o que vai para o ar.
Para ver o resultado final como ficará publicado:

```bash
npx serve out      # abre em http://localhost:3000
```

> No Windows, se aparecer erro de "native bindings" ou de arquivos faltando
> no `node_modules`, use o `CONSERTAR-E-RODAR.bat`.

Depois que a instalação funcionar, **guarde o `package-lock.json`** no
repositório: ele garante que a Cloudflare instale exatamente as mesmas
versões que você testou.

## 2. Criar o repositório no GitHub

1. No GitHub, crie um repositório novo (recomendo **privado**: o site continua
   público, só o código fica fechado). Não marque "Add README".
2. Na pasta do projeto:

```bash
git init
git add .
git commit -m "Toys for Kids v0.1"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/toys-for-kids.git
git push -u origin main
```

O `.gitignore` já impede o envio de `node_modules`, `.next` e `out`.

**Verificação automática (opcional, recomendado):** antes do primeiro push,
mova o arquivo `setup/github-check.yml` para `.github/workflows/check.yml`
(crie as pastas `.github` e `workflows`). No PowerShell:

```powershell
New-Item -ItemType Directory -Force .github\workflows | Out-Null
Move-Item setup\github-check.yml .github\workflows\check.yml
```

Com ele, a cada push, o GitHub roda lint, checagem de
tipos e build, e confirma que o `noindex` está no resultado. Se ficar
vermelho, olhe a aba **Actions** antes de divulgar.

## 3. Conectar a Cloudflare Pages

Plano gratuito é suficiente para este site.

1. Cloudflare → **Workers & Pages** → **Create** → aba **Pages** →
   **Connect to Git**.
2. Autorize o GitHub e escolha o repositório `toys-for-kids`.
3. Configuração do build:

| Campo | Valor |
| --- | --- |
| Production branch | `main` |
| Framework preset | `Next.js (Static HTML Export)` (ou `None`) |
| Build command | `npm run build` |
| Build output directory | `out` |
| Root directory | (vazio) |
| Variável de ambiente (opcional) | `NODE_VERSION` = `22` |

A versão do Node também já está fixada no arquivo `.node-version`.

4. **Save and Deploy**. Em 1–3 minutos o site fica disponível em
   `https://NOME-DO-PROJETO.pages.dev`.

### Recomendado: desligar as prévias de outras branches

Por padrão a Cloudflare publica uma prévia pública para cada branch que não
seja a `main`. Para evitar que uma alteração ainda não aprovada (por exemplo,
um endereço de contrato em teste) fique acessível:

**Settings → Builds & deployments → Preview deployments → None**
(ou "Custom branches" só com as que você quiser).

## 4. Domínio próprio

No projeto da Pages: **Custom domains → Set up a custom domain** e digite o
domínio.

- **Domínio raiz** (ex.: `toysforkids.org`): o domínio precisa estar com o DNS
  na Cloudflare (trocar os nameservers no registrador para os que a
  Cloudflare indicar). Depois disso a Cloudflare cria o registro sozinha.
- **Subdomínio** (ex.: `www.toysforkids.org`) com DNS em outro lugar: crie no
  seu provedor um registro **CNAME** apontando para
  `NOME-DO-PROJETO.pages.dev`, depois confirme na Cloudflare.

O certificado HTTPS é emitido automaticamente (pode levar alguns minutos).

O domínio fica preso ao projeto, não a uma versão: **todas as atualizações
futuras saem no mesmo endereço**, sem reconfigurar nada.

Por fim, coloque o domínio em `src/config/site.config.ts`:

```ts
url: "https://toysforkids.org",
```

e faça commit + push. Isso deixa corretos os links da imagem de
pré-visualização no X.

Opcional: se quiser que o endereço `.pages.dev` redirecione para o domínio,
use **Bulk Redirects** da Cloudflare. Não é obrigatório — ele já tem `noindex`.

## 5. Conferir antes de divulgar no X

- [ ] O site abre no domínio próprio, com cadeado (HTTPS), no computador e no celular.
- [ ] Abre numa janela anônima, sem login nenhum.
- [ ] `noindex` está ativo. No terminal:
      `curl -sI https://SEU-DOMINIO | findstr /i x-robots` (Windows) ou
      `curl -sI https://SEU-DOMINIO | grep -i x-robots` — deve mostrar
      `x-robots-tag: noindex, nofollow, ...`.
- [ ] Ao ver o código-fonte da página (Ctrl+U) aparece
      `<meta name="robots" content="noindex, nofollow, ...">`.
- [ ] Botões "Our mission", menu e links para `x.com/TFKcharity` funcionam.
- [ ] Animações rodam; com "reduzir movimento" ligado no sistema, ficam paradas.
- [ ] Cole o link num rascunho de post no X (sem publicar) e confira se o
      cartão com a imagem aparece. Se não aparecer, confira o campo `url`.
- [ ] Informações pendentes (compromisso das creator fees, endereço de
      contrato) **não** aparecem enquanto não forem aprovadas.
- [ ] A verificação do GitHub (aba Actions) está verde.

## 6. Atualizar o conteúdo

Tudo fica em **`src/config/site.config.ts`**. Dá para editar pelo próprio site
do GitHub (abrir o arquivo → ícone de lápis → **Commit changes** na `main`),
sem instalar nada.

Depois do commit, a Cloudflare publica sozinha em 1–3 minutos.

**Se o build falhar, o site no ar não muda** — a versão anterior continua
publicada. O motivo aparece em Cloudflare → projeto → **Deployments** → o
deploy com falha → **View build log**. As mensagens da validação começam com
`[site.config.ts]` e dizem exatamente qual campo corrigir.

### Valores da campanha

```ts
campaign: {
  visible: true,
  totalRaised: 1250.5,
  totalDonated: 800,
  lastUpdated: "2026-12-12",
  ...
}
```

Só registre valores verificados, com comprovante publicado no X. O build
recusa números negativos, "doado" maior que "arrecadado" e datas inválidas.

### Itens pendentes (ficam ocultos até aprovação)

Cada item pendente tem `visible: false`. Enquanto estiver assim, ele **não
entra no site de jeito nenhum** — nem no HTML, nem no JavaScript.

- `commitment` — o texto sobre destinar 100% das creator fees. Só ligue
  depois que o compromisso estiver formalizado pelos responsáveis.
- `contractAddress` — o endereço do contrato na Solana (ainda não existe).

Para publicar o endereço do contrato, siga este procedimento:

1. Um responsável adulto habilitado valida e autoriza o endereço.
2. Copie o endereço da fonte oficial (não digite à mão) em `address`.
3. Uma segunda pessoa confere caractere por caractere.
4. Mude `visible` para `true`, faça o commit e confira no site.
5. Publique o mesmo endereço no X (@TFKcharity) para que as duas fontes batam.

O build recusa endereços vazios ou que não tenham o formato de um endereço
Solana.

## 7. Voltar para uma versão anterior (rollback)

**Rápido (segundos, pelo painel):**

1. Cloudflare → Workers & Pages → projeto → **Deployments**.
2. Encontre a última versão boa → menu **⋯** → **Rollback to this deployment**.

O domínio passa a servir essa versão imediatamente.

**Depois, corrija também no GitHub** para o próximo push não trazer o
problema de volta:

```bash
git log --oneline          # encontre o commit problemático
git revert <hash-do-commit>
git push
```

Ou, pelo site do GitHub, edite o `site.config.ts` de volta para o valor certo.

## 8. Problemas comuns

| Sintoma | Causa provável | O que fazer |
| --- | --- | --- |
| Build falha com `[site.config.ts] ...` | Valor inválido no arquivo de configuração | Corrija o campo citado na mensagem |
| Build falha baixando fontes (`Failed to fetch font`) | Falha momentânea da rede durante o build | Em Deployments → **Retry deployment** |
| Cartão do X sem imagem | `url` vazio ou errado no `site.config.ts` | Preencha com o domínio (https, sem barra no final) |
| Site antigo depois de atualizar | Cache do navegador | Ctrl+F5 ou janela anônima |
| Erro de "native bindings" no Windows | Instalação local corrompida | `CONSERTAR-E-RODAR.bat` |

## O que não existe neste site (de propósito)

Sem banco de dados, backend, login, painel administrativo, conexão de
carteira, compra/venda ou qualquer integração financeira. A transparência das
doações acontece pelo X (@TFKcharity), com comprovantes.
