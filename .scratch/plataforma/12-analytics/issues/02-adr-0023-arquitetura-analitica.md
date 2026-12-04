# 02: ADR-0023 — arquitetura analítica/lakehouse

**What to build:** registrar a decisão de arquitetura analítica: lakehouse com Iceberg/Parquet, object storage S3-compatível (RustFS no laboratório; MinIO como referência), catálogo Polaris, Trino, dbt, Airflow, Great Expectations e Superset; camadas bronze/silver/gold; lake como cópia derivada; alternativas Delta/Hudi/warehouse/Dremio/Nessie.

**Blocked by:** None (can start immediately)

**Status:** in-progress

- [x] ADR-0023 criado em `docs/adr/` com status `accepted`.
- [x] Explica por que o lake é uma cópia derivada e não a fonte da verdade.
- [x] Registra a escolha Iceberg + Parquet + object storage S3-compatível (RustFS no lab; MinIO referência) + Polaris + Trino + dbt.
- [x] Registra Airflow, Great Expectations e Superset como serving/orquestração/qualidade.
- [x] Documenta alternativas (Delta, Hudi, warehouse, DuckDB, Dremio, Nessie, JDBC) e trade-offs.
- [x] Atualiza o índice de ADRs no site.
- [x] `npm test` na raiz continua verde.

## Comments

- 2026-12-02: `docs/adr/0023-arquitetura-analitica-e-lakehouse.md` escrito e indexado em `fundamentos/adrs`. Build e `npm test` verdes, com checagem no `verify-build.mjs`. Commit pendente.
