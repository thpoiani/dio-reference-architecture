---
name: openobserve-troubleshooting
description: Investigate lab incidents with the OpenObserve MCP (logs, traces, streams), correlate by trace_id, and drive the SRE flow from detection to ticket/postmortem without taking destructive actions. Use when debugging the DIO platform, writing a runbook or postmortem, or when asked to "investigate this alert/incident".
---

# OpenObserve troubleshooting + ITSM

Use this skill when an alert fires, a request is slow/failing, or the user asks
for a runbook/postmortem based on real telemetry from the DIO lab.

## Preconditions

- The observability stack is running:
  `npm run up:observability`.
- OpenObserve is at `http://127.0.0.1:8091`, org `default`.
- MCP endpoint: `http://127.0.0.1:8091/api/default/mcp`.
- Local lab credentials: `admin@example.local` / `Observe-lab1!`.
  Never copy real production credentials into a prompt or a ticket.
- MCP tools available: `SearchSQL`, `GetLatestTraces`, `StreamList`,
  `StreamSchema`, `PrometheusRangeQuery`, `GetIncident`, plus
  `tool_search`/`tools_call` for everything else.

## Connect the OpenObserve MCP

All telemetry must come from OpenObserve through its MCP server. Before
investigating, confirm the MCP is connected (`<server> connected`); if it is
not, configure it and verify — do not work around it with `docker logs`,
container files, or another data source.

Auth header (Basic, local lab only):

```sh
printf '%s' 'admin@example.local:Observe-lab1!' | base64
```

OpenCode (global config `~/.config/opencode/opencode.jsonc`, or run the CLI
command below):

```sh
opencode mcp add openobserve \
  --global \
  --url http://127.0.0.1:8091/api/default/mcp \
  --header "Authorization=Basic <BASE64>"
opencode mcp list
```

The resulting config entry must disable OAuth (`oauth: false`) and look like:

```jsonc
{
  "mcp": {
    "servers": {
      "openobserve": {
        "type": "remote",
        "url": "http://127.0.0.1:8091/api/default/mcp",
        "oauth": false,
        "headers": {
          "Authorization": "Basic <BASE64>"
        }
      }
    }
  }
}
```

Other MCP clients (Claude Code, Cursor, etc.) use the same URL, transport
HTTP, and Authorization header. Example for Claude Code:

```sh
claude mcp add openobserve http://127.0.0.1:8091/api/default/mcp \
  -t http --header "Authorization: Basic <BASE64>"
```

Verify the connection by calling a pinned tool such as `SearchSQL` against
`"dio"` (for example `SELECT count(*) AS n FROM "dio"` with `type: "traces"`).
OpenCode exposes the server tools under `tools.openobserve.*` in Code Mode;
use `tool_search`/`tools_call` for non-pinned tools.

## Flow

### 1. Detect

Confirm the symptom and the window before querying:

- What is the customer seeing? (`5xx`, latency, no data, wrong state)
- When did it start? Use epoch microseconds.
- Which service/route is involved?

If the alert is `lab_erro_spans`, start from the error spans. If it is a latency
alert, start from the slowest traces. Do not query "everything".

### 2. Triage

- `StreamList` / `StreamSchema` to confirm the stream (`dio`) and fields.
- `GetLatestTraces` filtered by service/duration to find a candidate trace.
- Identify severity: SEV-1 (wide outage/data loss), SEV-2 (relevant
  degradation), SEV-3 (limited), SEV-4 (cosmetic).

### 3. Correlate

Use the **trace_id** as the join key:

1. `SearchSQL` on traces:
   `SELECT * FROM "dio" WHERE trace_id='...'`
2. `SearchSQL` on logs:
   `SELECT * FROM "dio" WHERE trace_id='...' ORDER BY _timestamp`
3. Compare span durations and parent/child relationships.
4. Check whether the expected jump exists (e.g. pedidos → pagamentos). A
   missing span is evidence: the call did not happen or did not propagate.

