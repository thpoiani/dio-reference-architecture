# 03: ADR-0024 — ingestão/CDC

**What to build:** registrar a decisão de ingestão: CDC MySQL via Debezium, eventos Kafka CloudEvents como fonte de primeira classe, snapshot Neo4j opcional, sem CDC do PostgreSQL de pagamentos/CDE; frescor 5–15s; soft delete; versões e fallbacks.

**Blocked by:** None (can start immediately)

**Status:** in-progress

- [x] ADR-0024 criado em `docs/adr/` com status `accepted`.
- [x] Explica MySQL binlog (ROW/FULL), usuário de replicação e retenção.
- [x] Explica por que o PostgreSQL de pagamentos não entra no CDC e como os eventos cobrem o domínio.
- [x] Explica por que o Neo4j Community usa snapshot/eventos, não CDC.
- [x] Registra CloudEvents 1.0 e a ausência de schema registry.
- [x] Registra soft delete e a limitação do sink Iceberg.
- [x] Atualiza o índice de ADRs no site.
- [x] `npm test` na raiz continua verde.

## Comments

- 2026-12-02: `docs/adr/0024-ingestao-cdc-e-eventos.md` escrito e indexado em `fundamentos/adrs`. Build e `npm test` verdes. Commit pendente.
