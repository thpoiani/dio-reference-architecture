# 03: Spring OTel e logs ECS

**What to build:** aplicar o Java agent no pedidos, logs ECS e spans de HTTP,
JDBC, gRPC e Kafka.

**Status:** done

- [x] Java agent 2.34.0 com checksum no Dockerfile.
- [x] `LOGGING_STRUCTURED_FORMAT_CONSOLE=ecs` no Compose base.
- [x] `OTEL_SDK_DISABLED=true` no base e `false` no override.
- [x] Trace de `POST /pedidos` com spans de DB e gRPC.
- [x] Log ECS com `trace_id`/`span_id`.

## Evidência

Trace `1f238c874868a3e0765950c9919231b7`: `POST /pedidos/{id}/validacao`,
`pagamentos.autorizacao.v1.../Autorizar`, `INSERT`/`SELECT` e span do provedor.
