# 01: Criação e consulta de pedidos

**What to build:** um aluno sobe o laboratório com um único comando, cria um pedido pela borda REST e consulta seu estado. O ciclo de vida começa em Criado e pode ser acompanhado, com MySQL migrado como serviço one-shot e verificação apenas pelas bordas.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] Um único comando de Compose sobe o MySQL, aplica a migração como serviço one-shot e inicia o serviço de pedidos.
- [x] `POST /pedidos` cria um pedido em estado Criado e devolve identificador, referência ao produto e estado na resposta.
- [x] `GET /pedidos/{id}` devolve o estado atual do ciclo de vida usando os termos do glossário.
- [x] A migração pode ser executada mais de uma vez sem duplicar dados.
- [x] A verificação roda como serviço one-shot no Compose e observa somente a resposta REST; nenhum diretório de scripts é criado.
- [x] Nenhum código de catálogo, pagamentos, gRPC ou Kafka é criado nesta fatia, e nenhum ADR novo além dos autorizados é escrito.
- [x] Este ticket é fechado com comentário apontando o commit que o implementou, completando o rastro SDD.

## Comments

- 2026-11-27: implementado no commit `eb5ef8b`. O serviço Spring Boot em Java 21 persiste em MySQL 8.4 com migração Liquibase one-shot aplicada duas vezes; `POST /pedidos` devolve `201`, `Location` e estado `Criado`, `GET /pedidos/{id}` devolve o estado atual, e `GET /health` serve ao healthcheck. O verificador one-shot cobre criação, consulta, 404, 400 e a migração repetida pela borda REST. TDD com JUnit 5 cobriu criação, consulta e as transições permitidas pelo agregado: `CREATED → VALIDATED|CANCELLED` e `VALIDATED → COMPLETED`; `Concluído` continua reconhecido, mas sem rota nesta etapa. Revisões Standards e Spec aplicadas antes do commit: removidas as dependências e configurações de gRPC/Kafka desta fatia, o MySQL passou a usar usuário `pedidos` sem publicar a porta 3306, a conversão do estado para o texto do glossário foi movida para `infra/http`, a validação do request ficou em `infra/http`, e `target/` passou a ser ignorado. A transição irrestrita do agregado virou regra explícita com teste de rejeição. Nenhum remote, tag, mudança de visibilidade, Pages, publicação, serviço de pagamentos, gRPC ou Kafka foi criado. `mvn test`, `npm test` na raiz e o verificador one-shot do Compose passaram.
