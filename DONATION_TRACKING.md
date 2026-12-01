# Contador de doações — `amount.donated()`

Estrutura pronta para mostrar no site o **total efetivamente doado à
instituição e atribuível à campanha Toys for Kids**, com atualização a cada
5 minutos.

**Situação atual:** o contador está **oculto**. O rastreador automático
(seção 10) está pronto no código, mas ainda não foi instalado na Cloudflare. Ainda não existem a
instituição confirmada, a fonte de dados autorizada nem valores verificados.
Enquanto isso, o site publicado não inclui nada do contador (nem HTML, nem
dados).

---

## 1. Arquitetura

Configuração, dados e visual ficam totalmente separados:

```
src/config/site.config.ts        CONFIGURAÇÃO — bloco `donations` (único lugar a editar)
        │
        ▼  validado no build (falhou → build para, site no ar não muda)
src/lib/donations/validate.ts    regras da configuração e do JSON da fonte
        │
        ▼  só valores públicos seguem para o navegador
src/lib/donations/amount.ts      amount.donated() — lê a fonte configurada
src/lib/donations/store.ts       agenda as leituras (5 min), evita duplicidade/sobreposição
src/lib/donations/useDonations.ts liga o store ao React (uma leitura por fonte, por página)
src/lib/donations/mock.ts        dados FALSOS, só desenvolvimento/teste
src/lib/donations/types.ts       tipos
        │
        ▼
src/components/DonationCounter.tsx   VISUAL — cartão no estilo do site
```

O cartão aparece logo depois do topo da página (onde ficava o antigo quadro
de totais), com o título "Making Christmas brighter.".

Não há banco de dados, backend, login, painel nem conexão com carteira.

## 2. Configuração centralizada

Arquivo: **`src/config/site.config.ts`**, bloco `donations`:

| Campo | Para que serve | Valor atual |
| --- | --- | --- |
| `visible` | Liga/desliga o contador | `false` |
| `heading`, `label` | Textos do cartão | "Making Christmas brighter.", "Total donated" |
| `beneficiary.name` / `.url` | Instituição beneficiária | `null` (pendente) |
| `source` | Fonte autorizada dos dados | `{ type: "none" }` |
| `sourceLabel` | Descrição pública da fonte, mostrada sob o total | `null` |
| `totalDonated` | Total verificado (só fonte `manual`) | `null` |
| `currency` | Moeda de exibição (código de 3 letras) | `"SOL"` |
| `lastUpdated` | Data/hora do total verificado (só `manual`) | `null` |
| `status` | Disponibilidade (só `manual`): `not_configured` / `available` / `unavailable` | `"not_configured"` |
| `refreshIntervalSeconds` | Intervalo de atualização | `300` (5 min) |
| `staleAfterSeconds` | Depois de quanto tempo sem dado novo aparece "May be out of date" | `900` (15 min) |
| `onchain.beneficiaryWallet` | Carteira da instituição (destino das doações) | `null` (pendente) |
| `onchain.sourceWallets` | Carteira(s) do projeto que recebem as creator fees e repassam | `[]` (pendente) |
| `onchain.countFrom` | Data/hora do lançamento; transferências anteriores são ignoradas | `null` |

### Tipos de fonte (`source`)

| Tipo | Quando usar | Atualização |
| --- | --- | --- |
| `{ type: "none" }` | Ainda não há fonte autorizada | — (contador oculto) |
| `{ type: "manual" }` | Um responsável digita o total verificado no próprio arquivo | A cada deploy (commit na `main`) |
| `{ type: "endpoint", url: "https://..." }` | Existe um endereço público que devolve o total verificado em JSON | A cada 5 min no navegador do visitante |
| `{ type: "mock" }` | Ver o visual com dados **falsos** no `npm run dev` | — |

`mock` é **recusado em qualquer build de produção**. Quando usado, o cartão
mostra a etiqueta "Test data, not real donations".

## 3. O componente `DonationCounter`

Estados:

