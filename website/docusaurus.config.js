const path = require('node:path');
const { themes: prismThemes } = require('prism-react-renderer');

const siteUrl = 'https://thpoiani.github.io';
const baseUrl = '/dio-reference-architecture/';
const siteRoot = `${siteUrl}${baseUrl}`;
const socialImage = `${siteRoot}img/og-default.png`;
const dioUtmQuery =
  'utm_source=dio-reference-architecture&utm_medium=referral&utm_campaign=arquitetura-evolutiva-system-design';
const dioLink = (pathname = '/') => `https://www.dio.me${pathname}?${dioUtmQuery}`;

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Arquitetura Evolutiva e System Design na Prática',
  tagline: 'Uma plataforma SaaS de referência, construída uma decisão por vez',
  url: siteUrl,
  baseUrl,
  organizationName: 'thpoiani',
  projectName: 'dio-reference-architecture',

  onBrokenLinks: 'throw',

  favicon: 'img/favicon.svg',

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
        routeBasePath: 'fundamentos/especificacoes',
        sidebarPath: require.resolve('./sidebars-product.js'),
      },
    ],
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'glossary',
        path: '../docs/glossary',
        routeBasePath: 'fundamentos/glossario',
        include: ['GLOSSARY.md'],
        sidebarPath: require.resolve('./sidebars-glossary.js'),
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
        sitemap: {
          changefreq: 'weekly',
          priority: 0.7,
          lastmod: 'date',
        },
      },
    ],
  ],

  headTags: [
    {
      tagName: 'script',
      attributes: {
        type: 'module',
        src: 'https://static.cloudflareinsights.com/beacon.min.js',
        'data-cf-beacon': JSON.stringify({
          token: '1da93f2b13b340ad83741d7f81137c36',
        }),
      },
    },
    {
      tagName: 'script',
      attributes: {
        type: 'application/ld+json',
      },
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            '@id': `${siteRoot}#organization`,
            name: 'DIO',
            alternateName: 'Digital Innovation One',
            url: 'https://www.dio.me/',
          },
          {
            '@type': 'WebSite',
            '@id': `${siteRoot}#website`,
            name: 'Arquitetura Evolutiva e System Design na Prática',
            url: siteRoot,
            inLanguage: 'pt-BR',
            publisher: {
              '@id': `${siteRoot}#organization`,
            },
          },
        ],
      }),
    },
  ],

  themeConfig: {
    metadata: [
      { name: 'author', content: 'DIO' },
      {
        name: 'algolia-site-verification',
        content: '8D349A9F1E49D1D5',
      },
      {
        name: 'robots',
        content:
          'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1',
      },
      { name: 'theme-color', content: '#E5E145' },
      { name: 'twitter:card', content: 'summary_large_image' },
      {
        property: 'og:site_name',
        content: 'Arquitetura Evolutiva e System Design na Prática',
      },
      {
        property: 'og:image',
        content: socialImage,
      },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:type', content: 'image/png' },
      {
        property: 'og:image:alt',
        content:
          'Capa do curso Arquitetura Evolutiva e System Design na Prática, da DIO.',
      },
      {
        name: 'twitter:image',
        content: socialImage,
      },
      {
        name: 'twitter:image:alt',
        content:
          'Capa do curso Arquitetura Evolutiva e System Design na Prática, da DIO.',
      },
    ],
    colorMode: {
      defaultMode: 'light',
      respectPrefersColorScheme: false,
    },
    algolia: {
      appId: 'MPSUP69LDL',
      apiKey: '0a944d34f726f05d172b4760a134aa6e',
      indexName: 'dio-reference-architecture',
      contextualSearch: true,
      searchPagePath: false,
      placeholder: 'Buscar no curso',
      translations: {
        button: {
          buttonText: 'Buscar no curso',
          buttonAriaLabel: 'Buscar no curso',
        },
      },
    },
    docs: {
      sidebar: {
        hideable: true,
        autoCollapseCategories: false,
      },
    },
    navbar: {
      title: 'DIO Reference Architecture',
      items: [],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'DIO',
          items: [
            { label: 'Site oficial', href: dioLink('/') },
            {
              label: 'GitHub da DIO',
              href: 'https://github.com/digitalinnovationone',
            },
            {
              label: 'Central de Ajuda',
              href: `https://help.dio.me/pt-BR/?${dioUtmQuery}`,
            },
          ],
        },
        {
          title: 'Legal',
          items: [
            { label: 'Termos de Uso', href: dioLink('/terms') },
            {
              label: 'Políticas de Privacidade',
              href: dioLink('/policies'),
            },
            {
              label: 'Canal LGPD',
              href: 'mailto:lgpd@dio.me?subject=D%C3%BAvida%20LGPD',
            },
          ],
        },
      ],
      copyright: `© ${new Date().getFullYear()} DIO. Todos os direitos reservados.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.vsDark,
      additionalLanguages: ['java', 'python', 'bash', 'yaml', 'json', 'protobuf', 'sql'],
    },
  },
};

module.exports = config;
