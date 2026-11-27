# 05: ADR-0003 — decisões técnicas de pedidos

**What to build:** um aluno lê como a necessidade de produto de pedidos virou decisão técnica. O ADR justifica linguagem, banco, contratos, validação via gRPC e eventos como resposta à especificação anterior, apresenta alternativas e registra o padrão de domínio adotado. Nenhum código é escrito neste ticket.

**Blocked by:** 02 (Especificação de produto — pedidos)

**Status:** ready-for-agent

- [ ] O ADR referencia a especificação de produto de pedidos como origem da decisão
- [ ] Java 21 com Spring Boot e MySQL são justificados como resposta à natureza do ciclo de vida do pedido
- [ ] Os contratos REST de criação e consulta são registrados com suas decisões de implementação
- [ ] A chamada gRPC unary ao catálogo é registrada como validação síncrona e camada anti-corrupção, com prazo e códigos de status explícitos
- [ ] O evento de pedido criado no Kafka e o uso de JSON como formato base aparecem como decisão
- [ ] As alternativas consideradas aparecem com o motivo da não adoção
- [ ] O padrão de domínio adotado é registrado, sem biblioteca compartilhada com os outros domínios
- [ ] O ADR está numerado como 0003, publicado no site e com o build verificado
- [ ] Nenhum código, contrato versionado, migração aplicada ou infraestrutura é criado neste ticket
