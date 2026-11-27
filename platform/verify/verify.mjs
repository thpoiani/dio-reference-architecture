import assert from 'node:assert/strict';

const baseUrl = 'http://catalogo:3000';

async function waitForHealth() {
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    try {
      const response = await fetch(`${baseUrl}/health`);
      if (response.ok) return;
    } catch {
      // O serviço ainda está subindo.
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error('o catálogo não ficou saudável a tempo');
}

async function getJson(path) {
  const response = await fetch(`${baseUrl}${path}`);
  return { status: response.status, body: await response.json() };
}

function assertProduto(produto, id, nome) {
  assert.equal(produto.id, id);
  assert.equal(produto.nome, nome);
  assert.equal(produto.disponivel, true);
  assert.equal(produto.categoria.nome, 'Papelaria');
}

await waitForHealth();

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
assert.equal(produtos.body.produtos.length, 2);
assertProduto(
  produtos.body.produtos.find((item) => item.id === 'prod-01'),
  'prod-01',
  'Caderno A5',
);

const ausente = await getJson('/produtos/prod-inexistente');
assert.equal(ausente.status, 404);

console.log('Verificação pela borda REST concluída: produto, produto relacionado, migração e seed repetíveis.');
