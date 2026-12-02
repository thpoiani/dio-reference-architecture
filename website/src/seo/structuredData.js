export const LANGUAGE = 'pt-BR';
export const DIO_URL = 'https://www.dio.me/';

const SECTIONS = [
  {
    prefix: '/fundamentos/especificacoes',
    name: 'Especificações de produto',
    url: '/fundamentos/especificacoes/catalogo',
  },
  { prefix: '/fundamentos/glossario', name: 'Glossário', url: '/fundamentos/glossario' },
  { prefix: '/adr', name: 'ADRs', url: '/fundamentos/adrs' },
  { prefix: '/arquitetura-inicial', name: 'Arquitetura inicial', url: '/arquitetura-inicial/visao-geral' },
  { prefix: '/networking', name: 'Networking', url: '/networking/visao-geral' },
  { prefix: '/edge', name: 'Edge', url: '/edge/visao-geral' },
  { prefix: '/fundamentos', name: 'Fundamentos', url: '/fundamentos/o-que-e-adr' },
  { prefix: '/contexto', name: 'Plataforma de referência', url: '/' },
  { prefix: '/componentes', name: 'Plataforma de referência', url: '/' },
  { prefix: '/slides', name: 'Slides', url: '/slides' },
];

export function stripBaseUrl(permalink, baseUrl = '/') {
  let route = permalink || '/';

  if (baseUrl && baseUrl !== '/' && route.startsWith(baseUrl)) {
    route = route.slice(baseUrl.length - 1);
  }

  if (!route.startsWith('/')) {
    route = `/${route}`;
  }

  if (route.length > 1 && route.endsWith('/')) {
    route = route.slice(0, -1);
  }

  return route || '/';
}

export function toAbsoluteUrl(siteConfig, value) {
  if (!value) {
    return undefined;
  }

  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  const baseUrl = siteConfig.baseUrl.replace(/\/$/, '');
  const path = value.startsWith('/') ? value : `/${value}`;

  if (baseUrl && path.startsWith(baseUrl)) {
    return `${siteConfig.url}${path}`;
  }

  return `${siteConfig.url}${baseUrl}${path}`;
}

function findSection(route) {
  return SECTIONS.find(
    (section) => route === section.prefix || route.startsWith(`${section.prefix}/`),
  );
}

export function buildBreadcrumb({ title, permalink, siteConfig }) {
  const route = stripBaseUrl(permalink, siteConfig.baseUrl);

  if (route === '/') {
    return null;
  }

  const current = toAbsoluteUrl(siteConfig, permalink);
  const items = [{ name: 'Início', item: toAbsoluteUrl(siteConfig, '/') }];
  const section = findSection(route);

  if (section) {
    const sectionUrl = toAbsoluteUrl(siteConfig, section.url);
    if (sectionUrl !== current) {
      items.push({ name: section.name, item: sectionUrl });
    }
  }

  items.push({ name: title, item: current });

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.item,
    })),
  };
}

export function buildArticle({ title, description, permalink, siteConfig, image }) {
  const canonical = toAbsoluteUrl(siteConfig, permalink);
  const imageUrl = toAbsoluteUrl(siteConfig, image);

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    inLanguage: LANGUAGE,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonical,
    },
    url: canonical,
    author: {
      '@type': 'Organization',
      name: 'DIO',
      url: DIO_URL,
    },
    publisher: {
      '@type': 'Organization',
      name: 'DIO',
      url: DIO_URL,
    },
    image: imageUrl ? [imageUrl] : undefined,
    isPartOf: {
      '@type': 'Course',
      name: siteConfig.title,
      url: toAbsoluteUrl(siteConfig, '/'),
    },
  };
}

export function buildCourse({ title, description, permalink, siteConfig }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: title,
    description,
    inLanguage: LANGUAGE,
    url: toAbsoluteUrl(siteConfig, permalink),
    provider: {
      '@type': 'Organization',
      name: 'DIO',
      sameAs: DIO_URL,
    },
    teaches: [
      'Arquitetura evolutiva',
      'System design',
      'Arquitetura de referência',
      'Observabilidade',
      'SRE',
      'Segurança de aplicações',
    ],
    educationalLevel: 'Intermediário',
    isAccessibleForFree: true,
  };
}

export function buildCourseItemList(courses) {
  if (!courses || courses.length < 3) {
    return null;
  }

  const items = courses.slice(0, 3).map((course, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    item: {
      '@type': 'Course',
      url: course.href,
      name: course.title,
      description: course.description,
      provider: {
        '@type': 'Organization',
        name: 'DIO',
        sameAs: DIO_URL,
      },
    },
  }));

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Cursos e bootcamps da DIO relacionados',
    itemListElement: items,
  };
}
