import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createVerifier } from './verify-helpers.mjs';

const website = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const root = path.resolve(website, '..');
const require = createRequire(import.meta.url);
const config = require('../docusaurus.config.js');
const verifier = createVerifier();

const workflow = await verifier.read(
  path.join(root, '.github', 'workflows', 'site.yml'),
  root,
);

const expectations = [
  ['workflow dispara em mudanças do site', 'push:'],
  ['workflow dispara em mudanças do site', 'pull_request:'],
  ['workflow dispara em mudanças do site', 'website/**'],
  ['workflow usa o mesmo comando local', 'npm ci'],
  ['workflow usa o mesmo comando local', 'npm run build'],
  ['workflow usa o mesmo comando local', 'npm test'],
  ['workflow executa sem permissão de escrita', 'node-version: 26'],
  ['workflow executa sem permissão de escrita', 'permissions:'],
  ['workflow executa sem permissão de escrita', 'contents: read'],
  ['workflow executa sem permissão de escrita', 'persist-credentials: false'],
];

for (const [label, needle] of expectations) {
  verifier.expect(workflow, label, needle);
}

verifier.check(
  config.onBrokenLinks === 'throw',
  "config: onBrokenLinks deve ser 'throw'",
);
verifier.check(
  config.markdown?.hooks?.onBrokenMarkdownLinks === 'throw',
  "config: markdown.hooks.onBrokenMarkdownLinks deve ser 'throw'",
);

for (const forbidden of [
  'actions/deploy-pages',
  'actions-gh-pages',
  'gh-pages',
  'git push',
  'git remote',
  'gh repo',
]) {
  verifier.forbid(
    workflow,
    'workflow não deve publicar nem alterar o repositório',
    forbidden,
  );
}

verifier.finish(
  'CI verificado: mesmo build local, links quebrados falhando e nenhuma publicação no workflow.',
);
