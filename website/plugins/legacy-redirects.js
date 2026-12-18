const fs = require('node:fs');
const path = require('node:path');

// Preserva URLs antigas publicadas em slides, README, ADRs e links externos.
// Não é um redirecionamento 301: é um fallback estático para que o link continue
// funcionando enquanto a URL canônica vive em outro caminho.
const redirects = {
  'catalogo-implementado': 'arquitetura-inicial/catalogo',
  'pedidos-implementados': 'arquitetura-inicial/pedidos',
  'pagamentos-implementados': 'arquitetura-inicial/pagamentos',
  'jornada-simulada': 'arquitetura-inicial/jornada-simulada',
  'especificacoes/catalogo': 'fundamentos/especificacoes/catalogo',
  'especificacoes/pedidos': 'fundamentos/especificacoes/pedidos',
  'especificacoes/pagamentos': 'fundamentos/especificacoes/pagamentos',
  glossario: 'fundamentos/glossario',
  'observabilidade/borda-e-dependencias': 'observabilidade/instrumentacao',
};

module.exports = function legacyRedirects(context) {
  const baseUrl = context.siteConfig?.baseUrl ?? '/';
  return {
    name: 'dio-legacy-redirects',
    postBuild({ outDir }) {
      for (const [from, to] of Object.entries(redirects)) {
        const target = `${baseUrl}${to.replace(/^\//, '')}`;
        const file = path.join(outDir, from, 'index.html');
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(
          file,
          `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta http-equiv="refresh" content="0; url=${target}" />
    <meta name="robots" content="noindex, follow" />
    <link rel="canonical" href="${target}" />
    <title>Redirecionando…</title>
    <script>location.replace(${JSON.stringify(target)});</script>
  </head>
  <body>
    <p><a href="${target}">Ir para ${target}</a></p>
  </body>
</html>
`,
          'utf8',
        );
      }
    },
  };
};
