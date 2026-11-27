# 04: ADR-0002 — decisões técnicas do catálogo

**What to build:** um aluno lê como a necessidade de produto do catálogo virou decisão técnica. O ADR justifica linguagem, banco, contratos e eventos como resposta à especificação anterior, apresenta as alternativas consideradas e registra o padrão de domínio adotado. Nenhum código é escrito neste ticket.

**Blocked by:** 01 (Especificação de produto — catálogo)

**Status:** ready-for-agent

- [x] O ADR referencia a especificação de produto do catálogo como origem da decisão
- [x] Node.js com NestJS e Neo4j são justificados como resposta à necessidade de relacionar produtos, categorias e produtos relacionados
- [x] O contrato REST de consulta e o contrato gRPC de validação são registrados com suas decisões de implementação
- [x] Os eventos de produto no Kafka e o uso de JSON como formato base aparecem como decisão, com Avro citado como discussão futura
- [x] As alternativas consideradas — banco relacional e formato de evento diferente — aparecem com o motivo da não adoção
- [x] Liquibase aparece como mecanismo único de migração, com a ressalva da extensão Neo4j mantida pela comunidade
- [x] O padrão de domínio adotado é registrado, sem biblioteca compartilhada com os outros domínios
- [x] O ADR está numerado como 0002, publicado no site e com o build verificado
- [x] Nenhum código, contrato versionado, migração aplicada ou infraestrutura é criado neste ticket

## Comments

- 2026-11-27: implementado no commit `2bd92db`. O ADR canônico está em `docs/adr/0002-decisoes-tecnicas-do-catalogo.md`, publicado em `/adr/0002` e linkado a partir da especificação de produto do catálogo. Revisão nos eixos Standards e Spec aplicada antes do commit; o verificador cobre a origem no produto, as escolhas de stack com justificativas, REST e gRPC unária como decisões de implementação, Kafka/JSON com Avro diferido, as duas alternativas rejeitadas com motivos, Liquibase com a extensão comunitária, o padrão DDD tático sem biblioteca compartilhada e uma guarda contra decisões de outros domínios. Nenhum código, contrato versionado, migração aplicada ou infraestrutura foi criado.
