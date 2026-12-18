import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createVerifier } from './verify-helpers.mjs';

// Verificador do build do site. Seções:
// - Frescor do build
// - Leituras do build
// - Conteúdo esperado
// - CTAs de cursos DIO
// - SEO (metadados, JSON-LD, sitemap)
// - Guardas de conteúdo
// Navegue com: rg -n '^// ===' scripts/verify-build.mjs

const website = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const verifier = createVerifier();
const require = createRequire(import.meta.url);
const { roteiro } = require('../sidebars/roteiro.js');
const { dioCourses, pageCourses } = await import('../src/data/dioCourses.js');

// === Frescor do build ===
// `npm test` lê build/, mas não builda. Um build velho faria os checks
// passarem contra o HTML anterior. A guarda falha antes de ler conteúdo.
const buildIndex = path.join(website, 'build', 'index.html');
const sourceRoots = [
  path.join(website, 'docs'),
  path.join(website, 'src'),
  path.join(website, 'static'),
  path.join(website, 'docusaurus.config.js'),
  path.join(website, 'package.json'),
  path.join(website, 'package-lock.json'),
  path.join(website, 'sidebars.js'),
  path.join(website, 'sidebars-product.js'),
  path.join(website, 'sidebars-glossary.js'),
  path.join(website, 'sidebars'),
  path.join(website, 'plugins'),
  path.join(website, '..', 'docs', 'product'),
  path.join(website, '..', 'docs', 'glossary'),
  path.join(website, '..', 'GLOSSARY.md'),
];

function newestMtime(target) {
  const stat = fs.statSync(target);
  if (!stat.isDirectory()) return stat.mtimeMs;
  let newest = stat.mtimeMs;
  for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
    if (['node_modules', 'build', '.git'].includes(entry.name)) continue;
    newest = Math.max(newest, newestMtime(path.join(target, entry.name)));
  }
  return newest;
}

const buildExists = fs.existsSync(buildIndex);
const newestSource = Math.max(
  ...sourceRoots.filter((target) => fs.existsSync(target)).map(newestMtime),
);
const buildMtime = buildExists ? fs.statSync(buildIndex).mtimeMs : 0;

if (!buildExists || buildMtime < newestSource) {
  verifier.check(
    false,
    'build/index.html está ausente ou velho: rode `npm run build` antes de `npm test`',
  );
  verifier.finish('Build não verificado.');
}

// === Leituras do build ===
const abertura = await verifier.read(path.join(website, 'build', 'index.html'), website);
const motivacao = await verifier.read(
  path.join(website, 'build', 'motivacao', 'index.html'),
  website,
);
const cronograma = await verifier.read(
  path.join(website, 'build', 'cronograma', 'index.html'),
  website,
);
const contexto = await verifier.read(
  path.join(website, 'build', 'contexto', 'index.html'),
  website,
);
const componentes = await verifier.read(
  path.join(website, 'build', 'componentes', 'index.html'),
  website,
);
const catalogo = await verifier.read(
  path.join(website, 'build', 'fundamentos', 'especificacoes', 'catalogo', 'index.html'),
  website,
);
const pedidos = await verifier.read(
  path.join(website, 'build', 'fundamentos', 'especificacoes', 'pedidos', 'index.html'),
  website,
);
const pagamentos = await verifier.read(
  path.join(website, 'build', 'fundamentos', 'especificacoes', 'pagamentos', 'index.html'),
  website,
);
const glossario = await verifier.read(
  path.join(website, 'build', 'fundamentos', 'glossario', 'index.html'),
  website,
);
const catalogoImplementado = await verifier.read(
  path.join(website, 'build', 'arquitetura-inicial', 'catalogo', 'index.html'),
  website,
);
// Diagramas Mermaid são renderizados no cliente; o build emite o conteúdo nos
// assets JS. A verificação lê o artefato buildado, não o MDX fonte.
const buildAssets = path.join(website, 'build', 'assets', 'js');
const motivacaoFonte = await verifier.readBuiltAsset(
  buildAssets,
  [
    'ANALYTICS · lakehouse e BI',
    'Kafka Connect · Debezium + Iceberg sink',
    'Great Expectations · qualidade',
    'Superset · BI',
  ],
  'diagrama de analytics na motivação',
  website,
);
const catalogoImplementadoFonte = await verifier.readBuiltAsset(
  buildAssets,
  ['flowchart LR', 'dio.catalogo.produto.v1', 'catálogo · Node.js 26 · NestJS'],
  'diagrama do catálogo implementado no build',
  website,
);
const pedidosImplementados = await verifier.read(
  path.join(website, 'build', 'arquitetura-inicial', 'pedidos', 'index.html'),
  website,
);
const pedidosImplementadosFonte = await verifier.readBuiltAsset(
  buildAssets,
  ['flowchart LR', 'title: Pedidos', 'POST /pedidos'],
  'diagrama de pedidos implementado no build',
  website,
);
const pagamentosImplementado = await verifier.read(
  path.join(website, 'build', 'arquitetura-inicial', 'pagamentos', 'index.html'),
  website,
);
// Diagramas Mermaid são renderizados no cliente; o build emite o conteúdo nos
// assets JS. A verificação lê o artefato buildado, não o MDX fonte.
const pagamentosImplementadoFonte = await verifier.readBuiltAsset(
  buildAssets,
  ['flowchart LR', 'pagamentos · Python 3.14 · FastAPI · gRPC', 'Kafka · dio.pagamentos.v1'],
  'diagrama de pagamentos implementado no build',
  website,
);
const jornadaSimulada = await verifier.read(
  path.join(website, 'build', 'arquitetura-inicial', 'jornada-simulada', 'index.html'),
  website,
);
const jornadaSimuladaFonte = await verifier.readBuiltAsset(
  buildAssets,
  ['flowchart LR', 'Simulador · one-shot · foro externo', 'dio.pagamentos.v1'],
  'diagrama da jornada simulada no build',
  website,
);
const networkingVisao = await verifier.read(
  path.join(website, 'build', 'networking', 'visao-geral', 'index.html'),
  website,
);
const networkingSeguranca = await verifier.read(
  path.join(website, 'build', 'networking', 'seguranca', 'index.html'),
  website,
);
const networkingConceitos = await verifier.read(
  path.join(website, 'build', 'networking', 'conceitos', 'index.html'),
  website,
);
const networkingEstadoAtual = await verifier.read(
  path.join(website, 'build', 'networking', 'estado-atual', 'index.html'),
  website,
);
const networkingAvancado = await verifier.read(
  path.join(website, 'build', 'networking', 'avancado', 'index.html'),
  website,
);
const networkingImplementacao = await verifier.read(
  path.join(website, 'build', 'networking', 'implementacao', 'index.html'),
  website,
);
const edgeVisao = await verifier.read(
  path.join(website, 'build', 'edge', 'visao-geral', 'index.html'),
  website,
);
const edgeSeguranca = await verifier.read(
  path.join(website, 'build', 'edge', 'seguranca', 'index.html'),
  website,
);
const edgeEstadoAtual = await verifier.read(
  path.join(website, 'build', 'edge', 'estado-atual', 'index.html'),
  website,
);
const edgeConceitos = await verifier.read(
  path.join(website, 'build', 'edge', 'conceitos', 'index.html'),
  website,
);
const edgeArquitetura = await verifier.read(
  path.join(website, 'build', 'edge', 'arquitetura', 'index.html'),
  website,
);
const edgeDecisao = await verifier.read(
  path.join(website, 'build', 'edge', 'decisao', 'index.html'),
  website,
);
const edgeImplementacao = await verifier.read(
  path.join(website, 'build', 'edge', 'implementacao', 'index.html'),
  website,
);
const edgeAvancado = await verifier.read(
  path.join(website, 'build', 'edge', 'avancado', 'index.html'),
  website,
);
const analyticsVisao = await verifier.read(
  path.join(website, 'build', 'analytics', 'visao-geral', 'index.html'),
  website,
);
const analyticsEstado = await verifier.read(
  path.join(website, 'build', 'analytics', 'estado-atual', 'index.html'),
  website,
);
const analyticsConceitos = await verifier.read(
  path.join(website, 'build', 'analytics', 'conceitos', 'index.html'),
  website,
);
const analyticsArquitetura = await verifier.read(
  path.join(website, 'build', 'analytics', 'arquitetura', 'index.html'),
  website,
);
const analyticsDecisao = await verifier.read(
  path.join(website, 'build', 'analytics', 'decisao', 'index.html'),
  website,
);
const analyticsImplementacao = await verifier.read(
  path.join(website, 'build', 'analytics', 'implementacao', 'index.html'),
  website,
);
const analyticsOperacao = await verifier.read(
  path.join(website, 'build', 'analytics', 'operacao-governanca', 'index.html'),
  website,
);
const analyticsAvancado = await verifier.read(
  path.join(website, 'build', 'analytics', 'avancado', 'index.html'),
  website,
);
const observabilidadeVisao = await verifier.read(
  path.join(website, 'build', 'observabilidade', 'visao-geral', 'index.html'),
  website,
);
const observabilidadeEstado = await verifier.read(
  path.join(website, 'build', 'observabilidade', 'estado-atual', 'index.html'),
  website,
);
const observabilidadeConceitos = await verifier.read(
  path.join(website, 'build', 'observabilidade', 'conceitos', 'index.html'),
  website,
);
const observabilidadeArquitetura = await verifier.read(
  path.join(website, 'build', 'observabilidade', 'arquitetura', 'index.html'),
  website,
);
const observabilidadeInstrumentacao = await verifier.read(
  path.join(website, 'build', 'observabilidade', 'instrumentacao', 'index.html'),
  website,
);
const observabilidadeImplementacao = await verifier.read(
  path.join(website, 'build', 'observabilidade', 'implementacao', 'index.html'),
  website,
);
const observabilidadeOperacao = await verifier.read(
  path.join(website, 'build', 'observabilidade', 'operacao', 'index.html'),
  website,
);
const observabilidadeAgentesIA = await verifier.read(
  path.join(website, 'build', 'observabilidade', 'agentes-ia', 'index.html'),
  website,
);
const observabilidadeAvancado = await verifier.read(
  path.join(website, 'build', 'observabilidade', 'avancado', 'index.html'),
  website,
);
const sreVisao = await verifier.read(
  path.join(website, 'build', 'sre', 'visao-geral', 'index.html'),
  website,
);
const sreSlo = await verifier.read(
  path.join(website, 'build', 'sre', 'slo-sli', 'index.html'),
  website,
);
const sreIncidentes = await verifier.read(
  path.join(website, 'build', 'sre', 'incidentes-e-oncall', 'index.html'),
  website,
);
const srePostmortem = await verifier.read(
  path.join(website, 'build', 'sre', 'rca-e-postmortem', 'index.html'),
  website,
);
const sreDora = await verifier.read(
  path.join(website, 'build', 'sre', 'dora-e-operacao', 'index.html'),
  website,
);
const sreItsm = await verifier.read(
  path.join(website, 'build', 'sre', 'itsm-e-agentes', 'index.html'),
  website,
);
const demoDadosSvg = await verifier.read(
  path.join(website, 'build', 'img', 'analytics', 'demo-dados.svg'),
  website,
);
const provaFrescorSvg = await verifier.read(
  path.join(website, 'build', 'img', 'analytics', 'prova-frescor.svg'),
  website,
);
const oQueEAdr = await verifier.read(
  path.join(website, 'build', 'fundamentos', 'architecture-decision-record', 'index.html'),
  website,
);
const fundamentosVisao = await verifier.read(
  path.join(website, 'build', 'fundamentos', 'index.html'),
  website,
);
const padroesArquitetura = await verifier.read(
  path.join(website, 'build', 'fundamentos', 'padroes-de-arquitetura', 'index.html'),
  website,
);
const comunicacaoFundamentos = await verifier.read(
  path.join(website, 'build', 'fundamentos', 'comunicacao-entre-servicos', 'index.html'),
  website,
);
const customCss = await verifier.read(
  path.join(website, 'src', 'css', 'custom.css'),
  website,
);
const roteiroSidebar = await verifier.read(
  path.join(website, 'sidebars', 'roteiro.js'),
  website,
);
const smokeBorda = await verifier.read(
  path.join(website, '..', 'scripts', 'verify-borda.mjs'),
  website,
);
const redirectCatalogo = await verifier.read(
  path.join(website, 'build', 'catalogo-implementado', 'index.html'),
  website,
);
const redirectPedidos = await verifier.read(
  path.join(website, 'build', 'pedidos-implementados', 'index.html'),
  website,
);
const redirectPagamentos = await verifier.read(
  path.join(website, 'build', 'pagamentos-implementados', 'index.html'),
  website,
);
const redirectJornada = await verifier.read(
  path.join(website, 'build', 'jornada-simulada', 'index.html'),
  website,
);
const redirectEspecificacaoCatalogo = await verifier.read(
  path.join(website, 'build', 'especificacoes', 'catalogo', 'index.html'),
  website,
);
const redirectEspecificacaoPedidos = await verifier.read(
  path.join(website, 'build', 'especificacoes', 'pedidos', 'index.html'),
  website,
);
const redirectEspecificacaoPagamentos = await verifier.read(
  path.join(website, 'build', 'especificacoes', 'pagamentos', 'index.html'),
  website,
);
const redirectGlossario = await verifier.read(
  path.join(website, 'build', 'glossario', 'index.html'),
  website,
);
const robots = await verifier.read(path.join(website, 'build', 'robots.txt'), website);
const sitemap = await verifier.read(path.join(website, 'build', 'sitemap.xml'), website);
const coursesData = await verifier.read(
  path.join(website, 'src', 'data', 'dioCourses.js'),
  website,
);
const ctaComponent = await verifier.read(
  path.join(website, 'src', 'components', 'DioCourseCta.js'),
  website,
);
const metadataSwizzle = await verifier.read(
  path.join(website, 'src', 'theme', 'DocItem', 'Metadata', 'index.js'),
  website,
);

