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
  path.join(website, 'sidebars-referencia.js'),
  path.join(website, 'sidebars-product.js'),
  path.join(website, 'sidebars-glossary.js'),
  path.join(website, 'sidebars'),
  path.join(website, 'plugins'),
  path.join(website, '..', 'docs', 'adr'),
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
const slides = await verifier.read(
  path.join(website, 'build', 'slides', 'index.html'),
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
const adr = await verifier.read(
  path.join(website, 'build', 'adr', '0001', 'index.html'),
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
const adrCatalogo = await verifier.read(
  path.join(website, 'build', 'adr', '0002', 'index.html'),
  website,
);
const adrPedidos = await verifier.read(
  path.join(website, 'build', 'adr', '0003', 'index.html'),
  website,
);
const adrPagamentos = await verifier.read(
  path.join(website, 'build', 'adr', '0004', 'index.html'),
  website,
);
const adrCasosDeUso = await verifier.read(
  path.join(website, 'build', 'adr', '0005', 'index.html'),
  website,
);
const adrCloudEvents = await verifier.read(
  path.join(website, 'build', 'adr', '0006', 'index.html'),
  website,
);
const adrDistroless = await verifier.read(
  path.join(website, 'build', 'adr', '0007', 'index.html'),
  website,
);
const adrTestes = await verifier.read(
  path.join(website, 'build', 'adr', '0008', 'index.html'),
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
  ['flowchart LR', 'C4 Container — pedidos implementado', 'POST /pedidos'],
  'diagrama de pedidos implementado no build',
  website,
);
const adrPedidosCasosDeUso = await verifier.read(
  path.join(website, 'build', 'adr', '0009', 'index.html'),
  website,
);
const adrPedidosContrato = await verifier.read(
  path.join(website, 'build', 'adr', '0010', 'index.html'),
  website,
);
const adrPedidosPersistencia = await verifier.read(
  path.join(website, 'build', 'adr', '0011', 'index.html'),
  website,
);
const adrPedidosAntiCorrupcao = await verifier.read(
  path.join(website, 'build', 'adr', '0012', 'index.html'),
  website,
);
const adrPedidosEventos = await verifier.read(
  path.join(website, 'build', 'adr', '0013', 'index.html'),
  website,
);
const adrPedidosTestes = await verifier.read(
  path.join(website, 'build', 'adr', '0014', 'index.html'),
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
const adrPagamentosCamadas = await verifier.read(
  path.join(website, 'build', 'adr', '0015', 'index.html'),
  website,
);
const adrPagamentosContrato = await verifier.read(
  path.join(website, 'build', 'adr', '0016', 'index.html'),
  website,
);
const adrPagamentosPersistencia = await verifier.read(
  path.join(website, 'build', 'adr', '0017', 'index.html'),
  website,
);
const adrPagamentosEventos = await verifier.read(
  path.join(website, 'build', 'adr', '0018', 'index.html'),
  website,
);
const adrAutorizacao = await verifier.read(
  path.join(website, 'build', 'adr', '0019', 'index.html'),
  website,
);
const adrProjecao = await verifier.read(
  path.join(website, 'build', 'adr', '0020', 'index.html'),
  website,
);
const adrSegmentacao = await verifier.read(
  path.join(website, 'build', 'adr', '0021', 'index.html'),
  website,
);
const adrBorda = await verifier.read(
  path.join(website, 'build', 'adr', '0022', 'index.html'),
  website,
);
const adrAnalytics = await verifier.read(
  path.join(website, 'build', 'adr', '0023', 'index.html'),
  website,
);
const adrIngestao = await verifier.read(
  path.join(website, 'build', 'adr', '0024', 'index.html'),
  website,
);
const adrAnalyticsRede = await verifier.read(
  path.join(website, 'build', 'adr', '0025', 'index.html'),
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
const observabilidadeBorda = await verifier.read(
  path.join(website, 'build', 'observabilidade', 'borda-e-dependencias', 'index.html'),
  website,
);
const observabilidadeOperacao = await verifier.read(
  path.join(website, 'build', 'observabilidade', 'operacao', 'index.html'),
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
const adrObservabilidade = await verifier.read(
  path.join(website, 'build', 'adr', '0026', 'index.html'),
  website,
);
const adrSre = await verifier.read(
  path.join(website, 'build', 'adr', '0027', 'index.html'),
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
const adrIndex = await verifier.read(
  path.join(website, 'build', 'fundamentos', 'adrs', 'index.html'),
  website,
);
const oQueEAdr = await verifier.read(
  path.join(website, 'build', 'fundamentos', 'o-que-e-adr', 'index.html'),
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
  [adrSegmentacao, 'ADR-0021 publicado', 'ADR-0021'],
  [adrSegmentacao, 'ADR-0021 aceito', 'accepted'],
  [adrSegmentacao, 'ADR-0021 segmentação', 'Segmentação de rede e zonas de confiança'],
  [adrSegmentacao, 'ADR-0021 OWASP', 'OWASP'],
  [adrSegmentacao, 'ADR-0021 CDE', 'CDE'],
  [adrBorda, 'ADR-0022 publicado', 'ADR-0022'],
  [adrBorda, 'ADR-0022 aceito', 'accepted'],
  [adrBorda, 'ADR-0022 borda', 'Borda de entrada, DNS, TLS e controles de segurança'],
  [adrBorda, 'ADR-0022 Coraza', 'Coraza'],
  [adrBorda, 'ADR-0022 Kong', 'Kong'],
  [adrBorda, 'ADR-0022 aponta a Live 1', 'discussão da Live 1'],
  [adrAnalytics, 'ADR-0023 publicado', 'ADR-0023'],
  [adrAnalytics, 'ADR-0023 aceito', 'accepted'],
  [adrAnalytics, 'ADR-0023 lakehouse', 'lakehouse'],
  [adrAnalytics, 'ADR-0023 Polaris', 'Polaris'],
  [adrAnalytics, 'ADR-0023 Trino', 'Trino'],
  [adrAnalytics, 'ADR-0023 Great Expectations', 'Great Expectations'],
  [adrIngestao, 'ADR-0024 publicado', 'ADR-0024'],
  [adrIngestao, 'ADR-0024 aceito', 'accepted'],
  [adrIngestao, 'ADR-0024 binlog', 'binlog'],
  [adrIngestao, 'ADR-0024 CloudEvents', 'CloudEvents'],
  [adrIngestao, 'ADR-0024 sem CDC do Postgres', 'PostgreSQL de pagamentos fora do CDC'],
  [adrIngestao, 'ADR-0024 soft delete', '__deleted'],
  [adrAnalyticsRede, 'ADR-0025 publicado', 'ADR-0025'],
  [adrAnalyticsRede, 'ADR-0025 aceito', 'accepted'],
  [adrAnalyticsRede, 'ADR-0025 rede', 'dados-analytics'],
  [adrAnalyticsRede, 'ADR-0025 sem porta de dados', 'Nenhuma porta de dados no host'],
  [adrAnalyticsRede, 'ADR-0025 PII sintética', 'PII sintética'],
  [networkingVisao, 'Networking visão geral', 'Networking — Visão geral'],
  [networkingSeguranca, 'Networking segurança', 'Break-glass'],
  [networkingSeguranca, 'Networking egress', 'Egress e exfiltração'],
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
  [edgeImplementacao, 'Edge implementação smoke da borda', 'verify-borda'],
  [edgeImplementacao, 'Edge implementação 429', 'Retry-After'],
  [edgeAvancado, 'Edge avançado WAF tuning', 'WAF tuning'],
  [edgeAvancado, 'Edge avançado Traefik', 'Traefik'],
  [edgeAvancado, 'Edge avançado Coraza', 'Coraza'],
  [analyticsVisao, 'Analytics visão geral', 'Dados e Analytics — Visão geral'],
  [analyticsVisao, 'Analytics visão geral CDC', 'CDC'],
  [analyticsVisao, 'Analytics visão geral lakehouse', 'lakehouse'],
  [analyticsVisao, 'Analytics visão geral near-real-time', 'near-real-time'],
  [analyticsEstado, 'Analytics estado atual', 'Dados e Analytics — Estado atual'],
  [analyticsEstado, 'Analytics estado atual volume', '461'],
  [analyticsEstado, 'Analytics estado atual pagamento', '181'],
  [analyticsEstado, 'Analytics estado atual sem pagamento', '280'],
  [analyticsConceitos, 'Analytics conceitos Iceberg', 'Iceberg'],
  [analyticsConceitos, 'Analytics conceitos Polaris', 'Polaris'],
  [analyticsConceitos, 'Analytics conceitos Trino', 'Trino'],
  [analyticsArquitetura, 'Analytics arquitetura rede', 'dados-analytics'],
  [analyticsArquitetura, 'Analytics arquitetura rede admin', 'admin'],
  [analyticsArquitetura, 'Analytics arquitetura Connect', 'Kafka Connect'],
  [analyticsDecisao, 'Analytics decisão ADR-0023', 'ADR-0023'],
  [analyticsDecisao, 'Analytics decisão ADR-0024', 'ADR-0024'],
  [analyticsDecisao, 'Analytics decisão ADR-0025', 'ADR-0025'],
  [analyticsImplementacao, 'Analytics implementação verify', 'verify:analytics'],
  [analyticsImplementacao, 'Analytics implementação demo', 'demo:dados'],
  [analyticsImplementacao, 'Analytics implementação frescor', 'prova:frescor'],
  [analyticsImplementacao, 'Analytics implementação narrativa', 'A narrativa da execução'],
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
  [analyticsAvancado, 'Analytics avançado FinOps', 'FinOps'],
  [analyticsAvancado, 'Analytics avançado Kubeflow', 'Kubeflow'],
  [observabilidadeVisao, 'Observabilidade visão geral', 'Observabilidade — Visão geral'],
  [observabilidadeVisao, 'Observabilidade trace distribuído', 'trace distribuído'],
  [observabilidadeVisao, 'Observabilidade OpenObserve', 'OpenObserve'],
  [observabilidadeVisao, 'Observabilidade imagem Golden Signals', 'Dashboard Golden Signals do OpenObserve'],
  [observabilidadeEstado, 'Observabilidade estado atual', 'Observabilidade — Estado atual'],
  [observabilidadeConceitos, 'Observabilidade spans', 'span'],
  [observabilidadeConceitos, 'Observabilidade sampling', 'Amostragem'],
  [observabilidadeArquitetura, 'Observabilidade arquitetura collector', 'otel-collector'],
  [observabilidadeArquitetura, 'Observabilidade arquitetura Fluent Bit', 'Fluent Bit'],
  [observabilidadeInstrumentacao, 'Observabilidade NestJS', 'NestJS 12'],
  [observabilidadeInstrumentacao, 'Observabilidade Java agent', 'opentelemetry-javaagent'],
  [observabilidadeInstrumentacao, 'Observabilidade FastAPI', 'opentelemetry-instrument'],
  [observabilidadeBorda, 'Observabilidade Caddy', 'tracing'],
  [observabilidadeBorda, 'Observabilidade Kong', 'opentelemetry'],
  [observabilidadeBorda, 'Observabilidade provedor', 'provedor'],
  [observabilidadeOperacao, 'Observabilidade operação', 'verify:observability'],
  [observabilidadeOperacao, 'Observabilidade dashboards', 'Golden Signals'],
  [observabilidadeOperacao, 'Observabilidade imagem Trace Explorer', 'Dashboard Trace Explorer do OpenObserve'],
  [observabilidadeOperacao, 'Observabilidade imagem Edge', 'Dashboard Edge e Provedor do OpenObserve'],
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
  [adrObservabilidade, 'ADR-0026 publicado', 'ADR-0026'],
  [adrObservabilidade, 'ADR-0026 aceito', 'accepted'],
  [adrObservabilidade, 'ADR-0026 OpenTelemetry', 'OpenTelemetry'],
  [adrSre, 'ADR-0027 publicado', 'ADR-0027'],
  [adrSre, 'ADR-0027 aceito', 'accepted'],
  [adrSre, 'ADR-0027 SLO', 'SLO'],
  [adrIndex, 'índice ADR inclui 0021', '0021'],
  [adrIndex, 'índice ADR inclui 0022', '0022'],
  [adrIndex, 'índice ADR inclui 0023', '0023'],
  [adrIndex, 'índice ADR inclui 0024', '0024'],
  [adrIndex, 'índice ADR inclui 0025', '0025'],
  [adrIndex, 'índice ADR inclui 0026', '0026'],
  [adrIndex, 'índice ADR inclui 0027', '0027'],
  [oQueEAdr, 'fundamento ADR', 'Architecture Decision Record'],
  [catalogo, 'sidebar em especificações de produto', 'theme-doc-sidebar'],
  [glossario, 'sidebar no glossário', 'theme-doc-sidebar'],
  [adr, 'sidebar nos ADRs', 'theme-doc-sidebar'],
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
    'título completo da série na abertura',
    'Arquitetura Evolutiva e System Design na Prática: Como projetar, proteger e observar uma plataforma SaaS com arquitetura agnóstica e Inteligência Artificial',
  ],
  [abertura, 'resumo de 30 segundos na abertura', 'Em 30 segundos'],
  [abertura, 'abertura usa projeção local', 'valida a referência pela projeção local'],
  [
    abertura,
    'abertura descreve a borda como implementada',
    'a borda de rede e o caminho de dados já estão implementados',
  ],
  [
    abertura,
    'abertura descreve o caminho de dados como implementado',
    'A Live 2 adiciona o caminho analítico',
  ],
  [
    abertura,
    'nota da topologia alvo da abertura',
    'a aresta de validação síncrona no diagrama representa a topologia alvo',
  ],
  [abertura, 'sidebar do curso', 'theme-doc-sidebar'],
  [abertura, 'fundamento recolhível na abertura', '<details'],
  [abertura, 'topologia alvo em notação C4 na abertura', 'C4 Context'],
  [abertura, 'referência DIO na abertura', 'dio.me'],
  [abertura, 'referência AWS Well-Architected na abertura', 'Well-Architected'],
  [abertura, 'referência CNCF na abertura', 'landscape.cncf.io'],
  [abertura, 'referência Martin Fowler na abertura', 'martinfowler.com'],
  [abertura, 'referência Mark Richards na abertura', 'developertoarchitect.com'],
  [
    abertura,
    'link da abertura para a página de contexto',
    'href="/dio-reference-architecture/contexto"',
  ],
  [
    abertura,
    'link da abertura para o catálogo implementado',
    'href="/dio-reference-architecture/arquitetura-inicial/catalogo"',
  ],
  [slides, 'página de slides', 'Slides'],
  [contexto, 'página de contexto', 'Contexto da plataforma'],
  [contexto, 'tema Arquitetura Evolutiva', 'Arquitetura Evolutiva'],
  [contexto, 'tema System Design', 'System Design'],
  [contexto, 'tema Arquitetura de Referência', 'Arquitetura de Referência'],
  [contexto, 'tema Observabilidade', 'Observabilidade'],
  [contexto, 'tema SRE', 'SRE'],
  [contexto, 'evolução como conteúdo', 'evolução é o conteúdo'],
  [
    contexto,
    'agnosticidade como decisão de produto',
    'Agnosticidade é decisão de produto',
  ],
  [contexto, 'agnosticidade em relação a nuvem e fornecedores', 'nuvem e fornecedores'],
  [contexto, 'IA como tema de observabilidade e operação', 'tema de observabilidade e operação'],
  [
    contexto,
    'nenhuma implementação de IA prometida nesta etapa',
    'nenhum agente é implementado nesta etapa',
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
    'href="/dio-reference-architecture/adr/0001"',
  ],
  [adr, 'ADR-0001 publicado', 'ADR-0001'],
  [adr, 'papel dos componentes', 'Papel dos componentes no SaaS'],
  [
    adr,
    'motivo de produto do ADR linkado à página anterior',
    'href="/dio-reference-architecture/componentes">necessidade de produto dos três componentes',
  ],
  [
    adr,
    'papel do catálogo',
    'expõe e mantém conhecimento de produtos',
  ],
  [
    adr,
    'papel dos pedidos',
    'coordena o ciclo de vida do pedido',
  ],
  [
    adr,
    'papel dos pagamentos',
    'reconcilia o resultado do provedor',
  ],
  [adr, 'fronteira do catálogo', 'Catálogo não coordena a compra'],
  [
    adr,
    'outra fronteira do catálogo',
    'não guarda estado de pedido',
  ],
  [
    adr,
    'fronteira dos pedidos',
    'Pedidos não guarda o conhecimento de produtos',
  ],
  [
    adr,
    'outra fronteira dos pedidos',
    'não reconcilia o resultado do provedor',
  ],
  [
    adr,
    'fronteira dos pagamentos',
    'Pagamentos não decide se o pedido é válido',
  ],
  [
    adr,
    'outra fronteira dos pagamentos',
    'não substitui o catálogo como fonte do que é oferecido',
  ],
  [adr, 'colaboração em termos de papel', 'Colaboração por papel'],
  [
    adr,
    'colaboração sem sintaxe de contrato ou tecnologia',
    'sem definir sintaxe de contrato, eventos ou tecnologias',
  ],
  [adr, 'linguagem ubíqua', 'linguagem ubíqua'],
  [adr, 'termo Produto no contexto Catálogo', 'Produto — contexto Catálogo'],
  [adr, 'termo Pedido no contexto Pedidos', 'Pedido — contexto Pedidos'],
  [adr, 'termo Pagamento no contexto Pagamentos', 'Pagamento — contexto Pagamentos'],
  [
    adr,
    'decisões técnicas reservadas',
    'Decisões técnicas detalhadas de stack, contrato, evento e persistência ficam explicitamente reservadas para os ADRs de domínio',
  ],
  [adr, 'nenhum componente implementado', 'Nenhum componente é implementado'],
  [
    componentes,
    'link da necessidade dos componentes para a especificação do catálogo',
    'href="/dio-reference-architecture/fundamentos/especificacoes/catalogo"',
  ],
  [
    catalogo,
    'especificação de produto do catálogo',
    'Especificação de produto — catálogo',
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
    'Especificação de produto — pedidos',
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
    'href="/dio-reference-architecture/adr/0020"',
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
    'Especificação de produto — pagamentos',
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
    'href="/dio-reference-architecture/adr/0002"',
  ],
  [adrCatalogo, 'ADR-0002 publicado', 'ADR-0002'],
  [
    adrCatalogo,
    'título das decisões técnicas do catálogo',
    'Decisões técnicas do catálogo',
  ],
  [
    adrCatalogo,
    'origem na especificação de produto',
    'href="/dio-reference-architecture/fundamentos/especificacoes/catalogo">especificação de produto do catálogo',
  ],
  [adrCatalogo, 'Node.js com NestJS', 'Node.js com NestJS'],
  [
    adrCatalogo,
    'Neo4j como resposta ao relacionamento',
    'persiste em Neo4j',
  ],
  [
    adrCatalogo,
    'motivo de Node.js com NestJS',
    'sem exigir a mesma linguagem dos outros domínios',
  ],
  [
    adrCatalogo,
    'justificativa do grafo',
    'o grafo mantém o relacionamento como parte do modelo',
  ],
  [
    adrCatalogo,
    'REST como decisão de consulta',
    'consulta de produtos é exposta em REST',
  ],
  [
    adrCatalogo,
    'gRPC como decisão de validação',
    'validação para pedidos é exposta em gRPC como chamada unária de validação',
  ],
  [
    adrCatalogo,
    'Kafka como decisão de eventos',
    'eventos de produto são publicados no Kafka',
  ],
  [adrCatalogo, 'JSON como formato base', 'JSON como formato base'],
  [
    adrCatalogo,
    'Avro como discussão futura',
    'Avro com registro de schemas fica como discussão futura',
  ],
  [adrCatalogo, 'alternativa de banco relacional', 'Banco relacional'],
  [
    adrCatalogo,
    'motivo da rejeição do banco relacional',
    'não adotado porque as consultas de relacionamento',
  ],
  [
    adrCatalogo,
    'alternativa de formato de evento com motivo',
    '<strong>Outro formato de evento:</strong> Avro com registro de schemas não foi adotado agora porque o laboratório prioriza legibilidade e baixo atrito',
  ],
  [
    adrCatalogo,
    'Liquibase como mecanismo único de migração',
    'Liquibase é o mecanismo único de migração',
  ],
  [
    adrCatalogo,
    'extensão Neo4j mantida pela comunidade',
    'extensão mantida pela comunidade',
  ],
  [
    adrCatalogo,
    'imagem com a extensão instalada',
    'a imagem do banco precisa incluir essa extensão',
  ],
  [
    adrCatalogo,
    'padrão de domínio adotado',
    'Domain-Driven Design tático',
  ],
  [
    adrCatalogo,
    'sem biblioteca de domínio compartilhada',
    'sem biblioteca de domínio compartilhada',
  ],
  [
    adrCatalogo,
    'nenhum artefato criado',
    'Nenhum código, contrato versionado, migração aplicada ou infraestrutura é criado',
  ],
  [
    pedidos,
    'link da especificação de pedidos para o ADR-0003',
    'href="/dio-reference-architecture/adr/0003"',
  ],
  [adrPedidos, 'ADR-0003 publicado', 'ADR-0003'],
  [
    adrPedidos,
    'título das decisões técnicas de pedidos',
    'Decisões técnicas de pedidos',
  ],
  [
    adrPedidos,
    'origem na especificação de produto',
    'href="/dio-reference-architecture/fundamentos/especificacoes/pedidos">especificação de produto de pedidos',
  ],
  [adrPedidos, 'Java 21 com Spring Boot', 'Java 21 com Spring Boot'],
  [adrPedidos, 'MySQL como persistência', 'persiste em MySQL'],
  [
    adrPedidos,
    'justificativa do ciclo de vida',
    'O ciclo de vida do pedido é sequencial',
  ],
  [
    adrPedidos,
    'contrato REST de criação',
    'A criação de pedido é exposta em REST por <code>POST /pedidos</code>',
  ],
  [
    adrPedidos,
    'contrato REST de consulta',
    'a consulta é exposta em REST por <code>GET /pedidos/{id}</code>, com o estado atual do ciclo de vida',
  ],
  [
    adrPedidos,
    'chamada gRPC unary ao catálogo',
    'A chamada é gRPC unary ao catálogo',
  ],
  [
    adrPedidos,
    'validação síncrona e camada anti-corrupção',
    'usada como validação síncrona e camada anti-corrupção',
  ],
  [adrPedidos, 'prazo explícito', 'O prazo é de 2 segundos'],
  [
    adrPedidos,
    'códigos de status explícitos',
    'OK, NOT_FOUND, FAILED_PRECONDITION e UNAVAILABLE',
  ],
  [
    adrPedidos,
    'evento de pedido criado no Kafka',
    'O evento pedido criado é publicado no Kafka',
  ],
  [adrPedidos, 'JSON como formato base', 'JSON como formato base'],
  [
    adrPedidos,
    'alternativa de banco de documentos com motivo',
    '<strong>Banco de documentos:</strong> não adotado porque as transições do ciclo de vida',
  ],
  [
    adrPedidos,
    'alternativa de validação assíncrona com motivo',
    '<strong>Validação assíncrona por evento:</strong> não adotada porque o pedido precisa da resposta do catálogo',
  ],
  [
    adrPedidos,
    'padrão de domínio adotado',
    'Domain-Driven Design tático',
  ],
  [
    adrPedidos,
    'sem biblioteca de domínio compartilhada',
    'sem biblioteca de domínio compartilhada',
  ],
  [
    adrPedidos,
    'nenhum artefato criado',
    'Nenhum código, contrato versionado, migração aplicada ou infraestrutura é criado',
  ],
  [
    adrPedidos,
    'efeito do prazo na disponibilidade do catálogo',
    'O prazo de 2 segundos faz da disponibilidade da validação no catálogo parte do contrato entre os dois contextos',
  ],
  [
    pagamentos,
    'link da especificação de pagamentos para o ADR-0004',
    'href="/dio-reference-architecture/adr/0004"',
  ],
  [adrPagamentos, 'ADR-0004 publicado', 'ADR-0004'],
  [
    adrPagamentos,
    'título das decisões técnicas de pagamentos',
    'Decisões técnicas de pagamentos',
  ],
  [
    adrPagamentos,
    'origem na especificação de produto',
    'href="/dio-reference-architecture/fundamentos/especificacoes/pagamentos">especificação de produto de pagamentos',
  ],
  [
    adrPagamentos,
    'Python com FastAPI e webhook simulado',
    'Python com FastAPI e webhook simulado',
  ],
  [
    adrPagamentos,
    'motivo do Python com FastAPI e do webhook simulado',
    'A necessidade é receber e reconhecer a confirmação ou a falha da cobrança sem depender de um provedor real; FastAPI mantém esse ponto de entrada pequeno e direto',
  ],
  [
    adrPagamentos,
    'eventos publicados no Kafka em JSON',
    '<strong>Pagamento aprovado</strong> e <strong>Pagamento falhado</strong> são publicados no Kafka com JSON como formato base',
  ],
  [
    adrPagamentos,
    'conteúdo dos eventos',
    'Cada evento carrega o identificador do pedido e o resultado reconhecido',
  ],
  [
    adrPagamentos,
    'escopo didático sem regras financeiras complexas',
    'Regras financeiras complexas ficam fora de escopo por decisão didática',
  ],
  [
    adrPagamentos,
    'alternativa de linguagem diferente com motivo',
    '<strong>Linguagem diferente:</strong> não adotada porque o laboratório não precisa adotar a estrutura dos outros serviços',
  ],
  [
    adrPagamentos,
    'alternativa de integração real com motivo',
    '<strong>Integração real com provedor:</strong> não adotada porque o laboratório precisa de um resultado controlável e repetível',
  ],
  [
    adrPagamentos,
    'padrão de domínio adotado',
    'Domain-Driven Design tático',
  ],
  [
    adrPagamentos,
    'sem biblioteca de domínio compartilhada',
    'sem biblioteca de domínio compartilhada',
  ],
  [
    adrPagamentos,
    'nenhum artefato criado',
    'Nenhum código, contrato versionado, migração aplicada ou infraestrutura é criado',
  ],
  [
    adrPagamentos,
    'efeito do webhook simulado no laboratório',
    'O webhook simulado torna a forma do resultado do provedor parte do laboratório',
  ],
  [adrCasosDeUso, 'ADR-0005 publicado', 'Casos de uso e DTOs no catálogo'],
  [
    adrCasosDeUso,
    'casos de uso independentes de HTTP',
    'Cada operação didática de escrita é um caso de uso com',
  ],
  [adrCloudEvents, 'ADR-0006 publicado', 'CloudEvents e nomenclatura de tópicos'],
  [
    adrCloudEvents,
    'tópico do catálogo',
    'dio.catalogo.produto.v1',
  ],
  [adrDistroless, 'ADR-0007 publicado', 'Imagens distroless dos runtimes'],
  [
    adrDistroless,
    'runtime Node distroless nonroot',
    'gcr.io/distroless/nodejs26-debian13:nonroot',
  ],
  [
    adrDistroless,
    'runtime Java distroless nonroot',
    'gcr.io/distroless/java21-debian13:nonroot',
  ],
  [
    adrDistroless,
    'runtime Python distroless nonroot',
    'gcr.io/distroless/python3-debian13:nonroot',
  ],
  [
    adrDistroless,
    'Python 3.14 preservado na imagem distroless',
    'copia o interpretador 3.14, <code>libpython3.14</code> e a stdlib',
  ],
  [adrTestes, 'ADR-0008 publicado', 'Estratégia de testes do catálogo'],
  [
    adrTestes,
    'seams acordados',
    'testados por <code>Input</code>/<code>Output</code> com fakes em memória',
  ],
  [
    abertura,
    'link da abertura para o glossário',
    'href="/dio-reference-architecture/fundamentos/glossario"',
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
    'href="/dio-reference-architecture/fundamentos/especificacoes/catalogo">Especificação de produto — catálogo',
  ],
  [
    glossario,
    'origem nos pedidos',
    'href="/dio-reference-architecture/fundamentos/especificacoes/pedidos">Especificação de produto — pedidos',
  ],
  [
    glossario,
    'origem nos pagamentos',
    'href="/dio-reference-architecture/fundamentos/especificacoes/pagamentos">Especificação de produto — pagamentos',
  ],
  [
    glossario,
    'origem no ADR-0001',
    'href="/dio-reference-architecture/adr/0001">ADR-0001 — Papel dos componentes no SaaS',
  ],
  [
    glossario,
    'origem no ADR-0002',
    'href="/dio-reference-architecture/adr/0002">ADR-0002 — Decisões técnicas do catálogo',
  ],
  [
    glossario,
    'origem no ADR-0003',
    'href="/dio-reference-architecture/adr/0003">ADR-0003 — Decisões técnicas de pedidos',
  ],
  [
    glossario,
    'origem no ADR-0004',
    'href="/dio-reference-architecture/adr/0004">ADR-0004 — Decisões técnicas de pagamentos',
  ],
  [
    catalogoImplementado,
    'página do catálogo implementado em notação C4',
    'C4 Container',
  ],
  [
    catalogoImplementado,
    'resumo de 30 segundos do catálogo implementado',
    'Em 30 segundos',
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
    'href="/dio-reference-architecture/adr/0002"',
  ],
  [
    catalogoImplementado,
    'origem no ADR-0005',
    'href="/dio-reference-architecture/adr/0005"',
  ],
  [
    catalogoImplementado,
    'origem no ADR-0006',
    'href="/dio-reference-architecture/adr/0006"',
  ],
  [
    catalogoImplementado,
    'origem no ADR-0007',
    'href="/dio-reference-architecture/adr/0007"',
  ],
  [
    catalogoImplementado,
    'origem no ADR-0008',
    'href="/dio-reference-architecture/adr/0008"',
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
    abertura,
    'link da abertura para a página de pedidos implementados',
    'href="/dio-reference-architecture/arquitetura-inicial/pedidos"',
  ],
  [
    abertura,
    'link da abertura para a página de pagamentos implementados',
    'href="/dio-reference-architecture/arquitetura-inicial/pagamentos"',
  ],
  [
    pedidosImplementados,
    'página de pedidos implementados em notação C4',
    'C4 Container',
  ],
  [
    pedidosImplementados,
    'resumo de 30 segundos de pedidos implementados',
    'Em 30 segundos',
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
    'http://localhost:8083/pedidos',
  ],
  [
    pedidosImplementados,
    'link de pedidos implementados para pagamentos implementados',
    'href="/dio-reference-architecture/arquitetura-inicial/pagamentos"',
  ],
  [
    pedidosImplementados,
    'origem no ADR-0003',
    'href="/dio-reference-architecture/adr/0003"',
  ],
  [
    pedidosImplementados,
    'origem no ADR-0009',
    'href="/dio-reference-architecture/adr/0009"',
  ],
  [
    pedidosImplementados,
    'origem no ADR-0010',
    'href="/dio-reference-architecture/adr/0010"',
  ],
  [
    pedidosImplementados,
    'origem no ADR-0011',
    'href="/dio-reference-architecture/adr/0011"',
  ],
  [
    pedidosImplementados,
    'origem no ADR-0012',
    'href="/dio-reference-architecture/adr/0012"',
  ],
  [
    pedidosImplementados,
    'origem no ADR-0013',
    'href="/dio-reference-architecture/adr/0013"',
  ],
  [
    pedidosImplementados,
    'origem no ADR-0014',
    'href="/dio-reference-architecture/adr/0014"',
  ],
  [
    pedidosImplementados,
    'origem no ADR-0019',
    'href="/dio-reference-architecture/adr/0019"',
  ],
  [
    pedidosImplementados,
    'origem no ADR-0020',
    'href="/dio-reference-architecture/adr/0020"',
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
  [adrPedidosCasosDeUso, 'ADR-0009 publicado', 'ADR-0009'],
  [adrPedidosCasosDeUso, 'camadas e Java 21 no ADR-0009', 'Java 21 de propósito'],
  [adrPedidosContrato, 'ADR-0010 publicado', 'ADR-0010'],
  [adrPedidosContrato, 'contrato REST no ADR-0010', 'POST /pedidos'],
  [adrPedidosPersistencia, 'ADR-0011 publicado', 'ADR-0011'],
  [adrPedidosPersistencia, 'migração única no ADR-0011', 'Liquibase 5.0.4'],
  [adrPedidosAntiCorrupcao, 'ADR-0012 publicado', 'ADR-0012'],
  [adrPedidosAntiCorrupcao, 'porta de validação no ADR-0012', 'ReferenciaValidator'],
  [adrPedidosEventos, 'ADR-0013 publicado', 'ADR-0013'],
  [adrPedidosEventos, 'tópico de pedidos no ADR-0013', 'dio.pedidos.v1'],
  [adrPedidosTestes, 'ADR-0014 publicado', 'ADR-0014'],
  [adrPedidosTestes, 'runtime fixado no ADR-0014', 'java.version=21'],
  [
    pagamentosImplementado,
    'página de pagamentos implementados em notação C4',
    'C4 Container',
  ],
  [
    pagamentosImplementado,
    'resumo de 30 segundos de pagamentos implementados',
    'Em 30 segundos',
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
    'href="/dio-reference-architecture/adr/0004"',
  ],
  [
    pagamentosImplementado,
    'origem no ADR-0015',
    'href="/dio-reference-architecture/adr/0015"',
  ],
  [
    pagamentosImplementado,
    'origem no ADR-0016',
    'href="/dio-reference-architecture/adr/0016"',
  ],
  [
    pagamentosImplementado,
    'origem no ADR-0017',
    'href="/dio-reference-architecture/adr/0017"',
  ],
  [
    pagamentosImplementado,
    'origem no ADR-0018',
    'href="/dio-reference-architecture/adr/0018"',
  ],
  [
    pagamentosImplementado,
    'origem no ADR-0019',
    'href="/dio-reference-architecture/adr/0019"',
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
  [adrPagamentosCamadas, 'ADR-0015 publicado', 'ADR-0015'],
  [
    adrPagamentosCamadas,
    'camadas e DDD tático no ADR-0015',
    'Casos de uso independentes de framework',
  ],
  [adrPagamentosContrato, 'ADR-0016 publicado', 'ADR-0016'],
  [
    adrPagamentosContrato,
    'contrato do webhook no ADR-0016',
    'POST /webhooks/pagamentos',
  ],
  [adrPagamentosPersistencia, 'ADR-0017 publicado', 'ADR-0017'],
  [
    adrPagamentosPersistencia,
    'preparação para CDC no ADR-0017',
    'wal_level=logical',
  ],
  [adrPagamentosEventos, 'ADR-0018 publicado', 'ADR-0018'],
  [
    adrPagamentosEventos,
    'runtime fixado no ADR-0018',
    '3.14',
  ],
  [adrAutorizacao, 'ADR-0019 publicado', 'ADR-0019'],
  [
    adrAutorizacao,
    'comando de autorização no ADR-0019',
    'AutorizarPagamento',
  ],
  [
    adrAutorizacao,
    'fronteira PCI no ADR-0019',
    'O laboratório continua sem certificados reais',
  ],
  [
    adrAutorizacao,
    'contradições registradas no ADR-0019',
    'Contradiz o ADR-0004',
  ],
  [adrProjecao, 'ADR-0020 publicado', 'ADR-0020'],
  [
    adrProjecao,
    'projeção local no ADR-0020',
    'Projeção local substitui a chamada gRPC de validação',
  ],
  [
    adrProjecao,
    'contradições registradas no ADR-0020',
    'Contradiz o ADR-0001',
  ],
  [
    abertura,
    'link da abertura para a jornada simulada',
    'href="/dio-reference-architecture/arquitetura-inicial/jornada-simulada"',
  ],
  [
    abertura,
    'origem no ADR-0019 na abertura',
    'href="/dio-reference-architecture/adr/0019"',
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
  [jornadaSimulada, 'título C4 da jornada simulada', 'C4 Container — jornada simulada'],
  [jornadaSimulada, 'resumo de 30 segundos na jornada simulada', 'Em 30 segundos'],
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
  [jornadaSimulada, 'origem no ADR-0001', 'href="/dio-reference-architecture/adr/0001"'],
  [jornadaSimulada, 'origem no ADR-0004', 'href="/dio-reference-architecture/adr/0004"'],
  [jornadaSimulada, 'origem no ADR-0012', 'href="/dio-reference-architecture/adr/0012"'],
  [jornadaSimulada, 'origem no ADR-0013', 'href="/dio-reference-architecture/adr/0013"'],
  [jornadaSimulada, 'origem no ADR-0018', 'href="/dio-reference-architecture/adr/0018"'],
  [jornadaSimulada, 'origem no ADR-0019', 'href="/dio-reference-architecture/adr/0019"'],
  [jornadaSimulada, 'origem no ADR-0020', 'href="/dio-reference-architecture/adr/0020"'],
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
    'aguarda o fato no tópico e a propagação para a projeção de pedidos',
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
  // SEO: metadados, Open Graph, Twitter, canonical e structured data
  [
    abertura,
    'título SEO da home',
    'Curso de Arquitetura Evolutiva e System Design na Prática — DIO',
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
  [slides, 'slides marcados como noindex', 'noindex'],
];

// === Conteúdo esperado ===
for (const [source, label, needle] of expectedContent) {
  verifier.expect(source, label, needle);
}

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
        verifier.check(
          article.includes(`href="${course.href}"`),
          `${route}: link do curso ${id} dentro do artigo`,
        );
      }
    }
  }
}

// O catálogo é a fonte única dos CTAs: links sempre na DIO e sem URLs antigas.
for (const [id, course] of Object.entries(dioCourses)) {
  verifier.check(
    course.href.startsWith('https://www.dio.me/'),
    `${id}: link de curso na DIO`,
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
verifier.forbid(slides, 'slides sem CTA de curso', 'data-dio-course-cta');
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
verifier.forbid(
  adrBorda,
  'ADR-0022 não pode chamar a borda de Live 2',
  'discussão da Live 2',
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
  ['Contexto delimitado', 'Catálogo, pedidos e pagamentos', 'Fronteira explícita de responsabilidade'],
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
    [componentes, adr],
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

// Cada ADR de domínio não antecipa as decisões dos outros contextos.
for (const forbidden of ['MySQL', 'Spring Boot', 'FastAPI', 'webhook']) {
  verifier.forbid(adrCatalogo, 'nenhuma decisão de outro domínio antecipada', forbidden);
}
for (const forbidden of [
  'Neo4j',
  'NestJS',
  'Node.js',
  'Liquibase',
  'FastAPI',
  'webhook',
  'modelo de grafo',
]) {
  verifier.forbid(adrPedidos, 'nenhuma decisão de outro domínio antecipada', forbidden);
}
for (const forbidden of [
  'Neo4j',
  'Node.js',
  'NestJS',
  'Liquibase',
  'modelo de grafo',
  'MySQL',
  'Java 21',
  'Spring Boot',
  'REST',
  'gRPC',
  'camada anti-corrupção',
]) {
  verifier.forbid(adrPagamentos, 'nenhuma decisão de outro domínio antecipada', forbidden);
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

verifier.finish(
  'Build verificado: abertura, fundamentos, arquitetura inicial, networking, edge, analytics, observabilidade, SRE, ADRs 0001 a 0027, especificações, glossário, referências e slides presentes.',
);
