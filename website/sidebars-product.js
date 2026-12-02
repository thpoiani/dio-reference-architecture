const { buildReferencia } = require('./sidebars/referencia');

// As três especificações pertencem a este plugin. Usar os docIds reais evita
// duplicar o mesmo link e mantém apenas um item ativo no sidebar.
module.exports = buildReferencia([], {
  '/fundamentos/especificacoes/catalogo': 'catalogo',
  '/fundamentos/especificacoes/pedidos': 'pedidos',
  '/fundamentos/especificacoes/pagamentos': 'pagamentos',
});
