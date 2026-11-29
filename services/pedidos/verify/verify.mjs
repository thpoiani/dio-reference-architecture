import assert from 'node:assert/strict';

const pedidosUrl = process.env.PEDIDOS_URL ?? 'http://pedidos:8080';
const pedidosSemProvedorUrl =
  process.env.PEDIDOS_SEM_PROVEDOR_URL ?? 'http://pedidos-provedor-indisponivel:8080';
const pedidosSemProjecaoUrl =
  process.env.PEDIDOS_SEM_PROJECAO_URL ?? 'http://pedidos-sem-projecao:8080';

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
  assert.equal(criado.status, 202, `POST /pedidos falhou: ${JSON.stringify(criado.body)}`);
  assert.equal(criado.body.estado, 'Criado');
  assert.equal(criado.body.produtoId, produtoId);
  assert.match(criado.body.id, /^[0-9a-f-]{36}$/);
  assert.equal(criado.location, `/pedidos/${criado.body.id}`);
  return criado.body;
}

async function validarPedido(baseUrl, id, token) {
  const corpo = token === undefined ? undefined : JSON.stringify({ token });
  return chamar(baseUrl, `/pedidos/${id}/validacao`, { method: 'POST', body: corpo });
}

async function abrirStream(baseUrl, id) {
  const resposta = await fetch(`${baseUrl}/pedidos/${id}/eventos`, {
    headers: { accept: 'text/event-stream' },
  });
  assert.equal(
    resposta.status,
    200,
    `GET /pedidos/${id}/eventos falhou: ${resposta.status}`,
  );
  assert.match(
    resposta.headers.get('content-type') ?? '',
    /text\/event-stream/,
    'o stream não anuncia text/event-stream',
  );
  return resposta;
}

async function* eventosSse(resposta) {
  const leitor = resposta.body.getReader();
  const decodificador = new TextDecoder();
  let buffer = '';
  try {
    while (true) {
      const { done, value } = await leitor.read();
      if (done) {
        break;
      }
      buffer = (buffer + decodificador.decode(value, { stream: true })).replace(/\r\n/g, '\n');
      let separador = buffer.indexOf('\n\n');
      while (separador !== -1) {
        const bloco = buffer.slice(0, separador);
        buffer = buffer.slice(separador + 2);
        const dado = bloco.split('\n').find((linha) => linha.startsWith('data:'));
        if (dado) {
          yield JSON.parse(dado.slice(5).trim());
        }
        separador = buffer.indexOf('\n\n');
      }
    }
  } finally {
    leitor.releaseLock();
  }
}

async function proximoEvento(iterador) {
  const { value, done } = await iterador.next();
  return done ? null : value;
}