| Estado | Quando acontece | O que o visitante vê |
| --- | --- | --- |
| **Not configured** | `visible: false`, fonte `none`, ou `manual` com `status: "not_configured"` | Nada (o cartão não existe na página) |
| **Loading** | Fonte `endpoint` buscando o primeiro valor | Cartão com espaço reservado animado |
| **Available** | Há um valor verificado | Total formatado, moeda, "Last updated …" (em UTC), instituição e fonte |
| **Unavailable** | A fonte diz que os dados estão indisponíveis (ou `manual` com `status: "unavailable"`) | "Donation data is temporarily unavailable." |
| **Error** | A fonte falhou e ainda não havia nenhum valor | "We couldn't load the latest donation data…" |

Se já havia um valor verificado e uma atualização posterior falhar, o cartão
**continua mostrando o último valor** com a etiqueta **"May be out of date"**.
A mesma etiqueta aparece quando o dado tem mais de 15 minutos.

## 4. Atualização a cada 5 minutos (fonte `endpoint`)

- Primeira leitura ao abrir a página; depois uma a cada `refreshIntervalSeconds`.
- **Sem requisições duplicadas:** todos os contadores da página usam o mesmo
  "store", e chamadas simultâneas compartilham a mesma requisição.
- **Sem sobreposição:** a próxima leitura só é agendada quando a anterior termina.
- **Tempo limite:** requisição que trava é cancelada após 15 s e conta como erro.
- **Fonte fora do ar:** HTTP 503 = indisponível; outros erros = erro. O último
  valor verificado é preservado.
- **Aba em segundo plano:** não faz leituras; quando o visitante volta, faz
  uma leitura se já passou o intervalo.
- **Sem credenciais no frontend:** a requisição é feita sem cookies
  (`credentials: "omit"`), e o build recusa URLs com usuário/senha ou
  parâmetros como `key=`, `token=`, `secret=`.

### Formato exigido da fonte

A URL deve responder (com CORS liberado para o domínio do site):

```json
{
  "metric": "campaign_donations_verified",
  "status": "available",
  "totalDonated": 1250.5,
  "currency": "USD",
  "lastUpdated": "2026-12-10T15:00:00Z"
}
```

ou, quando os dados estiverem indisponíveis:

```json
{ "metric": "campaign_donations_verified", "status": "unavailable" }
```

Qualquer coisa diferente é tratada como **erro** (e o valor anterior é mantido):
valor negativo ou em texto, moeda diferente da configurada, data inválida ou
no futuro, ou ausência de `"metric": "campaign_donations_verified"`.

O campo `metric` é uma trava de segurança: uma API comum de saldo de carteira
**não** tem esse campo, então apontar o site para ela por engano resulta em
erro em vez de um número enganoso.

## 5. Precisão: o que o número significa

- O **Contract Address (CA)** identifica o token. O **endereço da carteira**
  identifica uma conta. Não são a mesma coisa.
- O **saldo de uma carteira não é o total doado.** O site nunca lê saldo de
  carteira.
- `totalDonated` deve ser o **total histórico efetivamente recebido pela
  instituição e atribuível à campanha Toys for Kids**.

A fonte de dados futura (manual ou endpoint) precisa separar:

1. doações atribuíveis à campanha Toys for Kids;
2. contribuições de outras campanhas;
3. transferências não relacionadas;
4. movimentações feitas pela própria instituição (saques, pagamentos);
5. valores efetivamente recebidos (confirmados), e não planejados ou prometidos.

## 6. Informações pendentes

- [ ] Instituição beneficiária confirmada (`beneficiary.name`, `beneficiary.url`)
- [ ] Mecanismo de repasse das creator fees confirmado e formalizado
- [ ] Endereço definitivo da carteira da instituição
- [ ] Contract Address (CA) do token
- [ ] Fonte de dados autorizada (manual ou endpoint) e quem responde por ela
- [ ] Texto de `sourceLabel` (como o visitante pode conferir os valores)
- [ ] Validação e autorização de um **responsável adulto habilitado**

## 7. Requisitos para a futura integração (endpoint)

A integração com a fonte financeira será implementada e validada depois, pelo
responsável autorizado. Ela precisa:

