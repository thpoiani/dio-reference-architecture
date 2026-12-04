# 14: CNCF, nuvem, ML/AI e streaming

**What to build:** adicionar ao Avançado a subseção “Evolução cloud-native (CNCF)”, os paralelos AWS/Azure/GCP, a discussão de ML/AI e a de Flink/Spark, retenção/compaction/FinOps; sem implementar novos componentes.

**Blocked by:** 02, 13

**Status:** in-progress

- [x] Subseção CNCF com CloudEvents, Strimzi, NATS, KEDA, Argo, Rook/CubeFS/Longhorn/Velero, OpenTelemetry/Prometheus/Thanos/Cortex, OPA/Kyverno/SPIFFE/Falco, OpenCost e Kubeflow/KServe/FEAST/MLflow/vector DBs.
- [x] Nota explícita de que Kafka, Trino, MinIO, Iceberg, Polaris, dbt, Airflow e Superset não são CNCF.
- [x] Tabela de paralelos AWS/Azure/GCP.
- [x] Discussão de ML/AI: feature store, registry, serving, text-to-SQL/RAG e guardrails.
- [x] Discussão de streaming: Flink/Spark, windowing, retenção, compaction e FinOps.
- [x] Nenhum componente novo no Compose.

## Comments

- Conteúdo publicado em `website/docs/curso/analytics/avancado.mdx`.
- A seção CNCF organiza eventos, elasticidade, entrega, storage, observabilidade, segurança, ML e bancos vetoriais, com a ressalva explícita de que o caminho principal não é CNCF.
- A tabela de nuvem cobre object storage, catálogo, query, orquestração, streaming, BI e segredos em AWS/Azure/GCP.
- ML/AI discute feature store (Feast), registry (MLflow), serving (KServe), text-to-SQL/RAG e guardrails; nenhum agente é implementado.
- Streaming discute Flink/Spark, windowing/watermarks, exactly-once, retenção, compaction e FinOps; o laboratório continua no caminho Connect + Iceberg.
- Nenhum serviço ou imagem foi adicionado ao Compose por este ticket.
