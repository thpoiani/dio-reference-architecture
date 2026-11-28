# 01: Webhook simulado e persistência em Postgres

**What to build:** um aluno sobe o laboratório com um único comando, envia o resultado do provedor por um webhook simulado e consulta o pagamento reconhecido. A repetição do mesmo resultado não duplica registro nem publicação, e a migração Postgres roda como serviço one-shot.

**Blocked by:** ADR-0004, ADR-0015, ADR-0016, ADR-0017 e ADR-0018

**Status:** ready-for-agent

- [ ] Um único comando de Compose sobe o Postgres, aplica a migração Liquibase como serviço one-shot e inicia o serviço de pagamentos.
- [ ] `POST /webhooks/pagamentos` aceita `eventoId`, `pedidoId` e `resultado` em JSON e devolve `201` com `id`, `pedidoId`, `resultado` e header `Location` na primeira chamada.
- [ ] A repetição do mesmo `eventoId` devolve `200` com o resultado já reconhecido, sem novo registro.
- [ ] `GET /pagamentos/{id}` devolve o resultado reconhecido e `GET /health` serve ao healthcheck.
- [ ] Payload inválido, incluindo `resultado` fora de `aprovado` e `falhado`, devolve `400`.
- [ ] A migração pode ser executada mais de uma vez sem duplicar a tabela, e o Postgres não publica porta no host.
- [ ] A verificação roda como serviço one-shot no Compose e observa somente a borda HTTP; nenhum diretório de scripts é criado.
- [ ] TDD com pytest cobre os casos de uso e a regra de idempotência com fakes em memória.
- [ ] Nenhum código de Kafka, Debezium, CDC, pedidos, catálogo, auth ou Kubernetes é criado nesta fatia.
- [ ] Nenhum ADR novo além dos autorizados é escrito.
- [ ] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.

## Comments