const expectedContent = [
  [abertura, 'idioma pt-BR no HTML', 'lang="pt-BR"'],
  [networkingVisao, 'Networking visão geral', 'Networking — Visão geral'],
  [networkingSeguranca, 'Networking segurança', 'Break-glass'],
  [networkingSeguranca, 'Networking egress', 'Egress e exfiltração'],
  [networkingSeguranca, 'Networking egress cita fck-nat', 'https://fck-nat.dev/stable/'],
  [networkingSeguranca, 'Networking break-glass cita VPN', 'VPN'],
  [
    networkingSeguranca,
    'Networking VPN acesso privado',
    'Acesso privado a partir do seu computador',
  ],
  [networkingSeguranca, 'Networking VPN cita Tailscale', 'Tailscale'],
  [networkingSeguranca, 'Networking VPN cita WireGuard', 'WireGuard'],
  [networkingSeguranca, 'Networking VPN cita OpenVPN', 'OpenVPN'],
  [networkingSeguranca, 'Networking compliance', 'Compliance de rede'],
  [networkingSeguranca, 'Networking compliance PCI', 'PCI DSS v4.0'],
  [networkingSeguranca, 'Networking compliance SOC 2', 'SOC 2'],
  [networkingSeguranca, 'Networking compliance teste de segmentação', '11.4.5'],
  [
    networkingConceitos,
    'conceitos citam AWS networking',
    'https://aws.github.io/aws-networking-best-practices/',
  ],
  [
    networkingConceitos,
    'conceitos citam Azure networking',
    'https://learn.microsoft.com/en-us/azure/security/fundamentals/network-best-practices',
  ],
  [
    networkingConceitos,
    'conceitos citam Google VPC',
    'https://docs.cloud.google.com/architecture/best-practices-vpc-design',
  ],
  [
    networkingConceitos,
    'conceitos citam OWASP segmentation',
    'https://cheatsheetseries.owasp.org/cheatsheets/Network_Segmentation_Cheat_Sheet.html',
  ],
  [
    networkingConceitos,
    'conceitos citam NIST 800-215',
    'https://www.nist.gov/news-events/news/2022/11/nist-publishes-sp-800-215-guide-secure-enterprise-network-landscape',
  ],
  [
    networkingConceitos,
    'conceitos explicam rede default por projeto',
    'projeto Compose ganha uma rede default',
  ],
  [
    networkingEstadoAtual,
    'estado atual mostra demo da rede plana',
    'Demonstração: rede plana',
  ],
  [
    networkingEstadoAtual,
    'estado atual cita o compose demo',
    'compose.live01.demo-network.yaml',
  ],
  [
    networkingEstadoAtual,
    'estado atual explica a rede default da demo',
    'Compose coloca todos na rede default',
  ],
  [networkingAvancado, 'avançado discute alta disponibilidade', 'Alta disponibilidade'],
  [networkingAvancado, 'avançado cita multi-AZ', 'Multi-AZ'],
  [
    networkingImplementacao,
    'implementação mostra o compose completo da Live 1',
    'Compose completo da Live 1',
  ],
  [
    networkingImplementacao,
    'implementação lista os 37 serviços da Live 1',
    '37 serviços',
  ],
  [edgeVisao, 'Edge visão geral', 'Edge — Visão geral'],
  [edgeEstadoAtual, 'Edge estado atual', 'Sem ponto de entrada'],
  [edgeEstadoAtual, 'Edge estado atual aponta o ADR-0022', 'ADR-0022'],
  [edgeConceitos, 'Edge conceitos API gateway', 'API gateway'],
  [edgeConceitos, 'Edge conceitos load balancer', 'Load balancer'],
  [edgeConceitos, 'Edge conceitos WAF', 'WAF'],
  [edgeConceitos, 'Edge conceitos SIEM', 'SIEM'],
  [edgeArquitetura, 'Edge arquitetura Caddy', 'Caddy'],
  [edgeArquitetura, 'Edge arquitetura Kong', 'Kong'],
  [edgeSeguranca, 'Edge segurança WAF', 'Coraza'],
  [edgeSeguranca, 'Edge rate limit', 'Rate limit'],
  [edgeDecisao, 'Edge decisão ADR-0022', 'ADR-0022'],
  [edgeDecisao, 'Edge decisão SIEM', 'SIEM'],
  [edgeDecisao, 'Edge decisão Traefik', 'Traefik'],
  [edgeDecisao, 'Edge decisão Apache APISIX', 'Apache APISIX'],
  [edgeDecisao, 'Edge decisão Envoy Gateway', 'Envoy Gateway'],
  [edgeImplementacao, 'Edge implementação smoke da borda', 'verify-borda'],
  [edgeImplementacao, 'Edge implementação 429', 'Retry-After'],
  [edgeAvancado, 'Edge avançado WAF tuning', 'WAF tuning'],
  [edgeAvancado, 'Edge avançado Traefik', 'Traefik'],
  [edgeAvancado, 'Edge avançado Apache HTTP Server', 'Apache HTTP Server'],
  [edgeAvancado, 'Edge avançado Envoy Gateway', 'Envoy Gateway'],
  [edgeAvancado, 'Edge avançado SIEM por extenso', 'Security Information and Event Management'],
  [edgeAvancado, 'Edge avançado AI Gateway', 'AI Gateway'],
  [edgeAvancado, 'Edge avançado LiteLLM', 'LiteLLM'],
  [edgeAvancado, 'Edge avançado PII masking', 'PII masking'],
  [edgeAvancado, 'Edge avançado Coraza', 'Coraza'],
  [analyticsVisao, 'Analytics visão geral', 'Dados e Analytics — Visão geral'],
  [analyticsVisao, 'Analytics visão geral OLTP', 'Online Transaction Processing'],
  [analyticsVisao, 'Analytics visão geral OLAP', 'Online Analytical Processing'],
  [analyticsVisao, 'Analytics visão geral CDC', 'CDC'],
  [analyticsVisao, 'Analytics visão geral lakehouse', 'lakehouse'],
  [analyticsEstado, 'Analytics estado atual', 'Dados e Analytics — Estado atual'],
  [analyticsEstado, 'Analytics estado atual volume', '461'],
  [analyticsEstado, 'Analytics estado atual pagamento', '181'],
  [analyticsEstado, 'Analytics estado atual sem pagamento', '280'],
  [analyticsConceitos, 'Analytics conceitos Iceberg', 'Iceberg'],
  [analyticsConceitos, 'Analytics conceitos Polaris', 'Polaris'],
  [analyticsConceitos, 'Analytics conceitos Trino', 'Trino'],
  [analyticsConceitos, 'Analytics conceitos OLTP', 'Online Transaction Processing'],
  [analyticsConceitos, 'Analytics conceitos OLAP', 'Online Analytical Processing'],
  [analyticsConceitos, 'Analytics conceitos tabela DDIA', 'Tabela 1.1'],
  [
    analyticsConceitos,
    'Analytics conceitos modelos de dados',
    'Modelos de dados e linguagens de consulta',
  ],
  [
    analyticsConceitos,
    'Analytics conceitos armazenamento',
    'Armazenamento e recuperação',
  ],
  [analyticsConceitos, 'Analytics conceitos replicação', 'Replicação'],
  [analyticsConceitos, 'Analytics conceitos pool de escrita', 'writerPool'],
  [analyticsConceitos, 'Analytics conceitos pool de leitura', 'readerPool'],
  [analyticsConceitos, 'Analytics conceitos read-your-writes', 'read-your-writes'],
  [analyticsConceitos, 'Analytics conceitos sharding', 'Sharding'],
  [analyticsConceitos, 'Analytics conceitos data warehouse', 'Data Warehouse'],
  [analyticsConceitos, 'Analytics conceitos beyond the data lake', 'beyond the data lake'],
  [analyticsConceitos, 'Analytics conceitos mediação e ETL', 'Mediação por camadas e ETL'],
  [analyticsConceitos, 'Analytics conceitos Medallion', 'Medallion Architecture'],
  [
    analyticsConceitos,
    'Analytics conceitos referência Databricks',
    'https://www.databricks.com/blog/what-is-medallion-architecture',
  ],
  [
    analyticsConceitos,
    'Analytics conceitos referência Microsoft',
    'https://learn.microsoft.com/en-us/azure/databricks/lakehouse/medallion',
  ],
  [
    analyticsConceitos,
    'Analytics conceitos referência Towards Data Science',
    'https://towardsdatascience.com/the-medallion-data-architecture/',
  ],
  [analyticsConceitos, 'Analytics conceitos orquestração', 'Orquestração'],
  [analyticsConceitos, 'Analytics conceitos qualidade', 'Qualidade de dados'],
  [
    analyticsConceitos,
    'Analytics conceitos streaming e batch',
    'Streaming, batch e near-real-time',
  ],
  [analyticsConceitos, 'Analytics conceitos leis e sociedade', 'Leis e sociedade'],
  [analyticsConceitos, 'Analytics conceitos GDPR', 'GDPR'],
  [analyticsConceitos, 'Analytics conceitos LGPD', 'LGPD'],
  [
    analyticsConceitos,
    'Analytics conceitos right to be forgotten',
    'right to be forgotten',
  ],
  [
    analyticsConceitos,
    'Analytics conceitos DDIA',
    'Designing Data-Intensive Applications',
  ],
  [
    analyticsConceitos,
    'Analytics conceitos link do livro',
    'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/',
  ],
  [analyticsArquitetura, 'Analytics arquitetura rede', 'dados-analytics'],
  [analyticsArquitetura, 'Analytics arquitetura rede admin', 'admin'],
  [analyticsArquitetura, 'Analytics arquitetura Connect', 'Kafka Connect'],
  [analyticsDecisao, 'Analytics decisão ADR-0023', 'ADR-0023'],
  [analyticsDecisao, 'Analytics decisão ADR-0024', 'ADR-0024'],
  [analyticsDecisao, 'Analytics decisão ADR-0025', 'ADR-0025'],
  [analyticsImplementacao, 'Analytics implementação verify', 'verify:analytics'],
  [analyticsImplementacao, 'Analytics implementação demo', 'demo:dados'],
  [analyticsImplementacao, 'Analytics implementação frescor', 'prova:frescor'],
  [analyticsImplementacao, 'Analytics implementação bronze', 'Camada bronze'],
  [analyticsImplementacao, 'Analytics implementação silver', 'Camada silver'],
  [analyticsImplementacao, 'Analytics implementação gold', 'Camada gold'],
  [
    analyticsImplementacao,
    'Analytics implementação stack único',
    'compose.live02.analytics.yaml',
  ],
  [analyticsImplementacao, 'Analytics implementação stack único explícito', 'stack único'],
  [
    analyticsImplementacao,
    'Analytics implementação dbt silver sob demanda',
    'dbt build --select path:models/silver',
  ],
  [
    analyticsImplementacao,
    'Analytics implementação dbt gold sob demanda',
    'dbt build --select path:models/gold',
  ],
  [analyticsImplementacao, 'Analytics implementação narrativa', 'A narrativa da execução'],
  [
    analyticsImplementacao,
    'Analytics implementação incremental CDC',
    'SHOW BINLOG EVENTS',
  ],
  [
    analyticsImplementacao,
    'Analytics implementação incremental Connect',
    'connectors/debezium-mysql/status',
  ],
  [
    analyticsImplementacao,
    'Analytics implementação incremental Kafka consumer',
    'kafka-console-consumer.sh',
  ],
  [
    analyticsImplementacao,
    'Analytics implementação incremental Iceberg files',
    'pedido_cdc$files',
  ],
  [analyticsImplementacao, 'Analytics implementação Kafka UI', 'provectuslabs/kafka-ui'],
  [analyticsImplementacao, 'Analytics implementação Kafka UI porta', '127.0.0.1:8092'],
  [analyticsImplementacao, 'Analytics implementação stack no ar', 'stack já no ar'],
  [analyticsDecisao, 'Analytics decisão Kafka UI', 'Kafka UI'],
  [analyticsImplementacao, 'Analytics implementação dedup', 'deduplica por'],
  [analyticsImplementacao, 'Analytics implementação prod-01', 'prod-01'],
  [analyticsImplementacao, 'Analytics implementação volume', '461'],
  [demoDadosSvg, 'evidência visual da demo', 'HTTP 202 Accepted'],
  [demoDadosSvg, 'evidência visual do CDC', 'cdc.pedidos.pedido'],
  [provaFrescorSvg, 'evidência visual de frescor', 'pedido encontrado em 12s'],
  [provaFrescorSvg, 'evidência visual da janela', 'alvo até 15s'],
  [analyticsOperacao, 'Analytics operação Airflow', '127.0.0.1:8089'],
  [analyticsOperacao, 'Analytics operação Data Docs', 'Data Docs'],
  [analyticsOperacao, 'Analytics operação PII', 'PII'],
  [analyticsAvancado, 'Analytics avançado CNCF', 'CNCF'],
  [analyticsAvancado, 'Analytics avançado Flink', 'Flink'],
  [
    analyticsAvancado,
    'Analytics avançado sistemas distribuídos',
    'Sistemas distribuídos e sagas',
  ],
  [analyticsAvancado, 'Analytics avançado sagas', 'Sagas'],
  [analyticsAvancado, 'Analytics avançado 2PC', '2PC'],
  [
    analyticsAvancado,
    'Analytics avançado referência saga microservices.io',
    'https://microservices.io/patterns/data/saga.html',
  ],
  [
    analyticsAvancado,
    'Analytics avançado referência saga AWS',
    'https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/saga.html',
  ],
  [analyticsAvancado, 'Analytics avançado Outbox', 'Outbox Pattern'],
  [analyticsAvancado, 'Analytics avançado dual-write', 'dual-write'],
  [
    analyticsAvancado,
    'Analytics avançado referência AWS Outbox',
    'https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html',
  ],
  [
    analyticsAvancado,
    'Analytics avançado referência microservices.io',
    'https://microservices.io/patterns/data/transactional-outbox.html',
  ],
  [analyticsAvancado, 'Analytics avançado FinOps', 'FinOps'],
  [analyticsAvancado, 'Analytics avançado Kubeflow', 'Kubeflow'],
  [observabilidadeVisao, 'Observabilidade visão geral', 'Observabilidade — Visão geral'],
  [observabilidadeVisao, 'Observabilidade trace distribuído', 'trace distribuído'],
  [observabilidadeVisao, 'Observabilidade visão problema', 'O problema'],
  [observabilidadeVisao, 'Observabilidade visão motivos', 'Por que observar'],
  [observabilidadeVisao, 'Observabilidade visão pergunta', 'o que aconteceu com esta requisição'],
  [
    observabilidadeVisao,
    'Observabilidade visão referência OTel',
    'https://opentelemetry.io/docs/concepts/observability-primer/',
  ],
  [observabilidadeEstado, 'Observabilidade estado atual', 'Observabilidade — Estado atual'],
  [observabilidadeConceitos, 'Observabilidade spans', 'span'],
  [observabilidadeConceitos, 'Observabilidade sampling', 'Amostragem'],
  [observabilidadeConceitos, 'Observabilidade Telemetry Signals', 'Telemetry Signals'],
  [observabilidadeConceitos, 'Observabilidade OpenTelemetry', 'OpenTelemetry: o que é e o que não é'],
  [
    observabilidadeConceitos,
    'Observabilidade referência what is OTel',
    'https://opentelemetry.io/docs/what-is-opentelemetry/',
  ],
  [
    observabilidadeConceitos,
    'Observabilidade referência signals',
    'https://opentelemetry.io/docs/concepts/signals/',
  ],
  [
    observabilidadeConceitos,
    'Observabilidade referência instrumentation',
    'https://opentelemetry.io/docs/concepts/instrumentation/',
  ],
  [observabilidadeConceitos, 'Observabilidade instrumentação', 'Zero-code'],
  [observabilidadeConceitos, 'Observabilidade code-based', 'Code-based'],
  [observabilidadeConceitos, 'Observabilidade profiling', 'flame graph'],
  [observabilidadeConceitos, 'Observabilidade log estruturado', 'Textual versus estruturado'],
  [observabilidadeConceitos, 'Observabilidade Twelve-Factor App', 'Twelve-Factor App'],
  [
    observabilidadeConceitos,
    'Observabilidade referência Twelve-Factor logs',
    'https://12factor.net/logs',
  ],
  [observabilidadeConceitos, 'Observabilidade formato GELF', 'GELF'],
  [observabilidadeConceitos, 'Observabilidade formato ECS', 'ECS'],
  [observabilidadeConceitos, 'Observabilidade APM', 'APM'],
  [observabilidadeConceitos, 'Observabilidade RUM', 'RUM'],
  [observabilidadeConceitos, 'Observabilidade Synthetic Monitoring', 'Synthetic Monitoring'],
  [
    observabilidadeConceitos,
    'Observabilidade referência MDN RUM vs synthetic',
    'https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Rum-vs-Synthetic',
  ],
  [
    observabilidadeConceitos,
    'Observabilidade plataformas',
    'Plataformas de observabilidade',
  ],
  [observabilidadeConceitos, 'Observabilidade plataforma Datadog', 'Datadog'],
  [observabilidadeConceitos, 'Observabilidade plataforma CloudWatch', 'CloudWatch'],
  [
    observabilidadeConceitos,
    'Observabilidade plataforma Application Insights',
    'Application Insights',
  ],
  [
    observabilidadeConceitos,
    'Observabilidade plataforma Google Cloud Observability',
    'Google Cloud Observability',
  ],
  [observabilidadeConceitos, 'Observabilidade plataforma SigNoz', 'SigNoz'],
  [observabilidadeConceitos, 'Observabilidade plataforma OpenObserve', 'OpenObserve'],
  [observabilidadeConceitos, 'Observabilidade plataforma Grafana', 'Grafana LGTM'],
  [
    observabilidadeConceitos,
    'Observabilidade referência OpenObserve',
    'https://openobserve.ai/docs/',
  ],
  [
    observabilidadeConceitos,
    'Observabilidade referência SigNoz',
    'https://signoz.io/docs/',
  ],
  [observabilidadeArquitetura, 'Observabilidade arquitetura collector', 'otel-collector'],
  [observabilidadeArquitetura, 'Observabilidade arquitetura Fluent Bit', 'Fluent Bit'],
  [observabilidadeInstrumentacao, 'Observabilidade NestJS', 'NestJS 12'],
  [observabilidadeInstrumentacao, 'Observabilidade Java agent', 'opentelemetry-javaagent'],
  [observabilidadeInstrumentacao, 'Observabilidade FastAPI', 'opentelemetry-instrument'],
  [observabilidadeInstrumentacao, 'Observabilidade Caddy', 'tracing'],
  [observabilidadeInstrumentacao, 'Observabilidade Kong', 'opentelemetry'],
  [observabilidadeInstrumentacao, 'Observabilidade provedor', 'provedor'],
  [observabilidadeInstrumentacao, 'Observabilidade trilha completa', 'A trilha completa'],
  [observabilidadeInstrumentacao, 'Observabilidade falha controlada', 'Falha controlada'],
  [
    observabilidadeImplementacao,
    'Observabilidade implementação',
    'Observabilidade — Implementação',
  ],
  [
    observabilidadeImplementacao,
    'Observabilidade implementação compose único',
    'compose.live03.observability.yaml',
  ],
  [
    observabilidadeImplementacao,
    'Observabilidade implementação simulador',
    'simulador-observabilidade',
  ],
  [
    observabilidadeImplementacao,
    'Observabilidade implementação intervalo',
    'SIMULADOR_INTERVALO_MS',
  ],
  [
    observabilidadeImplementacao,
    'Observabilidade implementação log de pagamento recusado',
    'pagamento.recusado',
  ],
  [
    observabilidadeImplementacao,
    'Observabilidade implementação log de produto ausente',
    'catalogo.produto_nao_encontrado',
  ],
  [
    observabilidadeImplementacao,
    'Observabilidade implementação projeção',
    'pedidos-projecao',
  ],
  [
    observabilidadeImplementacao,
    'Observabilidade implementação alerta 5xx',
    'lab_erro_borda_5xx',
  ],
  [
    observabilidadeImplementacao,
    'Observabilidade implementação filtro de logs health',
    'body NOT LIKE',
  ],
  [
    observabilidadeImplementacao,
    'Observabilidade implementação filtro de traces health',
    'exclui o trace inteiro de health',
  ],
  [
    observabilidadeImplementacao,
    'Observabilidade implementação métricas MySQL',
    'mysql.connection.max',
  ],
  [
    observabilidadeImplementacao,
    'Observabilidade implementação usuário MySQL',
    'criacao-usuario-otel-mysql',
  ],
  [
    observabilidadeImplementacao,
    'Observabilidade implementação stream MySQL',
    'mysql_threads',
  ],
  [observabilidadeOperacao, 'Observabilidade operação', 'verify:observability'],
  [observabilidadeOperacao, 'Observabilidade dashboards', 'Golden Signals'],
  [observabilidadeOperacao, 'Observabilidade imagem Trace Explorer', 'Dashboard Trace Explorer do OpenObserve'],
  [observabilidadeOperacao, 'Observabilidade imagem Edge', 'Dashboard Edge e Provedor do OpenObserve'],
  [observabilidadeAgentesIA, 'Observabilidade agentes IA', 'Observabilidade — Agentes de IA e skills'],
  [observabilidadeAgentesIA, 'Observabilidade agentes MCP', 'Endpoint MCP do laboratório'],
  [observabilidadeAgentesIA, 'Observabilidade agentes SearchSQL', 'SearchSQL'],
  [observabilidadeAgentesIA, 'Observabilidade agentes skill', 'openobserve-troubleshooting'],
  [observabilidadeAgentesIA, 'Observabilidade agentes CLI', 'tools/list'],
  [
    observabilidadeAgentesIA,
    'Observabilidade agentes referência skill-creator',
    'https://github.com/anthropics/skills/tree/main/skills/skill-creator',
  ],
  [
    observabilidadeAgentesIA,
    'Observabilidade agentes referência MCP',
    'https://modelcontextprotocol.io/',
  ],
  [observabilidadeAvancado, 'Observabilidade avançado sampling', 'tail sampling'],
  [observabilidadeAvancado, 'Observabilidade avançado FinOps', 'FinOps'],
  [sreVisao, 'SRE visão geral', 'SRE — Visão geral'],
  [sreSlo, 'SRE SLO', 'error budget'],
  [sreIncidentes, 'SRE incidentes', 'Incident Commander'],
  [srePostmortem, 'SRE postmortem', 'sem culpa'],
  [srePostmortem, 'SRE Cloudflare novembro', '18/11/2025'],
  [srePostmortem, 'SRE Cloudflare dezembro', '05/12/2025'],
  [srePostmortem, 'SRE Vercel AWS', '20/10/2025'],
  [sreDora, 'SRE DORA', 'Deployment frequency'],
  [sreItsm, 'SRE ITSM', 'ITSM'],
  [sreItsm, 'SRE MCP', 'MCP'],
  [oQueEAdr, 'índice ADR inclui 0021', '0021'],
  [oQueEAdr, 'índice ADR inclui 0022', '0022'],
  [oQueEAdr, 'índice ADR inclui 0023', '0023'],
  [oQueEAdr, 'índice ADR inclui 0024', '0024'],
  [oQueEAdr, 'índice ADR inclui 0025', '0025'],
  [oQueEAdr, 'índice ADR inclui 0026', '0026'],
  [oQueEAdr, 'índice ADR inclui 0027', '0027'],
  [oQueEAdr, 'índice ADR linka o arquivo 0001 no GitHub', 'https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0001-papel-dos-componentes.md'],
  [fundamentosVisao, 'página inicial de fundamentos', 'Fundamentos'],
  [fundamentosVisao, 'fundamentos explica a seção', 'Por que esta seção existe'],
  [
    fundamentosVisao,
    'fundamentos linka o ADR',
    'href="/dio-reference-architecture/fundamentos/architecture-decision-record"',
  ],
  [
    fundamentosVisao,
    'fundamentos linka os padrões',
    'href="/dio-reference-architecture/fundamentos/padroes-de-arquitetura"',
  ],
  [
    fundamentosVisao,
    'fundamentos linka comunicação',
    'href="/dio-reference-architecture/fundamentos/comunicacao-entre-servicos"',
  ],
  [
    fundamentosVisao,
    'fundamentos linka o glossário',
    'href="/dio-reference-architecture/fundamentos/glossario"',
  ],
  [oQueEAdr, 'fundamento ADR', 'Architecture Decision Record'],
  [oQueEAdr, 'ADR tem índice na própria página', 'Índice de ADRs'],
  [oQueEAdr, 'ADR mantém o índice', 'Como manter este índice'],
  [oQueEAdr, 'estrutura de ADR do workshop', 'Estrutura de ADR desse workshop'],
  [
    oQueEAdr,
    'ADR linka a pasta docs/adr no repositório',
    'https://github.com/thpoiani/dio-reference-architecture/tree/main/docs/adr',
  ],
  [
    oQueEAdr,
    'ADR aponta o índice público correto',
    'No site, o índice está logo abaixo',
  ],
  [padroesArquitetura, 'padrões discutidos no workshop', 'Padrões discutidos nesse workshop'],
  [padroesArquitetura, 'padrão Bounded Context', 'Bounded Context'],
  [padroesArquitetura, 'padrão Layered Architecture', 'Layered Architecture'],
  [
    padroesArquitetura,
    'padrão Architecture Characteristics',
    'Architecture Characteristics',
  ],
  [padroesArquitetura, 'padrão Trade-offs', 'Trade-offs'],
  [padroesArquitetura, 'padrão Anti-Corruption Layer', 'Anti-Corruption Layer'],
  [padroesArquitetura, 'padrão Event-Driven Architecture', 'Event-Driven Architecture'],
  [
    padroesArquitetura,
    'padrão Architecture Fitness Functions',
    'Architecture Fitness Functions',
  ],
  [
    padroesArquitetura,
    'padrão Orchestration vs. Choreography',
    'Orchestration vs. Choreography',
  ],
  [
    padroesArquitetura,
    'padrão Fallacies of Distributed Computing',
    'Fallacies of Distributed Computing',
  ],
  [
    padroesArquitetura,
    'link Bounded Context',
    'https://developertoarchitect.com/lessons/lesson125.html',
  ],
  [
    padroesArquitetura,
    'link Layered Architecture',
    'https://developertoarchitect.com/lessons/lesson158.html',
  ],
  [
    padroesArquitetura,
    'link Architecture Characteristics',
    'https://developertoarchitect.com/lessons/lesson102.html',
  ],
  [
    padroesArquitetura,
    'link Trade-offs',
    'https://developertoarchitect.com/lessons/lesson145.html',
  ],
  [
    padroesArquitetura,
    'link Anti-Corruption Layer',
    'https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/acl.html',
  ],
  [padroesArquitetura, 'aprofundamento General Architecture', 'General Architecture Lessons'],
  [padroesArquitetura, 'aprofundamento Microservices', 'Microservices Lessons'],
  [
    padroesArquitetura,
    'aprofundamento Event-Driven Architecture',
    'Event-Driven Architecture Lessons',
  ],
  [padroesArquitetura, 'aprofundamento Soft Skills', 'Soft Skills Lessons'],
  [padroesArquitetura, 'aprofundamento Integration Architecture', 'Integration Architecture Lessons'],
  [padroesArquitetura, 'aprofundamento Enterprise Architecture', 'Enterprise Architecture Lessons'],
  [comunicacaoFundamentos, 'mapa de comunicação', 'Mapa usado no laboratório'],
  [
    comunicacaoFundamentos,
    'comunicação depende da pergunta',
    'A escolha depende da pergunta',
  ],
  [
    comunicacaoFundamentos,
    'mapa inclui a borda no caminho REST',
    'Cliente → Caddy → Kong → Catálogo',
  ],
  [
    comunicacaoFundamentos,
    'contrato REST do catálogo',
    'https://github.com/thpoiani/dio-reference-architecture/blob/main/services/catalogo/src/catalogo/infra/http/catalogo.controller.ts',
  ],
  [
    comunicacaoFundamentos,
    'contrato REST e SSE de pedidos',
    'https://github.com/thpoiani/dio-reference-architecture/blob/main/services/pedidos/src/main/java/io/dio/pedidos/infra/http/PedidosController.java',
  ],
  [
    comunicacaoFundamentos,
    'contrato gRPC de autorização',
    'https://github.com/thpoiani/dio-reference-architecture/blob/main/services/pedidos/proto/autorizacao.proto',
  ],
  [
    comunicacaoFundamentos,
    'contrato gRPC de validação',
    'https://github.com/thpoiani/dio-reference-architecture/blob/main/services/catalogo/proto/validacao.proto',
  ],
  [
    comunicacaoFundamentos,
    'contrato CloudEvents de pagamentos',
    'https://github.com/thpoiani/dio-reference-architecture/blob/main/services/pagamentos/src/pagamentos/infra/mensageria/cloud_events.py',
  ],
  [catalogo, 'sidebar em especificações de produto', 'theme-doc-sidebar'],
  [glossario, 'sidebar no glossário', 'theme-doc-sidebar'],
  [networkingVisao, 'badge LIVE 1 no sidebar de networking', 'sidebar-live-1'],
  [edgeVisao, 'badge LIVE 1 no sidebar de edge', 'sidebar-live-1'],
  [analyticsVisao, 'badge LIVE 2 no sidebar de analytics', 'sidebar-live-2'],
  [observabilidadeVisao, 'badge LIVE 3 no sidebar de observabilidade', 'sidebar-live-3'],
  [sreVisao, 'badge LIVE 3 no sidebar de SRE', 'sidebar-live-3'],
  [customCss, 'badge LIVE 1 definido no CSS', "content: 'LIVE 1'"],
  [customCss, 'badge LIVE 2 definido no CSS', "content: 'LIVE 2'"],
  [customCss, 'badge LIVE 3 definido no CSS', "content: 'LIVE 3'"],
  [customCss, 'supressão global do sumário lateral', 'theme-doc-toc-desktop'],
  [smokeBorda, 'smoke runtime da borda', 'verify-borda: ok'],
  [smokeBorda, 'smoke da borda cobre 429', 'Retry-After'],
  [smokeBorda, 'smoke da borda cobre rotas negadas', '/pagamentos'],
  [roteiroSidebar, 'rótulo curto Pedidos no sidebar', "label: 'Pedidos'"],
  [roteiroSidebar, 'rótulo curto Pagamentos no sidebar', "label: 'Pagamentos'"],
  [
    roteiroSidebar,
    'URL canônica de catálogo no roteiro',
    "href: '/arquitetura-inicial/catalogo'",
  ],
  [
    roteiroSidebar,
    'URL canônica de pedidos no roteiro',
    "href: '/arquitetura-inicial/pedidos'",
  ],
  [
    roteiroSidebar,
    'URL canônica de pagamentos no roteiro',
    "href: '/arquitetura-inicial/pagamentos'",
  ],
  [
    roteiroSidebar,
    'URL de especificações sob fundamentos',
    "href: '/fundamentos/especificacoes/catalogo'",
  ],
  [
    roteiroSidebar,
    'URL do glossário sob fundamentos',
    "href: '/fundamentos/glossario'",
  ],
  [
    roteiroSidebar,
    'página avançada de edge no roteiro',
    "href: '/edge/avancado'",
  ],
  [
    roteiroSidebar,
    'URL da motivação no roteiro',
    "href: '/motivacao'",
  ],
  [
    roteiroSidebar,
    'URL do cronograma no roteiro',
    "href: '/cronograma'",
  ],
  [roteiroSidebar, 'rótulo Cronograma no sidebar', "label: 'Cronograma'"],
  [
    roteiroSidebar,
    'URL da visão geral de analytics no roteiro',
    "href: '/analytics/visao-geral'",
  ],
  [
    roteiroSidebar,
    'categoria LIVE 2 no roteiro',
    "className: 'sidebar-live-2'",
  ],
  [
    roteiroSidebar,
    'URL da visão geral de observabilidade no roteiro',
    "href: '/observabilidade/visao-geral'",
  ],
  [
    roteiroSidebar,
    'URL de agentes de IA no roteiro de observabilidade',
    "href: '/observabilidade/agentes-ia'",
  ],
  [
    roteiroSidebar,
    'URL da visão geral de SRE no roteiro',
    "href: '/sre/visao-geral'",
  ],
  [
    roteiroSidebar,
    'categoria LIVE 3 no roteiro',
    "className: 'sidebar-live-3'",
  ],
  [
    redirectCatalogo,
    'redirect legado do catálogo',
    'url=/dio-reference-architecture/arquitetura-inicial/catalogo',
  ],
  [redirectCatalogo, 'redirect legado sem indexação', 'name="robots" content="noindex, follow"'],
  [
    redirectPedidos,
    'redirect legado de pedidos',
    'url=/dio-reference-architecture/arquitetura-inicial/pedidos',
  ],
  [
    redirectPagamentos,
    'redirect legado de pagamentos',
    'url=/dio-reference-architecture/arquitetura-inicial/pagamentos',
  ],
  [
    redirectJornada,
    'redirect legado da jornada',
    'url=/dio-reference-architecture/arquitetura-inicial/jornada-simulada',
  ],
  [
    redirectEspecificacaoCatalogo,
    'redirect legado da especificação do catálogo',
    'url=/dio-reference-architecture/fundamentos/especificacoes/catalogo',
  ],
  [
    redirectEspecificacaoPedidos,
    'redirect legado da especificação de pedidos',
    'url=/dio-reference-architecture/fundamentos/especificacoes/pedidos',
  ],
  [
    redirectEspecificacaoPagamentos,
    'redirect legado da especificação de pagamentos',
    'url=/dio-reference-architecture/fundamentos/especificacoes/pagamentos',
  ],
  [
    redirectGlossario,
    'redirect legado do glossário',
    'url=/dio-reference-architecture/fundamentos/glossario',
  ],
  [
    abertura,
    'título SEO da série na abertura',
    'Plataforma de Referência: Arquitetura Evolutiva e System Design na Prática — DIO',
  ],
  [abertura, 'seção de introdução na abertura', 'Introdução'],
  [abertura, 'introdução do curso na abertura', 'Bem-vindo ao curso'],
  [
    abertura,
    'nome completo do curso na abertura',
    'Plataforma de Referência: Arquitetura Evolutiva e System Design na Prática',
  ],
  [abertura, 'abertura apresenta o workshop', 'Neste workshop, vamos guiar você'],
  [abertura, 'abertura usa Architecture Decision Record', 'Architecture Decision Record'],
  [abertura, 'seção sobre mim na abertura', 'Sobre mim'],
  [abertura, 'foto do GitHub do autor', 'github.com/thpoiani.png'],
  [abertura, 'autor Thiago Poiani', 'Thiago Poiani'],
  [abertura, 'cargo do autor', 'Principal Software Engineer at Skip'],
  [abertura, 'LinkedIn do autor', 'linkedin.com/in/thpoiani'],
  [abertura, 'data da abertura', '08/12 às 20h'],
  [abertura, 'data da sessão 01', '09/12 às 19h'],
  [abertura, 'data da sessão 02', '16/12 às 19h'],
  [abertura, 'data da sessão 03', '19/12 às 10h'],
  [
    abertura,
    'rodapé com site da DIO',
    'href="https://www.dio.me/?utm_source=dio-reference-architecture&amp;utm_medium=referral&amp;utm_campaign=arquitetura-evolutiva-system-design"',
  ],
  [
    abertura,
    'rodapé com GitHub da DIO',
    'href="https://github.com/digitalinnovationone"',
  ],
  [
    abertura,
    'rodapé com central de ajuda',
    'href="https://help.dio.me/pt-BR/?utm_source=dio-reference-architecture&amp;utm_medium=referral&amp;utm_campaign=arquitetura-evolutiva-system-design"',
  ],
  [
    abertura,
    'rodapé com termos de uso',
    'href="https://www.dio.me/terms?utm_source=dio-reference-architecture&amp;utm_medium=referral&amp;utm_campaign=arquitetura-evolutiva-system-design"',
  ],
  [
    abertura,
    'rodapé com políticas de privacidade',
    'href="https://www.dio.me/policies?utm_source=dio-reference-architecture&amp;utm_medium=referral&amp;utm_campaign=arquitetura-evolutiva-system-design"',
  ],
  [abertura, 'rodapé com canal LGPD', 'mailto:lgpd@dio.me'],
  [abertura, 'rodapé com copyright', 'Todos os direitos reservados'],
  [abertura, 'sidebar do curso', 'theme-doc-sidebar'],
  [
    abertura,
    'link da abertura para a motivação',
    'href="/dio-reference-architecture/motivacao"',
  ],
  [
    abertura,
    'link da abertura para o cronograma',
    'href="/dio-reference-architecture/cronograma"',
  ],
  [
    abertura,
    'link da abertura para a página de contexto',
    'href="/dio-reference-architecture/contexto"',
  ],
  [motivacao, 'página de motivação', 'Motivação'],
  [motivacao, 'motivação explica a plataforma de referência', 'Por que uma plataforma de referência'],
  [motivacao, 'motivação estuda produto em evolução', 'Por que estudar um produto em evolução'],
  [motivacao, 'motivação fala para estudantes', 'Estudante e início de carreira'],
  [motivacao, 'motivação fala para júniores', 'Júnior e pleno em início de carreira'],
  [motivacao, 'motivação fala para sêniores', 'Sênior'],
  [motivacao, 'motivação fala para staff e principal', 'Staff, Principal +'],
  [motivacao, 'motivação organiza o repositório', 'Como este repositório está organizado'],
  [motivacao, 'motivação descreve services', 'services/'],
  [motivacao, 'motivação descreve platform', 'platform/'],
  [motivacao, 'motivação descreve ADRs', 'docs/adr/'],
  [motivacao, 'motivação descreve scratch', '.scratch/plataforma/'],
  [motivacao, 'motivação descreve scripts', 'scripts/'],
  [
    motivacao,
    'motivação linka o repositório',
    'https://github.com/thpoiani/dio-reference-architecture',
  ],
  [
    motivacao,
    'motivação linka a pasta website',
    'https://github.com/thpoiani/dio-reference-architecture/tree/main/website',
  ],
  [
    motivacao,
    'motivação linka a pasta services',
    'https://github.com/thpoiani/dio-reference-architecture/tree/main/services',
  ],
  [
    motivacao,
    'motivação linka a pasta platform',
    'https://github.com/thpoiani/dio-reference-architecture/tree/main/platform',
  ],
  [
    motivacao,
    'motivação linka a pasta docs/adr',
    'https://github.com/thpoiani/dio-reference-architecture/tree/main/docs/adr',
  ],
  [
    motivacao,
    'motivação linka a pasta .scratch',
    'https://github.com/thpoiani/dio-reference-architecture/tree/main/.scratch/plataforma',
  ],
  [
    motivacao,
    'motivação linka a pasta scripts',
    'https://github.com/thpoiani/dio-reference-architecture/tree/main/scripts',
  ],
  [motivacao, 'motivação cita SDD', 'Spec Driven Development'],
  [motivacao, 'motivação cita a sigla SDD', 'SDD'],
  [
    motivacao,
    'motivação linka o curso de SDD',
    'https://github.com/thpoiani/dio-spec-driven-development',
  ],
  [motivacao, 'motivação narra a evolução', 'Como a plataforma evoluiu'],
  [motivacao, 'evolução começa em pagamentos', 'Pagamentos e fronteira PCI'],
  [motivacao, 'evolução passa por segmentação', 'Segmentação de rede'],
  [motivacao, 'evolução passa por borda', 'Borda e API gateway'],
  [motivacao, 'evolução passa por analytics', 'Dados e analytics'],
  [motivacao, 'evolução chega em observabilidade', 'Observabilidade e SRE'],
  [motivacao, 'motivação mostra C4 atual', 'C4 Context'],
  [motivacao, 'C4 atual da plataforma', 'arquitetura atual da plataforma'],
  [motivacao, 'C4 inclui PostgreSQL', 'PostgreSQL'],
  [motivacao, 'C4 inclui Fluent Bit', 'Fluent Bit'],
  [
    motivacaoFonte,
    'diagrama de motivação inclui analytics',
    'ANALYTICS · lakehouse e BI',
  ],
  [motivacao, 'referência DIO', 'dio.me'],
  [motivacao, 'referência DIO com UTM', 'utm_source=dio-reference-architecture'],
  [motivacao, 'referência AWS Well-Architected', 'Well-Architected'],
  [motivacao, 'referência CNCF', 'landscape.cncf.io'],
  [motivacao, 'referência Martin Fowler', 'martinfowler.com'],
  [motivacao, 'referência Mark Richards', 'developertoarchitect.com'],
  [cronograma, 'página de cronograma', 'Cronograma'],
  [cronograma, 'cronograma repete a abertura', '08/12 às 20h'],
  [cronograma, 'cronograma repete a sessão 01', '09/12 às 19h'],
  [cronograma, 'cronograma repete a sessão 02', '16/12 às 19h'],
  [cronograma, 'cronograma repete a sessão 03', '19/12 às 10h'],
  [cronograma, 'cronograma descreve networking e borda', 'Networking e borda'],
  [cronograma, 'cronograma descreve dados e analytics', 'Dados e analytics'],
  [cronograma, 'cronograma descreve observabilidade e SRE', 'Observabilidade e SRE'],
  [cronograma, 'sessão 01 explica o problema de exposição', 'superfície de exposição cresce'],
  [cronograma, 'sessão 01 explica a decisão de zonas', 'separar zonas de confiança'],
  [cronograma, 'sessão 02 explica o problema do OLTP', 'competir com o banco operacional'],
  [cronograma, 'sessão 02 explica o caminho analítico', 'caminho analítico separado'],
  [cronograma, 'sessão 03 explica o problema de investigação', 'sinais estão'],
  [cronograma, 'sessão 03 explica a centralização', 'centralizar logs, traces e métricas'],
  [cronograma, 'cronograma lista a tag da Live 01', 'v0.1.0+live01.networking'],
  [cronograma, 'cronograma lista a tag da Live 02', 'v0.3.0+live02.analytics'],
  [cronograma, 'cronograma lista a tag da Live 03', 'v0.4.0+live03.observability'],
  [
    cronograma,
    'link do cronograma para observabilidade',
    'href="/dio-reference-architecture/observabilidade/visao-geral"',
  ],
  [
    cronograma,
    'link do cronograma para SRE',
    'href="/dio-reference-architecture/sre/visao-geral"',
  ],
  [contexto, 'página de contexto', 'Contexto da plataforma'],
  [contexto, 'tema Arquitetura Evolutiva', 'Arquitetura Evolutiva'],
  [contexto, 'tema System Design', 'System Design'],
  [contexto, 'tema Arquitetura de Referência', 'Arquitetura de Referência'],
  [contexto, 'referência é ponto de comparação', 'Ela serve como'],
  [contexto, 'referência cita ADR', 'Architecture Decision Record'],
  [
    contexto,
    'agnosticidade como decisão de produto',
    'Agnosticidade é decisão de produto',
  ],
  [contexto, 'agnosticidade em relação a nuvem e fornecedor', 'nuvem e fornecedor'],
  [contexto, 'agnosticidade cita CNCF', 'Cloud Native Computing Foundation (CNCF)'],
  [
    contexto,
    'contexto recomenda Fundamentals of Software Architecture',
    'Fundamentals of Software Architecture',
  ],
  [
    contexto,
    'contexto recomenda Domain-Driven Design',
    'Domain-Driven Design: Tackling Complexity',
  ],
  [
    contexto,
    'contexto recomenda Implementing Domain-Driven Design',
    'Implementing Domain-Driven Design',
  ],
  [
    contexto,
    'contexto linka Fundamentals no O’Reilly',
    'https://www.oreilly.com/library/view/fundamentals-of-software/9781098175504/',
  ],
  [
    contexto,
    'contexto exibe capa de Fundamentals',
    'https://learning.oreilly.com/library/cover/9781098175504/360w/',
  ],
  [
    contexto,
    'link do contexto para a necessidade dos componentes',
    'href="/dio-reference-architecture/componentes"',
  ],
  [componentes, 'página da necessidade dos componentes', 'Catálogo, pedidos e pagamentos'],
  [
    componentes,
    'motivação da plataforma na página de componentes',
    'A plataforma existe para tornar o caminho das decisões de arquitetura o próprio conteúdo do curso',
  ],
  [
    componentes,
    'link de volta ao contexto',
    'href="/dio-reference-architecture/contexto"',
  ],
  [
    componentes,
    'componentes recomendam The Product-Minded Engineer',
    'The Product-Minded Engineer',
  ],
  [componentes, 'componentes citam Drew Hoskins', 'Drew Hoskins'],
  [
    componentes,
    'componentes linkam o livro no O’Reilly',
    'https://www.oreilly.com/library/view/the-product-minded-engineer/9781098173722/',
  ],
  [
    componentes,
    'componentes exibem a capa do livro',
    'https://learning.oreilly.com/library/cover/9781098173722/360w/',
  ],
  [
    componentes,
    'catálogo como capacidade',
    '<td>Catálogo</td><td>Manter e consultar o que a empresa oferece',
  ],
  [
    componentes,
    'pedidos como capacidade',
    '<td>Pedidos</td><td>Registrar a intenção de compra',
  ],
  [
    componentes,
    'pagamentos como capacidade',
    '<td>Pagamentos</td><td>Registrar o resultado da cobrança',
  ],
  [
    componentes,
    'justificativa comum dos componentes',
    'componentes abrangentes, comuns em grande quantidade de aplicações comerciais',
  ],
  [componentes, 'exemplo tangível para o aluno', 'próprio trabalho'],
  [componentes, 'fronteiras entre contextos', 'Fronteiras entre contextos'],
  [componentes, 'persistência diferente', 'Persistência diferente'],
  [
    componentes,
    'comunicação síncrona e assíncrona',
    'Comunicação síncrona e assíncrona',
  ],
  [componentes, 'observabilidade', 'Observabilidade'],
  [
    componentes,
    'nenhuma decisão técnica de domínio nesta etapa',
    'nenhuma linguagem, banco, framework, contrato ou evento é decidido',
  ],
  [
    componentes,
    'link da necessidade dos componentes para o ADR-0001',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0001-papel-dos-componentes.md"',
  ],
  [
    componentes,
    'link da necessidade dos componentes para a especificação do catálogo',
    'href="/dio-reference-architecture/fundamentos/especificacoes/catalogo"',
  ],
  [
    catalogo,
    'especificação de produto do catálogo',
    'Catálogo |',
  ],
  [
    catalogo,
    'catálogo como contexto delimitado com linguagem própria',
    'Catálogo é um contexto delimitado, com linguagem própria',
  ],
  [
    catalogo,
    'responsabilidade de negócio do catálogo',
    'expõe e mantém o conhecimento de produtos',
  ],
  [
    catalogo,
    'primeira exclusão da responsabilidade',
    'Fora da responsabilidade ficam a coordenação da compra',
  ],
  [
    catalogo,
    'segunda exclusão da responsabilidade',
    'o estado do pedido e a reconciliação de cobranças',
  ],
  [
    catalogo,
    'produto como informação possuída',
    '<td>Produto</td><td>A oferta que a empresa disponibiliza',
  ],
  [
    catalogo,
    'categoria como informação possuída',
    '<td>Categoria</td><td>O agrupamento que organiza produtos',
  ],
  [
    catalogo,
    'produto relacionado como informação possuída',
    '<td>Produto relacionado</td><td>Outro produto conectado',
  ],
  [
    catalogo,
    'contrato REST de consulta como obrigação do domínio',
    'o domínio deve permitir consultar produtos e suas relações',
  ],
  [
    catalogo,
    'contrato gRPC de validação oferecido a pedidos',
    'o domínio deve oferecer ao contexto de pedidos uma forma síncrona de validar se o que está sendo pedido existe e está disponível',
  ],
  [
    catalogo,
    'comunicação assíncrona exigida pelo produto',
    'O produto precisa comunicar mudanças no conhecimento de catálogo',
  ],
  [
    catalogo,
    'eventos de produto no Kafka como comunicação assíncrona',
    'como comunicação assíncrona: produto criado',
  ],
  [
    catalogo,
    'nenhuma decisão técnica registrada',
    'Nenhuma linguagem, banco ou framework é decidido aqui',
  ],
  [
    componentes,
    'link da necessidade dos componentes para a especificação de pedidos',
    'href="/dio-reference-architecture/fundamentos/especificacoes/pedidos"',
  ],
  [
    pedidos,
    'especificação de produto de pedidos',
    'Pedidos |',
  ],
  [
    pedidos,
    'pedidos como contexto delimitado com linguagem própria',
    'Pedidos é um contexto delimitado, com linguagem própria',
  ],
  [
    pedidos,
    'responsabilidade de negócio de pedidos',
    'Pedidos coordena o ciclo de vida do pedido',
  ],
  [
    pedidos,
    'primeira exclusão da responsabilidade',
    'Fora da responsabilidade ficam o conhecimento de produtos',
  ],
  [
    pedidos,
    'segunda exclusão da responsabilidade',
    'e a reconciliação do resultado do provedor',
  ],
  [
    pedidos,
    'ciclo de vida como informação possuída',
    '<td>Ciclo de vida do pedido</td><td>O caminho que a intenção de compra percorre',
  ],
  [
    pedidos,
    'estados exigidos pelo produto',
    'Os estados que o produto precisa reconhecer são',
  ],
  [
    pedidos,
    'estados pertencentes ao produto',
    'O produto reconhece esses estados',
  ],
  [
    pedidos,
    'estado criado',
    '<strong>Criado</strong>, quando a intenção é registrada',
  ],
  [
    pedidos,
    'estado validado',
    '<strong>Validado</strong>, quando a projeção local confirma o que foi pedido',
  ],
  [
    pedidos,
    'estado concluído',
    '<strong>Concluído</strong>, quando o ciclo termina',
  ],
  [
    pedidos,
    'estado cancelado',
    '<strong>Cancelado</strong>, quando a intenção deixa de seguir',
  ],
  [
    pedidos,
    'contrato REST de criação como obrigação do domínio',
    '<strong>Criação de pedido (REST):</strong> o domínio deve permitir registrar a intenção de compra',
  ],
  [
    pedidos,
    'contrato REST de consulta como obrigação do domínio',
    '<strong>Consulta de pedido (REST):</strong> o domínio deve permitir acompanhar o ciclo de vida do pedido',
  ],
  [
    pedidos,
    'validação síncrona da referência',
    'o pedido precisa confirmar que o que foi pedido existe e está disponível',
  ],
  [
    pedidos,
    'projeção local como origem da validação',
    'a resposta vem da projeção local de Produto, alimentada pelos fatos do catálogo',
  ],
  [
    pedidos,
    'origem da projeção no ADR-0020',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0020-projecao-de-produtos-em-pedidos.md"',
  ],
  [
    pedidos,
    'evento de pedido criado exigido pelo produto',
    'O produto precisa que o registro da intenção seja anunciado',
  ],
  [
    pedidos,
    'pedido criado no Kafka como comunicação assíncrona',
    '<strong>pedido criado</strong> no Kafka como comunicação assíncrona',
  ],
  [
    pedidos,
    'nenhuma decisão técnica registrada',
    'Nenhuma linguagem, banco ou framework é decidido aqui. Também não há escolha de contrato versionado',
  ],
  [
    componentes,
    'link da necessidade dos componentes para a especificação de pagamentos',
    'href="/dio-reference-architecture/fundamentos/especificacoes/pagamentos"',
  ],
  [
    pagamentos,
    'especificação de produto de pagamentos',
    'Pagamentos |',
  ],
  [
    pagamentos,
    'pagamentos como contexto delimitado com linguagem própria',
    'Pagamentos é um contexto delimitado, com linguagem própria',
  ],
  [
    pagamentos,
    'responsabilidade de negócio de pagamentos',
    'Pagamentos reconcilia o resultado do provedor',
  ],
  [
    pagamentos,
    'exclusões da responsabilidade',
    'Fora da responsabilidade ficam a decisão sobre a validade do pedido e o conhecimento do que a empresa oferece',
  ],
  [
    pagamentos,
    'resultado do provedor como informação recebida',
    '<td>Resultado do provedor</td><td>A confirmação ou falha da cobrança',
  ],
  [
    pagamentos,
    'comando de autorização exigido pelo produto',
    'O domínio recebe um Comando de autorização',
  ],
  [
    pagamentos,
    'resultado vindo da chamada ao provedor',
    'O resultado vem da resposta da chamada que pagamentos faz ao provedor externo',
  ],
  [
    pagamentos,
    'eventos de pagamento publicados pelo domínio',
    'O domínio publica <strong>Pagamento aprovado</strong> quando a cobrança é confirmada e <strong>Pagamento falhado</strong> quando a cobrança falha',
  ],
  [
    pagamentos,
    'eventos como forma de tornar o resultado visível',
    'É por esses eventos que o resultado da cobrança fica visível ao resto da plataforma',
  ],
  [
    pagamentos,
    'contratos expostos pelo domínio',
    'São esses os contratos que o domínio expõe',
  ],
  [
    pagamentos,
    'limite didático de escopo',
    'Regras financeiras complexas ficam fora de escopo por decisão didática',
  ],
  [
    pagamentos,
    'nenhuma decisão técnica registrada',
    'Nenhuma linguagem, banco ou framework é decidido aqui. Também não há escolha de contrato versionado',
  ],
  [
    catalogo,
    'link da especificação do catálogo para o ADR-0002',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0002-decisoes-tecnicas-do-catalogo.md"',
  ],
  [
    pedidos,
    'link da especificação de pedidos para o ADR-0003',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0003-decisoes-tecnicas-de-pedidos.md"',
  ],
  [
    pagamentos,
    'link da especificação de pagamentos para o ADR-0004',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0004-decisoes-tecnicas-de-pagamentos.md"',
  ],
  [glossario, 'glossário publicado', 'Glossário da linguagem ubíqua'],
  [
    glossario,
    'origem dos termos nas especificações e nos ADRs',
    'Produto, categoria, pedido e pagamento vêm do produto; Evento e Comando nomeiam as duas formas de comunicação já descritas nos documentos',
  ],
  [
    glossario,
    'nenhum termo de implementação pendente como decisão',
    'Nomes de estruturas de código, esquemas de mensagem e infraestrutura ainda não implementados não são termos deste glossário',
  ],
  [glossario, 'coluna de domínio no glossário', '<th>Domínio</th>'],
  [
    glossario,
    'pedido não é produto',
    '<strong>Pedido não é produto.</strong> Produto é a oferta; pedido é a intenção de compra dessa oferta.',
  ],
  [
    glossario,
    'categoria não é produto',
    '<strong>Categoria não é produto.</strong> Categoria organiza produtos para navegação; não é a oferta em si.',
  ],
  [
    glossario,
    'pagamento não é pedido',
    '<strong>Pagamento não é pedido.</strong> Pedido coordena a intenção; pagamento registra o resultado da cobrança dessa intenção.',
  ],
  [
    glossario,
    'pedido não é comando',
    '<strong>Pedido não é comando.</strong> Pedido é a intenção de compra que o produto acompanha; comando é a solicitação dirigida a um contexto.',
  ],
  [
    glossario,
    'evento não é comando',
    '<strong>Evento não é comando.</strong> Evento comunica um fato que já aconteceu; comando solicita uma ação com resposta esperada.',
  ],
  [glossario, 'seção de origem dos termos', 'Origem dos termos'],
  [
    glossario,
    'origem no catálogo',
    'href="/dio-reference-architecture/fundamentos/especificacoes/catalogo">Catálogo',
  ],
  [
    glossario,
    'origem nos pedidos',
    'href="/dio-reference-architecture/fundamentos/especificacoes/pedidos">Pedidos',
  ],
  [
    glossario,
    'origem nos pagamentos',
    'href="/dio-reference-architecture/fundamentos/especificacoes/pagamentos">Pagamentos',
  ],
  [
    glossario,
    'origem no ADR-0001',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0001-papel-dos-componentes.md"',
  ],
  [
    glossario,
    'origem no ADR-0002',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0002-decisoes-tecnicas-do-catalogo.md"',
  ],
  [
    glossario,
    'origem no ADR-0003',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0003-decisoes-tecnicas-de-pedidos.md"',
  ],
  [
    glossario,
    'origem no ADR-0004',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0004-decisoes-tecnicas-de-pagamentos.md"',
  ],
  [
    catalogoImplementado,
    'título da página de catálogo',
    '<h1>Catálogo</h1>',
  ],
  [
    catalogoImplementado,
    'limites da página de catálogo implementado',
    'Limites desta página',
  ],
  [
    catalogoImplementado,
    'imagem publicada do catálogo',
    'ghcr.io/thpoiani/dio-reference-architecture/catalogo:latest',
  ],
  [
    catalogoImplementado,
    'link do catálogo no GHCR',
    'packages/container/package/dio-reference-architecture%2Fcatalogo',
  ],
  [
    catalogoImplementado,
    'subida do catálogo com a imagem publicada',
    'compose.inicial.yaml',
  ],
  [
    catalogoImplementado,
    'conteúdo do compose na página do catálogo',
    'pull_policy',
  ],
  [
    catalogoImplementado,
    'consulta direta do catálogo sem borda',
    'http://localhost:3000/produtos/prod-01',
  ],
  [
    catalogoImplementado,
    'exemplo do catálogo usa a borda',
    'http://localhost:8080/produtos/prod-01',
  ],
  [
    catalogoImplementado,
    'fundamento recolhível do catálogo implementado',
    '<details',
  ],
  [
    catalogoImplementado,
    'consulta REST observável',
    'produtos/prod-01',
  ],
  [
    catalogoImplementado,
    'contrato gRPC publicado',
    'catalogo.validacao.v1.ValidacaoCatalogo/ValidarProduto',
  ],
  [
    catalogoImplementado,
    'tópico de eventos do catálogo',
    'dio.catalogo.produto.v1',
  ],
  [
    catalogoImplementado,
    'CloudEvents no catálogo implementado',
    'CloudEvents 1.0',
  ],
  [
    catalogoImplementado,
    'link do catálogo implementado para pedidos implementados',
    'href="/dio-reference-architecture/arquitetura-inicial/pedidos"',
  ],
  [
    catalogoImplementado,
    'contrato gRPC publicado',
    'catalogo.validacao.v1.ValidacaoCatalogo/ValidarProduto',
  ],
  [
    catalogoImplementado,
    'pagamentos identificado como contexto isolado',
    'pagamentos nunca o consumiu',
  ],
  [
    catalogoImplementado,
    'link do catálogo implementado para pagamentos implementados',
    'href="/dio-reference-architecture/arquitetura-inicial/pagamentos"',
  ],
  [
    catalogoImplementado,
    'origem na especificação de produto do catálogo',
    'href="/dio-reference-architecture/fundamentos/especificacoes/catalogo"',
  ],
  [
    catalogoImplementado,
    'origem no ADR-0002',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0002-decisoes-tecnicas-do-catalogo.md"',
  ],
  [
    catalogoImplementado,
    'origem no ADR-0005',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0005-casos-de-uso-e-dtos-no-catalogo.md"',
  ],
  [
    catalogoImplementado,
    'origem no ADR-0006',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0006-cloudevents-e-nomenclatura-de-topicos.md"',
  ],
  [
    catalogoImplementado,
    'origem no ADR-0007',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0007-imagens-distroless.md"',
  ],
  [
    catalogoImplementado,
    'origem no ADR-0008',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0008-estrategia-de-testes-do-catalogo.md"',
  ],
  [
    catalogoImplementado,
    'origem no glossário',
    'href="/dio-reference-architecture/fundamentos/glossario"',
  ],
  [
    catalogoImplementado,
    'referência externa à especificação CloudEvents',
    'cloudevents.io',
  ],
  [
    catalogoImplementado,
    'referência externa ao gRPC',
    'grpc.io',
  ],
  [
    catalogoImplementadoFonte,
    'diagrama do catálogo implementado no build',
    'flowchart LR',
  ],
  [
    catalogoImplementadoFonte,
    'diagrama do catálogo implementado contém tópico',
    'dio.catalogo.produto.v1',
  ],
  [
    motivacao,
    'link da motivação para a página de pedidos implementados',
    'href="/dio-reference-architecture/arquitetura-inicial/pedidos"',
  ],
  [
    motivacao,
    'link da motivação para a página de pagamentos implementados',
    'href="/dio-reference-architecture/arquitetura-inicial/pagamentos"',
  ],
  [
    pedidosImplementados,
    'título da página de pedidos',
    '<h1>Pedidos</h1>',
  ],
  [
    pedidosImplementados,
    'limites da página de pedidos implementados',
    'Limites desta página',
  ],
  [
    pedidosImplementados,
    'imagem publicada de pedidos',
    'ghcr.io/thpoiani/dio-reference-architecture/pedidos:latest',
  ],
  [
    pedidosImplementados,
    'link de pedidos no GHCR',
    'packages/container/package/dio-reference-architecture%2Fpedidos',
  ],
  [
    pedidosImplementados,
    'token de pagamento no compose de pedidos',
    'PAGAMENTO_TOKEN',
  ],
  [
    pedidosImplementados,
    'consulta direta de pedidos sem borda',
    'http://localhost:8083/pedidos',
  ],
  [
    pedidosImplementados,
    'subida de pedidos com o compose da etapa inicial',
    'compose.inicial.yaml',
  ],
  [
    pedidosImplementados,
    'conteúdo do compose na página de pedidos',
    'pull_policy',
  ],
  [
    pedidosImplementados,
    'exemplo de pedidos usa a borda',
    'http://localhost:8080/pedidos',
  ],
  [
    pedidosImplementados,
    'fundamento recolhível de pedidos implementados',
    '<details',
  ],
  [
    pedidosImplementados,
    'criação observável na borda de pedidos',
    'POST /pedidos',
  ],
  [
    pedidosImplementados,
    'consulta observável na borda de pedidos',
    'GET /pedidos/{id}',
  ],
  [
    pedidosImplementados,
    'validação observável na borda de pedidos',
    'POST /pedidos/{id}/validacao',
  ],
  [
    pedidosImplementados,
    'tópico de fatos de produto consumido pela projeção',
    'dio.catalogo.produto.v1',
  ],
  [
    pedidosImplementados,
    'instância dedicada da projeção',
    'pedidos-projecao',
  ],
  [
    pedidosImplementados,
    'projeção local como origem da validação',
    'confirma a referência em uma projeção local',
  ],
  [
    pedidosImplementados,
    'tópico de eventos de pedidos',
    'dio.pedidos.v1',
  ],
  [
    pedidosImplementados,
    'CloudEvents em pedidos implementados',
    'CloudEvents 1.0',
  ],
  [
    pedidosImplementados,
    'desfecho com rota real no ADR-0019',
    'deu uma rota real ao desfecho',
  ],
  [
    pedidosImplementados,
    'porta que publica eventos',
    'http://localhost:8080/pedidos',
  ],
  [
    pedidosImplementados,
    'link de pedidos implementados para pagamentos implementados',
    'href="/dio-reference-architecture/arquitetura-inicial/pagamentos"',
  ],
  [
    pedidosImplementados,
    'origem no ADR-0003',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0003-decisoes-tecnicas-de-pedidos.md"',
  ],
  [
    pedidosImplementados,
    'origem no ADR-0009',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0009-camadas-casos-de-uso-e-java-21-em-pedidos.md"',
  ],
  [
    pedidosImplementados,
    'origem no ADR-0010',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0010-contrato-rest-e-ciclo-de-vida-de-pedidos.md"',
  ],
  [
    pedidosImplementados,
    'origem no ADR-0011',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0011-persistencia-mysql-e-migracao-de-pedidos.md"',
  ],
  [
    pedidosImplementados,
    'origem no ADR-0012',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0012-camada-anti-corrup%C3%A7%C3%A3o-para-validacao-grpc.md"',
  ],
  [
    pedidosImplementados,
    'origem no ADR-0013',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0013-cloudevents-e-topico-de-pedidos.md"',
  ],
  [
    pedidosImplementados,
    'origem no ADR-0014',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0014-runtime-java-21-e-testes-de-pedidos.md"',
  ],
  [
    pedidosImplementados,
    'origem no ADR-0019',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0019-autorizacao-de-pagamento-por-comando-e-fronteira-pci.md"',
  ],
  [
    pedidosImplementados,
    'origem no ADR-0020',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0020-projecao-de-produtos-em-pedidos.md"',
  ],
  [
    pedidosImplementados,
    'origem no glossário',
    'href="/dio-reference-architecture/fundamentos/glossario"',
  ],
  [
    pedidosImplementados,
    'referência externa à especificação CloudEvents',
    'cloudevents.io',
  ],
  [
    pedidosImplementados,
    'referência externa ao Spring Boot',
    'spring.io',
  ],
  [
    pedidosImplementados,
    'referência externa ao Liquibase',
    'liquibase.com',
  ],
  [
    pedidosImplementadosFonte,
    'diagrama de pedidos implementado no build',
    'flowchart LR',
  ],
  [
    pedidosImplementadosFonte,
    'diagrama de pedidos implementado contém borda SSE',
    'POST /pedidos e SSE',
  ],
  [
    pagamentosImplementado,
    'título da página de pagamentos',
    '<h1>Pagamentos</h1>',
  ],
  [
    pagamentosImplementado,
    'limites da página de pagamentos implementados',
    'Limites desta página',
  ],
  [
    pagamentosImplementado,
    'imagem publicada de pagamentos',
    'ghcr.io/thpoiani/dio-reference-architecture/pagamentos:latest',
  ],
  [
    pagamentosImplementado,
    'link de pagamentos no GHCR',
    'packages/container/package/dio-reference-architecture%2Fpagamentos',
  ],
  [
    pagamentosImplementado,
    'consulta interna de pagamentos',
    'http://localhost:8000/health',
  ],
  [
    pagamentosImplementado,
    'subida de pagamentos com o compose da etapa inicial',
    'compose.inicial.yaml',
  ],
  [
    pagamentosImplementado,
    'conteúdo do compose na página de pagamentos',
    'pull_policy',
  ],
  [
    pagamentosImplementado,
    'fundamento recolhível de pagamentos implementados',
    '<details',
  ],
  [
    pagamentosImplementado,
    'comando de autorização observável na borda de pagamentos',
    'recebe um Comando de autorização por gRPC de pedidos',
  ],
  [
    pagamentosImplementado,
    'consulta observável na borda de pagamentos',
    'GET /pagamentos/{id}',
  ],
  [
    pagamentosImplementado,
    'tópico de eventos de pagamentos',
    'dio.pagamentos.v1',
  ],
  [
    pagamentosImplementado,
    'CloudEvents em pagamentos implementados',
    'CloudEvents 1.0',
  ],
  [
    pagamentosImplementado,
    'preparação para CDC sem execução',
    'REPLICA IDENTITY FULL',
  ],
  [
    pagamentosImplementado,
    'publicação associada ao profile mensageria',
    'publicador no-op',
  ],
  [
    pagamentosImplementado,
    'isolamento em relação a pedidos',
    'Não há consumo de <code>pedido-criado</code>',
  ],
  [
    pagamentosImplementado,
    'CDC ausente afirmado na página',
    'Não há CDC executado',
  ],
  [
    pagamentosImplementado,
    'falha do broker devolve resultado explícito',
    'com <code>resultado</code> explícito',
  ],
  [
    pagamentosImplementado,
    'link de pagamentos implementados para o catálogo implementado',
    'href="/dio-reference-architecture/arquitetura-inicial/catalogo"',
  ],
  [
    pagamentosImplementado,
    'link de pagamentos implementados para pedidos implementados',
    'href="/dio-reference-architecture/arquitetura-inicial/pedidos"',
  ],
  [
    pagamentosImplementado,
    'origem na especificação de produto de pagamentos',
    'href="/dio-reference-architecture/fundamentos/especificacoes/pagamentos"',
  ],
  [
    pagamentosImplementado,
    'origem no ADR-0004',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0004-decisoes-tecnicas-de-pagamentos.md"',
  ],
  [
    pagamentosImplementado,
    'origem no ADR-0015',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0015-camadas-casos-de-uso-e-ddd-em-pagamentos.md"',
  ],
  [
    pagamentosImplementado,
    'origem no ADR-0016',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0016-contrato-do-webhook-e-resultado-de-pagamentos.md"',
  ],
  [
    pagamentosImplementado,
    'origem no ADR-0017',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0017-postgres-migracao-e-preparacao-para-cdc.md"',
  ],
  [
    pagamentosImplementado,
    'origem no ADR-0018',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0018-cloudevents-runtime-e-testes-de-pagamentos.md"',
  ],
  [
    pagamentosImplementado,
    'origem no ADR-0019',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0019-autorizacao-de-pagamento-por-comando-e-fronteira-pci.md"',
  ],
  [
    pagamentosImplementado,
    'origem no glossário',
    'href="/dio-reference-architecture/fundamentos/glossario"',
  ],
  [
    pagamentosImplementado,
    'referência externa à especificação CloudEvents',
    'cloudevents.io',
  ],
  [
    pagamentosImplementado,
    'referência externa ao Postgres',
    'postgresql.org',
  ],
  [
    pagamentosImplementadoFonte,
    'diagrama de pagamentos implementado no build',
    'flowchart LR',
  ],
  [
    pagamentosImplementadoFonte,
    'diagrama de pagamentos implementado contém tópico',
    'Kafka · dio.pagamentos.v1',
  ],
  [
    motivacao,
    'link da motivação para a jornada simulada',
    'href="/dio-reference-architecture/arquitetura-inicial/jornada-simulada"',
  ],
  [
    motivacao,
    'origem no ADR-0019 na motivação',
    'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0019-autorizacao-de-pagamento-por-comando-e-fronteira-pci.md"',
  ],
  [
    catalogoImplementado,
    'link do catálogo implementado para a jornada simulada',
    'href="/dio-reference-architecture/arquitetura-inicial/jornada-simulada"',
  ],
  [
    pedidosImplementados,
    'link de pedidos implementado para a jornada simulada',
    'href="/dio-reference-architecture/arquitetura-inicial/jornada-simulada"',
  ],
  [
    pagamentosImplementado,
    'link de pagamentos implementado para a jornada simulada',
    'href="/dio-reference-architecture/arquitetura-inicial/jornada-simulada"',
  ],
  [jornadaSimulada, 'título da jornada simulada', '<h1>Jornada simulada</h1>'],
  [jornadaSimulada, 'limites da jornada simulada', 'Limites desta página'],
  [jornadaSimulada, 'fundamento recolhível na jornada simulada', '<details'],
  [
    jornadaSimulada,
    'os três fatos anunciados como parte da jornada',
    'correlacionar <code>produto-criado</code>, <code>pedido-criado</code> e <code>pagamento-aprovado</code>',
  ],
  [
    jornadaSimulada,
    'correlação por produtoId e pedidoId na leitura dos tópicos',
    '<code>dio.catalogo.produto.v1</code> traz <code>produto-criado</code> com o <code>produtoId</code>',
  ],
  [
    jornadaSimulada,
    'fato de pedidos correlacionado ao Produto',
    '<code>dio.pedidos.v1</code> traz <code>pedido-criado</code> com o mesmo <code>produtoId</code>',
  ],
  [
    jornadaSimulada,
    'fato de pagamentos correlacionado ao Pedido',
    '<code>dio.pagamentos.v1</code> traz <code>pagamento-aprovado</code> com esse <code>pedidoId</code>',
  ],
  [
    jornadaSimulada,
    'link da jornada para o catálogo implementado',
    'href="/dio-reference-architecture/arquitetura-inicial/catalogo"',
  ],
  [
    jornadaSimulada,
    'link da jornada para pedidos implementado',
    'href="/dio-reference-architecture/arquitetura-inicial/pedidos"',
  ],
  [
    jornadaSimulada,
    'link da jornada para pagamentos implementado',
    'href="/dio-reference-architecture/arquitetura-inicial/pagamentos"',
  ],
  [jornadaSimulada, 'origem no ADR-0001', 'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0001-papel-dos-componentes.md"'],
  [jornadaSimulada, 'origem no ADR-0004', 'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0004-decisoes-tecnicas-de-pagamentos.md"'],
  [jornadaSimulada, 'origem no ADR-0012', 'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0012-camada-anti-corrup%C3%A7%C3%A3o-para-validacao-grpc.md"'],
  [jornadaSimulada, 'origem no ADR-0013', 'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0013-cloudevents-e-topico-de-pedidos.md"'],
  [jornadaSimulada, 'origem no ADR-0018', 'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0018-cloudevents-runtime-e-testes-de-pagamentos.md"'],
  [jornadaSimulada, 'origem no ADR-0019', 'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0019-autorizacao-de-pagamento-por-comando-e-fronteira-pci.md"'],
  [jornadaSimulada, 'origem no ADR-0020', 'href="https://github.com/thpoiani/dio-reference-architecture/blob/main/docs/adr/0020-projecao-de-produtos-em-pedidos.md"'],
  [
    jornadaSimulada,
    'laboratório não é certificado PCI',
    'o laboratório não é certificado PCI nem emite certificados',
  ],
  [
    jornadaSimulada,
    'validação pela projeção local na jornada',
    'A validação lê a projeção local',
  ],
  [
    jornadaSimulada,
    'expectativa de propagação antes da validação',
    'concede uma pausa para a propagação até a projeção de pedidos',
  ],
  [
    jornadaSimulada,
    'SSE aberto antes da validação',
    'Por que o stream é aberto antes da validação?',
  ],
  [jornadaSimulada, 'origem no glossário', 'href="/dio-reference-architecture/fundamentos/glossario"'],
  [jornadaSimulada, 'referência externa ao CloudEvents', 'cloudevents.io'],
  [
    jornadaSimuladaFonte,
    'diagrama da jornada simulada no build',
    'flowchart LR',
  ],
  [
    jornadaSimuladaFonte,
    'diagrama da jornada contém simulador',
    'Simulador · one-shot · foro externo',
  ],
  [
    catalogo,
    'meta description da especificação do catálogo',
    'name="description" content="Especificação de produto do catálogo',
  ],
  [
    pedidos,
    'meta description da especificação de pedidos',
    'name="description" content="Especificação de produto de pedidos',
  ],
  [
    pagamentos,
    'meta description da especificação de pagamentos',
    'name="description" content="Especificação de produto de pagamentos',
  ],
  [
    glossario,
    'meta description do glossário',
    'name="description" content="Glossário da linguagem ubíqua',
  ],
  [ctaComponent, 'CTA acessível por título', 'aria-labelledby="dio-course-cta-title"'],
  [ctaComponent, 'CTA externo com rel seguro', 'rel="noopener noreferrer"'],
  [ctaComponent, 'CTA abre em nova aba', 'target="_blank"'],
  [coursesData, 'catálogo central de cursos', 'export const dioCourses'],
  [coursesData, 'mapa central de páginas', 'export const pageCourses'],
  [coursesData, 'UTM nos cursos DIO', 'utm_source=dio-reference-architecture'],
  // SEO: metadados, Open Graph, Twitter, canonical e structured data
  [
    abertura,
    'título SEO da home',
    'Plataforma de Referência: Arquitetura Evolutiva e System Design na Prática — DIO',
  ],
  [
    abertura,
    'canonical da home',
    'rel="canonical" href="https://thpoiani.github.io/dio-reference-architecture/"',
  ],
  [abertura, 'og:type da home', 'property="og:type" content="website"'],
  [
    abertura,
    'og:image absoluta',
    'property="og:image" content="https://thpoiani.github.io/dio-reference-architecture/img/og-default.png"',
  ],
  [abertura, 'twitter card', 'name="twitter:card" content="summary_large_image"'],
  [abertura, 'twitter title', 'name="twitter:title"'],
  [abertura, 'robots global', 'name="robots" content="index,follow'],
  [abertura, 'structured data Course', '"@type":"Course"'],
  [abertura, 'structured data ItemList', '"@type":"ItemList"'],
  [abertura, 'provider DIO no Course', '"name":"DIO"'],
  [edgeAvancado, 'og:type artigo', 'property="og:type" content="article"'],
  [edgeAvancado, 'structured data Article', '"@type":"Article"'],
  [edgeAvancado, 'structured data BreadcrumbList', '"@type":"BreadcrumbList"'],
  [edgeAvancado, 'headline do artigo', 'Edge — Avançado'],
  [
    edgeAvancado,
    'título SEO descritivo de Edge',
    'Edge — Avançado | Arquitetura Evolutiva e System Design na Prática',
  ],
  [edgeAvancado, 'sidebar mantém rótulo curto de Edge', '>Avançado</span></a>'],
  [networkingVisao, 'sidebar mantém rótulo curto de Networking', '>Visão geral</span></a>'],
  [metadataSwizzle, 'imagem social padrão', 'DEFAULT_IMAGE'],
  [robots, 'robots permite indexação', 'Allow: /'],
  [
    robots,
    'robots aponta para o sitemap',
    'Sitemap: https://thpoiani.github.io/dio-reference-architecture/sitemap.xml',
  ],
  [sitemap, 'sitemap contém edge avançado', '/edge/avancado'],
  [sitemap, 'sitemap contém networking', '/networking/visao-geral'],
  // Links antigos da DIO não podem voltar: /trilhas e /bootcamps respondem 404.
  [abertura, 'link válido de bootcamps da DIO', 'https://www.dio.me/bootcamp'],
];

