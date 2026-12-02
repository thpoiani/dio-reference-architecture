const { buildReferencia } = require('./sidebars/referencia');

// O glossário pertence a este plugin. Usar o docId real evita duplicar o link
// e mantém apenas um item ativo no sidebar.
module.exports = buildReferencia([], {
  '/fundamentos/glossario': 'GLOSSARY',
});
