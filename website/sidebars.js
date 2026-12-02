const { roteiro } = require('./sidebars/roteiro');

const BASE_URL = '/dio-reference-architecture/';
const href = (path) => `${BASE_URL}${path.replace(/^\//, '')}`;

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  curso: roteiro.map((category) => ({
    type: 'category',
    label: category.label,
    ...(category.className ? { className: category.className } : {}),
    collapsible: true,
    collapsed: true,
    items: category.items.map((item) =>
      item.docId
        ? item.docId
        : { type: 'link', label: item.label, href: href(item.href) },
    ),
  })),
};

module.exports = sidebars;