// === Conteúdo esperado ===
for (const [source, label, needle] of expectedContent) {
  verifier.expect(source, label, needle);
}

// A ordem dos conceitos ajuda o roteiro da live: sinais e instrumentação antes
// de descer em trace, span e contexto.
verifier.check(
  observabilidadeConceitos.indexOf('Telemetry Signals') <
    observabilidadeConceitos.indexOf('Trace, span e contexto'),
  'conceitos: Telemetry Signals antes de Trace, span e contexto',
);
verifier.check(
  observabilidadeConceitos.indexOf('Instrumentação') <
    observabilidadeConceitos.indexOf('Trace, span e contexto'),
  'conceitos: Instrumentação antes de Trace, span e contexto',
);

verifier.forbid(
  observabilidadeVisao,
  'visão geral de observabilidade sem imagem do OpenObserve por enquanto',
  'golden-signals.png',
);
verifier.forbid(
  observabilidadeVisao,
  'visão geral de observabilidade focada no problema, sem decisões de OpenObserve',
  'OpenObserve',
);

// === CTAs de cursos DIO ===
// Asserções de CTA são conteúdo: precisam viver dentro de <article>, não na
// navegação ou no rodapé.
const expectedArticleContent = [
  [abertura, 'CTA na abertura', 'data-dio-course-cta="true"'],
  [abertura, 'CTA da abertura aponta DevOps', 'https://www.dio.me/curso-devops'],
  [edgeAvancado, 'CTA na página avançada de edge', 'data-dio-course-cta="true"'],
  [edgeAvancado, 'CTA de edge aponta Kubernetes', 'https://www.dio.me/curso-kubernetes'],
  [networkingVisao, 'CTA na visão geral de networking', 'data-dio-course-cta="true"'],
  [catalogo, 'CTA na especificação do catálogo', 'data-dio-course-cta="true"'],
  [catalogo, 'CTA da especificação aponta Node.js', 'https://www.dio.me/curso-node-js'],
];

