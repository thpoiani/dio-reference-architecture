# 05: Borda Caddy/Kong

**What to build:** tracing nativo no Caddy e plugin OpenTelemetry no Kong, com
propagação W3C para o upstream.

**Status:** done

- [x] `tracing { span http.request }` e `metrics { otlp }` no Caddyfile.
- [x] `KONG_TRACING_INSTRUMENTATIONS=all` e sampling 1.0.
- [x] Plugin global `opentelemetry` com `traces_endpoint` OTLP HTTP.
- [x] Access log do Caddy com `traceID`/`spanID`; Fluent Bit normaliza.
- [x] Trace único Caddy → Kong → catálogo/pedidos.

## Evidência

Trace `72033a2b...` e `1f238c...`: Caddy `http.request` é o span raiz; Kong
aparece com `kong`, `kong.router`, `kong.balancer` e plugins.

## Falha controlada

Com `pagamentos` parado, o checkout devolve `503 pagamento-indisponivel` e o
trace `d644eb5ab16ed15d315d86458d4c07df` mostra:

- Caddy `http.request` com `span_status=ERROR`;
- pedidos `POST /pedidos/{id}/validacao` com `ERROR`;
- span gRPC `Autorizar` com `ERROR`;
- nenhum span de `pagamentos` — o salto não aconteceu.

Com `pagamentos-provedor-indisponivel` e `pedidos-provedor-indisponivel`, a
validação também devolve `503 pagamento-indisponivel`, provando que a falha
externa não vira aprovação. O teste não usa chaos engineering; usa as
instâncias e o stop/start do Compose.
