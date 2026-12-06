---
title: ADR-0023 — Arquitetura analítica e lakehouse
slug: /0023
status: accepted
hide_table_of_contents: true
---

A topologia alvo da [abertura](/) já apontava para um lakehouse com “Iceberg no MinIO · Trino · dbt”, mas o laboratório só tem bancos operacionais e eventos. Consultas analíticas nesses bancos competem com o tráfego transacional e não oferecem uma visão cross-domain. Este ADR registra a decisão de arquitetura analítica: uma cópia derivada, atualizada em near-real-time, organizada em camadas e consultada fora dos sistemas de operação. A decisão é `accepted` em 2026-12-02 para orientar a implementação da Live 02.

## Impacto e critérios

| Critério | Decisão deste ADR | Limite explícito |
| --- | --- | --- |
| Isolamento do OLTP | Consultas analíticas vão para Trino/Iceberg; o OLTP só paga o custo de leitura do log de CDC. | CDC tem custo de retenção de binlog e de rede. |
| Frescor | Near-real-time de 5–15s para CDC/eventos; batch para load inicial, backfill e transformações. | Sub-segundo/streaming contínuo exige Flink/Spark e fica fora do caminho principal. |
| Consistência | O lake é cópia derivada; MySQL, Neo4j e PostgreSQL continuam fontes da verdade. | Consistência eventual; não há write-back. |
| Evolução | Iceberg v2 com schema evolution, snapshots e time travel. | O sink usado na Live 02 ignora tombstones; hard delete fica fora. |
| Portabilidade | S3/MinIO, catálogo REST e SQL padrão reduzem lock-in. | O laboratório não é HA nem multi-região. |
| Governança | Owner, domínio, classificação e masking desde o início. | Catálogo de negócio, RBAC e contratos são evolução. |

## Decisões

- **Lakehouse, não data warehouse monolítico.** O lakehouse combina armazenamento de objetos, formato de tabela aberto e mecanismo de consulta. A camada de serving pode ser exposta como warehouse lógico, mas o armazenamento e o catálogo permanecem abertos.

- **Camadas bronze/silver/gold.** `bronze` guarda o dado bruto de CDC/eventos; `silver` conforma, limpa, deduplica e normaliza; `gold` entrega marts para funil e reconciliação. dbt constrói `silver` e `gold`; `bronze` é escrito pela ingestão.

- **Iceberg v2 + Parquet no MinIO.** Parquet é o formato de arquivo; Iceberg é o formato de tabela. O MinIO fornece a API S3 e mantém o laboratório local. A escolha preserva o caminho para S3, ADLS e GCS sem reescrever a modelagem.

- **Nota de implementação (2026-12-02).** As imagens MinIO Community deixaram de ser publicadas nos registries usados pelo laboratório. A implementação usa **RustFS**, S3-compatível, no mesmo contrato S3/path-style, com o alias `minio` preservando os endpoints do desenho (`http://minio:9000`). MinIO permanece a referência conceitual; SeaweedFS e Garage são alternativas documentadas.

- **Catálogo Polaris com Postgres.** O catálogo é obrigatório para Iceberg: resolve metadados, schema, snapshots e localização. Apache Polaris 1.9.1 expõe Iceberg REST, RBAC e credential vending e conversa com Trino e Kafka Connect. O metastore relacional usa Postgres persistente; o modo in-memory perde o catálogo no restart e não é o padrão. Nessie e o catálogo JDBC ficam como fallback.

- **Trino como mecanismo de consulta.** Trino lê o catálogo REST e executa as consultas analíticas. O caminho principal não inclui conectores para MySQL, Neo4j ou Postgres operacionais: federação é uma opção com custo e risco, não a arquitetura padrão. A federação é discutida como fundamento e pode ser demonstrada em profile isolado.

- **dbt como camada de transformação.** dbt-trino implementa limpeza, normalização, deduplicação, agregação, junções e marts. Testes estruturais (`unique`, `not_null`, `relationships`, `accepted_values`) ficam no projeto; Great Expectations cobre expectativas independentes e Data Docs.

- **Airflow como orquestração.** Airflow 3.4 com LocalExecutor executa `dbt build`, o checkpoint do Great Expectations e a publicação das Data Docs. O orquestrador não substitui a transformação nem a qualidade; ele coordena dependências, retries e evidência.

- **Superset como serving/BI.** Superset consulta Trino para dashboards e exploração. As métricas de decisão vivem em um metrics mart no dbt; um semantic layer dedicado (dbt Semantic Layer/Cube/Dremio) fica como evolução.

- **Near-real-time com batch.** A ingestão é CDC/eventos; o load inicial, o backfill, o snapshot Neo4j e as transformações dbt são batch. O desenho é híbrido, não “tudo streaming”.

- **Versões e fallbacks.** Kafka 4.4.0 (fallback 4.3.2), Debezium 3.7.1, Iceberg Kafka Connect 1.12.0 buildado, Polaris 1.9.1, Trino 484 (fallback 478), Superset 6.1.0, Airflow 3.4.0, dbt-trino 1.12.0, Great Expectations 1.25.0 e RustFS como S3-compatível do laboratório. Pares sem teste oficial ganham smoke test e fallback documentado. Sem alpha no caminho principal.

- **O lake não é fonte da verdade.** Não há write-back para os sistemas operacionais nem reverse ETL. O lake é reconstruível a partir de CDC, eventos e snapshots; a reprodutibilidade é parte do contrato.

## Alternativas consideradas

- **Data warehouse tradicional (Redshift/BigQuery/Snowflake/Synapse):** excelente para SQL e governança, mas engessa o laboratório em um fornecedor e não demonstra o caminho aberto de lakehouse. Fica como paralelo de nuvem.
- **Delta Lake ou Hudi:** alternativas válidas; Iceberg foi escolhido por maturidade do ecossistema Trino/Polaris, snapshots e portabilidade. Delta/Hudi ficam como comparação.
- **Parquet puro sem formato de tabela:** simples, mas sem schema evolution, snapshots, time travel e catálogo transacional. Rejeitado como base do lake.
- **DuckDB como engine principal:** ótimo para exploração local, mas não é o mecanismo compartilhado de serving para o cenário multi-fonte. Fica como alternativa leve.
- **Dremio como query/semantic layer:** poderia simplificar BI e semantic layer, mas duplicaria o motor e aumentaria o consumo. Fica como comparação/evolução.
- **Data mesh/data products desde o início:** organizacionalmente interessante, mas cedo para um laboratório de uma plataforma. Fica como discussão avançada.

## Consequências

O laboratório ganha um Compose de analytics separado, a rede `dados-analytics`, catálogo Polaris, RustFS (S3), Trino, dbt, Airflow, Great Expectations e Superset. O custo operacional sobe: mais serviços, mais memória e mais superfície de configuração. Em troca, as consultas analíticas deixam de competir com o OLTP e o curso ganha um caminho reproduzível de engenharia de dados. A rede e os controles são detalhados no [ADR-0025](./0025-rede-governanca-e-seguranca-do-analytics.md); a ingestão e o CDC no [ADR-0024](./0024-ingestao-cdc-e-eventos.md).