for (const [source, label, needle] of expectedArticleContent) {
  verifier.expectInArticle(source, label, needle);
}

// Todo item do mapa de CTAs precisa existir no build, com o CTA renderizado e
// com os links externos correspondentes.
function buildFileForRoute(route) {
  if (route === '/') {
    return path.join(website, 'build', 'index.html');
  }
  return path.join(website, 'build', route.slice(1), 'index.html');
}

function articleOf(html) {
  const match = html.match(/<article[^>]*>([\s\S]*?)<\/article>/);
  return match?.[1] ?? '';
}

const ctaRoutes = Object.keys(pageCourses);
verifier.check(
  ctaRoutes.length >= 20,
  `mapa de CTAs: esperado pelo menos 20 rotas, encontrado ${ctaRoutes.length}`,
);

for (const [route, ids] of Object.entries(pageCourses)) {
  verifier.check(route.startsWith('/'), `rota de CTA normalizada: ${route}`);
  verifier.check(ids.length >= 1 && ids.length <= 3, `${route}: 1 a 3 cursos no CTA`);

  const file = buildFileForRoute(route);
  verifier.check(fs.existsSync(file), `${route}: página com CTA foi buildada`);

  if (fs.existsSync(file)) {
    const article = articleOf(fs.readFileSync(file, 'utf8'));
    verifier.check(article.includes('data-dio-course-cta="true"'), `${route}: CTA dentro do artigo`);

    for (const id of ids) {
      const course = dioCourses[id];
      verifier.check(Boolean(course), `${route}: curso ${id} existe no catálogo`);
      if (course) {
        const htmlHref = course.href.replaceAll('&', '&amp;');
        verifier.check(
          article.includes(`href="${htmlHref}"`),
          `${route}: link do curso ${id} dentro do artigo`,
        );
      }
    }
  }
}

