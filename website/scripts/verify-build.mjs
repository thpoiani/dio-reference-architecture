import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const build = path.join(root, 'build');
const failures = [];

async function readBuiltPage(file) {
  try {
    return await readFile(path.join(build, file), 'utf8');
  } catch {
    failures.push(`página ausente no build: ${file}`);
    return '';
  }
}

const abertura = await readBuiltPage('index.html');
const slides = await readBuiltPage(path.join('slides', 'index.html'));

const expectedContent = [
  ['idioma pt-BR no HTML', 'lang="pt-BR"'],
  [
    'título completo da série',
    'Arquitetura Evolutiva e System Design na Prática: Como projetar, proteger e observar uma plataforma SaaS com arquitetura agnóstica e Inteligência Artificial',
  ],
  ['resumo de 30 segundos', 'Em 30 segundos'],
  ['fundamento recolhível', '<details'],
  ['topologia alvo em notação C4', 'C4 Context'],
  ['referência DIO', 'dio.me'],
  ['referência AWS Well-Architected', 'Well-Architected'],
  ['referência CNCF', 'landscape.cncf.io'],
  ['referência Martin Fowler', 'martinfowler.com'],
  ['referência Mark Richards', 'developertoarchitect.com'],
];

for (const [label, needle] of expectedContent) {
  if (!abertura.includes(needle)) {
    failures.push(`${label} ausente na abertura: ${needle}`);
  }
}

if (slides && !slides.includes('Slides')) {
  failures.push('página de slides sem conteúdo');
}

if (failures.length > 0) {
  console.error(failures.map((failure) => `- ${failure}`).join('\n'));
  process.exit(1);
}

console.log(
  'Build verificado: abertura com título, camadas de leitura, topologia C4, referências e caminho dos slides presentes.',
);
