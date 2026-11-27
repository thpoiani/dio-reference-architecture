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
        id: 'product-specs',
        path: '../docs/product',
        routeBasePath: 'especificacoes',
        sidebarPath: false,
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'glossary',
        path: '../docs/glossary',
        routeBasePath: 'glossario',
        include: ['GLOSSARY.md'],
        sidebarPath: false,
      },
    ],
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
          path: '../docs/adr',
          routeBasePath: 'adr',
          sidebarPath: false,
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      },
    ],
  ],

  themeConfig: {
    colorMode: {
      defaultMode: 'dark',
      respectPrefersColorScheme: false,
    },
    navbar: {
      items: [
        { to: '/', label: 'Abertura', position: 'left' },
        { to: '/slides', label: 'Slides', position: 'left' },
      ],
    },
    footer: {
      style: 'dark',
      copyright: `DIO · Arquitetura Evolutiva e System Design na Prática`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.vsDark,
    },
  },
};

module.exports = config;
