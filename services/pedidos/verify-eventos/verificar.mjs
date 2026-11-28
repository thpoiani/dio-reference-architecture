import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { Kafka } from 'kafkajs';

const baseUrl = process.env.PEDIDOS_URL ?? 'http://pedidos-mensageria:8080';
const semKafkaUrl = process.env.PEDIDOS_SEM_KAFKA_URL ?? 'http://pedidos-kafka-indisponivel:8080';
const topico = process.env.KAFKA_TOPICO_PEDIDOS ?? 'dio.pedidos.v1';
const produtoId = `prod-evento-${randomUUID().slice(0, 8)}`;

const resposta = await fetch(`${baseUrl}/pedidos`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ produtoId }),
});
const texto = await resposta.text();
assert.equal(resposta.status, 202, `POST /pedidos falhou: ${resposta.status} ${texto}`);
const pedido = JSON.parse(texto);
assert.equal(pedido.produtoId, produtoId);

const kafka = new Kafka({
  clientId: 'verificacao-eventos-pedidos',
  brokers: [process.env.KAFKA_BROKER ?? 'kafka:19092'],
});
const consumer = kafka.consumer({ groupId: `verificacao-eventos-pedidos-${randomUUID()}` });
await consumer.connect();
await consumer.subscribe({ topic: topico, fromBeginning: true });

const recebidos = [];
await consumer.run({
  eachMessage: async ({ message }) => {
    // JSON.parse falha se o payload não for JSON, como aconteceria com Avro.
    recebidos.push(JSON.parse(message.value.toString('utf8')));
  },
});

const limite = Date.now() + 30000;
while (
  recebidos.filter((evento) => evento.data?.produtoId === produtoId).length < 1 &&
  Date.now() < limite
) {
  await new Promise((resolve) => setTimeout(resolve, 100));
}

try {
  const eventos = recebidos.filter((evento) => evento.data?.produtoId === produtoId);
  assert.equal(eventos.length, 1, 'evento pedido-criado não encontrado no tópico');
  const evento = eventos[0];

  assert.equal(evento.specversion, '1.0');
  assert.equal(evento.type, 'io.dio.pedidos.v1.pedido-criado');
  assert.equal(evento.source, '/pedidos');
  assert.equal(evento.datacontenttype, 'application/json');
  assert.match(evento.id, /^[0-9a-f-]{36}$/);
  assert.ok(Number.isFinite(Date.parse(evento.time)));
  assert.deepEqual(Object.keys(evento.data).sort(), ['estado', 'fato', 'pedidoId', 'produtoId']);
  assert.equal(evento.data.fato, 'pedido-criado');
  assert.equal(evento.data.pedidoId, pedido.id);
  assert.equal(evento.data.produtoId, produtoId);
  assert.equal(evento.data.estado, 'Criado');

  // A falha do broker é observável na borda e não altera o estado do pedido (ADR-0013).
  const produtoSemKafka = `prod-sem-kafka-${randomUUID().slice(0, 8)}`;
  const respostaFalha = await fetch(`${semKafkaUrl}/pedidos`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ produtoId: produtoSemKafka }),
  });
  const textoFalha = await respostaFalha.text();
  assert.equal(
    respostaFalha.status,
    503,
    `POST /pedidos com Kafka inalcançável falhou: ${respostaFalha.status} ${textoFalha}`,
  );
  assert.deepEqual(JSON.parse(textoFalha), {
    erro: 'publicacao-indisponivel',
    estado: 'Criado',
  });

  await new Promise((resolve) => setTimeout(resolve, 3000));
  assert.equal(
    recebidos.filter((evento) => evento.data?.produtoId === produtoSemKafka).length,
    0,
    'nenhum evento deve chegar ao tópico quando o broker falha',
  );
} finally {
  await consumer.disconnect();
}

console.log(
  'Verificação dos eventos de pedidos concluída: CloudEvents 1.0 structured em JSON no tópico dio.pedidos.v1, com 503 e nenhum evento quando o broker falha.',
);