1. rodar **fora do frontend** (ex.: um script do responsável que gera o JSON, ou
   uma função da Cloudflare); chaves de API ficam só lá;
2. aplicar as regras da seção 5 e publicar só valores confirmados;
3. responder no formato da seção 4, com HTTPS e CORS para o domínio do site;
4. responder `"status": "unavailable"` (ou HTTP 503) quando não puder garantir o número;
5. ter o resultado conferido manualmente com os comprovantes publicados no X
   antes de ligar o contador.

## 8. Como ligar, atualizar e desligar

### Ver o visual localmente (dados falsos)

Em `site.config.ts`: `visible: true` e `source: { type: "mock" }`. Rode
`npm run dev` e abra:

- `http://localhost:3000/?donations=available`
- `?donations=slow` (carregando), `?donations=stale`, `?donations=unavailable`, `?donations=error`

**Volte para `source: { type: "none" }` antes de qualquer commit.** Se esquecer,
o build de produção falha e nada é publicado.

### Publicar com valor manual verificado

```ts
donations: {
  visible: true,
  beneficiary: { name: "Nome da Instituição", url: "https://instituicao.org" },
  source: { type: "manual" },
  sourceLabel: "Receipts posted on X by @TFKcharity",
  totalDonated: 1250.5,
  lastUpdated: "2026-12-10T15:00:00Z",
  status: "available",
  ...
}
```

A cada novo valor verificado: atualize `totalDonated` e `lastUpdated`, faça
commit na `main`, e a Cloudflare publica em 1–3 minutos.

### Publicar com endpoint

```ts
source: { type: "endpoint", url: "https://dados.exemplo.org/tfk/donations.json" },
```

Depois disso o site busca o valor sozinho a cada 5 minutos. Nenhum deploy é
necessário quando o valor muda.

### Desligar rapidamente

`visible: false` → commit. O cartão some na próxima publicação.

### Rollback

- **Imediato:** Cloudflare → projeto → **Deployments** → versão anterior →
  **Rollback to this deployment** (detalhes em `PUBLICACAO.md`, seção 7).
- **No código:** `git revert <commit>` e push, ou volte o bloco `donations`
  para os valores anteriores.
- **Fonte endpoint com problema:** a forma mais rápida é responder
  `"status": "unavailable"` na fonte, ou trocar para `visible: false` no site.

## 9. Testes

```bash
npm test          # 73 testes: contador + rastreador (Node, sem dependências extras)
npm run check     # lint + TypeScript + testes + build de produção
```

Os testes cobrem: configuração inicial vazia, contador oculto, dados válidos,
dados inválidos, fonte indisponível, erros temporários (mantém o último
valor), dados desatualizados, tempo limite, ausência de duplicidade e de
sobreposição, aba em segundo plano, recusa de `mock` em produção e de
credenciais em URLs.

Dados simulados existem somente em `src/lib/donations/mock.ts` (só
desenvolvimento) e em `tests/` (só testes).

## 10. Rastreador automático (a cada 5 minutos)

Pasta: **`workers/donation-tracker/`** — um Cloudflare Worker (script que roda
na Cloudflare, sem computador ligado).

### O que ele conta

A cada 5 minutos ele lê as transações **finalizadas** da(s) carteira(s) em
`onchain.sourceWallets` e soma **somente** as transferências de SOL cujo
destino é `onchain.beneficiaryWallet`, a partir de `onchain.countFrom`.

Não conta: saldo de carteira, fees chegando na carteira do projeto,
transferências para outras carteiras, transações que falharam, tokens SPL
(ex.: USDC — se as doações forem em outro token, o script precisa ser
ampliado).

Cada transação é lida uma única vez (o progresso fica salvo), então o total
nunca é contado em dobro. Se a leitura da blockchain falhar, nada é salvo e o
site continua mostrando o último total verificado (com "May be out of date"
depois de 15 minutos). Um total só é publicado quando o rastreador está em
dia com todas as transações.

O site mostra o total em SOL e um link **"Verify on-chain (Solscan)"** para a
carteira da instituição, para qualquer pessoa conferir.

### Arquivos

