import assert from 'node:assert/strict';
import test from 'node:test';
import {
  conferirEnvelope,
  conferirFatosDaJornada,
  conferirPagamento,
  conferirPedido,
  conferirProdutoCriado,
  conferirValidacao,
  corpoPedido,
  corpoProduto,
  corpoWebhook,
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
      pagamentoId: 'pag-01',
      resultado: 'aprovado',
    }),
  ],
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

test('a criação do Pedido devolve identificação e estado Criado', () => {
  const pedido = {
    id: '0b0c47f2-4d6e-4b28-9d17-5f0b7c2a3e11',
    produtoId: 'prod-jornada-01',
    estado: 'Criado',
  };
  assert.equal(conferirPedido(pedido, 'prod-jornada-01'), pedido.id);
});

test('a criação do Pedido rejeita um Produto diferente do da jornada', () => {
  const pedido = {
    id: '0b0c47f2-4d6e-4b28-9d17-5f0b7c2a3e11',
    produtoId: 'prod-outro',
    estado: 'Criado',
  };
  assert.throws(() => conferirPedido(pedido, 'prod-jornada-01'));
});

test('a validação do Pedido precisa devolver o estado Validado', () => {
  conferirValidacao({ estado: 'Validado' });
  assert.throws(() => conferirValidacao({ estado: 'Criado' }));
});

test('uma resposta inesperada da borda REST derruba a jornada com o corpo recebido', () => {
  const resposta = { status: 503, body: { erro: 'validacao-indisponivel' }, texto: '{"erro":"validacao-indisponivel"}' };
  assert.throws(
    () => exigirStatus(resposta, 200, 'validação do Pedido'),
    /validação do Pedido.*503.*validacao-indisponivel/,
  );
});

test('uma resposta esperada da borda REST devolve o corpo interpretado', () => {
  const resposta = { status: 201, body: { id: 'ped-01' }, texto: '{"id":"ped-01"}' };
  assert.deepEqual(exigirStatus(resposta, 201, 'criação do Pedido'), { id: 'ped-01' });
});

test('o simulador envia o resultado do provedor com o Pedido da jornada', () => {
  assert.deepEqual(corpoWebhook('evt-jornada-01', 'ped-01'), {
    eventoId: 'evt-jornada-01',
    pedidoId: 'ped-01',
    resultado: 'aprovado',
  });
});

test('a consulta devolve o pagamento reconhecido para o Pedido da jornada', () => {
  const pagamento = {
    id: 'a1b2c3d4-5e6f-4a7b-8c9d-0e1f2a3b4c5d',
    pedidoId: 'ped-01',
    resultado: 'aprovado',
  };
  assert.equal(conferirPagamento(pagamento, 'ped-01'), pagamento.id);
});

test('a consulta rejeita um pagamento de outro Pedido ou com outro resultado', () => {
  const id = 'a1b2c3d4-5e6f-4a7b-8c9d-0e1f2a3b4c5d';
  assert.throws(() => conferirPagamento({ id, pedidoId: 'ped-outro', resultado: 'aprovado' }, 'ped-01'));
  assert.throws(() => conferirPagamento({ id, pedidoId: 'ped-01', resultado: 'falhado' }, 'ped-01'));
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
  conferirFatosDaJornada(fatos(), {
    produtoId: 'prod-01',
    pedidoId: 'ped-01',
    pagamentoId: 'pag-01',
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

test('a correlação rejeita o tipo antigo do fato do catálogo', () => {
  const todos = fatos();
  todos.catalogo = [
    envelope('io.dio.catalogo.produto.v1.produto-criado', '/catalogo', {
      fato: 'produto-criado', produtoId: 'prod-01', nome: 'Caderno da jornada',
    }),
  ];
  assert.throws(() => conferirFatosDaJornada(todos, {
    produtoId: 'prod-01',
    pedidoId: 'ped-01',
    pagamentoId: 'pag-01',
  }));
});
