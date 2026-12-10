import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createVerifier } from './verify-helpers.mjs';

const website = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const root = path.resolve(website, '..');
const require = createRequire(import.meta.url);
const config = require('../docusaurus.config.js');
const verifier = createVerifier();
const sitePackage = JSON.parse(
  await verifier.read(path.join(website, 'package.json'), root),
);

const workflow = await verifier.read(
  path.join(root, '.github', 'workflows', 'site.yml'),
  root,
);
const readme = await verifier.read(path.join(root, 'README.md'), root);
const workflows = {
  site: workflow,
  rede: await verifier.read(
    path.join(root, '.github', 'workflows', 'rede.yml'),
    root,
  ),
  catalogo: await verifier.read(
    path.join(root, '.github', 'workflows', 'catalogo.yml'),
    root,
  ),
  pedidos: await verifier.read(
    path.join(root, '.github', 'workflows', 'pedidos.yml'),
    root,
  ),
  pagamentos: await verifier.read(
    path.join(root, '.github', 'workflows', 'pagamentos.yml'),
    root,
  ),
  simulador: await verifier.read(
    path.join(root, '.github', 'workflows', 'simulador.yml'),
    root,
  ),
  imagens: await verifier.read(
    path.join(root, '.github', 'workflows', 'publicar-imagens.yml'),
    root,
  ),
};

const expectations = [
  ['workflow dispara em mudanças do site', 'push:'],
  ['workflow dispara em mudanças do site', 'pull_request:'],
  ['workflow dispara em mudanças do site', 'website/**'],
  ['workflow dispara em mudanças da documentação do site', 'docs/adr/**'],
  ['workflow dispara em mudanças da documentação do site', 'docs/product/**'],
  ['workflow dispara em mudanças da documentação do site', 'docs/glossary/**'],
  ['workflow dispara em mudanças da documentação do site', 'GLOSSARY.md'],
  ['workflow dispara em mudanças do conteúdo do curso', '.scratch/plataforma/**'],
  ['workflow usa o mesmo comando local', 'npm ci'],
  ['workflow usa o mesmo comando local', 'npm run build'],
  ['workflow usa o mesmo comando local', 'npm test'],
  ['workflow executa sem permissão de escrita', 'node-version: 26'],
  ['workflow executa sem permissão de escrita', 'permissions:'],
  ['workflow mantém leitura por padrão', 'contents: read'],
  ['build não persiste credenciais', 'persist-credentials: false'],
  ['workflow publica a partir da main', "github.ref == 'refs/heads/main'"],
  ['workflow publica pelo GitHub Pages', 'actions/deploy-pages'],
  ['workflow publica pelo GitHub Pages', 'pages: write'],
  ['workflow publica pelo GitHub Pages', 'id-token: write'],
  ['workflow publica pelo GitHub Pages', 'environment:'],
];

for (const [label, needle] of expectations) {
  verifier.expect(workflow, label, needle);
}

verifier.expect(readme, 'README lista os sete workflows', 'Há sete workflows');
verifier.expect(readme, 'README inclui rede.yml', 'rede.yml');
verifier.expect(workflows.imagens, 'workflow de imagens publica no GHCR', 'ghcr.io');
verifier.expect(
  workflows.imagens,
  'workflow de imagens tem permissão de pacotes',
  'packages: write',
);
const publicado = await verifier.read(
  path.join(root, 'compose.publicado.yaml'),
  root,
);
verifier.expect(
  publicado,
  'override publicado usa o GHCR',
  'ghcr.io/thpoiani/dio-reference-architecture',
);

const rede = workflows.rede;
verifier.expect(rede, 'workflow de rede dispara em mudanças de Compose', 'compose.yaml');
verifier.expect(rede, 'workflow de rede usa o comando local', 'npm run verify:rede');

