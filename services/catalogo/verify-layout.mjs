import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const falhas = [];
const check = (condicao, mensagem) => {
  if (!condicao) {
    falhas.push(mensagem);
  }
};

const grupos = [
  { diretorio: 'services/catalogo/src/catalogo/api/dtos', permitidos: ['inputs', 'outputs'] },
  {
    diretorio: 'services/catalogo/src/catalogo/infra/http/dto',
    permitidos: ['requests', 'responses'],
  },
];

for (const { diretorio, permitidos } of grupos) {
  const absoluto = path.join(raiz, diretorio);
  check(existsSync(absoluto), `${diretorio} não existe`);
  if (!existsSync(absoluto)) {
    continue;
  }
  for (const entrada of readdirSync(absoluto)) {
    check(
      permitidos.includes(entrada) && statSync(path.join(absoluto, entrada)).isDirectory(),
      `${diretorio} contém entrada inesperada: ${entrada}`,
    );
  }
  for (const permitido of permitidos) {
    const subdiretorio = path.join(absoluto, permitido);
    check(existsSync(subdiretorio), `${diretorio}/${permitido} não existe`);
    if (existsSync(subdiretorio)) {
      check(readdirSync(subdiretorio).length > 0, `${diretorio}/${permitido} está vazio`);
    }
  }
}

function arquivosTs(diretorio) {
  const absoluto = path.join(raiz, diretorio);
  return readdirSync(absoluto, { withFileTypes: true }).flatMap((entrada) => {
    const caminho = path.join(absoluto, entrada.name);
    return entrada.isDirectory() ? arquivosTs(path.relative(raiz, caminho)) : [caminho];
  });
}

for (const arquivo of arquivosTs('services/catalogo/src/catalogo')) {
  const relativo = path.relative(raiz, arquivo);
  check(!relativo.endsWith('/index.ts'), `barrel não permitido: ${relativo}`);
  const fonte = readFileSync(arquivo, 'utf8');
  check(
    !/from\s+['"](\.\.?\/)+(dtos|dto)['"]/.test(fonte),
    `import agregador não permitido em ${relativo}`,
  );
}

const pacotes = [
  'package.json',
  'services/catalogo/package.json',
  'platform/verify/package.json',
  'platform/mensageria/verificar/package.json',
  'platform/simulador/package.json',
  'website/package.json',
];
for (const pacote of pacotes) {
  const json = JSON.parse(readFileSync(path.join(raiz, pacote), 'utf8'));
  check(json.engines?.node === '>=26', `${pacote} deve fixar engines.node em >=26`);
}

const workflow = path.join(raiz, '.github', 'workflows', 'catalogo.yml');
check(existsSync(workflow), 'CI do catálogo não existe');
if (existsSync(workflow)) {
  const texto = readFileSync(workflow, 'utf8');
  check(texto.includes('services/catalogo/**'), 'CI do catálogo não escuta services/catalogo/**');
  check(
    texto.includes('npm --prefix services/catalogo test'),
    'CI do catálogo não executa npm --prefix services/catalogo test',
  );
}

// Live 03: o zero-code precisa carregar antes do Nest e o logger precisa
// continuar sendo o nativo em JSON, com correlação OTel.
const pacoteCatalogo = JSON.parse(
  readFileSync(path.join(raiz, 'services/catalogo/package.json'), 'utf8'),
);
for (const dependencia of [
  '@opentelemetry/api',
  '@opentelemetry/auto-instrumentations-node',
  '@opentelemetry/instrumentation',
]) {
  check(
    Boolean(pacoteCatalogo.dependencies?.[dependencia]),
    `catálogo deve fixar a dependência ${dependencia}`,
  );
}
const dockerfileCatalogo = readFileSync(
  path.join(raiz, 'services/catalogo/Dockerfile'),
  'utf8',
);
check(
  dockerfileCatalogo.includes('--experimental-loader=@opentelemetry/instrumentation/hook.mjs') &&
    dockerfileCatalogo.includes('--import') &&
    dockerfileCatalogo.includes('@opentelemetry/auto-instrumentations-node/register'),
  'catálogo deve carregar o zero-code OTel antes do Nest',
);
const mainCatalogo = readFileSync(
  path.join(raiz, 'services/catalogo/src/main.ts'),
  'utf8',
);
check(
  mainCatalogo.includes('TraceConsoleLogger') &&
    mainCatalogo.includes('json: true') &&
    mainCatalogo.includes('flattenParams: true'),
  'catálogo deve usar o logger JSON com correlação OTel',
);

if (falhas.length > 0) {
  for (const falha of falhas) {
    console.error(`- ${falha}`);
  }
  process.exitCode = 1;
} else {
  console.log(
    'Layout verificado: DTOs em pastas próprias, sem barrels, Node 26 em todos os pacotes e CI do catálogo presente.',
  );
}
