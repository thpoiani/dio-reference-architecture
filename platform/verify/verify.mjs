import assert from 'node:assert/strict';
import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';

const baseUrl = 'http://catalogo:3000';

// O prazo de 2s do ADR-0003 vai em toda chamada: se o serviço não responder
// até lá, a chamada falha e a verificação não passa.
const prazoMs = 2000;

const definicao = protoLoader.loadSync('/app/proto/validacao.proto', {
  keepCase: false,
  defaults: true,
});
const contrato = grpc.loadPackageDefinition(definicao);
const ValidacaoCatalogo = contrato.catalogo.validacao.v1.ValidacaoCatalogo;

function clienteValidacao(endereco) {
  return new ValidacaoCatalogo(endereco, grpc.credentials.createInsecure());
}

function validar(cliente, id) {
  return new Promise((resolve, reject) => {
    cliente.validarProduto(
      { produtoId: id },
      { deadline: Date.now() + prazoMs },
      (erro, resposta) => (erro ? reject(erro) : resolve(resposta)),
    );
  });
}

async function codigoValidacao(cliente, id) {
  try {
    await validar(cliente, id);
    return grpc.status.OK;
  } catch (erro) {
    return erro.code;
  }
}

async function getJson(path) {
  const response = await fetch(`${baseUrl}${path}`);
  return { status: response.status, body: await response.json() };
}

function assertProduto(produto, id, nome, disponivel = true) {
  assert.equal(produto.id, id);
  assert.equal(produto.nome, nome);
  assert.equal(produto.disponivel, disponivel);
  assert.equal(produto.categoria.nome, 'Papelaria');
}

const produto = await getJson('/produtos/prod-01');
assert.equal(produto.status, 200);
assertProduto(produto.body.produto, 'prod-01', 'Caderno A5');
assert.deepEqual(
  produto.body.produtosRelacionados.map((relacionado) => relacionado.id),
  ['prod-02'],
);
assert.equal(produto.body.produtosRelacionados[0].nome, 'Caneta azul');

const produtos = await getJson('/produtos');
assert.equal(produtos.status, 200);
// A repetição da subida não pode duplicar o seed. O catálogo aceita outras
// escritas didáticas, então o critério é a unicidade de cada Produto semeado,
// não a quantidade total de Produtos.
for (const id of ['prod-01', 'prod-02', 'prod-03']) {
  assert.equal(
    produtos.body.produtos.filter((item) => item.id === id).length,
    1,
    `Produto semeado ${id} ausente ou duplicado`,
  );
}
assertProduto(
  produtos.body.produtos.find((item) => item.id === 'prod-01'),
  'prod-01',
  'Caderno A5',
);

const ausente = await getJson('/produtos/prod-inexistente');
assert.equal(ausente.status, 404);

const cliente = clienteValidacao('catalogo:50051');
const clienteSemDependencia = clienteValidacao('catalogo-indisponivel:50051');

try {
  const disponivel = await validar(cliente, 'prod-01');
  assert.equal(disponivel.disponivel, true);
  assert.equal(await codigoValidacao(cliente, 'prod-inexistente'), grpc.status.NOT_FOUND);
  assert.equal(await codigoValidacao(cliente, 'prod-03'), grpc.status.FAILED_PRECONDITION);
  assert.equal(
    await codigoValidacao(clienteSemDependencia, 'prod-01'),
    grpc.status.UNAVAILABLE,
  );
} finally {
  cliente.close();
  clienteSemDependencia.close();
}

console.log(
  'Verificação pelas bordas REST e gRPC concluída: consulta, validação, migração e seed repetíveis.',
);
