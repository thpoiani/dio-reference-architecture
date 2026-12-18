#!/usr/bin/env node
// Provisiona dashboards, destino e alertas da Live 03 no OpenObserve.
// Idempotente por nome: atualiza o que existe e cria o que falta.
//
// Uso local:
//   OPENOBSERVE_URL=http://127.0.0.1:8091 node platform/observability/openobserve-init.mjs
// Uso no Compose: serviço `openobserve-init` (profile observability).

const baseUrl = (process.env.OPENOBSERVE_URL ?? 'http://openobserve:5080').replace(/\/$/, '');
const email = process.env.OPENOBSERVE_USER ?? 'admin@example.local';
const password = process.env.OPENOBSERVE_PASSWORD ?? 'Observe-lab1!';
const org = process.env.OPENOBSERVE_ORG ?? 'default';
const auth = `Basic ${Buffer.from(`${email}:${password}`).toString('base64')}`;
const destinationName = process.env.OPENOBSERVE_DESTINATION ?? 'lab-webhook';
const destinationUrl = process.env.OPENOBSERVE_DESTINATION_URL ?? 'https://httpbin.org/post';

const headers = { Authorization: auth, 'content-type': 'application/json' };

async function request(method, path, body) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  let payload;
  try {
    payload = text ? JSON.parse(text) : {};
  } catch {
    payload = { raw: text };
  }
  if (!response.ok) {
    throw new Error(`${method} ${path} -> HTTP ${response.status}: ${text.slice(0, 400)}`);
  }
  return payload;
}

