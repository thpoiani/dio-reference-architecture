import assert from 'node:assert/strict';

const pedidosUrl = process.env.PEDIDOS_URL ?? 'http://pedidos:8080';
const pedidosIndisponivelUrl =
  process.env.PEDIDOS_INDISPONIVEL_URL ?? 'http://pedidos-indisponivel:8080';

async function chamar(baseUrl, path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { 'content-type': 'application/json', ...options.headers },
  });
  const texto = await response.text();
  let body;
  try {
    body = texto ? JSON.parse(texto) : null;
  } catch {
    body = texto;
  }
  return { status: response.status, location: response.headers.get('location'), body };
}

async function criarPedido(baseUrl, produtoId) {
  const criado = await chamar(baseUrl, '/pedidos', {
    method: 'POST',
    body: JSON.stringify({ produtoId }),
  });
  assert.equal(criado.status, 201, `POST /pedidos falhou: ${JSON.stringify(criado.body)}`);
  assert.equal(criado.body.estado, 'Criado');
  assert.equal(criado.body.produtoId, produtoId);
  assert.match(criado.body.id, /^[0-9a-f-]{36}$/);
  assert.equal(criado.location, `/pedidos/${criado.body.id}`);
  return criado.body;
}

async function validarPedido(baseUrl, id) {
  return chamar(baseUrl, `/pedidos/${id}/validacao`, { method: 'POST' });
}

async function validarComResultado(baseUrl, produtoId, estadoEsperado) {
  const pedido = await criarPedido(baseUrl, produtoId);
  const validacao = await validarPedido(baseUrl, pedido.id);
  assert.equal(validacao.status, 200, JSON.stringify(validacao.body));
  assert.equal(validacao.body.estado, estadoEsperado);
  return pedido;
}

const criado = await criarPedido(pedidosUrl, 'prod-01');

const consultado = await chamar(pedidosUrl, `/pedidos/${criado.id}`);
assert.equal(consultado.status, 200);
assert.deepEqual(consultado.body, criado);

const ausente = await chamar(pedidosUrl, '/pedidos/ped-inexistente');
assert.equal(ausente.status, 404);
assert.equal(ausente.body.erro, 'pedido-nao-encontrado');

const validacaoAusente = await validarPedido(pedidosUrl, 'ped-inexistente');
assert.equal(validacaoAusente.status, 404);
assert.equal(validacaoAusente.body.erro, 'pedido-nao-encontrado');

const invalido = await chamar(pedidosUrl, '/pedidos', {
  method: 'POST',
  body: JSON.stringify({ produtoId: '' }),
});
assert.equal(invalido.status, 400);

const aceito = await validarComResultado(pedidosUrl, 'prod-01', 'Validado');
const consultadoValidado = await chamar(pedidosUrl, `/pedidos/${aceito.id}`);
assert.equal(consultadoValidado.body.estado, 'Validado');
const validacaoRepetida = await validarPedido(pedidosUrl, aceito.id);
assert.equal(validacaoRepetida.status, 200, JSON.stringify(validacaoRepetida.body));
assert.equal(validacaoRepetida.body.estado, 'Validado');

await validarComResultado(pedidosUrl, 'prod-03', 'Cancelado');
await validarComResultado(pedidosUrl, 'prod-inexistente', 'Cancelado');

const comDependenciaIndisponivel = await criarPedido(pedidosIndisponivelUrl, 'prod-01');
const indisponivel = await validarPedido(
  pedidosIndisponivelUrl,
  comDependenciaIndisponivel.id,
);
assert.equal(indisponivel.status, 503, JSON.stringify(indisponivel.body));
assert.equal(indisponivel.body.erro, 'validacao-indisponivel');
assert.equal(indisponivel.body.estado, 'Criado');
const consultadoIndisponivel = await chamar(
  pedidosIndisponivelUrl,
  `/pedidos/${comDependenciaIndisponivel.id}`,
);
assert.equal(consultadoIndisponivel.body.estado, 'Criado');

console.log(
  'Verificação de pedidos concluída: criação, consulta, quatro resultados da validação gRPC e migração repetida observados pelas bordas REST.',
);
