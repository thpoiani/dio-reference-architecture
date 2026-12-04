import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const falhas = [];
const check = (condicao, mensagem) => {
  if (!condicao) {
    falhas.push(mensagem);
  }
};

const proibidos = [
  'GrpcReferenciaValidator',
  'ResultadoValidacaoMapper',
  'CATALOGO_GRPC_TARGET',
  'catalogo.grpc.target',
  'catalogo.validacao.v1',
  'ValidacaoCatalogo',
  'proto/validacao.proto',
  'pedidos-indisponivel',
  'PEDIDOS_INDISPONIVEL_URL',
  'eclipse-temurin:21-jre-alpine',
];

function arquivos(diretorio) {
  return readdirSync(diretorio, { withFileTypes: true }).flatMap((entrada) => {
    const absoluto = path.join(diretorio, entrada.name);
    if (entrada.isDirectory()) {
      if (['target', 'node_modules'].includes(entrada.name)) {
        return [];
      }
      return arquivos(absoluto);
    }
    return entrada.isFile() ? [absoluto] : [];
  });
}

const diretorioPedidos = path.join(raiz, 'services', 'pedidos');
for (const arquivo of arquivos(diretorioPedidos)) {
  const relativo = path.relative(raiz, arquivo);
  // O próprio guarda carrega os termos proibidos como texto de verificação.
  if (relativo === 'services/pedidos/verify-layout.mjs') {
    continue;
  }
  const fonte = readFileSync(arquivo, 'utf8');
  for (const termo of proibidos) {
    check(!fonte.includes(termo), `${relativo} ainda contém ${termo}`);
  }
}

check(
  !existsSync(path.join(diretorioPedidos, 'proto', 'validacao.proto')),
  'o contrato de validação copiado em pedidos deve ser removido',
);

const obrigatorios = [
  'services/pedidos/src/main/java/io/dio/pedidos/domain/ProdutoProjetado.java',
  'services/pedidos/src/main/java/io/dio/pedidos/domain/ProdutoProjetadoRepository.java',
  'services/pedidos/src/main/java/io/dio/pedidos/domain/ProjecaoReferenciaValidator.java',
  'services/pedidos/src/main/java/io/dio/pedidos/infra/persistence/JdbcProdutoProjetadoRepository.java',
  'services/pedidos/src/main/java/io/dio/pedidos/domain/AplicadorProjecaoProduto.java',
  'services/pedidos/src/main/java/io/dio/pedidos/infra/mensageria/ConsumidorEventosProduto.java',
  'services/pedidos/src/main/java/io/dio/pedidos/infra/mensageria/EventoProdutoCloudEventsMapper.java',
  'services/pedidos/verify-projecao/verificar.mjs',
];
for (const relativo of obrigatorios) {
  check(existsSync(path.join(raiz, relativo)), `${relativo} não existe`);
}

const changelog = readFileSync(path.join(diretorioPedidos, 'liquibase', 'changelog.yaml'), 'utf8');
check(changelog.includes('produto_projetado'), 'a migração da projeção não existe');

const aplicacao = readFileSync(path.join(diretorioPedidos, 'src', 'main', 'resources', 'application.yaml'), 'utf8');
check(
  aplicacao.includes('dio.catalogo.produto.v1'),
  'a configuração não assina o tópico dos fatos de produto',
);
check(aplicacao.includes('group-id:'), 'o consumidor da projeção não tem group-id');

const dockerfile = readFileSync(path.join(diretorioPedidos, 'Dockerfile'), 'utf8');
check(
  dockerfile.includes('FROM gcr.io/distroless/java21-debian13:nonroot'),
  'o runtime de pedidos deve ser distroless Java 21 (ADR-0007)',
);
check(dockerfile.includes('ENTRYPOINT []'), 'o entrypoint do distroless precisa ser zerado');
check(
  existsSync(
    path.join(
      diretorioPedidos,
      'src/main/java/io/dio/pedidos/infra/healthcheck/Healthcheck.java',
    ),
  ),
  'o healthcheck Java sem shell não existe',
);

