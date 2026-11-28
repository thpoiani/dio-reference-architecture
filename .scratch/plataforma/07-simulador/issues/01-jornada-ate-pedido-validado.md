# 01: Jornada até o Pedido validado

**What to build:** um aluno sobe o laboratório com um único comando e vê um simulador one-shot criar um Produto no catálogo, criar um Pedido apontando para ele e pedir a validação desse Pedido. A validação gRPC no catálogo continua dentro de pedidos; o simulador observa apenas as bordas REST e termina com o Ciclo de vida do pedido no estado `Validado`.

**Blocked by:** None (can start immediately). Os três serviços e o ADR-0012 já existem.

**Status:** ready-for-agent

- [ ] Um único comando de Compose sobe o simulador com o profile `simulacao`, sem publicar portas no host e sem exigir limpeza de volumes.
- [ ] O simulador cria um Produto com identificador único por execução e recebe sucesso da borda REST do catálogo.
- [ ] O simulador cria um Pedido com o `produtoId` do Produto criado e recebe `201` com identificador e estado `Criado`.
- [ ] O simulador pede a validação do Pedido e recebe `200` com estado `Validado`.
- [ ] O simulador falha se qualquer um dos três passos não responder como esperado; não há sucesso parcial.
- [ ] O simulador não chama gRPC diretamente, não acessa banco e não importa código dos três serviços.
- [ ] Testes unitários com `node:test` cobrem a montagem das requisições e a leitura das respostas com fatos em memória, antes da implementação.
- [ ] Um verificador estático no `npm test` guarda o profile, as dependências e a fronteira externa do simulador.
