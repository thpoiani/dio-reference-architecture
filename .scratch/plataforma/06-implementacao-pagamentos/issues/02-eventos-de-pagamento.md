# 02: Eventos de pagamento no Kafka

**What to build:** um aluno publica `pagamento-aprovado` e `pagamento-falhado` no Kafka e lê os dois fatos como CloudEvents 1.0 em JSON. Quando o broker está inalcançável, a borda devolve `503`, nenhum evento chega ao tópico e a repetição do mesmo `eventoId` volta a publicar.

**Blocked by:** 01 (Webhook simulado e persistência em Postgres)

**Status:** ready-for-agent

- [ ] O profile `mensageria` sobe o Kafka, uma instância de pagamentos que publica e uma instância com broker inalcançável.
- [ ] O envia-resultado aprovado gera um evento `io.dio.pagamentos.v1.pagamento-aprovado` no tópico `dio.pagamentos.v1`.
- [ ] O envia-resultado falhado gera um evento `io.dio.pagamentos.v1.pagamento-falhado` no mesmo tópico.
- [ ] O envelope contém `specversion`, `type`, `source: /pagamentos`, `id`, `time`, `datacontenttype: application/json` e `data` com `fato`, `pagamentoId`, `pedidoId` e `resultado`.
- [ ] O publicador é uma porta do domínio; o adaptador Kafka fica em `infra` e o caminho básico continua com publicador no-op.
- [ ] Com broker inalcançável, a borda devolve `503` com `erro: publicacao-indisponivel` e `resultado`, e nenhum evento aparece no tópico.
- [ ] Após a falha, a repetição do mesmo `eventoId` na instância com broker válido publica o evento uma vez.
- [ ] A verificação roda como serviço one-shot no Compose e lê o tópico; nenhum diretório de scripts é criado.
- [ ] TDD com pytest cobre o mapeador de CloudEvents e a remoção compensatória em caso de falha de publicação.
- [ ] Nenhum consumidor de `pedido-criado`, Debezium, CDC, regra financeira ou integração com pedidos é criado nesta fatia.
- [ ] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.

## Comments
