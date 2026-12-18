# Observabilidade — Live 03

Stack local de logs, métricas e traces com:

```text
apps/Caddy/Kong (stdout JSON)
  → Docker fluentd log driver
  → Fluent Bit (log router)
  → OpenTelemetry Collector (fluent_forward + OTLP)
  → OpenObserve
```

O runtime é **Docker Desktop**. O Podman continua como fallback apenas para os
serviços das Lives 01/02; o log driver `fluentd` é específico do Docker.

## Subir

```sh
npm run up:observability
```

O script usa o stack único da Live 03:

```sh
docker compose -f compose.live03.observability.yaml \
  --profile core --profile observability up -d --build
```

O `compose.observability.yaml` é incluído por esse arquivo e troca o log driver
de `catalogo`, `pedidos`, `pedidos-mensageria`, `pedidos-projecao`,
`pagamentos`, `pagamentos-mensageria`, `caddy`, `kong` e
`simulador-observabilidade` para `fluentd`, com endereço
`host.docker.internal:24224`. O root file também habilita `backfill-produtos` e
`pedidos-projecao` no profile `observability` para o checkout completo.

## Simulador contínuo

O serviço `simulador-observabilidade` executa `simulador.mjs` e chama a borda
(`http://caddy:8080`) a cada `SIMULADOR_INTERVALO_MS` (padrão 3000 ms),
alternando fluxo de catálogo, checkout aprovado, checkout com pagamento
recusado, 404 de produto, 409 de produto duplicado e listagem. Os logs JSON do
simulador também vão para o OpenObserve, com `service_name=simulador-observabilidade`.

Além dos cenários de erro do simulador, pare `pagamentos` por alguns segundos
para gerar 5xx na borda e exercitar `lab_erro_borda_5xx`; `start pagamentos`
mostra a recuperação.

## UIs e portas

| Serviço | Endereço | Observação |
| --- | --- | --- |
| OpenObserve | `http://127.0.0.1:8091` | `admin@example.local` / `Observe-lab1!` |
| Fluent Forward | `127.0.0.1:24224` | receptor do log router no host |
| OTLP gRPC/HTTP | interno `4317`/`4318` | sem porta pública |

Streams padrão no OpenObserve: `dio` para logs e traces; métricas usam nomes
derivados de cada métrica. A retenção é de 3 dias (`ZO_COMPACT_DATA_RETENTION_DAYS`).

## Evidência

```sh
npm run verify:observability
```

O script:

1. confere `openobserve`, `otel-collector`, `fluent-bit` e `mysql-atividade-dbm`;
2. cria um log de teste via **Docker fluentd driver**;
3. procura o log no stream `dio` pela API do OpenObserve;
4. gera uma requisição ao catálogo e procura um trace `service_name=catalogo`;
5. valida activity samples do Database Monitoring MySQL em `_o2_dbm_server`;
6. valida os **3 dashboards** e os **3 alertas** provisionados;
7. imprime um deep link de trace.

Exemplo de saída:

```text
OpenObserve: ok
log driver: observability-check-408dc4e2
dashboards: 3 · alertas: 3
trace: f3e227e69326dd6052e48b98a71401fd · request handler - /health · catalogo
UI: http://127.0.0.1:8091/web/traces/trace-details?trace_id=...&stream=dio&...&org_identifier=default
```

## Métricas e Database Monitoring do MySQL

O `otel-collector` roda no pipeline de métricas os receivers `mysql` e
`sql_query/mysql_limits`. O collector entra na rede interna `dados-pedidos` e
o one-shot `criacao-usuario-otel-mysql` cria o usuário local `otel` com
`SELECT`, `PROCESS`, `REPLICATION CLIENT` e `SELECT` em
`performance_schema.*`; o MySQL continua sem porta publicada no host.

