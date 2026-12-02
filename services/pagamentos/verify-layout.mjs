import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const falhas = [];
const check = (condicao, mensagem) => {
  if (!condicao) {
    falhas.push(mensagem);
  }
};

const runtime = 'FROM gcr.io/distroless/python3-debian13:nonroot';
const interpretador = 'COPY --from=build /usr/local/bin/python3.14 /usr/local/bin/python3.14';
const stdlib = 'COPY --from=build /usr/local/lib/python3.14 /usr/local/lib/python3.14';

for (const relativo of [
  'services/pagamentos/Dockerfile',
  'services/pagamentos/verify/Dockerfile',
  'services/pagamentos/verify-cdc/Dockerfile',
  'services/pagamentos/verify-eventos/Dockerfile',
]) {
  const dockerfile = readFileSync(path.join(raiz, relativo), 'utf8');
  check(
    dockerfile.split(runtime).length === 2,
    `${relativo} deve ter um único runtime distroless Python (ADR-0007)`,
  );
  check(dockerfile.includes(interpretador), `${relativo} não copia o interpretador 3.14`);
  check(dockerfile.includes(stdlib), `${relativo} não copia a stdlib do Python 3.14`);
  check(
    !/^FROM python:3\.14-slim$/m.test(dockerfile),
    `${relativo} não pode usar python:3.14-slim como runtime final`,
  );
  const etapaFinal = dockerfile.split(runtime)[1] ?? '';
  check(
    !/^\s*RUN pip install/m.test(etapaFinal),
    `${relativo} não pode instalar pacotes no runtime distroless`,
  );
  check(
    etapaFinal.includes('ENTRYPOINT []'),
    `${relativo} deve zerar o entrypoint do distroless antes do CMD`,
  );
}

const compose = readFileSync(path.join(raiz, 'services/pagamentos/compose.yaml'), 'utf8');
check(
  compose.includes('test: ["CMD", "python", "healthcheck.py"]'),
  'o healthcheck de pagamentos deve usar o interpretador, sem shell',
);

const pacoteRaiz = JSON.parse(readFileSync(path.join(raiz, 'package.json'), 'utf8'));
check(
  pacoteRaiz.scripts.test?.includes('verify:pagamentos-layout'),
  'npm test na raiz deve executar a verificação das imagens Python',
);

const workflow = path.join(raiz, '.github', 'workflows', 'pagamentos.yml');
check(existsSync(workflow), 'CI de pagamentos não existe');
if (existsSync(workflow)) {
  const texto = readFileSync(workflow, 'utf8');
  check(
    texto.includes('node services/pagamentos/verify-layout.mjs'),
    'CI de pagamentos não executa o guarda das imagens Python',
  );
}

if (falhas.length > 0) {
  for (const falha of falhas) {
    console.error(`- ${falha}`);
  }
  process.exitCode = 1;
} else {
  console.log(
    'Imagens Python verificadas: runtime distroless nonroot, interpretador 3.14 copiado do build e healthcheck sem shell.',
  );
}
