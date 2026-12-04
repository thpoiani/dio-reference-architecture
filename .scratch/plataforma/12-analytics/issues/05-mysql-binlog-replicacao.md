# 05: MySQL binlog e usuário de replicação

**What to build:** preparar o MySQL 8.4 de pedidos para CDC: habilitar binlog em ROW/FULL, `server_id`, retenção e um usuário dedicado com privilégios de replicação; verificar que o binlog está ativo e que o usuário consegue ler eventos.

**Blocked by:** 03, 04

**Status:** in-progress

- [x] `log_bin`, `binlog_format=ROW`, `binlog_row_image=FULL`, `server_id` e retenção configurados no Compose.
- [x] Usuário de replicação criado por migração/one-shot, sem reutilizar o usuário da aplicação.
- [x] Verificação one-shot lê `SHOW BINARY LOG STATUS`/`SHOW MASTER STATUS` e confirma ROW/FULL.
- [x] A aplicação de pedidos continua funcionando e os testes existentes passam.
- [x] A mudança é registrada no ADR-0024 e na spec.
- [x] Nenhuma porta nova é publicada.

## Comments

- 2026-12-02: MySQL 8.4.13 reconfigurado com `--log-bin=mysql-bin`, `--binlog-format=ROW`, `--binlog-row-image=FULL`, `--server-id=1` e retenção de 1 dia. O one-shot `criacao-usuario-cdc` cria `debezium@%` com `SELECT` em `pedidos.*` e `RELOAD, SHOW DATABASES, REPLICATION SLAVE, REPLICATION CLIENT` global. O `verificacao-cdc-mysql` passou (`verificacao-cdc-mysql: ok`). `npm test` da raiz e `verify:pedidos-layout` verdes; `verify-rede` passou com 41 serviços e 6 redes. A tentativa de smoke completo `verificacao-pedidos` parou em `backfill-produtos` com `UNKNOWN_TOPIC_OR_PARTITION`: após `down`, o Kafka recria o tópico via auto-create e o backfill lê metadata antes da criação terminar. É um race pré-existente (Kafka sem volume e sem criação explícita de tópicos), não do binlog/MySQL. A correção entra no ticket 07 (criação explícita dos tópicos + dependência do backfill). Commit pendente.
