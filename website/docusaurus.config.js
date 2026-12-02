const path = require('node:path');
const { themes: prismThemes } = require('prism-react-renderer');

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Arquitetura Evolutiva e System Design na Prática',
  tagline: 'Uma plataforma SaaS de referência, construída uma decisão por vez',
  url: 'https://thpoiani.github.io',
  baseUrl: '/dio-reference-architecture/',
  organizationName: 'thpoiani',
  projectName: 'dio-reference-architecture',

  onBrokenLinks: 'throw',

  i18n: {
    defaultLocale: 'pt-BR',
    locales: ['pt-BR'],
  },

  stylesheets: [
    {
      href: 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap',
      rel: 'stylesheet',
    },
  ],

  plugins: [
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'adr',
        path: '../docs/adr',
        routeBasePath: 'adr',
        sidebarPath: require.resolve('./sidebars-referencia.js'),
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'product-specs',
        path: '../docs/product',
        routeBasePath: 'especificacoes',
        sidebarPath: require.resolve('./sidebars-referencia.js'),
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'glossary',
        path: '../docs/glossary',
        routeBasePath: 'glossario',
        include: ['GLOSSARY.md'],
        sidebarPath: require.resolve('./sidebars-referencia.js'),
      },
    ],
    path.resolve(__dirname, 'plugins/legacy-redirects.js'),
  ],

  themes: ['@docusaurus/theme-mermaid'],

  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
  },

  presets: [
    [
      '@docusaurus/preset-classic',
      {
        docs: {
          path: 'docs/curso',
          routeBasePath: '/',
          sidebarPath: require.resolve('./sidebars.js'),
        },
        blog: false,
        pages: {
          path: 'src/pages',
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      },
    ],
  ],

  themeConfig: {
    colorMode: {
      defaultMode: 'light',
      respectPrefersColorScheme: false,
    },
    docs: {
      sidebar: {
        hideable: true,
        autoCollapseCategories: false,
      },
    },
    navbar: {
      title: 'DIO Reference Architecture',
      items: [{ to: '/slides', label: 'Slides', position: 'left' }],
    },
    footer: {
      style: 'dark',
      copyright: `DIO · Arquitetura Evolutiva e System Design na Prática`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.vsDark,
      additionalLanguages: ['java', 'python', 'bash', 'yaml', 'json', 'protobuf', 'sql'],
    },
  },
};

module.exports = config;