// O catálogo é a fonte única dos CTAs: links sempre na DIO, com UTM e sem URLs antigas.
for (const [id, course] of Object.entries(dioCourses)) {
  verifier.check(
    course.href.startsWith('https://www.dio.me/'),
    `${id}: link de curso na DIO`,
  );
  const courseUrl = new URL(course.href);
  verifier.check(
    courseUrl.searchParams.get('utm_source') === 'dio-reference-architecture',
    `${id}: utm_source no link do curso`,
  );
  verifier.check(
    courseUrl.searchParams.get('utm_medium') === 'referral',
    `${id}: utm_medium no link do curso`,
  );
  verifier.check(
    courseUrl.searchParams.get('utm_campaign') === 'arquitetura-evolutiva-system-design',
    `${id}: utm_campaign no link do curso`,
  );
  verifier.check(
    ['Curso', 'Formação', 'Bootcamp'].includes(course.kind),
    `${id}: tipo de conteúdo reconhecido`,
  );
  verifier.check(
    Boolean(course.title) && Boolean(course.description),
    `${id}: título e descrição preenchidos`,
  );
  verifier.check(
    !course.href.endsWith('/trilhas') && !course.href.endsWith('/bootcamps'),
    `${id}: sem URL antiga da DIO`,
  );
}

