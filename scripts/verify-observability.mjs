#!/usr/bin/env node
// Verificação runtime da Live 03: log driver + collector + OpenObserve + trace
// do catálogo. Requer `docker compose -f compose.live03.observability.yaml
// --profile core --profile observability up -d` e o serviço catalogo ativo.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { containerEngine } from './runtime.mjs';

const engine = containerEngine();
const openObserveUrl = process.env.OPENOBSERVE_URL ?? 'http://127.0.0.1:8091';
const email = process.env.OPENOBSERVE_USER ?? 'admin@example.local';
const password = process.env.OPENOBSERVE_PASSWORD ?? 'Observe-lab1!';
const auth = `Basic ${Buffer.from(`${email}:${password}`).toString('base64')}`;
const logsAddress =
  process.env.LOG_DRIVER_ADDRESS ?? 'host.docker.internal:24224';
const curlImage = process.env.CURL_IMAGE ?? 'curlimages/curl:8.12.1';

const authHeaders = { Authorization: auth, 'content-type': 'application/json' };
const nowMicros = () => Math.floor(Date.now() * 1000);
const sinceMicros = (seconds) => nowMicros() - seconds * 1_000_000;

function containerRunning(pattern) {
  return execFileSync(engine, ['ps', '--format', '{{.Names}}'], {
    encoding: 'utf8',
  })
    .split(/\s+/)
    .filter(Boolean)
    .some((name) => name.endsWith(pattern));
}

async function search(type, sql, retries = 20) {
  let result;
  for (let attempt = 0; attempt < retries; attempt += 1) {
    const response = await fetch(
      `${openObserveUrl}/api/default/_search?type=${type}`,
      {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          query: {
            sql,
            start_time: sinceMicros(900),
            end_time: nowMicros(),
            from: 0,
            size: 20,
          },
        }),
      },
    );
    assert.equal(response.status, 200, `${type} search HTTP ${response.status}`);
    result = await response.json();
    if (result.total > 0) return result;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  return result;
}

assert.ok(
  containerRunning('-openobserve-1'),
  'OpenObserve não está rodando. Suba core + observability.',
);
assert.ok(
  containerRunning('-otel-collector-1'),
  'otel-collector não está rodando. Suba core + observability.',
);
assert.ok(
  containerRunning('-fluent-bit-1'),
  'fluent-bit não está rodando. Suba core + observability.',
);
assert.ok(
  containerRunning('-mysql-atividade-dbm-1'),
  'mysql-atividade-dbm não está rodando. Suba core + observability.',
);

const health = await fetch(`${openObserveUrl}/healthz`);
assert.equal(health.status, 200, 'OpenObserve healthz não respondeu 200');

const marker = `observability-check-${randomUUID().slice(0, 8)}`;
const timestamp = new Date().toISOString();
execFileSync(
  engine,
  [
    'run',
    '--rm',
    '--log-driver=fluentd',
    `--log-opt=fluentd-address=${logsAddress}`,
    '--log-opt=fluentd-async=true',
    '--log-opt=tag=dio',
    'alpine:3.20',
    'sh',
    '-c',
    `echo '${JSON.stringify({
      '@timestamp': timestamp,
      level: 'INFO',
      message: marker,
      context: 'observability-check',
    })}'`,
  ],
  { stdio: 'ignore' },
);

const logs = await search(
  'logs',
  `SELECT * FROM "dio" WHERE body LIKE '%${marker}%' LIMIT 5`,
);
assert.ok(logs.total > 0, `log de teste ${marker} não chegou ao OpenObserve`);
const log = logs.hits[0];

if (!containerRunning('-catalogo-1')) {
  console.error('catálogo não está rodando; trace não pode ser verificado.');
  process.exit(1);
}

let traces = await search(
  'traces',
  "SELECT * FROM \"dio\" WHERE service_name='catalogo' ORDER BY _timestamp DESC LIMIT 5",
  3,
);
if (traces.total === 0) {
  execFileSync(
    engine,
    [
      'run',
      '--rm',
      '--network',
      'dio-interna',
      curlImage,
      '-fsS',
      '-o',
      '/dev/null',
      'http://catalogo:3000/produtos',
    ],
    { stdio: 'ignore' },
  );
  traces = await search(
    'traces',
    "SELECT * FROM \"dio\" WHERE service_name='catalogo' ORDER BY _timestamp DESC LIMIT 5",
  );
}
assert.ok(traces.total > 0, 'nenhum trace do catálogo encontrado no OpenObserve');

const trace = traces.hits[0];

let dbmActivity = { total: 0 };
for (let attempt = 0; attempt < 30; attempt += 1) {
  const response = await fetch(`${openObserveUrl}/api/default/_search?type=logs`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      query: {
        sql: `SELECT o2_dbm_kind, o2_dbm_engine, o2_dbm_instance, o2_dbm_database, o2_dbm_activity_query
              FROM "_o2_dbm_server"
              WHERE o2_dbm_kind = 'activity' AND o2_dbm_engine = 'mysql'
              ORDER BY _timestamp DESC
              LIMIT 5`,
        start_time: sinceMicros(900),
        end_time: nowMicros(),
        from: 0,
        size: 5,
      },
    }),
  });
  if (response.status === 200) {
    dbmActivity = await response.json();
    if (dbmActivity.total > 0) break;
  }
  await new Promise((resolve) => setTimeout(resolve, 1000));
}
assert.ok(
  dbmActivity.total > 0,
  'nenhuma amostra de activity do Database Monitoring MySQL chegou ao stream _o2_dbm_server',
);

const dashboardsResponse = await fetch(`${openObserveUrl}/api/default/dashboards`, {
  headers: { Authorization: auth },
});
assert.equal(dashboardsResponse.status, 200, 'listagem de dashboards falhou');
const dashboards = await dashboardsResponse.json();
const titles = (dashboards.dashboards ?? []).map((item) => item.v8?.title ?? item.title);
for (const title of ['Golden Signals · DIO', 'Trace Explorer · DIO', 'Edge e Provedor · DIO']) {
  assert.ok(titles.includes(title), `dashboard ausente: ${title}`);
}

const alertsResponse = await fetch(
  `${openObserveUrl}/api/v2/default/alerts?sort_by=name&desc=false&page_size=200`,
  { headers: { Authorization: auth } },
);
assert.equal(alertsResponse.status, 200, 'listagem de alertas falhou');
const alerts = await alertsResponse.json();
const alertNames = (alerts.list ?? []).map((item) => item.name);
for (const name of ['lab_erro_spans', 'lab_latencia_pagamentos', 'lab_erro_borda_5xx']) {
  assert.ok(alertNames.includes(name), `alerta ausente: ${name}`);
}

console.log('OpenObserve: ok');
console.log(`log driver: ${marker} (service=${log.service_name ?? 'n/d'})`);
console.log(`dashboards: ${titles.length} · alertas: ${alertNames.length}`);
console.log(
  `dbm mysql: ${dbmActivity.total} activity sample(s) · stream _o2_dbm_server`,
);
console.log(
  `trace: ${trace.trace_id} · ${trace.operation_name} · ${trace.service_name} · ${trace.duration}µs`,
);
const from = Number(trace._timestamp ?? Date.now() * 1000) - 60_000_000;
const to = from + 120_000_000;
console.log(
  `UI: ${openObserveUrl}/web/traces/trace-details?trace_id=${trace.trace_id}` +
    `&stream=dio&from=${from}&to=${to}&org_identifier=default`,
);
