# 06: Compose analytics, rede e profiles

**What to build:** criar o Compose separado do analytics, com rede `dados-analytics`, profiles `core`, `orchestration`, `bi` e `quality`, limites medidos e nenhuma porta de dados no host; atualizar `verify-rede` e a documentação de rede.

**Blocked by:** 04

**Status:** in-progress

- [x] `platform/analytics/compose.yaml` incluído no Compose raiz.
- [x] Rede `dados-analytics` criada com `internal: true`.
- [x] Kafka Connect e Debezium MySQL com as redes mínimas definidas no ADR-0025.
- [ ] Profiles `core`, `orchestration`, `bi` e `quality` declarados; `core` já tem serviços, os demais entram nos tickets 09–11.
- [x] Nenhum serviço de dados publica porta no host.
- [x] `verify-rede` valida a nova rede e os fluxos.
- [ ] Limites de memória/CPU medidos e documentados; limites iniciais declarados, medição nos tickets 08–11.

## Comments

- 2026-12-02: criado `platform/analytics/compose.yaml` com `analytics-postgres` (bases `polaris`, `airflow` e `superset`), `object-storage`, `polaris`, `trino`, `kafka-connect`, `dbt` e one-shots de bucket, bootstrap do Polaris, schemas do Trino, conectores e dbt. O Kafka entrou no profile `core` porque o Connect depende dele. `verify-rede` passou a exigir a rede `dados-analytics` e os serviços do esqueleto; resultado: **54 serviços, 7 redes**. `analytics-postgres` está healthy, o object storage responde na porta 9000 e o Polaris bootstrap/setup criou o catálogo `lakehouse` com sucesso.
- MinIO Community não está mais disponível nos registries (`unauthorized` no Quay e no Docker Hub). O laboratório usa **RustFS** como object storage S3-compatível, com alias `minio` para preservar os endpoints do desenho. ADR-0023/0024/0025, spec e tickets foram atualizados; MinIO continua como referência e SeaweedFS/Garage como alternativas. Commit pendente.
