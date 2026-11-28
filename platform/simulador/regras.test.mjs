import assert from 'node:assert/strict';
import test from 'node:test';
import {
  conferirConclusao,
  conferirEnvelope,
  conferirEventoPedido,
  conferirFatosDaJornada,
  conferirPedido,
  conferirProdutoCriado,
  corpoPedido,
  corpoProduto,
  exigirStatus,
  fatosPor,
  novoIdentificador,
} from './regras.mjs';

const envelope = (type, source, data) => ({
  specversion: '1.0',
  type,
  source,
  id: '11111111-2222-4333-8444-555555555555',
  time: '2026-11-28T12:00:00Z',
  datacontenttype: 'application/json',
  data,
});

const fatos = () => ({
  catalogo: [
    envelope('io.dio.catalogo.produto.v1.criado', '/catalogo', {
      fato: 'produto-criado',
      produtoId: 'prod-01',
      nome: 'Caderno da jornada',
      categoriaId: 'cat-papelaria',
      disponivel: true,
    }),
  ],
  pedidos: [
    envelope('io.dio.pedidos.v1.pedido-criado', '/pedidos', {
      fato: 'pedido-criado',
      pedidoId: 'ped-01',
      produtoId: 'prod-01',
      estado: 'Criado',
    }),
  ],
  pagamentos: [
    envelope('io.dio.pagamentos.v1.pagamento-aprovado', '/pagamentos', {
      fato: 'pagamento-aprovado',
      pedidoId: 'ped-01',
      pagamentoId: 'a1b2c3d4-5e6f-4a7b-8c9d-0e1f2a3b4c5d',
      resultado: 'aprovado',
    }),
  ],
});

const respostaPedido = (id) => ({
  status: 202,
  body: { id, produtoId: 'prod-jornada-01', estado: 'Criado' },
  texto: '',
  headers: { get: (nome) => (nome === 'location' ? `/pedidos/${id}` : null) },
});

test('identificadores gerados permitem repetir a jornada sem limpar volumes', () => {
  const primeiro = novoIdentificador('prod-jornada');
  const segundo = novoIdentificador('prod-jornada');
  assert.match(primeiro, /^prod-jornada-[0-9a-f]{8}$/);
  assert.notEqual(primeiro, segundo);
});

test('o simulador cria um Produto com a categoria e a disponibilidade da jornada', () => {
  assert.deepEqual(corpoProduto('prod-jornada-01'), {
    id: 'prod-jornada-01',
    nome: 'Caderno da jornada',
    disponivel: true,
    categoria: { id: 'cat-papelaria', nome: 'Papelaria' },
  });
});

test('a criação do Produto devolve o fato e o identificador confirmados pelo catálogo', () => {
  const produto = { fato: 'produto-criado', produtoId: 'prod-jornada-01' };
  assert.equal(conferirProdutoCriado(produto, 'prod-jornada-01'), 'prod-jornada-01');
  assert.throws(() => conferirProdutoCriado({ ...produto, produtoId: 'prod-outro' }, 'prod-jornada-01'));
});

test('o simulador cria um Pedido apontando para o Produto da jornada', () => {
  assert.deepEqual(corpoPedido('prod-jornada-01'), { produtoId: 'prod-jornada-01' });
});

test('a criação do Pedido exige 202, Location, identificação e estado Criado', () => {
  const id = '0b0c47f2-4d6e-4b28-9d17-5f0b7c2a3e11';
  assert.equal(conferirPedido(respostaPedido(id), 'prod-jornada-01'), id);
  assert.throws(() => conferirPedido({ ...respostaPedido(id), status: 201 }, 'prod-jornada-01'));
  assert.throws(() => conferirPedido({ ...respostaPedido(id), headers: { get: () => null } }, 'prod-jornada-01'));
});

test('a criação do Pedido rejeita um Produto diferente do da jornada', () => {
  const resposta = respostaPedido('0b0c47f2-4d6e-4b28-9d17-5f0b7c2a3e11');
  resposta.body.produtoId = 'prod-outro';
  assert.throws(() => conferirPedido(resposta, 'prod-jornada-01'));
});

test('a validação do Pedido precisa devolver o estado Concluído', () => {
  conferirConclusao({ status: 200, body: { estado: 'Concluído' } });
  assert.throws(() => conferirConclusao({ status: 200, body: { estado: 'Validado' } }));
});

