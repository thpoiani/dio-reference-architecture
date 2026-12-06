---
title: ADR-0024 — Ingestão, CDC e eventos no lakehouse
slug: /0024
status: accepted
hide_table_of_contents: true
---

O laboratório tem MySQL de pedidos, Neo4j de catálogo e PostgreSQL de pagamentos. O MySQL não tem binlog configurado, o Neo4j Community não oferece CDC e o PostgreSQL está isolado na CDE. Os eventos de domínio já existem no Kafka com CloudEvents 1.0. Este ADR registra como os dados chegam ao lakehouse sem transformar os bancos operacionais em fonte de consulta analítica e sem ampliar a fronteira PCI. A decisão é `accepted` em 2026-12-02 para orientar a implementação da Live 02.

## Impacto e critérios

| Critério | Decisão deste ADR | Limite explícito |
| --- | --- | --- |
| Frescor | CDC e eventos contínuos; commits do Iceberg a cada 5–15s. | Não é real-time sub-segundo. |
| Carga no OLTP | Leitura do log de CDC, não consultas analíticas. | Binlog ocupa disco e exige retenção/limpeza. |
| Cobertura | MySQL CDC + eventos Kafka; Neo4j por snapshot/eventos. | PostgreSQL de pagamentos não entra no CDC. |
| PCI/CDE | Pagamentos entram pelos eventos, que já são fora da CDE. | O conector não recebe acesso ao Postgres da CDE. |
| Contrato | CloudEvents 1.0 structured em JSON; tópicos versionados. | Sem schema registry/Avro nesta etapa. |
| Deletes | Soft delete com `__deleted`. | O sink Iceberg ignora tombstones; hard delete fica fora. |
| Evolução | Schema evolution no Iceberg e tópicos versionados. | Compatibilidade de payload não é validada por registry. |

## Decisões

- **MySQL CDC com Debezium.** O MySQL 8.4 de pedidos passa a ter `log_bin`, `binlog_format=ROW`, `binlog_row_image=FULL`, `server_id` e retenção explícita. Um usuário dedicado de replicação é criado por rotina one-shot; a aplicação não reutiliza esse usuário. O conector Debezium MySQL 3.7.1 faz o snapshot inicial e acompanha as mudanças. O snapshot é a carga batch inicial; o stream é o caminho contínuo.

- **Eventos Kafka como fonte de primeira classe.** Os tópicos `dio.catalogo.produto.v1`, `dio.pedidos.v1` e `dio.pagamentos.v1` entram no lakehouse sem reconsultar os bancos. O envelope é CloudEvents 1.0 structured, com `id`, `source`, `type`, `subject`, `time` e `data`. O `id` do CloudEvent identifica o envelope, não o agregado; a correlação usa `produtoId`, `pedidoId` e `pagamentoId`.

- **Catálogo pelo evento, não pelo snapshot.** O catálogo já publica `produto-criado`, `produto-atualizado` e `relacionamento-alterado`, e o backfill publica o estado inicial. O caminho principal consome esses eventos. Um snapshot Neo4j é opcional e serve para demonstrar uma fonte sem CDC, especialmente as relações `RELACIONADO_A`; ele não é a dependência do pipeline.

- **Neo4j Community por snapshot/export.** A edição atual não oferece CDC. Se o snapshot for usado, ele é um one-shot que exporta nós/relações para Parquet ou CSV e entra no lake como batch. A decisão não depende de plugin APOC nem de edição Enterprise.

- **PostgreSQL de pagamentos fora do CDC.** O Postgres está na CDE e o ADR-0017 deixou o CDC apenas preparado, não executado. Fazer CDC dele exigiria um processo dual-homed na CDE, filtro de colunas e expansão formal do escopo PCI. O caminho escolhido é consumir `pagamento-aprovado` e `pagamento-falhado`, que já carregam apenas `pagamentoId`, `pedidoId` e `resultado`. A CDE permanece como está.

- **Kafka Connect com Iceberg sink.** O Connect usa Debezium MySQL e o Iceberg Kafka Connect sink 1.12.0, com catálogo REST do Polaris e object storage S3-compatível via S3FileIO. O sink grava tabelas Iceberg v2 e faz auto-create/evolução de schema. O worker usa replication factor 1 no laboratório de um broker; os tópicos internos do Connect também usam RF=1.

- **Nota de implementação (2026-12-02).** O object storage do laboratório é RustFS; MinIO permanece a referência e o alias `minio` mantém os endpoints. O sink usa `path-style-access` e chaves estáticas no laboratório.

- **Soft delete.** O sink 1.12.0 ignora tombstones. O SMT `ExtractNewRecordState` marca `__deleted` e o dbt filtra ou sinaliza a linha. O laboratório não executa hard delete; um MERGE/compaction periódico é evolução. A limitação é documentada para não prometer delete físico.

- **Frescor de 5–15s.** O intervalo de commit do sink é configurado para 5–15s; o Trino vê a nova snapshot após o commit. O CDC em si é contínuo; a latência percebida é a soma do commit e da consulta. Batch permanece para load inicial, backfill, snapshot e transformações dbt.

- **Versões e fallbacks.** Kafka 4.4.0 (fallback 4.3.2 se o smoke com Debezium 3.7.1 falhar), Debezium 3.7.1, Iceberg Connect 1.12.0, Polaris 1.9.1, Trino 484 (fallback 478), dbt-trino 1.12.0 e RustFS como S3-compatível do laboratório. O Debezium 3.8 alpha fica fora do caminho principal.

- **Schema e contratos.** Os eventos usam JSON sem schema registry/Avro. O Iceberg faz evolução de schema; a compatibilidade de payload é verificada por testes de contrato e pela documentação dos campos. Um schema registry (Apicurio/Confluent) fica como evolução, não como dependência da Live 02.

## Alternativas consideradas

- **CDC em todos os bancos, incluindo PostgreSQL:** rejeitado porque o Postgres está na CDE e o custo de conformidade não se paga para o valor didático; os eventos já cobrem o resultado do pagamento.
- **Somente batch/ELT:** simples, mas não demonstra near-real-time nem o valor do CDC; o caso de uso de funil perderia as transições de estado.
- **Somente eventos, sem CDC:** perde as mudanças de estado da tabela `pedido`, que não são publicadas como evento. O funil precisa delas.
- **Neo4j CDC via Enterprise:** resolveria o catálogo em tempo real, mas muda a edição e o licenciamento; o custo não se justifica para uma fonte que já publica eventos.
- **Flink/Spark no lugar do Kafka Connect:** mais poderoso para windowing e transformação contínua, mas adiciona um cluster e um modelo de programação; fica como evolução para stream processing.
- **Schema registry/Avro desde o início:** melhor contrato, mas o laboratório prioriza legibilidade e baixo atrito; fica como evolução.
- **Hard delete com MERGE/compaction:** necessário se o domínio apagar linhas; o domínio atual não apaga. Fica como evolução.

## Consequências

O MySQL de pedidos muda de configuração e ganha um usuário de replicação; o Compose ganha Kafka Connect, Debezium e o sink Iceberg; o lake passa a receber CDC e eventos. A operação ganha custo de binlog, Connect e commits do Iceberg. Em troca, o funil e a reconciliação passam a ser calculados sem consultar o OLTP, e a CDE permanece intocada. A arquitetura do lake é detalhada no [ADR-0023](./0023-arquitetura-analitica-e-lakehouse.md); a rede e a governança no [ADR-0025](./0025-rede-governanca-e-seguranca-do-analytics.md).