async function ateEvento(iterador, predicado, etiqueta) {
  const limite = Date.now() + 15000;
  while (Date.now() < limite) {
    const evento = await proximoEvento(iterador);
    if (evento === null) {
      break;
    }
    if (predicado(evento)) {
      return evento;
    }
  }
  throw new Error(`${etiqueta}: evento não recebido antes do fechamento do stream`);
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

// O stream é aberto antes da validação para não perder a transição para Validado.
const streamAprovacao = await abrirStream(pedidosUrl, criado.id);
const eventosAprovacao = eventosSse(streamAprovacao);
const atual = await proximoEvento(eventosAprovacao);
assert.deepEqual(atual, { pedidoId: criado.id, estado: 'Criado' });

const validacao = await validarPedido(pedidosUrl, criado.id);
assert.equal(validacao.status, 200, JSON.stringify(validacao.body));
assert.equal(validacao.body.estado, 'Concluído');

const validado = await ateEvento(
  eventosAprovacao,
  (evento) => evento.estado === 'Validado',
  'transição para Validado',
);
assert.deepEqual(validado, { pedidoId: criado.id, estado: 'Validado' });

const concluido = await ateEvento(
  eventosAprovacao,
  (evento) => evento.estado === 'Concluído',
  'transição para Concluído',
);
assert.deepEqual(Object.keys(concluido).sort(), ['estado', 'pagamentoId', 'pedidoId']);
assert.equal(concluido.pedidoId, criado.id);
assert.match(concluido.pagamentoId, /^[0-9a-f-]{36}$/);
assert.equal(await proximoEvento(eventosAprovacao), null, 'o stream deve fechar no estado terminal');
await eventosAprovacao.return();

// Reconexão volta a ler o estado atual, agora terminal, e também se fecha.
const streamReconexao = await abrirStream(pedidosUrl, criado.id);
const eventosReconexao = eventosSse(streamReconexao);
assert.deepEqual(await proximoEvento(eventosReconexao), concluido);
assert.equal(await proximoEvento(eventosReconexao), null);
await eventosReconexao.return();

await validarComResultado(pedidosUrl, 'prod-01', 'Concluído');
const pedidoRecusado = await criarPedido(pedidosUrl, 'prod-01');
const streamRecusa = await abrirStream(pedidosUrl, pedidoRecusado.id);
const eventosRecusa = eventosSse(streamRecusa);
assert.deepEqual(await proximoEvento(eventosRecusa), {
  pedidoId: pedidoRecusado.id,
  estado: 'Criado',
});
const respostaRecusa = await validarPedido(pedidosUrl, pedidoRecusado.id, 'recusar-verificacao');
assert.equal(respostaRecusa.status, 200, JSON.stringify(respostaRecusa.body));
assert.equal(respostaRecusa.body.estado, 'Cancelado');
const cancelado = await ateEvento(
  eventosRecusa,
  (evento) => evento.estado === 'Cancelado',
  'transição para Cancelado',
);
assert.equal(cancelado.pedidoId, pedidoRecusado.id);
assert.match(cancelado.pagamentoId, /^[0-9a-f-]{36}$/);
assert.equal(await proximoEvento(eventosRecusa), null);
await eventosRecusa.return();

await validarComResultado(pedidosUrl, 'prod-03', 'Cancelado');
await validarComResultado(pedidosUrl, 'prod-inexistente', 'Cancelado');

// O schema desta instância não tem a tabela de projeção: a leitura falha de
// verdade e a borda devolve 503 sem mudar o estado do Pedido.
const semProjecao = await criarPedido(pedidosSemProjecaoUrl, 'prod-01');
const validacaoIndisponivel = await validarPedido(pedidosSemProjecaoUrl, semProjecao.id);
assert.equal(validacaoIndisponivel.status, 503, JSON.stringify(validacaoIndisponivel.body));
assert.equal(validacaoIndisponivel.body.erro, 'validacao-indisponivel');
assert.equal(validacaoIndisponivel.body.estado, 'Criado');
const consultadoSemProjecao = await chamar(
  pedidosSemProjecaoUrl,
  `/pedidos/${semProjecao.id}`,
);
assert.equal(consultadoSemProjecao.body.estado, 'Criado');

const semProvedor = await criarPedido(pedidosSemProvedorUrl, 'prod-01');
const streamSemProvedor = await abrirStream(pedidosSemProvedorUrl, semProvedor.id);
const eventosSemProvedor = eventosSse(streamSemProvedor);
assert.deepEqual(await proximoEvento(eventosSemProvedor), {
  pedidoId: semProvedor.id,
  estado: 'Criado',
});
const respostaSemProvedor = await validarPedido(pedidosSemProvedorUrl, semProvedor.id);
assert.equal(respostaSemProvedor.status, 503, JSON.stringify(respostaSemProvedor.body));
assert.equal(respostaSemProvedor.body.erro, 'pagamento-indisponivel');
assert.equal(respostaSemProvedor.body.estado, 'Validado');
const aindaValidado = await ateEvento(
  eventosSemProvedor,
  (evento) => evento.estado === 'Validado',
  'transição para Validado sem provedor',
);
assert.deepEqual(aindaValidado, { pedidoId: semProvedor.id, estado: 'Validado' });
await eventosSemProvedor.return();
const consultadoSemProvedor = await chamar(
  pedidosSemProvedorUrl,
  `/pedidos/${semProvedor.id}`,
);
assert.equal(consultadoSemProvedor.body.estado, 'Validado');

console.log(
  'Verificação de pedidos concluída: 202 com Location, SSE com estado atual, transições terminais, reconexão, recusa, 503 da validação e 503 do provedor observados pelas bordas REST e SSE.',
);
