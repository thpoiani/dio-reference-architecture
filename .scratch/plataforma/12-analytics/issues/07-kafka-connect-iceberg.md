# 07: Kafka Connect, Debezium e Iceberg sink

**What to build:** subir Kafka Connect com o conector Debezium MySQL e o Iceberg Kafka Connect sink, gravando os tópicos/CDC no catálogo Polaris/object storage (RustFS) com schema evolution e soft delete.

**Blocked by:** 05, 06

**Status:** in-progress

- [x] Tópicos de aplicação criados explicitamente (`criacao-topicos`) e backfill dependente deles.
- [x] `criacao-usuario-cdc` e `verificacao-cdc-mysql` no Compose de pedidos.
- [x] Dockerfile do Connect com Debezium MySQL 3.7.1 e runtime oficial do Iceberg 1.12.0 (`installDist` no host).
- [x] Conector Debezium MySQL com `ExtractNewRecordState` e `delete.handling.mode=rewrite`.
- [x] Config do sink Iceberg com catálogo REST, Polaris, object storage e `path-style-access`.
- [x] Build da imagem do Connect concluir (`dio-kafka-connect:local`).
- [x] Connector Debezium registrar e o snapshot CDC chegar ao lake.
- [x] Sink Iceberg criar `bronze.pedido_cdc` e o Trino conseguir consultar.
- [x] Smoke test provar escrita e leitura no lake (461 registros).

## Comments

- 2026-12-02: criação explícita dos tópicos `dio.catalogo.produto.v1`, `dio.pedidos.v1` e `dio.pagamentos.v1` implementada em `platform/mensageria/compose.yaml`; o `backfill-produtos` passou a depender de `criacao-topicos` e o race de `UNKNOWN_TOPIC_OR_PARTITION` foi eliminado no teste do backfill.
- O runtime oficial do Iceberg 1.12.0 não tem imagem/artefato pronto e o build dentro do Podman estourava o daemon Gradle. O `build-iceberg-runtime.sh` passou a buildar no host (JDK 21, `-Xmx6g`) e o Dockerfile copia `iceberg-runtime/lib` (190 MB, fora do Git).
- A imagem Debezium carregava todos os conectores e o worker morria por OOM. O Dockerfile remove todos os `debezium-connector-*` exceto MySQL, e o worker ficou com `mem_limit: 3g` e `KAFKA_HEAP_OPTS=-Xms512m -Xmx2g`. Ficou healthy.
- `debezium-mysql` está RUNNING; o snapshot criou o tópico `cdc.pedidos.pedido` com 461 pedidos. O sink precisou de `key.converter.schemas.enable=false` (a chave é JSON sem schema), `iceberg.control.topic=control-iceberg-v2` e reset dos groups `connect-iceberg-sink*`. O commit `5566908243455415135` gravou 461 registros em `iceberg.bronze.pedido_cdc`.
- O dbt construiu `silver.pedido` (461 linhas), `gold.funil_pedidos` (32 produtos) e `gold.reconciliacao_pagamentos` (461 pedidos, 181 com pagamento, 280 sem), com 11 testes verdes.
- Soft delete: o snapshot não tem deletes e o schema inicial não materializa `__deleted`; a estratégia segue documentada no ADR-0024 e no site, mas o dbt não referencia a coluna nesta versão.
- `connect-init` e `iceberg-sink-init` agora são idempotentes (não reiniciam conectores RUNNING). `polaris-bootstrap` ganhou `restart: on-failure` para falhas transitórias de conexão. Commit pendente.
