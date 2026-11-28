import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

export const TOPICOS = {
  catalogo: 'dio.catalogo.produto.v1',
  pedidos: 'dio.pedidos.v1',
  pagamentos: 'dio.pagamentos.v1',
};

const CAMPOS_SENSIVEIS = ['token', 'cvv', 'pan', 'cardNumber', 'numeroCartao', 'valor'];

export function novoIdentificador(prefixo) {
  return `${prefixo}-${randomUUID().slice(0, 8)}`;
}

export function corpoProduto(produtoId) {
  return {
    id: produtoId,
    nome: 'Caderno da jornada',
    disponivel: true,
    categoria: { id: 'cat-papelaria', nome: 'Papelaria' },
  };
}

export function corpoPedido(produtoId) {
  return { produtoId };
}

function conferirIdentificador(valor, etiqueta) {
  assert.match(valor ?? '', /^[0-9a-f-]{36}$/, `${etiqueta} não devolveu um identificador válido`);
  return valor;
}

export function conferirProdutoCriado(produto, produtoId) {
  assert.equal(produto.fato, 'produto-criado', 'o catálogo não anunciou a criação do Produto');
  assert.equal(produto.produtoId, produtoId, 'o catálogo não confirmou o Produto da jornada');
  return produto.produtoId;
}

export function conferirPedido(resposta, produtoId) {
  assert.equal(resposta.status, 202, 'a criação do Pedido não devolveu 202');
  assert.equal(
    resposta.headers.get('location'),
    `/pedidos/${resposta.body.id}`,
    'a criação do Pedido não devolveu o Location esperado',
  );
  assert.equal(resposta.body.produtoId, produtoId, 'o Pedido não aponta para o Produto da jornada');
  assert.equal(resposta.body.estado, 'Criado', 'o Pedido não foi registrado como Criado');
  return conferirIdentificador(resposta.body.id, 'o Pedido');
}

export function conferirConclusao(resposta) {
  assert.equal(resposta.status, 200, 'a validação/autorização do Pedido não devolveu 200');
  assert.equal(resposta.body.estado, 'Concluído', 'o Pedido não foi concluído após a autorização');
  return resposta.body;
}

const ESTADOS_TERMINAIS = new Set(['Concluído', 'Cancelado']);

export function conferirEventoPedido(evento, pedidoId, estado, pagamentoIdEsperado) {
  const permitePagamentoId = ESTADOS_TERMINAIS.has(estado) || pagamentoIdEsperado !== undefined;
  const permitidos = ['estado', 'pedidoId'];
  if (permitePagamentoId) {
    permitidos.push('pagamentoId');
  }
  conferirSemCampoSensivel(evento, permitidos, 'o SSE do Pedido');
  assert.equal(evento.pedidoId, pedidoId, 'o SSE não pertence ao Pedido da jornada');
  assert.equal(evento.estado, estado, 'o SSE não trouxe a transição esperada');
  if ('pagamentoId' in evento) {
    assert.match(evento.pagamentoId, /^[0-9a-f-]{36}$/, 'o SSE não trouxe um pagamentoId válido');
  }
  if (pagamentoIdEsperado !== undefined) {
    assert.equal(evento.pagamentoId, pagamentoIdEsperado, 'o SSE não trouxe o pagamentoId esperado');
  }
  return evento.pagamentoId ?? null;
}

export function exigirStatus(resposta, status, etiqueta) {
  assert.equal(
    resposta.status,
    status,
    `${etiqueta}: esperado ${status}, recebido ${resposta.status} ${resposta.texto}`,
  );
  return resposta.body;
}

export function fatosPor(eventos, campo, valor) {
  return eventos.filter((evento) => evento?.data?.[campo] === valor);
}

export function conferirEnvelope(evento, { type, source }) {
  assert.deepEqual(
    Object.keys(evento).sort(),
    ['data', 'datacontenttype', 'id', 'source', 'specversion', 'time', 'type'],
    'o envelope não é CloudEvents 1.0 structured',
  );
  assert.equal(evento.specversion, '1.0');
  assert.equal(evento.type, type);
  assert.equal(evento.source, source);
  assert.equal(evento.datacontenttype, 'application/json');
  conferirIdentificador(evento.id, 'o evento');
  assert.ok(Number.isFinite(Date.parse(evento.time)), 'o evento não tem tempo válido');
  return evento.data;
}

function conferirSemCampoSensivel(dados, permitidos, etiqueta) {
  assert.deepEqual(
    Object.keys(dados).sort(),
    permitidos.slice().sort(),
    `${etiqueta} trouxe campos inesperados`,
  );
  for (const campo of CAMPOS_SENSIVEIS) {
    assert.ok(!(campo in dados), `${etiqueta} não pode carregar ${campo}`);
  }
}

export function conferirFatosDaJornada(fatosPorContexto, ids) {
  const doCatalogo = fatosPor(fatosPorContexto.catalogo, 'produtoId', ids.produtoId);
  assert.equal(doCatalogo.length, 1, 'produto-criado não encontrado para a jornada');
  const dadosProduto = conferirEnvelope(doCatalogo[0], {
    type: 'io.dio.catalogo.produto.v1.criado',
    source: '/catalogo',
  });
  conferirSemCampoSensivel(
    dadosProduto,
    ['categoriaId', 'disponivel', 'fato', 'nome', 'produtoId'],
    'o fato do catálogo',
  );
  assert.equal(dadosProduto.fato, 'produto-criado');
  assert.equal(dadosProduto.nome, 'Caderno da jornada');
  assert.equal(dadosProduto.disponivel, true);

  const doPedido = fatosPor(fatosPorContexto.pedidos, 'pedidoId', ids.pedidoId);
  assert.equal(doPedido.length, 1, 'pedido-criado não encontrado para a jornada');
  const dadosPedido = conferirEnvelope(doPedido[0], {
    type: 'io.dio.pedidos.v1.pedido-criado',
    source: '/pedidos',
  });
  conferirSemCampoSensivel(
    dadosPedido,
    ['estado', 'fato', 'pedidoId', 'produtoId'],
    'o fato de pedidos',
  );
  assert.equal(dadosPedido.fato, 'pedido-criado');
  assert.equal(dadosPedido.produtoId, ids.produtoId);
  assert.equal(dadosPedido.estado, 'Criado');

  const doPagamento = fatosPor(fatosPorContexto.pagamentos, 'pedidoId', ids.pedidoId);
  assert.equal(doPagamento.length, 1, 'pagamento-aprovado não encontrado para a jornada');
  const dadosPagamento = conferirEnvelope(doPagamento[0], {
    type: 'io.dio.pagamentos.v1.pagamento-aprovado',
    source: '/pagamentos',
  });
  conferirSemCampoSensivel(
    dadosPagamento,
    ['fato', 'pagamentoId', 'pedidoId', 'resultado'],
    'o fato de pagamentos',
  );
  assert.equal(dadosPagamento.fato, 'pagamento-aprovado');
  assert.equal(dadosPagamento.pagamentoId, ids.pagamentoId);
  assert.equal(dadosPagamento.resultado, 'aprovado');
}
