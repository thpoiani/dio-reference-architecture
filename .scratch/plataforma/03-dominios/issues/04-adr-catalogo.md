# 04: ADR-0002 — decisões técnicas do catálogo

**What to build:** um aluno lê como a necessidade de produto do catálogo virou decisão técnica. O ADR justifica linguagem, banco, contratos e eventos como resposta à especificação anterior, apresenta as alternativas consideradas e registra o padrão de domínio adotado. Nenhum código é escrito neste ticket.

**Blocked by:** 01 (Especificação de produto — catálogo)

**Status:** ready-for-agent

- [ ] O ADR referencia a especificação de produto do catálogo como origem da decisão
- [ ] Node.js com NestJS e Neo4j são justificados como resposta à necessidade de relacionar produtos, categorias e produtos relacionados
- [ ] O contrato REST de consulta e o contrato gRPC de validação são registrados com suas decisões de implementação
- [ ] Os eventos de produto no Kafka e o uso de JSON como formato base aparecem como decisão, com Avro citado como discussão futura
- [ ] As alternativas consideradas — banco relacional e formato de evento diferente — aparecem com o motivo da não adoção
- [ ] Liquibase aparece como mecanismo único de migração, com a ressalva da extensão Neo4j mantida pela comunidade
- [ ] O padrão de domínio adotado é registrado, sem biblioteca compartilhada com os outros domínios
- [ ] O ADR está numerado como 0002, publicado no site e com o build verificado
- [ ] Nenhum código, contrato versionado, migração aplicada ou infraestrutura é criado neste ticket
