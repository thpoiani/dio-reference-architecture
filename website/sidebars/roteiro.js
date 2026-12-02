// Fonte única do roteiro exibido no sidebar.
// `sidebars.js` usa docId (plugin do curso); `sidebars-referencia.js` usa href
// porque ADRs, especificações e glossário são plugins de docs separados.

const roteiro = [
  {
    label: '1. Plataforma de referência',
    items: [
      { docId: 'plataforma/abertura', label: 'Abertura', href: '/' },
      { docId: 'plataforma/contexto', label: 'Contexto', href: '/contexto' },
      { docId: 'plataforma/componentes', label: 'Componentes', href: '/componentes' },
    ],
  },
  {
    label: '2. Fundamentos',
    items: [
      {
        docId: 'fundamentos/o-que-e-adr',
        label: 'O que é um ADR',
        href: '/fundamentos/o-que-e-adr',
      },
      {
        docId: 'fundamentos/padroes-de-arquitetura',
        label: 'Padrões de arquitetura',
        href: '/fundamentos/padroes-de-arquitetura',
      },
      {
        docId: 'fundamentos/comunicacao-entre-servicos',
        label: 'Comunicação entre serviços',
        href: '/fundamentos/comunicacao-entre-servicos',
      },
      { docId: 'fundamentos/adrs', label: 'ADRs', href: '/fundamentos/adrs' },
      {
        label: 'Especificações de produto',
        href: '/especificacoes/catalogo',
      },
      { label: 'Glossário', href: '/glossario' },
    ],
  },
  {
    label: '3. Arquitetura inicial',
    items: [
      {
        docId: 'arquitetura-inicial/visao-geral',
        label: 'Visão geral',
        href: '/arquitetura-inicial/visao-geral',
      },
      {
        docId: 'arquitetura-inicial/catalogo',
        label: 'Catálogo',
        href: '/arquitetura-inicial/catalogo',
      },
      {
        docId: 'arquitetura-inicial/pedidos',
        label: 'Pedidos',
        href: '/arquitetura-inicial/pedidos',
      },
      {
        docId: 'arquitetura-inicial/pagamentos',
        label: 'Pagamentos',
        href: '/arquitetura-inicial/pagamentos',
      },
      {
        docId: 'arquitetura-inicial/jornada-simulada',
        label: 'Jornada simulada',
        href: '/arquitetura-inicial/jornada-simulada',
      },
    ],
  },
  {
    label: '4. Networking',
    className: 'sidebar-live-1',
    items: [
      {
        docId: 'networking/visao-geral',
        label: 'Visão geral',
        href: '/networking/visao-geral',
      },
      {
        docId: 'networking/estado-atual',
        label: 'Estado atual',
        href: '/networking/estado-atual',
      },
      {
        docId: 'networking/conceitos',
        label: 'Conceitos',
        href: '/networking/conceitos',
      },
      { docId: 'networking/opcoes', label: 'Opções', href: '/networking/opcoes' },
      {
        docId: 'networking/seguranca',
        label: 'Segurança',
        href: '/networking/seguranca',
      },
      { docId: 'networking/decisao', label: 'Decisão', href: '/networking/decisao' },
      {
        docId: 'networking/implementacao',
        label: 'Implementação',
        href: '/networking/implementacao',
      },
      { docId: 'networking/avancado', label: 'Avançado', href: '/networking/avancado' },
    ],
  },
];

module.exports = { roteiro };
