import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const base = path.join(raiz, 'platform', 'simulador');
const falhas = [];
const check = (condicao, mensagem) => {
  if (!condicao) {
    falhas.push(mensagem);
  }
};

const ler = (arquivo) => readFileSync(path.join(base, arquivo), 'utf8');
const compose = ler('compose.yaml');
const codigo = ler('simulador.mjs') + ler('regras.mjs');
const pacote = JSON.parse(ler('package.json'));
const dockerfile = ler('Dockerfile');
const composeRaizCandidates = [
  process.env.COMPOSE_FILE,
  'compose.yaml',
  'compose.live01.network.yaml',
  'compose.live01.edge.yaml',
  'compose.full.yaml',
].filter(Boolean);
const composeRaizPath = composeRaizCandidates
  .map((arquivo) => path.resolve(raiz, arquivo))
  .find((arquivo) => existsSync(arquivo));
if (!composeRaizPath) {
  console.error(
    'verify:simulador: nenhum compose raiz encontrado. Defina COMPOSE_FILE=caminho/do/compose.yaml',
  );
  process.exit(1);
}
const composeRaiz = readFileSync(composeRaizPath, 'utf8');
const composeMensageria = readFileSync(
  path.join(raiz, 'platform', 'mensageria', 'compose.yaml'),
  'utf8',
);
const composePedidos = readFileSync(
  path.join(raiz, 'services', 'pedidos', 'compose.yaml'),
  'utf8',
);
const composePagamentos = readFileSync(
  path.join(raiz, 'services', 'pagamentos', 'compose.yaml'),
  'utf8',
);
const pacoteRaiz = JSON.parse(readFileSync(path.join(raiz, 'package.json'), 'utf8'));

check(
  compose.includes('profiles: [simulacao]'),
  'o simulador deve ficar atrás do profile simulacao',
);
for (const dependencia of [
  'catalogo:',
  'pedidos-mensageria:',
  'pagamentos-mensageria:',
  'kafka:',
  'backfill-produtos:',
  'pedidos-projecao:',
]) {
  check(
    compose.includes(dependencia),
    `o simulador deve depender de ${dependencia.replace(':', '')} saudável`,
  );
}
check(!/^\s+ports:/m.test(compose), 'o simulador não deve publicar portas no host');
check(
  composeRaiz.includes('platform/simulador/compose.yaml'),
  'o Compose raiz deve incluir a composição do simulador',
);
for (const [arquivo, servico] of [
  [composeMensageria, 'kafka'],
  [composePedidos, 'pedidos-mensageria'],
  [composePagamentos, 'pagamentos-mensageria'],
]) {
  const trecho = arquivo.split(new RegExp(`^  ${servico}:\\s*$`, 'm'))[1]?.split(/^  \S/m)[0] ?? '';
  check(
    /profiles: \[[^\]]*simulacao[^\]]*\]/.test(trecho),
    `${servico} também deve pertencer ao profile simulacao para que um único profile resolva as dependências`,
  );
}