// === Sidebar e metadados ===
// O rótulo do sidebar vem do roteiro, não do título da página. Sem esta
// guarda, um título SEO descritivo vaza para a navegação.
function* walkRoteiro(items) {
  for (const item of items) {
    if (item.items) {
      yield* walkRoteiro(item.items);
    } else {
      yield item;
    }
  }
}

const roteiroLeaves = [...walkRoteiro(roteiro)].filter(
  (item) => item.href && item.label,
);
verifier.check(
  roteiroLeaves.length >= 20,
  `roteiro: esperado pelo menos 20 páginas no sidebar, encontrado ${roteiroLeaves.length}`,
);

for (const item of roteiroLeaves) {
  const file = buildFileForRoute(item.href);
  verifier.check(fs.existsSync(file), `${item.href}: página do sidebar foi buildada`);
  if (!fs.existsSync(file)) continue;

  const html = fs.readFileSync(file, 'utf8');
  const active = html.match(/<a[^>]*aria-current="page"[^>]*>([\s\S]*?)<\/a>/)?.[1] ?? '';
  const label = active.replace(/<[^>]+>/g, '').trim();
  const currentCount = (html.match(/aria-current="page"/g) ?? []).length;

  verifier.check(
    currentCount === 1,
    `${item.href}: esperado um item ativo no sidebar, encontrado ${currentCount}`,
  );
  verifier.check(
    label === item.label,
    `${item.href}: sidebar esperado "${item.label}", encontrado "${label}"`,
  );
}

