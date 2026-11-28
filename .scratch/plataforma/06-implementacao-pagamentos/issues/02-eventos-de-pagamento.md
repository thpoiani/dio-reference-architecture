# 02: Eventos de pagamento no Kafka

**What to build:** um aluno publica `pagamento-aprovado` e `pagamento-falhado` no Kafka e lê os dois fatos como CloudEvents 1.0 em JSON. Quando o broker está inalcançável, a borda devolve `503`, nenhum evento chega ao tópico e a repetição do mesmo `eventoId` volta a publicar.

**Blocked by:** 01 (Webhook simulado e persistência em Postgres)

**Status:** ready-for-agent

- [x] O profile `mensageria` sobe o Kafka, uma instância de pagamentos que publica e uma instância com broker inalcançável.
- [x] O envia-resultado aprovado gera um evento `io.dio.pagamentos.v1.pagamento-aprovado` no tópico `dio.pagamentos.v1`.
- [x] O envia-resultado falhado gera um evento `io.dio.pagamentos.v1.pagamento-falhado` no mesmo tópico.
- [x] O envelope contém `specversion`, `type`, `source: /pagamentos`, `id`, `time`, `datacontenttype: application/json` e `data` com `fato`, `pagamentoId`, `pedidoId` e `resultado`.
- [x] O publicador é uma porta do domínio; o adaptador Kafka fica em `infra` e o caminho básico continua com publicador no-op.
- [x] Com broker inalcançável, a borda devolve `503` com `erro: publicacao-indisponivel` e `resultado`, e nenhum evento aparece no tópico.
- [x] Após a falha, a repetição do mesmo `eventoId` na instância com broker válido publica o evento uma vez.
- [x] A verificação roda como serviço one-shot no Compose e lê o tópico; nenhum diretório de scripts é criado.
- [x] TDD com pytest cobre o mapeador de CloudEvents e a remoção compensatória em caso de falha de publicação.
- [x] Nenhum consumidor de `pedido-criado`, Debezium, CDC, regra financeira ou integração com pedidos é criado nesta fatia.
- [x] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.

## Comments

- 2026-11-27: implementado no commit `826f237`. O adaptador Kafka publica CloudEvents 1.0 structured em JSON no tópico `dio.pagamentos.v1`, com `type` derivado do fato e `source: /pagamentos`. A composição escolhe o publicador por `KAFKA_BROKER`: o caminho básico continua com no-op, o profile `mensageria` sobe a instância que publica e uma instância com broker inalcançável. Com falha de entrega ou mensagens pendentes no `flush`, a borda devolve `503` com `erro: publicacao-indisponivel` e `resultado`; o produtor é purgado antes da resposta para que uma mensagem antiga não seja entregue depois da remoção compensatória. O verificador one-shot lê o tópico, confere o envelope completo dos dois fatos, exige exatamente uma mensagem por pedido, observa `503` sem evento e confirma que a repetição do mesmo `eventoId` publica uma vez com envelope válido. TDD com pytest cobriu mapeamento, entrega, falha de entrega, pendências no `flush` e purga; 16 testes passaram. Revisões Standards e Spec aplicadas antes do commit: contagem exata de eventos no verificador, purga do produtor na falha, conferência do envelope após a repetição e consolidação da fixture duplicada nos testes. Nenhum remote, tag, mudança de visibilidade, Pages, publicação, conector CDC, consumidor de `pedido-criado` ou integração com pedidos foi criado. `npm test` na raiz e o verificador one-shot do Compose passaram.