test('o SSE só aceita estado atual e transições com os campos permitidos', () => {
  const id = 'ped-01';
  const pagamentoId = 'a1b2c3d4-5e6f-4a7b-8c9d-0e1f2a3b4c5d';
  conferirEventoPedido({ pedidoId: id, estado: 'Criado' }, id, 'Criado');
  assert.equal(
    conferirEventoPedido({ pedidoId: id, estado: 'Concluído', pagamentoId }, id, 'Concluído'),
    pagamentoId,
  );
  conferirEventoPedido({ pedidoId: id, estado: 'Concluído', pagamentoId }, id, 'Concluído', pagamentoId);
  assert.throws(() => conferirEventoPedido({ pedidoId: id, estado: 'Validado', pagamentoId }, id, 'Validado'));
  assert.throws(() => conferirEventoPedido({ pedidoId: id, estado: 'Validado', token: 'tok' }, id, 'Validado'));
  assert.throws(() => conferirEventoPedido({ pedidoId: id, estado: 'Validado', cvv: '123' }, id, 'Validado'));
});

test('uma resposta inesperada da borda REST derruba a jornada com o corpo recebido', () => {
  const resposta = { status: 503, body: { erro: 'pagamento-indisponivel' }, texto: '{"erro":"pagamento-indisponivel"}' };
  assert.throws(
    () => exigirStatus(resposta, 200, 'validação do Pedido'),
    /validação do Pedido.*503.*pagamento-indisponivel/,
  );
});

test('uma resposta esperada da borda REST devolve o corpo interpretado', () => {
  const resposta = { status: 201, body: { id: 'prod-01' }, texto: '{"id":"prod-01"}' };
  assert.deepEqual(exigirStatus(resposta, 201, 'criação do Produto'), { id: 'prod-01' });
});

test('a seleção de fatos ignora eventos de outras jornadas', () => {
  const eventos = [
    envelope('io.dio.pedidos.v1.pedido-criado', '/pedidos', { pedidoId: 'ped-01' }),
    envelope('io.dio.pedidos.v1.pedido-criado', '/pedidos', { pedidoId: 'ped-outro' }),
  ];
  assert.equal(fatosPor(eventos, 'pedidoId', 'ped-01').length, 1);
  assert.equal(fatosPor(eventos, 'pedidoId', 'ped-inexistente').length, 0);
});

test('o envelope CloudEvents 1.0 é conferido por completo', () => {
  const evento = envelope('io.dio.pedidos.v1.pedido-criado', '/pedidos', { pedidoId: 'ped-01' });
  assert.deepEqual(conferirEnvelope(evento, {
    type: 'io.dio.pedidos.v1.pedido-criado',
    source: '/pedidos',
  }), { pedidoId: 'ped-01' });
  assert.throws(() => conferirEnvelope({ ...evento, specversion: '0.3' }, {
    type: 'io.dio.pedidos.v1.pedido-criado',
    source: '/pedidos',
  }));
  assert.throws(() => conferirEnvelope(evento, {
    type: 'io.dio.pagamentos.v1.pagamento-aprovado',
    source: '/pagamentos',
  }));
});

test('os três fatos da jornada fecham a correlação entre Produto, Pedido e Pagamento', () => {
  const todos = fatos();
  conferirFatosDaJornada(todos, {
    produtoId: 'prod-01',
    pedidoId: 'ped-01',
    pagamentoId: todos.pagamentos[0].data.pagamentoId,
  });
});

test('a correlação falha quando o fato de pagamentos aponta para outro Pedido', () => {
  const todos = fatos();
  todos.pagamentos = [
    envelope('io.dio.pagamentos.v1.pagamento-aprovado', '/pagamentos', {
      fato: 'pagamento-aprovado', pedidoId: 'ped-outro', pagamentoId: 'pag-01', resultado: 'aprovado',
    }),
  ];
  assert.throws(() => conferirFatosDaJornada(todos, {
    produtoId: 'prod-01',
    pedidoId: 'ped-01',
    pagamentoId: 'pag-01',
  }));
});

test('a correlação rejeita tipo antigo ou campo sensível no fato do catálogo', () => {
  const todos = fatos();
  todos.catalogo = [
    envelope('io.dio.catalogo.produto.v1.produto-criado', '/catalogo', {
      fato: 'produto-criado', produtoId: 'prod-01', nome: 'Caderno da jornada',
      categoriaId: 'cat-papelaria', disponivel: true,
    }),
  ];
  assert.throws(() => conferirFatosDaJornada(todos, {
    produtoId: 'prod-01', pedidoId: 'ped-01', pagamentoId: 'pag-01',
  }));
  todos.catalogo = fatos().catalogo;
  todos.catalogo[0].data.token = 'tok-jornada';
  assert.throws(() => conferirFatosDaJornada(todos, {
    produtoId: 'prod-01', pedidoId: 'ped-01', pagamentoId: 'pag-01',
  }));
});
