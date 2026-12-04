# 01: Runtime Docker e log driver

**What to build:** migrar o runtime principal para Docker, adicionar OpenObserve,
OTel Collector e Fluent Bit, e enviar logs de apps/borda pelo driver `fluentd`.

**Status:** in-progress

- [x] Docker como runtime principal; scripts detectam Docker/Podman.
- [x] `platform/observability` com OpenObserve, collector e Fluent Bit.
- [x] OpenObserve em `127.0.0.1:8091`, retenção local de 3 dias.
- [x] `compose.observability.yaml` com `fluentd` driver em apps/borda.
- [x] Fluent Bit normaliza `service_name` e `severity_text`.
- [x] Collector recebe `fluent_forward` e exporta OTLP para OpenObserve.
- [x] `npm run verify:observability` comprova log e trace.

## Comments

- `Retain_Metadata_In_Forward_Mode Off` foi necessário: Fluent Bit 5.x envia
  metadata que o receiver `fluent_forward` não lê e descarta silenciosamente.
- O endereço do driver é `host.docker.internal:24224` (Docker Desktop); o
  Fluent Bit publica `127.0.0.1:24224`.
- O parser JSON + filtro Lua remove o envelope `log` do driver, define
  `service_name` a partir do container e mapeia severidade.
- `verify:rede` agora cobre 65 serviços e 8 redes sem criar rede nova.

## Evidência

```text
OpenObserve: ok
log driver: observability-check-fb6ae04e (service=distracted_snyder)
trace: e3b1442482a9a0ebff3f7f3ef6eb9d05 · request handler · catalogo · 793µs
UI: http://127.0.0.1:8091/web/traces/trace-details?trace_id=...&stream=dio&...
```

O log driver também entregou logs reais de `catalogo`, `pagamentos`, `caddy` e
`kong`; o Fluent Bit normalizou `service_name`, `severity_text` e corpo.
