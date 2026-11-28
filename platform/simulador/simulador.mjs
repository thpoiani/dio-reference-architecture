import { Kafka } from 'kafkajs';
import {
  TOPICOS,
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

const catalogoUrl = process.env.CATALOGO_URL ?? 'http://catalogo:3000';
const pedidosUrl = process.env.PEDIDOS_URL ?? 'http://pedidos-mensageria:8080';
const pagamentosUrl = process.env.PAGAMENTOS_URL ?? 'http://pagamentos-mensageria:8000';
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
  return { status: resposta.status, body: corpoResposta, texto };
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

const pedidoId = conferirPedido(
  exigirStatus(
    await chamar(`${pedidosUrl}/pedidos`, 'POST', corpoPedido(produtoId)),
    201,
    'criação do Pedido',
  ),
  produtoId,
);

const validacao = exigirStatus(
  await chamar(`${pedidosUrl}/pedidos/${pedidoId}/validacao`, 'POST'),
  200,
  'validação do Pedido',
);
conferirValidacao(validacao);

const eventoId = novoIdentificador('evt-jornada');
const pagamentoCriado = exigirStatus(
  await chamar(
    `${pagamentosUrl}/webhooks/pagamentos`,
    'POST',
    corpoWebhook(eventoId, pedidoId),
  ),
  201,
  'resultado do provedor',
);

const pagamentoId = conferirPagamento(
  exigirStatus(
    await chamar(`${pagamentosUrl}/pagamentos/${pagamentoCriado.id}`, 'GET'),
    200,
    'consulta do pagamento',
  ),
  pedidoId,
);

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