// Toda página indexável precisa de uma descrição própria, com tamanho útil e
// diferente do primeiro heading. Isso pega descrições automáticas como
// "Em 30 segundos" e kickers curtos.
function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const target = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkHtml(target, out);
    } else if (entry.name === 'index.html') {
      out.push(target);
    }
  }
  return out;
}

const builtPages = walkHtml(path.join(website, 'build'));
verifier.check(
  builtPages.length >= 40,
  `build: esperado pelo menos 40 páginas indexáveis, encontrado ${builtPages.length}`,
);

for (const file of builtPages) {
  const html = fs.readFileSync(file, 'utf8');
  if (html.includes('name="robots" content="noindex')) continue;

  const relative = path.relative(website, file);
  const description =
    html.match(/<meta[^>]*name="description" content="([^"]*)"/)?.[1] ?? '';
  const firstHeading =
    html.match(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/)?.[1]?.replace(/<[^>]+>/g, '').trim() ??
    '';

  verifier.check(
    description.length >= 50,
    `${relative}: meta description ausente ou com menos de 50 caracteres`,
  );
  verifier.check(
    description !== firstHeading,
    `${relative}: meta description repete o heading "${firstHeading}"`,
  );
}

// A imagem social precisa existir no build e manter o recorte 1200x630.
function pngDimensions(file) {
  try {
    const buffer = fs.readFileSync(file);
    if (buffer.toString('ascii', 1, 4) !== 'PNG') return null;
    return {
      width: buffer.readUInt32BE(16),
      height: buffer.readUInt32BE(20),
    };
  } catch {
    return null;
  }
}

const ogImage = pngDimensions(path.join(website, 'build', 'img', 'og-default.png'));
verifier.check(
  ogImage?.width === 1200 && ogImage?.height === 630,
  'og-default.png deve existir em build/img com 1200x630',
);
verifier.check(
  fs.existsSync(path.join(website, 'build', 'img', 'favicon.svg')),
  'favicon.svg deve existir no build',
);

// === SEO: metadados, JSON-LD, sitemap ===
// Um único artigo e um único breadcrumb por página, sem o breadcrumb de página
// única que o tema gerava por padrão.
for (const [page, label] of [
  [edgeAvancado, 'edge avançado'],
  [networkingVisao, 'networking visão geral'],
  [catalogo, 'especificação do catálogo'],
]) {
  const articles = (page.match(/"@type":"Article"/g) ?? []).length;
  const breadcrumbs = (page.match(/"@type":"BreadcrumbList"/g) ?? []).length;
  verifier.check(articles === 1, `${label}: exatamente um Article estruturado`);
  verifier.check(breadcrumbs === 1, `${label}: exatamente um BreadcrumbList`);
}

verifier.check(
  (abertura.match(/"@type":"BreadcrumbList"/g) ?? []).length === 0,
  'home: sem BreadcrumbList de página única',
);

for (const [page, label] of [
  [abertura, 'home'],
  [edgeAvancado, 'edge avançado'],
]) {
  verifier.check(
    (page.match(/property="og:image"/g) ?? []).length === 1,
    `${label}: uma única og:image`,
  );
  verifier.check(
    (page.match(/property="og:type"/g) ?? []).length === 1,
    `${label}: um único og:type`,
  );
}

// Toda página de conteúdo precisa de descrição, canonical e Open Graph básico.
for (const [page, label] of [
  [abertura, 'home'],
  [edgeAvancado, 'edge avançado'],
  [networkingVisao, 'networking visão geral'],
  [catalogo, 'especificação do catálogo'],
  [glossario, 'glossário'],
]) {
  verifier.check(page.includes('name="description"'), `${label}: meta description presente`);
  verifier.check(page.includes('rel="canonical"'), `${label}: canonical presente`);
  verifier.check(page.includes('property="og:title"'), `${label}: og:title presente`);
  verifier.check(page.includes('property="og:description"'), `${label}: og:description presente`);
}

