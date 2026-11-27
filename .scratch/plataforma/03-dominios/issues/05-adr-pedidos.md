# 05: ADR-0003 — decisões técnicas de pedidos

**What to build:** um aluno lê como a necessidade de produto de pedidos virou decisão técnica. O ADR justifica linguagem, banco, contratos, validação via gRPC e eventos como resposta à especificação anterior, apresenta alternativas e registra o padrão de domínio adotado. Nenhum código é escrito neste ticket.

**Blocked by:** 02 (Especificação de produto — pedidos)

**Status:** ready-for-agent

- [x] O ADR referencia a especificação de produto de pedidos como origem da decisão
- [x] Java 21 com Spring Boot e MySQL são justificados como resposta à natureza do ciclo de vida do pedido
- [x] Os contratos REST de criação e consulta são registrados com suas decisões de implementação
- [x] A chamada gRPC unary ao catálogo é registrada como validação síncrona e camada anti-corrupção, com prazo e códigos de status explícitos
- [x] O evento de pedido criado no Kafka e o uso de JSON como formato base aparecem como decisão
- [x] As alternativas consideradas aparecem com o motivo da não adoção
- [x] O padrão de domínio adotado é registrado, sem biblioteca compartilhada com os outros domínios
- [x] O ADR está numerado como 0003, publicado no site e com o build verificado
- [x] Nenhum código, contrato versionado, migração aplicada ou infraestrutura é criado neste ticket

## Comments

- 2026-11-27: implementado no commit `ed3bc21`. O ADR canônico está em `docs/adr/0003-decisoes-tecnicas-de-pedidos.md`, publicado em `/adr/0003` e linkado a partir da especificação de produto de pedidos. Revisão nos eixos Standards e Spec aplicada antes do commit; o verificador cobre a origem no produto, Java 21/Spring Boot e MySQL com justificativa do ciclo de vida, REST com `POST /pedidos` e `GET /pedidos/{id}`, gRPC unary com camada anti-corrupção, prazo de 2 segundos e códigos de status explícitos, evento no Kafka em JSON, alternativas com motivos, DDD tático sem biblioteca compartilhada e guardas contra decisões de outros domínios. Nenhum código, contrato versionado, migração aplicada ou infraestrutura foi criado.