async function waitForOpenObserve() {
  for (let attempt = 1; attempt <= 60; attempt += 1) {
    try {
      const response = await fetch(`${baseUrl}/healthz`);
      if (response.ok) return;
    } catch {
      // ainda subindo
    }
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
  throw new Error('OpenObserve não respondeu /healthz em 2 minutos');
}

async function waitForDioStream() {
  for (let attempt = 1; attempt <= 60; attempt += 1) {
    try {
      const response = await fetch(`${baseUrl}/api/${org}/streams?type=logs`, {
        headers: { Authorization: auth },
      });
      if (response.ok) {
        const payload = await response.json();
        if ((payload.list ?? []).some((item) => item.name === 'dio')) return;
      }
    } catch {
      // stream ainda não criado
    }
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
  throw new Error('stream dio não apareceu no OpenObserve em 2 minutos');
}

const query = (sql, stream = 'dio', streamType = 'traces', chart = true, categorical = false) => ({
  query: sql,
  customQuery: true,
  fields: {
    stream,
    stream_type: streamType,
    // customQuery já agregou no SQL: aggregationFunction precisa ser null
    // para o painel não re-agregar os valores.
    x: chart
      ? [
          categorical
            ? {
                label: 'x',
                alias: 'x',
                column: 'x',
                type: 'build',
                color: null,
                aggregationFunction: null,
                treatAsNonTimeseries: true,
              }
            : {
                // Série temporal: o painel usa o alias do histograma.
                label: 'x',
                alias: 'x',
                type: 'build',
                color: null,
              },
        ]
      : [],
    y: chart
      ? [
          {
            label: 'y',
            alias: 'y',
            column: 'y',
            type: 'build',
            color: null,
            aggregationFunction: null,
            treatAsNonTimeseries: false,
          },
        ]
      : [],
    filter: { filterType: 'group', logicalOperator: 'AND', conditions: [] },
  },
  config: { promql_legend: '' },
});

let panelIndex = 0;
function panel({ id, type, title, sql, stream = 'dio', streamType = 'traces', w = 48, h = 10 }) {
  panelIndex += 1;
  return {
    id,
    type,
    title,
    description: '',
    queryType: 'sql',
    config: { show_legends: true },
    layout: { x: 0, y: 0, w, h, i: panelIndex },
    queries: [
      query(sql, stream, streamType, type === 'line' || type === 'bar', type === 'bar'),
    ],
  };
}

function dashboard(title, description, panels) {
  panelIndex = 0;
  // Grid v8: 96 colunas. Empilha em largura total para leitura confortável.
  let y = 0;
  panels.forEach((item, index) => {
    const height = item.layout?.h ?? 10;
    item.layout = { x: 0, y, w: 192, h: height, i: index + 1 };
    y += height;
  });
  return {
    title,
    description,
    version: 8,
    tabs: [{ tabId: 'default', name: 'Visão geral', panels }],
  };
}

const SEM_HEALTH_TRACES =
  `trace_id NOT IN (SELECT trace_id FROM "dio" WHERE operation_name LIKE '%/health%')`;

const goldenSignals = dashboard(
  'Golden Signals · DIO',
  'Latência, tráfego, erros e saturação do laboratório. Os SLOs são discutidos na seção SRE; este painel não promete SLO.',
  [
    panel({
      id: 'gs-requests',
      type: 'bar',
      title: 'Requisições por minuto na borda',
      sql: `SELECT histogram(_timestamp, '1 minute') AS x, count(*) AS y FROM "dio" WHERE service_name='caddy' AND operation_name='http.request' AND ${SEM_HEALTH_TRACES} GROUP BY x ORDER BY x`,
    }),
    panel({
      id: 'gs-latency',
      type: 'bar',
      title: 'Latência média por serviço (µs)',
      sql: `SELECT service_name AS x, avg(duration) AS y FROM "dio" WHERE service_name IN ('caddy','kong','pedidos','pagamentos','catalogo') AND ${SEM_HEALTH_TRACES} GROUP BY service_name`,
    }),
    panel({
      id: 'gs-errors',
      type: 'bar',
      title: 'Spans com erro por serviço',
      sql: `SELECT service_name AS x, count(*) AS y FROM "dio" WHERE span_status='ERROR' AND ${SEM_HEALTH_TRACES} GROUP BY service_name`,
    }),
    panel({
      id: 'gs-error-list',
      type: 'table',
      title: 'Spans com erro (mais recentes)',
      sql: `SELECT _timestamp, service_name, operation_name, span_status FROM "dio" WHERE span_status='ERROR' AND ${SEM_HEALTH_TRACES} ORDER BY _timestamp DESC LIMIT 50`,
      w: 96,
      h: 14,
    }),
  ],
);

const traceExplorer = dashboard(
  'Trace Explorer · DIO',
  'Exploração de traces: volume por serviço, operações lentas e traces completos. Use o trace_id para abrir o detalhe no OpenObserve.',
  [
    panel({
      id: 'te-spans',
      type: 'bar',
      title: 'Spans por serviço',
      sql: `SELECT service_name AS x, count(*) AS y FROM "dio" WHERE ${SEM_HEALTH_TRACES} GROUP BY service_name`,
    }),
    panel({
      id: 'te-traces',
      type: 'bar',
      title: 'Traces distintos por serviço',
      sql: `SELECT service_name AS x, count(DISTINCT trace_id) AS y FROM "dio" WHERE ${SEM_HEALTH_TRACES} GROUP BY service_name`,
    }),
    panel({
      id: 'te-slow-ops',
      type: 'table',
      title: 'Operações mais lentas',
      sql: `SELECT service_name, operation_name, max(duration) AS duracao_maxima_us FROM "dio" WHERE ${SEM_HEALTH_TRACES} GROUP BY service_name, operation_name ORDER BY duracao_maxima_us DESC LIMIT 20`,
      w: 96,
      h: 16,
    }),
    panel({
      id: 'te-slow-traces',
      type: 'table',
      title: 'Traces mais lentos',
      sql: `SELECT trace_id, service_name, operation_name, duration FROM "dio" WHERE ${SEM_HEALTH_TRACES} ORDER BY duration DESC LIMIT 20`,
      w: 96,
      h: 16,
    }),
  ],
);

const edgeProvider = dashboard(
  'Edge e Provedor · DIO',
  'Borda Caddy/Kong e a dependência externa de pagamentos. mostrando onde a latência entra e onde o provedor responde.',
  [
    panel({
      id: 'ep-edge-latency',
      type: 'bar',
      title: 'Latência média da borda (µs)',
      sql: `SELECT histogram(_timestamp, '1 minute') AS x, avg(duration) AS y FROM "dio" WHERE service_name='caddy' AND ${SEM_HEALTH_TRACES} GROUP BY x ORDER BY x`,
    }),
    panel({
      id: 'ep-edge-status',
      type: 'bar',
      title: 'Status HTTP na borda',
      sql: `SELECT http_response_status_code AS x, count(*) AS y FROM "dio" WHERE service_name='caddy' AND ${SEM_HEALTH_TRACES} GROUP BY x`,
    }),
    panel({
      id: 'ep-provider-latency',
      type: 'bar',
      title: 'Latência do provedor (pagamentos POST, µs)',
      sql: `SELECT histogram(_timestamp, '1 minute') AS x, avg(duration) AS y FROM "dio" WHERE service_name='pagamentos' AND operation_name='POST' AND ${SEM_HEALTH_TRACES} GROUP BY x ORDER BY x`,
    }),
    panel({
      id: 'ep-edge-5xx',
      type: 'table',
      title: 'Respostas 5xx na borda',
      sql: `SELECT _timestamp, url_path, http_response_status_code FROM "dio" WHERE service_name='caddy' AND http_response_status_code >= '500' AND ${SEM_HEALTH_TRACES} ORDER BY _timestamp DESC LIMIT 20`,
      w: 96,
      h: 14,
    }),
  ],
);

function alert({ name, description, sql, functionName = 'count', column, operator = '>=', value = 1 }) {
  return {
    name,
    description,
    stream_name: 'dio',
    stream_type: 'traces',
    is_real_time: false,
    enabled: true,
    destinations: [destinationName],
    runbook_url: 'https://github.com/dio/dio-reference-architecture',
    query_condition: {
      type: 'sql',
      sql,
      aggregation: {
        function: functionName,
        group_by: [],
        having: { column, operator, value },
      },
    },
    trigger_condition: {
      period: 5,
      frequency: 1,
      frequency_type: 'minutes',
      threshold: 1,
      operator: '>=',
      silence: 0,
      cron: '',
      align_time: false,
    },
  };
}

const alerts = [
  alert({
    name: 'lab_erro_spans',
    description: 'Spans com span_status=ERROR no stream dio.',
    sql: 'SELECT count(*) AS erros FROM "dio" WHERE span_status = \'ERROR\'',
    column: 'erros',
  }),
  alert({
    name: 'lab_latencia_pagamentos',
    description: 'Latência média do serviço pagamentos acima de 500 ms.',
    sql: `SELECT avg(duration) AS latencia_media FROM "dio" WHERE service_name = 'pagamentos' AND ${SEM_HEALTH_TRACES}`,
    functionName: 'avg',
    column: 'latencia_media',
    operator: '>',
    value: 500000,
  }),
  alert({
    name: 'lab_erro_borda_5xx',
    description: 'Respostas 5xx observadas na borda Caddy.',
    sql: 'SELECT count(*) AS erros_5xx FROM "dio" WHERE service_name = \'caddy\' AND http_response_status_code >= \'500\'',
    column: 'erros_5xx',
  }),
];

async function ensureDashboard(spec) {
  const listed = await request('GET', `/api/${org}/dashboards`);
  const items = (listed.dashboards ?? []).map((item) => item.v8 ?? item);
  const existing = items.find((item) => item.title === spec.title);
  if (existing) {
    const current = await request('GET', `/api/${org}/dashboards/${existing.dashboardId}`);
    await request(
      'PUT',
      `/api/${org}/dashboards/${existing.dashboardId}?hash=${encodeURIComponent(current.hash)}`,
      spec,
    );
    return `atualizado ${spec.title}`;
  }
  const created = await request('POST', `/api/${org}/dashboards`, spec);
  return `criado ${spec.title} (${created.v8?.dashboardId ?? 'id desconhecido'})`;
}

async function ensureDestination() {
  const listed = await request('GET', `/api/${org}/alerts/destinations`);
  const existing = (listed ?? []).find((item) => item.name === destinationName);
  const spec = {
    name: destinationName,
    type: 'http',
    url: destinationUrl,
    method: 'post',
    template: 'Default',
    skip_tls_verify: true,
  };
  if (existing) {
    await request('PUT', `/api/${org}/alerts/destinations/${encodeURIComponent(destinationName)}`, spec);
    return `atualizado ${destinationName}`;
  }
  await request('POST', `/api/${org}/alerts/destinations`, spec);
  return `criado ${destinationName}`;
}

async function ensureAlert(spec) {
  const listed = await request('GET', `/api/v2/${org}/alerts?sort_by=name&desc=false&page_size=200`);
  const existing = (listed.list ?? []).find((item) => item.name === spec.name);
  if (existing) {
    await request('PUT', `/api/v2/${org}/alerts/${existing.alert_id}`, spec);
    return `atualizado ${spec.name}`;
  }
  const created = await request('POST', `/api/v2/${org}/alerts`, spec);
  return `criado ${spec.name} (${created.id ?? 'id desconhecido'})`;
}

await waitForOpenObserve();
await waitForDioStream();
const results = [];
for (const spec of [goldenSignals, traceExplorer, edgeProvider]) {
  results.push(await ensureDashboard(spec));
}
results.push(await ensureDestination());
for (const spec of alerts) {
  results.push(await ensureAlert(spec));
}
console.log(results.join('\n'));
console.log(`OpenObserve pronto: ${baseUrl}`);
