# Spec: Dados e Analytics

Status: em implementação incremental

## Problem Statement

Os bancos operacionais — MySQL de pedidos, Neo4j de catálogo e PostgreSQL de pagamentos — respondem ao caminho transacional. Consultas analíticas nesses bancos competem com o tráfego de operação e não oferecem uma visão cross-domain confiável. A Live 02 precisa de uma cópia analítica derivada, atualizada em near-real-time, que permita responder funil de compra e reconciliação de pagamentos sem onerar o OLTP, com governança e descoberta mínimas.

## Solution

Implementar um lakehouse local com:

- **Ingestão:** CDC MySQL via Debezium + eventos Kafka (CloudEvents) + snapshot Neo4j opcional.
- **Lakehouse:** Kafka Connect Iceberg sink → Iceberg v2/Parquet em object storage S3-compatível (RustFS no laboratório; MinIO como referência) → catálogo Polaris → Trino → dbt (bronze/silver/gold).
- **Qualidade:** dbt tests + Great Expectations em container/venv isolado, com Data Docs.
- **Orquestração:** Airflow com LocalExecutor, DAG `dbt build` → `gx checkpoint` → `publish Data Docs`.
- **BI:** Superset sobre Trino, com metrics mart e dashboard de funil/reconciliação.
- **Governança:** PII sintética + masking; catálogo de negócio e RBAC/contratos/observabilidade como discussão.

O stack roda em Compose separado, com rede `dados-analytics`, profiles `core`, `orchestration`, `bi` e `quality`, e nenhuma porta de dados no host. O PostgreSQL de pagamentos não entra no CDC; pagamentos entram pelos eventos `pagamento-aprovado`/`pagamento-falhado`.

## User Stories

1. Como analista, quero consultar funil e reconciliação sem tocar nos bancos operacionais.
2. Como engenheiro de dados, quero CDC e eventos idempotentes, com camadas bronze/silver/gold.
3. Como operador, quero orquestração, testes de qualidade e Data Docs.
4. Como gestor, quero métricas com definição única e um dashboard para decidir.
5. Como responsável por governança, quero catálogo/descoberta, PII mascarada e limites explícitos.
6. Como apresentador, quero uma demo reproduzível com queries, lineage e evidências.

## Out of Scope

- CDC do PostgreSQL de pagamentos e expansão da CDE.
- Deploy em nuvem, HA de produção e certificação PCI.
- Real-time sub-segundo; Flink/Spark no caminho principal.
- Hard deletes.
- Dremio, Soda, Elementary e DataHub no caminho principal.
- RBAC, data contracts e observabilidade de dados implementados; ficam conceituais.
- Demo de ML/AI; fica como futuro.
- PII real.

## Decisões e restrições

- **Frescor:** 5–15s no lake; batch para load inicial, backfill, snapshot e dbt.
- **Catálogo:** Polaris 1.9.1 com Postgres persistente; Nessie/JDBC como fallback.
- **Versões:** Kafka 4.4.0 (fallback 4.3.2), Debezium 3.7.1, Iceberg Connect 1.12.0 buildado, Trino 484 (fallback 478), Superset 6.1.0, Airflow 3.4.0, dbt-trino 1.12.0, Great Expectations 1.25.0, RustFS no laboratório (MinIO como referência). Sem alpha.
- **Deletes:** soft delete com `ExtractNewRecordState`/`__deleted`; o sink Iceberg ignora tombstones.
- **Rede:** `dados-analytics`; Kafka Connect em `interna` + `dados-analytics`; Debezium MySQL em `dados-pedidos` + `interna`/`dados-analytics`; snapshot Neo4j em `dados-catalogo` + `dados-analytics`.
- **Recursos:** 16 GB recomendados no host; o laboratório também foi validado em 4 GB com profiles alternados e limites medidos.
- **ADRs:** 0023 (arquitetura analítica/lakehouse), 0024 (ingestão/CDC), 0025 (rede/governança/segurança).

## Aceite

- `npm test` na raiz continua verde.
- `verify-rede` cobre a rede `dados-analytics` e os novos fluxos.
- `npm run verify:analytics` executa as consultas de verificação e cenário real contra o Trino.
- `down -v` + `up --profile core` sobe do zero com `seed-pedidos`, `trino-views-init` e `dbt` sem intervenção manual.
- `npm run prova:frescor` mede POST → bronze dentro da janela de 5–15s (referência: 12s).
- O pipeline produz as camadas bronze/silver/gold e responde às consultas de funil/reconciliação.
- Great Expectations publica Data Docs; Superset consulta Trino.
- A demo prova que as consultas analíticas não usam os bancos operacionais.
- A documentação da Live 02 no site descreve o que existe, o que é conceitual e o que ficou fora de escopo.

## Tickets

1. [Correções de consistência da Live 01](./issues/01-correcoes-live-01.md)
2. [ADR-0023 — arquitetura analítica/lakehouse](./issues/02-adr-0023-arquitetura-analitica.md)
3. [ADR-0024 — ingestão/CDC](./issues/03-adr-0024-ingestao-cdc.md)
4. [ADR-0025 — rede/governança/segurança](./issues/04-adr-0025-rede-governanca.md)
5. [MySQL binlog e usuário de replicação](./issues/05-mysql-binlog-replicacao.md)
6. [Compose analytics, rede e profiles](./issues/06-compose-analytics-rede.md)
7. [Kafka Connect, Debezium e Iceberg sink](./issues/07-kafka-connect-iceberg.md)
8. [Object storage, Polaris, Trino e dbt](./issues/08-minio-polaris-trino-dbt.md)
9. [Airflow, DAG e dbt tests](./issues/09-airflow-dag-dbt-tests.md)
10. [Great Expectations e Data Docs](./issues/10-great-expectations.md)
11. [Superset e acesso administrativo](./issues/11-superset-admin.md)
12. [Catálogo leve, PII/masking e governança](./issues/12-catalogo-pii-governanca.md)
13. [Site da Live 02 e verificação](./issues/13-site-live-02.md)
14. [CNCF, nuvem, ML/AI e streaming](./issues/14-avancado-cncf-nuvem-ml.md)

## Riscos

- Kafka 4.4 × Debezium 3.7 sem teste oficial; fallback 4.3.2.
- Iceberg sink sem artefato pronto e sem deletes; build próprio + soft delete.
- Polaris/object storage com `endpoint` interno; validar no smoke.
- Orçamento de 16 GB; profiles e limites medidos.
- Dependências do GX; container/venv isolado.
- MinIO Community source-only; o laboratório usa RustFS no mesmo contrato S3 e documenta SeaweedFS/Garage como alternativas.
- UIs administrativas sem RBAC; acesso restrito a `127.0.0.1` e risco documentado.
