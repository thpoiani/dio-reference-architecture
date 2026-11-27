# 01: Criação e consulta de pedidos

**What to build:** um aluno sobe o laboratório com um único comando, cria um pedido pela borda REST e consulta seu estado. O ciclo de vida começa em Criado e pode ser acompanhado, com MySQL migrado como serviço one-shot e verificação apenas pelas bordas.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Um único comando de Compose sobe o MySQL, aplica a migração como serviço one-shot e inicia o serviço de pedidos.
- [ ] `POST /pedidos` cria um pedido em estado Criado e devolve identificador, referência ao produto e estado na resposta.
- [ ] `GET /pedidos/{id}` devolve o estado atual do ciclo de vida usando os termos do glossário.
- [ ] A migração pode ser executada mais de uma vez sem duplicar dados.
- [ ] A verificação roda como serviço one-shot no Compose e observa somente a resposta REST; nenhum diretório de scripts é criado.
- [ ] Nenhum código de catálogo, pagamentos, gRPC ou Kafka é criado nesta fatia, e nenhum ADR novo além dos autorizados é escrito.
- [ ] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.
