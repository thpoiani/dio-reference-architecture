# 01: Jornada até o Pedido validado

**What to build:** um aluno sobe o laboratório com um único comando e vê um simulador one-shot criar um Produto no catálogo, criar um Pedido apontando para ele e pedir a validação desse Pedido. A validação gRPC no catálogo continua dentro de pedidos; o simulador observa apenas as bordas REST e termina com o Ciclo de vida do pedido no estado `Validado`.

**Blocked by:** None (can start immediately). Os três serviços e o ADR-0012 já existem.

**Status:** ready-for-agent

- [x] Um único comando de Compose sobe o simulador com o profile `simulacao`, sem publicar portas no host e sem exigir limpeza de volumes.
- [x] O simulador cria um Produto com identificador único por execução e recebe sucesso da borda REST do catálogo.
- [x] O simulador cria um Pedido com o `produtoId` do Produto criado e recebe `201` com identificador e estado `Criado`.
- [x] O simulador pede a validação do Pedido e recebe `200` com estado `Validado`.
- [x] O simulador falha se qualquer um dos três passos não responder como esperado; não há sucesso parcial.
- [x] O simulador não chama gRPC diretamente, não acessa banco e não importa código dos três serviços.
- [x] Testes unitários com `node:test` cobrem a montagem das requisições e a leitura das respostas com fatos em memória, antes da implementação.
- [x] Um verificador estático no `npm test` guarda o profile, as dependências e a fronteira externa do simulador.

## Comments

- 2026-11-28: implementado no commit `ce30d05`. O serviço one-shot em `platform/simulador/compose.yaml` entrou pelo `compose.yaml` raiz, roda sob `profiles: [simulacao]` e espera `catalogo`, `pedidos-mensageria`, `pagamentos-mensageria` e `kafka` saudáveis; não publica portas. `regras.mjs` monta `POST /produtos` e `POST /pedidos`, confere o `201` do catálogo com `fato`/`produtoId`, o `201` do pedido com `id`, `produtoId` e estado `Criado`, e exige `200` com `Validado` na validação. Identificadores de Produto e resultado do provedor são únicos por execução. `fetch` nativo é a única borda usada; não há banco, gRPC direto nem import dos serviços. Testes `node:test` foram escritos antes da implementação e `platform/simulador/verify-layout.mjs` entrou em `npm test` e na CI `simulador.yml`. Revisões Standards e Spec aplicadas antes do commit: tipo correto do evento do catálogo, resposta do `POST /produtos` lida como `produtoId`, guardas de ADR-0004 e needles escritos no HTML renderizado. `npm test`, `git diff --check` e a jornada real no Compose passaram.
