import { execFileSync } from 'node:child_process';

function loadConfig() {
  const candidates = process.env.COMPOSE_CMD
    ? [[process.env.COMPOSE_CMD, []]]
    : [['docker', ['compose']], ['podman', ['compose']]];
  const profiles = ['--profile','mensageria','--profile','verificacao','--profile','simulacao'];
  let last;
  for (const [cmd, base] of candidates) {
    try {
      return JSON.parse(execFileSync(cmd, [...base, ...profiles, 'config', '--format', 'json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
    } catch (e) { last = e; }
  }
  throw last;
}
const config = loadConfig();
const services = config.services ?? {};
const networks = config.networks ?? {};
const errors = [];
const fail = (m) => errors.push(m);

const expectedNetworks = {
  publica: false, interna: true, 'dados-catalogo': true, 'dados-pedidos': true, 'ponte-pagamentos': true, cde: true,
};
for (const [name, internal] of Object.entries(expectedNetworks)) {
  if (!networks[name]) fail(`rede ausente: ${name}`);
  else if (Boolean(networks[name].internal) !== internal) fail(`rede ${name} internal=${Boolean(networks[name].internal)} esperado=${internal}`);
}
for (const name of Object.keys(networks)) if (!(name in expectedNetworks)) fail(`rede inesperada: ${name}`);

function nets(name) {
  const n = services[name]?.networks;
  if (!n) return [];
  if (Array.isArray(n)) return n;
  return Object.keys(n);
}
function hasPorts(name) {
  return Array.isArray(services[name]?.ports) && services[name].ports.length > 0;
}

for (const [name] of Object.entries(services)) {
  const allowed = name === 'caddy';
  if (hasPorts(name) && !allowed) fail(`somente a borda Caddy pode publicar portas: ${name}`);
}
if (!hasPorts('caddy')) fail('caddy deve publicar portas de borda');
const caddyPorts = JSON.stringify(services.caddy?.ports ?? []);
if (!/"published":\s*"?8080"?/.test(caddyPorts)) fail(`caddy deve publicar 8080: ${caddyPorts}`);
if (!caddyPorts.includes('127.0.0.1')) fail(`caddy deve publicar porta de operação em 127.0.0.1: ${caddyPorts}`);


const mustBeOn = {
  caddy: ['publica','interna'], kong: ['interna'],
  catalogo: ['interna','dados-catalogo'], neo4j: ['dados-catalogo'],
  pedidos: ['interna','dados-pedidos','ponte-pagamentos'], mysql: ['dados-pedidos'],
  pagamentos: ['ponte-pagamentos','cde'], postgres: ['cde'], 'provedor-stub': ['cde'], kafka: ['interna','ponte-pagamentos'],
};
for (const [name, expected] of Object.entries(mustBeOn)) {
  const actual = nets(name).sort(); const exp = [...expected].sort();
  if (actual.join(',') !== exp.join(',')) fail(`${name} redes=${JSON.stringify(actual)} esperado=${JSON.stringify(exp)}`);
}
const forbidden = [
  ['caddy','dados-catalogo'],['caddy','dados-pedidos'],['caddy','ponte-pagamentos'],['caddy','cde'],
  ['kong','publica'],['kong','dados-catalogo'],['kong','dados-pedidos'],['kong','ponte-pagamentos'],['kong','cde'],
  ['catalogo','publica'],['catalogo','dados-pedidos'],['catalogo','ponte-pagamentos'],['catalogo','cde'],
  ['pedidos','publica'],['pedidos','dados-catalogo'],['pedidos','cde'],
  ['pagamentos','publica'],['pagamentos','interna'],['pagamentos','dados-catalogo'],['pagamentos','dados-pedidos'],
  ['kafka','publica'],['kafka','cde'],
];
for (const [name, net] of forbidden) if (nets(name).includes(net)) fail(`${name} não deve estar em ${net}`);
for (const [name] of Object.entries(services)) {
  const n = nets(name);
  if (n.length === 0) fail(`${name} sem rede declarada`);
  for (const net of n) if (!networks[net]) fail(`${name} referencia rede desconhecida ${net}`);
  }
if (errors.length) { console.error('verify-rede: falhou'); for (const e of errors) console.error(`- ${e}`); process.exit(1); }
console.log(`verify-rede: ok (${Object.keys(services).length} serviços, ${Object.keys(networks).length} redes)`);