const compose = readFileSync(path.join(diretorioPedidos, 'compose.yaml'), 'utf8');
const servicesBlock = compose.split(/^services:\n/m)[1] ?? '';
const mysqlService =
  servicesBlock.match(/^  mysql:\n([\s\S]*?)(?=^  [\w-]+:\n|^volumes:)/m)?.[1] ?? '';
check(mysqlService.includes('--log-bin=mysql-bin'), 'o MySQL não habilita binlog');
check(mysqlService.includes('--binlog-format=ROW'), 'o binlog não está em ROW');
check(mysqlService.includes('--binlog-row-image=FULL'), 'o binlog não está em FULL');
check(mysqlService.includes('--server-id=1'), 'o MySQL não fixa server-id para CDC');
check(compose.includes('criacao-usuario-cdc:'), 'o one-shot do usuário de CDC não existe');
check(compose.includes("'debezium'@'%'"), 'o usuário de CDC não é criado no Compose');
check(compose.includes('REPLICATION SLAVE'), 'o usuário de CDC não recebe privilégio de replicação');
check(
  compose.includes('verificacao-cdc-mysql:'),
  'o verificador one-shot do CDC MySQL não existe',
);
check(
  compose.includes('SHOW BINARY LOG STATUS'),
  'o verificador do CDC não lê o status do binlog',
);
const xPedidos = compose.match(/^x-pedidos: &pedidos\n([\s\S]*?)(?=^services:)/m)?.[1] ?? '';
check(
  xPedidos.includes('io.dio.pedidos.infra.healthcheck.Healthcheck'),
  'o healthcheck do Compose deve executar a classe Java',
);
check(
  !xPedidos.includes('CMD-SHELL'),
  'o healthcheck de pedidos não pode depender de shell no runtime distroless',
);
const instanciaProjecao =
  compose.match(/^  pedidos-projecao:\n([\s\S]*?)(?=^  [\w-]+:\n|^volumes:)/m)?.[1] ?? '';
check(instanciaProjecao.length > 0, 'a instância de projeção não existe no Compose');
check(instanciaProjecao.includes('SPRING_PROFILES_ACTIVE: projecao'), 'a instância de projeção não ativa o profile projecao');
check(!instanciaProjecao.includes('ports:'), 'a instância de projeção não deve publicar portas');
check(
  compose.includes('verificacao-projecao-pedidos:'),
  'o verificador one-shot da projeção não existe no Compose',
);
const instanciaSemProjecao =
  compose.match(/^  pedidos-sem-projecao:\n([\s\S]*?)(?=^  [\w-]+:\n|^volumes:)/m)?.[1] ?? '';
check(instanciaSemProjecao.length > 0, 'a instância sem tabela de projeção não existe no Compose');
check(!instanciaSemProjecao.includes('ports:'), 'a instância sem projeção não deve publicar portas');
check(
  !instanciaSemProjecao.includes('SPRING_PROFILES_ACTIVE: projecao'),
  'a instância sem projeção não deve consumir fatos de produto',
);

const pacoteRaiz = JSON.parse(readFileSync(path.join(raiz, 'package.json'), 'utf8'));
check(
  pacoteRaiz.scripts.test?.includes('verify:pedidos-layout'),
  'npm test na raiz deve executar a verificação da fronteira de pedidos',
);
check(
  pacoteRaiz.scripts['verify:pedidos-layout'] === 'node services/pedidos/verify-layout.mjs',
  'o script verify:pedidos-layout deve executar o guarda de pedidos',
);

const workflow = path.join(raiz, '.github', 'workflows', 'pedidos.yml');
check(existsSync(workflow), 'CI de pedidos não existe');
if (existsSync(workflow)) {
  const texto = readFileSync(workflow, 'utf8');
  check(
    texto.includes('node services/pedidos/verify-layout.mjs'),
    'CI de pedidos não executa o guarda da fronteira de validação',
  );
}

if (falhas.length > 0) {
  for (const falha of falhas) {
    console.error(`- ${falha}`);
  }
  process.exitCode = 1;
} else {
  console.log(
    'Fronteira de pedidos verificada: validação pela projeção local, consumidor de fatos de produto sem portas e sem cliente gRPC.',
  );
}