for (const script of ['start', 'serve']) {
  verifier.check(
    sitePackage.scripts[script]?.includes('--port 3001'),
    `website: ${script} deve usar a porta 3001`,
  );
}

verifier.check(
  sitePackage.scripts['verify:cursos'] === 'node scripts/verify-dio-courses.mjs',
  'website: verify:cursos deve checar os links externos da DIO',
);

for (const caminho of [
  'docs/adr/**',
  'docs/product/**',
  'docs/glossary/**',
  'GLOSSARY.md',
  '.scratch/plataforma/**',
]) {
  const ocorrencias = workflow.split(caminho).length - 1;
  verifier.check(
    ocorrencias === 2,
    `site.yml deve disparar em push e pull_request para ${caminho}`,
  );
}

for (const [nome, conteudo] of Object.entries(workflows)) {
  const usos = [
    ...conteudo.matchAll(
      /^\s*-\s+uses:\s+actions\/[^\s@]+@[0-9a-f]{40}\s+#\s+v[^\s]+\s*$/gm,
    ),
  ];
  const todos = [...conteudo.matchAll(/^\s*-\s+uses:\s+actions\/\S+/gm)];
  verifier.check(
    todos.length > 0 && usos.length === todos.length,
    `${nome}: todas as actions devem estar pinadas por commit com versão em comentário`,
  );
}

verifier.check(
  config.onBrokenLinks === 'throw',
  "config: onBrokenLinks deve ser 'throw'",
);
verifier.check(
  config.markdown?.hooks?.onBrokenMarkdownLinks === 'throw',
  "config: markdown.hooks.onBrokenMarkdownLinks deve ser 'throw'",
);

// SEO: o site precisa de favicon, imagem social, Open Graph e dados
// estruturados globais, além do sitemap do preset classic.
const classicPreset = config.presets.find(
  ([name]) => name === '@docusaurus/preset-classic',
)?.[1];
verifier.check(
  Boolean(classicPreset?.sitemap),
  'config: sitemap do preset classic habilitado',
);
verifier.check(
  config.favicon === 'img/favicon.svg',
  'config: favicon configurado',
);
verifier.check(
  config.themeConfig?.metadata?.some((meta) => meta.name === 'twitter:card'),
  'config: twitter:card global',
);
verifier.check(
  config.themeConfig?.metadata?.some((meta) => meta.property === 'og:image'),
  'config: og:image global',
);
verifier.check(
  Array.isArray(config.headTags) &&
    config.headTags.some(
      (tag) =>
        tag.tagName === 'script' &&
        tag.innerHTML?.includes('"@type":"Organization"'),
    ),
  'config: Organization em JSON-LD global',
);
verifier.check(
  Array.isArray(config.headTags) &&
    config.headTags.some(
      (tag) =>
        tag.tagName === 'script' &&
        tag.attributes?.src ===
          'https://static.cloudflareinsights.com/beacon.min.js' &&
        tag.attributes?.['data-cf-beacon']?.includes(
          '1da93f2b13b340ad83741d7f81137c36',
        ),
    ),
  'config: Cloudflare Web Analytics configurado',
);

const algoliaConfig = config.themeConfig?.algolia;
verifier.check(
  algoliaConfig?.appId === 'MPSUP69LDL' &&
    algoliaConfig?.indexName === 'dio-reference-architecture' &&
    Boolean(algoliaConfig?.apiKey),
  'config: Algolia DocSearch configurado',
);

for (const forbidden of [
  'actions-gh-pages',
  'gh-pages',
  'git push',
  'git remote',
  'gh repo',
]) {
  for (const [nome, conteudo] of Object.entries(workflows)) {
    verifier.forbid(
      conteudo,
      `${nome}: workflow não deve publicar nem alterar o repositório`,
      forbidden,
    );
  }
}

verifier.finish(
  'CI verificado: mesmo build local, links quebrados falhando, actions pinadas por commit e publicação apenas por GitHub Pages a partir da main.',
);
