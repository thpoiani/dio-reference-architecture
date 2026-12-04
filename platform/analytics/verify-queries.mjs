import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { containerEngine } from '../../scripts/runtime.mjs';

// Executa as consultas de verificação contra o Trino do laboratório.
// Requer o stack no profile core e o dbt já executado:
//   docker compose --profile core up -d
//   docker compose --profile core run --rm --no-deps dbt
//   npm run verify:analytics
const here = path.dirname(fileURLToPath(import.meta.url));
const queriesDir = path.join(here, 'queries');

const engine = containerEngine();
const containers = execFileSync(
  engine,
  ['ps', '--filter', 'name=trino', '--format', '{{.Names}}'],
  { encoding: 'utf8' },
)
  .trim()
  .split('\n')
  .filter(Boolean);

const container = containers.find((name) => name.endsWith('-trino-1')) ?? containers[0];
if (!container) {
  console.error('Trino não está rodando. Suba o profile core antes de verificar.');
  process.exit(1);
}

function runSql(sql) {
  const output = execFileSync(
    engine,
    ['exec', container, 'trino', '--output-format', 'JSON', '--execute', sql],
    { encoding: 'utf8' },
  ).trim();

  return output
    ? output
        .split('\n')
        .filter(Boolean)
        .map((line) => JSON.parse(line))
    : [];
}

const results = {};
for (const file of readdirSync(queriesDir).filter((name) => name.endsWith('.sql')).sort()) {
  const rows = runSql(readFileSync(path.join(queriesDir, file), 'utf8'));
  results[file] = rows;
  console.log(`\n### ${file}`);
  console.log(JSON.stringify(rows, null, 2));
}

const volume = Object.fromEntries(
  results['01-volume-e-camadas.sql'].map((row) => [row.camada, Number(row.registros)]),
);
assert.ok(volume.bronze_linhas > 0, 'bronze deve ter registros');
assert.ok(volume.bronze_pedidos_unicos > 0, 'bronze deve ter ids');
assert.ok(
  volume.bronze_linhas >= volume.bronze_pedidos_unicos,
  'bronze não pode ter menos linhas que ids únicos',
);
assert.equal(
  volume.silver,
  volume.bronze_pedidos_unicos,
  'silver deve ter um registro por id do bronze',
);
assert.ok(volume.gold_funil > 0, 'gold.funil_pedidos deve ter produtos');
assert.equal(volume.gold_reconciliacao, 1, 'gold.reconciliacao_pagamentos deve ter uma linha');

const quality = results['02-qualidade-cdc.sql'][0];
assert.equal(
  Number(quality.bronze_pedidos_unicos),
  volume.silver,
  'todo id do bronze deve estar na silver',
);
assert.equal(Number(quality.silver_duplicados), 0, 'silver não pode ter id duplicado');
assert.equal(Number(quality.silver_chaves_nulas), 0, 'silver não pode ter chave nula');
assert.equal(
  Number(quality.bronze_ausentes_silver),
  0,
  'nenhum id do bronze pode faltar na silver',
);
assert.equal(Number(quality.gold_metricas_invalidas), 0, 'gold não pode ter métrica negativa');

const reconciliacao = results['04-reconciliacao-pagamentos.sql'][0];
assert.equal(Number(reconciliacao.pedidos), volume.silver, 'reconciliação deve cobrir a silver');
assert.equal(
  Number(reconciliacao.com_pagamento) + Number(reconciliacao.sem_pagamento),
  Number(reconciliacao.pedidos),
  'com_pagamento + sem_pagamento deve fechar o total',
);

const funil = results['09-consistencia-funil.sql'][0];
assert.equal(Number(funil.total_funil), volume.silver, 'soma do funil deve fechar a silver');
assert.ok(
  results['07-snapshots-iceberg.sql'].length > 0,
  'o bronze deve ter pelo menos uma snapshot Iceberg',
);

const pii = results['12-governanca-pii.sql'][0];
assert.equal(Number(pii.linhas), volume.silver, 'gold.pedido_mascarado deve cobrir a silver');
assert.equal(Number(pii.vazamentos), 0, 'gold não pode expor o e-mail sintético original');
assert.equal(
  Number(pii.mascarados),
  Number(pii.linhas),
  'todas as linhas da gold devem ter e-mail mascarado',
);
assert.ok(
  results['11-pii-mascarada.sql'].length > 0,
  'a consulta de contraste de PII deve retornar linhas',
);

console.log(
  `\nConsultas verificadas: ${Object.keys(results).length} arquivos, ${volume.silver} pedidos na silver, ${volume.gold_funil} produtos no funil.`,
);
