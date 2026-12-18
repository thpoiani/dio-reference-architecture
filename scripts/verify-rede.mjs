import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const composeCandidates = [
  process.env.COMPOSE_FILE,
  'compose.yaml',
  'compose.live01.network.yaml',
  'compose.live01.edge.yaml',
  'compose.full.yaml',
].filter(Boolean);
const composeFile = composeCandidates
  .map((file) => path.resolve(root, file))
  .find((file) => existsSync(file));

if (!composeFile) {
  console.error(
    'verify-rede: nenhum compose encontrado. Defina COMPOSE_FILE=caminho/do/compose.yaml',
  );
  process.exit(1);
}

const profiles = [
  '--profile', 'mensageria',
  '--profile', 'verificacao',
  '--profile', 'simulacao',
  '--profile', 'core',
  '--profile', 'orchestration',
  '--profile', 'bi',
  '--profile', 'quality',
  '--profile', 'ui',
  '--profile', 'observability',
];

function loadConfig() {
  const homeDocker = path.join(process.env.HOME ?? '', '.docker/bin/docker');
  const candidates = process.env.COMPOSE_CMD
    ? [[process.env.COMPOSE_CMD, []]]
    : [['docker', ['compose']], [homeDocker, ['compose']], ['podman', ['compose']]];
  const errors = [];
  for (const [cmd, base] of candidates) {
    try {
      return JSON.parse(
        execFileSync(
          cmd,
          [...base, '-f', composeFile, ...profiles, 'config', '--format', 'json'],
          { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
        ),
      );
    } catch (e) {
      const detail = String(e.stderr ?? e.message ?? e).trim();
      errors.push(`${cmd} ${base.join(' ')}: ${detail}`);
    }
  }
  console.error(`verify-rede: não foi possível carregar ${path.basename(composeFile)}`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

const config = loadConfig();
const services = config.services ?? {};
const networks = config.networks ?? {};
const errors = [];
const fail = (m) => errors.push(m);

if (Object.keys(services).length === 0) {
  fail('compose sem serviços carregados');
}

const expectedNetworks = {
  publica: false,
  interna: true,
  'dados-catalogo': true,
  'dados-pedidos': true,
  'ponte-pagamentos': true,
  cde: true,
  'dados-analytics': true,
  admin: false,
};
const requiredNetworks = [
  'interna',
  'dados-catalogo',
  'dados-pedidos',
  'ponte-pagamentos',
  'cde',
];
for (const name of requiredNetworks) {
  if (!networks[name]) fail(`rede core ausente: ${name}`);
}
for (const [name, internal] of Object.entries(expectedNetworks)) {
  if (!networks[name]) continue;
  if (Boolean(networks[name].internal) !== internal) {
    fail(
      `rede ${name} internal=${Boolean(networks[name].internal)} esperado=${internal}`,
    );
  }
}
for (const name of Object.keys(networks)) {
  if (!(name in expectedNetworks)) fail(`rede inesperada: ${name}`);
}

function nets(name) {
  const n = services[name]?.networks;
  if (!n) return [];
  if (Array.isArray(n)) return n;
  return Object.keys(n);
}
function hasPorts(name) {
  return Array.isArray(services[name]?.ports) && services[name].ports.length > 0;
}

// A borda publica portas de entrada; as UIs administrativas só podem publicar
// em loopback. Compose sem borda é válido para a etapa de rede.
const loopbackAdmin = new Set([
  'airflow',
  'data-docs',
  'superset',
  'kafka-ui',
  'openobserve',
  'fluent-bit',
]);
for (const [name] of Object.entries(services)) {
  const allowed = name === 'caddy' || loopbackAdmin.has(name);
  if (hasPorts(name) && !allowed) {
    fail(`somente a borda Caddy pode publicar portas: ${name}`);
  }
}
if (services.caddy) {
  if (!hasPorts('caddy')) fail('caddy deve publicar portas de borda');
  const caddyPorts = JSON.stringify(services.caddy?.ports ?? []);
  if (!/"published":\s*"?8080"?/.test(caddyPorts)) {
    fail(`caddy deve publicar 8080: ${caddyPorts}`);
  }
  if (!caddyPorts.includes('127.0.0.1')) {
    fail(`caddy deve publicar porta de operação em 127.0.0.1: ${caddyPorts}`);
  }
  if (!networks.publica) fail('rede publica ausente para caddy');
}
for (const name of loopbackAdmin) {
  if (!hasPorts(name)) continue;
  const ports = JSON.stringify(services[name].ports ?? []);
  if (!ports.includes('127.0.0.1')) {
    fail(`${name} deve publicar apenas em 127.0.0.1: ${ports}`);
  }
}

// Serviços que precisam existir para a etapa de rede.
for (const name of [
  'catalogo',
  'pedidos',
  'pagamentos',
  'neo4j',
  'mysql',
  'postgres',
]) {
  if (!services[name]) fail(`serviço core ausente: ${name}`);
}

const mustBeOn = {
  caddy: ['publica', 'interna'],
  kong: ['interna'],
  catalogo: ['interna', 'dados-catalogo'],
  neo4j: ['dados-catalogo'],
  pedidos: ['interna', 'dados-pedidos', 'ponte-pagamentos'],
  mysql: ['dados-pedidos'],
  'criacao-usuario-cdc': ['dados-pedidos'],
  'verificacao-cdc-mysql': ['dados-pedidos'],
  'criacao-topicos': ['interna'],
  'analytics-postgres': ['dados-analytics'],
  'object-storage': ['dados-analytics'],
  polaris: ['dados-analytics'],
  trino: ['dados-analytics'],
  'bucket-init': ['dados-analytics'],
  'polaris-bootstrap': ['dados-analytics'],
  'polaris-setup': ['dados-analytics'],
  'trino-init': ['dados-analytics'],
  'seed-pedidos': ['dados-pedidos'],
  'kafka-connect': ['interna', 'dados-pedidos', 'dados-analytics'],
  'connect-init': ['dados-analytics'],
  'iceberg-sink-init': ['dados-analytics'],
  'trino-views-init': ['dados-analytics'],
  dbt: ['dados-analytics'],
  airflow: ['admin', 'dados-analytics'],
  'data-docs': ['admin', 'dados-analytics'],
  'superset-redis': ['dados-analytics'],
  'superset-init': ['dados-analytics'],
  superset: ['admin', 'dados-analytics'],
  'kafka-ui': ['admin', 'interna'],
  pagamentos: ['ponte-pagamentos', 'cde'],
  postgres: ['cde'],
  'provedor-stub': ['cde'],
  kafka: ['interna', 'ponte-pagamentos'],
  openobserve: ['admin', 'interna'],
  'otel-collector': ['interna', 'ponte-pagamentos', 'dados-pedidos'],
  'fluent-bit': ['admin', 'interna'],
};
for (const [name, expected] of Object.entries(mustBeOn)) {
  if (!services[name]) continue;
  const actual = nets(name).sort();
  const exp = [...expected].sort();
  if (actual.join(',') !== exp.join(',')) {
    fail(
      `${name} redes=${JSON.stringify(actual)} esperado=${JSON.stringify(exp)}`,
    );
  }
}

const forbidden = [
  ['caddy', 'dados-catalogo'],
  ['caddy', 'dados-pedidos'],
  ['caddy', 'ponte-pagamentos'],
  ['caddy', 'cde'],
  ['kong', 'publica'],
  ['kong', 'dados-catalogo'],
  ['kong', 'dados-pedidos'],
  ['kong', 'ponte-pagamentos'],
  ['kong', 'cde'],
  ['catalogo', 'publica'],
  ['catalogo', 'dados-pedidos'],
  ['catalogo', 'ponte-pagamentos'],
  ['catalogo', 'cde'],
  ['pedidos', 'publica'],
  ['pedidos', 'dados-catalogo'],
  ['pedidos', 'cde'],
  ['pagamentos', 'publica'],
  ['pagamentos', 'interna'],
  ['pagamentos', 'dados-catalogo'],
  ['pagamentos', 'dados-pedidos'],
  ['kafka', 'publica'],
  ['kafka', 'cde'],
];
for (const [name, net] of forbidden) {
  if (nets(name).includes(net)) fail(`${name} não deve estar em ${net}`);
}
for (const [name] of Object.entries(services)) {
  const n = nets(name);
  if (n.length === 0) fail(`${name} sem rede declarada`);
  for (const net of n) {
    if (!networks[net]) fail(`${name} referencia rede desconhecida ${net}`);
  }
}

// Analytics e observabilidade só são verificados quando o arquivo inclui
// esses componentes. O compose de rede da Live 1 não os inclui.
const analyticsServices = [
  'analytics-postgres',
  'object-storage',
  'bucket-init',
  'polaris-bootstrap',
  'polaris',
  'polaris-setup',
  'trino',
  'trino-init',
  'seed-pedidos',
  'trino-views-init',
  'kafka-connect',
  'connect-init',
  'iceberg-sink-init',
  'dbt',
];
const hasAnalytics = analyticsServices.some((name) => services[name]);
if (hasAnalytics) {
  for (const name of analyticsServices) {
    if (!services[name]) {
      fail(`serviço analytics ausente: ${name}`);
      continue;
    }
    if (!(services[name].profiles ?? []).includes('core')) {
      fail(`${name} deve estar no profile core`);
    }
    const limits = services[name].deploy?.resources?.limits;
    if (!services[name].mem_limit && !limits?.memory) {
      fail(`${name} deve declarar limite de memória`);
    }
  }
  if (
    !JSON.stringify(services['analytics-postgres']?.volumes ?? []).includes(
      'init.sql',
    )
  ) {
    fail('analytics-postgres deve montar o init.sql');
  }
  if (!existsSync('platform/analytics/postgres/init.sql')) {
    fail('platform/analytics/postgres/init.sql não existe');
  }
  if (!services['kafka-connect']?.build) {
    fail('kafka-connect deve ter build próprio com o runtime do Iceberg');
  }
}

const observabilityServices = [
  'openobserve',
  'otel-collector',
  'fluent-bit',
];
const hasObservability = observabilityServices.some((name) => services[name]);
if (hasObservability) {
  for (const name of observabilityServices) {
    if (!services[name]) {
      fail(`serviço de observabilidade ausente: ${name}`);
      continue;
    }
    if (!(services[name].profiles ?? []).includes('observability')) {
      fail(`${name} deve estar no profile observability`);
    }
    if (!services[name].mem_limit) {
      fail(`${name} deve declarar limite de memória`);
    }
  }
}

const adminAllowed = new Set([
  'airflow',
  'data-docs',
  'superset',
  'kafka-ui',
  'openobserve',
  'fluent-bit',
]);
for (const [name] of Object.entries(services)) {
  if (nets(name).includes('admin') && !adminAllowed.has(name)) {
    fail(`${name} não deve participar da rede admin`);
  }
}

const analyticsAdminProfiles = {
  airflow: 'orchestration',
  'data-docs': 'quality',
  superset: 'bi',
  'superset-init': 'bi',
  'superset-redis': 'bi',
  'kafka-ui': 'ui',
};
const observabilityAdminProfiles = {
  openobserve: 'observability',
  'fluent-bit': 'observability',
};
const adminProfileGroups = [
  [analyticsAdminProfiles, hasAnalytics],
  [observabilityAdminProfiles, hasObservability],
];
for (const [profilesMap, required] of adminProfileGroups) {
  for (const [name, profile] of Object.entries(profilesMap)) {
    if (!services[name]) {
      if (required) fail(`serviço administrativo ausente: ${name}`);
      continue;
    }
    if (!(services[name].profiles ?? []).includes(profile)) {
      fail(`${name} deve estar no profile ${profile}`);
    }
    if (!services[name].mem_limit) {
      fail(`${name} deve declarar limite de memória`);
    }
  }
}

if (errors.length) {
  console.error(`verify-rede: falhou (${path.basename(composeFile)})`);
  for (const e of errors) console.error(`- ${e}`);
  process.exit(1);
}

const ausentes = [];
if (!services.caddy) ausentes.push('sem borda');
if (!hasAnalytics) ausentes.push('sem analytics');
if (!hasObservability) ausentes.push('sem observabilidade');
console.log(
  `verify-rede: ok (${Object.keys(services).length} serviços, ${Object.keys(networks).length} redes; ${path.basename(composeFile)}${ausentes.length ? `; ${ausentes.join(', ')}` : ''})`,
);
