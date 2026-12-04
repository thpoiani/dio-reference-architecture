# 10: Great Expectations e Data Docs

**What to build:** adicionar Great Expectations em container/venv isolado, com expectation suites sobre as tabelas silver/gold, checkpoint no DAG e Data Docs HTML publicados no object storage e servidos no profile administrativo.

**Blocked by:** 08, 09

**Status:** in-progress

- [x] Imagem/venv do GX separada de dbt/Airflow.
- [x] Datasource Trino e suites para chaves, órfãos, estados e freshness.
- [x] Checkpoint executa no DAG e falha o pipeline quando uma expectativa crítica falha.
- [x] Data Docs gerados e publicados no object storage.
- [x] Acesso às Data Docs apenas no profile administrativo `127.0.0.1`.
- [x] Soda/Elementary documentados como comparação.

## Comments

- O GX 1.25.0 vive em um venv próprio (`/home/airflow/.gx-venv`) dentro da imagem do Airflow, com `sqlalchemy-trino==0.5.0` e `boto3`; o dbt não compartilha esse ambiente.
- O datasource `trino` aponta para `iceberg`; as suites são `silver_pedido`, `gold_funil_pedidos`, `gold_reconciliacao_pagamentos` e `bronze_snapshots_frescor`.
- A view `iceberg.bronze.pedido_cdc_snapshots` (criada no `trino-init`) normaliza o timestamp da tabela de metadados `$snapshots` para o Iceberg e permite a expectativa de freshness.
- O checkpoint `dados_analytics` falha a task quando qualquer suite crítica falha. Na execução validada: `gx-checkpoint: ok (4 suites, 4 validações)`.
- Os Data Docs vão para `s3://lakehouse/_quality/data_docs/` (58 objetos no último snapshot, incluindo histórico) e são servidos por nginx em `127.0.0.1:8090`, profile `quality`.
- Comparação documentada em `platform/analytics/README.md`: Soda tem contratos e checks declarativos; Elementary integra ao dbt e é mais leve para lineage/anomalias; GX foi escolhido pela suíte explícita, checkpoint e Data Docs didáticos.
