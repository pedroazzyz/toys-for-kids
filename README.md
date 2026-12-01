# Toys for Kids — landing page

Landing page estática da iniciativa beneficente **Toys for Kids**
([@TFKcharity](https://x.com/TFKcharity)). Ela é feita com Next.js (exportação
estática), TypeScript, Tailwind CSS e Framer Motion, e as ilustrações são SVG
desenhados no código. Fica hospedada na Cloudflare Pages.

- **Editar as informações do site:** `src/config/site.config.ts`. Esse é o único
  arquivo que precisa mudar.
- **Publicar, configurar o domínio e fazer rollback:** veja [PUBLICACAO.md](./PUBLICACAO.md).
- **Contador de doações (`amount.donated()`):** veja [DONATION_TRACKING.md](./DONATION_TRACKING.md).

## Rodar localmente

Requer Node.js 22.18 ou mais novo.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # testes automatizados (Node 22.18+)
npm run check      # lint + tipos + testes + build de produção (gera ./out)
```

No Windows, se a instalação der problema, dê dois cliques em `CONSERTAR-E-RODAR.bat`.

## Estrutura

```
src/
  config/site.config.ts   ← TODAS as informações públicas (edite aqui)
  app/                    layout (SEO, noindex, Open Graph), página, robots.txt, 404
  components/             seções da página
    illustrations/        SVGs: luzes, urso, presentes, foguete, trem, árvore, neve, comida
  lib/                    validação da configuração, tipos, formatação, cores, animações
    donations/            contador de doações: amount.donated(), atualização a cada 5 min, validação
tests/                    testes automatizados (node --test)
workers/donation-tracker/ rastreador automático das doações on-chain (Cloudflare Worker, a cada 5 min)
public/
  _headers                cabeçalhos da Cloudflare (X-Robots-Tag noindex, cache, segurança)
  og-image.png            imagem de pré-visualização no X
setup/github-check.yml    verificação automática (mover para .github/workflows/ — ver PUBLICACAO.md)
.node-version             versão do Node usada no build da Cloudflare
```

## Garantias embutidas

- **Validação no build.** O `site.config.ts` é conferido a cada build: datas,
  valores, URL e formato do endereço Solana. Se algo estiver errado, o build
  para e o site no ar continua como estava.
- **Itens pendentes ficam fora do site.** Tudo que estiver com
  `visible: false` (compromisso das creator fees e endereço do contrato) é
  removido do HTML e do JavaScript publicados.
- **Fora dos buscadores.** A página tem `noindex` na meta tag e no cabeçalho
  `X-Robots-Tag`. Ela continua aberta para qualquer pessoa com o link e para o
  X gerar o cartão de pré-visualização.
- **Movimento reduzido.** Quem tem "reduzir movimento" ligado no sistema vê o
  site com todas as animações paradas.
- **Sem extras.** Não há backend, banco de dados, login, painel nem integração
  com carteira.