Always cite the trace_id and the exact query in the answer.

### 4. Mitigate

Prefer reversible actions:

- restart a stopped service (`docker compose start pagamentos`);
- revert a change;
- disable the noisy feature;
- scale or redirect traffic.

Do **not** run destructive commands (`down -v`, deleting streams/alerts,
`docker compose down`) without explicit human confirmation. The lab has no HA;
a restart is a real outage.

### 5. Learn

Attach to the ticket:

- timeline (UTC and local);
- trace deep link:
  `http://127.0.0.1:8091/web/traces/trace-details?trace_id=...&stream=dio&org_identifier=default`;
- queries used and result counts;
- hypothesis and what confirmed/refuted it;
- action items with owner and verification.

Use a blameless postmortem structure: summary, impact, timeline, mechanism,
detection, response, actions, lessons.

## Query patterns

```sql
-- traces de um serviço na última janela
SELECT trace_id, operation_name, duration, span_status
FROM "dio"
WHERE service_name = 'pagamentos'
ORDER BY _timestamp DESC
LIMIT 20;

-- spans de um trace, do mais lento ao mais rápido
SELECT service_name, operation_name, duration, reference_parent_span_id
FROM "dio"
WHERE trace_id = '...'
ORDER BY duration DESC;

-- logs correlacionados
SELECT _timestamp, body, service_name, severity_text, trace_id
FROM "dio"
WHERE trace_id = '...'
ORDER BY _timestamp;

-- erro por serviço
SELECT service_name, count(*) AS n
FROM "dio"
WHERE span_status = 'ERROR'
GROUP BY service_name;

-- latência média por serviço (µs)
SELECT service_name, avg(duration) AS media
FROM "dio"
GROUP BY service_name;
```

`start_time` and `end_time` are epoch **microseconds**.

## Failure drill (lab)

```sh
# gera um checkout completo (requer projeção populada)
RESP=$(curl -sS -X POST http://localhost:8080/pedidos \
  -H 'content-type: application/json' -d '{"produtoId":"prod-01"}')
ID=$(echo "$RESP" | jq -r .id)

# falha controlada
docker compose stop pagamentos
curl -sS -X POST "http://localhost:8080/pedidos/$ID/validacao" \
  -H 'content-type: application/json' -d '{"token":"tok-jornada"}'
# 503 pagamento-indisponivel

docker compose start pagamentos
```

Expected evidence: pedidos has an error span, the pagamentos span is missing,
the log carries the same trace_id, and the Golden Signals dashboard shows the
error rate. Restore and confirm the next checkout completes.

## Guardrails

- **OpenObserve MCP only.** Never inspect service containers directly: no
  `docker logs`, `docker inspect`, `docker exec`, `docker ps`, `docker stats`,
  `docker compose logs/ps/exec`, podman equivalents, or reading container log
  files from the host. Everything about service behavior must come from
  OpenObserve streams (`dio` logs/traces, `triggers`, metrics, alerts) via MCP
  tools (`SearchSQL`, `GetLatestTraces`, `StreamList`, `StreamSchema`, ...).
  If the telemetry you need is missing in OpenObserve, report the gap as an
  observability finding — do not fall back to container inspection.
- If the MCP is disconnected, fix/verify the MCP connection first; do not
  replace it with direct HTTP calls or container access.
- `docker compose start/stop` is allowed only as an explicit mitigation action
  after human confirmation; it is never a way to read logs or service state.
- Read-only by default; ask before any state-changing command.
- Never paste tokens, PAN, CVV or personal data into a query, ticket or answer.
- Do not claim a root cause without a trace/log citation.
- Stop after 3 failed hypotheses and escalate to a human.
- The lab destination `lab-webhook` points to a public echo; it is not a pager.
- SLO/error budget are conceptual here; do not invent a production SLO.
