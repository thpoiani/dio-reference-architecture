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

O script usa:

```sh
docker compose -f compose.yaml -f compose.observability.yaml \
  --profile core --profile observability up -d
```

O `compose.observability.yaml` troca o log driver de `catalogo`, `pedidos`,
`pedidos-mensageria`, `pagamentos`, `pagamentos-mensageria`, `caddy` e `kong`
para `fluentd`, com endereço `host.docker.internal:24224`.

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

1. confere `openobserve`, `otel-collector` e `fluent-bit`;
2. cria um log de teste via **Docker fluentd driver**;
3. procura o log no stream `dio` pela API do OpenObserve;
4. gera uma requisição ao catálogo e procura um trace `service_name=catalogo`;
5. valida os **3 dashboards** e os **3 alertas** provisionados;
6. imprime um deep link de trace.

Exemplo de saída:

```text
OpenObserve: ok
log driver: observability-check-408dc4e2
dashboards: 3 · alertas: 3
trace: f3e227e69326dd6052e48b98a71401fd · request handler - /health · catalogo
UI: http://127.0.0.1:8091/web/traces/trace-details?trace_id=...&stream=dio&...&org_identifier=default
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
mudança destrutiva sem confirmação humana.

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
