# 04: FastAPI OTel e logs JSON

**What to build:** auto-instrumentar pagamentos, cobrir gRPC/psycopg/urllib e
emitir logs JSON com correlação de trace.

**Status:** done

- [x] `opentelemetry-distro==0.66b3` + exporter HTTP 1.45.3.
- [x] Launcher `opentelemetry-instrument` no Dockerfile distroless.
- [x] `python-json-logger` com filtro de `trace_id`/`span_id`.
- [x] `uvicorn.run(..., log_config=None)` para preservar o handler JSON.
- [x] Span de servidor gRPC, DB e cliente HTTP do provedor.
- [x] Pin `opentelemetry-api==1.45.3` por compatibilidade com FastAPI 0.165.

## Evidência

Log JSON real:

```json
{"message":"...","level":"INFO","service_name":"pagamentos","trace_id":"...","span_id":"..."}
```

Trace do checkout contém `POST` do provedor e spans `SELECT`/`INSERT`.
