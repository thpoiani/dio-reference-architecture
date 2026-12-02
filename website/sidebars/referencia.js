const { roteiro } = require('./roteiro');

const BASE_URL = '/dio-reference-architecture/';
const href = (path) => `${BASE_URL}${path.replace(/^\//, '')}`;

// Sidebar dos plugins separados de ADR, especificações e glossário.
// O roteiro é replicado com links; os itens que pertencem ao plugin atual
// usam o docId real para que a página fique ativa no sidebar. Categorias
// aninhadas são preservadas.
function toLinkItem(item, docIds) {
  if (item.items) {
    return {
      type: 'category',
      label: item.label,
      ...(item.className ? { className: item.className } : {}),
      collapsible: true,
      collapsed: true,
      items: item.items.map((child) => toLinkItem(child, docIds)),
    };
  }

  const docId = docIds[item.href];
  return docId
    ? {
        type: 'doc',
        id: docId,
        ...(item.label ? { label: item.label } : {}),
      }
    : { type: 'link', label: item.label, href: href(item.href) };
}

function buildReferencia(extraItems = [], docIds = {}) {
  return {
    referencia: [
      ...roteiro.map((category) => ({
        type: 'category',
        label: category.label,
        ...(category.className ? { className: category.className } : {}),
        collapsible: true,
        collapsed: true,
        items: category.items.map((item) => toLinkItem(item, docIds)),
      })),
      ...extraItems,
    ],
  };
}

module.exports = { buildReferencia };