const linhasSensiveis = codigo
  .split('\n')
  .filter((linha) => /['"`](token|cvv|pan|cardNumber|numeroCartao|valor)['"`]/i.test(linha));
check(
  linhasSensiveis.every((linha) => linha.includes('CAMPOS_SENSIVEIS')),
  'o simulador não pode nomear campo sensível fora da lista que o proíbe',
);
check(!codigo.toLowerCase().includes('webhook'), 'a jornada não pode conter webhook nem callback');
check(
  codigo.includes('text/event-stream') &&
    codigo.includes('/eventos') &&
    codigo.includes("conferirEventoPedido") &&
    codigo.includes('202'),
  'a jornada deve provar 202, SSE e as transições até o estado terminal',
);

const importacoes = [...codigo.matchAll(/from\s+['"]([^'"]+)['"]/g)].map((match) => match[1]);
for (const modulo of importacoes) {
  check(
    ['node:crypto', 'node:assert/strict', 'kafkajs', './regras.mjs'].includes(modulo),
    `import não permitido no simulador: ${modulo}`,
  );
}
for (const proibido of [
  'from \'pg\'',
  'from "pg"',
  'mysql',
  'neo4j',
  '@grpc',
  'services/',
  'proto/',
  'grpc',
]) {
  check(!codigo.includes(proibido), `o simulador não deve usar ${proibido}`);
}

check(pacote.engines?.node === '>=26', 'o simulador deve fixar engines.node em >=26');
check(pacote.dependencies?.kafkajs === '2.2.4', 'o simulador deve fixar kafkajs em 2.2.4');
check(
  dockerfile.includes('node:26-alpine') && dockerfile.includes('distroless/nodejs26'),
  'a imagem do simulador deve usar Node 26 no build e distroless no runtime',
);
check(
  pacoteRaiz.scripts.test?.includes('verify:simulador'),
  'npm test na raiz deve executar a verificação do simulador',
);

for (const topico of [
  'dio.catalogo.produto.v1',
  'dio.pedidos.v1',
  'dio.pagamentos.v1',
]) {
  check(codigo.includes(topico), `o simulador deve ler o tópico ${topico}`);
}
for (const tipo of [
  'io.dio.catalogo.produto.v1.criado',
  'io.dio.pedidos.v1.pedido-criado',
  'io.dio.pagamentos.v1.pagamento-aprovado',
]) {
  check(codigo.includes(tipo), `o simulador deve conferir o fato ${tipo}`);
}
check(
  !codigo.includes('producer(') && !codigo.includes('.send('),
  'o simulador deve apenas ler o Kafka, sem publicar fatos',
);
check(
  !/^\s+(DATABASE_URL|NEO4J_|MYSQL_|POSTGRES_)/m.test(compose),
  'o simulador não deve receber credenciais de banco',
);

function arquivosEm(diretorio) {
  return readdirSync(diretorio, { withFileTypes: true }).flatMap((entrada) => {
    const caminho = path.join(diretorio, entrada.name);
    return entrada.isDirectory() ? arquivosEm(caminho) : [caminho];
  });
}

const fontePagamentos = arquivosEm(path.join(raiz, 'services', 'pagamentos', 'src'))
  .filter((arquivo) => arquivo.endsWith('.py'))
  .map((arquivo) => readFileSync(arquivo, 'utf8'))
  .join('\n');
const fontePedidos = arquivosEm(path.join(raiz, 'services', 'pedidos', 'src', 'main'))
  .filter((arquivo) => arquivo.endsWith('.java'))
  .map((arquivo) => readFileSync(arquivo, 'utf8'))
  .join('\n');
check(
  !fontePagamentos.includes('pedido-criado') &&
    !composePagamentos.includes('KAFKA_TOPICO_PEDIDOS'),
  'pagamentos não pode consumir pedido-criado',
);
check(
  !fontePagamentos.includes('/webhooks/pagamentos') &&
    !fontePagamentos.includes('reconhecer_resultado'),
  'nenhum webhook ou caso de uso sem uso pode restar em pagamentos',
);
check(
  !fontePedidos.includes('pagamento-aprovado') && !fontePedidos.includes('pagamento-falhado'),
  'pedidos não pode consumir os fatos de pagamento',
);

const workflow = readFileSync(
  path.join(raiz, '.github', 'workflows', 'simulador.yml'),
  'utf8',
);
check(workflow.includes('platform/simulador/**'), 'a CI do simulador deve escutar platform/simulador/**');
check(
  workflow.includes('npm run verify:simulador'),
  'a CI do simulador deve executar npm run verify:simulador',
);

if (falhas.length > 0) {
  for (const falha of falhas) {
    console.error(`- ${falha}`);
  }
  process.exitCode = 1;
} else {
  console.log(
    'Simulador verificado: profile próprio, dependências pelas bordas públicas, sem portas, sem banco e sem código dos serviços.',
  );
}
