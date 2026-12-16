// Catálogo central de cursos, formações e bootcamps da DIO usados nos CTAs.
// Cada item precisa ter um href público e validado em https://www.dio.me.
// A chave `pageCourses` usa a rota canônica do site, sem o baseUrl.
//
// Descoberta de novos cursos: use os sitemaps oficiais
// https://www.dio.me/sitemap/courses.xml e https://www.dio.me/sitemap/tracks.xml.
// A home da DIO é pesada e mistura cursos com logos de empresas.
//
// O package.json local marca esta pasta como ESM porque verify-build.mjs e
// verify-dio-courses.mjs importam este catálogo diretamente no Node.

// Parâmetros UTM usados em todos os links que levam para a plataforma DIO.
export const DIO_UTM_QUERY =
  'utm_source=dio-reference-architecture&utm_medium=referral&utm_campaign=arquitetura-evolutiva-system-design';

function dioHref(pathname) {
  const separator = pathname.includes('?') ? '&' : '?';
  return `https://www.dio.me${pathname}${separator}${DIO_UTM_QUERY}`;
}

export const dioCourses = {
  // Formações e cursos de trilha
  'devops-fundamentals': {
    title: 'Curso DevOps Fundamentals',
    kind: 'Formação',
    href: dioHref('/curso-devops'),
    description:
      'Cultura DevOps, entrega contínua e automação para operar plataformas com menos atrito.',
  },
  'docker-fundamentals': {
    title: 'Curso Docker Fundamentals',
    kind: 'Formação',
    href: dioHref('/curso-docker'),
    description:
      'Containers, imagens, volumes e Docker Compose na prática, do primeiro container à composição de serviços.',
  },
  'kubernetes-fundamentals': {
    title: 'Curso Kubernetes Fundamentals',
    kind: 'Formação',
    href: dioHref('/curso-kubernetes'),
    description:
      'Orquestração de containers, clusters, deployments e serviços em Kubernetes.',
  },
  'linux-fundamentals': {
    title: 'Curso Linux',
    kind: 'Formação',
    href: dioHref('/curso-linux'),
    description:
      'Comandos, processos, permissões e administração do sistema operacional Linux.',
  },
  'git-github-ci-cd': {
    title: 'Curso Git e GitHub CI/CD',
    kind: 'Formação',
    href: dioHref('/curso-git-github-ci-cd'),
    description:
      'Versionamento, pull requests e pipelines de integração e entrega contínua.',
  },
  'cybersecurity-specialist': {
    title: 'Curso Cybersecurity Specialist',
    kind: 'Formação',
    href: dioHref('/curso-cybersecurity'),
    description:
      'Fundamentos de segurança, ameaças, controles e defesa em profundidade.',
  },
  'aws-cloud-practitioner': {
    title: 'Curso AWS Cloud Practitioner Certification',
    kind: 'Formação',
    href: dioHref('/curso-certificacao-aws-cloud-practitioner'),
    description:
      'Fundamentos de cloud na AWS e preparação para a certificação Cloud Practitioner.',
  },
  'google-cloud-specialist': {
    title: 'Curso Google Cloud Platform Specialist',
    kind: 'Formação',
    href: dioHref('/curso-google-cloud'),
    description:
      'Serviços, redes e fundamentos de Google Cloud Platform para aplicações modernas.',
  },
  'java-developer': {
    title: 'Curso Java Developer',
    kind: 'Formação',
    href: dioHref('/curso-java'),
    description:
      'Java e Spring do zero ao avançado, com projetos práticos e desafios de código.',
  },
  'python-fundamentals': {
    title: 'Curso Python Fundamentals',
    kind: 'Formação',
    href: dioHref('/curso-python-do-zero'),
    description:
      'Lógica, estruturas de dados e fundamentos de Python para começar a programar.',
  },
  'nodejs-developer': {
    title: 'Curso Node.js',
    kind: 'Formação',
    href: dioHref('/curso-node-js'),
    description:
      'APIs e serviços com Node.js, TypeScript, bancos de dados e boas práticas de back-end.',
  },
  'sql-specialist': {
    title: 'Curso SQL Specialist',
    kind: 'Formação',
    href: dioHref('/curso-sql'),
    description:
      'Modelagem, consultas e análise de dados com SQL em cenários reais.',
  },
  'neo4j-grafos': {
    title: 'Formação Neo4j: Análise de Dados com Grafos',
    kind: 'Formação',
    href: dioHref('/curso-neo4j-analise-de-dados-com-grafos'),
    description:
      'Modelagem de grafos, Cypher e análise de dados com Neo4j.',
  },
  'spring-webflux': {
    title: 'Curso Programação Reativa com Spring Webflux',
    kind: 'Formação',
    href: dioHref('/curso-spring-boot'),
    description:
      'Spring, APIs reativas e serviços com Spring Boot e Spring Webflux.',
  },

  // Cursos pontuais
  'arquiteturas-resilientes': {
    title: 'Arquiteturas Resilientes',
    kind: 'Curso',
    href: dioHref('/courses/arquiteturas-resilientes'),
    description:
      'Padrões de resiliência, falhas parciais e sistemas que continuam de pé.',
  },
  'event-driven-kafka': {
    title: 'Arquitetura Orientada a Eventos com Java, Spring Boot e Kafka',
    kind: 'Curso',
    href: dioHref('/courses/arquitetura-orientada-a-eventos-com-java-spring-boot-e-kafka'),
    description:
      'Eventos, mensageria e integração assíncrona com Kafka e Spring Boot.',
  },
  'api-clean-architecture': {
    title: 'Introdução aos Conceitos de API e Clean Architecture',
    kind: 'Curso',
    href: dioHref('/courses/introducao-aos-conceitos-de-api-e-clean-architecture'),
    description:
      'Fronteiras de API, camadas e organização de código para evoluir com segurança.',
  },
  'redes-fundamentos': {
    title: 'Fundamentos de Redes de Computadores',
    kind: 'Curso',
    href: dioHref('/courses/fundamentos-de-redes-de-computadores'),
    description:
      'Camadas, protocolos, endereçamento e roteamento para entender como o tráfego circula.',
  },
  'logs-e-rede': {
    title: 'Processamento de Logs e Rede',
    kind: 'Curso',
    href: dioHref('/courses/processamento-logs-e-rede'),
    description:
      'Coleta e leitura de logs para diagnosticar problemas de rede e operação.',
  },
  'redes-monitoramento': {
    title: 'Redes e Monitoramento',
    kind: 'Curso',
    href: dioHref('/courses/redes-e-monitoramento'),
    description:
      'Métricas, monitoramento e saúde de redes em ambientes distribuídos.',
  },
  'seguranca-redes': {
    title: 'Segurança de Redes para IoT',
    kind: 'Curso',
    href: dioHref('/courses/seguranca-de-redes-para-iot'),
    description:
      'Ameaças e controles de segurança em redes e dispositivos conectados.',
  },
  'gestao-identidades': {
    title: 'Gestão de Identidades com Boas Práticas de Segurança',
    kind: 'Curso',
    href: dioHref('/courses/gestao-de-identidades-com-boas-praticas-de-seguranca'),
    description:
      'Identidade, autenticação e autorização com boas práticas de segurança.',
  },
  'seguranca-python': {
    title: 'Segurança da Informação com Python',
    kind: 'Curso',
    href: dioHref('/courses/seguranca-da-informacao-com-python'),
    description:
      'Automação de controles e análise de segurança com Python.',
  },
  'docker-compose': {
    title: 'Docker Compose',
    kind: 'Curso',
    href: dioHref('/courses/docker-compose'),
    description:
      'Serviços multi-container, redes e volumes com Docker Compose.',
  },
  'kubernetes-overview': {
    title: 'Kubernetes Overview',
    kind: 'Curso',
    href: dioHref('/courses/kubernetes-overview'),
    description:
      'Visão geral de orquestração, pods, serviços e deployments no Kubernetes.',
  },
  terraform: {
    title: 'Trabalhando com Terraform',
    kind: 'Curso',
    href: dioHref('/courses/trabalhando-com-terraform'),
    description:
      'Infraestrutura como código e provisionamento reproduzível com Terraform.',
  },
  'infraestrutura-cloud-native': {
    title: 'Infraestrutura Native Cloud',
    kind: 'Curso',
    href: dioHref('/courses/infraestrutura-native-cloud'),
    description:
      'Padrões de infraestrutura para aplicações cloud-native e ambientes elásticos.',
  },
  'mensageria-java': {
    title: 'Introdução a Sistemas de Mensagerias com Java',
    kind: 'Curso',
    href: dioHref('/courses/introducao-a-sistemas-de-mensagerias-com-java'),
    description:
      'Filas, tópicos e integração assíncrona com Java.',
  },
  'java-plataforma': {
    title: 'Introdução à Plataforma Java',
    kind: 'Curso',
    href: dioHref('/courses/introducao-a-plataforma-java'),
    description:
      'JVM, ecossistema e fundamentos da plataforma Java.',
  },
  'spring-imersao': {
    title: 'Imersão no Spring Framework com Spring Boot',
    kind: 'Curso',
    href: dioHref('/courses/imersao-no-spring-framework-com-spring-boot'),
    description:
      'Spring Boot, injeção de dependências e construção de APIs.',
  },
  'spring-security': {
    title: 'Adicionando Segurança a uma API REST com Spring Security',
    kind: 'Curso',
    href: dioHref('/courses/adicionando-seguranca-a-uma-api-rest-com-spring-security'),
    description:
      'Autenticação e autorização em APIs REST com Spring Security.',
  },
  'neo4j-intro': {
    title: 'Introdução a Graph Database e Neo4j',
    kind: 'Curso',
    href: dioHref('/courses/introducao-a-graph-database-e-neo4j'),
    description:
      'Modelo de grafos, nós, relacionamentos e consultas com Cypher.',
  },
  apis: {
    title: 'Introdução a APIs',
    kind: 'Curso',
    href: dioHref('/courses/introducao-as-apis'),
    description:
      'Contratos, endpoints e consumo de APIs em aplicações modernas.',
  },
  'arquitetura-mvc': {
    title: 'Introdução à Arquitetura MVC',
    kind: 'Curso',
    href: dioHref('/courses/introducao-a-arquitetura-mvc'),
    description:
      'Separação de responsabilidades e padrões de apresentação com MVC.',
  },
  'linux-redes': {
    title: 'Linux: Fundamentos de Redes e Comandos Avançados',
    kind: 'Curso',
    href: dioHref('/courses/linux-fundamentos-de-redes-e-comandos-avancados'),
    description:
      'Comandos de rede e diagnóstico no Linux para investigar conectividade.',
  },
  'acesso-remoto-linux': {
    title: 'Acesso Remoto a Máquinas Linux',
    kind: 'Curso',
    href: dioHref('/courses/acesso-remoto-a-maquinas-linux'),
    description:
      'SSH e administração remota de servidores Linux com segurança.',
  },

  // Bootcamps (trilhas)
  'bootcamp-backend-carrefour': {
    title: 'Bootcamp Back-end Developer Carrefour',
    kind: 'Bootcamp',
    href: dioHref('/bootcamp/backend-developer-carrefour'),
    description:
      'Trilha prática de back-end com cursos, projetos e desafios de código.',
  },
  'bootcamp-java-essencial': {
    title: 'Bootcamp Desenvolvedor Java Essencial',
    kind: 'Bootcamp',
    href: dioHref('/bootcamp/desenvolvedor-java-essencial'),
    description:
      'Trilha de Java com fundamentos, projetos guiados e desafios.',
  },
  'bootcamp-sp-backend': {
    title: 'Bootcamp SP Tech Desenvolvimento Back-end',
    kind: 'Bootcamp',
    href: dioHref('/bootcamp/sp-tech-desenvolvimento-back-end'),
    description:
      'Trilha de back-end com projetos e desafios para praticar o que foi estudado.',
  },
};

