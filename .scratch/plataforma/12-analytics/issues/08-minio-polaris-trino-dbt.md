# 08: Object storage, Polaris, Trino e dbt

**What to build:** subir object storage S3-compatível (RustFS no laboratório; MinIO como referência), Polaris (Postgres) e Trino; criar o catálogo Iceberg e as camadas bronze/silver/gold; implementar modelos dbt para funil e reconciliação, com métricas e testes estruturais.

**Blocked by:** 02, 04, 06

**Status:** in-progress

- [x] Object storage S3-compatível com bucket do lakehouse e política de acesso.
- [x] Polaris 1.9.1 com Postgres, bootstrap e catálogo S3/object storage.
- [x] Trino 484 lendo o catálogo REST.
- [x] dbt-trino com sources, modelos bronze/silver/gold e `profiles.yml`.
- [x] Modelos de funil e reconciliação usando `produtoId`, `pedidoId` e `pagamentoId`.
- [x] `dbt build` roda do zero e é idempotente.
- [x] Consultas no Trino não acessam MySQL/Neo4j/Postgres operacionais.

## Comments

- 2026-12-02: `analytics-postgres` criou as bases `polaris`, `airflow` e `superset`; `bucket-init` criou `s3://lakehouse` no RustFS; `polaris-bootstrap` criou o realm/root e `polaris-setup` criou o catálogo `lakehouse` com grant `CATALOG_MANAGE_CONTENT`. O Trino 484 subiu com o catálogo REST e `trino-init` criou `iceberg.bronze`, `iceberg.silver` e `iceberg.gold`.
- `dbt build` criou `silver.pedido` (461 linhas), `gold.funil_pedidos` (32 produtos; `prod-01` com 71 pedidos, 30 concluídos) e `gold.reconciliacao_pagamentos` (461 pedidos, 181 com pagamento, 280 sem), com 11 testes verdes. As consultas usam apenas Trino/Iceberg.
- A imagem `dio-dbt:local` instala `dbt-trino==1.12.0`; o `wait.py` aguarda a tabela `bronze.pedido_cdc`. O `profiles.yml` usa `http_scheme: http` e o teste `accepted_values` foi movido para `arguments` (dbt 1.12).
- Para o rerun idempotente, os modelos usam `on_table_exists: drop`; o Polaris recebeu `polaris.config.drop-with-purge.enabled=true` no bootstrap/setup. O segundo `dbt build` passou com 11 testes verdes.
- O pacote `platform/analytics/queries/` tem 12 consultas de verificação e cenário real (volume, qualidade, funil, reconciliação, baixa conversão, volume por dia, snapshots, pedidos sem pagamento, consistência, frescor, PII e governança). `npm run verify:analytics` executa todas e valida invariantes.
- O sink Iceberg é append-only e pode repetir linhas em replay/restart. A silver deduplica por `id` com prioridade de estado; `02-qualidade-cdc.sql` separa `bronze_linhas` de `bronze_pedidos_unicos` e exige que todo id do bronze apareça na silver. O teste `unique_pedido_id` voltou a passar.
- Subida limpa (`down -v` + `up --profile core`) validada com `seed-pedidos` (30 pedidos), `trino-views-init` (view de snapshots após a tabela existir) e `dbt build` com 18 testes. O `verify:analytics` fechou em 30 pedidos/10 produtos.
- A prova incremental `npm run prova:frescor` mediu 12s do POST ao bronze e 4s desde o último commit. Para isso, o Connect usa `offset.flush.interval.ms=1000` e o sink `iceberg.control.commit.interval-ms=5000`. Commit pendente.
