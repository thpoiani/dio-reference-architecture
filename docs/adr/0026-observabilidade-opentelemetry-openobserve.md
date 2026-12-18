---
title: ADR-0026 — Observabilidade com OpenTelemetry e OpenObserve
slug: /0026
status: accepted
hide_table_of_contents: true
---

O [ADR-0021](./0021-segmentacao-de-rede-e-zonas-de-confianca.md) definiu a segmentação de rede, o [ADR-0022](./0022-borda-de-entrada-dns-tls-e-controles-de-seguranca.md)
a borda e o [ADR-0025](./0025-rede-governanca-e-seguranca-do-analytics.md) a governança do analytics. A Live 3 adiciona
telemetria sem criar rede nova e sem ampliar a CDE. Este ADR registra o caminho
de logs, traces e métricas, o runtime do log driver e os limites explícitos da
observabilidade do laboratório. A decisão é `accepted` em 2026-12-04.

## Impacto e critérios

| Critério | Decisão deste ADR | Limite explícito |
| --- | --- | --- |
| Runtime | Docker é o runtime principal; o driver `fluentd` não existe no Podman | Podman não é o caminho da Live 3 |
| Backend | OpenObserve é a única plataforma implementada | Datadog/New Relic/Grafana/SigNoz são comparação |
| Coleta | collector gateway recebe OTLP e `fluent_forward` | um collector; sem malha de agentes |
| Logs | stdout JSON → driver → Fluent Bit → collector | SDK de logs OTel não é o caminho principal |
| Traces | auto-instrumentação em apps, Caddy e Kong | spans manuais só onde o automatismo não cobre |
| Rede | reutiliza `admin`, `interna` e `ponte-pagamentos` | nenhuma rede nova; CDE não é exposta |
| Retenção | 3 dias em volume local | sem S3, sem HA, sem retenção regulatória |
| Sampling | 100% no laboratório | amostragem é decisão de produção |
| SLO | dashboards de Golden Signals, sem promessa de SLO | SLO/error budget ficam na seção SRE |

## Decisões

- **Docker como runtime principal.** O driver `fluentd` entrega o stdout ao
  Fluent Bit sem alterar o código dos serviços. O Podman exigiria outro driver
  ou sidecar; a Live 3 fixa Docker para manter o caminho reproduzível. Os
  scripts detectam Docker/Podman, mas o driver é validado em Docker.

- **OpenObserve como backend único.** O laboratório usa
  `public.ecr.aws/zinclabs/openobserve:v1.1.2`, organização `default`, UI em
  `127.0.0.1:8091` e volume local. Logs, métricas e traces ficam no stream
  `dio`. A escolha é didática: uma peça única, OSS e compatível com OTLP.

- **Um collector gateway.** O `otel-collector-contrib:0.166.0` recebe OTLP
  HTTP/gRPC e `fluent_forward`, aplica `memory_limiter` e `batch`, e exporta
  OTLP para o OpenObserve. Ele participa de `interna` e `ponte-pagamentos` para
  receber pagamentos sem dar ao backend acesso à CDE. O padrão agent por zona é
  documentado como evolução, não implementado.

- **Logs no stdout.** Cada stack mantém seu log nativo em JSON: ECS no Spring,
  `ConsoleLogger({ json: true })` no NestJS e `python-json-logger` no FastAPI.
  O Fluent Bit remove o envelope do driver, normaliza `service_name` e
  `severity_text` e encaminha ao collector. `Retain_Metadata_In_Forward_Mode Off`
  é obrigatório: sem ele, o receiver `fluent_forward` descarta os logs em
  silêncio. O exporter de logs OTel fica desligado.

- **Auto-instrumentação como padrão.** O catálogo usa
  `@opentelemetry/auto-instrumentations-node`; pedidos usa o Java agent 2.34.0;
  pagamentos usa `opentelemetry-distro` com launcher zero-code. Caddy usa o
  `tracing` nativo e Kong usa o plugin `opentelemetry`. Spans manuais ficam
  reservados para lacunas, como controller/provider no NestJS 12.

- **Rede reutilizada.** OpenObserve entra em `admin` + `interna`; Fluent Bit em
  `admin` + `interna`; collector em `interna` + `ponte-pagamentos` e também em
  `dados-pedidos` para ler métricas e eventos de Database Monitoring do MySQL
  com usuário read-only. O `mysql-atividade-dbm` também entra em
  `dados-pedidos` apenas para manter uma sessão ativa no schema `pedidos`.
  Nenhuma porta de dados é publicada. A UI e a porta do driver ficam em loopback.

- **Provisionamento como código.** Dashboards, destino e alertas são criados
  por `platform/observability/openobserve-init.mjs`, idempotente por título ou
  nome. O laboratório usa 3 dashboards e 3 alertas; o destino é um webhook
  público descartável, não um pager.

- **Limites explícitos.** Não há HA, RBAC/SSO, S3, retenção regulatória, SLO
  implementado, chaos engineering ou instrumentação de toda a infraestrutura.
  A falha controlada usa parar/religar `pagamentos` e um provedor indisponível.

## Alternativas consideradas

- **Usar Podman com outro driver:** rejeitado porque o caminho `fluentd` é o que
  permite capturar stdout sem sidecar e o laboratório precisa de um runtime
  reproduzível.
- **Enviar logs pelo SDK OTel:** rejeitado como caminho principal porque acopla
  a aplicação ao SDK, perde logs de frameworks e aumenta o risco de descarte.
- **Collector agent por serviço:** rejeitado por memória e complexidade; o
  gateway prova o fluxo e o agent fica documentado.
- **Grafana/LGTM ou SigNoz no caminho principal:** rejeitado por operação de
  múltiplos componentes; entram como comparação.
- **Instrumentar analytics/CDE:** rejeitado; a CDE exigiria isolamento PCI
  próprio e o analytics fica como evolução.
- **Implementar SLO agora:** rejeitado porque não há histórico nem contrato;
  um SLO inventado seria pior que a discussão explícita.

## Consequências

O Compose ganha `compose.observability.yaml` e o profile `observability`, com
OpenObserve, collector, Fluent Bit e o init. Apps e borda ganham variáveis OTel
e o driver `fluentd`. O laboratório fica mais pesado e exige Docker; em troca,
a investigação passa a ter trace distribuído, log correlacionado e evidência
reproduzível. O risco de uma credencial local e um webhook público é aceito e
documentado como limite de laboratório.
