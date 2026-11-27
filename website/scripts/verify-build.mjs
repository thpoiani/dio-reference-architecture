import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createVerifier } from './verify-helpers.mjs';

const website = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const verifier = createVerifier();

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

const expectedContent = [
  [abertura, 'idioma pt-BR no HTML', 'lang="pt-BR"'],
  [
    abertura,
    'título completo da série na abertura',
    'Arquitetura Evolutiva e System Design na Prática: Como projetar, proteger e observar uma plataforma SaaS com arquitetura agnóstica e Inteligência Artificial',
  ],
  [abertura, 'resumo de 30 segundos na abertura', 'Em 30 segundos'],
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
];

for (const [source, label, needle] of expectedContent) {
  verifier.expect(source, label, needle);
}

// Guarda contra o vazamento das escolhas já previstas na topologia alvo.
for (const forbidden of ['Neo4j', 'Spring Boot', 'FastAPI', 'MySQL', 'Kafka']) {
  verifier.forbid(componentes, 'nenhuma escolha técnica de domínio antecipada', forbidden);
}

verifier.finish(
  'Build verificado: abertura com título, camadas de leitura, topologia C4, referências, contexto, componentes e caminho dos slides presentes.',
);
