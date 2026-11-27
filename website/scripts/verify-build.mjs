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
  [slides, 'página de slides', 'Slides'],
];

for (const [source, label, needle] of expectedContent) {
  verifier.expect(source, label, needle);
}

verifier.finish(
  'Build verificado: abertura com título, camadas de leitura, topologia C4, referências e caminho dos slides presentes.',
);
