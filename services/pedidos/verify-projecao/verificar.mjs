import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

const pedidosUrl = process.env.PEDIDOS_URL ?? 'http://pedidos:8080';
const catalogoUrl = process.env.CATALOGO_URL ?? 'http://catalogo:3000';
const produtoId = `proj-${randomUUID()}`;
const produtoSemEvento = `proj-ausente-${randomUUID()}`;

async function chamar(baseUrl, caminho, options = {}) {
  const response = await fetch(`${baseUrl}${caminho}`, {
    ...options,
    headers: { 'content-type': 'application/json', ...options.headers },
  });
  const texto = await response.text();
  return {
    status: response.status,
    body: texto ? JSON.parse(texto) : null,
    location: response.headers.get('location'),
  };
}

async function criarPedido() {
  const criado = await chamar(pedidosUrl, '/pedidos', {
    method: 'POST',
    body: JSON.stringify({ produtoId }),
  });
  assert.equal(criado.status, 202, JSON.stringify(criado.body));
  assert.equal(criado.body.produtoId, produtoId);
  return criado.body.id;
}

async function validarPedido(id) {
  return chamar(pedidosUrl, `/pedidos/${id}/validacao`, { method: 'POST' });
}

async function esperarEstado(estadoEsperado, descricao) {
  const limite = Date.now() + 40000;
  let ultima = null;
  while (Date.now() < limite) {
    const pedidoId = await criarPedido();
    ultima = await validarPedido(pedidoId);
    if (ultima.body?.estado === estadoEsperado) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(
    `${descricao}: estado ${estadoEsperado} não observado em 40s. Última resposta: ${JSON.stringify(ultima)}`,
  );
}

async function publicarCriado() {
  const criado = await chamar(catalogoUrl, '/produtos', {
    method: 'POST',
    body: JSON.stringify({
      id: produtoId,
      nome: 'Produto da projeção',
      disponivel: true,
      categoria: { id: 'cat-papelaria', nome: 'Papelaria' },
    }),
  });
  assert.equal(criado.status, 201, JSON.stringify(criado.body));
  assert.equal(criado.body.fato, 'produto-criado');
}

async function publicarAtualizado() {
  const atualizado = await chamar(catalogoUrl, `/produtos/${produtoId}`, {
    method: 'PATCH',
    body: JSON.stringify({ disponivel: false }),
  });
  assert.equal(atualizado.status, 200, JSON.stringify(atualizado.body));
  assert.equal(atualizado.body.fato, 'produto-atualizado');
}

// Um pedido com referência jamais anunciada só é Cancelado se a decisão vier
// da projeção: o antigo cliente gRPC receberia NOT_FOUND e devolveria 503.
async function verificarReferenciaAusente() {
  const pedido = await chamar(pedidosUrl, '/pedidos', {
    method: 'POST',
    body: JSON.stringify({ produtoId: produtoSemEvento }),
  });
  assert.equal(pedido.status, 202, JSON.stringify(pedido.body));
  const validacao = await validarPedido(pedido.body.id);
  assert.equal(validacao.status, 200, JSON.stringify(validacao.body));
  assert.equal(validacao.body.estado, 'Cancelado');
}

await publicarCriado();
await esperarEstado('Concluído', 'propagação de produto-criado');
await publicarAtualizado();
await esperarEstado('Cancelado', 'propagação de produto-atualizado');
await verificarReferenciaAusente();

console.log(
  'Verificação da projeção concluída: produto-criado aprovou o pedido, produto-atualizado o cancelou e referência sem evento foi Cancelado observados pela borda REST.',
);