// Os blocos JSON-LD precisam ser JSON válido e declarar o contexto schema.org.
for (const [page, label] of [
  [abertura, 'home'],
  [edgeAvancado, 'edge avançado'],
  [catalogo, 'especificação do catálogo'],
]) {
  const blocks = [
    ...page.matchAll(
      /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
    ),
  ];
  verifier.check(blocks.length > 0, `${label}: possui JSON-LD`);
  for (const [, json] of blocks) {
    let parsed;
    try {
      parsed = JSON.parse(json);
    } catch {
      parsed = null;
    }
    verifier.check(Boolean(parsed), `${label}: JSON-LD é JSON válido`);
    verifier.check(
      parsed?.['@context'] === 'https://schema.org',
      `${label}: JSON-LD declara schema.org`,
    );
  }
}

// Toda rota com CTA também precisa estar no sitemap.
const siteRoot = 'https://thpoiani.github.io/dio-reference-architecture';
for (const route of Object.keys(pageCourses)) {
  const loc = route === '/' ? `${siteRoot}/` : `${siteRoot}${route}`;
  verifier.check(sitemap.includes(`<loc>${loc}</loc>`), `sitemap contém ${route}`);
}

verifier.forbid(glossario, 'glossário sem CTA de curso', 'data-dio-course-cta');
verifier.forbid(contexto, 'contexto sem resumo de 30 segundos', 'Em 30 segundos');
verifier.forbid(
  comunicacaoFundamentos,
  'comunicação sem resumo de 30 segundos',
  'Em 30 segundos',
);
verifier.forbid(
  comunicacaoFundamentos,
  'comunicação não deve chamar um estilo único de erro',
  'O erro comum é usar um só estilo',
);
verifier.forbid(
  comunicacaoFundamentos,
  'comunicação não deve ter a seção Comando x evento',
  'Comando x evento',
);
verifier.forbid(oQueEAdr, 'ADR sem resumo de 30 segundos', 'Em 30 segundos');
verifier.forbid(
  catalogoImplementado,
  'catálogo sem título C4 Container',
  'C4 Container',
);
verifier.forbid(
  pedidosImplementados,
  'pedidos sem título C4 Container',
  'C4 Container',
);
verifier.forbid(
  pagamentosImplementado,
  'pagamentos sem título C4 Container',
  'C4 Container',
);
verifier.forbid(
  jornadaSimulada,
  'jornada simulada sem título C4 Container',
  'C4 Container',
);
verifier.forbid(
  padroesArquitetura,
  'padrões sem resumo de 30 segundos',
  'Em 30 segundos',
);
verifier.forbid(padroesArquitetura, 'padrões sem C4 Model', 'C4 Model');
verifier.forbid(padroesArquitetura, 'padrões sem CQRS', 'CQRS');
for (const [page, label] of [
  [catalogo, 'especificação do catálogo'],
  [pedidos, 'especificação de pedidos'],
  [pagamentos, 'especificação de pagamentos'],
]) {
  verifier.forbid(
    page,
    `${label}: descrição não pode ser o heading "Em 30 segundos"`,
    'name="description" content="Em 30 segundos"',
  );
}
verifier.forbid(
  glossario,
  'glossário: descrição não pode ser o kicker',
  'name="description" content="termos derivados',
);
verifier.forbid(
  abertura,
  'título SEO genérico da home não pode voltar',
  'Abertura | Arquitetura Evolutiva e System Design na Prática',
);
verifier.forbid(
  edgeAvancado,
  'título descritivo não pode vazar para o sidebar',
  '>Edge — Avançado</span></a>',
);
for (const forbidden of ['dio.me/trilhas', 'dio.me/bootcamps']) {
  verifier.forbid(abertura, 'link morto da DIO', forbidden);
}
verifier.forbid(
  abertura,
  'abertura não pode dizer que a borda não existe',
  'borda de rede e observabilidade ainda não estão implementados',
);
verifier.forbid(
  abertura,
  'abertura não pode voltar a validar no catálogo',
  'valida a referência no catálogo',
);

// Um único item de navegação deve representar a página atual. Categorias
// ancestrais podem aparecer expandidas/ativas, mas não podem criar um segundo
// aria-current="page" para a mesma rota.
for (const [page, label] of [
  [catalogo, 'catálogo'],
  [pedidos, 'pedidos'],
  [pagamentos, 'pagamentos'],
  [glossario, 'glossário'],
]) {
  const current = (page.match(/aria-current="page"/g) ?? []).length;
  verifier.check(
    current === 1,
    `${label}: esperado um único item ativo no sidebar, encontrado ${current}`,
  );
}

verifier.forbid(abertura, 'abertura sem sumário lateral', 'theme-doc-toc');
verifier.forbid(
  catalogoImplementado,
  'página de catálogo sem sumário lateral',
  'theme-doc-toc',
);
verifier.forbid(glossario, 'glossário sem sumário lateral', 'theme-doc-toc');

// Cada termo do glossário pertence a um domínio e traz sua definição.
for (const [term, domain, definition] of [
  ['Produto', 'Catálogo', 'A oferta que a empresa disponibiliza'],
  ['Categoria', 'Catálogo', 'O agrupamento que organiza produtos'],
  ['Produto relacionado', 'Catálogo', 'Outro produto conectado a um produto'],
  ['Produto criado', 'Catálogo', 'O evento que anuncia a inclusão de um produto'],
  ['Produto atualizado', 'Catálogo', 'O evento que anuncia a mudança em um produto da oferta'],
  ['Relacionamento alterado', 'Catálogo', 'O evento que anuncia a mudança em um produto relacionado'],
  ['Evento de produto', 'Catálogo', 'Fato do catálogo anunciado sem exigir consulta prévia'],
  ['Pedido', 'Pedidos', 'A intenção de compra que percorre'],
  ['Projeção de Produto', 'Pedidos', 'Cópia local e somente leitura'],
  ['Ciclo de vida do pedido', 'Pedidos', 'O caminho que a intenção de compra percorre'],
  ['Criado', 'Pedidos', 'Estado em que a intenção de compra é registrada'],
  ['Validado', 'Pedidos', 'Estado em que a projeção local confirma o que foi pedido'],
  ['Concluído', 'Pedidos', 'Estado em que o ciclo termina'],
  ['Cancelado', 'Pedidos', 'Estado em que a intenção deixa de seguir'],
  ['Pedido criado', 'Pedidos', 'O evento que anuncia o registro da intenção de compra'],
  ['Pagamento', 'Pagamentos', 'O resultado reconhecido da cobrança'],
  ['Resultado do provedor', 'Pagamentos', 'A confirmação ou falha da cobrança'],
  ['Pagamento aprovado', 'Pagamentos', 'O evento que anuncia a confirmação da cobrança'],
  ['Pagamento falhado', 'Pagamentos', 'O evento que anuncia a falha da cobrança'],
  ['Evento', 'Catálogo, pedidos e pagamentos', 'Um fato que já aconteceu'],
  ['Comando', 'Catálogo, pedidos e pagamentos', 'Solicitação dirigida a um contexto'],
]) {
  verifier.expect(
    glossario,
    `termo ${term} com domínio e definição`,
    `<td>${term}</td><td>${domain}</td><td>${definition}`,
  );
}

// Guardas contra vazamento de decisões ainda não tomadas. Nas especificações
// de produto o Kafka é comunicação assíncrona exigida pelo produto; os demais
// nomes só viram decisão nos ADRs de domínio. A página do catálogo implementado
// descreve o que existe agora, sem tecnologias reservadas aos outros contextos.
for (const [pages, terms, label] of [
  [
    [componentes],
    ['Neo4j', 'Spring Boot', 'FastAPI', 'MySQL', 'Kafka'],
    'nenhuma escolha técnica de domínio antecipada',
  ],
  [
    [catalogoImplementado],
    ['Spring Boot', 'FastAPI', 'MySQL', 'Caddy', 'Kong', 'Backstage'],
    'nenhuma decisão futura apresentada como implementada',
  ],
  [
    [catalogo, pedidos, pagamentos],
    ['Neo4j', 'Spring Boot', 'FastAPI', 'MySQL'],
    'nenhuma escolha técnica antecipada na especificação',
  ],
]) {
  for (const page of pages) {
    for (const forbidden of terms) {
      verifier.forbid(page, label, forbidden);
    }
  }
}

// O glossário é linguagem de domínio: não apresenta estruturas ainda não escritas
// nem tecnologia como se fossem termos do produto.
for (const forbidden of [
  'agregado',
  'repositório',
  'Docker Compose',
  'Neo4j',
  'NestJS',
  'Spring Boot',
  'FastAPI',
  'MySQL',
  'Liquibase',
]) {
  verifier.forbid(glossario, 'nenhum termo de implementação no glossário', forbidden);
}

// A abertura descreve o estado atual: os três domínios já podem ser observados.
// As frases antigas, que deixavam domínios fora do laboratório, não podem voltar.
for (const forbidden of [
  'Pedidos e pagamentos ainda não têm serviço implementado',
  'O contexto Pagamentos ainda não tem serviço implementado',
  'Pagamentos ainda não está implementado',
  'pagamentos ainda não está implementado',
  'pagamentos, borda de rede e observabilidade ainda não estão implementados',
]) {
  verifier.forbid(
    abertura,
    'abertura não deve dizer que um domínio implementado ainda não existe',
    forbidden,
  );
}

// O catálogo implementado descreve o contrato gRPC que ainda expõe, mas pedidos
// deixou de consumi-lo. Nenhuma das duas frases antigas pode voltar.
verifier.forbid(
  catalogoImplementado,
  'catálogo implementado não deve dizer que nenhum pedido consome o contrato',
  'nenhum pedido o chama nesta etapa',
);

// A projeção implementada substituiu frases que descreviam a validação gRPC
// como caminho atual. Cada assertiva positiva tem o guarda da frase antiga.
for (const [pagina, rotulo] of [
  [pedidos, 'especificação de pedidos'],
  [pedidosImplementados, 'pedidos implementados'],
  [catalogoImplementado, 'catálogo implementado'],
]) {
  for (const forbidden of [
    'confirma a referência no catálogo por gRPC unário',
    'precisa validar a intenção no catálogo',
    'contrato gRPC consumido por pedidos',
    'A projeção de Produtos em pedidos continua fora de escopo',
    'a validação continua por gRPC no catálogo',
    'o pedido precisa confirmar no catálogo que o que foi pedido',
    'quando o catálogo confirma o que foi pedido',
  ]) {
    verifier.forbid(
      pagina,
      `${rotulo} não deve descrever a validação gRPC como caminho atual`,
      forbidden,
    );
  }
}

// As páginas de catálogo e pedidos descrevem apenas o que existe. Nomes de
// componentes futuros podem aparecer na seção explicitamente negativa, mas
// nunca como algo em execução ou como modernização realizada.
for (const forbidden of [
  'Não há serviço de pagamentos',
  'pagamentos continua sem serviço implementado',
  'Pagamentos segue sem serviço implementado',
  'pagamentos ainda não tem serviço implementado',
  'serviço de pagamentos em execução',
  'integradas a pagamentos',
  'autenticação implementada',
  'Kubernetes em execução',
  'OpenTelemetry em execução',
  'agente de IA já em execução',
  'modernização executada',
  'Pagamentos em execução',
  'Kubernetes implementado',
]) {
  for (const [page, label] of [
    [catalogoImplementado, 'catálogo implementado'],
    [pedidosImplementados, 'pedidos implementados'],
  ]) {
    verifier.forbid(
      page,
      `nenhuma afirmação obsoleta ou decisão futura apresentada como implementada em ${label}`,
      forbidden,
    );
  }
}

for (const forbidden of [
  'CDC em execução',
  'Debezium em execução',
  'integração com pedidos implementada',
  'consumo de eventos implementado',
  'borda de rede em execução',
  'autenticação implementada',
  'Kubernetes em execução',
  'OpenTelemetry em execução',
  'agente de IA em execução',
  'regras financeiras complexas implementadas',
  'pagamento-criado consumido',
]) {
  verifier.forbid(
    pagamentosImplementado,
    'pagamentos implementado não deve antecipar decisões futuras',
    forbidden,
  );
}

for (const forbidden of [
  'Há CDC executado.',
  'Há integração real com provedor.',
  'Pagamentos consome <code>pedido-criado</code>.',
  'O simulador é um contexto delimitado.',
  'O simulador publica portas no host.',
  'laboratório é certificado PCI',
  'laboratório emite certificados',
  'A projeção de Produtos em pedidos continua fora de escopo',
  'A validação no catálogo continua por gRPC',
  'envia o Resultado do provedor ao webhook',
  'Borda de rede em execução.',
  'Autenticação implementada.',
  'Kubernetes em execução.',
  'OpenTelemetry em execução.',
  'Agente de IA em execução.',
]) {
  verifier.forbid(
    jornadaSimulada,
    'a jornada simulada não deve transformar verificação em arquitetura alvo',
    forbidden,
  );
}

// Live 2: o CDC está implementado, mas só a seção de analytics pode afirmar
// isso como estado atual. As páginas anteriores continuam descrevendo a
// ausência de CDC no caminho de pagamentos.
for (const forbidden of [
  'Kafka do desenho ainda não carrega mudanças de banco',
  'CDC ausente',
  'Não há CDC executado',
]) {
  verifier.forbid(
    abertura,
    'abertura não deve negar o caminho de dados implementado na Live 2',
    forbidden,
  );
}

for (const [page, label] of [
  [catalogoImplementado, 'catálogo implementado'],
  [pedidosImplementados, 'pedidos implementados'],
  [pagamentosImplementado, 'pagamentos implementado'],
  [jornadaSimulada, 'jornada simulada'],
]) {
  for (const forbidden of ['CDC implementado', 'CDC em execução']) {
    verifier.forbid(
      page,
      `${label} não deve antecipar o CDC da Live 2`,
      forbidden,
    );
  }
}

verifier.check(
  !fs.existsSync(path.join(website, 'build', 'fundamentos', 'adrs', 'index.html')),
  'página separada de ADRs não deve existir',
);
verifier.check(
  !fs.existsSync(path.join(website, 'build', 'adr')),
  'páginas de ADR não devem ser geradas no site',
);
for (const file of fs.readdirSync(path.join(website, 'build'), { recursive: true })) {
  if (typeof file !== 'string' || !file.endsWith('.html')) continue;
  const html = fs.readFileSync(path.join(website, 'build', file), 'utf8');
  verifier.check(
    !html.includes('href="/dio-reference-architecture/adr/') && !html.includes('href="/adr/'),
    `${file}: link de ADR não deve apontar para o site`,
  );
}

verifier.finish(
  'Build verificado: abertura, motivação, cronograma, fundamentos, arquitetura inicial, networking, edge, analytics, observabilidade, SRE, ADRs 0001 a 0027, especificações, glossário e referências presentes.',
);