// Rotas canônicas (sem baseUrl) -> ids do catálogo acima.
// Mantenha no máximo três itens por página: o CTA é um convite, não um catálogo.
export const pageCourses = {
  '/': ['devops-fundamentals', 'cybersecurity-specialist', 'bootcamp-backend-carrefour'],
  '/motivacao': ['devops-fundamentals', 'arquiteturas-resilientes'],
  '/cronograma': ['devops-fundamentals', 'bootcamp-backend-carrefour'],
  '/contexto': ['devops-fundamentals', 'arquiteturas-resilientes'],
  '/componentes': ['arquiteturas-resilientes', 'mensageria-java', 'sql-specialist'],

  '/fundamentos': ['api-clean-architecture', 'arquiteturas-resilientes'],
  '/fundamentos/architecture-decision-record': [
    'api-clean-architecture',
    'arquiteturas-resilientes',
  ],
  '/fundamentos/padroes-de-arquitetura': [
    'arquiteturas-resilientes',
    'api-clean-architecture',
    'arquitetura-mvc',
  ],
  '/fundamentos/comunicacao-entre-servicos': [
    'event-driven-kafka',
    'mensageria-java',
    'apis',
  ],

  '/fundamentos/especificacoes/catalogo': ['nodejs-developer', 'sql-specialist', 'apis'],
  '/fundamentos/especificacoes/pedidos': ['java-developer', 'java-plataforma', 'mensageria-java'],
  '/fundamentos/especificacoes/pagamentos': ['python-fundamentals', 'apis', 'cybersecurity-specialist'],

  '/arquitetura-inicial/visao-geral': [
    'arquiteturas-resilientes',
    'devops-fundamentals',
    'bootcamp-sp-backend',
  ],
  '/arquitetura-inicial/catalogo': ['nodejs-developer', 'neo4j-grafos', 'apis'],
  '/arquitetura-inicial/pedidos': ['java-developer', 'spring-imersao', 'event-driven-kafka'],
  '/arquitetura-inicial/pagamentos': ['python-fundamentals', 'apis', 'cybersecurity-specialist'],
  '/arquitetura-inicial/jornada-simulada': [
    'event-driven-kafka',
    'docker-compose',
    'bootcamp-backend-carrefour',
  ],

  '/networking/visao-geral': ['redes-fundamentos', 'devops-fundamentals', 'linux-redes'],
  '/networking/estado-atual': ['redes-fundamentos', 'docker-compose', 'logs-e-rede'],
  '/networking/conceitos': ['redes-fundamentos', 'seguranca-redes', 'redes-monitoramento'],
  '/networking/opcoes': ['redes-fundamentos', 'docker-fundamentals', 'infraestrutura-cloud-native'],
  '/networking/seguranca': ['cybersecurity-specialist', 'gestao-identidades', 'seguranca-python'],
  '/networking/decisao': ['redes-fundamentos', 'devops-fundamentals', 'linux-fundamentals'],
  '/networking/implementacao': [
    'docker-fundamentals',
    'docker-compose',
    'kubernetes-fundamentals',
  ],
  '/networking/avancado': [
    'kubernetes-fundamentals',
    'terraform',
    'git-github-ci-cd',
  ],

  '/edge/visao-geral': ['devops-fundamentals', 'cybersecurity-specialist', 'redes-fundamentos'],
  '/edge/estado-atual': ['redes-fundamentos', 'docker-compose', 'apis'],
  '/edge/conceitos': ['redes-fundamentos', 'api-clean-architecture', 'kubernetes-overview'],
  '/edge/arquitetura': [
    'docker-fundamentals',
    'kubernetes-fundamentals',
    'infraestrutura-cloud-native',
  ],
  '/edge/seguranca': ['cybersecurity-specialist', 'gestao-identidades', 'seguranca-python'],
  '/edge/governanca-de-api': ['api-clean-architecture', 'apis', 'spring-security'],
  '/edge/decisao': ['cybersecurity-specialist', 'devops-fundamentals', 'kubernetes-fundamentals'],
  '/edge/implementacao': ['docker-fundamentals', 'docker-compose', 'terraform'],
  '/edge/operacao': ['kubernetes-fundamentals', 'linux-fundamentals', 'git-github-ci-cd'],
  '/edge/avancado': ['kubernetes-fundamentals', 'terraform', 'cybersecurity-specialist'],
};

export function normalizeRoute(pathname, baseUrl = '/') {
  let route = pathname || '/';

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

export function getCoursesForRoute(pathname, baseUrl) {
  const route = normalizeRoute(pathname, baseUrl);
  return (pageCourses[route] ?? [])
    .map((id) => dioCourses[id])
    .filter(Boolean);
}
