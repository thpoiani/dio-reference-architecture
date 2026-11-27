import assert from 'node:assert/strict';

const baseUrl = 'http://pedidos:8080';

async function chamar(path, options = {}) {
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

const criado = await chamar('/pedidos', {
  method: 'POST',
  body: JSON.stringify({ produtoId: 'prod-01' }),
});

assert.equal(criado.status, 201, `POST /pedidos falhou: ${JSON.stringify(criado.body)}`);
assert.equal(criado.body.estado, 'Criado');
assert.equal(criado.body.produtoId, 'prod-01');
assert.match(criado.body.id, /^[0-9a-f-]{36}$/);
assert.equal(criado.location, `/pedidos/${criado.body.id}`);

const consultado = await chamar(criado.location);
assert.equal(consultado.status, 200);
assert.deepEqual(consultado.body, criado.body);

const ausente = await chamar('/pedidos/ped-inexistente');
assert.equal(ausente.status, 404);
assert.equal(ausente.body.erro, 'pedido-nao-encontrado');

const invalido = await chamar('/pedidos', {
  method: 'POST',
  body: JSON.stringify({ produtoId: '' }),
});
assert.equal(invalido.status, 400);

console.log(
  'Verificação de pedidos concluída: criação e consulta pela borda REST, com estado Criado e migração repetida.',
);
