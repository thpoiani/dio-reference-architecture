import assert from 'node:assert/strict';
import { Kafka } from 'kafkajs';
import {
  TOPICOS,
  conferirConclusao,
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

const catalogoUrl = process.env.CATALOGO_URL ?? 'http://catalogo:3000';
const pedidosUrl = process.env.PEDIDOS_URL ?? 'http://pedidos-mensageria:8080';
const broker = process.env.KAFKA_BROKER ?? 'kafka:19092';

async function chamar(url, metodo, corpo) {
  const resposta = await fetch(url, {
    method: metodo,
    headers: { 'content-type': 'application/json' },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  const texto = await resposta.text();
  let corpoResposta;
  try {
    corpoResposta = texto ? JSON.parse(texto) : null;
  } catch {
    corpoResposta = texto;
  }
  return { status: resposta.status, body: corpoResposta, texto, headers: resposta.headers };
}

async function coletar(contexto, topico) {
  const kafka = new Kafka({ clientId: 'simulador-jornada', brokers: [broker] });
  const consumer = kafka.consumer({
    groupId: novoIdentificador(`simulador-jornada-${contexto}`),
  });
  await consumer.connect();
  await consumer.subscribe({ topic: topico, fromBeginning: true });
  const eventos = [];
  await consumer.run({
    eachMessage: async ({ message }) => {
      eventos.push(JSON.parse(message.value.toString('utf8')));
    },
  });
  return { consumer, eventos };
}

async function* eventosDoStream(body) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let pendente = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      pendente += decoder.decode(value, { stream: true });
      let indice = pendente.indexOf('\n\n');
      while (indice !== -1) {
        const bloco = pendente.slice(0, indice);
        pendente = pendente.slice(indice + 2);
        const dados = bloco
          .split('\n')
          .filter((linha) => linha.startsWith('data:'))
          .map((linha) => linha.slice(5).trim())
          .join('\n');
        if (dados) yield JSON.parse(dados);
        indice = pendente.indexOf('\n\n');
      }
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
}

const produtoIdGerado = novoIdentificador('prod-jornada');
const produtoId = conferirProdutoCriado(
  exigirStatus(
    await chamar(`${catalogoUrl}/produtos`, 'POST', corpoProduto(produtoIdGerado)),
    201,
    'criação do Produto',
  ),
  produtoIdGerado,
);

// A decisão do Pedido é síncrona sobre um dado propagado de forma assíncrona.
// O simulador espera o fato do catálogo no tópico que já lê no fim da jornada;
// nenhum Pedido extra é criado e nenhum banco é consultado para aquecer.
async function esperarFatoDoProduto() {
  const { consumer, eventos } = await coletar('catalogo-aquecimento', TOPICOS.catalogo);
  try {
    const limite = Date.now() + 40000;
    while (Date.now() < limite) {
      if (fatosPor(eventos, 'produtoId', produtoId).length > 0) {
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    throw new Error('o fato de criação do Produto da jornada não apareceu em 40s');
  } finally {
    await consumer.disconnect();
  }
}

await esperarFatoDoProduto();
await new Promise((resolve) => setTimeout(resolve, 1000));

const pedidoId = conferirPedido(
  await chamar(`${pedidosUrl}/pedidos`, 'POST', corpoPedido(produtoId)),
  produtoId,
);

// O stream é aberto antes da validação para não perder as transições.
const stream = await fetch(`${pedidosUrl}/pedidos/${pedidoId}/eventos`, {
  headers: { accept: 'text/event-stream' },
});
assert.equal(stream.status, 200, `abertura do stream: ${stream.status}`);
assert.match(
  stream.headers.get('content-type') ?? '',
  /text\/event-stream/,
  'o stream não usa text/event-stream',
);
const transicoes = eventosDoStream(stream.body);
const atual = await transicoes.next();
assert.equal(atual.done, false, 'o stream fechou antes do estado atual');
conferirEventoPedido(atual.value, pedidoId, 'Criado');

const validacao = conferirConclusao(
  await chamar(`${pedidosUrl}/pedidos/${pedidoId}/validacao`, 'POST'),
);

const validado = await transicoes.next();
assert.equal(validado.done, false, 'o stream fechou antes da transição para Validado');
conferirEventoPedido(validado.value, pedidoId, 'Validado');

const concluido = await transicoes.next();
assert.equal(concluido.done, false, 'o stream fechou antes da transição terminal');
const pagamentoId = conferirEventoPedido(concluido.value, pedidoId, 'Concluído');
assert.ok(pagamentoId, 'o estado terminal não trouxe o pagamentoId');
const fim = await transicoes.next();
assert.equal(fim.done, true, 'o stream não fechou no estado terminal');

const colecoes = await Promise.all(
  Object.entries(TOPICOS).map(async ([contexto, topico]) => ({
    contexto,
    ...(await coletar(contexto, topico)),
  })),
);

try {
  const eventosPorContexto = Object.fromEntries(
    colecoes.map(({ contexto, eventos }) => [contexto, eventos]),
  );
  const limite = Date.now() + 45000;
  const fatosEncontrados = () =>
    fatosPor(eventosPorContexto.catalogo, 'produtoId', produtoId).length === 1 &&
    fatosPor(eventosPorContexto.pedidos, 'pedidoId', pedidoId).length === 1 &&
    fatosPor(eventosPorContexto.pagamentos, 'pedidoId', pedidoId).length === 1;

  while (!fatosEncontrados() && Date.now() < limite) {
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  conferirFatosDaJornada(eventosPorContexto, { produtoId, pedidoId, pagamentoId });
} finally {
  await Promise.all(colecoes.map(({ consumer }) => consumer.disconnect()));
}

console.log(
  `Jornada concluída: Produto ${produtoId}, Pedido ${pedidoId} em ${validacao.estado}, Pagamento ${pagamentoId} aprovado e três fatos correlacionados no Kafka.`,
);