| Arquivo | Função |
| --- | --- |
| `workers/donation-tracker/src/tracker.ts` | Lógica (contagem, progresso, formato do JSON) |
| `workers/donation-tracker/src/index.ts` | Agenda de 5 min + endereço `/donations.json` |
| `workers/donation-tracker/wrangler.toml` | Configuração da Cloudflare (cron, KV, limites) |
| `tests/donation-tracker.test.mjs` | Testes com transações falsas |

Os endereços das carteiras vêm do **mesmo `site.config.ts`** do site — não há
uma segunda configuração.

### Instalar (uma vez, por um responsável com acesso à conta Cloudflare)

Nada disso foi feito ainda. Requer autorização do responsável.

1. Escolher um provedor de RPC da Solana (ex.: Helius, QuickNode, Alchemy;
   o endpoint público `api.mainnet-beta.solana.com` tem limites baixos). Guardar
   a URL — ela pode conter uma chave e é **secreta**.
2. Na pasta `workers/donation-tracker`:

   ```bash
   npm install
   npx wrangler login
   npx wrangler kv namespace create DONATIONS
   ```

   Copiar o `id` mostrado para `wrangler.toml` (no lugar de `COLE_AQUI_O_ID_DO_KV`).
3. Guardar a URL do RPC como segredo (ela nunca vai para o site nem para o GitHub):

   ```bash
   npx wrangler secret put SOLANA_RPC_URL
   ```

4. Em `wrangler.toml`, trocar `ALLOWED_ORIGIN = "*"` pelo domínio do site
   (ex.: `"https://toysforkids.org"`).
5. Publicar o rastreador:

   ```bash
   npm run deploy
   ```

   O endereço aparece no final, ex.:
   `https://tfk-donation-tracker.SUA-CONTA.workers.dev/donations.json`.
   Antes do lançamento ele responde `{"status":"unavailable"}` — é o esperado.

### No lançamento do token

Tudo no `src/config/site.config.ts`, bloco `donations`, **depois da
validação do responsável adulto**:

```ts
donations: {
  visible: true,                                        // ← mostra o contador
  beneficiary: { name: "Nome da Instituição", url: "https://..." },
  source: { type: "endpoint", url: "https://tfk-donation-tracker.SUA-CONTA.workers.dev/donations.json" },
  sourceLabel: "On-chain transfers from the Toys for Kids fee wallet",
  currency: "SOL",
  ...
  onchain: {
    beneficiaryWallet: "ENDERECO_DA_CARTEIRA_DA_INSTITUICAO",
    sourceWallets: ["ENDERECO_DA_CARTEIRA_DO_PROJETO_QUE_RECEBE_AS_FEES"],
    countFrom: "2026-12-05T18:00:00Z",                   // data/hora do lançamento (UTC)
  },
}
```

Depois: commit na `main` (o site republica sozinho) e `npm run deploy` na
pasta do rastreador (para ele ler os novos endereços). A partir daí o total
atualiza sozinho a cada 5 minutos, sem nenhum deploy novo.

Conferir: abrir `.../donations.json` no navegador e comparar com o Solscan.

### Limites e custos

- Plano gratuito da Cloudflare: 50 subrequests e 10 ms de CPU por execução
  agendada, e 1.000 gravações no KV por dia. O rastreador faz no máximo
  `MAX_TX_PER_RUN` (40) leituras e **1 gravação** por execução (288/dia).
- Se os logs (`npm run logs`) mostrarem "exceeded CPU", diminua
  `MAX_TX_PER_RUN` (ex.: 10) — o atraso é recuperado nas execuções seguintes —
  ou avalie o plano pago da Cloudflare (decisão do responsável).
- Se aparecer "more than 5000 new transactions", preencha `countFrom` com a
  data do lançamento.

### Desligar / rollback

- Esconder o contador: `visible: false` no `site.config.ts` e commit.
- Parar o rastreador: no painel da Cloudflare → Workers → `tfk-donation-tracker`
  → Settings → Triggers → remover o cron (ou `npx wrangler delete`).
- Recomeçar a contagem do zero: mudar qualquer endereço ou o `countFrom`
  (o rastreador detecta e recomeça).
