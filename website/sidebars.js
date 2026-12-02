const { roteiro } = require('./sidebars/roteiro');

const BASE_URL = '/dio-reference-architecture/';
const href = (path) => `${BASE_URL}${path.replace(/^\//, '')}`;

function toCursoItem(item) {
  if (item.items) {
    return {
      type: 'category',
      label: item.label,
      ...(item.className ? { className: item.className } : {}),
      collapsible: true,
      collapsed: true,
      items: item.items.map(toCursoItem),
    };
  }

  return item.docId
    ? {
        type: 'doc',
        id: item.docId,
        ...(item.label ? { label: item.label } : {}),
      }
    : { type: 'link', label: item.label, href: href(item.href) };
}

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  curso: roteiro.map((category) => ({
    type: 'category',
    label: category.label,
    ...(category.className ? { className: category.className } : {}),
    collapsible: true,
    collapsed: true,
    items: category.items.map(toCursoItem),
  })),
};

module.exports = sidebars;
