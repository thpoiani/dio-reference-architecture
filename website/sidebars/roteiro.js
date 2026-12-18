// Fonte única do roteiro exibido no sidebar.
// `sidebars.js` usa docId (plugin do curso); `sidebars-referencia.js` usa href
// porque ADRs, especificações e glossário são plugins de docs separados.

const roteiro = [
  {
    label: '1. Plataforma de referência',
    items: [
      { docId: 'plataforma/abertura', label: 'Abertura', href: '/' },
      { docId: 'plataforma/motivacao', label: 'Motivação', href: '/motivacao' },
      { docId: 'plataforma/cronograma', label: 'Cronograma', href: '/cronograma' },
      { docId: 'plataforma/contexto', label: 'Contexto', href: '/contexto' },
      { docId: 'plataforma/componentes', label: 'Componentes', href: '/componentes' },
    ],
  },
  {
    label: '2. Fundamentos',
    items: [
      {
        docId: 'fundamentos/visao-geral',
        label: 'Visão geral',
        href: '/fundamentos',
      },
      {
        docId: 'fundamentos/architecture-decision-record',
        label: 'Architecture Decision Record',
        href: '/fundamentos/architecture-decision-record',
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
      {
        label: 'Especificações de produto',
        items: [
          {
            label: 'Catálogo',
            href: '/fundamentos/especificacoes/catalogo',
          },
          {
            label: 'Pedidos',
            href: '/fundamentos/especificacoes/pedidos',
          },
          {
            label: 'Pagamentos',
            href: '/fundamentos/especificacoes/pagamentos',
          },
        ],
      },
      { label: 'Glossário', href: '/fundamentos/glossario' },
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
  {
    label: '5. Edge',
    className: 'sidebar-live-1',
    items: [
      {
        docId: 'edge/visao-geral',
        label: 'Visão geral',
        href: '/edge/visao-geral',
      },
      {
        docId: 'edge/estado-atual',
        label: 'Estado atual',
        href: '/edge/estado-atual',
      },
      {
        docId: 'edge/conceitos',
        label: 'Conceitos',
        href: '/edge/conceitos',
      },
      {
        docId: 'edge/arquitetura',
        label: 'Arquitetura',
        href: '/edge/arquitetura',
      },
      {
        docId: 'edge/seguranca',
        label: 'Segurança',
        href: '/edge/seguranca',
      },
      {
        docId: 'edge/governanca-de-api',
        label: 'Governança de API',
        href: '/edge/governanca-de-api',
      },
      {
        docId: 'edge/decisao',
        label: 'Decisão',
        href: '/edge/decisao',
      },
      {
        docId: 'edge/implementacao',
        label: 'Implementação',
        href: '/edge/implementacao',
      },
      {
        docId: 'edge/operacao',
        label: 'Operação',
        href: '/edge/operacao',
      },
      {
        docId: 'edge/avancado',
        label: 'Avançado',
        href: '/edge/avancado',
      },
    ],
  },
  {
    label: '6. Dados e Analytics',
    className: 'sidebar-live-2',
    items: [
      {
        docId: 'analytics/visao-geral',
        label: 'Visão geral',
        href: '/analytics/visao-geral',
      },
      {
        docId: 'analytics/estado-atual',
        label: 'Estado atual',
        href: '/analytics/estado-atual',
      },
      {
        docId: 'analytics/conceitos',
        label: 'Conceitos',
        href: '/analytics/conceitos',
      },
      {
        docId: 'analytics/arquitetura',
        label: 'Arquitetura',
        href: '/analytics/arquitetura',
      },
      {
        docId: 'analytics/decisao',
        label: 'Decisão',
        href: '/analytics/decisao',
      },
      {
        docId: 'analytics/implementacao',
        label: 'Implementação',
        href: '/analytics/implementacao',
      },
      {
        docId: 'analytics/operacao-governanca',
        label: 'Operação e governança',
        href: '/analytics/operacao-governanca',
      },
      {
        docId: 'analytics/avancado',
        label: 'Avançado',
        href: '/analytics/avancado',
      },
    ],
  },
  {
    label: '7. Observabilidade',
    className: 'sidebar-live-3',
    items: [
      {
        docId: 'observabilidade/visao-geral',
        label: 'Visão geral',
        href: '/observabilidade/visao-geral',
      },
      {
        docId: 'observabilidade/estado-atual',
        label: 'Estado atual',
        href: '/observabilidade/estado-atual',
      },
      {
        docId: 'observabilidade/conceitos',
        label: 'Conceitos',
        href: '/observabilidade/conceitos',
      },
      {
        docId: 'observabilidade/arquitetura',
        label: 'Arquitetura',
        href: '/observabilidade/arquitetura',
      },
      {
        docId: 'observabilidade/instrumentacao',
        label: 'Instrumentação',
        href: '/observabilidade/instrumentacao',
      },
      {
        docId: 'observabilidade/implementacao',
        label: 'Implementação',
        href: '/observabilidade/implementacao',
      },
      {
        docId: 'observabilidade/operacao',
        label: 'Operação',
        href: '/observabilidade/operacao',
      },
      {
        docId: 'observabilidade/agentes-ia',
        label: 'Agentes de IA',
        href: '/observabilidade/agentes-ia',
      },
      {
        docId: 'observabilidade/avancado',
        label: 'Avançado',
        href: '/observabilidade/avancado',
      },
    ],
  },
  {
    label: '8. SRE',
    className: 'sidebar-live-3',
    items: [
      {
        docId: 'sre/visao-geral',
        label: 'Visão geral',
        href: '/sre/visao-geral',
      },
      {
        docId: 'sre/slo-sli',
        label: 'SLO, SLI e error budget',
        href: '/sre/slo-sli',
      },
      {
        docId: 'sre/incidentes-e-oncall',
        label: 'Incidentes e on-call',
        href: '/sre/incidentes-e-oncall',
      },
      {
        docId: 'sre/rca-e-postmortem',
        label: 'RCA e postmortem',
        href: '/sre/rca-e-postmortem',
      },
      {
        docId: 'sre/dora-e-operacao',
        label: 'DORA e operação',
        href: '/sre/dora-e-operacao',
      },
      {
        docId: 'sre/itsm-e-agentes',
        label: 'ITSM e agentes',
        href: '/sre/itsm-e-agentes',
      },
    ],
  },
];

module.exports = { roteiro };
