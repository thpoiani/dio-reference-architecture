# 01: Webhook simulado e persistência em Postgres

**What to build:** um aluno sobe o laboratório com um único comando, envia o resultado do provedor por um webhook simulado e consulta o pagamento reconhecido. A repetição do mesmo resultado não duplica registro nem publicação, e a migração Postgres roda como serviço one-shot.

**Blocked by:** ADR-0004, ADR-0015, ADR-0016, ADR-0017 e ADR-0018

**Status:** ready-for-agent

- [x] Um único comando de Compose sobe o Postgres, aplica a migração Liquibase como serviço one-shot e inicia o serviço de pagamentos.
- [x] `POST /webhooks/pagamentos` aceita `eventoId`, `pedidoId` e `resultado` em JSON e devolve `201` com `id`, `pedidoId`, `resultado` e header `Location` na primeira chamada.
- [x] A repetição do mesmo `eventoId` devolve `200` com o resultado já reconhecido, sem novo registro.
- [x] `GET /pagamentos/{id}` devolve o resultado reconhecido e `GET /health` serve ao healthcheck.
- [x] Payload inválido, incluindo `resultado` fora de `aprovado` e `falhado`, devolve `400`.
- [x] A migração pode ser executada mais de uma vez sem duplicar a tabela, e o Postgres não publica porta no host.
- [x] A verificação roda como serviço one-shot no Compose e observa somente a borda HTTP; nenhum diretório de scripts é criado.
- [x] TDD com pytest cobre os casos de uso e a regra de idempotência com fakes em memória.
- [x] Nenhum código de Kafka, Debezium, CDC, pedidos, catálogo, auth ou Kubernetes é criado nesta fatia.
- [x] Nenhum ADR novo além dos autorizados é escrito.
- [x] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.

## Comments

- 2026-11-27: implementado no commit `9406b16`. O serviço FastAPI em Python 3.14 persiste em PostgreSQL 17 com migração Liquibase one-shot aplicada duas vezes, sem porta publicada no host. `POST /webhooks/pagamentos` devolve `201`, `Location` e o resultado reconhecido; a repetição do mesmo `eventoId` devolve `200` sem `Location`, e um payload conflitante com o mesmo identificador é ignorado. `GET /pagamentos/{id}` devolve o resultado, `GET /health` serve ao healthcheck e payload inválido devolve `400`. O verificador one-shot cobre esses comportamentos somente pela borda HTTP; a idempotência é atômica no banco por `INSERT ... ON CONFLICT (evento_id) DO NOTHING`, não por leitura e escrita separadas. TDD com pytest e fakes em memória cobriu os casos de uso, a idempotência, a compensação de publicação e a validação na adaptação HTTP; 10 testes passaram. Revisões Standards e Spec aplicadas antes do commit: validação movida de `api` para `infra/http` conforme ADR-0015, runtime fixado em `==3.14`, duplicated handlers e consultas reduzidos, `Location` limitado ao `201`, e a mensagem do verificador corrigida para não afirmar um comportamento que não observa. Nenhum remote, tag, mudança de visibilidade, Pages, publicação, conector CDC, consumidor de `pedido-criado` ou integração com pedidos foi criado. `npm test` na raiz e o verificador one-shot do Compose passaram.