As métricas aparecem no OpenObserve em streams `mysql_*` (por exemplo,
`mysql_threads`, `mysql_locks`, `mysql_buffer_pool_usage` e o gauge customizado
`mysql_connection_max`). O MySQL de pedidos sobe com `--performance-schema=ON`,
necessário para o Database Monitoring coletar activity samples/top queries
(`mysql/dbm_events`) e as receitas SQL de locks/tabelas/índices.

No Database Monitoring, o pipeline dedicado envia para o stream de logs
`_o2_dbm_server`:

- `mysql/dbm_events` (`db.server.query_sample` e `db.server.top_query`):
  activity samples e top queries do receiver nativo `mysql`, com o bloco
  `events:` explícito no topo do receiver (desde o contrib 0.148 ambos vêm
  desligados por padrão);
- `sql_query/mysql_locks`, `sql_query/mysql_table_stats` e
  `sql_query/mysql_index_stats`: receitas SQL do contrato DBM, passando por
  `filter/dbm` e pelo exporter `otlp_http/openobserve_dbm`;
- `logs/dbm_events` não passa por `filter/dbm`, porque eventos nativos não têm
  as tags `o2_recipe`/`o2_*_event`.

O OpenObserve 1.1.2 recebe OTLP em `_o2_dbm_server` e canonicaliza os eventos
`db.server.query_sample`/`db.server.top_query` para `o2_dbm_*` (kind
`activity`/`top_query`). No build OSS, as receitas de blocking/table/index são
Enterprise-only: ficam armazenadas cruas e não aparecem nas páginas de
Deadlocks/Blocked queries/Table Health (que retornam 403), mas não atrapalham
métricas, load, activity e top queries.

O serviço `mysql-atividade-dbm` mantém uma sessão ativa (`SELECT SLEEP(12)` no
schema `pedidos`) para o gráfico de load/Activity ter amostras estáveis, já que
o receiver só amostra sessões ativas no instante do scrape e as queries do
simulador são curtas.

O painel fica em **Infra > Databases**. Para abrir direto no MySQL de pedidos:

```text
http://127.0.0.1:8091/web/infra/databases/metrics?org_identifier=default&period=1h&system=mysql&instance=mysql&namespace=pedidos
```

`instance=mysql` é o host sem porta: o receiver publica
`mysql_instance_endpoint=mysql:3306` nas métricas e o servidor-vantage normaliza
`mysql:3306` para `mysql`. O catálogo de métricas `mysql_*` só aparece na UI
depois que o WAL de métricas vira arquivo e o `stream_stats` é atualizado; no
compose de laboratório ficam `ZO_MAX_FILE_RETENTION_TIME=30`,
`ZO_CALCULATE_STATS_INTERVAL=15` e `ZO_DB_MONITORING_ROLLUP_INTERVAL_SECS=60`,
então a primeira carga fica visível em cerca de 1–2 min (depois é contínua).

Consulta útil em **Logs** (stream `_o2_dbm_server`):

```sql
SELECT _timestamp, o2_dbm_kind, o2_dbm_engine, o2_dbm_instance,
       o2_dbm_database, o2_dbm_activity_query
FROM "_o2_dbm_server"
WHERE o2_dbm_kind = 'activity'
ORDER BY _timestamp DESC
LIMIT 20
```

## Instrumentação

| Stack | Mecanismo | Cobertura |
| --- | --- | --- |
| catálogo | `auto-instrumentations-node` | HTTP, Express, DB, Kafka |
| pedidos | Java agent 2.34.0 | HTTP, JDBC, gRPC, Kafka |
| pagamentos | `opentelemetry-distro` | FastAPI, gRPC, psycopg, urllib |
| Caddy | `tracing` nativo + `metrics { otlp }` | requisição HTTP e métricas |
| Kong | plugin `opentelemetry` | router, balancer, plugins |

O Compose base mantém `OTEL_SDK_DISABLED=true`; o override liga a exportação.
Logs continuam no stdout: ECS no Spring, `ConsoleLogger({ json: true })` no Nest
e `python-json-logger` no FastAPI. O exporter de logs OTel fica desligado.

