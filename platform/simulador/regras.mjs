import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

export const TOPICOS = {
  catalogo: 'dio.catalogo.produto.v1',
  pedidos: 'dio.pedidos.v1',
  pagamentos: 'dio.pagamentos.v1',
};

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

export function corpoWebhook(eventoId, pedidoId) {
  return { eventoId, pedidoId, resultado: 'aprovado' };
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

export function conferirPedido(pedido, produtoId) {
  assert.equal(pedido.produtoId, produtoId, 'o Pedido não aponta para o Produto da jornada');
  assert.equal(pedido.estado, 'Criado', 'o Pedido não foi registrado como Criado');
  return conferirIdentificador(pedido.id, 'o Pedido');
}

export function conferirValidacao(validacao) {
  assert.equal(validacao.estado, 'Validado', 'a validação no catálogo não confirmou o Pedido');
}

export function conferirPagamento(pagamento, pedidoId) {
  assert.equal(pagamento.pedidoId, pedidoId, 'o pagamento não corresponde ao Pedido da jornada');
  assert.equal(pagamento.resultado, 'aprovado', 'o resultado do provedor não foi reconhecido');
  return conferirIdentificador(pagamento.id, 'o pagamento');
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

export function conferirFatosDaJornada(fatosPorContexto, ids) {
  const doCatalogo = fatosPor(fatosPorContexto.catalogo, 'produtoId', ids.produtoId);
  assert.equal(doCatalogo.length, 1, 'produto-criado não encontrado para a jornada');
  const dadosProduto = conferirEnvelope(doCatalogo[0], {
    type: 'io.dio.catalogo.produto.v1.criado',
    source: '/catalogo',
  });
  assert.equal(dadosProduto.fato, 'produto-criado');
  assert.equal(dadosProduto.nome, 'Caderno da jornada');

  const doPedido = fatosPor(fatosPorContexto.pedidos, 'pedidoId', ids.pedidoId);
  assert.equal(doPedido.length, 1, 'pedido-criado não encontrado para a jornada');
  const dadosPedido = conferirEnvelope(doPedido[0], {
    type: 'io.dio.pedidos.v1.pedido-criado',
    source: '/pedidos',
  });
  assert.equal(dadosPedido.fato, 'pedido-criado');
  assert.equal(dadosPedido.produtoId, ids.produtoId);
  assert.equal(dadosPedido.estado, 'Criado');

  const doPagamento = fatosPor(fatosPorContexto.pagamentos, 'pedidoId', ids.pedidoId);
  assert.equal(doPagamento.length, 1, 'pagamento-aprovado não encontrado para a jornada');
  const dadosPagamento = conferirEnvelope(doPagamento[0], {
    type: 'io.dio.pagamentos.v1.pagamento-aprovado',
    source: '/pagamentos',
  });
  assert.equal(dadosPagamento.fato, 'pagamento-aprovado');
  assert.equal(dadosPagamento.pagamentoId, ids.pagamentoId);
  assert.equal(dadosPagamento.resultado, 'aprovado');
}
