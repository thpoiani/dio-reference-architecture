# 02: NestJS zero-code e logs JSON

**What to build:** aplicar o setup zero-code do NestJS 12 no catálogo, com logs
JSON e correlação `trace_id`/`span_id`, e documentar a lacuna de spans de
controller/provider.

**Status:** in-progress

- [x] `@opentelemetry/api`, `auto-instrumentations-node` e `instrumentation` pinados.
- [x] Loader `--experimental-loader` + `--import` no Dockerfile.
- [x] `OTEL_SDK_DISABLED=true` no Compose base; override liga o SDK.
- [x] `ConsoleLogger({ json: true, flattenParams: true })` + wrapper OTel.
- [x] Trace HTTP do catálogo visível no OpenObserve.
- [x] Log de erro do catálogo com `trace_id`/`span_id`.

## Comments

- O NestJS 12 ainda não é coberto por `@opentelemetry/instrumentation-nestjs-core`;
  o zero-code gera spans de HTTP/Express/DB/Kafka, mas não de controllers/providers.
- `@nestjs/observe`/`attachTraceIdToLogs` é um produto da Nest e não foi usado;
  o wrapper lê `trace.getActiveSpan()` diretamente.
- O log JSON do Nest usa `level`/`message`/`context`; o Fluent Bit mantém o
  corpo e normaliza `service_name`.

## Evidência

O trace `e3b1442482a9a0ebff3f7f3ef6eb9d05` contém spans de HTTP/Express do
catálogo no stream `dio`. O log de erro de uma transação Neo4j saiu com
`trace_id`/`span_id` no JSON do Nest, provando a correlação log ↔ trace.