## Dashboards, alertas e provisionamento

`platform/observability/openobserve-init.mjs` cria, de forma idempotente:

- **Golden Signals · DIO** — tráfego, latência, erros e spans com erro;
- **Trace Explorer · DIO** — spans/traces por serviço, operações e traces lentos;
- **Edge e Provedor · DIO** — borda Caddy/Kong e latência do provedor;
- alertas `lab_erro_spans`, `lab_latencia_pagamentos` e `lab_erro_borda_5xx`;
- destino `lab-webhook` (webhook público de laboratório, não um pager).

Para rodar manualmente:

```sh
docker compose --profile observability run --rm openobserve-init
```

## MCP e skill

O OpenObserve expõe MCP em `http://127.0.0.1:8091/api/default/mcp` com
`SearchSQL`, `GetLatestTraces`, `StreamList` e `StreamSchema`. A skill
`.agents/skills/openobserve-troubleshooting/SKILL.md` define o fluxo
detect → triage → correlate → mitigate → learn, com guardrails para não executar
mudança destrutiva sem confirmação humana. O guia de conexão via MCP/CLI,
construção de skills e referências (incluindo o `@skill-creator` da Anthropic) está
em `website/docs/curso/observabilidade/agentes-ia.mdx` no site
(`/observabilidade/agentes-ia`).

## Trace de checkout

Com a projeção de produtos populada (`backfill-produtos` + `pedidos-projecao`),
o checkout completo atravessa Caddy → Kong → pedidos → pagamentos → PostgreSQL
→ provedor. O trace de referência tem 19 spans e cerca de 2,1 s no total.

## NestJS 12 e zero-code

O catálogo usa o setup zero-code documentado:

```sh
node --experimental-loader=@opentelemetry/instrumentation/hook.mjs \
  --import @opentelemetry/auto-instrumentations-node/register dist/main.js
```

O `OTEL_SDK_DISABLED=true` fica no Compose base; o override de observabilidade
liga o SDK. O logger nativo do Nest está em JSON (`ConsoleLogger({ json: true,
flattenParams: true })`) com um wrapper que adiciona `trace_id`/`span_id` do
span ativo.

**Limite conhecido:** `@opentelemetry/instrumentation-nestjs-core` ainda não
suporta NestJS 12. O zero-code gera spans de HTTP/Express/DB/Kafka, mas não
spans de controller/provider. O próximo passo é um interceptor pequeno para
controllers; não usamos `@nestjs/observe` para manter o backend vendor-neutral.

## Por que `Retain_Metadata_In_Forward_Mode Off`

Fluent Bit 5.x envia metadata no modo Forward por padrão. O receiver
`fluent_forward` do Collector não lê esse formato e descarta os logs
silenciosamente. O sintoma no debug é:

```text
failed to parse forward mode e: unknown type of value ... at Time at Entries/0
```

O `fluent-bit.conf` define `Retain_Metadata_In_Forward_Mode Off` e remove o
campo `log` depois de extrair `message`/`service_name`/`severity_text`.

## Docker Desktop e Linux

O endereço `host.docker.internal` é o caminho do Docker Desktop. Em Linux, o
driver `fluentd` do daemon precisa alcançar o host; ajuste `LOG_DRIVER_ADDRESS`
ou use o IP do gateway do bridge. O `compose.observability.yaml` é a fonte
única do endereço.

## Evolução

- Collector `spanmetrics`/`servicegraph` para métricas RED derivadas de spans.
- Agent por zona em vez de um gateway único.
- Tail sampling e retenção em S3.
- RBAC/SSO, HA e criptografia gerenciada.
- SLO/error budget como contrato e bloqueio de deploy.
- Integração real de alertas com Slack/PagerDuty/ITSM.
- Interceptor de controller/provider no NestJS 12.
